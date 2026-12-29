import {
  Bindings,
  CategoryDocument,
  ChatHistoryItem,
  OrderDocument,
  OrderStatus,
  ProductDocument,
  RagTraceInfo,
  ReviewDocument,
} from '../types';
import { MongoDataClient } from '../db/mongoDataApi';
import {
  formatVND,
  generateRagLLMResponse,
  normalizeVietnamese,
  searchVectorDB,
  toRagTraceChunks,
} from './rag';
import { searchFaq200 } from './faqKnowledge';

export interface ChatRequestPayload {
  message: string;
  history?: ChatHistoryItem[];
  user_id?: string;
  user_email?: string;
  customer_name?: string;
}

export interface ChatRecommendedProduct {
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

export interface ChatMatchedOrder {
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

export interface ChatResponsePayload {
  reply: string;
  intent: 'order_lookup' | 'product_recommend' | 'policy_faq' | 'multicat_guide' | 'greeting' | 'out_of_scope';
  recommendedProducts: ChatRecommendedProduct[];
  matchedOrders: ChatMatchedOrder[];
  suggestions: string[];
  rag: RagTraceInfo;
}

/**
 * Từ khóa thuộc phạm vi nghiệp vụ của ShopMini (sản phẩm, thương hiệu, chính sách, đa danh mục, đơn hàng)
 */
const DOMAIN_KEYWORDS = [
  'dien may mini',
  'shop',
  'cua hang',
  'showroom',
  'hotline',
  'san pham',
  'danh muc',
  'da danh muc',
  'loc ket hop',
  'mongodb',
  'nosql',
  'laptop',
  'macbook',
  'may tinh',
  'dien thoai',
  'smartphone',
  'iphone',
  'samsung',
  'galaxy',
  'tablet',
  'ipad',
  'man hinh',
  'monitor',
  'oled',
  'ultragear',
  'tai nghe',
  'airpods',
  'sony',
  'hyperx',
  'loa',
  'am thanh',
  'chong on',
  'dong ho',
  'smartwatch',
  'apple watch',
  'garmin',
  'gaming',
  'esports',
  'rtx',
  'rog',
  'zephyrus',
  'chuot',
  'razer',
  'logitech',
  'ban phim',
  'keychron',
  'tay cam',
  'dualsense',
  'cong thai hoc',
  'sihoo',
  'ghe',
  'ban nang ha',
  'hub',
  'dock',
  'anker',
  'sac',
  'thunderbolt',
  'phu kien',
  'van phong',
  'hoc tap',
  'do hoa',
  'gia ban',
  'bao nhieu',
  'gia re',
  'trieu',
  'ton kho',
  'con hang',
  'khuyen mai',
  'flash sale',
  'giam gia',
  'uu dai',
  'voucher',
  'dienmay50k',
  'flash100k',
  'vip5',
  'ma giam',
  'giao hang',
  'van chuyen',
  'freeship',
  'phi ship',
  'ghn',
  'viettel',
  'thanh toan',
  'cod',
  'vietqr',
  'chuyen khoan',
  'momo',
  'vnpay',
  'tra gop',
  'doi tra',
  'bao hanh',
  'chinh hang',
  'huy don',
  'don hang',
  'van don',
  'tra cuu',
  'nhan hang',
  'xac nhan',
  'danh gia',
  'review',
  'mua',
  'dat hang',
  'gio hang',
  'tu van',
  'goi y',
  'dia chi',
  'mo cua',
  'loi the',
  'quyen loi',
  'chinh sach',
  'lg gram',
  'asus',
  'dell',
  'apple',
  'bao lau',
  'may ngay',
  'nhan duoc hang',
  'nhan hang',
  'mien bac',
  'mien nam',
  'mien trung',
  'hoa toc',
  'dong kiem',
  'vat',
  'hoa don',
  'thu cu',
  've sinh',
  'chai pin',
  'burn in',
  'switch',
  'chong nuoc',
  'vesa',
  'gui xe',
  'quen mat khau',
  'dang ky',
  'dang nhap',
  'dang xuat',
  'tra gop',
  'hoan tien',
  'dat coc',
  'lap dat',
  'diem chet',
  'double click',
  'quet the',
];

/**
 * Các mẫu câu hỏi ngoài lề phổ biến (thời gian, thời tiết, toán học, kiến thức chung, giải trí...)
 */
const EXPLICIT_OFF_TOPIC_PATTERNS: RegExp[] = [
  /(hom nay|ngay mai|hom qua).*(thu may|ngay may|ngay bao nhieu|nam nao)/,
  /\b(bay gio|hien tai)\s+la\s+may\s+gio\b/,
  /\bmay\s+gio\s+roi\b/,
  /\b(thoi tiet|nhiet do|troi mua|du bao thoi tiet)\b/,
  /\b(bong da|ty so|world cup|premier league|ca si|dien vien|phim hay|nhac hay)\b/,
  /\b(nau an|cong thuc nau|an gi hom nay|mon ngon|pho bo|bun cha)\b/,
  /\b(thu do|tong thong|chu tich nuoc|chien tranh|lich su viet nam|dia ly)\b/,
  /\b(viet tho|lam tho|ke chuyen cuoi|truyen cuoi|giai toan|phuong trinh|dao ham|tich phan)\b/,
  /\b(xo so|lo de|gia vang|ty gia usd|chung khoan|bitcoin|tu vi|boi toan|cung hoang dao)\b/,
  /\b(chua benh|uong thuoc|dau bung|dau dau|cam cum|bac si)\b/,
  /^\s*\d+\s*[\+\-\*\/x]\s*\d+\s*(=\s*\??)?\s*$/,
];

const GREETING_ONLY_PATTERN =
  /^(xin chao|chao|chao shop|chao ban|chao ad|hello|hi|hey|alo|cam on|thank you|thanks|ok|oke|tam biet|bye)\b[\s!.,?]*$/;

function hasDomainSignal(normMsg: string): boolean {
  return DOMAIN_KEYWORDS.some((kw) => normMsg.includes(kw));
}

function isExplicitOffTopic(normMsg: string): boolean {
  return EXPLICIT_OFF_TOPIC_PATTERNS.some((re) => re.test(normMsg));
}

function buildOutOfScopeSuggestions(): string[] {
  return [
    'Tư vấn laptop học tập & văn phòng',
    'Sản phẩm Gaming nào đang Flash Sale?',
    'Chính sách Freeship, Voucher & Hoàn hàng 7 ngày?',
    'Kiểm tra đơn hàng của tôi',
  ];
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: '⏳ Chờ duyệt đơn',
  confirmed: '📦 Đã duyệt & Đang đóng gói',
  shipping: '🚚 Đang vận chuyển',
  delivered: '✅ Đã giao hàng thành công',
  cancelled: '❌ Đã hủy',
};

/**
 * Nhận diện mức giá tối đa người dùng hỏi (VD: "dưới 15 triệu", "dưới 5tr", "tầm 10 triệu")
 */
function extractMaxPriceConstraint(normQuery: string): number | null {
  const match = normQuery.match(/(?:duoi|tam|khoang|toi da|khong qua)\s+(\d+(?:[.,]\d+)?)\s*(tr|trieu|m|k)/);
  if (!match) return null;
  const num = parseFloat(match[1].replace(',', '.'));
  const unit = match[2];
  if (Number.isNaN(num) || num <= 0) return null;
  if (unit === 'k') return num * 1000;
  return num * 1_000_000;
}

/**
 * Bộ điều phối trung tâm Trợ lý AI ShopMini (Hybrid RAG + Real-Time NoSQL Order Lookup)
 */
export async function handleTechChat(
  db: MongoDataClient,
  payload: ChatRequestPayload,
  env?: Bindings
): Promise<ChatResponsePayload> {
  const message = (payload.message || '').trim();
  const history = Array.isArray(payload.history) ? payload.history : [];
  const normMsg = normalizeVietnamese(message);

  // =========================================================================
  // BƯỚC A: PHÁT HIỆN Ý ĐỊNH TRA CỨU ĐƠN HÀNG THỜI GIAN THỰC TRÊN MONGODB
  // =========================================================================
  const orderCodeMatch = message.toUpperCase().match(/\bDH-\d{4}-\d{3,6}\b/);
  const phoneMatch = message.replace(/[\s.-]/g, '').match(/\b(0[35789]\d{8})\b/);
  const trackingMatch = message.toUpperCase().match(/\b(DMM2H|GHN|VTP|GHTK|PICKUP)-\d{4,8}\b/);
  const isOrderLookupIntent =
    Boolean(orderCodeMatch || phoneMatch || trackingMatch) ||
    /(kiem tra don|tra cuu don|don hang cua toi|tinh trang don|van don|bao gio giao|lich su mua)/.test(
      normMsg
    );

  // Chạy song song Vector Search RAG (BGE-M3 1024d) & Khớp nhanh kho 200 FAQ chuẩn hóa
  const ragSearch = await searchVectorDB(db, message, env, 4);
  const matchedFaqs = searchFaq200(message, 3);
  const faqTraceChunks = matchedFaqs.slice(0, 2).map((m) => ({
    chunk_key: m.item.id,
    category: `faq:${m.item.topic}`,
    title: m.item.q,
    score: m.score,
  }));
  const combinedTraceChunks = [...faqTraceChunks, ...toRagTraceChunks(ragSearch.topChunks)]
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const vectorBackend = db.isAtlasConnected()
    ? db.isFallbackActive()
      ? 'Edge Fallback Vector Store (rag_chunks + 200 FAQ)'
      : 'MongoDB Atlas Vector Store (rag_chunks + 200 FAQ)'
    : 'Local Edge Vector Store (rag_chunks + 200 FAQ)';

  // =========================================================================
  // BƯỚC A0: CHẶN LỜI CHÀO ĐƠN GIẢN & CÂU HỎI NGOÀI LỀ (3-LAYER GUARDRAIL)
  // =========================================================================
  if (GREETING_ONLY_PATTERN.test(normMsg)) {
    const greetPrefix = payload.customer_name ? `Chào **${payload.customer_name}**!` : 'Xin chào bạn!';
    const isThanks = /^(cam on|thank|ok|oke|tam biet|bye)/.test(normMsg);
    return {
      reply: isThanks
        ? `Cảm ơn bạn đã tin tưởng **ShopMini**! Nếu cần tư vấn thêm về sản phẩm công nghệ, mã giảm giá hay tra cứu đơn hàng, bạn cứ nhắn cho mình bất cứ lúc nào nhé.`
        : `${greetPrefix} Mình là **Trợ lý AI ShopMini**. Mình sẵn sàng hỗ trợ bạn tư vấn **Laptop, Màn hình, Gaming Gear, Phụ kiện**, giải đáp **Voucher / Chính sách bảo hành – đổi trả** hoặc **tra cứu đơn hàng** ngay tại đây!`,
      intent: 'greeting',
      recommendedProducts: [],
      matchedOrders: [],
      suggestions: buildOutOfScopeSuggestions(),
      rag: {
        provider: 'Intent Router (Greeting)',
        embeddingModel: ragSearch.embeddingModel,
        llmModel: 'greeting-router',
        embeddingDim: ragSearch.embeddingDim,
        totalChunksIndexed: ragSearch.totalChunksIndexed,
        vectorBackend,
        retrievedChunks: toRagTraceChunks(ragSearch.topChunks),
      },
    };
  }

  const inDomain = hasDomainSignal(normMsg) || (matchedFaqs[0]?.score ?? 0) >= 0.55;
  const topScore = Math.max(ragSearch.topChunks[0]?.score || 0, matchedFaqs[0]?.score || 0);
  const offTopicByRule = isExplicitOffTopic(normMsg) && !hasDomainSignal(normMsg);
  // Với câu hỏi hoàn toàn không chứa tín hiệu công nghệ/mua sắm và điểm tương đồng Vector DB thấp (< 0.72),
  // tự động chặn thay vì để LLM suy diễn ngoài ngữ cảnh.
  const offTopicBySimilarity = !isOrderLookupIntent && !inDomain && topScore < 0.72;

  if (offTopicByRule || offTopicBySimilarity) {
    const greetPrefix = payload.customer_name ? `Xin lỗi **${payload.customer_name}**, ` : 'Xin lỗi bạn, ';
    return {
      reply: `${greetPrefix}mình là **Trợ lý AI chuyên biệt của ShopMini** nên **không trả lời các câu hỏi ngoài lề** (như ngày giờ, thời tiết, kiến thức phổ thông hay chủ đề ngoài cửa hàng) để tránh cung cấp thông tin không chính xác.\n\nMình có thể hỗ trợ bạn ngay về:\n• Tư vấn **Laptop, Điện thoại, Màn hình, Tai nghe, Gaming Gear, Bàn ghế công thái học**\n• Hướng dẫn **Lọc đa danh mục ($all / $in)** theo nhiều nhu cầu\n• Giải đáp **Voucher giảm giá**, **Freeship 500K**, **Bảo hành 24T & Đổi trả 30 ngày**\n• **Tra cứu đơn hàng** theo mã \`DH-2026-...\` hoặc SĐT đặt hàng`,
      intent: 'out_of_scope',
      recommendedProducts: [],
      matchedOrders: [],
      suggestions: buildOutOfScopeSuggestions(),
      rag: {
        provider: offTopicByRule
          ? 'Scope Guardrail (Off-Topic Rule Filter)'
          : 'Scope Guardrail (Low Vector Similarity < 72%)',
        embeddingModel: ragSearch.embeddingModel,
        llmModel: 'scope-guardrail-v1',
        embeddingDim: ragSearch.embeddingDim,
        totalChunksIndexed: ragSearch.totalChunksIndexed,
        vectorBackend,
        retrievedChunks: toRagTraceChunks(ragSearch.topChunks),
      },
    };
  }

  if (isOrderLookupIntent) {
    const allOrders = await db.findAll<OrderDocument>('orders');
    let matched: OrderDocument[] = [];

    if (orderCodeMatch) {
      const code = orderCodeMatch[0];
      matched = allOrders.filter((o) => o.order_code.toUpperCase() === code);
    } else if (trackingMatch) {
      const tk = trackingMatch[0];
      matched = allOrders.filter((o) => (o.tracking_code || '').toUpperCase() === tk);
    } else if (phoneMatch) {
      const phone = phoneMatch[1];
      matched = allOrders.filter(
        (o) => o.customer_phone.replace(/[\s.-]/g, '') === phone
      );
    } else if (payload.user_id || payload.user_email) {
      matched = allOrders.filter(
        (o) =>
          (payload.user_id && o.user_id === payload.user_id) ||
          (payload.user_email &&
            o.customer_email?.toLowerCase() === payload.user_email.toLowerCase())
      );
    }

    matched.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const topOrders = matched.slice(0, 5);

    const matchedOrders: ChatMatchedOrder[] = topOrders.map((o) => ({
      _id: o._id,
      order_code: o.order_code,
      customer_name: o.customer_name,
      customer_phone: o.customer_phone,
      status: o.status,
      total_quantity: o.total_quantity,
      total_amount: o.total_amount,
      shipping_carrier: o.shipping_carrier,
      tracking_code: o.tracking_code,
      estimated_delivery: o.estimated_delivery,
      customer_confirmed_received: o.customer_confirmed_received,
      created_at: o.created_at,
      item_names: (o.items || []).map((it) => `${it.product_name} (x${it.quantity})`),
    }));

    let reply = '';
    if (matchedOrders.length > 0) {
      const summaryLines = matchedOrders.map((o) => {
        const statusText =
          o.status === 'delivered' && !o.customer_confirmed_received
            ? '📦 Shop đã giao — Chờ bạn xác nhận đã nhận hàng'
            : o.status === 'delivered' && o.customer_confirmed_received
            ? '✅ Bạn đã xác nhận nhận hàng'
            : STATUS_LABELS[o.status];
        return `• **${o.order_code}** — ${statusText} • Tổng **${formatVND(o.total_amount)}**${
          o.tracking_code ? ` • Vận đơn: **${o.tracking_code}**` : ''
        }`;
      });
      reply = `Mình tìm thấy **${matchedOrders.length} đơn hàng** khớp thông tin của bạn trên hệ thống **MongoDB**:\n\n${summaryLines.join(
        '\n'
      )}\n\nBạn có thể bấm trực tiếp nút **Xem tiến trình đơn** bên dưới để theo dõi chi tiết, xác nhận đã nhận hàng hoặc đánh giá sản phẩm nhé!`;
    } else if (!payload.user_id && !payload.user_email && !orderCodeMatch && !phoneMatch) {
      reply =
        'Để tra cứu đơn hàng ngay lập tức, bạn vui lòng **đăng nhập tài khoản** hoặc nhắn trực tiếp **Mã đơn hàng** (VD: `DH-2026-8801`) hoặc **Số điện thoại 10 số** bạn đã dùng khi đặt mua nhé!';
    } else {
      reply =
        'Mình chưa tìm thấy đơn hàng nào khớp với thông tin vừa nhập. Bạn kiểm tra lại đúng **Mã đơn hàng (`DH-2026-...`)** hoặc **Số điện thoại đặt hàng**, hoặc liên hệ miễn phí **Hotline 1900 8888** để được hỗ trợ ngay nhé!';
    }

    return {
      reply,
      intent: 'order_lookup',
      recommendedProducts: [],
      matchedOrders,
      suggestions: [
        'Chính sách hoàn hàng 7 ngày & bảo hành?',
        'Khi nào tôi có thể đánh giá sản phẩm?',
        'Gợi ý sản phẩm đang Flash Sale hôm nay',
      ],
      rag: {
        provider: 'Real-Time MongoDB Order Lookup + RAG',
        embeddingModel: ragSearch.embeddingModel,
        llmModel: 'mongodb-order-lookup',
        embeddingDim: ragSearch.embeddingDim,
        totalChunksIndexed: ragSearch.totalChunksIndexed,
        vectorBackend,
        retrievedChunks: toRagTraceChunks(ragSearch.topChunks),
      },
    };
  }

  // =========================================================================
  // BƯỚC B: ÁNH XẠ VECTOR CHUNKS -> THẺ SẢN PHẨM THỰC TẾ TRONG MONGODB
  // =========================================================================
  const [allProducts, allCategories, allReviews] = await Promise.all([
    db.findAll<ProductDocument>('products'),
    db.findAll<CategoryDocument>('categories'),
    db.findAll<ReviewDocument>('reviews'),
  ]);

  const catMap = new Map<string, CategoryDocument>();
  allCategories.forEach((c) => catMap.set(c._id, c));

  // Tính thống kê kho hàng thời gian thực trực tiếp từ MongoDB (luôn chính xác 100% khi Admin thêm/xóa SP)
  const activeProducts = allProducts.filter((p) => p.status !== 'draft');
  const multiCatProductsCount = activeProducts.filter(
    (p) => (p.category_ids?.length || 0) >= 2
  ).length;
  const totalStockCount = activeProducts.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
  const rootCats = allCategories.filter((c) => c.level === 0);
  const subCats = allCategories.filter((c) => c.level > 0);
  const sortedByPrice = [...activeProducts].sort((a, b) => a.price - b.price);
  const cheapestProd = sortedByPrice[0];
  const priciestProd = sortedByPrice[sortedByPrice.length - 1];

  const getDescendantCatIds = (catId: string): Set<string> => {
    const ids = new Set<string>([catId]);
    allCategories.forEach((c) => {
      if (c.parent_id === catId || c.ancestors?.includes(catId)) ids.add(c._id);
    });
    return ids;
  };

  const categoryBreakdownLines = allCategories.map((c) => {
    const targetSet = getDescendantCatIds(c._id);
    const count = activeProducts.filter((p) =>
      (p.category_ids || []).some((cid) => targetSet.has(cid))
    ).length;
    return `${c.level === 0 ? '• [Cha]' : '  ↳ [Con]'} ${c.name}: ${count} sản phẩm`;
  });

  const liveCatalogSummary = [
    `• Tổng số sản phẩm đang kinh doanh: **${activeProducts.length} sản phẩm** (trong đó có **${multiCatProductsCount} sản phẩm gắn đa danh mục ≥ 2 nhóm**).`,
    `• Tổng số danh mục: **${allCategories.length} danh mục** (${rootCats.length} danh mục Cha gốc và ${subCats.length} danh mục Con trực thuộc).`,
    `• Tổng lượng hàng sẵn trong kho: **${totalStockCount} chiếc**.`,
    cheapestProd
      ? `• Sản phẩm giá tốt nhất (rẻ nhất): **${cheapestProd.name}** — **${formatVND(cheapestProd.price)}**.`
      : '',
    priciestProd
      ? `• Sản phẩm cao cấp nhất (giá cao nhất): **${priciestProd.name}** — **${formatVND(priciestProd.price)}**.`
      : '',
    `• Số lượng sản phẩm theo từng danh mục:\n${categoryBreakdownLines.join('\n')}`,
  ]
    .filter(Boolean)
    .join('\n');

  const isCatalogCountQuestion =
    /(bao nhieu san pham|may san pham|tong so san pham|co bao nhieu sp|bao nhieu danh muc|may danh muc|tong ton kho|re nhat|dat nhat)/.test(
      normMsg
    );

  const isPurePolicyOrInfo =
    isCatalogCountQuestion ||
    ((matchedFaqs[0]?.score ?? 0) >= 0.62 &&
      ['shipping', 'payment', 'voucher', 'warranty', 'order', 'account_store'].includes(
        matchedFaqs[0].item.topic
      )) ||
    (ragSearch.topChunks[0]?.category !== 'product' &&
      /(chinh sach|doi tra|bao hanh|freeship|phi ship|voucher|ma giam|thanh toan|vietqr|showroom|dia chi|hotline|gio mo cua|huy don|danh gia|xac nhan nhan|tra gop|loi the|quyen loi|bao lau|may ngay|mien bac|mien nam|mien trung|hoa don|vat|dong kiem)/.test(
        normMsg
      ) &&
      !/(laptop|dien thoai|man hinh|tai nghe|chuot|ban phim|ghe|dong ho|hub|sac|gaming|flash sale|goi y|mua|san pham)/.test(
        normMsg
      ));

  let candidateProducts: ProductDocument[] = [];
  if (/(re nhat|gia thap nhat)/.test(normMsg) && cheapestProd) {
    candidateProducts = [cheapestProd];
  } else if (/(dat nhat|gia cao nhat)/.test(normMsg) && priciestProd) {
    candidateProducts = [priciestProd];
  } else if (!isPurePolicyOrInfo) {
    // 1. Lấy các sản phẩm liên kết trực tiếp từ Top-4 Vector Chunks
    const byIdOrSlug = new Map<string, ProductDocument>();
    for (const chunk of ragSearch.topChunks) {
      if (chunk.category === 'product') {
        const found = allProducts.find(
          (p) =>
            (chunk.product_id && p._id === chunk.product_id) ||
            (chunk.product_slug && p.slug === chunk.product_slug)
        );
        if (found && found.status !== 'draft') {
          byIdOrSlug.set(found._id, found);
        }
      }
    }
    candidateProducts = Array.from(byIdOrSlug.values());

    // 2. Bổ sung lọc thông minh theo nhu cầu đa danh mục & mức giá nếu câu hỏi nhắc rõ danh mục/ngân sách
    const maxPrice = extractMaxPriceConstraint(normMsg);
    const wantsFlashSale = /(flash sale|khuyen mai|giam gia|giam sau|deal hot)/.test(normMsg);
    const wantsGaming = /(gaming|esports|choi game|rtx)/.test(normMsg);
    const wantsOffice = /(van phong|hoc tap|sinh vien|lap trinh|cong thai hoc|lam viec)/.test(normMsg);
    const wantsLaptop = /(laptop|macbook|may tinh)/.test(normMsg);
    const wantsMonitor = /(man hinh|monitor|oled|240hz|180hz|4k)/.test(normMsg);
    const wantsAudio = /(tai nghe|loa|am thanh|chong on|sony|airpods)/.test(normMsg);
    const wantsPhone = /(dien thoai|iphone|samsung|tablet|ipad)/.test(normMsg);

    if (
      maxPrice ||
      wantsFlashSale ||
      wantsGaming ||
      wantsOffice ||
      wantsLaptop ||
      wantsMonitor ||
      wantsAudio ||
      wantsPhone
    ) {
      const smartFiltered = allProducts.filter((p) => {
        if (p.status === 'draft') return false;
        if (maxPrice && p.price > maxPrice) return false;
        const cids = p.category_ids || [];
        if (wantsLaptop && !cids.includes('cat_laptops') && !cids.includes('cat_gaming_laptop'))
          return false;
        if (wantsMonitor && !cids.includes('cat_monitors')) return false;
        if (wantsAudio && !cids.includes('cat_audio')) return false;
        if (wantsPhone && !cids.includes('cat_phones')) return false;
        if (wantsGaming && !cids.includes('cat_gaming') && !cids.includes('cat_gaming_laptop') && !cids.includes('cat_gaming_accessories'))
          return false;
        if (wantsOffice && !cids.includes('cat_office') && !cids.includes('cat_ergonomic') && !cids.includes('cat_desk_setup'))
          return false;
        if (wantsFlashSale && !cids.includes('cat_promotions') && !(p.original_price && p.original_price > p.price))
          return false;
        return true;
      });

      if (smartFiltered.length > 0) {
        // Ưu tiên sản phẩm khớp cả Vector DB + Bộ lọc thông minh, sau đó bổ sung thêm từ smartFiltered
        const merged = new Map<string, ProductDocument>();
        candidateProducts
          .filter((p) => smartFiltered.some((s) => s._id === p._id))
          .forEach((p) => merged.set(p._id, p));
        smartFiltered.forEach((p) => {
          if (!merged.has(p._id)) merged.set(p._id, p);
        });
        candidateProducts = Array.from(merged.values());
      }
    }
  }

  const finalRecommendedRaw = candidateProducts.slice(0, 3);
  const recommendedProducts: ChatRecommendedProduct[] = finalRecommendedRaw.map((p) => {
    const pRevs = allReviews.filter((r) => r.product_id === p._id);
    const avg =
      pRevs.length > 0
        ? Number((pRevs.reduce((s, r) => s + r.rating, 0) / pRevs.length).toFixed(1))
        : undefined;
    return {
      _id: p._id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      price: p.price,
      original_price: p.original_price,
      stock: p.stock,
      thumbnail: p.thumbnail,
      category_names: (p.category_ids || [])
        .map((cid) => catMap.get(cid)?.name)
        .filter((n): n is string => Boolean(n)),
      avg_rating: avg,
      review_count: pRevs.length,
    };
  });

  // =========================================================================
  // BƯỚC C: SINH CÂU TRẢ LỜI CHỐNG ẢO GIÁC QUA LLM 3 TẦNG DỰ PHÒNG
  // =========================================================================
  const llmResult = await generateRagLLMResponse({
    query: message,
    history,
    topChunks: ragSearch.topChunks,
    recommendedProducts: finalRecommendedRaw,
    liveCatalogSummary,
    matchedFaqs: matchedFaqs.map((m) => ({
      id: m.item.id,
      q: m.item.q,
      a: m.item.a,
      score: m.score,
    })),
    customerName: payload.customer_name,
    env,
  });

  const intent: ChatResponsePayload['intent'] =
    ragSearch.topChunks[0]?.category === 'multicat'
      ? 'multicat_guide'
      : recommendedProducts.length > 0
      ? 'product_recommend'
      : 'policy_faq';

  const suggestions =
    intent === 'product_recommend'
      ? [
          'Mã giảm giá Voucher & Freeship áp dụng thế nào?',
          'Chính sách bảo hành 24T & hoàn hàng 7 ngày?',
          'Gợi ý thêm sản phẩm đang Flash Sale',
        ]
      : intent === 'multicat_guide'
      ? [
          'Gợi ý Laptop vừa học tập vừa văn phòng',
          'Sản phẩm Gaming nào đang Flash Sale?',
          'Kiểm tra đơn hàng của tôi',
        ]
      : [
          'Tư vấn laptop học tập & văn phòng',
          'Gợi ý màn hình Gaming OLED 240Hz',
          'Kiểm tra đơn hàng của tôi',
        ];

  return {
    reply: llmResult.reply,
    intent,
    recommendedProducts,
    matchedOrders: [],
    suggestions,
    rag: {
      provider: llmResult.provider,
      embeddingModel: ragSearch.embeddingModel,
      llmModel: llmResult.llmModel,
      embeddingDim: ragSearch.embeddingDim,
      totalChunksIndexed: ragSearch.totalChunksIndexed,
      vectorBackend,
      retrievedChunks: combinedTraceChunks,
    },
  };
}
