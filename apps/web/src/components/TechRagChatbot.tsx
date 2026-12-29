'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  Eye,
  MessageSquare,
  Package,
  RotateCcw,
  Send,
  ShoppingCart,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { apiFetch, formatVND, OrderStatus, Product, User } from '@/lib/api';

interface ChatRecommendedProduct {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  original_price?: number;
  stock: number;
  thumbnail: string;
  category_names: string[];
  avg_rating?: number;
  review_count?: number;
}

interface ChatMatchedOrder {
  _id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  status: OrderStatus;
  total_quantity: number;
  total_amount: number;
  shipping_carrier?: string;
  tracking_code?: string;
  estimated_delivery?: string;
  customer_confirmed_received?: boolean;
  created_at: string;
  item_names: string[];
}

interface RagTraceChunk {
  chunk_key: string;
  category: string;
  title: string;
  score: number;
  product_slug?: string;
}

interface RagTraceInfo {
  provider: string;
  embeddingModel: string;
  llmModel: string;
  embeddingDim: number;
  totalChunksIndexed: number;
  vectorBackend: string;
  retrievedChunks: RagTraceChunk[];
}

interface ChatApiResponse {
  reply: string;
  intent: string;
  recommendedProducts: ChatRecommendedProduct[];
  matchedOrders: ChatMatchedOrder[];
  suggestions: string[];
  rag: RagTraceInfo;
}

interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  recommendedProducts?: ChatRecommendedProduct[];
  matchedOrders?: ChatMatchedOrder[];
  suggestions?: string[];
  rag?: RagTraceInfo;
  createdAt: string;
}

interface TechRagChatbotProps {
  currentUser: User | null;
  allProducts: Product[];
  onViewProduct: (productId: string) => void;
  onAddToCart: (product: Product, qty?: number, openDrawer?: boolean) => void;
  onGoToOrders: () => void;
}

const INITIAL_SUGGESTIONS = [
  'Tư vấn laptop học tập & văn phòng',
  'Sản phẩm Gaming nào đang Flash Sale?',
  'Chính sách Freeship, Voucher & Hoàn hàng 7 ngày?',
  'Kiểm tra đơn hàng của tôi',
];

const ORDER_STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  pending: { label: '⏳ Chờ duyệt', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmed: { label: '📦 Đã duyệt & Gói', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  shipping: { label: '🚚 Đang giao', cls: 'bg-violet-50 text-[#7c3aed] border-violet-200' },
  delivered: { label: '✅ Đã giao', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: '❌ Đã hủy', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

function createWelcomeMessage(user: User | null): ChatMessageItem {
  const greet = user ? `Chào **${user.full_name}**!` : 'Xin chào bạn!';
  return {
    id: 'welcome',
    role: 'assistant',
    content: `${greet} Mình là **Trợ lý AI ShopMini** (ứng dụng kiến trúc **RAG Vector DB + LLM**).\n\nMình có thể giúp bạn:\n• Tư vấn **Laptop, Màn hình, Gaming Gear, Phụ kiện** theo đúng nhu cầu đa danh mục\n• Giải đáp **Voucher giảm giá**, **Freeship từ 500K**, **Hoàn hàng 7 ngày & Bảo hành 24T**\n• **Tra cứu đơn hàng thời gian thực** theo Mã đơn (\`DH-2026-...\`) hoặc SĐT 10 số`,
    suggestions: INITIAL_SUGGESTIONS,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Render Markdown đơn giản & an toàn (**in đậm**, `code`, gạch đầu dòng • / -, xuống dòng)
 */
function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    const rendered = tokens.map((tok, i) => {
      if (tok.startsWith('**') && tok.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-slate-900">
            {tok.slice(2, -2)}
          </strong>
        );
      }
      if (tok.startsWith('`') && tok.endsWith('`')) {
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 rounded bg-violet-50 text-[#7c3aed] font-mono text-[11px] font-semibold"
          >
            {tok.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={i}>{tok}</React.Fragment>;
    });

    if (!line.trim()) {
      return <div key={lineIdx} className="h-1.5" />;
    }
    return (
      <p key={lineIdx} className="leading-relaxed">
        {rendered}
      </p>
    );
  });
}

function getOrCreateGuestSessionId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const key = 'danosql_chat_session_id';
    let sid = window.localStorage.getItem(key);
    if (!sid) {
      sid = `g_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      window.localStorage.setItem(key, sid);
    }
    return sid;
  } catch {
    return '';
  }
}

export default function TechRagChatbot({
  currentUser,
  allProducts,
  onViewProduct,
  onAddToCart,
  onGoToOrders,
}: TechRagChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageItem[]>(() => [
    createWelcomeMessage(currentUser),
  ]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [savedTurnsCount, setSavedTurnsCount] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);
  const [expandedTraceIds, setExpandedTraceIds] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const guestSessionIdRef = useRef<string>('');

  const buildHistoryQuery = () => {
    const params = new URLSearchParams();
    if (currentUser?._id) {
      params.set('user_id', currentUser._id);
      if (currentUser.email) params.set('user_email', currentUser.email);
    } else {
      if (!guestSessionIdRef.current) {
        guestSessionIdRef.current = getOrCreateGuestSessionId();
      }
      if (guestSessionIdRef.current) {
        params.set('session_id', guestSessionIdRef.current);
      }
    }
    return params.toString();
  };

  // Tự động tải lịch sử hỏi đáp riêng theo từng người dùng từ MongoDB khi mở web hoặc đổi tài khoản
  useEffect(() => {
    let cancelled = false;
    if (!guestSessionIdRef.current) {
      guestSessionIdRef.current = getOrCreateGuestSessionId();
    }

    const loadUserChatHistory = async () => {
      setLoadingHistory(true);
      setExpandedTraceIds({});
      try {
        const qs = buildHistoryQuery();
        const res = await apiFetch<{
          messages?: ChatMessageItem[];
          total_turns?: number;
        }>(`/api/chat/history?${qs}`);
        if (cancelled) return;
        const saved = Array.isArray(res?.messages) ? res.messages : [];
        setSavedTurnsCount(Math.floor(saved.length / 2));
        if (saved.length > 0) {
          setMessages([createWelcomeMessage(currentUser), ...saved]);
        } else {
          setMessages([createWelcomeMessage(currentUser)]);
        }
      } catch {
        if (!cancelled) {
          setMessages([createWelcomeMessage(currentUser)]);
          setSavedTurnsCount(0);
        }
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    };

    loadUserChatHistory();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?._id, currentUser?.email]);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, isOpen, loadingHistory]);

  const handleResetChat = async () => {
    if (messages.length > 1) {
      const ok = window.confirm(
        'Bạn muốn xóa lịch sử hỏi đáp cũ của mình và bắt đầu cuộc trò chuyện mới?'
      );
      if (!ok) return;
    }
    try {
      const qs = buildHistoryQuery();
      await apiFetch(`/api/chat/history?${qs}`, { method: 'DELETE' });
    } catch {
      // ignore clear error
    }
    setMessages([createWelcomeMessage(currentUser)]);
    setSavedTurnsCount(0);
    setExpandedTraceIds({});
    setInputValue('');
  };

  const sendMessage = async (rawText?: string) => {
    const content = (rawText ?? inputValue).trim();
    if (!content || sending) return;

    if (!guestSessionIdRef.current) {
      guestSessionIdRef.current = getOrCreateGuestSessionId();
    }

    const userMsg: ChatMessageItem = {
      id: `u_${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setSending(true);

    try {
      const res = await apiFetch<ChatApiResponse>('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: content,
          history: nextHistory.slice(0, -1),
          user_id: currentUser?._id,
          user_email: currentUser?.email,
          customer_name: currentUser?.full_name,
          session_id: currentUser?._id ? undefined : guestSessionIdRef.current,
        }),
      });

      const botMsg: ChatMessageItem = {
        id: `b_${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        recommendedProducts: res.recommendedProducts,
        matchedOrders: res.matchedOrders,
        suggestions: res.suggestions,
        rag: res.rag,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setSavedTurnsCount((c) => c + 1);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : 'Kết nối Trợ lý AI tạm gián đoạn, vui lòng thử lại!';
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          content: `Xin lỗi bạn, hệ thống đang gặp sự cố nhỏ: **${errMsg}**. Bạn vui lòng thử gửi lại sau vài giây hoặc gọi miễn phí **Hotline 1900 8888** nhé!`,
          suggestions: INITIAL_SUGGESTIONS,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleQuickAdd = (rec: ChatRecommendedProduct) => {
    const fullProd = allProducts.find((p) => p._id === rec._id);
    if (fullProd) {
      onAddToCart(fullProd, 1, false);
    } else {
      onAddToCart(
        {
          _id: rec._id,
          name: rec.name,
          slug: rec.slug,
          sku: rec.sku,
          price: rec.price,
          original_price: rec.original_price,
          stock: rec.stock,
          category_ids: [],
          is_featured: false,
          status: 'active',
          thumbnail: rec.thumbnail,
          description: '',
          attributes: {},
          created_at: new Date().toISOString(),
        },
        1,
        false
      );
    }
  };

  const toggleTrace = (id: string) => {
    setExpandedTraceIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Cửa sổ Chat RAG AI */}
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[420px] h-[590px] max-h-[82vh] bg-white rounded-3xl shadow-2xl shadow-violet-950/25 border border-violet-100 flex flex-col overflow-hidden">
          {/* Header Chatbot */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-2xl bg-white/15 border border-white/30 backdrop-blur-xs flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#7c3aed]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm leading-tight truncate flex items-center gap-1.5">
                  <span>Trợ lý AI ShopMini</span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-300 text-slate-950 text-[9px] font-black uppercase">
                    RAG
                  </span>
                </h3>
                <p className="text-[11px] text-violet-100 truncate mt-0.5">
                  {currentUser
                    ? `Lưu lịch sử riêng • ${currentUser.full_name}${
                        savedTurnsCount > 0 ? ` (${savedTurnsCount} lượt)` : ''
                      }`
                    : `Tư vấn Đa danh mục • Tra cứu đơn 24/7${
                        savedTurnsCount > 0 ? ` (${savedTurnsCount} lượt)` : ''
                      }`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                title="Làm mới cuộc trò chuyện"
                className="p-1.5 rounded-xl text-violet-100 hover:text-white hover:bg-white/15 transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Thu gọn Trợ lý AI"
                className="p-1.5 rounded-xl text-violet-100 hover:text-white hover:bg-white/15 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Nội dung hội thoại */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f6f5fa]"
          >
            {loadingHistory && (
              <div className="text-center py-2 text-[11px] text-slate-400 font-medium">
                Đang tải lịch sử hỏi đáp của bạn...
              </div>
            )}
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const traceOpen = Boolean(expandedTraceIds[msg.id]);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
                >
                  {/* Bong bóng văn bản */}
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] shadow-xs ${
                      isUser
                        ? 'bg-[#7c3aed] text-white rounded-br-md'
                        : 'bg-white text-slate-700 border border-violet-100 rounded-bl-md space-y-1'
                    }`}
                  >
                    {isUser ? (
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      renderFormattedText(msg.content)
                    )}
                    {msg.id !== 'welcome' && msg.createdAt && (
                      <p
                        className={`text-[9.5px] mt-1 text-right ${
                          isUser ? 'text-violet-200' : 'text-slate-400'
                        }`}
                      >
                        {new Date(msg.createdAt).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    )}
                  </div>

                  {/* Thẻ Sản phẩm Mua Nhanh ánh xạ từ RAG Vector Chunks */}
                  {!isUser && msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                    <div className="w-full max-w-[94%] space-y-2">
                      {msg.recommendedProducts.map((prod) => (
                        <div
                          key={`${msg.id}_${prod._id}`}
                          className="p-2.5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-2.5 hover:border-violet-300 transition"
                        >
                          <img
                            src={prod.thumbnail}
                            alt={prod.name}
                            onClick={() => onViewProduct(prod._id)}
                            className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-100 cursor-pointer"
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              onClick={() => onViewProduct(prod._id)}
                              className="text-xs font-bold text-slate-900 line-clamp-1 hover:text-[#7c3aed] cursor-pointer"
                            >
                              {prod.name}
                            </p>
                            {prod.category_names.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {prod.category_names.slice(0, 2).map((cn) => (
                                  <span
                                    key={cn}
                                    className="text-[9.5px] px-1.5 py-0.2 rounded bg-violet-50 text-[#7c3aed] font-semibold border border-violet-100"
                                  >
                                    {cn}
                                  </span>
                                ))}
                                {prod.category_names.length > 2 && (
                                  <span className="text-[9.5px] px-1 py-0.2 rounded bg-slate-100 text-slate-500 font-semibold">
                                    +{prod.category_names.length - 2}
                                  </span>
                                )}
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2 mt-1">
                              <div>
                                <span className="text-xs font-extrabold text-[#dc2626]">
                                  {formatVND(prod.price)}
                                </span>
                                <span className="text-[10px] text-emerald-700 font-semibold ml-1.5">
                                  {prod.stock > 0 ? `Còn ${prod.stock}` : 'Hết hàng'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => onViewProduct(prod._id)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-violet-50 text-slate-700 hover:text-[#7c3aed] text-[10.5px] font-bold transition"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>Xem</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={prod.stock <= 0}
                                  onClick={() => handleQuickAdd(prod)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-40 text-white text-[10.5px] font-bold transition"
                                >
                                  <ShoppingCart className="w-3 h-3" />
                                  <span>+ Giỏ</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Thẻ Đơn hàng Tra cứu Thời gian thực từ MongoDB */}
                  {!isUser && msg.matchedOrders && msg.matchedOrders.length > 0 && (
                    <div className="w-full max-w-[94%] space-y-2">
                      {msg.matchedOrders.map((ord) => {
                        const badge = ORDER_STATUS_BADGE[ord.status] || ORDER_STATUS_BADGE.pending;
                        return (
                          <div
                            key={`${msg.id}_${ord._id}`}
                            className="p-3 rounded-2xl bg-white border border-violet-200/90 shadow-xs space-y-1.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-extrabold text-[#7c3aed] flex items-center gap-1">
                                <Package className="w-3.5 h-3.5" />
                                {ord.order_code}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.cls}`}
                              >
                                {ord.status === 'delivered' && ord.customer_confirmed_received
                                  ? '✅ Đã nhận hàng'
                                  : badge.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 line-clamp-2">
                              {ord.item_names.join(', ')}
                            </p>
                            {ord.tracking_code && (
                              <p className="text-[11px] text-slate-600 flex items-center gap-1">
                                <Truck className="w-3 h-3 text-[#7c3aed]" />
                                <span>
                                  {ord.shipping_carrier || 'Vận chuyển'} •{' '}
                                  <strong className="font-mono text-[#7c3aed]">
                                    {ord.tracking_code}
                                  </strong>
                                </span>
                              </p>
                            )}
                            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                              <span className="font-extrabold text-[#dc2626]">
                                {formatVND(ord.total_amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsOpen(false);
                                  onGoToOrders();
                                }}
                                className="px-2.5 py-1 rounded-lg bg-violet-50 hover:bg-violet-100 text-[#7c3aed] text-[11px] font-bold transition"
                              >
                                Xem tiến trình đơn →
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Bảng thu gọn RAG Trace Debugger (Minh chứng truy vết Vector DB + Cosine %) */}
                  {!isUser && msg.rag && (
                    <div className="w-full max-w-[94%]">
                      <button
                        type="button"
                        onClick={() => toggleTrace(msg.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-violet-300 text-[10.5px] font-semibold text-slate-600 hover:text-[#7c3aed] transition shadow-2xs"
                      >
                        <Database className="w-3 h-3 text-[#7c3aed]" />
                        <span>
                          RAG Vector ({msg.rag.retrievedChunks.length}/{msg.rag.totalChunksIndexed}{' '}
                          chunks • {msg.rag.llmModel.replace('@cf/meta/', '')})
                        </span>
                        {traceOpen ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>

                      {traceOpen && (
                        <div className="mt-1.5 p-3 rounded-2xl bg-slate-900 text-slate-100 text-[11px] space-y-2 border border-slate-700 shadow-md">
                          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-300 border-b border-slate-700 pb-1.5">
                            <span className="inline-flex items-center gap-1 font-semibold text-violet-300">
                              <Cpu className="w-3 h-3" />
                              {msg.rag.embeddingModel} ({msg.rag.embeddingDim}d)
                            </span>
                            <span className="text-emerald-300 font-semibold">
                              {msg.rag.provider}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400">
                            Vector DB: <strong className="text-slate-200">{msg.rag.vectorBackend}</strong>
                          </p>
                          <div className="space-y-1.5">
                            {msg.rag.retrievedChunks.map((ch, idx) => {
                              const pct = Math.min(99.9, Math.round(ch.score * 1000) / 10);
                              return (
                                <div
                                  key={`${msg.id}_tr_${idx}`}
                                  className="p-2 rounded-xl bg-slate-800/90 border border-slate-700/80 space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[10px] text-violet-300 truncate">
                                      #{idx + 1} {ch.chunk_key}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px] shrink-0">
                                      {pct.toFixed(1)}%
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-200 line-clamp-1">
                                    [{ch.category}] {ch.title}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Gợi ý câu hỏi tiếp theo cho tin nhắn mới nhất của Bot */}
                  {!isUser &&
                    msg.id === messages[messages.length - 1]?.id &&
                    msg.suggestions &&
                    msg.suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1 max-w-[96%]">
                        {msg.suggestions.map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            disabled={sending}
                            onClick={() => sendMessage(sug)}
                            className="px-2.5 py-1 rounded-full bg-white hover:bg-violet-50 text-[#7c3aed] border border-violet-200 text-[11px] font-semibold transition shadow-2xs text-left"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start gap-2">
                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-md bg-white border border-slate-200 text-xs text-slate-500 flex items-center gap-2 shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#7c3aed] animate-spin" />
                  <span>Đang truy xuất Vector DB & tổng hợp câu trả lời...</span>
                </div>
              </div>
            )}
          </div>

          {/* Ô nhập câu hỏi */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Hỏi về sản phẩm, voucher, đổi trả hoặc mã đơn..."
              disabled={sending}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100/90 border border-slate-200 text-xs sm:text-sm focus:bg-white focus:outline-none focus:border-[#7c3aed] transition"
            />
            <button
              type="submit"
              disabled={sending || !inputValue.trim()}
              aria-label="Gửi tin nhắn"
              className="w-10 h-10 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-45 text-white flex items-center justify-center transition shadow-sm shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Nút mở Chatbot nổi góc phải dưới */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Mở Trợ lý AI ShopMini"
        className="group inline-flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] hover:from-[#6d28d9] hover:to-[#7e22ce] text-white shadow-xl shadow-violet-950/30 ring-2 ring-white/80 transition-all duration-200 hover:scale-105"
      >
        <div className="relative flex items-center justify-center">
          {isOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
          {!isOpen && (
            <span className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 rounded-full bg-amber-300 border-2 border-[#7c3aed] animate-pulse" />
          )}
        </div>
        <span className="text-xs sm:text-sm font-extrabold whitespace-nowrap">
          {isOpen ? 'Thu gọn AI' : 'Trợ lý AI'}
        </span>
      </button>
    </div>
  );
}
