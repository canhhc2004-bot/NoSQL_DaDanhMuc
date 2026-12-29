'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Home,
  FolderTree,
  Package,
  Sparkles,
  Layers,
  Search,
  BarChart3,
  TrendingUp,
  Users,
  ShieldCheck,
  RotateCcw,
  Plus,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Filter,
  Smartphone,
  Laptop,
  Monitor,
  Gamepad2,
  Briefcase,
  LayoutGrid,
  ShoppingBag,
  Percent,
  Crown,
  CheckSquare,
  Square,
  Tag,
  X,
  Eye,
  EyeOff,
  Send,
  Copy,
  SlidersHorizontal,
  PackageCheck,
  Pencil,
  Trash2,
  Lock,
  Unlock,
  LogOut,
  CheckCircle2,
  Clock,
  MoreHorizontal,
  ShoppingCart,
  Star,
  Truck,
  BadgeCheck,
  Minus,
  ClipboardList,
  MapPin,
  Phone,
  MessageSquare,
  LogIn,
  UserPlus,
  UserCircle2,
  Zap,
  Menu,
  Headphones,
  Flame,
  CreditCard,
  Mail,
  ArrowRight,
  Upload,
  Image as ImageIcon,
  Heart,
  Ticket,
  Wallet,
  QrCode,
  Banknote,
  History,
  AlertTriangle,
} from 'lucide-react';
import {
  apiFetch,
  Category,
  formatVND,
  Order,
  OrdersResponse,
  OrderStatus,
  Product,
  Review,
  SavedShippingAddress,
  StatsResponse,
  User,
  Voucher,
} from '@/lib/api';
import TechRagChatbot from '@/components/TechRagChatbot';

type WorkspaceSection =
  | 'overview'
  | 'categories_view'
  | 'products_view'
  | 'featured_view'
  | 'multi_filter_view'
  | 'search_view'
  | 'checkout_view'
  | 'orders_history_view'
  | 'admin_stats'
  | 'admin_orders'
  | 'admin_categories'
  | 'admin_products'
  | 'admin_inventory'
  | 'admin_reviews'
  | 'admin_vouchers'
  | 'admin_users';

interface CartItem {
  product: Product;
  quantity: number;
}

export default function UnifiedEcommerceWorkspace({
  initialRole = 'customer',
}: {
  initialRole?: 'customer' | 'admin';
}) {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [roleMode, setRoleMode] = useState<'customer' | 'admin'>(initialRole);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<WorkspaceSection>(
    initialRole === 'admin' ? 'admin_stats' : 'overview'
  );

  // Dữ liệu từ API
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryTree, setCategoryTree] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [allProductsCount, setAllProductsCount] = useState<number>(24);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Giỏ hàng & Thông tin đặt mua (Số lượng, Số điện thoại, Địa chỉ bắt buộc)
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [detailQuantity, setDetailQuantity] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [savedAddresses, setSavedAddresses] = useState<SavedShippingAddress[]>([]);
  const [addressAutoFilled, setAddressAutoFilled] = useState<boolean>(false);
  const addressTouchedRef = useRef<boolean>(false);
  const [checkoutError, setCheckoutError] = useState<string>('');

  // Dữ liệu Đơn hàng (Lịch sử mua hàng, Quá trình vận chuyển & Duyệt đơn Admin)
  const [ordersData, setOrdersData] = useState<OrdersResponse | null>(null);
  const prevPendingCountRef = useRef<number | null>(null);
  const [orderSearchPhone, setOrderSearchPhone] = useState<string>('');
  const [adminOrderFilter, setAdminOrderFilter] = useState<
    'all' | OrderStatus | 'return_requests'
  >('all');
  const [adminOrderSearch, setAdminOrderSearch] = useState<string>('');
  const [dispatchOrderTarget, setDispatchOrderTarget] = useState<Order | null>(null);
  const [dispatchCarrier, setDispatchCarrier] = useState<string>('ShopMini Express 2H');
  const [dispatchTracking, setDispatchTracking] = useState<string>('');
  const [dispatchEta, setDispatchEta] = useState<string>('Dự kiến giao trong 2 giờ nội thành');
  const [dispatchBusy, setDispatchBusy] = useState<boolean>(false);
  const [adminCancelTarget, setAdminCancelTarget] = useState<Order | null>(null);
  const [adminCancelReason, setAdminCancelReason] = useState<string>(
    'Không liên hệ được khách hàng xác nhận đơn'
  );
  const [adminCancelBusy, setAdminCancelBusy] = useState<boolean>(false);

  // Hủy đơn hàng & chọn lý do hủy từ phía Khách hàng
  const CANCEL_ORDER_REASONS = [
    'Muốn thay đổi địa chỉ hoặc số điện thoại nhận hàng',
    'Muốn thay đổi sản phẩm hoặc số lượng đặt mua',
    'Tìm thấy sản phẩm giá tốt hơn hoặc chương trình ưu đãi khác',
    'Thời gian giao hàng dự kiến lâu hơn nhu cầu',
    'Đặt nhầm sản phẩm / không còn nhu cầu mua nữa',
    'Lý do khác',
  ];
  const [cancelOrderTarget, setCancelOrderTarget] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('');
  const [cancelCustomReason, setCancelCustomReason] = useState<string>('');
  const [cancelError, setCancelError] = useState<string>('');
  const [cancellingOrder, setCancellingOrder] = useState<boolean>(false);

  // Chính sách & Điều kiện chấp nhận Hoàn hàng (trong vòng 7 ngày kể từ khi nhận hàng)
  const RETURN_POLICY_CONDITIONS = [
    {
      stt: 1,
      title: 'Thời hạn hoàn hàng',
      rule: 'Gửi yêu cầu trong vòng 7 ngày kể từ khi nhận hàng',
    },
    {
      stt: 2,
      title: 'Tình trạng sản phẩm',
      rule: 'Sản phẩm bị lỗi kỹ thuật, hư hỏng hoặc không đúng mô tả',
    },
    {
      stt: 3,
      title: 'Phụ kiện đi kèm',
      rule: 'Hoàn trả đầy đủ phụ kiện, quà tặng nếu có',
    },
    {
      stt: 4,
      title: 'Hộp và bao bì',
      rule: 'Ưu tiên còn đầy đủ, đặc biệt với sản phẩm công nghệ',
    },
    {
      stt: 5,
      title: 'Bằng chứng',
      rule: 'Có ảnh hoặc video chứng minh tình trạng sản phẩm khi cần',
    },
    {
      stt: 6,
      title: 'Thông tin đơn hàng',
      rule: 'Đơn hàng đã giao thành công và xác định được sản phẩm cần hoàn',
    },
  ];
  const RETURN_ORDER_REASONS = [
    {
      title: 'Sản phẩm bị lỗi kỹ thuật',
      example: 'VD: Laptop không khởi động, điện thoại không nhận sạc.',
    },
    {
      title: 'Sản phẩm bị hư hỏng khi vận chuyển',
      example: 'VD: Màn hình bị vỡ, thiết bị bị móp méo khi nhận hàng.',
    },
    {
      title: 'Giao sai sản phẩm',
      example: 'VD: Đặt iPhone nhưng nhận được sản phẩm khác.',
    },
    {
      title: 'Sản phẩm không đúng mô tả',
      example: 'VD: Sai cấu hình, sai phiên bản hoặc sai thông số đã cam kết.',
    },
    {
      title: 'Thiếu phụ kiện hoặc bộ phận quan trọng',
      example: 'VD: Thiếu bộ sạc hoặc phụ kiện được cam kết trong đơn hàng.',
    },
  ];
  const RETURN_INELIGIBLE_CASES = [
    'Khách hàng đổi ý, không còn nhu cầu sử dụng.',
    'Sản phẩm hư hỏng do người dùng làm rơi, va đập.',
    'Sản phẩm có dấu hiệu bị can thiệp, sửa chữa trái phép.',
    'Yêu cầu gửi quá thời hạn quy định (quá 7 ngày kể từ khi nhận hàng).',
    'Không chứng minh được sản phẩm mua tại ShopMini.',
  ];
  const [returnOrderTarget, setReturnOrderTarget] = useState<Order | null>(null);
  const [returnReason, setReturnReason] = useState<string>('');
  const [returnSelectedItemIds, setReturnSelectedItemIds] = useState<string[]>([]);
  const [returnHasFullAccessories, setReturnHasFullAccessories] = useState<boolean>(true);
  const [returnHasOriginalBox, setReturnHasOriginalBox] = useState<boolean>(true);
  const [returnConfirmPolicy, setReturnConfirmPolicy] = useState<boolean>(false);
  const [returnDescription, setReturnDescription] = useState<string>('');
  const [returnRefundMethod, setReturnRefundMethod] = useState<'exchange_new' | 'bank_refund'>(
    'exchange_new'
  );
  const [returnEvidenceImage, setReturnEvidenceImage] = useState<string>('');
  const [returnEvidenceVideoUrl, setReturnEvidenceVideoUrl] = useState<string>('');
  const [showReturnPolicyDetail, setShowReturnPolicyDetail] = useState<boolean>(true);
  const [returnError, setReturnError] = useState<string>('');
  const [submittingReturn, setSubmittingReturn] = useState<boolean>(false);
  const [adminReturnActionBusyId, setAdminReturnActionBusyId] = useState<string | null>(null);
  const [adminRejectReturnTarget, setAdminRejectReturnTarget] = useState<Order | null>(null);
  const [adminRejectReturnNote, setAdminRejectReturnNote] = useState<string>('');

  // Dữ liệu Đánh giá sản phẩm (trong vòng 30 ngày sau khi giao thành công)
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [adminReviews, setAdminReviews] = useState<Review[]>([]);
  const [productReviews, setProductReviews] = useState<Review[]>([]);
  const [reviewStarFilter, setReviewStarFilter] = useState<'all' | 5 | 4 | 3 | 2 | 1>('all');
  const reviewsSectionRef = useRef<HTMLDivElement | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{
    order: Order;
    productId: string;
    productName: string;
    productThumbnail: string;
  } | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewError, setReviewError] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  // Quản trị Đánh giá (Admin Reviews)
  const [adminRevSearch, setAdminRevSearch] = useState<string>('');
  const [adminRevStarFilter, setAdminRevStarFilter] = useState<'all' | 5 | 4 | 3 | 2 | 1>('all');
  const [adminRevStatusFilter, setAdminRevStatusFilter] = useState<
    'all' | 'unreplied' | 'replied' | 'visible' | 'hidden'
  >('all');
  const [adminRevProductFilter, setAdminRevProductFilter] = useState<string>('all');
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyDraftText, setReplyDraftText] = useState<string>('');
  const [reviewActionBusyId, setReviewActionBusyId] = useState<string | null>(null);

  // Quản trị Voucher (Admin Vouchers + Đồng bộ cho Khách hàng)
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [vchSearch, setVchSearch] = useState<string>('');
  const [vchStatusFilter, setVchStatusFilter] = useState<'all' | 'active' | 'inactive' | 'expired'>('all');
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [vchCode, setVchCode] = useState<string>('');
  const [vchTitle, setVchTitle] = useState<string>('');
  const [vchDesc, setVchDesc] = useState<string>('');
  const [vchType, setVchType] = useState<'fixed' | 'percent'>('fixed');
  const [vchValue, setVchValue] = useState<string>('50000');
  const [vchMaxDiscount, setVchMaxDiscount] = useState<string>('500000');
  const [vchMinOrder, setVchMinOrder] = useState<string>('500000');
  const [vchUsageLimit, setVchUsageLimit] = useState<string>('100');
  const [vchStartDate, setVchStartDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [vchEndDate, setVchEndDate] = useState<string>('2026-12-31');
  const [vchStatus, setVchStatus] = useState<'active' | 'inactive'>('active');
  const [vchSaving, setVchSaving] = useState<boolean>(false);

  // Bộ lọc Khách hàng
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSingleCategory, setActiveSingleCategory] = useState<string>('all');
  const [selectedMultiCategories, setSelectedMultiCategories] = useState<string[]>([]);
  const [multiMatchMode, setMultiMatchMode] = useState<'any' | 'all'>('all');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [priceRange, setPriceRange] = useState<'all' | 'under5' | '5to15' | '15to30' | 'over30'>(
    'all'
  );
  const [brandFilter, setBrandFilter] = useState<string>('all');
  // Bộ lọc ShopMart bên trái (Accordion danh mục, nhiều thương hiệu, khoảng giá nhập tay, Carousel Hero, dropdown Tài khoản)
  const [expandedRootCats, setExpandedRootCats] = useState<string[]>(['cat_electronics']);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [showAllBrands, setShowAllBrands] = useState<boolean>(false);
  const [minPriceInput, setMinPriceInput] = useState<string>('');
  const [maxPriceInput, setMaxPriceInput] = useState<string>('');
  const [appliedMinPrice, setAppliedMinPrice] = useState<number | null>(null);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState<number | null>(null);
  const [brandSectionOpen, setBrandSectionOpen] = useState<boolean>(true);
  const [priceSectionOpen, setPriceSectionOpen] = useState<boolean>(true);
  const [heroSlideIdx, setHeroSlideIdx] = useState<number>(0);
  const [accountMenuOpen, setAccountMenuOpen] = useState<boolean>(false);

  // Yêu thích (Wishlist), Đã xem gần đây, Flash Sale Countdown, Voucher & Thanh toán chuẩn TMĐT thật
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [flashSaleSeconds, setFlashSaleSeconds] = useState<number>(2 * 3600 + 47 * 60 + 18);
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    label: string;
    discount: number;
  } | null>(null);
  const [voucherError, setVoucherError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_qr' | 'ewallet'>('cod');
  const [shippingMethod, setShippingMethod] = useState<'express_2h' | 'standard' | 'store_pickup'>(
    'express_2h'
  );
  const [orderNote, setOrderNote] = useState('');
  const [dbFallbackMode, setDbFallbackMode] = useState<'none' | 'd1-failover' | 'fallback-readonly'>('none');

  // Modal Chi tiết sản phẩm
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailInfoTab, setDetailInfoTab] = useState<'specs' | 'desc'>('specs');

  // Đăng nhập, Đăng ký, Đăng xuất & Modal Phân quyền
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [requireAuthModalOpen, setRequireAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authRedirectAdmin, setAuthRedirectAdmin] = useState(false);
  const [roleInfoModalOpen, setRoleInfoModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('hoang.le@gmail.com');
  const [loginPassword, setLoginPassword] = useState('customer123');
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // State Quản trị viên (CRUD Danh mục, Sản phẩm Đa danh mục, Người dùng)
  const [adminSearch, setAdminSearch] = useState('');
  const [adminFilterCat, setAdminFilterCat] = useState('all');
  const [adminMultiFilter, setAdminMultiFilter] = useState<'all' | 'multi' | 'single'>('all');
  const [bulkSelectedProductIds, setBulkSelectedProductIds] = useState<string[]>([]);
  const [bulkTargetCategoryId, setBulkTargetCategoryId] = useState<string>('');
  const [bulkBusy, setBulkBusy] = useState<boolean>(false);
  // Quản lý tồn kho (Admin Inventory)
  const [invSearch, setInvSearch] = useState<string>('');
  const [invFilterStatus, setInvFilterStatus] = useState<
    'all' | 'in_stock' | 'low_stock' | 'out_of_stock'
  >('all');
  const [invFilterCat, setInvFilterCat] = useState<string>('all');
  const [invDraftStocks, setInvDraftStocks] = useState<Record<string, string>>({});
  const [invSavingId, setInvSavingId] = useState<string | null>(null);

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catParentId, setCatParentId] = useState<string>('');
  const [catDesc, setCatDesc] = useState('');

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prdName, setPrdName] = useState('');
  const [prdSku, setPrdSku] = useState('');
  const [prdPrice, setPrdPrice] = useState('1990000');
  const [prdOriginalPrice, setPrdOriginalPrice] = useState('2490000');
  const [prdStock, setPrdStock] = useState('20');
  const [prdThumbnail, setPrdThumbnail] = useState(
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80'
  );
  const [prdDesc, setPrdDesc] = useState('');
  const [prdFeatured, setPrdFeatured] = useState(true);
  const [prdCategoryIds, setPrdCategoryIds] = useState<string[]>([]);
  const [prdBrand, setPrdBrand] = useState('ASUS');
  const [prdCustomAttrs, setPrdCustomAttrs] = useState<Array<{ key: string; value: string }>>([]);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Thao tác Giỏ hàng & Chọn số lượng mua (Bắt buộc đăng nhập mới được mua)
  const addToCart = (product: Product, qty = 1, openDrawer = true) => {
    if (!currentUser) {
      setRequireAuthModalOpen(true);
      return;
    }
    const validQty = Math.max(1, Math.min(product.stock || 99, qty));
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: Math.min(product.stock || 99, item.quantity + validQty) }
            : item
        );
      }
      return [...prev, { product, quantity: validQty }];
    });
    setCheckoutError('');
    if (openDrawer) {
      setDetailModalOpen(false);
      setCartDrawerOpen(false);
      setRoleMode('customer');
      setActiveSection('checkout_view');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showNotice(`Đã thêm ${validQty} x "${product.name}" vào giỏ hàng!`);
    }
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product._id === productId
            ? {
                ...item,
                quantity: Math.min(
                  item.product.stock || 99,
                  Math.max(0, item.quantity + delta)
                ),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const setCartDirectQty = (productId: string, rawValue: string) => {
    const parsed = parseInt(rawValue, 10);
    if (isNaN(parsed) || parsed <= 0) {
      setCart((prev) =>
        prev.map((item) => (item.product._id === productId ? { ...item, quantity: 1 } : item))
      );
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product._id === productId
          ? { ...item, quantity: Math.min(item.product.stock || 99, parsed) }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // Tải Wishlist & Sản phẩm đã xem gần đây từ localStorage + đồng hồ Flash Sale
  useEffect(() => {
    try {
      const savedWish = window.localStorage.getItem('danosql_wishlist');
      if (savedWish) {
        const parsed = JSON.parse(savedWish);
        if (Array.isArray(parsed)) setWishlistIds(parsed);
      }
      const savedRecent = window.localStorage.getItem('danosql_recent_products');
      if (savedRecent) {
        const parsed = JSON.parse(savedRecent);
        if (Array.isArray(parsed)) setRecentlyViewedIds(parsed);
      }
    } catch {
      // ignore storage error
    }
    const onDbMode = (ev: Event) => {
      const mode = (ev as CustomEvent<{ mode?: string }>).detail?.mode;
      if (mode) {
        if (mode === 'd1-failover') setDbFallbackMode('d1-failover');
        else if (mode === 'fallback-readonly') setDbFallbackMode('fallback-readonly');
        else setDbFallbackMode('none');
      }
    };
    window.addEventListener('danosql:db-mode', onDbMode);

    const timer = window.setInterval(() => {
      setFlashSaleSeconds((s) => (s > 1 ? s - 1 : 3 * 3600));
    }, 1000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('danosql:db-mode', onDbMode);
    };
  }, []);

  const toggleWishlist = (product: Product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product._id);
      const next = exists ? prev.filter((id) => id !== product._id) : [product._id, ...prev];
      try {
        window.localStorage.setItem('danosql_wishlist', JSON.stringify(next));
      } catch {
        // ignore
      }
      showNotice(
        exists
          ? `Đã bỏ "${product.name}" khỏi danh sách Yêu thích`
          : `Đã lưu "${product.name}" vào danh sách Yêu thích ❤️`
      );
      return next;
    });
  };

  // Tính phí vận chuyển (miễn phí đơn >= 500K hoặc nhận tại Showroom) & giảm giá Voucher
  const FREE_SHIP_THRESHOLD = 500000;
  const shippingFee =
    shippingMethod === 'store_pickup'
      ? 0
      : totalCartAmount === 0 || totalCartAmount >= FREE_SHIP_THRESHOLD
      ? 0
      : shippingMethod === 'standard'
      ? 20000
      : 30000;

  const isVoucherExpiredClient = (v: Voucher) => {
    if (!v.end_date) return false;
    const endTs = new Date(`${v.end_date}T23:59:59`).getTime();
    return !Number.isNaN(endTs) && Date.now() > endTs;
  };

  const AVAILABLE_VOUCHERS = (
    vouchers.length > 0
      ? vouchers
          .filter(
            (v) =>
              v.status === 'active' &&
              !isVoucherExpiredClient(v) &&
              (v.usage_limit <= 0 || (v.used_count || 0) < v.usage_limit)
          )
          .map((v) => ({
            code: v.code.toUpperCase(),
            label: v.title,
            minOrder: Number(v.min_order_value) || 0,
            flat: v.discount_type === 'fixed' ? Number(v.discount_value) || 0 : 0,
            pct: v.discount_type === 'percent' ? (Number(v.discount_value) || 0) / 100 : 0,
            max:
              v.discount_type === 'percent'
                ? Number(v.max_discount) || 500000
                : Number(v.discount_value) || 0,
          }))
      : [
          { code: 'DIENMAY50K', label: 'Giảm 50.000đ mọi đơn từ 500K', minOrder: 500000, flat: 50000, pct: 0, max: 50000 },
          { code: 'FLASH100K', label: 'Giảm 100.000đ đơn từ 3 triệu', minOrder: 3000000, flat: 100000, pct: 0, max: 100000 },
          { code: 'VIP5', label: 'Giảm 5% (tối đa 500.000đ)', minOrder: 1000000, flat: 0, pct: 0.05, max: 500000 },
        ]
  );

  const applyVoucherCode = (rawCode?: string) => {
    const code = (rawCode ?? voucherInput).trim().toUpperCase();
    setVoucherError('');
    if (!code) {
      setAppliedVoucher(null);
      return;
    }
    const found = AVAILABLE_VOUCHERS.find((v) => v.code === code);
    if (!found) {
      const sampleCodes = AVAILABLE_VOUCHERS.slice(0, 3)
        .map((v) => v.code)
        .join(', ');
      setVoucherError(
        sampleCodes
          ? `Mã giảm giá không hợp lệ hoặc đã hết hạn! Hãy thử: ${sampleCodes}.`
          : 'Hiện chưa có mã giảm giá nào đang hoạt động.'
      );
      return;
    }
    if (totalCartAmount < found.minOrder) {
      setVoucherError(`Mã ${found.code} áp dụng cho đơn từ ${formatVND(found.minOrder)} trở lên.`);
      return;
    }
    const discount =
      found.pct > 0 ? Math.min(found.max, Math.round(totalCartAmount * found.pct)) : found.flat;
    setVoucherInput(found.code);
    setAppliedVoucher({ code: found.code, label: found.label, discount });
    showNotice(`Áp dụng mã ${found.code} thành công (-${formatVND(discount)})!`);
  };

  const voucherDiscount = appliedVoucher
    ? Math.min(appliedVoucher.discount, totalCartAmount)
    : 0;
  const finalPayableAmount = Math.max(0, totalCartAmount + shippingFee - voucherDiscount);

  const flashHours = String(Math.floor(flashSaleSeconds / 3600)).padStart(2, '0');
  const flashMins = String(Math.floor((flashSaleSeconds % 3600) / 60)).padStart(2, '0');
  const flashSecs = String(flashSaleSeconds % 60).padStart(2, '0');

  const availableBrands = Array.from(
    new Set(
      products
        .map((p) => p.attributes?.brand?.trim())
        .filter((b): b is string => Boolean(b))
    )
  ).slice(0, 12);

  const brandCounts = products.reduce<Record<string, number>>((acc, p) => {
    const b = p.attributes?.brand?.trim();
    if (b) acc[b] = (acc[b] || 0) + 1;
    return acc;
  }, {});

  const sortedBrandsWithCount = Object.entries(brandCounts).sort((a, b) => b[1] - a[1]);

  const toggleExpandRootCat = (catId: string) => {
    setExpandedRootCats((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const toggleSidebarBrand = (brand: string) => {
    setBrandFilter('all');
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
    if (activeSection === 'overview' || activeSection === 'categories_view') {
      setActiveSection('products_view');
    }
  };

  const applyCustomPriceRange = () => {
    const rawMin = minPriceInput.replace(/[^\d]/g, '');
    const rawMax = maxPriceInput.replace(/[^\d]/g, '');
    const parsedMin = rawMin ? Number(rawMin) : null;
    const parsedMax = rawMax ? Number(rawMax) : null;
    setPriceRange('all');
    setAppliedMinPrice(parsedMin);
    setAppliedMaxPrice(parsedMax);
    if (activeSection === 'overview' || activeSection === 'categories_view') {
      setActiveSection('products_view');
    }
    showNotice('Đã áp dụng bộ lọc khoảng giá!');
  };

  const filteredDisplayProducts = products.filter((p) => {
    const brandName = (p.attributes?.brand || '').trim();
    if (selectedBrands.length > 0 && !selectedBrands.includes(brandName)) {
      return false;
    }
    if (brandFilter !== 'all' && brandName !== brandFilter) {
      return false;
    }
    if (appliedMinPrice !== null && p.price < appliedMinPrice) return false;
    if (appliedMaxPrice !== null && p.price > appliedMaxPrice) return false;
    if (priceRange === 'under5' && p.price >= 1000000) return false;
    if (priceRange === '5to15' && (p.price < 1000000 || p.price > 3000000)) return false;
    if (priceRange === '15to30' && (p.price < 3000000 || p.price > 6000000)) return false;
    if (priceRange === 'over30' && p.price <= 6000000) return false;
    return true;
  });

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p._id));
  const recentlyViewedProducts = recentlyViewedIds
    .map((id) => products.find((p) => p._id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);

  // Đồng bộ đơn hàng tự động (không cần F5) cho Admin & Khách hàng
  const syncOrdersRealtime = useCallback(async () => {
    try {
      if (roleMode === 'admin') {
        const ordData = await apiFetch<OrdersResponse>('/api/orders');
        const nextPending = ordData.counts.pending || 0;
        const hasNewPending =
          prevPendingCountRef.current !== null &&
          nextPending > prevPendingCountRef.current;
        if (hasNewPending) {
          const added = nextPending - (prevPendingCountRef.current || 0);
          setToast(`Có ${added} đơn hàng mới vừa được đặt, đang chờ duyệt!`);
          setTimeout(() => setToast(''), 4000);
        }
        prevPendingCountRef.current = nextPending;
        setOrdersData(ordData);
        if (hasNewPending) {
          const statsData = await apiFetch<StatsResponse>('/api/stats');
          setStats(statsData);
        }
      } else {
        const ordData = await apiFetch<OrdersResponse>('/api/orders');
        setOrdersData(ordData);
      }
    } catch {
      // Bỏ qua lỗi mạng thoáng qua khi tự động đồng bộ nền
    }
  }, [roleMode]);

  const bgSyncInFlightRef = useRef(false);

  // Tải riêng thống kê (1 request duy nhất, nhẹ và nhanh cho tab Thống kê hệ thống)
  const refreshStatsOnly = useCallback(async () => {
    try {
      const statsData = await apiFetch<StatsResponse>('/api/stats');
      setStats(statsData);
      setAllProductsCount(statsData.summary.total_products);
    } catch {
      // ignore transient error
    }
  }, []);

  // Tải riêng danh mục (1 request duy nhất)
  const refreshCategoriesOnly = useCallback(async () => {
    try {
      const catData = await apiFetch<{ categories: Category[]; tree: Category[] }>('/api/categories');
      setCategories(catData.categories);
      setCategoryTree(catData.tree);
    } catch {
      // ignore transient error
    }
  }, []);

  const refreshReviewsOnly = useCallback(async () => {
    try {
      const [pubRes, allRes] = await Promise.allSettled([
        apiFetch<{ total: number; reviews: Review[] }>('/api/reviews'),
        apiFetch<{ total: number; reviews: Review[] }>('/api/reviews?include_hidden=true'),
      ]);
      if (pubRes.status === 'fulfilled') {
        setAllReviews(pubRes.value.reviews || []);
      }
      if (allRes.status === 'fulfilled') {
        setAdminReviews(allRes.value.reviews || []);
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshVouchersOnly = useCallback(async () => {
    try {
      const vchData = await apiFetch<{ total: number; vouchers: Voucher[] }>('/api/vouchers');
      setVouchers(vchData.vouchers || []);
    } catch {
      // ignore
    }
  }, []);

  // Tải dữ liệu tổng hợp (dùng Promise.allSettled để lỗi thoáng qua ở 1 API không chặn cập nhật Thống kê)
  const loadBaseData = useCallback(async () => {
    try {
      const [statsRes, catRes, usrRes, ordRes, revRes, adminRevRes, vchRes] =
        await Promise.allSettled([
          apiFetch<StatsResponse>('/api/stats'),
          apiFetch<{ categories: Category[]; tree: Category[] }>('/api/categories'),
          apiFetch<{ users: User[] }>('/api/users'),
          apiFetch<OrdersResponse>('/api/orders'),
          apiFetch<{ total: number; reviews: Review[] }>('/api/reviews'),
          apiFetch<{ total: number; reviews: Review[] }>('/api/reviews?include_hidden=true'),
          apiFetch<{ total: number; vouchers: Voucher[] }>('/api/vouchers'),
        ]);
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value);
        setAllProductsCount(statsRes.value.summary.total_products);
      }
      if (catRes.status === 'fulfilled') {
        setCategories(catRes.value.categories);
        setCategoryTree(catRes.value.tree);
      }
      if (usrRes.status === 'fulfilled') {
        setUsers(usrRes.value.users);
      }
      if (ordRes.status === 'fulfilled') {
        prevPendingCountRef.current = ordRes.value.counts.pending || 0;
        setOrdersData(ordRes.value);
      }
      if (revRes.status === 'fulfilled') {
        setAllReviews(revRes.value.reviews || []);
      }
      if (adminRevRes.status === 'fulfilled') {
        setAdminReviews(adminRevRes.value.reviews || []);
      }
      if (vchRes.status === 'fulfilled') {
        setVouchers(vchRes.value.vouchers || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  // Số ngày còn lại trong thời hạn 7 ngày Hoàn hàng (kiểu TikTok Shop: hết 7 ngày tự động chốt Hoàn thành)
  const getOrderReturnDaysLeft = (order: Order): number => {
    if (order.status !== 'delivered') return 0;
    const deliveredEvent = [...(order.timeline || [])]
      .reverse()
      .find((ev) => ev.status === 'delivered');
    const deliveredStr =
      order.delivered_at || deliveredEvent?.updated_at || order.created_at;
    const remainingMs = new Date(deliveredStr).getTime() + 7 * 24 * 60 * 60 * 1000 - Date.now();
    if (remainingMs <= 0) return 0;
    return Math.max(1, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
  };

  // Kiểm tra điều kiện đánh giá sản phẩm (luồng TikTok Shop):
  // 1) Đơn hàng đã giao thành công (delivered) — tự động mở khóa đánh giá ngay, không cần bấm xác nhận thủ công
  // 2) Còn trong thời hạn 30 ngày kể từ khi giao hàng thành công
  const getOrderReviewWindow = (order: Order) => {
    if (order.status !== 'delivered') {
      return { canReview: false, isExpired: false, daysLeft: 0 };
    }
    const deliveredEvent = [...(order.timeline || [])]
      .reverse()
      .find((ev) => ev.status === 'delivered');
    const deliveredStr =
      order.delivered_at || deliveredEvent?.updated_at || order.created_at;
    const deliveredMs = new Date(deliveredStr).getTime();
    const windowMs = 30 * 24 * 60 * 60 * 1000;
    const remainingMs = deliveredMs + windowMs - Date.now();
    if (remainingMs <= 0) {
      return { canReview: false, isExpired: true, daysLeft: 0 };
    }
    const daysLeft = Math.max(1, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
    return { canReview: true, isExpired: false, daysLeft };
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setReviewError('');
    if (!reviewComment.trim()) {
      setReviewError('Vui lòng nhập nội dung nhận xét về sản phẩm!');
      return;
    }

    setSubmittingReview(true);
    try {
      await apiFetch<{ message: string; review: Review }>('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          order_id: reviewTarget.order._id,
          product_id: reviewTarget.productId,
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      const reviewedProductId = reviewTarget.productId;
      setReviewTarget(null);
      setReviewRating(5);
      setReviewComment('');
      await Promise.all([loadBaseData(), loadProducts()]);
      if (detailModalOpen && selectedProduct?._id === reviewedProductId) {
        await openProductDetail(reviewedProductId, true);
      }
      showNotice('Cảm ơn bạn đã gửi đánh giá sản phẩm!');
    } catch (err: unknown) {
      setReviewError(err instanceof Error ? err.message : 'Không thể gửi đánh giá');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!currentUser) {
      setCartDrawerOpen(false);
      setRequireAuthModalOpen(true);
      return;
    }

    const phoneClean = customerPhone.trim();
    const addressClean = customerAddress.trim();

    if (!phoneClean) {
      setCheckoutError('Vui lòng nhập Số điện thoại người nhận để đặt mua!');
      return;
    }
    if (!/^[0-9+()\-\s]{9,15}$/.test(phoneClean)) {
      setCheckoutError('Số điện thoại không hợp lệ (cần từ 9 - 11 chữ số)!');
      return;
    }
    if (!addressClean) {
      setCheckoutError('Vui lòng nhập Địa chỉ giao hàng cụ thể để đặt mua!');
      return;
    }

    try {
      const orderPayload = {
        user_id: currentUser._id,
        customer_email: currentUser.email,
        customer_name: customerName.trim() || currentUser.full_name || 'Khách mua hàng',
        customer_phone: phoneClean,
        customer_address: addressClean,
        shipping_method: shippingMethod,
        payment_method: paymentMethod,
        voucher_code: appliedVoucher?.code || undefined,
        order_note: orderNote.trim() || undefined,
        items: cart.map((item) => ({
          product_id: item.product._id,
          product_name: item.product.name,
          sku: item.product.sku,
          price: item.product.price,
          quantity: item.quantity,
          thumbnail: item.product.thumbnail,
        })),
      };

      const res = await apiFetch<{
        message: string;
        order: Order;
        saved_addresses?: SavedShippingAddress[];
      }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });

      // Tự động lưu thông tin giao hàng vào trình duyệt & cập nhật danh sách địa chỉ đã lưu cho lần mua sau
      if (shippingMethod !== 'store_pickup') {
        const latestEntry: SavedShippingAddress = {
          recipient_name: orderPayload.customer_name,
          phone: phoneClean,
          address: addressClean,
          updated_at: new Date().toISOString(),
        };
        const nextSaved =
          res.saved_addresses && res.saved_addresses.length > 0
            ? res.saved_addresses
            : [
                latestEntry,
                ...savedAddresses.filter(
                  (a) =>
                    a.address.trim().toLowerCase() !== addressClean.toLowerCase() ||
                    a.phone.trim() !== phoneClean
                ),
              ].slice(0, 3);
        setSavedAddresses(nextSaved);
        setAddressAutoFilled(true);
        addressTouchedRef.current = false;
        try {
          const orderedKey = `${phoneClean}::${addressClean.toLowerCase()}`;
          const prevStorageRaw = window.localStorage.getItem(
            `shopmini_shipping_${currentUser._id}`
          );
          const prevStorage = prevStorageRaw
            ? (JSON.parse(prevStorageRaw) as { deleted_addresses?: string[] })
            : null;
          const nextDeleted = Array.from(
            new Set([
              ...(prevStorage?.deleted_addresses || []),
              ...(currentUser.deleted_addresses || []),
            ])
          ).filter((k) => k !== orderedKey);
          window.localStorage.setItem(
            `shopmini_shipping_${currentUser._id}`,
            JSON.stringify({
              recipient_name: orderPayload.customer_name,
              phone: phoneClean,
              address: addressClean,
              saved_addresses: nextSaved,
              deleted_addresses: nextDeleted,
            })
          );
          const updatedUser: User = {
            ...currentUser,
            default_phone: phoneClean,
            default_address: addressClean,
            saved_addresses: nextSaved,
            deleted_addresses: nextDeleted,
          };
          setCurrentUser(updatedUser);
          window.localStorage.setItem('danosql_user', JSON.stringify(updatedUser));
        } catch {
          // ignore
        }
      }

      setCart([]);
      setAppliedVoucher(null);
      setVoucherInput('');
      setOrderNote('');
      setShippingMethod('express_2h');
      setCartDrawerOpen(false);
      await Promise.all([loadBaseData(), loadProducts()]);
      try {
        window.localStorage.setItem('danosql_orders_sync', String(Date.now()));
      } catch {
        // ignore
      }
      setActiveSection('orders_history_view');
      showNotice(
        `Đặt hàng thành công (Mã đơn: ${res.order.order_code})! Địa chỉ giao hàng đã được tự động lưu cho lần mua tiếp theo.`
      );
    } catch (err: unknown) {
      setCheckoutError(err instanceof Error ? err.message : 'Lỗi khi tạo đơn hàng');
    }
  };

  const openDispatchModal = (order: Order) => {
    const defaultCarrier =
      order.shipping_carrier ||
      (order.shipping_method === 'store_pickup'
        ? 'Nhận tại Showroom ShopMini'
        : order.shipping_method === 'standard'
        ? 'Giao Hàng Nhanh (GHN)'
        : 'ShopMini Express 2H');
    const prefix = defaultCarrier.toLowerCase().includes('ghn')
      ? 'GHN'
      : defaultCarrier.toLowerCase().includes('viettel')
      ? 'VTP'
      : defaultCarrier.toLowerCase().includes('ghtk')
      ? 'GHTK'
      : defaultCarrier.toLowerCase().includes('showroom')
      ? 'PICKUP'
      : 'DMM2H';
    setDispatchOrderTarget(order);
    setDispatchCarrier(defaultCarrier);
    setDispatchTracking(order.tracking_code || `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`);
    setDispatchEta(
      order.estimated_delivery ||
        (order.shipping_method === 'standard'
          ? 'Dự kiến giao trong 1 – 3 ngày làm việc'
          : order.shipping_method === 'store_pickup'
          ? 'Sẵn sàng nhận tại Showroom sau 30 phút'
          : 'Dự kiến giao trong 2 giờ nội thành')
    );
  };

  const handleConfirmDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchOrderTarget) return;
    setDispatchBusy(true);
    try {
      const res = await apiFetch<{ message: string; order: Order }>(
        `/api/orders/${dispatchOrderTarget._id}/status`,
        {
          method: 'PUT',
          body: JSON.stringify({
            status: 'shipping',
            shipping_carrier: dispatchCarrier.trim(),
            tracking_code: dispatchTracking.trim(),
            estimated_delivery: dispatchEta.trim(),
          }),
        }
      );
      showNotice(res.message);
      setDispatchOrderTarget(null);
      await loadBaseData();
      try {
        window.localStorage.setItem('danosql_orders_sync', String(Date.now()));
      } catch {
        // ignore
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi bàn giao vận chuyển');
    } finally {
      setDispatchBusy(false);
    }
  };

  const handleConfirmAdminCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminCancelTarget) return;
    if (!adminCancelReason.trim()) {
      alert('Vui lòng nhập lý do hủy đơn hàng!');
      return;
    }
    setAdminCancelBusy(true);
    try {
      const res = await apiFetch<{ message: string; order: Order }>(
        `/api/orders/${adminCancelTarget._id}/status`,
        {
          method: 'PUT',
          body: JSON.stringify({
            status: 'cancelled',
            cancelled_by: 'admin',
            cancel_reason: adminCancelReason.trim(),
          }),
        }
      );
      showNotice(res.message);
      setAdminCancelTarget(null);
      await Promise.all([loadBaseData(), loadProducts()]);
      try {
        window.localStorage.setItem('danosql_orders_sync', String(Date.now()));
      } catch {
        // ignore
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi hủy đơn hàng');
    } finally {
      setAdminCancelBusy(false);
    }
  };

  const formatPaymentLabel = (pm?: Order['payment_method']) => {
    if (pm === 'bank_qr') return 'Chuyển khoản QR Ngân hàng (VietQR)';
    if (pm === 'ewallet') return 'Ví điện tử MoMo / VNPay';
    return 'Thanh toán khi nhận hàng (COD)';
  };

  // Quản trị viên Duyệt đơn & Cập nhật quá trình vận chuyển
  const handleUpdateOrderStatus = async (order: Order, nextStatus: OrderStatus) => {
    try {
      const res = await apiFetch<{ message: string; order: Order }>(
        `/api/orders/${order._id}/status`,
        {
          method: 'PUT',
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      showNotice(res.message);
      await loadBaseData();
      try {
        window.localStorage.setItem('danosql_orders_sync', String(Date.now()));
      } catch {
        // ignore
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi cập nhật trạng thái đơn');
    }
  };

  // Khách hàng mở hộp thoại Hủy đơn hàng & chọn lý do
  const openCancelOrderModal = (order: Order) => {
    setCancelOrderTarget(order);
    setCancelReason(CANCEL_ORDER_REASONS[0]);
    setCancelCustomReason('');
    setCancelError('');
  };

  const handleCustomerCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelOrderTarget) return;
    setCancelError('');

    const finalReason =
      cancelReason === 'Lý do khác' ? cancelCustomReason.trim() : cancelReason.trim();
    if (!finalReason) {
      setCancelError('Vui lòng chọn hoặc nhập lý do hủy đơn hàng!');
      return;
    }

    setCancellingOrder(true);
    try {
      const res = await apiFetch<{ message: string; order: Order }>(
        `/api/orders/${cancelOrderTarget._id}/status`,
        {
          method: 'PUT',
          body: JSON.stringify({
            status: 'cancelled',
            cancel_reason: finalReason,
            cancelled_by: 'customer',
          }),
        }
      );
      setCancelOrderTarget(null);
      setCancelReason('');
      setCancelCustomReason('');
      await Promise.all([loadBaseData(), loadProducts()]);
      try {
        window.localStorage.setItem('danosql_orders_sync', String(Date.now()));
      } catch {
        // ignore
      }
      showNotice(res.message);
    } catch (err: unknown) {
      setCancelError(err instanceof Error ? err.message : 'Không thể hủy đơn hàng lúc này');
    } finally {
      setCancellingOrder(false);
    }
  };

  // Kiểm tra đơn hàng đủ điều kiện gửi yêu cầu hoàn hàng (đã giao <= 30 ngày & chưa có yêu cầu đang xử lý)
  const canRequestReturnOrder = (order: Order) => {
    if (order.status !== 'delivered') return false;
    if (order.return_request && order.return_request.status !== 'rejected') return false;
    const deliveredEvent = [...(order.timeline || [])]
      .reverse()
      .find((ev) => ev.status === 'delivered');
    const refStr =
      order.customer_received_at ||
      order.delivered_at ||
      deliveredEvent?.updated_at ||
      order.created_at;
    const elapsedMs = Date.now() - new Date(refStr).getTime();
    return elapsedMs <= 7 * 24 * 60 * 60 * 1000;
  };

  const openReturnOrderModal = (order: Order) => {
    setReturnOrderTarget(order);
    setReturnReason(RETURN_ORDER_REASONS[0].title);
    setReturnSelectedItemIds((order.items || []).map((it) => it.product_id));
    setReturnHasFullAccessories(true);
    setReturnHasOriginalBox(true);
    setReturnConfirmPolicy(false);
    setReturnDescription('');
    setReturnRefundMethod('exchange_new');
    setReturnEvidenceImage('');
    setReturnEvidenceVideoUrl('');
    setShowReturnPolicyDetail(false);
    setReturnError('');
  };

  const handleReturnEvidenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setReturnError('Vui lòng chọn đúng tệp hình ảnh (JPG, PNG, WEBP)!');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 720;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          setReturnEvidenceImage(canvas.toDataURL('image/jpeg', 0.78));
          setReturnError('');
        } else if (typeof reader.result === 'string') {
          setReturnEvidenceImage(reader.result);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmitReturnRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrderTarget) return;
    setReturnError('');

    if (returnSelectedItemIds.length === 0) {
      setReturnError('Vui lòng chọn ít nhất 1 sản phẩm cần hoàn trong đơn hàng!');
      return;
    }

    const finalReason = returnReason.trim();
    if (!finalReason) {
      setReturnError('Vui lòng chọn trường hợp / lý do yêu cầu hoàn hàng!');
      return;
    }

    if (!returnHasFullAccessories) {
      setReturnError(
        'Vui lòng xác nhận hoàn trả đầy đủ phụ kiện, quà tặng đi kèm (nếu có) theo điều kiện hoàn hàng!'
      );
      return;
    }

    if (!returnConfirmPolicy) {
      setReturnError(
        'Vui lòng xác nhận sản phẩm đáp ứng điều kiện chính sách hoàn hàng của ShopMini (không do rơi vỡ/va đập người dùng hoặc sửa chữa trái phép)!'
      );
      return;
    }

    setSubmittingReturn(true);
    try {
      const res = await apiFetch<{ message: string; order: Order }>(
        `/api/orders/${returnOrderTarget._id}/return-request`,
        {
          method: 'POST',
          body: JSON.stringify({
            reason: finalReason,
            description: returnDescription.trim() || undefined,
            refund_method: returnRefundMethod,
            selected_item_ids: returnSelectedItemIds,
            has_full_accessories: returnHasFullAccessories,
            has_original_box: returnHasOriginalBox,
            evidence_image: returnEvidenceImage || undefined,
            evidence_video_url: returnEvidenceVideoUrl.trim() || undefined,
          }),
        }
      );
      setReturnOrderTarget(null);
      await loadBaseData();
      try {
        window.localStorage.setItem('danosql_orders_sync', String(Date.now()));
      } catch {
        // ignore
      }
      showNotice(res.message);
    } catch (err: unknown) {
      setReturnError(err instanceof Error ? err.message : 'Không thể gửi yêu cầu hoàn hàng lúc này');
    } finally {
      setSubmittingReturn(false);
    }
  };

  const handleAdminReturnAction = async (
    order: Order,
    status: 'approved' | 'rejected' | 'refunded',
    adminNote?: string
  ) => {
    setAdminReturnActionBusyId(order._id);
    try {
      const res = await apiFetch<{ message: string; order: Order }>(
        `/api/orders/${order._id}/return-request`,
        {
          method: 'PUT',
          body: JSON.stringify({
            status,
            admin_note: adminNote?.trim() || undefined,
          }),
        }
      );
      setAdminRejectReturnTarget(null);
      setAdminRejectReturnNote('');
      await loadBaseData();
      try {
        window.localStorage.setItem('danosql_orders_sync', String(Date.now()));
      } catch {
        // ignore
      }
      showNotice(res.message);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi xử lý yêu cầu hoàn hàng');
    } finally {
      setAdminReturnActionBusyId(null);
    }
  };

  const loadProducts = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set('q', searchQuery.trim());
        if (selectedMultiCategories.length > 0) {
          params.set('categories', selectedMultiCategories.join(','));
          params.set('mode', multiMatchMode);
        } else if (activeSingleCategory !== 'all') {
          params.set('category', activeSingleCategory);
        }
        if (onlyFeatured) params.set('featured', 'true');
        params.set('sort', sortBy);

        const data = await apiFetch<{ total: number; products: Product[] }>(
          `/api/products?${params.toString()}`
        );
        setProducts(data.products);

        // Đồng bộ ngay tổng số sản phẩm ở Sidebar khi không áp bộ lọc để luôn khớp 100%
        const isUnfiltered =
          !searchQuery.trim() &&
          activeSingleCategory === 'all' &&
          selectedMultiCategories.length === 0 &&
          !onlyFeatured;
        if (isUnfiltered) {
          setAllProductsCount(data.total);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [searchQuery, activeSingleCategory, selectedMultiCategories, multiMatchMode, onlyFeatured, sortBy]
  );

  useEffect(() => {
    loadBaseData();
  }, [loadBaseData]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Tự động đồng bộ gọn nhẹ theo đúng tab đang mở (tránh bắn nhiều request song song gây 503 trên Cloudflare Free)
  useEffect(() => {
    if (!authChecked) return;

    const refreshActiveTabLight = async (includeRelated = false) => {
      if (document.visibilityState !== 'visible' || bgSyncInFlightRef.current) return;
      bgSyncInFlightRef.current = true;
      try {
        if (activeSection === 'admin_stats') {
          await refreshStatsOnly();
        } else if (activeSection === 'admin_orders' || activeSection === 'orders_history_view') {
          await syncOrdersRealtime();
        } else if (activeSection === 'admin_categories' || activeSection === 'categories_view') {
          await refreshCategoriesOnly();
          if (includeRelated) await loadProducts(true);
        } else if (activeSection === 'admin_reviews') {
          await refreshReviewsOnly();
        } else if (activeSection === 'admin_vouchers') {
          await refreshVouchersOnly();
        } else if (activeSection === 'admin_users') {
          const usrData = await apiFetch<{ users: User[] }>('/api/users');
          setUsers(usrData.users);
        } else if (
          activeSection === 'overview' ||
          activeSection === 'products_view' ||
          activeSection === 'featured_view' ||
          activeSection === 'multi_filter_view' ||
          activeSection === 'admin_products'
        ) {
          await loadProducts(true);
          if (includeRelated) await refreshCategoriesOnly();
        }
      } catch {
        // ignore transient sync error
      } finally {
        bgSyncInFlightRef.current = false;
      }
    };

    // Định kỳ 6s gọi duy nhất 1 request nhẹ (có khóa chống chồng chéo, không gây 503)
    const intervalId = window.setInterval(() => {
      refreshActiveTabLight(false);
    }, 6000);
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        refreshActiveTabLight(true);
      }
    };
    const handleStorage = async (e: StorageEvent) => {
      if (e.key === 'danosql_orders_sync') {
        await syncOrdersRealtime();
        if (activeSection === 'admin_stats') {
          await refreshStatsOnly();
        }
      } else if (e.key === 'danosql_catalog_sync') {
        await loadProducts(true);
        await refreshStatsOnly();
        await refreshCategoriesOnly();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('storage', handleStorage);
    };
  }, [
    authChecked,
    activeSection,
    syncOrdersRealtime,
    loadProducts,
    refreshStatsOnly,
    refreshCategoriesOnly,
  ]);

  // Kiểm tra phiên đăng nhập: nếu chưa đăng nhập (và không chọn xem khách), chuyển ra trang /login riêng trước khi vào web
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('danosql_user');
      const isGuest = window.sessionStorage.getItem('danosql_guest') === '1';

      if (saved) {
        const parsed = JSON.parse(saved) as User;

        // Bắt buộc đăng nhập lại khi chuyển đổi vai trò giữa Admin và Khách hàng
        if (initialRole === 'admin' && parsed.role !== 'admin') {
          window.localStorage.removeItem('danosql_user');
          window.sessionStorage.removeItem('danosql_guest');
          router.replace('/login?next=admin&switched=1');
          return;
        }
        if (initialRole === 'customer' && parsed.role === 'admin') {
          window.localStorage.removeItem('danosql_user');
          window.sessionStorage.removeItem('danosql_guest');
          router.replace('/login?next=customer&switched=1');
          return;
        }

        setCurrentUser(parsed);
        if (parsed.full_name) {
          setCustomerName(parsed.full_name);
        }
        setAuthChecked(true);
        return;
      }

      if (initialRole === 'admin') {
        router.replace('/login?next=admin');
        return;
      }

      if (!isGuest) {
        router.replace('/login');
        return;
      }

      setAuthChecked(true);
    } catch {
      setAuthChecked(true);
    }
  }, [initialRole, router]);

  // Tự động nạp lại địa chỉ & SĐT giao hàng đã lưu của khách hàng cho các lần mua tiếp theo
  useEffect(() => {
    if (!currentUser || roleMode !== 'customer') return;

    const freshUser = users.find((u) => u._id === currentUser._id) || currentUser;
    const deletedKeys = new Set<string>([
      ...(currentUser.deleted_addresses || []),
      ...(freshUser.deleted_addresses || []),
    ]);

    let parsedStorage: {
      recipient_name?: string;
      phone?: string;
      address?: string;
      saved_addresses?: SavedShippingAddress[];
      deleted_addresses?: string[];
    } | null = null;

    try {
      const raw = window.localStorage.getItem(`shopmini_shipping_${currentUser._id}`);
      if (raw) {
        parsedStorage = JSON.parse(raw);
        (parsedStorage?.deleted_addresses || []).forEach((k) => deletedKeys.add(k));
      }
    } catch {
      // ignore
    }

    const collected: SavedShippingAddress[] = [];
    const pushUnique = (entry?: Partial<SavedShippingAddress> | null) => {
      if (!entry?.address?.trim() || !entry?.phone?.trim()) return;
      const addrClean = entry.address.trim();
      const phoneClean = entry.phone.trim();
      const key = `${phoneClean}::${addrClean.toLowerCase()}`;
      if (deletedKeys.has(key)) return;
      if (
        collected.some(
          (c) => c.address.toLowerCase() === addrClean.toLowerCase() && c.phone === phoneClean
        )
      ) {
        return;
      }
      collected.push({
        recipient_name: entry.recipient_name?.trim() || freshUser.full_name || 'Khách hàng',
        phone: phoneClean,
        address: addrClean,
        updated_at: entry.updated_at || new Date().toISOString(),
      });
    };

    // 1) Ưu tiên bộ nhớ trình duyệt theo từng tài khoản (tức thì)
    if (parsedStorage) {
      pushUnique(parsedStorage);
      (parsedStorage.saved_addresses || []).forEach((a) => pushUnique(a));
    }

    // 2) Địa chỉ đã lưu trong collection users trên MongoDB Atlas
    if (freshUser.default_address && freshUser.default_phone) {
      pushUnique({
        recipient_name: freshUser.full_name,
        phone: freshUser.default_phone,
        address: freshUser.default_address,
      });
    }
    (freshUser.saved_addresses || []).forEach((a) => pushUnique(a));

    // 3) Fallback từ lịch sử đơn hàng gần nhất của chính tài khoản này
    const userOrders = (ordersData?.orders || []).filter(
      (o) =>
        o.shipping_method !== 'store_pickup' &&
        (o.user_id === currentUser._id ||
          (o.customer_email && o.customer_email.toLowerCase() === currentUser.email.toLowerCase()))
    );
    userOrders.slice(0, 3).forEach((o) =>
      pushUnique({
        recipient_name: o.customer_name,
        phone: o.customer_phone,
        address: o.customer_address,
        updated_at: o.created_at,
      })
    );

    const top3 = collected.slice(0, 3);
    setSavedAddresses(top3);

    // Tự động điền nếu khách chưa tự sửa tay trong phiên hiện tại
    if (top3.length > 0 && !addressTouchedRef.current) {
      const latest = top3[0];
      if (!customerPhone.trim()) setCustomerPhone(latest.phone);
      if (!customerAddress.trim()) setCustomerAddress(latest.address);
      if (!customerName.trim() && latest.recipient_name) setCustomerName(latest.recipient_name);
      setAddressAutoFilled(true);
    }
  }, [currentUser, roleMode, users, ordersData, customerPhone, customerAddress, customerName]);

  const handleDeleteSavedAddress = async (
    targetAddr: SavedShippingAddress,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (!currentUser) return;

    const phoneClean = targetAddr.phone.trim();
    const addrClean = targetAddr.address.trim();
    const addrLower = addrClean.toLowerCase();
    const deleteKey = `${phoneClean}::${addrLower}`;

    const nextSaved = savedAddresses.filter(
      (a) => !(a.address.trim().toLowerCase() === addrLower && a.phone.trim() === phoneClean)
    );
    const nextDeleted = Array.from(
      new Set([...(currentUser.deleted_addresses || []), deleteKey])
    );

    setSavedAddresses(nextSaved);

    const wasSelected =
      customerAddress.trim().toLowerCase() === addrLower && customerPhone.trim() === phoneClean;
    if (wasSelected) {
      addressTouchedRef.current = true;
      if (nextSaved.length > 0) {
        setCustomerName(nextSaved[0].recipient_name);
        setCustomerPhone(nextSaved[0].phone);
        setCustomerAddress(nextSaved[0].address);
        setAddressAutoFilled(true);
      } else {
        setCustomerAddress('');
        setAddressAutoFilled(false);
      }
    }

    const nextDefault = nextSaved[0];
    try {
      const prevStorageRaw = window.localStorage.getItem(`shopmini_shipping_${currentUser._id}`);
      const prevStorage = prevStorageRaw
        ? (JSON.parse(prevStorageRaw) as { deleted_addresses?: string[] })
        : null;
      const mergedDeleted = Array.from(
        new Set([...(prevStorage?.deleted_addresses || []), ...nextDeleted])
      );
      window.localStorage.setItem(
        `shopmini_shipping_${currentUser._id}`,
        JSON.stringify({
          recipient_name: nextDefault?.recipient_name || currentUser.full_name || '',
          phone: nextDefault?.phone || '',
          address: nextDefault?.address || '',
          saved_addresses: nextSaved,
          deleted_addresses: mergedDeleted,
        })
      );
      const updatedUser: User = {
        ...currentUser,
        default_phone: nextDefault?.phone || '',
        default_address: nextDefault?.address || '',
        saved_addresses: nextSaved,
        deleted_addresses: mergedDeleted,
      };
      setCurrentUser(updatedUser);
      setUsers((prev) => prev.map((u) => (u._id === currentUser._id ? updatedUser : u)));
      window.localStorage.setItem('danosql_user', JSON.stringify(updatedUser));
    } catch {
      // ignore
    }

    try {
      await apiFetch(`/api/users/${currentUser._id}/addresses`, {
        method: 'DELETE',
        body: JSON.stringify({ phone: phoneClean, address: addrClean }),
      });
    } catch {
      // Vẫn giữ trạng thái đã xóa trên trình duyệt nếu kết nối DB tạm gián đoạn
    }
  };

  const openAuthModal = (tab: 'login' | 'register', requireAdmin = false) => {
    if (tab === 'register') {
      router.push('/register');
      return;
    }
    router.push(requireAdmin ? '/login?next=admin' : '/login');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      window.localStorage.removeItem('danosql_user');
      window.sessionStorage.removeItem('danosql_guest');
    } catch {
      // ignore
    }
    router.push('/login');
  };

  const navigateSection = (section: WorkspaceSection) => {
    const isAdminSection = section.startsWith('admin_');
    if (isAdminSection && currentUser?.role !== 'admin') {
      openAuthModal('login', true);
      return;
    }
    if (section === 'orders_history_view' && !currentUser) {
      setRequireAuthModalOpen(true);
      return;
    }
    if (isAdminSection) {
      setRoleMode('admin');
    } else {
      setRoleMode('customer');
    }

    if (section === 'featured_view') {
      setOnlyFeatured(true);
      setActiveSingleCategory('all');
      setSelectedMultiCategories([]);
    } else if (section === 'products_view') {
      setOnlyFeatured(false);
    }

    setActiveSection(section);
    setMobileMenuOpen(false);
    if (section === 'admin_stats') {
      refreshStatsOnly();
    } else if (section === 'admin_orders' || section === 'orders_history_view') {
      syncOrdersRealtime();
    } else if (section === 'admin_categories' || section === 'categories_view') {
      refreshCategoriesOnly();
      if (section === 'admin_categories') loadProducts(true);
    } else if (section === 'admin_products' || section === 'admin_inventory') {
      loadProducts(true);
    } else if (section === 'admin_reviews') {
      refreshReviewsOnly();
      loadProducts(true);
    } else if (section === 'admin_vouchers') {
      refreshVouchersOnly();
    } else if (section === 'admin_users') {
      loadBaseData();
    }
  };

  const selectSingleCategory = (catId: string) => {
    setSelectedMultiCategories([]);
    setOnlyFeatured(false);
    setActiveSingleCategory(catId);
    setRoleMode('customer');
    setActiveSection('products_view');
  };

  const toggleMultiCategory = (catId: string) => {
    setActiveSingleCategory('all');
    setOnlyFeatured(false);
    setSelectedMultiCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const applyMultiCategoryPreset = (catIds: string[], mode: 'all' | 'any' = 'all') => {
    setActiveSingleCategory('all');
    setOnlyFeatured(false);
    setPriceRange('all');
    setBrandFilter('all');
    setSearchQuery('');
    setMultiMatchMode(mode);
    setSelectedMultiCategories(catIds);
    setRoleMode('customer');
    setActiveSection('multi_filter_view');
  };

  // Xây dựng các đường dẫn phân cấp Cha -> Con mà 1 sản phẩm đồng thời xuất hiện
  const getProductCategoryPaths = (product: Product): Category[][] => {
    const prodCats = product.categories || [];
    if (prodCats.length === 0) return [];
    const catById = new Map<string, Category>();
    categories.forEach((c) => catById.set(c._id, c));
    prodCats.forEach((c) => {
      if (!catById.has(c._id)) catById.set(c._id, c);
    });

    const childParentIds = new Set(
      prodCats.filter((c) => c.parent_id).map((c) => c.parent_id as string)
    );

    const paths: Category[][] = [];
    prodCats.forEach((cat) => {
      // Nếu là danh mục cha đã có danh mục con nằm trong cùng sản phẩm thì sẽ hiển thị gộp theo đường dẫn Cha -> Con
      if (!cat.parent_id && childParentIds.has(cat._id)) {
        return;
      }
      const chain: Category[] = [];
      if (cat.ancestors && cat.ancestors.length > 0) {
        cat.ancestors.forEach((ancId) => {
          const anc = catById.get(ancId);
          if (anc) chain.push(anc);
        });
      } else if (cat.parent_id && catById.has(cat.parent_id)) {
        chain.push(catById.get(cat.parent_id)!);
      }
      chain.push(cat);
      paths.push(chain);
    });
    return paths;
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setActiveSingleCategory('all');
    setSelectedMultiCategories([]);
    setOnlyFeatured(false);
    setSortBy('newest');
    setPriceRange('all');
    setBrandFilter('all');
    setSelectedBrands([]);
    setMinPriceInput('');
    setMaxPriceInput('');
    setAppliedMinPrice(null);
    setAppliedMaxPrice(null);
  };

  const openProductDetail = async (productId: string, scrollToReviews = false) => {
    setDetailQuantity(1);
    setReviewStarFilter('all');
    setDetailModalOpen(true);
    setLoadingDetail(true);
    setProductReviews(allReviews.filter((r) => r.product_id === productId));
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 6);
      try {
        window.localStorage.setItem('danosql_recent_products', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    try {
      const data = await apiFetch<{
        product: Product;
        reviews?: Review[];
        related_products: Product[];
      }>(`/api/products/${productId}`);
      setSelectedProduct(data.product);
      setProductReviews(data.reviews || []);
      setRelatedProducts(data.related_products);
      if (scrollToReviews) {
        setTimeout(() => {
          reviewsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Đăng nhập tài khoản (Khách hàng hoặc Quản trị viên)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await apiFetch<{ user: User; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      if (authRedirectAdmin && res.user.role !== 'admin') {
        setAuthError('Tài khoản này là Khách hàng, không có quyền vào trang Quản lý!');
        return;
      }

      setCurrentUser(res.user);
      setCustomerName(res.user.full_name);
      try {
        window.localStorage.setItem('danosql_user', JSON.stringify(res.user));
      } catch {
        // ignore
      }

      setAuthModalOpen(false);
      if (res.user.role === 'admin' && authRedirectAdmin) {
        setRoleMode('admin');
        setActiveSection('admin_stats');
        showNotice(`Xin chào Quản trị viên: ${res.user.full_name}`);
      } else {
        showNotice(`Đăng nhập thành công! Xin chào ${res.user.full_name}`);
      }
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    } finally {
      setAuthLoading(false);
    }
  };

  // Đăng ký tài khoản mới
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (regPassword.length < 6) {
      setAuthError('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setAuthError('Mật khẩu nhập lại không khớp!');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await apiFetch<{ message: string; user: User; token: string }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            full_name: regFullName,
            email: regEmail,
            password: regPassword,
          }),
        }
      );

      setCurrentUser(res.user);
      setCustomerName(res.user.full_name);
      try {
        window.localStorage.setItem('danosql_user', JSON.stringify(res.user));
      } catch {
        // ignore
      }

      setRegFullName('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');
      setAuthModalOpen(false);
      loadBaseData();
      showNotice(`Đăng ký thành công! Chào mừng ${res.user.full_name} đến với ShopMini.`);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Đăng ký tài khoản thất bại');
    } finally {
      setAuthLoading(false);
    }
  };

  // CRUD Danh mục Cha / Con
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: catName,
        parent_id: catParentId || null,
        description: catDesc,
      };
      if (editingCategory) {
        await apiFetch(`/api/categories/${editingCategory._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showNotice('Đã cập nhật danh mục thành công!');
      } else {
        await apiFetch('/api/categories', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showNotice('Đã thêm danh mục mới thành công!');
      }
      setEditingCategory(null);
      setCatName('');
      setCatParentId('');
      setCatDesc('');
      await refreshCategoriesOnly();
      await refreshStatsOnly();
      await loadProducts(true);
      try {
        window.localStorage.setItem('danosql_catalog_sync', String(Date.now()));
      } catch {
        // ignore
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi lưu danh mục');
    }
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatParentId(cat.parent_id || '');
    setCatDesc(cat.description);
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Xóa danh mục "${name}"? Các sản phẩm thuộc danh mục này sẽ được gỡ liên kết.`))
      return;
    await apiFetch(`/api/categories/${id}`, { method: 'DELETE' });
    showNotice(`Đã xóa danh mục "${name}"`);
    await refreshCategoriesOnly();
    await refreshStatsOnly();
    await loadProducts(true);
    try {
      window.localStorage.setItem('danosql_catalog_sync', String(Date.now()));
    } catch {
      // ignore
    }
  };

  // CRUD Sản phẩm & Gán Nhiều Danh mục
  const SAMPLE_PRODUCT_IMAGES = [
    {
      label: 'Laptop',
      url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
    },
    {
      label: 'Điện thoại',
      url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80',
    },
    {
      label: 'Tai nghe',
      url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    },
    {
      label: 'Màn hình',
      url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
    },
    {
      label: 'Bàn phím',
      url: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&auto=format&fit=crop&q=80',
    },
    {
      label: 'Chuột / Phụ kiện',
      url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80',
    },
  ];

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn đúng tệp hình ảnh (JPG, PNG, WEBP)!');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 720;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setPrdThumbnail(dataUrl);
          showNotice(`Đã tải ảnh "${file.name}" lên form sản phẩm!`);
        } else if (typeof reader.result === 'string') {
          setPrdThumbnail(reader.result);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const toggleProductCategorySelection = (catId: string) => {
    setPrdCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prdCategoryIds.length === 0) {
      alert('Vui lòng gán sản phẩm vào ít nhất 1 danh mục!');
      return;
    }
    try {
      const dynamicAttrs: Record<string, string> = {
        brand: prdBrand.trim() || 'Chính hãng',
      };
      for (const pair of prdCustomAttrs) {
        const k = pair.key.trim();
        const v = pair.value.trim();
        if (k && v) {
          dynamicAttrs[k] = v;
        }
      }

      const payload = {
        name: prdName,
        sku: prdSku,
        price: Number(prdPrice),
        original_price: Number(prdOriginalPrice),
        stock: Number(prdStock),
        thumbnail: prdThumbnail,
        description: prdDesc,
        is_featured: prdFeatured,
        category_ids: prdCategoryIds,
        attributes: dynamicAttrs,
      };
      if (editingProduct) {
        await apiFetch(`/api/products/${editingProduct._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showNotice('Đã cập nhật sản phẩm, thuộc tính động & danh mục gán!');
      } else {
        await apiFetch('/api/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showNotice(`Đã thêm sản phẩm vào ${prdCategoryIds.length} danh mục!`);
      }
      setEditingProduct(null);
      setPrdName('');
      setPrdSku('');
      setPrdDesc('');
      setPrdCategoryIds([]);
      setPrdCustomAttrs([]);
      await loadProducts(true);
      await refreshStatsOnly();
      await refreshCategoriesOnly();
      try {
        window.localStorage.setItem('danosql_catalog_sync', String(Date.now()));
      } catch {
        // ignore
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi lưu sản phẩm');
    }
  };

  const startEditProduct = (prd: Product) => {
    setEditingProduct(prd);
    setPrdName(prd.name);
    setPrdSku(prd.sku);
    setPrdPrice(String(prd.price));
    setPrdOriginalPrice(String(prd.original_price || prd.price));
    setPrdStock(String(prd.stock));
    setPrdThumbnail(prd.thumbnail);
    setPrdDesc(prd.description);
    setPrdFeatured(prd.is_featured);
    setPrdCategoryIds(prd.category_ids || []);
    setPrdBrand(prd.attributes?.brand || 'Chính hãng');
    setPrdCustomAttrs(
      Object.entries(prd.attributes || {})
        .filter(([k]) => k !== 'brand')
        .map(([key, value]) => ({ key, value: String(value) }))
    );
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${name}"?`)) return;
    await apiFetch(`/api/products/${id}`, { method: 'DELETE' });
    showNotice(`Đã xóa sản phẩm "${name}"`);
    await loadProducts(true);
    await refreshStatsOnly();
    await refreshCategoriesOnly();
    try {
      window.localStorage.setItem('danosql_catalog_sync', String(Date.now()));
    } catch {
      // ignore
    }
  };

  // Quản lý tồn kho (Admin): Nhập kho / điều chỉnh số lượng tồn trực tiếp
  const handleUpdateInventoryStock = async (prd: Product, rawNextStock: number) => {
    const nextStock = Math.max(0, Math.round(rawNextStock));
    setInvSavingId(prd._id);
    try {
      await apiFetch(`/api/products/${prd._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          stock: nextStock,
          status: nextStock === 0 ? 'out_of_stock' : 'active',
        }),
      });
      setInvDraftStocks((prev) => {
        const next = { ...prev };
        delete next[prd._id];
        return next;
      });
      await loadProducts(true);
      await refreshStatsOnly();
      try {
        window.localStorage.setItem('danosql_catalog_sync', String(Date.now()));
      } catch {
        // ignore
      }
      showNotice(`Đã cập nhật tồn kho "${prd.name}" thành ${nextStock} sản phẩm!`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi cập nhật tồn kho');
    } finally {
      setInvSavingId(null);
    }
  };

  // Quản lý trạng thái & xóa Người dùng
  const handleToggleUserStatus = async (u: User) => {
    const newStatus = u.status === 'active' ? 'locked' : 'active';
    await apiFetch(`/api/users/${u._id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus }),
    });
    showNotice(`Đã cập nhật trạng thái tài khoản ${u.email}`);
    loadBaseData();
  };

  const handleDeleteUser = async (u: User) => {
    if (!confirm(`Xóa tài khoản "${u.email}"?`)) return;
    await apiFetch(`/api/users/${u._id}`, { method: 'DELETE' });
    showNotice(`Đã xóa tài khoản ${u.email}`);
    loadBaseData();
  };

  const handleResetMockData = async () => {
    await apiFetch('/api/seed', { method: 'POST' });
    resetAllFilters();
    await Promise.all([loadBaseData(), loadProducts()]);
    showNotice('Đã làm mới toàn bộ dữ liệu mẫu!');
  };

  const handleBulkCategoryAction = async (action: 'add' | 'remove') => {
    if (bulkSelectedProductIds.length === 0) {
      alert('Vui lòng tick chọn ít nhất 1 sản phẩm trong danh sách bên dưới!');
      return;
    }
    if (!bulkTargetCategoryId) {
      alert('Vui lòng chọn danh mục cần gán thêm hoặc gỡ bỏ!');
      return;
    }
    setBulkBusy(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/products/bulk-categories', {
        method: 'POST',
        body: JSON.stringify({
          product_ids: bulkSelectedProductIds,
          category_id: bulkTargetCategoryId,
          action,
        }),
      });
      showNotice(res.message);
      setBulkSelectedProductIds([]);
      await loadProducts(true);
      await refreshStatsOnly();
      await refreshCategoriesOnly();
      try {
        window.localStorage.setItem('danosql_catalog_sync', String(Date.now()));
      } catch {
        // ignore
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi thao tác đa danh mục hàng loạt');
    } finally {
      setBulkBusy(false);
    }
  };

  const filteredAdminProducts = products.filter((p) => {
    const matchText =
      !adminSearch.trim() ||
      p.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(adminSearch.toLowerCase());
    const matchCat = adminFilterCat === 'all' || p.category_ids?.includes(adminFilterCat);
    const catCount = p.category_ids?.length || 0;
    const matchMulti =
      adminMultiFilter === 'all' ||
      (adminMultiFilter === 'multi' && catCount >= 2) ||
      (adminMultiFilter === 'single' && catCount <= 1);
    return matchText && matchCat && matchMulti;
  });

  // ---- QUẢN TRỊ ĐÁNH GIÁ (ADMIN REVIEWS) ----
  const handleSaveReviewReply = async (rev: Review) => {
    setReviewActionBusyId(rev._id);
    try {
      const res = await apiFetch<{ message: string; review: Review }>(`/api/reviews/${rev._id}`, {
        method: 'PUT',
        body: JSON.stringify({ admin_reply: replyDraftText.trim() }),
      });
      setAdminReviews((prev) => prev.map((r) => (r._id === rev._id ? res.review : r)));
      setAllReviews((prev) => prev.map((r) => (r._id === rev._id ? res.review : r)));
      setReplyingReviewId(null);
      setReplyDraftText('');
      showNotice(
        replyDraftText.trim()
          ? `Đã gửi phản hồi của Shop tới ${rev.customer_name}!`
          : 'Đã xóa phản hồi của Shop.'
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi gửi phản hồi đánh giá');
    } finally {
      setReviewActionBusyId(null);
    }
  };

  const handleToggleReviewVisibility = async (rev: Review) => {
    const nextStatus: 'visible' | 'hidden' = rev.status === 'hidden' ? 'visible' : 'hidden';
    setReviewActionBusyId(rev._id);
    try {
      const res = await apiFetch<{ message: string; review: Review }>(`/api/reviews/${rev._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      setAdminReviews((prev) => prev.map((r) => (r._id === rev._id ? res.review : r)));
      if (nextStatus === 'hidden') {
        setAllReviews((prev) => prev.filter((r) => r._id !== rev._id));
      } else {
        setAllReviews((prev) => {
          const exists = prev.some((r) => r._id === rev._id);
          return exists
            ? prev.map((r) => (r._id === rev._id ? res.review : r))
            : [res.review, ...prev];
        });
      }
      showNotice(
        nextStatus === 'hidden'
          ? 'Đã ẩn đánh giá khỏi trang khách hàng.'
          : 'Đã hiển thị lại đánh giá trên trang khách hàng.'
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi cập nhật trạng thái đánh giá');
    } finally {
      setReviewActionBusyId(null);
    }
  };

  const handleDeleteReviewAdmin = async (rev: Review) => {
    if (!confirm(`Xóa vĩnh viễn đánh giá của "${rev.customer_name}" (${rev.order_code})?`)) return;
    setReviewActionBusyId(rev._id);
    try {
      await apiFetch(`/api/reviews/${rev._id}`, { method: 'DELETE' });
      setAdminReviews((prev) => prev.filter((r) => r._id !== rev._id));
      setAllReviews((prev) => prev.filter((r) => r._id !== rev._id));
      showNotice('Đã xóa đánh giá sản phẩm!');
      await refreshStatsOnly();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi xóa đánh giá');
    } finally {
      setReviewActionBusyId(null);
    }
  };

  // ---- QUẢN TRỊ VOUCHER (ADMIN VOUCHERS) ----
  const resetVoucherForm = () => {
    setEditingVoucher(null);
    setVchCode('');
    setVchTitle('');
    setVchDesc('');
    setVchType('fixed');
    setVchValue('50000');
    setVchMaxDiscount('500000');
    setVchMinOrder('500000');
    setVchUsageLimit('100');
    setVchStartDate(new Date().toISOString().slice(0, 10));
    setVchEndDate('2026-12-31');
    setVchStatus('active');
  };

  const startEditVoucher = (v: Voucher) => {
    setEditingVoucher(v);
    setVchCode(v.code);
    setVchTitle(v.title);
    setVchDesc(v.description || '');
    setVchType(v.discount_type);
    setVchValue(String(v.discount_value));
    setVchMaxDiscount(String(v.max_discount ?? 500000));
    setVchMinOrder(String(v.min_order_value ?? 0));
    setVchUsageLimit(String(v.usage_limit ?? 100));
    setVchStartDate(v.start_date || new Date().toISOString().slice(0, 10));
    setVchEndDate(v.end_date || '2026-12-31');
    setVchStatus(v.status);
  };

  const handleSaveVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    setVchSaving(true);
    try {
      const payload = {
        code: vchCode.trim().toUpperCase(),
        title: vchTitle.trim(),
        description: vchDesc.trim(),
        discount_type: vchType,
        discount_value: Number(vchValue) || 0,
        max_discount: vchType === 'percent' ? Number(vchMaxDiscount) || 500000 : Number(vchValue) || 0,
        min_order_value: Number(vchMinOrder) || 0,
        usage_limit: Number(vchUsageLimit) || 0,
        start_date: vchStartDate,
        end_date: vchEndDate,
        status: vchStatus,
      };
      if (editingVoucher) {
        const res = await apiFetch<{ message: string; voucher: Voucher }>(
          `/api/vouchers/${editingVoucher._id}`,
          { method: 'PUT', body: JSON.stringify(payload) }
        );
        setVouchers((prev) =>
          prev.map((item) => (item._id === editingVoucher._id ? res.voucher : item))
        );
        showNotice(res.message);
      } else {
        const res = await apiFetch<{ message: string; voucher: Voucher }>('/api/vouchers', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setVouchers((prev) => [res.voucher, ...prev]);
        showNotice(res.message);
      }
      resetVoucherForm();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi lưu mã giảm giá');
    } finally {
      setVchSaving(false);
    }
  };

  const handleToggleVoucherStatus = async (v: Voucher) => {
    const nextStatus: 'active' | 'inactive' = v.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await apiFetch<{ message: string; voucher: Voucher }>(`/api/vouchers/${v._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      setVouchers((prev) => prev.map((item) => (item._id === v._id ? res.voucher : item)));
      showNotice(
        nextStatus === 'active'
          ? `Đã kích hoạt lại mã ${v.code}!`
          : `Đã tạm tắt mã ${v.code}.`
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi cập nhật trạng thái voucher');
    }
  };

  const handleDeleteVoucher = async (v: Voucher) => {
    if (!confirm(`Xóa vĩnh viễn mã giảm giá "${v.code}"?`)) return;
    try {
      await apiFetch(`/api/vouchers/${v._id}`, { method: 'DELETE' });
      setVouchers((prev) => prev.filter((item) => item._id !== v._id));
      if (editingVoucher?._id === v._id) resetVoucherForm();
      showNotice(`Đã xóa mã giảm giá ${v.code}!`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lỗi xóa mã giảm giá');
    }
  };

  // Chỉ lấy các đơn hàng thuộc về chính tài khoản Khách hàng đang đăng nhập
  const myOrders = currentUser
    ? (ordersData?.orders || []).filter(
        (o) =>
          o.user_id === currentUser._id ||
          (o.customer_email &&
            o.customer_email.toLowerCase() === currentUser.email.toLowerCase())
      )
    : [];

  const chartColumns = (stats?.category_distribution || []).slice(0, 6);
  const topCategories = [...(stats?.category_distribution || [])]
    .sort((a, b) => b.product_count - a.product_count)
    .slice(0, 6);

  const dotColors = [
    { dot: 'bg-[#7c3aed]', bar: 'bg-[#7c3aed]' },
    { dot: 'bg-violet-500', bar: 'bg-violet-500' },
    { dot: 'bg-amber-500', bar: 'bg-amber-500' },
    { dot: 'bg-indigo-500', bar: 'bg-indigo-500' },
    { dot: 'bg-teal-500', bar: 'bg-teal-500' },
    { dot: 'bg-rose-500', bar: 'bg-rose-500' },
  ];

  // Hàm tính % giảm giá giống trang TMĐT thực tế
  const calcDiscountPercent = (price: number, original?: number) => {
    if (!original || original <= price) return 0;
    return Math.round(((original - price) / original) * 100);
  };

  // Component Thẻ Flash Sale gọn đẹp theo phong cách ShopMart (5 cột ngang)
  const renderFlashSaleCard = (product: Product) => {
    const discount = calcDiscountPercent(product.price, product.original_price);
    return (
      <div
        key={product._id}
        className="bg-white rounded-xl border border-slate-200/80 hover:border-violet-300 hover:shadow-md hover:shadow-violet-900/5 transition-all duration-200 p-2.5 flex flex-col justify-between group"
      >
        <div>
          <div
            onClick={() => openProductDetail(product._id)}
            className="relative aspect-[4/3] rounded-lg bg-[#f8f7fc] overflow-hidden cursor-pointer mb-2.5"
          >
            <img
              src={product.thumbnail}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
            {discount > 0 && (
              <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#ef4444] text-white shadow-xs">
                -{discount}%
              </span>
            )}
          </div>
          <h4
            onClick={() => openProductDetail(product._id)}
            className="text-xs font-bold text-slate-800 group-hover:text-[#7c3aed] leading-snug line-clamp-2 min-h-[2.1rem] cursor-pointer transition"
          >
            {product.name}
          </h4>
        </div>

        <div className="pt-2.5 mt-2 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-[#dc2626] leading-tight truncate">
              {formatVND(product.price)}
            </p>
            {product.original_price && product.original_price > product.price ? (
              <p className="text-[11px] text-slate-400 line-through truncate mt-0.5">
                {formatVND(product.original_price)}
              </p>
            ) : (
              <p className="text-[10px] text-slate-400 mt-0.5">Chính hãng</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => addToCart(product, 1, false)}
            title="Thêm vào giỏ hàng"
            aria-label="Thêm vào giỏ hàng"
            className="w-8 h-8 shrink-0 rounded-lg border border-violet-300 bg-violet-50/70 text-[#7c3aed] hover:bg-[#7c3aed] hover:text-white hover:border-[#7c3aed] flex items-center justify-center transition shadow-2xs"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  // Component Thẻ sản phẩm đầy đủ chuẩn TMĐT đa danh mục (tông Tím Violet hiện đại)
  const renderProductCard = (product: Product) => {
    const discount = calcDiscountPercent(product.price, product.original_price);
    const savings =
      product.original_price && product.original_price > product.price
        ? product.original_price - product.price
        : 0;
    return (
      <div
        key={product._id}
        className="bg-white rounded-2xl border border-slate-200/85 overflow-hidden shadow-xs hover:shadow-xl hover:shadow-violet-950/10 hover:border-violet-300 hover:-translate-y-0.5 transition-all duration-300 flex flex-col group"
      >
        <div
          onClick={() => openProductDetail(product._id)}
          className="relative aspect-[4/3] bg-[#f8f7fc] overflow-hidden cursor-pointer"
        >
          <img
            src={product.thumbnail}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-900/30 to-transparent pointer-events-none" />
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
            {discount > 0 && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#ef4444] text-white shadow-sm">
                -{discount}%
              </span>
            )}
            {product.is_featured && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-sm">
                <Sparkles className="w-2.5 h-2.5 text-white" /> Bán chạy
              </span>
            )}
          </div>
          {product.attributes?.brand && (
            <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-xs shadow-xs">
              {product.attributes.brand}
            </span>
          )}
          <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 backdrop-blur text-[#6d28d9] border border-violet-200 shadow-xs">
            {product.categories?.length || product.category_ids.length} danh mục
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product);
            }}
            title={
              wishlistIds.includes(product._id) ? 'Bỏ khỏi Yêu thích' : 'Lưu vào Yêu thích'
            }
            aria-label="Yêu thích sản phẩm"
            className={`absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm border transition ${
              wishlistIds.includes(product._id)
                ? 'bg-[#ef4444] text-white border-[#ef4444] scale-105'
                : 'bg-white/95 text-slate-500 border-slate-200 hover:text-[#ef4444] hover:border-rose-300'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${wishlistIds.includes(product._id) ? 'fill-white' : ''}`}
            />
          </button>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            {/* Nhãn đa danh mục của sản phẩm */}
            <div className="flex flex-wrap gap-1 mb-2">
              {(product.categories || []).slice(0, 3).map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => selectSingleCategory(cat._id)}
                  title={`Xem danh mục: ${cat.name}`}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-semibold transition border ${
                    cat.level === 0
                      ? 'bg-violet-50 text-[#6d28d9] border-violet-200 hover:bg-violet-100'
                      : 'bg-slate-100/80 text-slate-700 border-slate-200 hover:bg-violet-50 hover:text-[#6d28d9] hover:border-violet-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
              {(product.categories?.length || 0) > 3 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold">
                  +{(product.categories?.length || 0) - 3}
                </span>
              )}
            </div>

            <h3
              onClick={() => openProductDetail(product._id)}
              className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 hover:text-[#7c3aed] cursor-pointer transition mb-1.5 min-h-[2.5rem]"
            >
              {product.name}
            </h3>

            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-3">
              <button
                type="button"
                onClick={() => openProductDetail(product._id, true)}
                title="Xem đánh giá từ người mua"
                className="inline-flex items-center gap-1 text-amber-600 hover:text-amber-700 font-semibold hover:underline cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {product.review_count
                  ? `${product.avg_rating} (${product.review_count} đánh giá)`
                  : 'Chưa có đánh giá'}
              </button>
              <span
                className={`font-semibold ${
                  product.stock > 5 ? 'text-emerald-700' : 'text-amber-600'
                }`}
              >
                {product.stock > 0 ? `Sẵn hàng (${product.stock})` : 'Tạm hết hàng'}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 mb-1">
              <span className="text-lg font-extrabold text-[#dc2626] tracking-tight">
                {formatVND(product.price)}
              </span>
              {product.original_price && product.original_price > product.price && (
                <span className="text-xs text-slate-400 line-through">
                  {formatVND(product.original_price)}
                </span>
              )}
            </div>
            {savings > 0 ? (
              <p className="inline-block px-2 py-0.5 rounded bg-rose-50 border border-rose-200/70 text-[11px] font-bold text-[#e11d48] mb-3">
                Tiết kiệm {formatVND(savings)}
              </p>
            ) : (
              <p className="text-[11px] font-medium text-slate-500 mb-3">
                Trả góp 0% • Bảo hành 24T
              </p>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openProductDetail(product._id)}
                title="Xem chi tiết sản phẩm"
                aria-label="Xem chi tiết sản phẩm"
                className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-xl bg-slate-100 text-slate-700 border border-slate-200 hover:bg-violet-50 hover:text-[#7c3aed] hover:border-violet-300 transition"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => addToCart(product, 1, false)}
                className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-violet-50 text-[#7c3aed] border border-violet-200 text-xs font-bold hover:bg-violet-100 transition whitespace-nowrap"
              >
                <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                <span>Thêm giỏ</span>
              </button>
              <button
                type="button"
                onClick={() => addToCart(product, 1, true)}
                className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition shadow-xs whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5 shrink-0 fill-white" />
                <span>Mua ngay</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#f6f5fa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-[#7c3aed]">
          <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7c3aed] via-[#8b5cf6] to-[#9333ea] text-white flex items-center justify-center animate-pulse shadow-md shadow-violet-200">
            <Zap className="w-6 h-6 fill-white text-white" />
          </div>
          <p className="text-xs font-semibold text-slate-500">Đang tải không gian ShopMini...</p>
        </div>
      </div>
    );
  }

  const isUnfilteredCatalog =
    !searchQuery.trim() &&
    activeSingleCategory === 'all' &&
    selectedMultiCategories.length === 0 &&
    !onlyFeatured;
  const displayTotalProducts =
    isUnfilteredCatalog && products.length > 0 ? products.length : allProductsCount;

  const discountedHotDeals = [...products]
    .filter((p) => calcDiscountPercent(p.price, p.original_price) > 0)
    .sort(
      (a, b) =>
        calcDiscountPercent(b.price, b.original_price) -
        calcDiscountPercent(a.price, a.original_price)
    );
  const hotDealProducts = (discountedHotDeals.length >= 5 ? discountedHotDeals : products).slice(0, 5);

  const heroSlides = [
    {
      badge: '⚡ Siêu Ưu Đãi Công Nghệ 2026',
      titleLine1: 'Công nghệ đỉnh cao',
      titleLine2: 'Giá siêu hấp dẫn',
      subtitle: 'Điện thoại - Laptop - Màn hình - Phụ kiện chính hãng',
      discountTag: 'Giảm đến',
      discountValue: '30%',
      ctaText: 'Mua ngay',
      onCta: () => navigateSection('products_view'),
    },
    {
      badge: '✨ Bộ lọc Đa Danh Mục Thông Minh',
      titleLine1: 'Lọc đa chiều thông minh',
      titleLine2: 'Chuẩn từng nhu cầu',
      subtitle: 'Kết hợp nhiều danh mục như Gaming & Flash Sale chỉ trong 1 chạm',
      discountTag: 'Đa danh mục',
      discountValue: `${categories.length} DM`,
      ctaText: 'Mở bộ lọc ngay',
      onCta: () => navigateSection('multi_filter_view'),
    },
    {
      badge: '🚚 Giao nhanh 2H Nội thành',
      titleLine1: 'Chính hãng 100%',
      titleLine2: 'Trả góp 0% lãi suất',
      subtitle: 'Miễn phí vận chuyển đơn từ 500K • Hoàn hàng 7 ngày • Bảo hành 24 tháng',
      discountTag: 'Voucher VIP',
      discountValue: '-500K',
      ctaText: 'Săn Flash Sale',
      onCta: () => selectSingleCategory('cat_promotions'),
    },
  ];
  const currentHeroSlide = heroSlides[heroSlideIdx % heroSlides.length];

  const getRootCategoryIcon = (catId: string, idx: number) => {
    if (catId === 'cat_electronics') return <Smartphone className="w-4 h-4 text-[#7c3aed]" />;
    if (catId === 'cat_gaming') return <Gamepad2 className="w-4 h-4 text-indigo-600" />;
    if (catId === 'cat_office') return <Briefcase className="w-4 h-4 text-amber-600" />;
    if (catId === 'cat_promotions') return <Flame className="w-4 h-4 text-rose-500" />;
    const icons = [
      <Smartphone key="0" className="w-4 h-4 text-[#7c3aed]" />,
      <Gamepad2 key="1" className="w-4 h-4 text-indigo-600" />,
      <Briefcase key="2" className="w-4 h-4 text-amber-600" />,
      <Flame key="3" className="w-4 h-4 text-rose-500" />,
    ];
    return icons[idx % icons.length];
  };

  // Sidebar Bên trái cho Khách hàng theo đúng bố cục ShopMart (Accordion Danh mục + Bộ lọc cơ bản)
  const renderShopMartSidebar = () => (
    <div className="space-y-4">
      {/* Thẻ 1: Cây danh mục Accordion */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-2.5">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1e1b4b]" />
            <h3 className="text-sm font-extrabold text-[#1e1b4b]">Danh mục</h3>
          </div>
          <button
            type="button"
            onClick={() => navigateSection('categories_view')}
            className="text-[11px] font-bold text-[#7c3aed] hover:underline"
          >
            Tất cả
          </button>
        </div>

        <div className="space-y-1">
          {categoryTree.map((rootCat, idx) => {
            const hasChildren = Boolean(rootCat.children && rootCat.children.length > 0);
            const isExpanded = expandedRootCats.includes(rootCat._id);
            const isRootActive = activeSingleCategory === rootCat._id;
            return (
              <div key={rootCat._id} className="space-y-0.5">
                <div
                  className={`flex items-center justify-between gap-1 px-2.5 py-2 rounded-xl text-xs transition ${
                    isRootActive || (hasChildren && isExpanded)
                      ? 'bg-[#f3eeff] text-[#6d28d9] font-bold'
                      : 'text-slate-700 hover:bg-violet-50/70 hover:text-[#6d28d9] font-semibold'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (hasChildren) {
                        toggleExpandRootCat(rootCat._id);
                      }
                      selectSingleCategory(rootCat._id);
                    }}
                    className="flex items-center gap-2 min-w-0 flex-1 text-left"
                  >
                    <span className="shrink-0">{getRootCategoryIcon(rootCat._id, idx)}</span>
                    <span className="truncate">{rootCat.name}</span>
                  </button>
                  {hasChildren ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpandRootCat(rootCat._id);
                      }}
                      aria-label={`Mở rộng ${rootCat.name}`}
                      className="p-0.5 rounded hover:bg-violet-200/50 text-slate-500 shrink-0"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-[#6d28d9]" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </div>

                {hasChildren && isExpanded && (
                  <div className="ml-4 pl-2.5 border-l border-violet-200/80 space-y-0.5 py-1">
                    {rootCat.children!.map((sub) => {
                      const isSubActive = activeSingleCategory === sub._id;
                      return (
                        <button
                          key={sub._id}
                          type="button"
                          onClick={() => selectSingleCategory(sub._id)}
                          className={`w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg text-xs text-left transition ${
                            isSubActive
                              ? 'bg-violet-100/80 text-[#6d28d9] font-bold'
                              : 'text-slate-600 hover:bg-violet-50 hover:text-[#6d28d9] font-medium'
                          }`}
                        >
                          <span className="truncate">
                            <span className="text-slate-300 mr-1">├</span>
                            {sub.name}
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            ({sub.product_count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Thẻ 2: Bộ lọc cơ bản (Thương hiệu + Khoảng giá giống ShopMart) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1e1b4b]" />
            <h3 className="text-sm font-extrabold text-[#1e1b4b]">Bộ lọc cơ bản</h3>
          </div>
          {(selectedBrands.length > 0 ||
            appliedMinPrice !== null ||
            appliedMaxPrice !== null ||
            activeSingleCategory !== 'all' ||
            selectedMultiCategories.length > 0) && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[11px] font-bold text-rose-500 hover:underline"
            >
              Đặt lại
            </button>
          )}
        </div>

        {/* Thương hiệu */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setBrandSectionOpen((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-extrabold text-slate-800"
          >
            <span>Thương hiệu</span>
            {brandSectionOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            )}
          </button>

          {brandSectionOpen && (
            <div className="space-y-1.5 pt-1">
              {(showAllBrands
                ? sortedBrandsWithCount
                : sortedBrandsWithCount.slice(0, 5)
              ).map(([brandName, count]) => {
                const checked = selectedBrands.includes(brandName);
                return (
                  <label
                    key={brandName}
                    className="flex items-center gap-2 text-xs text-slate-700 hover:text-[#6d28d9] cursor-pointer select-none py-0.5"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSidebarBrand(brandName)}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-[#7c3aed] focus:ring-[#7c3aed] accent-[#7c3aed]"
                    />
                    <span className={checked ? 'font-bold text-[#6d28d9]' : 'font-medium'}>
                      {brandName}
                    </span>
                    <span className="text-slate-400">({count})</span>
                  </label>
                );
              })}

              {sortedBrandsWithCount.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllBrands((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#7c3aed] hover:text-[#6d28d9] pt-1"
                >
                  <span>{showAllBrands ? 'Thu gọn' : 'Xem thêm'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showAllBrands ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Khoảng giá */}
        <div className="space-y-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setPriceSectionOpen((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-extrabold text-slate-800"
          >
            <span>Khoảng giá</span>
            {priceSectionOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            )}
          </button>

          {priceSectionOpen && (
            <div className="space-y-2.5 pt-1">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  step={500000}
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  placeholder="Từ giá"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-[#7c3aed]"
                />
                <input
                  type="number"
                  min={0}
                  step={500000}
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  placeholder="Đến giá"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-[#7c3aed]"
                />
              </div>
              <button
                type="button"
                onClick={applyCustomPriceRange}
                className="w-full py-2 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition shadow-sm shadow-violet-600/20"
              >
                Áp dụng
              </button>
            </div>
          )}
        </div>

        {/* Phím tắt nổi bật tới Bộ lọc Đa danh mục */}
        <div className="pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigateSection('multi_filter_view')}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-[#6d28d9] text-xs font-bold transition"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Lọc Đa Danh Mục</span>
          </button>
        </div>
      </div>
    </div>
  );

  const showShopMartLeftSidebar =
    roleMode === 'customer' &&
    activeSection !== 'orders_history_view' &&
    activeSection !== 'checkout_view';

  return (
    <div
      className={`min-h-screen flex ${
        roleMode === 'customer' ? 'flex-col bg-[#f6f5fa]' : 'bg-[#f6f5fa]'
      } text-slate-900 overflow-x-clip`}
    >
      {/* Toast thông báo */}
      {toast && (
        <div className="fixed bottom-20 right-5 z-50 flex items-center gap-2.5 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Overlay Mobile Menu */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Drawer Mobile cho Khách hàng (Danh mục + Bộ lọc ShopMart trên điện thoại) */}
      {roleMode === 'customer' && mobileMenuOpen && (
        <div className="fixed inset-y-0 left-0 z-50 w-72 bg-[#f6f5fa] border-r border-violet-100 shadow-2xl overflow-y-auto p-4 lg:hidden space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-violet-200/70">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#9333ea] text-white flex items-center justify-center shadow-sm">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-sm text-[#6d28d9]">ShopMini</span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {renderShopMartSidebar()}
        </div>
      )}

      {/* ===================================================================== */}
      {/* CỘT SIDEBAR BÊN TRÁI (CHỈ DÙNG CHO QUẢN TRỊ VIÊN / ADMIN)             */}
      {/* ===================================================================== */}
      {roleMode === 'admin' && (
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between h-screen overflow-y-auto select-none shadow-xl lg:shadow-sm transition-transform duration-300 lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-5 space-y-6">
            {/* Logo thương hiệu Admin */}
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div
                onClick={() => navigateSection('admin_stats')}
                className="flex items-center gap-3 cursor-pointer group min-w-0"
              >
                <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-[#6d28d9] to-[#7c3aed] text-white flex items-center justify-center shadow-md shadow-violet-900/15 ring-2 ring-violet-100 group-hover:scale-105 transition shrink-0">
                  <Zap className="w-5 h-5 fill-white text-white" />
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-white" />
                </div>
                <div className="min-w-0">
                  <h1 className="font-extrabold text-lg text-slate-900 leading-tight truncate">
                    Shop<span className="text-[#7c3aed]">Mini</span>
                  </h1>
                  <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase block truncate">
                    QUẢN TRỊ ĐA DANH MỤC
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Đóng menu"
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="px-3 text-[11px] font-bold tracking-wider text-[#6d28d9] uppercase mb-2">
                QUẢN TRỊ HỆ THỐNG (ADMIN)
              </p>
              <nav className="space-y-1">
                <button
                  onClick={() => navigateSection('admin_stats')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition border ${
                    activeSection === 'admin_stats'
                      ? 'bg-[#7c3aed] text-white font-bold border-[#7c3aed] shadow-sm shadow-violet-900/15'
                      : 'text-slate-700 border-transparent hover:bg-violet-50/70 hover:text-[#6d28d9] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <BarChart3 className="w-4 h-4" />
                    <span>Thống kê hệ thống</span>
                  </span>
                </button>

                <button
                  onClick={() => navigateSection('admin_orders')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition border ${
                    activeSection === 'admin_orders'
                      ? 'bg-[#7c3aed] text-white font-bold border-[#7c3aed] shadow-sm shadow-violet-900/15'
                      : 'text-slate-700 border-transparent hover:bg-violet-50/70 hover:text-[#6d28d9] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <ClipboardList className="w-4 h-4" />
                    <span>Đơn đặt & Duyệt đơn</span>
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      (ordersData?.counts.pending || 0) > 0
                        ? 'bg-[#e11d48] text-white'
                        : activeSection === 'admin_orders'
                        ? 'bg-white/20 text-white'
                        : 'bg-violet-100 text-[#6d28d9]'
                    }`}
                  >
                    {ordersData?.counts.pending
                      ? `${ordersData.counts.pending} chờ`
                      : ordersData?.counts.total || 0}
                  </span>
                </button>

                <button
                  onClick={() => navigateSection('admin_products')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition border ${
                    activeSection === 'admin_products'
                      ? 'bg-[#7c3aed] text-white font-bold border-[#7c3aed] shadow-sm shadow-violet-900/15'
                      : 'text-slate-700 border-transparent hover:bg-violet-50/70 hover:text-[#6d28d9] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Package className="w-4 h-4" />
                    <span>Quản lý sản phẩm</span>
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      activeSection === 'admin_products'
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {products.length}
                  </span>
                </button>

                <button
                  onClick={() => navigateSection('admin_categories')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition border ${
                    activeSection === 'admin_categories'
                      ? 'bg-[#7c3aed] text-white font-bold border-[#7c3aed] shadow-sm shadow-violet-900/15'
                      : 'text-slate-700 border-transparent hover:bg-violet-50/70 hover:text-[#6d28d9] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <FolderTree className="w-4 h-4" />
                    <span>Quản lý danh mục</span>
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      activeSection === 'admin_categories'
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {categories.length}
                  </span>
                </button>

                <button
                  onClick={() => navigateSection('admin_inventory')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition border ${
                    activeSection === 'admin_inventory'
                      ? 'bg-[#7c3aed] text-white font-bold border-[#7c3aed] shadow-sm shadow-violet-900/15'
                      : 'text-slate-700 border-transparent hover:bg-violet-50/70 hover:text-[#6d28d9] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <PackageCheck className="w-4 h-4" />
                    <span>Quản lý tồn kho</span>
                  </span>
                  {(() => {
                    const alertCount = products.filter((p) => (p.stock || 0) <= 10).length;
                    return (
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          alertCount > 0
                            ? activeSection === 'admin_inventory'
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-amber-100 text-amber-800'
                            : activeSection === 'admin_inventory'
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {alertCount > 0 ? `${alertCount} thấp` : products.length}
                      </span>
                    );
                  })()}
                </button>

                <button
                  onClick={() => navigateSection('admin_reviews')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition border ${
                    activeSection === 'admin_reviews'
                      ? 'bg-[#7c3aed] text-white font-bold border-[#7c3aed] shadow-sm shadow-violet-900/15'
                      : 'text-slate-700 border-transparent hover:bg-violet-50/70 hover:text-[#6d28d9] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Star className="w-4 h-4" />
                    <span>Quản lý đánh giá</span>
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      activeSection === 'admin_reviews'
                        ? 'bg-white/20 text-white'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {adminReviews.length}
                  </span>
                </button>

                <button
                  onClick={() => navigateSection('admin_vouchers')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition border ${
                    activeSection === 'admin_vouchers'
                      ? 'bg-[#7c3aed] text-white font-bold border-[#7c3aed] shadow-sm shadow-violet-900/15'
                      : 'text-slate-700 border-transparent hover:bg-violet-50/70 hover:text-[#6d28d9] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Ticket className="w-4 h-4" />
                    <span>Quản lý Voucher</span>
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      activeSection === 'admin_vouchers'
                        ? 'bg-white/20 text-white'
                        : 'bg-violet-100 text-[#6d28d9]'
                    }`}
                  >
                    {vouchers.filter((v) => v.status === 'active' && !isVoucherExpiredClient(v)).length}
                  </span>
                </button>

                <button
                  onClick={() => navigateSection('admin_users')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition border ${
                    activeSection === 'admin_users'
                      ? 'bg-[#7c3aed] text-white font-bold border-[#7c3aed] shadow-sm shadow-violet-900/15'
                      : 'text-slate-700 border-transparent hover:bg-violet-50/70 hover:text-[#6d28d9] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Users className="w-4 h-4" />
                    <span>Tài khoản người dùng</span>
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      activeSection === 'admin_users'
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {users.length}
                  </span>
                </button>
              </nav>
            </div>
          </div>

          <div className="p-4 space-y-3 border-t border-slate-200/80">
            {currentUser && (
              <div className="p-3 rounded-2xl bg-violet-50/90 border border-violet-200 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#7c3aed] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
                  {currentUser.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {currentUser.full_name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                  <span className="inline-block mt-0.5 text-[10px] font-bold text-[#6d28d9] bg-white px-2 py-0.2 rounded-full border border-violet-200">
                    Quản trị viên
                  </span>
                </div>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* ===================================================================== */}
      {/* KHU VỰC NỘI DUNG CHÍNH                                                */}
      {/* ===================================================================== */}
      <div
        className={`flex-1 flex flex-col min-w-0 ${
          roleMode === 'admin' ? 'lg:pl-64' : ''
        }`}
      >
        {/* HEADER 2 TẦNG KIỂU SHOPMART CHO KHÁCH HÀNG */}
        {roleMode === 'customer' ? (
          <header className="bg-white sticky top-0 z-30 border-b border-violet-100 shadow-xs">
            {/* Tầng 1: Logo + Thanh tìm kiếm + Tra cứu đơn / Yêu thích / Giỏ hàng / Tài khoản */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3 sm:gap-5">
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Mở danh mục & bộ lọc"
                  className="lg:hidden p-2 rounded-xl border border-violet-200 bg-violet-50 text-[#7c3aed] hover:bg-violet-100 transition"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div
                  onClick={() => {
                    resetAllFilters();
                    navigateSection('overview');
                  }}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#9333ea] text-white flex items-center justify-center shadow-md shadow-violet-600/25 group-hover:scale-105 transition">
                    <ShoppingBag className="w-5 h-5" />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-white" />
                  </div>
                  <div className="leading-tight">
                    <span className="font-black text-lg sm:text-xl tracking-tight text-[#6d28d9] block">
                      ShopMini
                    </span>
                    <span className="text-[10px] font-medium text-slate-500 hidden sm:block">
                      Mua sắm đa danh mục – Giá tốt mỗi ngày
                    </span>
                  </div>
                </div>
              </div>

              {/* Ô tìm kiếm kèm nút "Tìm kiếm" màu tím bên phải */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (activeSection === 'overview' || activeSection === 'categories_view') {
                    setActiveSection('products_view');
                  }
                }}
                className="flex-1 max-w-2xl hidden md:flex items-center rounded-xl border border-slate-200/90 bg-white focus-within:border-[#7c3aed] focus-within:ring-2 focus-within:ring-violet-500/20 overflow-hidden shadow-2xs transition"
              >
                <div className="pl-3.5 text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (
                      (activeSection === 'overview' || activeSection === 'categories_view') &&
                      e.target.value.trim()
                    ) {
                      setActiveSection('products_view');
                    }
                  }}
                  placeholder="Tìm kiếm sản phẩm, danh mục, thương hiệu..."
                  className="flex-1 px-3 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="px-2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs sm:text-sm font-bold transition shrink-0"
                >
                  Tìm kiếm
                </button>
              </form>

              {/* Nhóm hành động bên phải: Tra cứu đơn hàng, Yêu thích, Giỏ hàng, Tài khoản */}
              <div className="flex items-center gap-1 sm:gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigateSection('orders_history_view')}
                  className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-violet-50 hover:text-[#6d28d9] transition"
                >
                  <Truck className="w-4 h-4 text-[#7c3aed]" />
                  <span>Tra cứu đơn hàng</span>
                </button>

                <button
                  type="button"
                  onClick={() => setWishlistDrawerOpen(true)}
                  title="Sản phẩm Yêu thích"
                  className="relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-violet-50 hover:text-[#6d28d9] transition"
                >
                  <span className="relative">
                    <Heart
                      className={`w-4 h-4 ${
                        wishlistIds.length > 0 ? 'fill-[#7c3aed] text-[#7c3aed]' : 'text-[#7c3aed]'
                      }`}
                    />
                    {wishlistIds.length > 0 && (
                      <span className="absolute -top-2 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#ef4444] text-white text-[10px] font-extrabold inline-flex items-center justify-center shadow-xs">
                        {wishlistIds.length}
                      </span>
                    )}
                  </span>
                  <span className="hidden sm:inline">Yêu thích</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(true)}
                  title="Giỏ hàng"
                  className="relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-violet-50 hover:text-[#6d28d9] transition"
                >
                  <span className="relative">
                    <ShoppingCart className="w-4 h-4 text-[#7c3aed]" />
                    <span className="absolute -top-2 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#ef4444] text-white text-[10px] font-extrabold inline-flex items-center justify-center shadow-xs">
                      {totalCartItems}
                    </span>
                  </span>
                  <span className="hidden sm:inline">Giỏ hàng</span>
                </button>

                {/* Menu Tài khoản dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1.5 rounded-full border border-violet-100 bg-violet-50/70 hover:bg-violet-100/80 text-xs font-semibold text-slate-800 transition"
                  >
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#a855f7] text-white font-extrabold text-[11px] flex items-center justify-center shrink-0">
                      {currentUser ? currentUser.full_name.charAt(0).toUpperCase() : <UserCircle2 className="w-4 h-4" />}
                    </span>
                    <span className="hidden sm:inline max-w-[92px] truncate">
                      {currentUser ? currentUser.full_name.split(' ').slice(-1)[0] : 'Tài khoản'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>

                  {accountMenuOpen && (
                    <>
                      <div
                        onClick={() => setAccountMenuOpen(false)}
                        className="fixed inset-0 z-30"
                      />
                      <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-violet-100 shadow-xl z-40 p-2 space-y-1">
                        {currentUser ? (
                          <>
                            <div className="px-3 py-2 border-b border-slate-100">
                              <p className="text-xs font-extrabold text-slate-900 truncate">
                                {currentUser.full_name}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {currentUser.email}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setAccountMenuOpen(false);
                                navigateSection('orders_history_view');
                              }}
                              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-violet-50 hover:text-[#6d28d9]"
                            >
                              <span className="flex items-center gap-2">
                                <ClipboardList className="w-3.5 h-3.5 text-[#7c3aed]" />
                                <span>Đơn hàng của tôi</span>
                              </span>
                              <span className="px-1.5 py-0.5 rounded-full bg-violet-100 text-[#6d28d9] text-[10px] font-bold">
                                {myOrders.length}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAccountMenuOpen(false);
                                setWishlistDrawerOpen(true);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-violet-50 hover:text-[#6d28d9]"
                            >
                              <Heart className="w-3.5 h-3.5 text-[#7c3aed]" />
                              <span>Danh sách yêu thích ({wishlistIds.length})</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAccountMenuOpen(false);
                                handleLogout();
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                              <span>Đăng xuất</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setAccountMenuOpen(false);
                                openAuthModal('login', false);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[#7c3aed] hover:bg-violet-50"
                            >
                              <LogIn className="w-3.5 h-3.5" />
                              <span>Đăng nhập tài khoản</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAccountMenuOpen(false);
                                openAuthModal('register', false);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-violet-50"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Đăng ký thành viên mới</span>
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Thanh tìm kiếm gọn trên Mobile */}
            <div className="px-4 pb-2.5 md:hidden">
              <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-[#7c3aed] overflow-hidden">
                <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeSection === 'overview' && e.target.value.trim()) {
                      setActiveSection('products_view');
                    }
                  }}
                  placeholder="Tìm kiếm sản phẩm, danh mục..."
                  className="flex-1 px-2.5 py-2 text-xs bg-transparent focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="px-2 text-slate-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Tầng 2: Nút Danh mục sản phẩm + Menu ngang chuẩn ShopMart */}
            <div className="border-t border-slate-100 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-3 sm:gap-5 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => navigateSection('categories_view')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs sm:text-sm font-bold shadow-xs shadow-violet-600/20 transition shrink-0"
                >
                  <Menu className="w-4 h-4" />
                  <span>Danh mục sản phẩm</span>
                </button>

                <nav className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      resetAllFilters();
                      navigateSection('overview');
                    }}
                    className={`px-3 py-1.5 font-semibold transition border-b-2 ${
                      activeSection === 'overview'
                        ? 'text-[#7c3aed] border-[#7c3aed] font-bold'
                        : 'text-slate-700 border-transparent hover:text-[#7c3aed]'
                    }`}
                  >
                    Trang chủ
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      resetAllFilters();
                      navigateSection('products_view');
                    }}
                    className={`px-3 py-1.5 font-semibold transition border-b-2 ${
                      activeSection === 'products_view' && activeSingleCategory === 'all'
                        ? 'text-[#7c3aed] border-[#7c3aed] font-bold'
                        : 'text-slate-700 border-transparent hover:text-[#7c3aed]'
                    }`}
                  >
                    Tất cả sản phẩm ({displayTotalProducts})
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateSection('multi_filter_view')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold transition border-b-2 ${
                      activeSection === 'multi_filter_view'
                        ? 'text-[#7c3aed] border-[#7c3aed] font-bold'
                        : 'text-slate-700 border-transparent hover:text-[#7c3aed]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-[#7c3aed]" />
                    <span>Lọc đa danh mục</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectSingleCategory('cat_promotions')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 font-semibold transition border-b-2 ${
                      activeSingleCategory === 'cat_promotions'
                        ? 'text-[#7c3aed] border-[#7c3aed] font-bold'
                        : 'text-slate-700 border-transparent hover:text-[#7c3aed]'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5 text-orange-500" />
                    <span>Khuyến mãi</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      resetAllFilters();
                      navigateSection('overview');
                      setTimeout(() => {
                        document
                          .getElementById('flash-sale-section')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 80);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-slate-700 border-b-2 border-transparent hover:text-[#7c3aed] transition"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    <span>Flash Sale</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateSection('featured_view')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 font-semibold transition border-b-2 ${
                      activeSection === 'featured_view'
                        ? 'text-[#7c3aed] border-[#7c3aed] font-bold'
                        : 'text-slate-700 border-transparent hover:text-[#7c3aed]'
                    }`}
                  >
                    <Crown className="w-3.5 h-3.5 text-amber-500" />
                    <span>Bán chạy</span>
                  </button>
                </nav>
              </div>
            </div>
          </header>
        ) : (
          /* Thanh Top Bar dành riêng cho Quản trị viên (Admin) */
          <header className="h-16 bg-white/95 backdrop-blur border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20 shadow-sm">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Mở menu điều hướng"
                className="lg:hidden p-2 rounded-xl border border-violet-200 bg-violet-50 text-[#7c3aed] hover:bg-violet-100 transition shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="relative flex-1 max-w-lg">
                <Search className="w-4 h-4 text-[#7c3aed] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm nhanh sản phẩm, mã SKU..."
                  className="w-full pl-10 pr-8 py-2 rounded-full bg-slate-100/80 border border-slate-200 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed] transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {currentUser && (
                <button
                  onClick={handleLogout}
                  title="Đăng xuất tài khoản"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-rose-200 bg-rose-50/70 text-rose-600 hover:bg-rose-100 text-xs font-bold transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Đăng xuất</span>
                </button>
              )}
              <button
                onClick={handleResetMockData}
                title="Làm mới dữ liệu mẫu"
                className="p-2 rounded-full border border-violet-200 bg-white text-slate-600 hover:bg-violet-50 hover:text-[#7c3aed] transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>
        )}

        {/* Banner tự động hiển thị khi MongoDB Atlas tạm gián đoạn và hệ thống chuyển sang CSDL dự phòng */}
        {dbFallbackMode !== 'none' && (
          <div
            className={`border-b px-4 sm:px-6 py-2.5 text-xs ${
              dbFallbackMode === 'd1-failover'
                ? 'bg-violet-50 border-violet-200 text-violet-950'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 ${
                    dbFallbackMode === 'd1-failover' ? 'text-[#7c3aed]' : 'text-amber-600'
                  }`}
                />
                {dbFallbackMode === 'd1-failover' ? (
                  <span>
                    <strong className="font-bold">CSDL dự phòng Cloudflare D1 đang hoạt động:</strong>{' '}
                    Kết nối MongoDB Atlas tạm gián đoạn — bạn vẫn xem sản phẩm, lọc đa danh mục, đặt hàng và trò chuyện bình thường. Dữ liệu sẽ tự đồng bộ ngược lên Atlas ngay khi hồi phục.
                  </span>
                ) : (
                  <span>
                    <strong className="font-bold">Chế độ dự phòng đang kích hoạt:</strong> Kết nối MongoDB Atlas tạm gián đoạn — bạn vẫn có thể xem sản phẩm, lọc đa danh mục và tìm kiếm bình thường. Các thao tác đặt hàng/chỉnh sửa sẽ tự mở lại khi dữ liệu hồi phục.
                  </span>
                )}
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                  dbFallbackMode === 'd1-failover'
                    ? 'bg-[#7c3aed] border-[#7c3aed] text-white'
                    : 'bg-amber-100 border-amber-300 text-amber-800'
                }`}
              >
                {dbFallbackMode === 'd1-failover' ? 'D1 Failover • Full R/W' : 'Read-Only Fallback'}
              </span>
            </div>
          </div>
        )}

        {/* Nội dung chính (Khách hàng dùng bố cục 2 cột ShopMart max-w-7xl, Admin dùng max-w-6xl) */}
        <main
          className={`flex-1 w-full mx-auto ${
            roleMode === 'customer'
              ? 'max-w-7xl px-4 sm:px-6 py-5'
              : 'p-4 sm:p-6 lg:p-8 max-w-6xl space-y-8'
          }`}
        >
          <div
            className={
              showShopMartLeftSidebar
                ? 'flex flex-col lg:flex-row items-start gap-5'
                : 'space-y-8'
            }
          >
            {showShopMartLeftSidebar && (
              <div className="hidden lg:block w-[252px] shrink-0 sticky top-[128px]">
                {renderShopMartSidebar()}
              </div>
            )}

            <div className={showShopMartLeftSidebar ? 'flex-1 min-w-0 w-full space-y-5' : 'space-y-8'}>
              {/* ================================================================= */}
              {/* 1. TRANG CHỦ MUA SẮM CHO KHÁCH HÀNG (KIỂU SHOPMART TÍM HIỆN ĐẠI)  */}
              {/* ================================================================= */}
              {activeSection === 'overview' && (
                <>
                  {/* Hero Banner Carousel Tông Tím Pastel Studio Tràn Viền Liền Khối */}
                  <section className="relative overflow-hidden rounded-3xl bg-[#ebe3ff] border border-violet-200/80 shadow-md shadow-violet-950/5 min-h-[290px] sm:min-h-[325px] flex items-center">
                    {/* Ảnh sân khấu sản phẩm 3D tràn viền mượt mà bên phải (không đóng khung hộp) */}
                    <img
                      src="/images/hero-violet-tech.jpg"
                      alt="Sản phẩm công nghệ nổi bật ShopMini"
                      className="hidden md:block absolute inset-y-0 right-0 w-[68%] h-full object-cover object-[76%_52%] pointer-events-none select-none"
                    />

                    {/* Lớp hòa trộn gradient mịn từ nền chữ bên trái sang sân khấu sản phẩm bên phải */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#ede5ff] via-[#ebe3ff]/95 via-[40%] to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 -left-16 w-72 h-72 rounded-full bg-white/45 blur-3xl"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-violet-300/30 blur-3xl"
                    />

                    {/* Tem ưu đãi nổi bật đặt gọn cạnh vòng sáng neon bên phải */}
                    <div className="hidden md:flex absolute top-5 right-14 z-10 w-[86px] h-[86px] rounded-full bg-gradient-to-br from-[#f43f5e] via-[#ec4899] to-[#db2777] text-white flex-col items-center justify-center shadow-xl shadow-pink-600/30 ring-4 ring-white/55 rotate-6 select-none">
                      <span className="text-[10px] font-bold uppercase tracking-wider opacity-95 leading-none">
                        {currentHeroSlide.discountTag}
                      </span>
                      <span className="text-2xl font-black leading-tight tracking-tight mt-0.5">
                        {currentHeroSlide.discountValue}
                      </span>
                    </div>

                    {/* Nút mũi tên trái / phải */}
                    <button
                      type="button"
                      onClick={() =>
                        setHeroSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                      }
                      aria-label="Slide trước"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white backdrop-blur-xs border border-violet-100 text-[#6d28d9] shadow-md flex items-center justify-center transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length)}
                      aria-label="Slide tiếp theo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white backdrop-blur-xs border border-violet-100 text-[#6d28d9] shadow-md flex items-center justify-center transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    {/* Nội dung chữ sắc nét, thoáng đãng bên trái */}
                    <div className="relative z-10 w-full px-14 sm:px-16 py-8 sm:py-10">
                      <div className="max-w-lg space-y-4">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white text-xs font-bold shadow-sm shadow-violet-600/25">
                          {currentHeroSlide.badge}
                        </span>

                        <h2 className="text-2xl sm:text-3xl xl:text-[38px] font-black text-[#1e1b4b] leading-[1.28] tracking-tight">
                          <span className="block">{currentHeroSlide.titleLine1}</span>
                          <span className="block bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#9333ea] bg-clip-text text-transparent">
                            {currentHeroSlide.titleLine2}
                          </span>
                        </h2>

                        <p className="text-xs sm:text-sm text-[#3b286b]/85 font-medium leading-relaxed max-w-md">
                          {currentHeroSlide.subtitle}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={currentHeroSlide.onCta}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] hover:from-[#6d28d9] hover:to-[#5b21b6] text-white text-xs sm:text-sm font-bold shadow-lg shadow-violet-600/30 hover:-translate-y-0.5 transition-all"
                          >
                            <span>{currentHeroSlide.ctaText}</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateSection('multi_filter_view')}
                            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/90 hover:bg-white text-[#6d28d9] border border-violet-200/90 text-xs sm:text-sm font-bold shadow-xs hover:-translate-y-0.5 transition-all"
                          >
                            <Layers className="w-4 h-4" />
                            <span>Lọc đa danh mục</span>
                          </button>
                        </div>
                      </div>

                      {/* Ảnh gọn trên màn hình điện thoại (mobile) */}
                      <div className="md:hidden mt-5 relative rounded-2xl overflow-hidden aspect-[16/9] border border-white/70 shadow-sm">
                        <img
                          src="/images/hero-violet-tech.jpg"
                          alt="Sản phẩm công nghệ nổi bật ShopMini"
                          className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute top-2.5 right-2.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#ec4899] to-[#db2777] text-white text-xs font-extrabold shadow-md">
                          {currentHeroSlide.discountTag} {currentHeroSlide.discountValue}
                        </div>
                      </div>
                    </div>

                    {/* Chấm tròn chuyển slide dưới đáy */}
                    <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-white/50 backdrop-blur-xs px-2.5 py-1 rounded-full">
                      {heroSlides.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setHeroSlideIdx(i)}
                          aria-label={`Chọn banner ${i + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            heroSlideIdx === i
                              ? 'w-6 bg-[#7c3aed]'
                              : 'w-2 bg-violet-400/50 hover:bg-[#7c3aed]/70'
                          }`}
                        />
                      ))}
                    </div>
                  </section>

                  {/* Dải 8 Ô Biểu Tượng Danh Mục Minh Họa Đa Sắc Nổi Khối */}
                  <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3.5 sm:p-4">
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-2.5">
                      {[
                        {
                          label: 'Điện thoại',
                          bg: 'bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 border-sky-200/70',
                          icon: (
                            <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-xs">
                              <defs>
                                <linearGradient id="icPhone" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#38bdf8" />
                                  <stop offset="100%" stopColor="#4f46e5" />
                                </linearGradient>
                              </defs>
                              <rect x="10" y="4" width="20" height="32" rx="5" fill="#1e1b4b" />
                              <rect x="12" y="6.5" width="16" height="27" rx="3.2" fill="url(#icPhone)" />
                              <rect x="16.5" y="8" width="7" height="1.8" rx="0.9" fill="#0f172a" />
                              <circle cx="20" cy="30.5" r="1.4" fill="#ffffff" fillOpacity="0.9" />
                              <path d="M14 14 L26 11 L26 21 L14 24 Z" fill="#ffffff" fillOpacity="0.22" />
                            </svg>
                          ),
                          onClick: () => selectSingleCategory('cat_phones'),
                        },
                        {
                          label: 'Laptop',
                          bg: 'bg-gradient-to-br from-indigo-100 via-violet-50 to-purple-100 border-indigo-200/70',
                          icon: (
                            <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-xs">
                              <defs>
                                <linearGradient id="icLaptop" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#818cf8" />
                                  <stop offset="100%" stopColor="#7c3aed" />
                                </linearGradient>
                              </defs>
                              <rect x="7" y="8" width="26" height="18" rx="3" fill="#1e1b4b" />
                              <rect x="9" y="10" width="22" height="14" rx="1.6" fill="url(#icLaptop)" />
                              <path d="M11 16 L29 11 L29 22 L11 22 Z" fill="#ffffff" fillOpacity="0.2" />
                              <path d="M4 27.5 C4 26.7 4.7 26 5.5 26 H34.5 C35.3 26 36 26.7 36 27.5 L34.8 30 C34.5 30.6 33.9 31 33.2 31 H6.8 C6.1 31 5.5 30.6 5.2 30 Z" fill="#cbd5e1" />
                              <rect x="16" y="27.5" width="8" height="1.5" rx="0.75" fill="#64748b" />
                            </svg>
                          ),
                          onClick: () => selectSingleCategory('cat_laptops'),
                        },
                        {
                          label: 'Màn hình',
                          bg: 'bg-gradient-to-br from-blue-100 via-cyan-50 to-sky-100 border-blue-200/70',
                          icon: (
                            <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-xs">
                              <defs>
                                <linearGradient id="icMon" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#06b6d4" />
                                  <stop offset="100%" stopColor="#2563eb" />
                                </linearGradient>
                              </defs>
                              <rect x="5" y="7" width="30" height="20" rx="3.2" fill="#0f172a" />
                              <rect x="7" y="9" width="26" height="16" rx="1.8" fill="url(#icMon)" />
                              <circle cx="15" cy="17" r="4" fill="#ffffff" fillOpacity="0.25" />
                              <circle cx="25" cy="15" r="5" fill="#a855f7" fillOpacity="0.35" />
                              <rect x="17.5" y="27" width="5" height="4.5" fill="#64748b" />
                              <rect x="12" y="31" width="16" height="2.6" rx="1.3" fill="#334155" />
                            </svg>
                          ),
                          onClick: () => selectSingleCategory('cat_monitors'),
                        },
                        {
                          label: 'Âm thanh',
                          bg: 'bg-gradient-to-br from-rose-100 via-pink-50 to-fuchsia-100 border-rose-200/70',
                          icon: (
                            <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-xs">
                              <defs>
                                <linearGradient id="icAudio" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#fb7185" />
                                  <stop offset="100%" stopColor="#db2777" />
                                </linearGradient>
                              </defs>
                              <path d="M9 22 V19 C9 12.9 13.9 8 20 8 C26.1 8 31 12.9 31 19 V22" fill="none" stroke="#be185d" strokeWidth="3.5" strokeLinecap="round" />
                              <rect x="6" y="19" width="7" height="13" rx="3.5" fill="url(#icAudio)" />
                              <rect x="27" y="19" width="7" height="13" rx="3.5" fill="url(#icAudio)" />
                              <rect x="12" y="21" width="2.2" height="9" rx="1.1" fill="#fecdd3" />
                              <rect x="25.8" y="21" width="2.2" height="9" rx="1.1" fill="#fecdd3" />
                            </svg>
                          ),
                          onClick: () => selectSingleCategory('cat_audio'),
                        },
                        {
                          label: 'Gaming Gear',
                          bg: 'bg-gradient-to-br from-violet-100 via-purple-50 to-fuchsia-100 border-violet-200/70',
                          icon: (
                            <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-xs">
                              <defs>
                                <linearGradient id="icGame" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#8b5cf6" />
                                  <stop offset="100%" stopColor="#5b21b6" />
                                </linearGradient>
                              </defs>
                              <path d="M12 13 H28 C32.2 13 35.5 16.5 35 21 L33.8 27.5 C33.3 30 30.8 31 28.8 29.6 L25.2 27 H14.8 L11.2 29.6 C9.2 31 6.7 30 6.2 27.5 L5 21 C4.5 16.5 7.8 13 12 13 Z" fill="url(#icGame)" />
                              <rect x="11.5" y="17.5" width="2.5" height="6.5" rx="1" fill="#ffffff" />
                              <rect x="9.5" y="19.5" width="6.5" height="2.5" rx="1" fill="#ffffff" />
                              <circle cx="27.5" cy="18.5" r="1.6" fill="#38bdf8" />
                              <circle cx="30.5" cy="21" r="1.6" fill="#fb7185" />
                              <circle cx="27.5" cy="23.5" r="1.6" fill="#facc15" />
                              <circle cx="24.5" cy="21" r="1.6" fill="#34d399" />
                            </svg>
                          ),
                          onClick: () => selectSingleCategory('cat_gaming'),
                        },
                        {
                          label: 'Văn phòng',
                          bg: 'bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-100 border-amber-200/70',
                          icon: (
                            <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-xs">
                              <defs>
                                <linearGradient id="icOffice" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#fbbf24" />
                                  <stop offset="100%" stopColor="#ea580c" />
                                </linearGradient>
                              </defs>
                              <path d="M15 12 V9.5 C15 8.1 16.1 7 17.5 7 H22.5 C23.9 7 25 8.1 25 9.5 V12" fill="none" stroke="#b45309" strokeWidth="2.8" strokeLinecap="round" />
                              <rect x="6" y="12" width="28" height="21" rx="4" fill="url(#icOffice)" />
                              <path d="M6 19.5 H34" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.5" />
                              <rect x="17" y="17.5" width="6" height="4.5" rx="1.4" fill="#fffbeb" />
                            </svg>
                          ),
                          onClick: () => selectSingleCategory('cat_office'),
                        },
                        {
                          label: 'Khuyến mãi',
                          bg: 'bg-gradient-to-br from-red-100 via-rose-50 to-pink-100 border-rose-200/70',
                          icon: (
                            <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-xs">
                              <defs>
                                <linearGradient id="icPromo" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#f43f5e" />
                                  <stop offset="100%" stopColor="#dc2626" />
                                </linearGradient>
                              </defs>
                              <path d="M20 4 L23.5 7.5 L28.5 7 L30 11.8 L34.8 13.8 L33.5 18.7 L36.5 22.8 L32.8 26.2 L33.2 31.2 L28.3 32.5 L26.2 37 L21.4 35.4 L17.3 38.2 L14 34.4 L9 34.6 L8 29.7 L3.6 27.4 L5.4 22.7 L2.8 18.4 L6.8 15.3 L6.8 10.3 L11.8 9.4 L14.2 5 L18.9 7 Z" fill="url(#icPromo)" />
                              <circle cx="15.5" cy="16" r="2.3" fill="none" stroke="#ffffff" strokeWidth="2.2" />
                              <circle cx="24.5" cy="24.5" r="2.3" fill="none" stroke="#ffffff" strokeWidth="2.2" />
                              <path d="M25 14.5 L15 26" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
                            </svg>
                          ),
                          onClick: () => selectSingleCategory('cat_promotions'),
                        },
                        {
                          label: 'Tất cả danh mục',
                          bg: 'bg-gradient-to-br from-purple-100 via-violet-50 to-indigo-100 border-violet-200/80',
                          icon: (
                            <svg viewBox="0 0 40 40" className="w-8 h-8 drop-shadow-xs">
                              <defs>
                                <linearGradient id="icGrid1" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#6d28d9" />
                                </linearGradient>
                                <linearGradient id="icGrid2" x1="0" y1="0" x2="1" y2="1">
                                  <stop offset="0%" stopColor="#ec4899" />
                                  <stop offset="100%" stopColor="#9333ea" />
                                </linearGradient>
                              </defs>
                              <rect x="7" y="7" width="11.5" height="11.5" rx="3.2" fill="url(#icGrid1)" />
                              <rect x="21.5" y="7" width="11.5" height="11.5" rx="3.2" fill="url(#icGrid2)" />
                              <rect x="7" y="21.5" width="11.5" height="11.5" rx="3.2" fill="url(#icGrid2)" />
                              <rect x="21.5" y="21.5" width="11.5" height="11.5" rx="3.2" fill="url(#icGrid1)" />
                            </svg>
                          ),
                          onClick: () => navigateSection('categories_view'),
                        },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.onClick}
                          className="flex flex-col items-center justify-center gap-2 p-2.5 rounded-2xl bg-[#faf9fe] hover:bg-violet-50/95 border border-transparent hover:border-violet-200 hover:shadow-xs transition-all duration-200 group"
                        >
                          <div
                            className={`w-12 h-12 rounded-2xl border ${item.bg} flex items-center justify-center shadow-xs group-hover:-translate-y-1 group-hover:scale-105 transition-all duration-200`}
                          >
                            {item.icon}
                          </div>
                          <span className="text-[11px] font-bold text-slate-700 group-hover:text-[#6d28d9] text-center leading-tight line-clamp-2">
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Khu vực Flash Sale – Giá sốc hôm nay (5 thẻ ngang gọn gàng giống mẫu ShopMart) */}
                  {hotDealProducts.length > 0 && (
                    <section
                      id="flash-sale-section"
                      className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Zap className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
                          <h3 className="font-extrabold text-[#1e1b4b] text-base sm:text-lg tracking-tight">
                            Flash Sale – Giá sốc hôm nay
                          </h3>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="inline-flex items-center gap-1 text-xs font-extrabold">
                            <span className="text-slate-500 font-semibold hidden sm:inline mr-1">
                              Kết thúc sau:
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-[#ef4444] text-white font-mono">
                              {flashHours}
                            </span>
                            <span className="text-slate-400">:</span>
                            <span className="px-2 py-0.5 rounded-md bg-[#ef4444] text-white font-mono">
                              {flashMins}
                            </span>
                            <span className="text-slate-400">:</span>
                            <span className="px-2 py-0.5 rounded-md bg-[#ef4444] text-white font-mono">
                              {flashSecs}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigateSection('products_view')}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#7c3aed] hover:text-[#6d28d9] hover:underline"
                          >
                            <span>Xem tất cả</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
                        {hotDealProducts.map((product) => renderFlashSaleCard(product))}
                      </div>
                    </section>
                  )}

                  {/* Sản phẩm bạn vừa xem */}
                  {recentlyViewedProducts.length > 0 && (
                    <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-extrabold text-[#1e1b4b] text-base flex items-center gap-2">
                          <History className="w-4 h-4 text-[#7c3aed]" />
                          <span>Sản phẩm bạn vừa xem</span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setRecentlyViewedIds([]);
                            try {
                              window.localStorage.removeItem('danosql_recent_products');
                            } catch {
                              // ignore
                            }
                          }}
                          className="text-[11px] font-semibold text-slate-400 hover:text-rose-500"
                        >
                          Xóa lịch sử xem
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {recentlyViewedProducts.map((rp) => (
                          <div
                            key={rp._id}
                            onClick={() => openProductDetail(rp._id)}
                            className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 hover:border-violet-300 hover:bg-violet-50/40 cursor-pointer transition group"
                          >
                            <img
                              src={rp.thumbnail}
                              alt={rp.name}
                              className="w-14 h-14 rounded-lg object-cover shrink-0 border border-slate-100"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 group-hover:text-[#7c3aed] line-clamp-2">
                                {rp.name}
                              </p>
                              <p className="text-xs font-extrabold text-[#dc2626] mt-1">
                                {formatVND(rp.price)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Khu vực Sản phẩm Nổi bật & Đa danh mục */}
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="font-extrabold text-[#1e1b4b] text-lg flex items-center gap-2">
                          <span className="w-1.5 h-5 rounded-full bg-[#7c3aed]" />
                          <Sparkles className="w-5 h-5 text-[#7c3aed]" />
                          <span>Sản phẩm Nổi Bật Trong Tháng</span>
                        </h3>
                        <p className="text-xs text-slate-500 pl-3.5">
                          Các sản phẩm công nghệ đa năng thuộc nhiều danh mục được khách hàng yêu thích nhất
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateSection('products_view')}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white border border-violet-200 text-xs font-bold text-[#7c3aed] hover:bg-violet-50 hover:border-violet-300 transition shadow-2xs"
                      >
                        <span>Xem toàn bộ {allProductsCount} sản phẩm</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                      {products.slice(0, 12).map((product) => renderProductCard(product))}
                    </div>
                  </section>
                </>
              )}

          {/* ================================================================= */}
          {/* 2. XEM CÂY DANH MỤC CHA - CON (Chức năng Khách hàng)              */}
          {/* ================================================================= */}
          {activeSection === 'categories_view' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#7c3aed] block mb-1">
                    CÂY DANH MỤC PHÂN CẤP CHA – CON
                  </span>
                  <h2 className="text-2xl font-extrabold text-[#1e1b4b]">
                    Khám phá danh mục sản phẩm ({categories.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigateSection('multi_filter_view')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold shadow-sm transition"
                >
                  <Layers className="w-4 h-4" />
                  <span>Mở Bộ lọc Đa Danh Mục</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {categoryTree.map((rootCat) => (
                  <div
                    key={rootCat._id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/85 hover:border-violet-300 shadow-xs space-y-4 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#6d28d9] bg-violet-50 px-2.5 py-0.5 rounded-full border border-violet-200">
                          Cấp 0 • Danh mục Cha
                        </span>
                        <h3 className="text-lg font-extrabold text-[#1e1b4b] mt-2">
                          {rootCat.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">{rootCat.description}</p>
                      </div>
                      <button
                        onClick={() => selectSingleCategory(rootCat._id)}
                        className="shrink-0 px-3.5 py-2 rounded-xl bg-[#7c3aed] text-white text-xs font-bold hover:bg-[#6d28d9] transition shadow-xs"
                      >
                        Xem {rootCat.product_count} SP
                      </button>
                    </div>

                    {rootCat.children && rootCat.children.length > 0 && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          Cấp 1 • Danh mục con trực thuộc ({rootCat.children.length}):
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {rootCat.children.map((sub) => (
                            <button
                              key={sub._id}
                              onClick={() => selectSingleCategory(sub._id)}
                              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-violet-50 border border-slate-200/80 hover:border-violet-300 text-left transition group"
                            >
                              <span className="text-xs font-semibold text-slate-700 group-hover:text-[#6d28d9] truncate">
                                ↳ {sub.name}
                              </span>
                              <span className="text-xs font-bold text-[#6d28d9] bg-violet-50 px-2 py-0.5 rounded-full ml-2 shrink-0">
                                {sub.product_count} SP
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 3. DANH SÁCH SẢN PHẨM / LỌC ĐA DANH MỤC / TÌM KIẾM               */}
          {/* ================================================================= */}
          {(activeSection === 'products_view' ||
            activeSection === 'featured_view' ||
            activeSection === 'multi_filter_view' ||
            activeSection === 'search_view') && (
            <div className="space-y-5">
              {/* Breadcrumb điều hướng thân thiện */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                    <button
                      onClick={() => navigateSection('overview')}
                      className="hover:text-[#7c3aed]"
                    >
                      Trang chủ
                    </button>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="text-[#7c3aed] font-bold">
                      {activeSingleCategory !== 'all'
                        ? categories.find((c) => c._id === activeSingleCategory)?.name
                        : activeSection === 'featured_view'
                        ? 'Sản phẩm nổi bật'
                        : activeSection === 'multi_filter_view'
                        ? 'Lọc kết hợp đa danh mục'
                        : 'Tất cả sản phẩm'}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#1e1b4b]">
                    {activeSingleCategory !== 'all'
                      ? `Danh mục: ${
                          categories.find((c) => c._id === activeSingleCategory)?.name || ''
                        }`
                      : activeSection === 'featured_view'
                      ? 'Sản phẩm Nổi bật & Bán chạy'
                      : activeSection === 'multi_filter_view'
                      ? 'Lọc Kết Hợp Đa Danh Mục'
                      : 'Danh sách Sản phẩm'}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#7c3aed]" />
                  <select
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')
                    }
                    className="text-xs sm:text-sm border border-slate-200 rounded-xl px-3.5 py-2 bg-white text-slate-700 font-semibold shadow-2xs focus:outline-none focus:border-[#7c3aed]"
                  >
                    <option value="newest">Sắp xếp: Mới nhất</option>
                    <option value="price_asc">Giá: Thấp đến Cao</option>
                    <option value="price_desc">Giá: Cao đến Thấp</option>
                  </select>
                </div>
              </div>

              {/* Bộ chọn Đa danh mục theo Cây Cha - Con + Tổ hợp lọc mẫu nhanh */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/85 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#7c3aed] text-white flex items-center justify-center shadow-xs shrink-0">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-extrabold text-[#1e1b4b]">
                        Bộ lọc Đa Danh Mục theo Cây Cha – Con
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Chọn cùng lúc nhiều danh mục để tìm đúng sản phẩm phù hợp nhu cầu
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
                      <button
                        type="button"
                        onClick={() => setMultiMatchMode('all')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition ${
                          multiMatchMode === 'all'
                            ? 'bg-[#7c3aed] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Khớp tất cả
                      </button>
                      <button
                        type="button"
                        onClick={() => setMultiMatchMode('any')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition ${
                          multiMatchMode === 'any'
                            ? 'bg-[#7c3aed] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Thuộc bất kỳ
                      </button>
                    </div>
                    {(activeSingleCategory !== 'all' ||
                      selectedMultiCategories.length > 0 ||
                      onlyFeatured ||
                      searchQuery ||
                      priceRange !== 'all' ||
                      brandFilter !== 'all' ||
                      selectedBrands.length > 0 ||
                      appliedMinPrice !== null ||
                      appliedMaxPrice !== null) && (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 text-[#e11d48] border border-rose-200 text-xs font-bold hover:bg-rose-100 transition"
                      >
                        Bỏ lọc tất cả
                      </button>
                    )}
                  </div>
                </div>

                {/* Các tổ hợp lọc đa danh mục nhanh (1-click Demo) */}
                <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-violet-50/75 border border-violet-200/80">
                  <span className="text-[11px] font-extrabold text-[#4c1d95] uppercase tracking-wider mr-1 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#7c3aed]" />
                    Tổ hợp lọc nhanh:
                  </span>
                  {(
                    [
                      {
                        label: 'Laptop ∩ Văn phòng',
                        ids: ['cat_laptops', 'cat_office'],
                        mode: 'all' as const,
                      },
                      {
                        label: 'Màn hình ∩ Gaming',
                        ids: ['cat_monitors', 'cat_gaming'],
                        mode: 'all' as const,
                      },
                      {
                        label: 'Gaming ∩ Flash Sale',
                        ids: ['cat_gaming', 'cat_promotions'],
                        mode: 'all' as const,
                      },
                      {
                        label: 'Văn phòng ∩ Flash Sale',
                        ids: ['cat_office', 'cat_promotions'],
                        mode: 'all' as const,
                      },
                    ]
                  ).map((preset) => {
                    const isActivePreset =
                      multiMatchMode === preset.mode &&
                      selectedMultiCategories.length === preset.ids.length &&
                      preset.ids.every((id) => selectedMultiCategories.includes(id));
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyMultiCategoryPreset(preset.ids, preset.mode)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                          isActivePreset
                            ? 'bg-[#7c3aed] text-white border-[#7c3aed] shadow-xs'
                            : 'bg-white text-[#6d28d9] border-violet-200 hover:bg-violet-100/70'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {/* Chọn danh mục gom theo từng nhóm Cha -> Con trực quan */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {categoryTree.map((rootCat) => {
                    const rootChecked =
                      selectedMultiCategories.includes(rootCat._id) ||
                      activeSingleCategory === rootCat._id;
                    return (
                      <div
                        key={rootCat._id}
                        className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-2"
                      >
                        <button
                          type="button"
                          onClick={() => toggleMultiCategory(rootCat._id)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-bold transition border ${
                            rootChecked
                              ? 'bg-[#7c3aed] text-white border-[#7c3aed] shadow-xs'
                              : 'bg-white text-slate-900 border-slate-200 hover:border-violet-300 hover:text-[#6d28d9]'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            {rootChecked ? (
                              <CheckSquare className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <Square className="w-3.5 h-3.5 opacity-45 shrink-0" />
                            )}
                            <span className="truncate">{rootCat.name}</span>
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                              rootChecked ? 'bg-white/20 text-white' : 'bg-violet-50 text-[#6d28d9]'
                            }`}
                          >
                            {rootCat.product_count} SP
                          </span>
                        </button>

                        {rootCat.children && rootCat.children.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pl-2">
                            {rootCat.children.map((sub) => {
                              const subChecked =
                                selectedMultiCategories.includes(sub._id) ||
                                activeSingleCategory === sub._id;
                              return (
                                <button
                                  key={sub._id}
                                  type="button"
                                  onClick={() => toggleMultiCategory(sub._id)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition border ${
                                    subChecked
                                      ? 'bg-[#7c3aed] text-white border-[#7c3aed] shadow-xs'
                                      : 'bg-white text-slate-700 border-slate-200 hover:border-violet-300 hover:text-[#6d28d9]'
                                  }`}
                                >
                                  {subChecked ? (
                                    <CheckSquare className="w-3 h-3 shrink-0" />
                                  ) : (
                                    <Square className="w-3 h-3 opacity-45 shrink-0" />
                                  )}
                                  <span>↳ {sub.name}</span>
                                  <span className="opacity-75">({sub.product_count})</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Thanh tóm tắt bộ lọc đang áp dụng */}
                {(selectedMultiCategories.length > 0 || activeSingleCategory !== 'all') && (
                  <div className="p-3 rounded-xl bg-[#1e1b4b] text-slate-100 text-xs flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#7c3aed] text-white font-bold text-[11px]">
                        {selectedMultiCategories.length > 0
                          ? multiMatchMode === 'all'
                            ? 'Khớp tất cả'
                            : 'Thuộc bất kỳ'
                          : 'Đang xem danh mục'}
                      </span>
                      <span className="text-violet-100 font-medium">
                        {selectedMultiCategories.length > 0
                          ? selectedMultiCategories
                              .map((cid) => categories.find((c) => c._id === cid)?.name || cid)
                              .join(multiMatchMode === 'all' ? '  +  ' : '  /  ')
                          : categories.find((c) => c._id === activeSingleCategory)?.name ||
                            activeSingleCategory}
                      </span>
                    </div>
                    <span className="font-bold text-violet-300 shrink-0">
                      ➔ {filteredDisplayProducts.length} sản phẩm
                    </span>
                  </div>
                )}

                {/* Bộ lọc nhanh theo Khoảng giá & Thương hiệu chuẩn Web TMĐT */}
                <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 mr-1">Khoảng giá:</span>
                    {(
                      [
                        { id: 'all', label: 'Tất cả' },
                        { id: 'under5', label: 'Dưới 1 triệu' },
                        { id: '5to15', label: '1 – 3 triệu' },
                        { id: '15to30', label: '3 – 6 triệu' },
                        { id: 'over30', label: 'Trên 6 triệu' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setAppliedMinPrice(null);
                          setAppliedMaxPrice(null);
                          setMinPriceInput('');
                          setMaxPriceInput('');
                          setPriceRange(opt.id);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                          priceRange === opt.id && appliedMinPrice === null && appliedMaxPrice === null
                            ? 'bg-[#1e1b4b] text-white border-[#1e1b4b]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300 hover:text-[#6d28d9]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {availableBrands.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500 mr-1">Thương hiệu:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setBrandFilter('all');
                          setSelectedBrands([]);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                          brandFilter === 'all' && selectedBrands.length === 0
                            ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                        }`}
                      >
                        Tất cả
                      </button>
                      {availableBrands.map((br) => (
                        <button
                          key={br}
                          type="button"
                          onClick={() => {
                            setSelectedBrands([]);
                            setBrandFilter(br);
                          }}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                            brandFilter === br || selectedBrands.includes(br)
                              ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300 hover:text-[#6d28d9]'
                          }`}
                        >
                          {br}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                <span>
                  Hiển thị <strong className="text-[#7c3aed]">{filteredDisplayProducts.length}</strong>{' '}
                  sản phẩm
                </span>
              </div>

              {loading ? (
                <div className="bg-white rounded-2xl border border-violet-100 p-12 text-center text-slate-500 text-sm">
                  Đang tải danh sách sản phẩm...
                </div>
              ) : filteredDisplayProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-violet-100 p-12 text-center space-y-3">
                  <p className="text-base font-bold text-slate-800">
                    Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại
                  </p>
                  <p className="text-xs text-slate-500">
                    Bạn có thể mở rộng khoảng giá, đổi thương hiệu hoặc chuyển sang chế độ &ldquo;Thuộc bất kỳ danh mục nào&rdquo;.
                  </p>
                  <button
                    onClick={resetAllFilters}
                    className="px-4 py-2 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-semibold"
                  >
                    Xem tất cả sản phẩm
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                  {filteredDisplayProducts.map((product) => renderProductCard(product))}
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* 3B. KHÁCH HÀNG: LỊCH SỬ MUA HÀNG & THEO DÕI QUÁ TRÌNH VẬN CHUYỂN   */}
          {/* ================================================================= */}
          {activeSection === 'orders_history_view' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-600 block mb-1">
                    THEO DÕI ĐƠN HÀNG & VẬN CHUYỂN
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    Lịch sử Mua hàng của bạn ({myOrders.length})
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Chỉ hiển thị các đơn hàng của tài khoản{' '}
                    <strong className="text-violet-700">{currentUser?.email}</strong> kèm tiến trình vận chuyển chi tiết.
                  </p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-violet-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearchPhone}
                    onChange={(e) => setOrderSearchPhone(e.target.value)}
                    placeholder="Tra cứu theo SĐT hoặc mã đơn (DH-...)"
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-violet-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/35 shadow-sm"
                  />
                </div>
              </div>

              {(() => {
                const customerOrders = myOrders.filter(
                  (o) =>
                    !orderSearchPhone.trim() ||
                    o.customer_phone.includes(orderSearchPhone.trim()) ||
                    o.order_code.toLowerCase().includes(orderSearchPhone.trim().toLowerCase())
                );

                if (customerOrders.length === 0) {
                  return (
                    <div className="bg-white rounded-2xl border border-violet-100 p-12 text-center space-y-3">
                      <ClipboardList className="w-12 h-12 text-violet-300 mx-auto" />
                      <p className="text-base font-bold text-slate-800">
                        Chưa tìm thấy đơn hàng nào
                      </p>
                      <p className="text-xs text-slate-500">
                        Hãy chọn mua sản phẩm để theo dõi quá trình duyệt đơn và vận chuyển tại đây.
                      </p>
                      <button
                        onClick={() => navigateSection('products_view')}
                        className="px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-xs font-semibold"
                      >
                        Mua sắm ngay
                      </button>
                    </div>
                  );
                }

                const stepOrder: OrderStatus[] = ['pending', 'confirmed', 'shipping', 'delivered'];
                const stepLabels = [
                  { key: 'pending', title: '1. Chờ duyệt đơn', desc: 'Đã tiếp nhận đơn' },
                  { key: 'confirmed', title: '2. Đã duyệt & Đóng gói', desc: 'Shop đã xác nhận' },
                  { key: 'shipping', title: '3. Đang vận chuyển', desc: 'Shipper đang giao' },
                  { key: 'delivered', title: '4. Giao thành công', desc: 'Đã nhận hàng' },
                ];

                return (
                  <div className="space-y-6">
                    {customerOrders.map((order) => {
                      const currentStepIdx = stepOrder.indexOf(order.status);
                      return (
                        <div
                          key={order._id}
                          className="bg-white rounded-2xl border border-violet-100 overflow-hidden shadow-sm"
                        >
                          {/* Header đơn hàng */}
                          <div className="px-6 py-4 bg-violet-50/60 border-b border-violet-100 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="px-3 py-1 rounded-lg bg-[#7c3aed] text-white text-xs font-extrabold">
                                Mã đơn: {order.order_code}
                              </span>
                              <span className="text-xs text-slate-500">
                                Ngày đặt: {new Date(order.created_at).toLocaleString('vi-VN')}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                                  order.status === 'pending'
                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                    : order.status === 'confirmed'
                                    ? 'bg-violet-50 text-violet-700 border-violet-200'
                                    : order.status === 'shipping'
                                    ? 'bg-violet-50 text-violet-700 border-violet-200'
                                    : order.status === 'delivered'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}
                              >
                                {order.status === 'pending'
                                  ? '⏳ Đang chờ duyệt đơn'
                                  : order.status === 'confirmed'
                                  ? '📦 Đã duyệt & Đang đóng gói'
                                  : order.status === 'shipping'
                                  ? '🚚 Đang vận chuyển đến bạn'
                                  : order.status === 'delivered'
                                  ? getOrderReturnDaysLeft(order) > 0 &&
                                    order.return_request?.status !== 'refunded'
                                    ? '📦 Đã giao hàng thành công'
                                    : '✅ Hoàn thành'
                                  : '❌ Đơn hàng đã hủy'}
                              </span>

                              {(order.status === 'pending' || order.status === 'confirmed') && (
                                <button
                                  type="button"
                                  onClick={() => openCancelOrderModal(order)}
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 text-xs font-bold transition shadow-xs"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Hủy đơn hàng</span>
                                </button>
                              )}

                              {canRequestReturnOrder(order) && (
                                <button
                                  type="button"
                                  onClick={() => openReturnOrderModal(order)}
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-300 hover:bg-amber-100 text-xs font-bold transition shadow-xs"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Yêu cầu hoàn hàng</span>
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="p-6 space-y-6">
                            {/* Trạng thái Yêu cầu Hoàn hàng / Đổi trả của Khách hàng */}
                            {order.return_request && (
                              <div
                                className={`p-4 rounded-2xl border space-y-2.5 text-xs ${
                                  order.return_request.status === 'refunded'
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                    : order.return_request.status === 'approved'
                                    ? 'bg-violet-50 border-violet-200 text-violet-950'
                                    : order.return_request.status === 'rejected'
                                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                                    : 'bg-amber-50 border-amber-200 text-amber-950'
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="inline-flex items-center gap-1.5 font-extrabold text-sm">
                                    <RotateCcw className="w-4 h-4 shrink-0" />
                                    <span>
                                      {order.return_request.status === 'requested'
                                        ? 'Đã gửi yêu cầu hoàn hàng — Đang chờ Shop duyệt'
                                        : order.return_request.status === 'approved'
                                        ? 'Shop đã duyệt hoàn hàng — Shipper sẽ thu hồi miễn phí'
                                        : order.return_request.status === 'refunded'
                                        ? order.return_request.refund_method === 'bank_refund'
                                          ? 'Đã hoàn tiền 100% thành công'
                                          : 'Đã hoàn tất đổi mới sản phẩm 1–1'
                                        : 'Yêu cầu hoàn hàng chưa được duyệt'}
                                    </span>
                                  </span>
                                  <span className="px-2.5 py-0.5 rounded-full bg-white/80 border border-current/20 text-[11px] font-bold">
                                    {order.return_request.refund_method === 'bank_refund'
                                      ? 'Trả hàng & Hoàn tiền 100%'
                                      : 'Đổi mới 1 đổi 1'}
                                  </span>
                                </div>
                                <p>
                                  <strong>Lý do:</strong> {order.return_request.reason}
                                </p>
                                {order.return_request.selected_items &&
                                  order.return_request.selected_items.length > 0 && (
                                    <p>
                                      <strong>Sản phẩm yêu cầu hoàn:</strong>{' '}
                                      {order.return_request.selected_items
                                        .map((it) => `${it.product_name} (x${it.quantity})`)
                                        .join(', ')}
                                    </p>
                                  )}
                                <div className="flex flex-wrap gap-1.5">
                                  {order.return_request.has_full_accessories !== false && (
                                    <span className="px-2 py-0.5 rounded-full bg-white/80 border border-current/20 text-[11px] font-semibold">
                                      ✓ Đầy đủ phụ kiện / quà tặng
                                    </span>
                                  )}
                                  {order.return_request.has_original_box && (
                                    <span className="px-2 py-0.5 rounded-full bg-white/80 border border-current/20 text-[11px] font-semibold">
                                      ✓ Còn đầy đủ hộp & bao bì
                                    </span>
                                  )}
                                  {order.return_request.evidence_video_url && (
                                    <a
                                      href={order.return_request.evidence_video_url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="px-2 py-0.5 rounded-full bg-white/90 border border-current/25 text-[11px] font-bold underline"
                                    >
                                      ▶ Xem video bằng chứng
                                    </a>
                                  )}
                                </div>
                                {order.return_request.description && (
                                  <p>
                                    <strong>Mô tả tình trạng lỗi:</strong>{' '}
                                    {order.return_request.description}
                                  </p>
                                )}
                                {order.return_request.admin_note && (
                                  <p className="p-2.5 rounded-xl bg-white/75 border border-black/5">
                                    <strong>Phản hồi từ ShopMini:</strong>{' '}
                                    {order.return_request.admin_note}
                                  </p>
                                )}
                                {order.return_request.evidence_image && (
                                  <div className="flex items-center gap-3 pt-1">
                                    <img
                                      src={order.return_request.evidence_image}
                                      alt="Ảnh minh chứng sản phẩm lỗi"
                                      className="w-16 h-16 rounded-xl object-cover border border-black/10 shadow-xs"
                                    />
                                    <span className="text-[11px] opacity-80">
                                      Ảnh minh chứng tình trạng sản phẩm đã đính kèm
                                    </span>
                                  </div>
                                )}
                                {order.return_request.status === 'rejected' &&
                                  canRequestReturnOrder(order) && (
                                    <div className="pt-1">
                                      <button
                                        type="button"
                                        onClick={() => openReturnOrderModal(order)}
                                        className="px-3 py-1.5 rounded-xl bg-white text-rose-700 border border-rose-300 hover:bg-rose-100 text-xs font-bold transition"
                                      >
                                        Gửi lại yêu cầu hoàn hàng
                                      </button>
                                    </div>
                                  )}
                              </div>
                            )}

                            {/* Thông báo sau giao hàng theo luồng TikTok Shop: mở ngay Đánh giá + đếm ngược 7 ngày Hoàn hàng */}
                            {order.status === 'delivered' && !order.return_request && (() => {
                              const returnDaysLeft = getOrderReturnDaysLeft(order);
                              return returnDaysLeft > 0 ? (
                                <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                                  <div className="flex items-start gap-2.5 text-xs">
                                    <PackageCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                    <div>
                                      <p className="font-extrabold text-emerald-900 text-sm">
                                        Đơn hàng đã giao thành công!
                                      </p>
                                      <p className="text-emerald-800 mt-0.5">
                                        Bạn có thể <strong>đánh giá sản phẩm ngay bên dưới</strong>{' '}
                                        hoặc gửi yêu cầu hoàn hàng trong vòng{' '}
                                        <strong>{returnDaysLeft} ngày</strong> nếu phát sinh lỗi.
                                        Hết 7 ngày không có khiếu nại, đơn sẽ tự động chốt{' '}
                                        <strong>Hoàn thành</strong>.
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => openReturnOrderModal(order)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 text-amber-700 border border-amber-300 text-xs font-extrabold transition shadow-xs shrink-0"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>Yêu cầu hoàn hàng ({returnDaysLeft} ngày)</span>
                                  </button>
                                </div>
                              ) : (
                                <div className="px-4 py-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-800">
                                  <span className="inline-flex items-center gap-1.5 font-bold">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>
                                      Đơn hàng đã tự động hoàn thành sau thời hạn 7 ngày kể từ khi
                                      nhận hàng.
                                    </span>
                                  </span>
                                  <span className="text-emerald-700 font-semibold">
                                    Cảm ơn bạn đã mua sắm tại ShopMini!
                                  </span>
                                </div>
                              );
                            })()}

                            {/* THANH TIẾN TRÌNH VẬN CHUYỂN 4 BƯỚC */}
                            {order.status !== 'cancelled' ? (
                              <div className="p-4 rounded-2xl bg-violet-50/40 border border-violet-100">
                                <p className="text-xs font-bold uppercase tracking-wider text-violet-800 mb-4 flex items-center gap-1.5">
                                  <Truck className="w-4 h-4 text-violet-600" />
                                  <span>Quá trình Vận chuyển Đơn hàng</span>
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                  {stepLabels.map((step, idx) => {
                                    const isDone = currentStepIdx >= idx;
                                    const isCurrent = currentStepIdx === idx;
                                    return (
                                      <div
                                        key={step.key}
                                        className={`p-3 rounded-xl border transition ${
                                          isCurrent
                                            ? 'bg-[#7c3aed] text-white border-[#7c3aed] shadow-sm'
                                            : isDone
                                            ? 'bg-white text-violet-800 border-violet-200'
                                            : 'bg-slate-50/80 text-slate-400 border-slate-200/60'
                                        }`}
                                      >
                                        <div className="flex items-center justify-between mb-1">
                                          <span className="text-xs font-extrabold">
                                            {step.title}
                                          </span>
                                          {isDone && (
                                            <CheckCircle2
                                              className={`w-4 h-4 ${
                                                isCurrent ? 'text-white' : 'text-violet-500'
                                              }`}
                                            />
                                          )}
                                        </div>
                                        <p
                                          className={`text-[11px] ${
                                            isCurrent
                                              ? 'text-violet-100'
                                              : isDone
                                              ? 'text-slate-500'
                                              : 'text-slate-400'
                                          }`}
                                        >
                                          {step.desc}
                                        </p>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : (
                              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs space-y-1">
                                <p className="font-bold">Đơn hàng này đã bị hủy.</p>
                                {order.cancel_reason && (
                                  <p className="text-rose-600">
                                    <strong>Lý do hủy:</strong> {order.cancel_reason}
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Thông tin người nhận & Lộ trình chi tiết */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                              {/* Danh sách sản phẩm trong đơn */}
                              <div className="lg:col-span-7 space-y-3">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                  Sản phẩm đã đặt ({order.total_quantity} sản phẩm)
                                </p>
                                <div className="space-y-2.5">
                                  {order.items.map((item, i) => {
                                    const existingReview = allReviews.find(
                                      (r) =>
                                        r.order_id === order._id && r.product_id === item.product_id
                                    );
                                    const reviewWindow = getOrderReviewWindow(order);

                                    return (
                                      <div
                                        key={`${order._id}_${i}`}
                                        className="p-3 rounded-xl border border-violet-100 bg-white space-y-2.5"
                                      >
                                        <div className="flex items-center justify-between gap-3">
                                          <div className="flex items-center gap-3 min-w-0">
                                            <img
                                              src={item.thumbnail}
                                              alt={item.product_name}
                                              className="w-12 h-12 rounded-lg object-cover shrink-0 border border-violet-100"
                                            />
                                            <div className="min-w-0">
                                              <p className="text-xs font-bold text-slate-800 truncate">
                                                {item.product_name}
                                              </p>
                                              <p className="text-[11px] text-slate-500">
                                                Đơn giá: {formatVND(item.price)} x{' '}
                                                <strong className="text-violet-700">
                                                  SL: {item.quantity}
                                                </strong>
                                              </p>
                                            </div>
                                          </div>
                                          <span className="text-xs font-extrabold text-violet-600 shrink-0">
                                            {formatVND(item.price * item.quantity)}
                                          </span>
                                        </div>

                                        {/* Khu vực Đánh giá sản phẩm (Mở tự động ngay khi giao hàng thành công, trong 30 ngày) */}
                                        {order.status === 'delivered' && (
                                          <div className="pt-2 border-t border-violet-50 flex flex-wrap items-center justify-between gap-2">
                                            {existingReview ? (
                                              <div className="w-full p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/70 text-xs space-y-1">
                                                <div className="flex items-center justify-between">
                                                  <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                                                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                                    Bạn đã đánh giá {existingReview.rating}/5 sao
                                                  </span>
                                                  <span className="text-[10px] text-slate-400">
                                                    {new Date(
                                                      existingReview.created_at
                                                    ).toLocaleDateString('vi-VN')}
                                                  </span>
                                                </div>
                                                <p className="text-slate-700 italic">
                                                  &ldquo;{existingReview.comment}&rdquo;
                                                </p>
                                              </div>
                                            ) : reviewWindow.canReview ? (
                                              <>
                                                <span className="text-[11px] text-teal-700 font-medium">
                                                  ⏰ Còn{' '}
                                                  <strong>{reviewWindow.daysLeft} ngày</strong> để
                                                  đánh giá (trong vòng 1 tháng sau khi nhận hàng)
                                                </span>
                                                <button
                                                  onClick={() => {
                                                    setReviewTarget({
                                                      order,
                                                      productId: item.product_id,
                                                      productName: item.product_name,
                                                      productThumbnail: item.thumbnail,
                                                    });
                                                    setReviewRating(5);
                                                    setReviewComment('');
                                                    setReviewError('');
                                                  }}
                                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-500 transition shadow-sm"
                                                >
                                                  <Star className="w-3.5 h-3.5 fill-slate-950" />
                                                  <span>Đánh giá sản phẩm</span>
                                                </button>
                                              </>
                                            ) : (
                                              <span className="text-[11px] text-slate-400 font-medium">
                                                Đã hết hạn đánh giá (quá 30 ngày kể từ lúc nhận hàng)
                                              </span>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>

                                <div className="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
                                  {(order.subtotal !== undefined ||
                                    (order.shipping_fee ?? 0) > 0 ||
                                    (order.discount_amount ?? 0) > 0) && (
                                    <>
                                      <div className="flex items-center justify-between text-slate-600">
                                        <span>Tạm tính tiền hàng:</span>
                                        <span className="font-semibold">
                                          {formatVND(order.subtotal ?? order.total_amount)}
                                        </span>
                                      </div>
                                      <div className="flex items-center justify-between text-slate-600">
                                        <span>Phí vận chuyển:</span>
                                        <span
                                          className={`font-semibold ${
                                            (order.shipping_fee ?? 0) === 0
                                              ? 'text-emerald-600'
                                              : 'text-slate-700'
                                          }`}
                                        >
                                          {(order.shipping_fee ?? 0) === 0
                                            ? 'Miễn phí'
                                            : formatVND(order.shipping_fee || 0)}
                                        </span>
                                      </div>
                                      {(order.discount_amount ?? 0) > 0 && (
                                        <div className="flex items-center justify-between text-rose-600">
                                          <span>
                                            Giảm giá Voucher{' '}
                                            {order.voucher_code ? `(${order.voucher_code})` : ''}:
                                          </span>
                                          <span className="font-bold">
                                            -{formatVND(order.discount_amount || 0)}
                                          </span>
                                        </div>
                                      )}
                                    </>
                                  )}
                                  <div className="flex items-center justify-between pt-1.5 text-sm">
                                    <span className="font-bold text-slate-800">
                                      Tổng thanh toán:
                                    </span>
                                    <span className="text-lg font-extrabold text-[#dc2626]">
                                      {formatVND(order.total_amount)}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Địa chỉ nhận hàng, Vận đơn & Lịch sử trạng thái */}
                              <div className="lg:col-span-5 space-y-4">
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                                  <p className="font-bold text-slate-800 uppercase tracking-wider mb-1">
                                    Thông tin Giao hàng & Thanh toán
                                  </p>
                                  <p className="text-slate-700">
                                    <strong>Người nhận:</strong> {order.customer_name}
                                  </p>
                                  <p className="text-slate-700 flex items-center gap-1.5">
                                    <Phone className="w-3.5 h-3.5 text-[#7c3aed]" />
                                    <strong>Số điện thoại:</strong> {order.customer_phone}
                                  </p>
                                  <p className="text-slate-700 flex items-start gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-[#7c3aed] shrink-0 mt-0.5" />
                                    <span>
                                      <strong>Địa chỉ:</strong> {order.customer_address}
                                    </span>
                                  </p>
                                  <div className="pt-2 mt-2 border-t border-slate-200/80 space-y-1">
                                    <p className="text-slate-700 flex items-center gap-1.5">
                                      <Truck className="w-3.5 h-3.5 text-[#7c3aed] shrink-0" />
                                      <span>
                                        <strong>Đơn vị giao:</strong>{' '}
                                        {order.shipping_carrier || 'ShopMini Express 2H'}
                                      </span>
                                    </p>
                                    {order.tracking_code && (
                                      <p className="text-slate-700">
                                        <strong>Mã vận đơn:</strong>{' '}
                                        <span className="font-mono font-bold text-[#7c3aed] bg-violet-50 px-2 py-0.5 rounded border border-violet-200">
                                          {order.tracking_code}
                                        </span>
                                      </p>
                                    )}
                                    {order.estimated_delivery && order.status !== 'delivered' && order.status !== 'cancelled' && (
                                      <p className="text-emerald-700 font-semibold">
                                        ⏱ {order.estimated_delivery}
                                      </p>
                                    )}
                                    <p className="text-slate-700">
                                      <strong>Thanh toán:</strong>{' '}
                                      {formatPaymentLabel(order.payment_method)}
                                    </p>
                                    {order.order_note && (
                                      <p className="text-slate-600 italic">
                                        <strong>Ghi chú:</strong> {order.order_note}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="p-4 rounded-xl bg-violet-50/40 border border-violet-100 space-y-2.5">
                                  <p className="text-xs font-bold text-violet-900 uppercase tracking-wider">
                                    Nhật ký vận chuyển chi tiết
                                  </p>
                                  <div className="space-y-2.5 border-l-2 border-violet-300 ml-2 pl-3">
                                    {[...(order.timeline || [])].reverse().map((ev, idx) => (
                                      <div key={idx} className="text-xs">
                                        <p className="font-bold text-slate-800">{ev.label}</p>
                                        <p className="text-slate-500 text-[11px]">{ev.note}</p>
                                        <span className="text-[10px] text-violet-600 font-medium">
                                          {new Date(ev.updated_at).toLocaleString('vi-VN')}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* ================================================================= */}
          {/* 3C. KHÁCH HÀNG: TRANG ĐẶT HÀNG & THANH TOÁN 2 CỘT CHUẨN SHOPMART */}
          {/* ================================================================= */}
          {activeSection === 'checkout_view' && (
            <div className="space-y-6">
              {/* Breadcrumb & Thanh tiến trình 3 bước đặt hàng */}
              <div className="bg-white rounded-2xl border border-slate-200/85 shadow-xs px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                    <button
                      type="button"
                      onClick={() => navigateSection('overview')}
                      className="hover:text-[#7c3aed]"
                    >
                      Trang chủ
                    </button>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span className="text-[#7c3aed] font-bold">Đặt hàng & Thanh toán</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#1e1b4b]">
                    Thanh toán đơn hàng ({totalCartItems} sản phẩm)
                  </h2>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>1. Giỏ hàng</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  <span className="inline-flex items-center gap-1.5 text-white bg-[#7c3aed] px-3 py-1.5 rounded-full shadow-xs">
                    <span>2. Đặt hàng & Thanh toán</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline" />
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-400 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
                    <span>3. Hoàn tất</span>
                  </span>
                </div>
              </div>

              {cart.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/85 p-12 text-center space-y-4 shadow-xs">
                  <ShoppingCart className="w-14 h-14 text-violet-200 mx-auto" />
                  <h3 className="text-lg font-extrabold text-slate-800">
                    Giỏ hàng của bạn đang trống
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                    Hãy chọn sản phẩm công nghệ bạn yêu thích rồi quay lại bước thanh toán nhé.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateSection('products_view')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs sm:text-sm font-bold shadow-sm transition"
                  >
                    <span>Tiếp tục mua sắm</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form
                  id="page-checkout-form"
                  onSubmit={handlePlaceOrder}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  {/* CỘT TRÁI (7/12): Thông tin nhận hàng + Vận chuyển + Thanh toán */}
                  <div className="lg:col-span-7 space-y-5">
                    {/* Thẻ 1: Địa chỉ nhận hàng */}
                    <div className="bg-white rounded-2xl border border-slate-200/85 shadow-xs p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#1e1b4b] flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-violet-100 text-[#7c3aed] inline-flex items-center justify-center">
                            <MapPin className="w-4 h-4" />
                          </span>
                          <span>Thông tin nhận hàng</span>
                        </h3>
                        {addressAutoFilled && customerAddress.trim() && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Tự động điền từ lần mua trước</span>
                          </span>
                        )}
                      </div>

                      {savedAddresses.length > 0 && (
                        <div className="p-3 rounded-xl bg-violet-50/70 border border-violet-200/80 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#4c1d95]">
                              Sổ địa chỉ đã lưu ({savedAddresses.length})
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                addressTouchedRef.current = true;
                                setAddressAutoFilled(false);
                                setCustomerAddress('');
                                setCheckoutError('');
                              }}
                              className="text-xs font-bold text-[#7c3aed] hover:underline"
                            >
                              + Nhập địa chỉ mới
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-1.5">
                            {savedAddresses.map((addr, idx) => {
                              const isSelected =
                                customerAddress.trim().toLowerCase() ===
                                  addr.address.trim().toLowerCase() &&
                                customerPhone.trim() === addr.phone.trim();
                              const selectAddress = () => {
                                addressTouchedRef.current = true;
                                setCustomerName(addr.recipient_name);
                                setCustomerPhone(addr.phone);
                                setCustomerAddress(addr.address);
                                setAddressAutoFilled(true);
                                setCheckoutError('');
                              };
                              return (
                                <div
                                  key={`chk-addr-${idx}`}
                                  role="button"
                                  tabIndex={0}
                                  onClick={selectAddress}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      selectAddress();
                                    }
                                  }}
                                  className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition cursor-pointer ${
                                    isSelected
                                      ? 'bg-white border-[#7c3aed] ring-1 ring-violet-300 shadow-2xs'
                                      : 'bg-white/75 border-violet-100 hover:border-violet-300 hover:bg-white'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold text-slate-900">
                                      {addr.recipient_name} • {addr.phone}
                                    </span>
                                    <div className="flex items-center gap-2 shrink-0">
                                      {isSelected && (
                                        <span className="text-[11px] font-bold text-[#7c3aed]">
                                          ✓ Đang chọn
                                        </span>
                                      )}
                                      <button
                                        type="button"
                                        title="Xóa địa chỉ này"
                                        onClick={(e) => void handleDeleteSavedAddress(addr, e)}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-transparent text-[11px] font-semibold text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        <span>Xóa</span>
                                      </button>
                                    </div>
                                  </div>
                                  <p className="text-slate-500 mt-0.5 line-clamp-1">{addr.address}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {checkoutError && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                          {checkoutError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Họ và tên người nhận <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={customerName}
                            onChange={(e) => {
                              addressTouchedRef.current = true;
                              setCustomerName(e.target.value);
                            }}
                            placeholder="VD: Nguyễn Văn A"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Số điện thoại liên hệ <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="tel"
                            required
                            value={customerPhone}
                            onChange={(e) => {
                              addressTouchedRef.current = true;
                              setCustomerPhone(e.target.value);
                              if (checkoutError) setCheckoutError('');
                            }}
                            placeholder="VD: 0912345678"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Địa chỉ giao hàng chi tiết <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={customerAddress}
                          onChange={(e) => {
                            addressTouchedRef.current = true;
                            setAddressAutoFilled(false);
                            setCustomerAddress(e.target.value);
                            if (checkoutError) setCheckoutError('');
                          }}
                          placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Ghi chú cho người giao hàng (tùy chọn)
                        </label>
                        <input
                          type="text"
                          value={orderNote}
                          onChange={(e) => setOrderNote(e.target.value)}
                          placeholder="VD: Giao giờ hành chính, gọi trước khi giao..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-[#7c3aed]"
                        />
                      </div>
                    </div>

                    {/* Thẻ 2: Phương thức vận chuyển */}
                    <div className="bg-white rounded-2xl border border-slate-200/85 shadow-xs p-5 sm:p-6 space-y-3.5">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#1e1b4b] flex items-center gap-2 pb-3 border-b border-slate-100">
                        <span className="w-7 h-7 rounded-lg bg-violet-100 text-[#7c3aed] inline-flex items-center justify-center">
                          <Truck className="w-4 h-4" />
                        </span>
                        <span>Phương thức vận chuyển</span>
                      </h3>
                      <div className="space-y-2.5">
                        {(
                          [
                            {
                              id: 'express_2h',
                              label: 'Giao nhanh nội thành 2H (ShopMini Express)',
                              sub: 'Nhận hàng siêu tốc trong 2 giờ nội thành Hà Nội & TP. HCM',
                              fee: totalCartAmount >= FREE_SHIP_THRESHOLD ? 'Miễn phí' : '30.000₫',
                            },
                            {
                              id: 'standard',
                              label: 'Giao tiêu chuẩn toàn quốc (GHN / Viettel Post)',
                              sub: 'Miền Bắc 1–2 ngày • Miền Nam 2–3 ngày • Miền Trung 3–4 ngày',
                              fee: totalCartAmount >= FREE_SHIP_THRESHOLD ? 'Miễn phí' : '20.000₫',
                            },
                            {
                              id: 'store_pickup',
                              label: 'Nhận trực tiếp tại Showroom ShopMini',
                              sub: 'Giữ hàng sẵn trong 30 phút tại Showroom Hà Nội / TP. HCM',
                              fee: 'Miễn phí',
                            },
                          ] as const
                        ).map((sm) => {
                          const active = shippingMethod === sm.id;
                          return (
                            <button
                              key={`chk-sm-${sm.id}`}
                              type="button"
                              onClick={() => setShippingMethod(sm.id)}
                              className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition ${
                                active
                                  ? 'bg-violet-50/90 border-[#7c3aed] ring-1 ring-violet-300'
                                  : 'bg-white border-slate-200 hover:border-violet-200'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                    active ? 'border-[#7c3aed]' : 'border-slate-300'
                                  }`}
                                >
                                  {active && <span className="w-2 h-2 rounded-full bg-[#7c3aed]" />}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                                    {sm.label}
                                  </p>
                                  <p className="text-[11px] text-slate-500 mt-0.5">{sm.sub}</p>
                                </div>
                              </div>
                              <span
                                className={`text-xs font-extrabold shrink-0 ${
                                  sm.fee === 'Miễn phí' ? 'text-emerald-600' : 'text-slate-700'
                                }`}
                              >
                                {sm.fee}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Thẻ 3: Phương thức thanh toán */}
                    <div className="bg-white rounded-2xl border border-slate-200/85 shadow-xs p-5 sm:p-6 space-y-3.5">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#1e1b4b] flex items-center gap-2 pb-3 border-b border-slate-100">
                        <span className="w-7 h-7 rounded-lg bg-violet-100 text-[#7c3aed] inline-flex items-center justify-center">
                          <CreditCard className="w-4 h-4" />
                        </span>
                        <span>Phương thức thanh toán</span>
                      </h3>
                      <div className="space-y-2.5">
                        {(
                          [
                            {
                              id: 'cod',
                              label: 'Thanh toán khi nhận hàng (COD)',
                              sub: 'Kiểm tra nguyên vẹn sản phẩm rồi mới thanh toán tiền mặt',
                              icon: Banknote,
                            },
                            {
                              id: 'bank_qr',
                              label: 'Chuyển khoản QR Ngân hàng (VietQR)',
                              sub: 'Quét mã chuyển khoản nhanh 24/7 — Miễn phí giao dịch',
                              icon: QrCode,
                            },
                            {
                              id: 'ewallet',
                              label: 'Ví điện tử MoMo / VNPay',
                              sub: 'Thanh toán tiện lợi không chạm trên điện thoại',
                              icon: Wallet,
                            },
                          ] as const
                        ).map((pm) => {
                          const Icon = pm.icon;
                          const active = paymentMethod === pm.id;
                          return (
                            <button
                              key={`chk-pm-${pm.id}`}
                              type="button"
                              onClick={() => setPaymentMethod(pm.id)}
                              className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition ${
                                active
                                  ? 'bg-violet-50/90 border-[#7c3aed] ring-1 ring-violet-300'
                                  : 'bg-white border-slate-200 hover:border-violet-200'
                              }`}
                            >
                              <span
                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                  active ? 'bg-[#7c3aed] text-white' : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs sm:text-sm font-bold text-slate-900">
                                  {pm.label}
                                </p>
                                <p className="text-[11px] text-slate-500 mt-0.5">{pm.sub}</p>
                              </div>
                              <span
                                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  active ? 'border-[#7c3aed]' : 'border-slate-300'
                                }`}
                              >
                                {active && <span className="w-2 h-2 rounded-full bg-[#7c3aed]" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {paymentMethod === 'bank_qr' && (
                        <div className="p-3.5 rounded-xl bg-violet-50/80 border border-violet-200 text-xs text-slate-700 space-y-1">
                          <p className="font-extrabold text-[#4c1d95]">Thông tin chuyển khoản nhanh:</p>
                          <p>
                            Ngân hàng: <strong>MB Bank (Quân Đội)</strong> — STK:{' '}
                            <strong className="font-mono text-[#7c3aed]">0988 686 888</strong>
                          </p>
                          <p>
                            Chủ tài khoản: <strong>SHOPMINI OFFICIAL</strong>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CỘT PHẢI (5/12): Tóm tắt đơn hàng + Mã giảm giá + Tổng thanh toán */}
                  <div className="lg:col-span-5 lg:sticky lg:top-[132px] space-y-4">
                    <div className="bg-white rounded-2xl border border-slate-200/85 shadow-sm overflow-hidden">
                      <div className="px-5 py-4 bg-violet-50/70 border-b border-violet-100 flex items-center justify-between">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#1e1b4b] flex items-center gap-2">
                          <ShoppingBag className="w-4 h-4 text-[#7c3aed]" />
                          <span>Tóm tắt đơn hàng ({totalCartItems} SP)</span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => navigateSection('products_view')}
                          className="text-xs font-bold text-[#7c3aed] hover:underline"
                        >
                          + Mua thêm
                        </button>
                      </div>

                      <div className="p-5 space-y-4">
                        {/* Thanh tiến trình miễn phí ship */}
                        <div
                          className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                            totalCartAmount >= FREE_SHIP_THRESHOLD
                              ? 'bg-emerald-50/75 border-emerald-200 text-emerald-800'
                              : 'bg-violet-50/75 border-violet-200 text-violet-900'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold">
                            <Truck className="w-4 h-4 shrink-0" />
                            {totalCartAmount >= FREE_SHIP_THRESHOLD ? (
                              <span>Đơn hàng được MIỄN PHÍ GIAO HÀNG 🎉</span>
                            ) : (
                              <span>
                                Mua thêm {formatVND(FREE_SHIP_THRESHOLD - totalCartAmount)} để được
                                miễn phí ship
                              </span>
                            )}
                          </div>
                          <div className="h-1.5 rounded-full bg-white overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                totalCartAmount >= FREE_SHIP_THRESHOLD
                                  ? 'bg-emerald-500'
                                  : 'bg-[#7c3aed]'
                              }`}
                              style={{
                                width: `${Math.min(100, Math.round((totalCartAmount / FREE_SHIP_THRESHOLD) * 100))}%`,
                              }}
                            />
                          </div>
                        </div>

                        {/* Danh sách sản phẩm trong đơn */}
                        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                          {cart.map(({ product, quantity }) => (
                            <div
                              key={`chk-item-${product._id}`}
                              className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50/90 border border-slate-200/70"
                            >
                              <img
                                src={product.thumbnail}
                                alt={product.name}
                                className="w-14 h-14 rounded-lg object-cover shrink-0 border border-slate-200"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-xs font-bold text-slate-900 line-clamp-2">
                                    {product.name}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => removeFromCart(product._id)}
                                    className="text-slate-400 hover:text-rose-500 p-0.5 shrink-0"
                                    title="Xóa sản phẩm"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <div className="flex items-center justify-between gap-2 mt-2">
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => updateCartQty(product._id, -1)}
                                      className="w-6 h-6 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-violet-300"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="w-7 text-center text-xs font-extrabold text-slate-800">
                                      {quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => updateCartQty(product._id, 1)}
                                      className="w-6 h-6 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-violet-300"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>
                                  <span className="text-xs font-extrabold text-[#dc2626]">
                                    {formatVND(product.price * quantity)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Mã giảm giá */}
                        <div className="pt-3 border-t border-slate-100 space-y-2">
                          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                            <Ticket className="w-3.5 h-3.5 text-[#7c3aed]" />
                            <span>Mã giảm giá (Voucher)</span>
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={voucherInput}
                              onChange={(e) => {
                                setVoucherInput(e.target.value.toUpperCase());
                                if (voucherError) setVoucherError('');
                              }}
                              placeholder="Nhập mã (DIENMAY50K, VIP5...)"
                              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold uppercase focus:outline-none focus:border-[#7c3aed]"
                            />
                            <button
                              type="button"
                              onClick={() => applyVoucherCode()}
                              className="px-4 py-2 rounded-xl bg-[#1e1b4b] hover:bg-slate-800 text-white text-xs font-bold transition shrink-0"
                            >
                              Áp dụng
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {AVAILABLE_VOUCHERS.map((v) => (
                              <button
                                key={`chk-v-${v.code}`}
                                type="button"
                                onClick={() => applyVoucherCode(v.code)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                                  appliedVoucher?.code === v.code
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                    : 'bg-violet-50 text-[#6d28d9] border-violet-200 hover:bg-violet-100'
                                }`}
                                title={v.label}
                              >
                                {v.code}
                              </button>
                            ))}
                            {appliedVoucher && (
                              <button
                                type="button"
                                onClick={() => {
                                  setAppliedVoucher(null);
                                  setVoucherInput('');
                                  setVoucherError('');
                                }}
                                className="px-2 py-1 rounded-lg text-[11px] font-semibold text-rose-500 hover:bg-rose-50"
                              >
                                Gỡ mã
                              </button>
                            )}
                          </div>
                          {voucherError && (
                            <p className="text-[11px] font-semibold text-rose-600">{voucherError}</p>
                          )}
                          {appliedVoucher && (
                            <p className="text-[11px] font-semibold text-emerald-700">
                              ✓ Đã áp dụng {appliedVoucher.code}: giảm {formatVND(voucherDiscount)}
                            </p>
                          )}
                        </div>

                        {/* Tổng kết thanh toán */}
                        <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                          <div className="flex items-center justify-between text-slate-600">
                            <span>Tạm tính ({totalCartItems} sản phẩm):</span>
                            <span className="font-bold text-slate-800">
                              {formatVND(totalCartAmount)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600">
                            <span>Phí vận chuyển:</span>
                            <span
                              className={`font-bold ${
                                shippingFee === 0 ? 'text-emerald-600' : 'text-slate-800'
                              }`}
                            >
                              {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
                            </span>
                          </div>
                          {voucherDiscount > 0 && (
                            <div className="flex items-center justify-between text-rose-600">
                              <span>Giảm giá ({appliedVoucher?.code}):</span>
                              <span className="font-bold">-{formatVND(voucherDiscount)}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                            <span className="text-sm font-extrabold text-[#1e1b4b]">
                              Tổng thanh toán:
                            </span>
                            <span className="text-xl font-black text-[#dc2626]">
                              {formatVND(finalPayableAmount)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] hover:from-[#6d28d9] hover:to-[#5b21b6] text-white font-extrabold text-sm shadow-lg shadow-violet-600/25 transition flex items-center justify-center gap-2"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Đặt hàng ngay ({formatVND(finalPayableAmount)})</span>
                        </button>

                        <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500 pt-1">
                          <span className="inline-flex items-center gap-1">
                            <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" /> Chính hãng 100%
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <RotateCcw className="w-3.5 h-3.5 text-[#7c3aed]" /> Hoàn hàng 7 ngày
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* 4. QUẢN TRỊ VIÊN: THỐNG KÊ HỆ THỐNG                               */}
          {/* ================================================================= */}
          {activeSection === 'admin_stats' && !stats && (
            <div className="bg-white rounded-2xl border border-violet-100 p-12 text-center space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto animate-pulse">
                <BarChart3 className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-slate-800">Đang tải dữ liệu thống kê quản trị...</p>
              <button
                type="button"
                onClick={() => loadBaseData()}
                className="px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-xs font-bold hover:bg-[#6d28d9] transition"
              >
                Tải lại dữ liệu
              </button>
            </div>
          )}

          {activeSection === 'admin_stats' && stats && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-600 block mb-1">
                    BÁO CÁO & THỐNG KÊ QUẢN TRỊ
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    Tổng quan Hệ thống Danh mục, Sản phẩm & Đơn hàng
                  </h2>
                </div>
                <button
                  onClick={() => navigateSection('admin_orders')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7c3aed] text-white text-xs font-bold hover:bg-[#6d28d9] transition shadow-sm"
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>
                    Quản lý Đơn đặt hàng ({ordersData?.counts.total || 0} đơn —{' '}
                    {ordersData?.counts.pending || 0} chờ duyệt)
                  </span>
                </button>
              </div>

              {/* Khối Tổng quan Doanh thu nổi bật (tính trực tiếp từ MongoDB Aggregation) */}
              {(() => {
                const statusRows = stats.aggregation_analytics?.orders_by_status || [];
                const deliveredRow = statusRows.find((r) => r._id === 'delivered');
                const cancelledRow = statusRows.find((r) => r._id === 'cancelled');
                const deliveredRev =
                  stats.summary.delivered_revenue ?? (deliveredRow?.total_revenue || 0);
                const pendingRev =
                  stats.summary.pending_revenue ??
                  statusRows
                    .filter(
                      (r) => r._id === 'pending' || r._id === 'confirmed' || r._id === 'shipping'
                    )
                    .reduce((s, r) => s + (r.total_revenue || 0), 0);
                const totalRev = stats.summary.total_revenue ?? deliveredRev + pendingRev;
                const deliveredCount =
                  stats.summary.delivered_orders ?? (deliveredRow?.count || 0);
                const cancelledCount =
                  stats.summary.cancelled_orders ?? (cancelledRow?.count || 0);
                const activeOrderCount = Math.max(
                  0,
                  (stats.summary.total_orders || 0) - cancelledCount
                );

                return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="bg-gradient-to-br from-[#6d28d9] via-[#7c3aed] to-[#9333ea] text-white rounded-2xl p-5 shadow-md shadow-violet-200/70">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-violet-100">
                          Tổng doanh thu
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
                          <TrendingUp className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <p className="text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums mb-1.5">
                        {formatVND(totalRev)}
                      </p>
                      <p className="text-xs text-violet-100">
                        Từ {activeOrderCount} đơn hợp lệ (không tính {cancelledCount} đơn đã hủy)
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-emerald-200/80 shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                          Doanh thu thực nhận
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 tracking-tight tabular-nums mb-1.5">
                        {formatVND(deliveredRev)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {deliveredCount} đơn đã giao hàng thành công
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                          Doanh thu đang xử lý
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                          <Truck className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 tracking-tight tabular-nums mb-1.5">
                        {formatVND(pendingRev)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Đơn chờ duyệt, đóng gói & đang vận chuyển
                      </p>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white rounded-2xl p-5 border border-violet-100/80 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500">Tổng sản phẩm</span>
                    <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                      <Package className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mb-2">
                    {stats.summary.total_products}
                  </p>
                  <p className="text-xs text-slate-400">
                    {stats.summary.total_stock} sản phẩm sẵn sàng trong kho
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-violet-100/80 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500">Danh mục Cha & Con</span>
                    <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mb-2">
                    {stats.summary.total_categories}
                  </p>
                  <p className="text-xs text-slate-400">
                    {stats.summary.root_categories} danh mục Cha & {stats.summary.sub_categories}{' '}
                    danh mục Con
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-violet-100/80 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500">Sản phẩm nổi bật</span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mb-2">
                    {stats.summary.featured_products}
                  </p>
                  <p className="text-xs text-slate-400">
                    {stats.summary.multi_category_products} SP gắn đa danh mục
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-violet-100/80 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500">Tài khoản</span>
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold text-slate-900 mb-2">
                    {stats.summary.total_users}
                  </p>
                  <p className="text-xs text-slate-400">Đang hoạt động</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-violet-100/80 shadow-sm flex flex-col justify-between">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        Phân bố sản phẩm theo danh mục
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Số lượng sản phẩm thuộc từng nhánh danh mục trong hệ thống
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-6 gap-4 items-end h-56 pt-6 px-2">
                    {chartColumns.map((col, idx) => {
                      const maxVal = Math.max(...chartColumns.map((c) => c.product_count), 1);
                      const heightPercent = Math.max(
                        18,
                        Math.round((col.product_count / maxVal) * 100)
                      );
                      const isHighest = idx === 0;
                      return (
                        <div key={col._id} className="flex flex-col items-center h-full justify-end">
                          <span className="text-xs font-bold text-slate-600 mb-2">
                            {col.product_count}
                          </span>
                          <div className="w-full max-w-[44px] h-40 bg-slate-100/80 rounded-t-xl flex items-end overflow-hidden p-0.5">
                            <div
                              className={`w-full rounded-t-lg ${
                                isHighest ? 'bg-[#7c3aed]' : 'bg-violet-200/90'
                              }`}
                              style={{ height: `${heightPercent}%` }}
                            />
                          </div>
                          <span className="text-[11px] text-slate-500 font-medium mt-2 truncate w-full text-center">
                            {col.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-violet-100/80 shadow-sm">
                  <div className="flex items-start justify-between mb-5">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Danh mục nổi bật</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Được gán nhiều sản phẩm nhất</p>
                    </div>
                    <MoreHorizontal className="w-5 h-5 text-slate-400" />
                  </div>

                  <div className="space-y-4">
                    {topCategories.map((cat, idx) => {
                      const maxVal = Math.max(...topCategories.map((c) => c.product_count), 1);
                      const widthPercent = Math.max(
                        15,
                        Math.round((cat.product_count / maxVal) * 100)
                      );
                      const color = dotColors[idx % dotColors.length];
                      return (
                        <div key={cat._id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2 font-semibold text-slate-700">
                              <span className={`w-2 h-2 rounded-full ${color.dot}`} />
                              <span>{cat.name}</span>
                            </span>
                            <span className="font-bold text-slate-800">{cat.product_count}</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${color.bar}`}
                              style={{ width: `${widthPercent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* PHÂN TÍCH NÂNG CAO TỪ MONGODB AGGREGATION PIPELINE ($unwind, $group, $lookup, $avg, $sum) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 1. Doanh thu & Số đơn theo trạng thái */}
                <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-violet-100/80 shadow-sm space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Thống kê Doanh thu theo Trạng thái Đơn hàng
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {(stats.aggregation_analytics?.orders_by_status || []).map((row) => {
                      const labelMap: Record<OrderStatus, string> = {
                        pending: '⏳ Chờ duyệt đơn',
                        confirmed: '📦 Đã duyệt & Đóng gói',
                        shipping: '🚚 Đang vận chuyển',
                        delivered: '✅ Giao hàng thành công',
                        cancelled: '❌ Đã hủy',
                      };
                      return (
                        <div
                          key={row._id}
                          className="flex items-center justify-between p-3 rounded-xl bg-violet-50/40 border border-violet-100 text-xs"
                        >
                          <div>
                            <p className="font-bold text-slate-800">
                              {labelMap[row._id] || row._id}
                            </p>
                            <p className="text-slate-500 text-[11px]">{row.count} đơn hàng</p>
                          </div>
                          <span className="text-sm font-extrabold text-violet-600">
                            {formatVND(row.total_revenue)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Top Sản phẩm Đánh giá cao nhất */}
                <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-violet-100/80 shadow-sm space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Top Sản phẩm Được Đánh giá Cao Nhất
                    </h3>
                  </div>

                  {(stats.aggregation_analytics?.top_rated_products || []).length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Chưa có dữ liệu đánh giá.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {(stats.aggregation_analytics?.top_rated_products || []).map((item, idx) => (
                        <div
                          key={item.product_id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50/40 border border-amber-100 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-6 h-6 rounded-lg bg-amber-400 text-slate-950 font-extrabold flex items-center justify-center shrink-0">
                              #{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-800 truncate">
                                {item.product_name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {item.review_count} lượt đánh giá đã xác thực
                              </p>
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-amber-700 border border-amber-200 font-extrabold shrink-0">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {item.avg_rating}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Bảng Giá trung bình & Phân bố theo từng danh mục */}
              <div className="bg-white rounded-2xl p-6 border border-violet-100/80 shadow-sm space-y-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Phân tích Giá trung bình & Số lượng sản phẩm theo từng Danh mục
                  </h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-violet-50/60 text-slate-500 text-xs uppercase border-b border-violet-100">
                        <th className="py-2.5 px-4">Danh mục</th>
                        <th className="py-2.5 px-4">Phân cấp</th>
                        <th className="py-2.5 px-4 text-center">SP gán trực tiếp</th>
                        <th className="py-2.5 px-4 text-center">Tổng SP toàn nhánh</th>
                        <th className="py-2.5 px-4 text-right">Giá bán trung bình</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-violet-50">
                      {stats.category_distribution.map((cat) => (
                        <tr key={cat._id} className="hover:bg-violet-50/30">
                          <td className="py-2.5 px-4 font-bold text-slate-800">
                            {cat.level > 0 ? `↳ ${cat.name}` : cat.name}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-slate-500">
                            {cat.level === 0 ? 'Danh mục Cha' : `Con của ${cat.parent_name}`}
                          </td>
                          <td className="py-2.5 px-4 text-center font-semibold text-slate-700">
                            {cat.direct_product_count}
                          </td>
                          <td className="py-2.5 px-4 text-center font-bold text-violet-600">
                            {cat.product_count}
                          </td>
                          <td className="py-2.5 px-4 text-right font-extrabold text-teal-600">
                            {cat.avg_price ? formatVND(Math.round(cat.avg_price)) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 4B. QUẢN TRỊ VIÊN: QUẢN LÝ ĐƠN ĐẶT HÀNG & DUYỆT ĐƠN               */}
          {/* ================================================================= */}
          {activeSection === 'admin_orders' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#7c3aed] block mb-1">
                    QUẢN TRỊ ĐƠN HÀNG & VẬN CHUYỂN
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    Danh sách Đơn đặt hàng & Điều phối Giao hàng ({ordersData?.counts.total || 0})
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Duyệt đơn mới, cấp mã vận đơn khi bàn giao vận chuyển và theo dõi toàn bộ vòng đời đơn hàng.
                  </p>
                </div>

                {/* Ô tìm kiếm đơn hàng nhanh theo Mã đơn / Tên khách / SĐT / Mã vận đơn */}
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-[#7c3aed] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={adminOrderSearch}
                    onChange={(e) => setAdminOrderSearch(e.target.value)}
                    placeholder="Tìm mã đơn, SĐT, tên khách, mã vận đơn..."
                    className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#7c3aed] shadow-xs"
                  />
                  {adminOrderSearch && (
                    <button
                      type="button"
                      onClick={() => setAdminOrderSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 6 Thẻ thống kê trạng thái đơn hàng & lọc nhanh (bao gồm cả Đơn đã hủy) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <button
                  onClick={() => setAdminOrderFilter('all')}
                  className={`p-3.5 rounded-2xl border text-left transition shadow-sm ${
                    adminOrderFilter === 'all'
                      ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-violet-300'
                  }`}
                >
                  <span className="text-xs font-semibold opacity-80 block">Tổng đơn đặt</span>
                  <span className="text-2xl font-extrabold mt-1 block">
                    {ordersData?.counts.total || 0}
                  </span>
                </button>

                <button
                  onClick={() => setAdminOrderFilter('pending')}
                  className={`p-3.5 rounded-2xl border text-left transition shadow-sm ${
                    adminOrderFilter === 'pending'
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-white text-slate-800 border-amber-200 hover:bg-amber-50/50'
                  }`}
                >
                  <span className="text-xs font-semibold opacity-80 block">Chờ duyệt đơn</span>
                  <span className="text-2xl font-extrabold mt-1 block">
                    {ordersData?.counts.pending || 0}
                  </span>
                </button>

                <button
                  onClick={() => setAdminOrderFilter('confirmed')}
                  className={`p-3.5 rounded-2xl border text-left transition shadow-sm ${
                    adminOrderFilter === 'confirmed'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <span className="text-xs font-semibold opacity-80 block">Đã duyệt & Gói</span>
                  <span className="text-2xl font-extrabold mt-1 block">
                    {ordersData?.counts.confirmed || 0}
                  </span>
                </button>

                <button
                  onClick={() => setAdminOrderFilter('shipping')}
                  className={`p-3.5 rounded-2xl border text-left transition shadow-sm ${
                    adminOrderFilter === 'shipping'
                      ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-violet-300'
                  }`}
                >
                  <span className="text-xs font-semibold opacity-80 block">Đang vận chuyển</span>
                  <span className="text-2xl font-extrabold mt-1 block">
                    {ordersData?.counts.shipping || 0}
                  </span>
                </button>

                <button
                  onClick={() => setAdminOrderFilter('delivered')}
                  className={`p-3.5 rounded-2xl border text-left transition shadow-sm ${
                    adminOrderFilter === 'delivered'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  <span className="text-xs font-semibold opacity-80 block">Đã giao xong</span>
                  <span className="text-2xl font-extrabold mt-1 block">
                    {ordersData?.counts.delivered || 0}
                  </span>
                </button>

                <button
                  onClick={() => setAdminOrderFilter('cancelled')}
                  className={`p-3.5 rounded-2xl border text-left transition shadow-sm ${
                    adminOrderFilter === 'cancelled'
                      ? 'bg-[#e11d48] text-white border-[#e11d48]'
                      : 'bg-white text-slate-800 border-rose-200 hover:bg-rose-50/60'
                  }`}
                >
                  <span className="text-xs font-semibold opacity-80 block">Đơn đã hủy</span>
                  <span className="text-2xl font-extrabold mt-1 block">
                    {ordersData?.counts.cancelled || 0}
                  </span>
                </button>
              </div>

              {/* Thanh lọc nhanh riêng cho các đơn có Yêu cầu Hoàn hàng / Đổi trả */}
              {(() => {
                const returnOrders = (ordersData?.orders || []).filter((o) =>
                  Boolean(o.return_request)
                );
                const pendingReturns = returnOrders.filter(
                  (o) => o.return_request?.status === 'requested'
                ).length;
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-amber-50/80 border border-amber-200">
                    <div className="flex items-center gap-2 text-xs text-amber-900 font-semibold">
                      <RotateCcw className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        Yêu cầu Hoàn hàng / Đổi trả:{' '}
                        <strong className="text-amber-800">{returnOrders.length} đơn</strong>
                        {pendingReturns > 0 && (
                          <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold">
                            {pendingReturns} chờ duyệt
                          </span>
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAdminOrderFilter(
                          adminOrderFilter === 'return_requests' ? 'all' : 'return_requests'
                        )
                      }
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                        adminOrderFilter === 'return_requests'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-amber-800 border border-amber-300 hover:bg-amber-100'
                      }`}
                    >
                      {adminOrderFilter === 'return_requests'
                        ? 'Đang xem đơn hoàn hàng (Hiện tất cả)'
                        : 'Lọc riêng đơn yêu cầu hoàn hàng'}
                    </button>
                  </div>
                );
              })()}

              {/* Danh sách đơn đặt hàng cần duyệt và xử lý */}
              <div className="space-y-4">
                {(ordersData?.orders || [])
                  .filter((o) => {
                    const matchStatus =
                      adminOrderFilter === 'all' ||
                      (adminOrderFilter === 'return_requests'
                        ? Boolean(o.return_request)
                        : o.status === adminOrderFilter);
                    const q = adminOrderSearch.trim().toLowerCase();
                    const matchSearch =
                      !q ||
                      o.order_code.toLowerCase().includes(q) ||
                      o.customer_name.toLowerCase().includes(q) ||
                      o.customer_phone.toLowerCase().includes(q) ||
                      (o.tracking_code || '').toLowerCase().includes(q);
                    return matchStatus && matchSearch;
                  })
                  .map((order) => (
                    <div
                      key={order._id}
                      className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm"
                    >
                      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="px-3 py-1 rounded-lg bg-[#7c3aed] text-white text-xs font-extrabold">
                            {order.order_code}
                          </span>
                          <span className="text-xs font-bold text-slate-900">
                            Khách: {order.customer_name}
                          </span>
                          <span className="text-xs font-semibold text-[#7c3aed] bg-white px-2.5 py-0.5 rounded-full border border-violet-200">
                            SĐT: {order.customer_phone}
                          </span>
                          {order.tracking_code && (
                            <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                              VĐ: {order.tracking_code}
                            </span>
                          )}
                          <span className="text-xs text-slate-400">
                            {new Date(order.created_at).toLocaleString('vi-VN')}
                          </span>
                        </div>

                        {/* Nút Duyệt đơn, Bàn giao Vận chuyển (có mã vận đơn) & Hủy đơn có lý do */}
                        <div className="flex flex-wrap items-center gap-2">
                          {order.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleUpdateOrderStatus(order, 'confirmed')}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-xs font-bold hover:bg-[#6d28d9] transition shadow-sm"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Duyệt đơn hàng</span>
                              </button>
                              <button
                                onClick={() => {
                                  setAdminCancelTarget(order);
                                  setAdminCancelReason('Không liên hệ được khách hàng xác nhận đơn');
                                }}
                                className="px-3 py-2 rounded-xl bg-rose-50 text-[#e11d48] border border-rose-200 text-xs font-bold hover:bg-rose-100 transition"
                              >
                                Hủy đơn
                              </button>
                            </>
                          )}

                          {order.status === 'confirmed' && (
                            <>
                              <button
                                onClick={() => openDispatchModal(order)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7c3aed] text-white text-xs font-bold hover:bg-[#6d28d9] transition shadow-sm"
                              >
                                <Truck className="w-4 h-4" />
                                <span>Bàn giao Vận chuyển</span>
                              </button>
                              <button
                                onClick={() => {
                                  setAdminCancelTarget(order);
                                  setAdminCancelReason('Khách hàng yêu cầu hủy đơn trước khi gửi');
                                }}
                                className="px-3 py-2 rounded-xl bg-rose-50 text-[#e11d48] border border-rose-200 text-xs font-bold hover:bg-rose-100 transition"
                              >
                                Hủy đơn
                              </button>
                            </>
                          )}

                          {order.status === 'shipping' && (
                            <>
                              <button
                                onClick={() => handleUpdateOrderStatus(order, 'delivered')}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition shadow-sm"
                              >
                                <PackageCheck className="w-4 h-4" />
                                <span>Xác nhận Đã giao thành công</span>
                              </button>
                              <button
                                onClick={() => {
                                  setAdminCancelTarget(order);
                                  setAdminCancelReason('Giao hàng thất bại — hoàn kho');
                                }}
                                className="px-3 py-2 rounded-xl bg-rose-50 text-[#e11d48] border border-rose-200 text-xs font-bold hover:bg-rose-100 transition"
                              >
                                Hoàn / Hủy
                              </button>
                            </>
                          )}

                          {order.status === 'delivered' && (() => {
                            const returnDaysLeft = getOrderReturnDaysLeft(order);
                            return returnDaysLeft > 0 && order.return_request?.status !== 'refunded' ? (
                              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                📦 Đã giao (Còn {returnDaysLeft} ngày hoàn hàng)
                              </span>
                            ) : (
                              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                                ✅ Hoàn thành (Đã chốt tự động)
                              </span>
                            );
                          })()}

                          {order.status === 'cancelled' && (
                            <span className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                              ❌ Đã hủy
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Khung xử lý Yêu cầu Hoàn hàng / Đổi trả từ phía Quản trị viên */}
                      {order.return_request && (
                        <div className="px-6 py-4 bg-amber-50/80 border-b border-amber-200 flex flex-wrap items-start justify-between gap-4 text-xs">
                          <div className="space-y-1.5 flex-1 min-w-[240px]">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-white font-extrabold text-[11px]">
                                <RotateCcw className="w-3 h-3" />
                                <span>
                                  {order.return_request.status === 'requested'
                                    ? 'Yêu cầu hoàn hàng — Chờ duyệt'
                                    : order.return_request.status === 'approved'
                                    ? 'Đã duyệt — Đang thu hồi hàng lỗi'
                                    : order.return_request.status === 'refunded'
                                    ? 'Đã hoàn tất hoàn tiền / đổi mới'
                                    : 'Đã từ chối hoàn hàng'}
                                </span>
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-white text-amber-900 border border-amber-300 font-bold text-[11px]">
                                {order.return_request.refund_method === 'bank_refund'
                                  ? 'Hoàn tiền 100%'
                                  : 'Đổi mới 1–1'}
                              </span>
                            </div>
                            <p className="text-slate-800">
                              <strong>Lý do khách báo:</strong> {order.return_request.reason}
                            </p>
                            {order.return_request.selected_items &&
                              order.return_request.selected_items.length > 0 && (
                                <p className="text-slate-800">
                                  <strong>Sản phẩm cần hoàn:</strong>{' '}
                                  {order.return_request.selected_items
                                    .map((it) => `${it.product_name} (x${it.quantity})`)
                                    .join(', ')}
                                </p>
                              )}
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  order.return_request.has_full_accessories !== false
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}
                              >
                                {order.return_request.has_full_accessories !== false
                                  ? '✓ Đủ phụ kiện & quà tặng'
                                  : '✕ Thiếu phụ kiện'}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  order.return_request.has_original_box
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {order.return_request.has_original_box
                                  ? '✓ Còn hộp & bao bì'
                                  : 'Không còn hộp gốc'}
                              </span>
                              {order.return_request.evidence_video_url && (
                                <a
                                  href={order.return_request.evidence_video_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-2 py-0.5 rounded-full bg-violet-50 text-[#6d28d9] border border-violet-200 text-[10px] font-bold hover:underline"
                                >
                                  ▶ Xem video minh chứng
                                </a>
                              )}
                            </div>
                            {order.return_request.description && (
                              <p className="text-slate-700">
                                <strong>Chi tiết lỗi:</strong> {order.return_request.description}
                              </p>
                            )}
                            {order.return_request.admin_note && (
                              <p className="text-slate-600 italic">
                                <strong>Ghi chú Shop:</strong> {order.return_request.admin_note}
                              </p>
                            )}
                          </div>

                          {order.return_request.evidence_image && (
                            <img
                              src={order.return_request.evidence_image}
                              alt="Ảnh minh chứng hàng lỗi"
                              className="w-20 h-20 rounded-xl object-cover border border-amber-300 shadow-xs shrink-0"
                            />
                          )}

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {order.return_request.status === 'requested' && (
                              <>
                                <button
                                  type="button"
                                  disabled={adminReturnActionBusyId === order._id}
                                  onClick={() => handleAdminReturnAction(order, 'approved')}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold transition shadow-xs disabled:opacity-50"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Duyệt hoàn hàng</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={adminReturnActionBusyId === order._id}
                                  onClick={() => {
                                    setAdminRejectReturnTarget(order);
                                    setAdminRejectReturnNote(RETURN_INELIGIBLE_CASES[0]);
                                  }}
                                  className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 font-bold transition"
                                >
                                  Từ chối
                                </button>
                              </>
                            )}
                            {order.return_request.status === 'approved' && (
                              <button
                                type="button"
                                disabled={adminReturnActionBusyId === order._id}
                                onClick={() => handleAdminReturnAction(order, 'refunded')}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition shadow-xs disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  {order.return_request.refund_method === 'bank_refund'
                                    ? 'Xác nhận Đã hoàn tiền'
                                    : 'Xác nhận Đã đổi máy mới'}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <div className="lg:col-span-7 space-y-2">
                          {order.items.map((item, idx) => (
                            <div
                              key={`${order._id}_adm_${idx}`}
                              className="flex items-center justify-between gap-3 text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200/70"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={item.thumbnail}
                                  alt={item.product_name}
                                  className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-200"
                                />
                                <span className="font-bold text-slate-900 truncate">
                                  {item.product_name}
                                </span>
                              </div>
                              <span className="shrink-0 font-semibold text-slate-600">
                                {formatVND(item.price)} x <strong>{item.quantity}</strong>
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="lg:col-span-5 p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                          <p className="text-slate-700">
                            <strong>Địa chỉ giao hàng:</strong> {order.customer_address}
                          </p>
                          <p className="text-slate-700">
                            <strong>Vận chuyển:</strong>{' '}
                            {order.shipping_carrier || 'ShopMini Express 2H'}
                            {order.tracking_code ? ` • VĐ: ${order.tracking_code}` : ''}
                          </p>
                          <p className="text-slate-700">
                            <strong>Thanh toán:</strong> {formatPaymentLabel(order.payment_method)}
                          </p>
                          {order.order_note && (
                            <p className="text-slate-600 italic">
                              <strong>Ghi chú:</strong> {order.order_note}
                            </p>
                          )}
                          <div className="pt-2 mt-1 border-t border-slate-200/80 space-y-1">
                            {order.subtotal !== undefined && (
                              <div className="flex justify-between text-slate-600">
                                <span>Tạm tính ({order.total_quantity} SP):</span>
                                <span>{formatVND(order.subtotal)}</span>
                              </div>
                            )}
                            {order.shipping_fee !== undefined && (
                              <div className="flex justify-between text-slate-600">
                                <span>Phí giao hàng:</span>
                                <span>
                                  {order.shipping_fee === 0
                                    ? 'Miễn phí'
                                    : formatVND(order.shipping_fee)}
                                </span>
                              </div>
                            )}
                            {(order.discount_amount ?? 0) > 0 && (
                              <div className="flex justify-between text-rose-600 font-semibold">
                                <span>Voucher ({order.voucher_code}):</span>
                                <span>-{formatVND(order.discount_amount || 0)}</span>
                              </div>
                            )}
                            <p className="text-sm font-extrabold text-[#dc2626] pt-0.5 flex justify-between">
                              <span>Tổng thanh toán:</span>
                              <span>{formatVND(order.total_amount)}</span>
                            </p>
                          </div>
                          {order.status === 'cancelled' && order.cancel_reason && (
                            <div className="mt-2 pt-2 border-t border-rose-200/70 text-rose-700">
                              <p className="font-bold">
                                Lý do hủy ({order.cancelled_by === 'customer' ? 'Khách hàng' : 'Quản trị viên'}):
                              </p>
                              <p className="text-rose-600 mt-0.5">{order.cancel_reason}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 5. QUẢN TRỊ VIÊN: QUẢN LÝ DANH MỤC CHA / CON                      */}
          {/* ================================================================= */}
          {activeSection === 'admin_categories' && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-violet-600 block mb-1">
                  QUẢN TRỊ DANH MỤC SẢN PHẨM
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Quản lý Danh mục Cha & Danh mục Con
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4">
                  <form
                    onSubmit={handleSaveCategory}
                    className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm space-y-4"
                  >
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      <Plus className="w-4 h-4 text-violet-500" />
                      <span>
                        {editingCategory
                          ? `Sửa danh mục: ${editingCategory.name}`
                          : 'Thêm Danh mục Cha / Con'}
                      </span>
                    </h3>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tên danh mục *
                      </label>
                      <input
                        type="text"
                        required
                        value={catName}
                        onChange={(e) => setCatName(e.target.value)}
                        placeholder="VD: Thiết bị mạng, Linh kiện PC..."
                        className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Danh mục Cha
                      </label>
                      <select
                        value={catParentId}
                        onChange={(e) => setCatParentId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm bg-white"
                      >
                        <option value="">-- Danh mục gốc (Danh mục Cha) --</option>
                        {categories
                          .filter((c) => c._id !== editingCategory?._id)
                          .map((c) => (
                            <option key={c._id} value={c._id}>
                              {c.level > 0 ? `↳ ${c.name}` : c.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Mô tả
                      </label>
                      <textarea
                        rows={3}
                        value={catDesc}
                        onChange={(e) => setCatDesc(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 px-4 rounded-xl bg-[#7c3aed] text-white text-xs font-semibold hover:bg-[#6d28d9] transition"
                      >
                        {editingCategory ? 'Cập nhật' : 'Thêm Danh mục'}
                      </button>
                      {editingCategory && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategory(null);
                            setCatName('');
                            setCatParentId('');
                            setCatDesc('');
                          }}
                          className="py-2.5 px-3 rounded-xl border border-violet-200 text-xs font-semibold text-slate-600"
                        >
                          Hủy
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                <div className="lg:col-span-8 bg-white rounded-2xl border border-violet-100 overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-violet-50/50 text-slate-500 text-xs uppercase border-b border-violet-100">
                        <th className="py-3 px-4">Tên danh mục</th>
                        <th className="py-3 px-4">Cấp bậc</th>
                        <th className="py-3 px-4 text-center">Số SP</th>
                        <th className="py-3 px-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-violet-50">
                      {categories.map((cat) => (
                        <tr key={cat._id} className="hover:bg-violet-50/30">
                          <td className="py-3 px-4">
                            <div className={cat.level > 0 ? 'pl-4 border-l-2 border-violet-300' : ''}>
                              <p className="font-bold text-slate-800">
                                {cat.level > 0 ? `↳ ${cat.name}` : cat.name}
                              </p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {cat.parent_id ? (
                              <span className="px-2.5 py-1 rounded-full text-xs bg-cyan-50 text-cyan-700 font-medium">
                                Con của: {cat.parent_name || cat.parent_id}
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-xs bg-violet-50 text-violet-700 font-semibold">
                                Danh mục Cha
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center font-bold text-violet-600">
                            {cat.product_count}
                          </td>
                          <td className="py-3 px-4 text-right space-x-1">
                            <button
                              onClick={() => startEditCategory(cat)}
                              className="p-1.5 rounded-lg text-violet-600 hover:bg-violet-50"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(cat._id, cat.name)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Phần 2: Phân bổ & Gán Đa danh mục hàng loạt cho sản phẩm */}
              <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#7c3aed]" />
                      <span>Phân bổ & Gán Đa danh mục hàng loạt</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Tick chọn nhiều sản phẩm để gán thêm hoặc gỡ bỏ khỏi một danh mục cùng lúc.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `Tất cả (${products.length})` },
                        {
                          id: 'multi',
                          label: `Đa danh mục ≥ 2 (${products.filter((p) => (p.category_ids?.length || 0) >= 2).length})`,
                        },
                        {
                          id: 'single',
                          label: `Đơn danh mục (${products.filter((p) => (p.category_ids?.length || 0) <= 1).length})`,
                        },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={`cat-tab-${tab.id}`}
                        type="button"
                        onClick={() => setAdminMultiFilter(tab.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                          adminMultiFilter === tab.id
                            ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#7c3aed] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      placeholder="Tìm sản phẩm theo tên hoặc SKU để phân bổ danh mục..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#7c3aed]"
                    />
                  </div>
                  <select
                    value={adminFilterCat}
                    onChange={(e) => setAdminFilterCat(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-slate-50 font-medium"
                  >
                    <option value="all">Lọc theo danh mục ({products.length})</option>
                    {categories.map((c) => (
                      <option key={`cat-f-${c._id}`} value={c._id}>
                        {c.level > 0 ? `↳ ${c.name}` : c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-violet-50/80 rounded-xl border border-violet-200 p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#4c1d95]">
                    <span>
                      Đã chọn:{' '}
                      <span className="px-2 py-0.5 rounded-full bg-[#7c3aed] text-white text-[11px]">
                        {bulkSelectedProductIds.length} SP
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={bulkTargetCategoryId}
                      onChange={(e) => setBulkTargetCategoryId(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-violet-200 bg-white text-xs font-semibold text-slate-700"
                    >
                      <option value="">-- Chọn danh mục đích --</option>
                      {categories.map((c) => (
                        <option key={`bulk-t-${c._id}`} value={c._id}>
                          {c.level > 0 ? `↳ ${c.name}` : c.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={bulkBusy || bulkSelectedProductIds.length === 0 || !bulkTargetCategoryId}
                      onClick={() => handleBulkCategoryAction('add')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-45 text-white text-xs font-bold transition shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Gán thêm</span>
                    </button>
                    <button
                      type="button"
                      disabled={bulkBusy || bulkSelectedProductIds.length === 0 || !bulkTargetCategoryId}
                      onClick={() => handleBulkCategoryAction('remove')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 disabled:opacity-45 text-[#e11d48] border border-rose-200 text-xs font-bold transition"
                    >
                      <Minus className="w-3.5 h-3.5" />
                      <span>Gỡ khỏi DM</span>
                    </button>
                  </div>
                </div>

                <div className="border border-slate-200/90 rounded-xl overflow-x-auto max-h-[380px] overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead className="sticky top-0 bg-slate-50 z-10">
                      <tr className="text-slate-600 text-xs uppercase border-b border-slate-200">
                        <th className="py-2.5 pl-4 pr-2 w-9">
                          <input
                            type="checkbox"
                            aria-label="Chọn tất cả sản phẩm đang hiển thị"
                            checked={
                              filteredAdminProducts.length > 0 &&
                              filteredAdminProducts.every((p) =>
                                bulkSelectedProductIds.includes(p._id)
                              )
                            }
                            onChange={(e) => {
                              if (e.target.checked) {
                                setBulkSelectedProductIds(
                                  filteredAdminProducts.map((p) => p._id)
                                );
                              } else {
                                setBulkSelectedProductIds([]);
                              }
                            }}
                          />
                        </th>
                        <th className="py-2.5 px-3">Sản phẩm</th>
                        <th className="py-2.5 px-3">Các danh mục hiện tại</th>
                        <th className="py-2.5 px-3 text-center">Số DM</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredAdminProducts.map((prd) => {
                        const isBulkSelected = bulkSelectedProductIds.includes(prd._id);
                        return (
                          <tr
                            key={`cat-bulk-${prd._id}`}
                            className={isBulkSelected ? 'bg-violet-50/50' : 'hover:bg-slate-50/80'}
                          >
                            <td className="py-2.5 pl-4 pr-2">
                              <input
                                type="checkbox"
                                checked={isBulkSelected}
                                onChange={() =>
                                  setBulkSelectedProductIds((prev) =>
                                    prev.includes(prd._id)
                                      ? prev.filter((id) => id !== prd._id)
                                      : [...prev, prd._id]
                                  )
                                }
                              />
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={prd.thumbnail}
                                  alt={prd.name}
                                  className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-900 line-clamp-1">{prd.name}</p>
                                  <p className="text-[11px] font-mono text-slate-400">{prd.sku}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex flex-wrap gap-1">
                                {(prd.categories || []).map((c) => (
                                  <span
                                    key={`cat-b-${prd._id}-${c._id}`}
                                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                                      c.level === 0
                                        ? 'bg-violet-50 text-[#7c3aed] border-violet-200'
                                        : 'bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                  >
                                    {c.name}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className="px-2 py-0.5 rounded-full bg-violet-50 text-[#6d28d9] font-bold text-xs">
                                {prd.category_ids?.length || 0}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 6. QUẢN TRỊ VIÊN: QUẢN LÝ SẢN PHẨM                                */}
          {/* ================================================================= */}
          {activeSection === 'admin_products' && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-violet-600 block mb-1">
                  QUẢN TRỊ DANH SÁCH SẢN PHẨM
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Quản lý Sản phẩm ({products.length})
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5">
                  <form
                    onSubmit={handleSaveProduct}
                    className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm space-y-4"
                  >
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      <Package className="w-4 h-4 text-violet-500" />
                      <span>
                        {editingProduct
                          ? `Sửa sản phẩm: ${editingProduct.name}`
                          : 'Thêm Sản phẩm mới'}
                      </span>
                    </h3>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tên sản phẩm *
                      </label>
                      <input
                        type="text"
                        required
                        value={prdName}
                        onChange={(e) => setPrdName(e.target.value)}
                        placeholder="Nhập tên sản phẩm..."
                        className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Mã SKU
                        </label>
                        <input
                          type="text"
                          value={prdSku}
                          onChange={(e) => setPrdSku(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Thương hiệu
                        </label>
                        <input
                          type="text"
                          value={prdBrand}
                          onChange={(e) => setPrdBrand(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Giá bán
                        </label>
                        <input
                          type="number"
                          required
                          value={prdPrice}
                          onChange={(e) => setPrdPrice(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Giá gốc
                        </label>
                        <input
                          type="number"
                          value={prdOriginalPrice}
                          onChange={(e) => setPrdOriginalPrice(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tồn kho
                        </label>
                        <input
                          type="number"
                          required
                          value={prdStock}
                          onChange={(e) => setPrdStock(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                        />
                      </div>
                    </div>

                    {/* Khu vực chọn / tải ảnh sản phẩm */}
                    <div className="p-3.5 rounded-xl bg-slate-50/70 border border-violet-200/80 space-y-2.5">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-violet-600" />
                        <span>Ảnh sản phẩm</span>
                      </label>

                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-violet-200 shrink-0 flex items-center justify-center">
                          {prdThumbnail ? (
                            <img
                              src={prdThumbnail}
                              alt="Xem trước ảnh sản phẩm"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-slate-300" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-1.5">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold cursor-pointer transition shadow-xs">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Chọn ảnh từ máy tính</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleProductImageUpload}
                              className="hidden"
                            />
                          </label>
                          <p className="text-[11px] text-slate-400">
                            Hỗ trợ JPG, PNG, WEBP — hoặc dán link ảnh bên dưới:
                          </p>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={prdThumbnail.startsWith('data:image/') ? '' : prdThumbnail}
                        onChange={(e) => setPrdThumbnail(e.target.value)}
                        placeholder={
                          prdThumbnail.startsWith('data:image/')
                            ? 'Đã chọn ảnh từ máy tính (dán link mới vào đây nếu muốn đổi)'
                            : 'https://... (dán link ảnh sản phẩm)'
                        }
                        className="w-full px-3 py-2 rounded-xl border border-violet-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                      />

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-[10px] font-semibold text-slate-400">Ảnh mẫu nhanh:</span>
                        {SAMPLE_PRODUCT_IMAGES.map((sample) => (
                          <button
                            key={sample.label}
                            type="button"
                            onClick={() => setPrdThumbnail(sample.url)}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition ${
                              prdThumbnail === sample.url
                                ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                                : 'bg-white text-slate-600 border-violet-100 hover:border-violet-300 hover:text-violet-700'
                            }`}
                          >
                            {sample.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-violet-50/70 border border-violet-200 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-extrabold text-[#4c1d95] uppercase">
                          Gán vào nhiều danh mục ({prdCategoryIds.length} đã chọn) *
                        </label>
                        {prdCategoryIds.length >= 2 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#7c3aed] text-white text-[10px] font-bold">
                            Đa danh mục
                          </span>
                        )}
                      </div>
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {categoryTree.map((rootCat) => {
                          const rootSelected = prdCategoryIds.includes(rootCat._id);
                          return (
                            <div
                              key={rootCat._id}
                              className="p-2 rounded-lg bg-white/90 border border-violet-100 space-y-1.5"
                            >
                              <button
                                type="button"
                                onClick={() => toggleProductCategorySelection(rootCat._id)}
                                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-left transition border ${
                                  rootSelected
                                    ? 'bg-[#7c3aed] text-white border-[#7c3aed] font-bold'
                                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-violet-300 font-semibold'
                                }`}
                              >
                                {rootSelected ? (
                                  <CheckSquare className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <Square className="w-3.5 h-3.5 shrink-0 opacity-50" />
                                )}
                                <span className="truncate">{rootCat.name}</span>
                              </button>
                              {rootCat.children && rootCat.children.length > 0 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pl-2">
                                  {rootCat.children.map((sub) => {
                                    const subSelected = prdCategoryIds.includes(sub._id);
                                    return (
                                      <button
                                        type="button"
                                        key={sub._id}
                                        onClick={() => toggleProductCategorySelection(sub._id)}
                                        className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] text-left transition border ${
                                          subSelected
                                            ? 'bg-[#7c3aed] text-white border-[#7c3aed] font-semibold'
                                            : 'bg-white text-slate-700 border-slate-200 hover:border-violet-300'
                                        }`}
                                      >
                                        {subSelected ? (
                                          <CheckSquare className="w-3 h-3 shrink-0" />
                                        ) : (
                                          <Square className="w-3 h-3 shrink-0 opacity-50" />
                                        )}
                                        <span className="truncate">↳ {sub.name}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Khu vực nhập Thông số kỹ thuật linh hoạt theo từng sản phẩm */}
                    <div className="p-3.5 rounded-xl bg-slate-50/90 border border-violet-200/80 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-extrabold text-[#4c1d95] flex items-center gap-1.5">
                          <SlidersHorizontal className="w-3.5 h-3.5 text-[#7c3aed]" />
                          <span>Thông số kỹ thuật</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setPrdCustomAttrs((prev) => [...prev, { key: '', value: '' }])
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-[11px] font-bold transition"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Thêm thông số</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-slate-500">
                          Mẫu theo ngành hàng:
                        </span>
                        {[
                          {
                            label: 'Laptop',
                            rows: [
                              { key: 'cpu', value: '' },
                              { key: 'ram', value: '' },
                              { key: 'storage', value: '' },
                              { key: 'display', value: '' },
                            ],
                          },
                          {
                            label: 'Điện thoại',
                            rows: [
                              { key: 'chip', value: '' },
                              { key: 'ram_storage', value: '' },
                              { key: 'display', value: '' },
                              { key: 'camera', value: '' },
                            ],
                          },
                          {
                            label: 'Gaming Gear',
                            rows: [
                              { key: 'sensor', value: '' },
                              { key: 'weight', value: '' },
                              { key: 'connectivity', value: '' },
                            ],
                          },
                          {
                            label: 'Công thái học',
                            rows: [
                              { key: 'material', value: '' },
                              { key: 'armrest', value: '' },
                              { key: 'max_load', value: '' },
                            ],
                          },
                        ].map((tpl) => (
                          <button
                            key={tpl.label}
                            type="button"
                            onClick={() => setPrdCustomAttrs(tpl.rows)}
                            className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white text-[#6d28d9] border border-violet-200 hover:bg-violet-50 transition"
                          >
                            + {tpl.label}
                          </button>
                        ))}
                      </div>

                      {prdCustomAttrs.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic">
                          Nhấn &ldquo;Thêm thông số&rdquo; hoặc chọn mẫu nhanh để điền cấu hình sản phẩm (CPU, RAM, Pin, Chất liệu...).
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {prdCustomAttrs.map((attr, idx) => (
                            <div key={idx} className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={attr.key}
                                onChange={(e) =>
                                  setPrdCustomAttrs((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? { ...item, key: e.target.value } : item
                                    )
                                  )
                                }
                                placeholder="Tên trường (vd: cpu, battery)"
                                className="w-2/5 px-2.5 py-1.5 rounded-lg border border-violet-200 bg-white text-xs font-mono"
                              />
                              <input
                                type="text"
                                value={attr.value}
                                onChange={(e) =>
                                  setPrdCustomAttrs((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? { ...item, value: e.target.value } : item
                                    )
                                  )
                                }
                                placeholder="Giá trị (vd: Intel Core Ultra 7)"
                                className="flex-1 px-2.5 py-1.5 rounded-lg border border-violet-200 bg-white text-xs"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setPrdCustomAttrs((prev) => prev.filter((_, i) => i !== idx))
                                }
                                aria-label="Xóa thông số"
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Mô tả
                      </label>
                      <textarea
                        rows={2}
                        value={prdDesc}
                        onChange={(e) => setPrdDesc(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prdFeatured}
                        onChange={(e) => setPrdFeatured(e.target.checked)}
                      />
                      <span>Đánh dấu là Sản phẩm Nổi bật</span>
                    </label>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 px-4 rounded-xl bg-[#7c3aed] text-white text-xs font-bold hover:bg-[#6d28d9] transition shadow-sm"
                      >
                        {editingProduct ? 'Lưu cập nhật' : 'Thêm Sản phẩm'}
                      </button>
                      {editingProduct && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(null);
                            setPrdName('');
                            setPrdCategoryIds([]);
                            setPrdCustomAttrs([]);
                          }}
                          className="py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Hủy
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  {/* Bộ lọc sản phẩm theo từ khóa & danh mục */}
                  <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3 shadow-sm">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#7c3aed] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={adminSearch}
                          onChange={(e) => setAdminSearch(e.target.value)}
                          placeholder="Tìm kiếm sản phẩm theo tên hoặc SKU..."
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#7c3aed]"
                        />
                      </div>
                      <select
                        value={adminFilterCat}
                        onChange={(e) => setAdminFilterCat(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-slate-50 font-medium"
                      >
                        <option value="all">Tất cả danh mục ({products.length})</option>
                        {categories.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.level > 0 ? `↳ ${c.name}` : c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>
                        Đang hiển thị <strong>{filteredAdminProducts.length}</strong> /{' '}
                        {products.length} sản phẩm
                      </span>
                      <button
                        type="button"
                        onClick={() => navigateSection('admin_categories')}
                        className="font-bold text-[#7c3aed] hover:underline"
                      >
                        Phân bổ đa danh mục hàng loạt →
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/90 overflow-x-auto shadow-sm">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                          <th className="py-3 px-4">Sản phẩm</th>
                          <th className="py-3 px-3">Danh mục</th>
                          <th className="py-3 px-3">Giá & Kho</th>
                          <th className="py-3 px-4 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredAdminProducts.map((prd) => (
                          <tr key={prd._id} className="hover:bg-slate-50/80">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={prd.thumbnail}
                                  alt={prd.name}
                                  className="w-11 h-11 rounded-lg object-cover shrink-0 border border-slate-200"
                                />
                                <div>
                                  <p className="font-bold text-slate-900 line-clamp-1">
                                    {prd.name}
                                  </p>
                                  <span className="text-[11px] font-mono text-slate-400">
                                    {prd.sku}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex flex-wrap gap-1">
                                {(prd.categories || []).map((c) => (
                                  <span
                                    key={c._id}
                                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                                      c.level === 0
                                        ? 'bg-violet-50 text-[#7c3aed] border-violet-200'
                                        : 'bg-slate-100 text-slate-700 border-slate-200'
                                    }`}
                                  >
                                    {c.name}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <p className="font-bold text-[#dc2626]">{formatVND(prd.price)}</p>
                              <span
                                className={`inline-block mt-0.5 px-2 py-0.2 rounded-full text-[10px] font-bold ${
                                  prd.stock === 0
                                    ? 'bg-rose-100 text-rose-700'
                                    : prd.stock <= 10
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                Kho: {prd.stock}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                              <button
                                onClick={() => openProductDetail(prd._id, true)}
                                title="Xem chi tiết & đánh giá người mua"
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#7c3aed] hover:bg-violet-50"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => startEditProduct(prd)}
                                title="Sửa sản phẩm"
                                className="p-1.5 rounded-lg text-[#7c3aed] hover:bg-violet-50"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prd._id, prd.name)}
                                title="Xóa sản phẩm"
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* 6B. QUẢN TRỊ VIÊN: QUẢN LÝ TỒN KHO & NHẬP KHO NHANH               */}
          {/* ================================================================= */}
          {activeSection === 'admin_inventory' && (() => {
            const totalUnitsInStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);
            const totalInventoryValue = products.reduce(
              (sum, p) => sum + (p.stock || 0) * (p.price || 0),
              0
            );
            const lowStockList = products.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= 10);
            const outOfStockList = products.filter((p) => (p.stock || 0) === 0);
            const inStockHighList = products.filter((p) => (p.stock || 0) > 10);

            const filteredInventory = products
              .filter((p) => {
                const q = invSearch.trim().toLowerCase();
                const matchSearch =
                  !q ||
                  p.name.toLowerCase().includes(q) ||
                  p.sku.toLowerCase().includes(q) ||
                  (p.attributes?.brand || '').toLowerCase().includes(q);
                const matchCat =
                  invFilterCat === 'all' || p.category_ids?.includes(invFilterCat);
                const matchStatus =
                  invFilterStatus === 'all' ||
                  (invFilterStatus === 'out_of_stock' && (p.stock || 0) === 0) ||
                  (invFilterStatus === 'low_stock' &&
                    (p.stock || 0) > 0 &&
                    (p.stock || 0) <= 10) ||
                  (invFilterStatus === 'in_stock' && (p.stock || 0) > 10);
                return matchSearch && matchCat && matchStatus;
              })
              .sort((a, b) => (a.stock || 0) - (b.stock || 0));

            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#7c3aed] block mb-1">
                      QUẢN TRỊ KHO HÀNG THỜI GIAN THỰC
                    </span>
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      Quản lý Tồn kho ({products.length} sản phẩm)
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Theo dõi số lượng tồn kho, cảnh báo sản phẩm sắp hết hàng và nhập kho nhanh trực tiếp.
                    </p>
                  </div>
                  <div className="px-4 py-2.5 rounded-2xl bg-violet-50 border border-violet-200 text-right">
                    <span className="text-[11px] font-bold text-[#6d28d9] uppercase block">
                      Tổng giá trị hàng tồn kho
                    </span>
                    <span className="text-lg font-black text-[#1e1b4b]">
                      {formatVND(totalInventoryValue)}
                    </span>
                  </div>
                </div>

                {/* 4 Thẻ KPI Tồn kho */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <button
                    type="button"
                    onClick={() => setInvFilterStatus('all')}
                    className={`p-4 rounded-2xl border text-left transition shadow-sm ${
                      invFilterStatus === 'all'
                        ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-violet-300'
                    }`}
                  >
                    <span className="text-xs font-semibold opacity-80 block">
                      Tổng số lượng tồn kho
                    </span>
                    <span className="text-2xl font-black mt-1 block">
                      {totalUnitsInStock.toLocaleString('vi-VN')}
                    </span>
                    <span className="text-[11px] opacity-80 mt-0.5 block">
                      Trên {products.length} mã sản phẩm
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInvFilterStatus('in_stock')}
                    className={`p-4 rounded-2xl border text-left transition shadow-sm ${
                      invFilterStatus === 'in_stock'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-800 border-emerald-200 hover:bg-emerald-50/40'
                    }`}
                  >
                    <span className="text-xs font-semibold opacity-80 block">
                      Còn hàng dồi dào (&gt; 10)
                    </span>
                    <span className="text-2xl font-black mt-1 block">
                      {inStockHighList.length} SP
                    </span>
                    <span className="text-[11px] opacity-80 mt-0.5 block">Trạng thái an toàn</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInvFilterStatus('low_stock')}
                    className={`p-4 rounded-2xl border text-left transition shadow-sm ${
                      invFilterStatus === 'low_stock'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-slate-800 border-amber-200 hover:bg-amber-50/50'
                    }`}
                  >
                    <span className="text-xs font-semibold opacity-80 block">
                      Sắp hết hàng (1 – 10)
                    </span>
                    <span className="text-2xl font-black mt-1 block">
                      {lowStockList.length} SP
                    </span>
                    <span className="text-[11px] opacity-80 mt-0.5 block">Cần lên kế hoạch nhập</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInvFilterStatus('out_of_stock')}
                    className={`p-4 rounded-2xl border text-left transition shadow-sm ${
                      invFilterStatus === 'out_of_stock'
                        ? 'bg-[#e11d48] text-white border-[#e11d48]'
                        : 'bg-white text-slate-800 border-rose-200 hover:bg-rose-50/50'
                    }`}
                  >
                    <span className="text-xs font-semibold opacity-80 block">Hết hàng (0 SP)</span>
                    <span className="text-2xl font-black mt-1 block">
                      {outOfStockList.length} SP
                    </span>
                    <span className="text-[11px] opacity-80 mt-0.5 block">Cần nhập kho ngay</span>
                  </button>
                </div>

                {/* Bộ lọc tìm kiếm tồn kho */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-wrap items-center gap-3 shadow-xs">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-4 h-4 text-[#7c3aed] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={invSearch}
                      onChange={(e) => setInvSearch(e.target.value)}
                      placeholder="Tìm theo tên sản phẩm, mã SKU, thương hiệu..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#7c3aed]"
                    />
                  </div>
                  <select
                    value={invFilterCat}
                    onChange={(e) => setInvFilterCat(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-slate-50 font-medium"
                  >
                    <option value="all">Tất cả danh mục ({products.length})</option>
                    {categories.map((c) => (
                      <option key={`inv-cat-${c._id}`} value={c._id}>
                        {c.level > 0 ? `↳ ${c.name}` : c.name}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs text-slate-500 font-medium">
                    Đang hiển thị <strong className="text-[#7c3aed]">{filteredInventory.length}</strong>{' '}
                    sản phẩm (xếp theo tồn ít nhất)
                  </span>
                </div>

                {/* Bảng quản lý tồn kho & Nhập hàng nhanh */}
                <div className="bg-white rounded-2xl border border-slate-200/90 overflow-x-auto shadow-sm">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-violet-50/50 text-slate-500 text-xs uppercase border-b border-violet-100">
                        <th className="py-3 px-4">Sản phẩm & SKU</th>
                        <th className="py-3 px-3">Trạng thái kho</th>
                        <th className="py-3 px-3 text-right">Đơn giá</th>
                        <th className="py-3 px-3 text-right">Giá trị tồn</th>
                        <th className="py-3 px-4 text-right">Nhập / Điều chỉnh tồn kho</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-violet-50">
                      {filteredInventory.map((prd) => {
                        const draftVal = invDraftStocks[prd._id] ?? String(prd.stock);
                        const isDirty = draftVal !== String(prd.stock);
                        const isBusy = invSavingId === prd._id;
                        return (
                          <tr key={`inv-${prd._id}`} className="hover:bg-violet-50/25">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={prd.thumbnail}
                                  alt={prd.name}
                                  className="w-11 h-11 rounded-lg object-cover shrink-0 border border-slate-200"
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-900 line-clamp-1">{prd.name}</p>
                                  <p className="text-[11px] font-mono text-slate-400">
                                    {prd.sku} • {prd.attributes?.brand || 'Chính hãng'}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold ${
                                  prd.stock === 0
                                    ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                    : prd.stock <= 10
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}
                              >
                                {prd.stock === 0
                                  ? 'Hết hàng (0)'
                                  : prd.stock <= 10
                                  ? `Sắp hết (${prd.stock})`
                                  : `Còn hàng (${prd.stock})`}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right font-semibold text-slate-700 whitespace-nowrap">
                              {formatVND(prd.price)}
                            </td>
                            <td className="py-3 px-3 text-right font-bold text-[#7c3aed] whitespace-nowrap">
                              {formatVND((prd.stock || 0) * prd.price)}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy || prd.stock <= 0}
                                  onClick={() => handleUpdateInventoryStock(prd, prd.stock - 1)}
                                  title="Giảm 1"
                                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 inline-flex items-center justify-center text-slate-600 font-bold"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <input
                                  type="number"
                                  min={0}
                                  value={draftVal}
                                  onChange={(e) =>
                                    setInvDraftStocks((prev) => ({
                                      ...prev,
                                      [prd._id]: e.target.value,
                                    }))
                                  }
                                  className="w-16 px-2 py-1 text-center rounded-lg border border-violet-200 bg-white text-xs font-extrabold text-slate-900 focus:outline-none focus:border-[#7c3aed]"
                                />
                                {isDirty ? (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleUpdateInventoryStock(
                                        prd,
                                        parseInt(draftVal, 10) || 0
                                      )
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition shadow-2xs"
                                  >
                                    {isBusy ? '...' : 'Lưu'}
                                  </button>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleUpdateInventoryStock(prd, prd.stock + 10)
                                      }
                                      className="px-2 py-1 rounded-lg bg-violet-50 hover:bg-violet-100 text-[#6d28d9] border border-violet-200 text-[11px] font-bold transition"
                                    >
                                      +10
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleUpdateInventoryStock(prd, prd.stock + 20)
                                      }
                                      className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition"
                                    >
                                      +20
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* ================================================================= */}
          {/* 6C. QUẢN TRỊ VIÊN: QUẢN LÝ ĐÁNH GIÁ & PHẢN HỒI SHOP               */}
          {/* ================================================================= */}
          {activeSection === 'admin_reviews' && (() => {
            const productMap = new Map(products.map((p) => [p._id, p]));
            const totalReviewsCount = adminReviews.length;
            const avgReviewScore =
              totalReviewsCount > 0
                ? (
                    adminReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
                    totalReviewsCount
                  ).toFixed(1)
                : '0.0';
            const unrepliedCount = adminReviews.filter((r) => !r.admin_reply?.trim()).length;
            const hiddenCount = adminReviews.filter((r) => r.status === 'hidden').length;
            const lowStarCount = adminReviews.filter((r) => r.rating <= 2).length;

            const filteredReviewsAdmin = adminReviews.filter((r) => {
              const prd = productMap.get(r.product_id);
              const q = adminRevSearch.trim().toLowerCase();
              const matchQ =
                !q ||
                r.customer_name.toLowerCase().includes(q) ||
                r.comment.toLowerCase().includes(q) ||
                r.order_code.toLowerCase().includes(q) ||
                (prd?.name || '').toLowerCase().includes(q);
              const matchStar =
                adminRevStarFilter === 'all' || r.rating === adminRevStarFilter;
              const matchProduct =
                adminRevProductFilter === 'all' || r.product_id === adminRevProductFilter;
              const matchStatus =
                adminRevStatusFilter === 'all' ||
                (adminRevStatusFilter === 'unreplied' && !r.admin_reply?.trim()) ||
                (adminRevStatusFilter === 'replied' && Boolean(r.admin_reply?.trim())) ||
                (adminRevStatusFilter === 'visible' && r.status !== 'hidden') ||
                (adminRevStatusFilter === 'hidden' && r.status === 'hidden');
              return matchQ && matchStar && matchProduct && matchStatus;
            });

            const quickReplyTemplates = [
              'Cảm ơn bạn đã tin tưởng mua sắm tại ShopMini! Chúc bạn trải nghiệm sản phẩm thật hài lòng.',
              'ShopMini rất tiếc về trải nghiệm chưa trọn vẹn của bạn. Bộ phận CSKH (1900 8888) sẽ liên hệ hỗ trợ đổi mới/bảo hành ngay ạ!',
              'Cảm ơn góp ý quý báu của bạn! ShopMini đã ghi nhận để cải thiện chất lượng phục vụ tốt hơn.',
            ];

            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-violet-600 block mb-1">
                      QUẢN TRỊ ĐÁNH GIÁ KHÁCH HÀNG
                    </span>
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      Quản lý Đánh giá & Phản hồi Shop ({totalReviewsCount})
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => void refreshReviewsOnly()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-violet-200 bg-white hover:bg-violet-50 text-xs font-bold text-[#6d28d9] transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm mới</span>
                  </button>
                </div>

                {/* 4 thẻ KPI bấm lọc nhanh */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminRevStatusFilter('all');
                      setAdminRevStarFilter('all');
                    }}
                    className={`p-4 rounded-2xl border text-left transition ${
                      adminRevStatusFilter === 'all' && adminRevStarFilter === 'all'
                        ? 'bg-violet-50 border-[#7c3aed] ring-1 ring-violet-300'
                        : 'bg-white border-slate-200 hover:border-violet-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-500">Tổng đánh giá</p>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">{totalReviewsCount}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Đã mua & xác nhận nhận hàng
                    </p>
                  </button>
                  <div className="p-4 rounded-2xl border border-amber-200/80 bg-amber-50/40 text-left">
                    <p className="text-xs font-bold text-amber-800">Điểm trung bình</p>
                    <p className="text-2xl font-extrabold text-amber-600 mt-1 flex items-center gap-1.5">
                      <span>{avgReviewScore}</span>
                      <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    </p>
                    <p className="text-[11px] text-amber-700/80 mt-0.5">
                      {lowStarCount} đánh giá 1–2 sao
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminRevStatusFilter('unreplied')}
                    className={`p-4 rounded-2xl border text-left transition ${
                      adminRevStatusFilter === 'unreplied'
                        ? 'bg-violet-50 border-[#7c3aed] ring-1 ring-violet-300'
                        : 'bg-white border-slate-200 hover:border-violet-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-500">Chưa phản hồi</p>
                    <p className="text-2xl font-extrabold text-[#7c3aed] mt-1">{unrepliedCount}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Cần Shop trả lời khách</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminRevStatusFilter('hidden')}
                    className={`p-4 rounded-2xl border text-left transition ${
                      adminRevStatusFilter === 'hidden'
                        ? 'bg-rose-50 border-rose-400 ring-1 ring-rose-200'
                        : 'bg-white border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-500">Đang ẩn</p>
                    <p className="text-2xl font-extrabold text-rose-600 mt-1">{hiddenCount}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Ẩn khỏi trang bán hàng</p>
                  </button>
                </div>

                {/* Thanh tìm kiếm & bộ lọc */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3 shadow-sm">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-5 relative">
                      <Search className="w-4 h-4 text-[#7c3aed] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={adminRevSearch}
                        onChange={(e) => setAdminRevSearch(e.target.value)}
                        placeholder="Tìm theo tên khách, sản phẩm, mã đơn, nội dung..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#7c3aed]"
                      />
                    </div>
                    <div className="md:col-span-4">
                      <select
                        value={adminRevProductFilter}
                        onChange={(e) => setAdminRevProductFilter(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-slate-50 font-medium"
                      >
                        <option value="all">Tất cả sản phẩm</option>
                        {products.map((p) => (
                          <option key={`rev-p-${p._id}`} value={p._id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <select
                        value={adminRevStatusFilter}
                        onChange={(e) =>
                          setAdminRevStatusFilter(
                            e.target.value as 'all' | 'unreplied' | 'replied' | 'visible' | 'hidden'
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-slate-50 font-medium"
                      >
                        <option value="all">Mọi trạng thái</option>
                        <option value="unreplied">Chưa phản hồi</option>
                        <option value="replied">Đã phản hồi</option>
                        <option value="visible">Đang hiển thị</option>
                        <option value="hidden">Đã ẩn</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500 mr-1">Số sao:</span>
                      {(['all', 5, 4, 3, 2, 1] as const).map((star) => (
                        <button
                          key={`rev-s-${star}`}
                          type="button"
                          onClick={() => setAdminRevStarFilter(star)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                            adminRevStarFilter === star
                              ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                          }`}
                        >
                          {star === 'all' ? 'Tất cả' : `${star} ★`}
                        </button>
                      ))}
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Hiển thị <strong>{filteredReviewsAdmin.length}</strong> / {totalReviewsCount}{' '}
                      đánh giá
                    </span>
                  </div>
                </div>

                {/* Danh sách đánh giá */}
                {filteredReviewsAdmin.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-10 text-center">
                    <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-700">
                      Không có đánh giá nào khớp bộ lọc hiện tại
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredReviewsAdmin.map((rev) => {
                      const prd = productMap.get(rev.product_id);
                      const isHidden = rev.status === 'hidden';
                      const isReplying = replyingReviewId === rev._id;
                      const isBusy = reviewActionBusyId === rev._id;

                      return (
                        <div
                          key={`adm-rev-${rev._id}`}
                          className={`bg-white rounded-2xl border p-4 shadow-2xs space-y-3 transition ${
                            isHidden
                              ? 'border-rose-200 bg-rose-50/20 opacity-85'
                              : 'border-slate-200/90'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              {prd?.thumbnail ? (
                                <img
                                  src={prd.thumbnail}
                                  alt={prd.name}
                                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-xl bg-violet-100 text-[#6d28d9] flex items-center justify-center shrink-0">
                                  <Package className="w-5 h-5" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-sm font-extrabold text-slate-900 line-clamp-1">
                                  {prd?.name || `Sản phẩm (${rev.product_id})`}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-600">
                                  <span className="font-bold text-slate-800">
                                    {rev.customer_name}
                                  </span>
                                  <span className="text-slate-400">•</span>
                                  <span>{rev.customer_phone}</span>
                                  <span className="px-2 py-0.2 rounded-md bg-violet-50 text-[#6d28d9] font-mono text-[11px] font-bold">
                                    {rev.order_code}
                                  </span>
                                  <span className="text-[11px] text-slate-400">
                                    {new Date(rev.created_at).toLocaleString('vi-VN')}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 mt-1">
                                  {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                      key={`rs-${rev._id}-${s}`}
                                      className={`w-3.5 h-3.5 ${
                                        s <= rev.rating
                                          ? 'fill-amber-400 text-amber-400'
                                          : 'text-slate-200'
                                      }`}
                                    />
                                  ))}
                                  <span
                                    className={`ml-2 px-2 py-0.2 rounded-full text-[10px] font-bold ${
                                      isHidden
                                        ? 'bg-rose-100 text-rose-700'
                                        : 'bg-emerald-50 text-emerald-700'
                                    }`}
                                  >
                                    {isHidden ? 'Đã ẩn' : 'Đang hiển thị'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  if (isReplying) {
                                    setReplyingReviewId(null);
                                    setReplyDraftText('');
                                  } else {
                                    setReplyingReviewId(rev._id);
                                    setReplyDraftText(rev.admin_reply || '');
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-[#6d28d9] border border-violet-200 text-xs font-bold transition"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>{rev.admin_reply ? 'Sửa phản hồi' : 'Phản hồi'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleToggleReviewVisibility(rev)}
                                title={isHidden ? 'Hiển thị lại đánh giá' : 'Ẩn đánh giá'}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition ${
                                  isHidden
                                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-50 hover:bg-amber-50 text-slate-600 hover:text-amber-700 border-slate-200'
                                }`}
                              >
                                {isHidden ? (
                                  <>
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Hiện</span>
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="w-3.5 h-3.5" />
                                    <span>Ẩn</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDeleteReviewAdmin(rev)}
                                title="Xóa đánh giá"
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <p className="text-xs sm:text-sm text-slate-700 bg-slate-50/90 rounded-xl px-3.5 py-2.5 border border-slate-100 leading-relaxed">
                            “{rev.comment}”
                          </p>

                          {rev.admin_reply && !isReplying && (
                            <div className="ml-4 pl-3.5 py-2.5 pr-3 rounded-xl bg-violet-50/80 border border-violet-200/80 text-xs">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="font-extrabold text-[#6d28d9] flex items-center gap-1">
                                  <BadgeCheck className="w-3.5 h-3.5" />
                                  Phản hồi từ ShopMini
                                </span>
                                {rev.admin_reply_at && (
                                  <span className="text-[10px] text-slate-400">
                                    {new Date(rev.admin_reply_at).toLocaleString('vi-VN')}
                                  </span>
                                )}
                              </div>
                              <p className="text-slate-700 leading-relaxed">{rev.admin_reply}</p>
                            </div>
                          )}

                          {isReplying && (
                            <div className="ml-4 p-3 rounded-xl bg-violet-50/70 border border-violet-200 space-y-2.5">
                              <div className="flex flex-wrap gap-1.5">
                                {quickReplyTemplates.map((tpl, i) => (
                                  <button
                                    key={`q-tpl-${i}`}
                                    type="button"
                                    onClick={() => setReplyDraftText(tpl)}
                                    className="px-2 py-1 rounded-lg bg-white border border-violet-200 text-[11px] font-semibold text-[#6d28d9] hover:bg-violet-100 transition"
                                  >
                                    Mẫu {i + 1}
                                  </button>
                                ))}
                              </div>
                              <textarea
                                rows={2}
                                value={replyDraftText}
                                onChange={(e) => setReplyDraftText(e.target.value)}
                                placeholder="Nhập phản hồi chính thức của ShopMini cho khách hàng..."
                                className="w-full px-3 py-2 rounded-xl border border-violet-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#7c3aed]"
                              />
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyingReviewId(null);
                                    setReplyDraftText('');
                                  }}
                                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600"
                                >
                                  Hủy
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleSaveReviewReply(rev)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>{isBusy ? 'Đang lưu...' : 'Gửi phản hồi'}</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* ================================================================= */}
          {/* 6D. QUẢN TRỊ VIÊN: QUẢN LÝ VOUCHER (MÃ GIẢM GIÁ)                  */}
          {/* ================================================================= */}
          {activeSection === 'admin_vouchers' && (() => {
            const activeVouchersCount = vouchers.filter(
              (v) => v.status === 'active' && !isVoucherExpiredClient(v)
            ).length;
            const totalUsedCount = vouchers.reduce((sum, v) => sum + (v.used_count || 0), 0);
            const expiredOrInactiveCount = vouchers.length - activeVouchersCount;

            const filteredVouchers = vouchers.filter((v) => {
              const q = vchSearch.trim().toLowerCase();
              const matchQ =
                !q ||
                v.code.toLowerCase().includes(q) ||
                v.title.toLowerCase().includes(q) ||
                (v.description || '').toLowerCase().includes(q);
              const expired = isVoucherExpiredClient(v);
              const matchStatus =
                vchStatusFilter === 'all' ||
                (vchStatusFilter === 'active' && v.status === 'active' && !expired) ||
                (vchStatusFilter === 'inactive' && v.status === 'inactive') ||
                (vchStatusFilter === 'expired' && expired);
              return matchQ && matchStatus;
            });

            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-violet-600 block mb-1">
                      QUẢN TRỊ KHUYẾN MÃI & MÃ GIẢM GIÁ
                    </span>
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      Quản lý Voucher ({vouchers.length})
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => void refreshVouchersOnly()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-violet-200 bg-white hover:bg-violet-50 text-xs font-bold text-[#6d28d9] transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm mới</span>
                  </button>
                </div>

                {/* 4 thẻ KPI Voucher */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setVchStatusFilter('all')}
                    className={`p-4 rounded-2xl border text-left transition ${
                      vchStatusFilter === 'all'
                        ? 'bg-violet-50 border-[#7c3aed] ring-1 ring-violet-300'
                        : 'bg-white border-slate-200 hover:border-violet-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-500">Tổng Voucher</p>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">{vouchers.length}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Đồng bộ trực tiếp lúc thanh toán</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVchStatusFilter('active')}
                    className={`p-4 rounded-2xl border text-left transition ${
                      vchStatusFilter === 'active'
                        ? 'bg-emerald-50 border-emerald-400 ring-1 ring-emerald-200'
                        : 'bg-white border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-emerald-700">Đang hoạt động</p>
                    <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                      {activeVouchersCount}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Khách có thể áp mã ngay</p>
                  </button>
                  <div className="p-4 rounded-2xl border border-violet-200/80 bg-violet-50/40 text-left">
                    <p className="text-xs font-bold text-[#6d28d9]">Tổng lượt đã dùng</p>
                    <p className="text-2xl font-extrabold text-[#7c3aed] mt-1">{totalUsedCount}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Tự động cộng khi khách đặt đơn</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVchStatusFilter('inactive')}
                    className={`p-4 rounded-2xl border text-left transition ${
                      vchStatusFilter === 'inactive' || vchStatusFilter === 'expired'
                        ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-200'
                        : 'bg-white border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-amber-800">Tạm tắt / Hết hạn</p>
                    <p className="text-2xl font-extrabold text-amber-600 mt-1">
                      {expiredOrInactiveCount}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Không hiển thị ở giỏ hàng</p>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Form tạo / sửa Voucher */}
                  <div className="lg:col-span-4">
                    <form
                      onSubmit={handleSaveVoucher}
                      className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm space-y-3.5"
                    >
                      <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                        <Ticket className="w-4 h-4 text-[#7c3aed]" />
                        <span>
                          {editingVoucher
                            ? `Sửa Voucher: ${editingVoucher.code}`
                            : 'Tạo mã giảm giá (Voucher) mới'}
                        </span>
                      </h3>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-semibold text-slate-700">
                            Mã Voucher *
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setVchCode(
                                `MINI${Math.random().toString(36).slice(2, 6).toUpperCase()}`
                              )
                            }
                            className="text-[11px] font-bold text-[#7c3aed] hover:underline"
                          >
                            + Tạo mã ngẫu nhiên
                          </button>
                        </div>
                        <input
                          type="text"
                          required
                          value={vchCode}
                          onChange={(e) =>
                            setVchCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))
                          }
                          placeholder="VD: SALE200K, VIP10..."
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm font-mono font-bold uppercase focus:outline-none focus:border-[#7c3aed]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tên hiển thị chương trình *
                        </label>
                        <input
                          type="text"
                          required
                          value={vchTitle}
                          onChange={(e) => setVchTitle(e.target.value)}
                          placeholder="VD: Giảm 150.000đ đơn từ 2 triệu"
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Loại giảm giá
                          </label>
                          <select
                            value={vchType}
                            onChange={(e) => setVchType(e.target.value as 'fixed' | 'percent')}
                            className="w-full px-2.5 py-2 rounded-xl border border-violet-200 text-xs sm:text-sm bg-white"
                          >
                            <option value="fixed">Số tiền (VNĐ)</option>
                            <option value="percent">Phần trăm (%)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {vchType === 'percent' ? 'Mức giảm (%) *' : 'Số tiền giảm (đ) *'}
                          </label>
                          <input
                            type="number"
                            required
                            min={1}
                            max={vchType === 'percent' ? 90 : undefined}
                            value={vchValue}
                            onChange={(e) => setVchValue(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm font-bold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Đơn tối thiểu (đ)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={vchMinOrder}
                            onChange={(e) => setVchMinOrder(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                          />
                        </div>
                        {vchType === 'percent' ? (
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Giảm tối đa (đ)
                            </label>
                            <input
                              type="number"
                              min={1000}
                              value={vchMaxDiscount}
                              onChange={(e) => setVchMaxDiscount(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                            />
                          </div>
                        ) : (
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Giới hạn lượt dùng
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={vchUsageLimit}
                              onChange={(e) => setVchUsageLimit(e.target.value)}
                              placeholder="0 = không giới hạn"
                              className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                            />
                          </div>
                        )}
                      </div>

                      {vchType === 'percent' && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Giới hạn lượt dùng (0 = không giới hạn)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={vchUsageLimit}
                            onChange={(e) => setVchUsageLimit(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Ngày bắt đầu
                          </label>
                          <input
                            type="date"
                            value={vchStartDate}
                            onChange={(e) => setVchStartDate(e.target.value)}
                            className="w-full px-2.5 py-2 rounded-xl border border-violet-200 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Ngày hết hạn
                          </label>
                          <input
                            type="date"
                            value={vchEndDate}
                            onChange={(e) => setVchEndDate(e.target.value)}
                            className="w-full px-2.5 py-2 rounded-xl border border-violet-200 text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Mô tả điều kiện
                        </label>
                        <textarea
                          rows={2}
                          value={vchDesc}
                          onChange={(e) => setVchDesc(e.target.value)}
                          placeholder="Ghi chú phạm vi áp dụng..."
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 text-xs sm:text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Trạng thái
                        </label>
                        <select
                          value={vchStatus}
                          onChange={(e) => setVchStatus(e.target.value as 'active' | 'inactive')}
                          className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm bg-white"
                        >
                          <option value="active">Đang hoạt động</option>
                          <option value="inactive">Tạm tắt</option>
                        </select>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="submit"
                          disabled={vchSaving}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-50 text-white text-xs font-bold transition shadow-sm"
                        >
                          {vchSaving
                            ? 'Đang lưu...'
                            : editingVoucher
                            ? 'Lưu cập nhật'
                            : 'Tạo Voucher'}
                        </button>
                        {editingVoucher && (
                          <button
                            type="button"
                            onClick={resetVoucherForm}
                            className="py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            Hủy
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  {/* Danh sách Voucher */}
                  <div className="lg:col-span-8 space-y-4">
                    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col sm:flex-row gap-3 shadow-sm">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#7c3aed] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={vchSearch}
                          onChange={(e) => setVchSearch(e.target.value)}
                          placeholder="Tìm theo mã Voucher hoặc tên chương trình..."
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#7c3aed]"
                        />
                      </div>
                      <select
                        value={vchStatusFilter}
                        onChange={(e) =>
                          setVchStatusFilter(
                            e.target.value as 'all' | 'active' | 'inactive' | 'expired'
                          )
                        }
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm bg-slate-50 font-medium"
                      >
                        <option value="all">Tất cả ({vouchers.length})</option>
                        <option value="active">Đang hoạt động</option>
                        <option value="inactive">Đang tạm tắt</option>
                        <option value="expired">Đã hết hạn</option>
                      </select>
                    </div>

                    {filteredVouchers.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-10 text-center">
                        <Ticket className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-sm font-bold text-slate-700">
                          Chưa có Voucher nào phù hợp bộ lọc
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredVouchers.map((v) => {
                          const expired = isVoucherExpiredClient(v);
                          const soldOut =
                            v.usage_limit > 0 && (v.used_count || 0) >= v.usage_limit;
                          const usagePct =
                            v.usage_limit > 0
                              ? Math.min(100, Math.round(((v.used_count || 0) / v.usage_limit) * 100))
                              : 0;

                          return (
                            <div
                              key={`adm-vch-${v._id}`}
                              className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="space-y-1.5 min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    title="Bấm để sao chép mã"
                                    onClick={() => {
                                      navigator.clipboard?.writeText(v.code).catch(() => {});
                                      showNotice(`Đã sao chép mã ${v.code}!`);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50 border border-dashed border-[#7c3aed] text-[#6d28d9] font-mono text-xs font-extrabold hover:bg-violet-100 transition"
                                  >
                                    <Ticket className="w-3.5 h-3.5" />
                                    <span>{v.code}</span>
                                    <Copy className="w-3 h-3 opacity-65" />
                                  </button>

                                  {expired ? (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                                      Hết hạn
                                    </span>
                                  ) : soldOut ? (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                                      Hết lượt
                                    </span>
                                  ) : v.status === 'active' ? (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      Đang hoạt động
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                                      Tạm tắt
                                    </span>
                                  )}

                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-50 text-[#e11d48]">
                                    {v.discount_type === 'percent'
                                      ? `Giảm ${v.discount_value}% (tối đa ${formatVND(v.max_discount || 500000)})`
                                      : `Giảm ${formatVND(v.discount_value)}`}
                                  </span>
                                </div>

                                <p className="text-sm font-bold text-slate-900">{v.title}</p>
                                {v.description && (
                                  <p className="text-xs text-slate-500 line-clamp-1">
                                    {v.description}
                                  </p>
                                )}

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 pt-0.5">
                                  <span>
                                    Đơn tối thiểu:{' '}
                                    <strong className="text-slate-800">
                                      {formatVND(v.min_order_value || 0)}
                                    </strong>
                                  </span>
                                  <span>
                                    HSD:{' '}
                                    <strong className="text-slate-800">
                                      {v.end_date || 'Không giới hạn'}
                                    </strong>
                                  </span>
                                  <span>
                                    Đã dùng:{' '}
                                    <strong className="text-[#7c3aed]">
                                      {v.used_count || 0}
                                      {v.usage_limit > 0 ? ` / ${v.usage_limit}` : ' (∞)'}
                                    </strong>
                                  </span>
                                </div>

                                {v.usage_limit > 0 && (
                                  <div className="w-full max-w-xs h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[#7c3aed]"
                                      style={{ width: `${usagePct}%` }}
                                    />
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => void handleToggleVoucherStatus(v)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                                    v.status === 'active'
                                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                  }`}
                                >
                                  {v.status === 'active' ? 'Tạm tắt' : 'Bật lại'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => startEditVoucher(v)}
                                  title="Sửa Voucher"
                                  className="p-1.5 rounded-lg text-[#7c3aed] hover:bg-violet-50"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteVoucher(v)}
                                  title="Xóa Voucher"
                                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ================================================================= */}
          {/* 7. QUẢN TRỊ VIÊN: QUẢN LÝ TÀI KHOẢN NGƯỜNG DÙNG                   */}
          {/* ================================================================= */}
          {activeSection === 'admin_users' && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-violet-600 block mb-1">
                  QUẢN TRỊ NGƯỜI DÙNG & PHÂN QUYỀN
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Quản lý Tài khoản Người dùng ({users.length})
                </h2>
              </div>

              <div className="bg-white rounded-2xl border border-violet-100 overflow-x-auto shadow-sm">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-violet-50/40 text-slate-500 text-xs uppercase border-b border-violet-100">
                      <th className="py-3 px-4">Người dùng</th>
                      <th className="py-3 px-4">Vai trò</th>
                      <th className="py-3 px-4">Trạng thái</th>
                      <th className="py-3 px-4 text-right">Thao tác</th>
                    </tr>
                  </thead>
                    <tbody className="divide-y divide-violet-50">
                      {users.map((u) => (
                        <tr key={u._id} className="hover:bg-violet-50/30">
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-800">{u.full_name}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                u.role === 'admin'
                                  ? 'bg-violet-50 text-violet-700 border border-violet-200/60'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {u.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                u.status === 'active'
                                  ? 'bg-teal-50 text-teal-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {u.status === 'active' ? 'Đang hoạt động' : 'Đã khóa'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right space-x-1">
                            <button
                              onClick={() => handleToggleUserStatus(u)}
                              className="p-1.5 rounded-lg text-violet-600 hover:bg-violet-50"
                            >
                              {u.status === 'active' ? (
                                <Lock className="w-4 h-4" />
                              ) : (
                                <Unlock className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
              </div>
            </div>
          )}
            </div>
          </div>
        </main>

        {/* Footer tông tím lavender sáng thanh lịch hài hòa với ShopMart */}
        {roleMode === 'customer' ? (
          <footer className="bg-white text-slate-700 border-t border-violet-100 mt-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#9333ea] text-white flex items-center justify-center shadow-sm">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-black text-base text-[#6d28d9] block leading-none">
                      ShopMini
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Siêu thị công nghệ đa danh mục
                    </span>
                  </div>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Hệ thống bán lẻ thiết bị công nghệ chính hãng: Laptop, Điện thoại, Màn hình, Gaming Gear & phụ kiện thông minh với dịch vụ giao nhanh 2 giờ.
                </p>
                <div className="space-y-1.5 text-slate-700 font-medium">
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#7c3aed]" />
                    <span>
                      Tổng đài miễn phí: <strong className="text-slate-900">1900 8888</strong>
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#7c3aed]" />
                    <span>cskh@shopmini.vn</span>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-extrabold text-[#1e1b4b] text-xs uppercase tracking-wider">
                  Danh mục nổi bật
                </h4>
                <ul className="space-y-2 text-slate-700">
                  {categoryTree.slice(0, 5).map((cat) => (
                    <li key={cat._id}>
                      <button
                        type="button"
                        onClick={() => selectSingleCategory(cat._id)}
                        className="hover:text-[#7c3aed] transition font-medium"
                      >
                        {cat.name} ({cat.product_count})
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-extrabold text-[#1e1b4b] text-xs uppercase tracking-wider">
                  Chính sách & Hỗ trợ
                </h4>
                <ul className="space-y-2 text-slate-700">
                  <li>Chính sách bảo hành chính hãng 24 tháng</li>
                  <li>Chính sách hoàn hàng / đổi trả trong 7 ngày</li>
                  <li>Hướng dẫn mua trả góp 0% lãi suất</li>
                  <li>Giao hàng hỏa tốc 2 giờ nội thành</li>
                  <li>Bảo mật thông tin khách hàng</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-extrabold text-[#1e1b4b] text-xs uppercase tracking-wider">
                  Hệ thống Showroom
                </h4>
                <div className="space-y-2 text-slate-700 leading-relaxed">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#7c3aed] shrink-0 mt-0.5" />
                    <span>Showroom 1: 128 Nguyễn Thị Minh Khai, Quận 3, TP. HCM</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#7c3aed] shrink-0 mt-0.5" />
                    <span>Showroom 2: 245 Cầu Giấy, Quận Cầu Giấy, Hà Nội</span>
                  </p>
                  <p className="text-[11px] text-slate-500 pt-1">
                    Giờ mở cửa: 08:00 – 21:30 (Tất cả các ngày trong tuần)
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#4c1d95] via-[#6d28d9] to-[#7c3aed] text-violet-100 py-3.5 px-4 sm:px-6">
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]">
                <p>© 2026 ShopMini. Tất cả các quyền được bảo lưu.</p>
                <div className="flex items-center gap-3 font-semibold text-white">
                  <span>Thanh toán an toàn</span>
                  <span>•</span>
                  <span>Hàng chính hãng 100%</span>
                </div>
              </div>
            </div>
          </footer>
        ) : (
          <footer className="bg-white border-t border-slate-200 py-3.5 px-6 text-xs text-slate-500 flex items-center justify-between">
            <span>© 2026 ShopMini — Hệ thống Quản trị Đa Danh Mục</span>
            <span>Phiên bản 2.0</span>
          </footer>
        )}
      </div>

      {/* ===================================================================== */}
      {/* DRAWER GIỎ HÀNG & ĐẶT MUA (Chọn số lượng, Nhập SĐT & Địa chỉ)         */}
      {/* ===================================================================== */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#1e1b4b]/30 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl border-l border-violet-100">
            <div className="px-6 py-4 bg-violet-50/70 border-b border-violet-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-violet-600" />
                <h3 className="font-bold text-slate-800 text-base">
                  Đặt mua & Giỏ hàng ({totalCartItems})
                </h3>
              </div>
              <button
                onClick={() => setCartDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <ShoppingCart className="w-12 h-12 text-violet-200 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600">Giỏ hàng đang trống</p>
                  <p className="text-xs text-slate-400">
                    Hãy bấm &ldquo;Chọn mua&rdquo; trên sản phẩm bạn yêu thích nhé!
                  </p>
                </div>
              ) : (
                <>
                  {/* Thanh tiến trình Miễn phí vận chuyển chuẩn Web TMĐT */}
                  <div
                    className={`p-3 rounded-2xl border text-xs space-y-1.5 ${
                      totalCartAmount >= FREE_SHIP_THRESHOLD
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                        : 'bg-violet-50/70 border-violet-200 text-violet-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <Truck className="w-4 h-4 shrink-0" />
                      {totalCartAmount >= FREE_SHIP_THRESHOLD ? (
                        <span>Chúc mừng! Đơn hàng được MIỄN PHÍ GIAO NHANH 2H 🎉</span>
                      ) : (
                        <span>
                          Mua thêm {formatVND(FREE_SHIP_THRESHOLD - totalCartAmount)} để được miễn
                          phí ship!
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 rounded-full bg-white/80 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          totalCartAmount >= FREE_SHIP_THRESHOLD ? 'bg-emerald-500' : 'bg-[#7c3aed]'
                        }`}
                        style={{
                          width: `${Math.min(100, Math.round((totalCartAmount / FREE_SHIP_THRESHOLD) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Danh sách sản phẩm & Chọn số lượng mua */}
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
                      1. Sản phẩm trong giỏ ({totalCartItems})
                    </p>
                    {cart.map(({ product, quantity }) => (
                      <div
                        key={product._id}
                        className="flex items-start gap-3 p-3 rounded-2xl border border-violet-100 bg-violet-50/20"
                      >
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-violet-100"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-slate-800 line-clamp-1">
                              {product.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product._id)}
                              className="text-slate-400 hover:text-rose-500 p-0.5"
                              title="Xóa khỏi giỏ"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs font-extrabold text-violet-600 mt-0.5">
                            {formatVND(product.price)}{' '}
                            <span className="text-[11px] font-normal text-slate-400">
                              (Kho: {product.stock})
                            </span>
                          </p>

                          <div className="flex items-center justify-between mt-2.5">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateCartQty(product._id, -1)}
                                className="w-7 h-7 rounded-lg border border-violet-200 bg-white flex items-center justify-center text-slate-600 hover:bg-violet-50"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                max={product.stock}
                                value={quantity}
                                onChange={(e) => setCartDirectQty(product._id, e.target.value)}
                                className="w-12 h-7 text-center text-xs font-bold border border-violet-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                              />
                              <button
                                type="button"
                                onClick={() => updateCartQty(product._id, 1)}
                                className="w-7 h-7 rounded-lg border border-violet-200 bg-white flex items-center justify-center text-slate-600 hover:bg-violet-50"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-xs font-bold text-slate-700">
                              {formatVND(product.price * quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Mã giảm giá / Voucher gọn nhẹ trong giỏ */}
                  <div className="space-y-2 pt-3 border-t border-violet-100">
                    <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-[#7c3aed]" />
                      <span>Mã giảm giá có sẵn:</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABLE_VOUCHERS.map((v) => (
                        <button
                          key={v.code}
                          type="button"
                          onClick={() => applyVoucherCode(v.code)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                            appliedVoucher?.code === v.code
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                              : 'bg-violet-50/70 text-violet-700 border-violet-200/80 hover:bg-violet-100'
                          }`}
                          title={v.label}
                        >
                          {v.code}
                        </button>
                      ))}
                      {appliedVoucher && (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedVoucher(null);
                            setVoucherInput('');
                            setVoucherError('');
                          }}
                          className="px-2 py-1 rounded-lg text-[11px] font-semibold text-rose-500 hover:bg-rose-50"
                        >
                          Gỡ mã
                        </button>
                      )}
                    </div>
                    {appliedVoucher && (
                      <p className="text-[11px] font-semibold text-emerald-700">
                        ✓ Đã áp dụng {appliedVoucher.code}: giảm {formatVND(voucherDiscount)}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-violet-100 bg-violet-50/40 space-y-3">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Tạm tính ({totalCartItems} sản phẩm):</span>
                    <span className="font-semibold">{formatVND(totalCartAmount)}</span>
                  </div>
                  {voucherDiscount > 0 && (
                    <div className="flex items-center justify-between text-rose-600">
                      <span>Giảm giá ({appliedVoucher?.code}):</span>
                      <span className="font-bold">-{formatVND(voucherDiscount)}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-200">
                  <span className="font-bold text-slate-800">Tạm tính thanh toán:</span>
                  <span className="text-lg font-extrabold text-[#dc2626]">
                    {formatVND(Math.max(0, totalCartAmount - voucherDiscount))}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!currentUser) {
                      setCartDrawerOpen(false);
                      setRequireAuthModalOpen(true);
                      return;
                    }
                    setCartDrawerOpen(false);
                    setRoleMode('customer');
                    setActiveSection('checkout_view');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-3 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-extrabold text-sm transition shadow-md shadow-violet-600/20 flex items-center justify-center gap-2"
                >
                  <span>Tiến hành đặt hàng</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* DRAWER YÊU THÍCH (WISHLIST)                                           */}
      {/* ===================================================================== */}
      {wishlistDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#1e1b4b]/30 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl border-l border-rose-100">
            <div className="px-6 py-4 bg-rose-50/60 border-b border-rose-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
                <h3 className="font-bold text-slate-800 text-base">
                  Sản phẩm Yêu thích ({wishlistProducts.length})
                </h3>
              </div>
              <button
                onClick={() => setWishlistDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {wishlistProducts.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <Heart className="w-12 h-12 text-rose-200 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600">
                    Chưa có sản phẩm yêu thích nào
                  </p>
                  <p className="text-xs text-slate-400">
                    Hãy bấm biểu tượng trái tim ❤️ trên các sản phẩm bạn thích để lưu lại xem sau!
                  </p>
                </div>
              ) : (
                wishlistProducts.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-start gap-3 p-3 rounded-2xl border border-slate-200/80 hover:border-violet-200 bg-white shadow-sm"
                  >
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      onClick={() => {
                        setWishlistDrawerOpen(false);
                        openProductDetail(item._id);
                      }}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 cursor-pointer border border-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          onClick={() => {
                            setWishlistDrawerOpen(false);
                            openProductDetail(item._id);
                          }}
                          className="text-xs font-bold text-slate-800 hover:text-violet-600 line-clamp-2 cursor-pointer"
                        >
                          {item.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item)}
                          title="Bỏ yêu thích"
                          className="text-rose-400 hover:text-rose-600 p-0.5 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs font-extrabold text-violet-600 mt-1">
                        {formatVND(item.price)}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2">
                        <button
                          type="button"
                          onClick={() => addToCart(item, 1, false)}
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-violet-50 text-violet-700 border border-violet-200 text-[11px] font-bold hover:bg-violet-100 transition inline-flex items-center justify-center gap-1"
                        >
                          <ShoppingCart className="w-3 h-3" />
                          <span>Thêm giỏ</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setWishlistDrawerOpen(false);
                            addToCart(item, 1, true);
                          }}
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#7c3aed] text-white text-[11px] font-bold hover:bg-[#6d28d9] transition inline-flex items-center justify-center gap-1"
                        >
                          <Zap className="w-3 h-3" />
                          <span>Mua ngay</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: XEM CHI TIẾT SẢN PHẨM (PHONG CÁCH ĐIỆN MÁY XANH)            */}
      {/* ===================================================================== */}
      {detailModalOpen && (
        <div
          onClick={() => setDetailModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-start justify-center p-1.5 sm:p-3 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#f2f4f7] rounded-2xl max-w-7xl w-[98vw] xl:w-[94vw] overflow-hidden shadow-2xl border border-slate-200 my-1.5 sm:my-3"
          >
            {/* Thanh Breadcrumb & Đóng chuẩn Điện Máy Xanh */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-white border-b border-slate-200 sticky top-0 z-20">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setDetailModalOpen(false);
                    navigateSection('overview');
                  }}
                  className="hover:text-[#7c3aed] font-medium shrink-0"
                >
                  Trang chủ
                </button>
                {selectedProduct?.categories?.[0] && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <button
                      type="button"
                      onClick={() => {
                        setDetailModalOpen(false);
                        selectSingleCategory(selectedProduct.categories![0]._id);
                      }}
                      className="hover:text-[#7c3aed] font-medium truncate max-w-[140px] sm:max-w-[200px]"
                    >
                      {selectedProduct.categories[0].name}
                    </button>
                  </>
                )}
                {selectedProduct && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block" />
                    <span className="font-semibold text-slate-800 truncate hidden sm:block">
                      {selectedProduct.name}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setDetailModalOpen(false)}
                aria-label="Đóng chi tiết sản phẩm"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetail || !selectedProduct ? (
              <div className="p-16 text-center text-slate-500 text-sm bg-white">
                Đang tải thông tin chi tiết sản phẩm...
              </div>
            ) : (
              (() => {
                const detailDiscount =
                  selectedProduct.original_price &&
                  selectedProduct.original_price > selectedProduct.price
                    ? Math.round(
                        ((selectedProduct.original_price - selectedProduct.price) /
                          selectedProduct.original_price) *
                          100
                      )
                    : 0;
                const detailSavings =
                  selectedProduct.original_price &&
                  selectedProduct.original_price > selectedProduct.price
                    ? selectedProduct.original_price - selectedProduct.price
                    : 0;
                const totalRevs = productReviews.length;
                const computedAvg =
                  totalRevs > 0
                    ? Number(
                        (
                          productReviews.reduce((sum, r) => sum + r.rating, 0) / totalRevs
                        ).toFixed(1)
                      )
                    : 0;
                const filteredReviews =
                  reviewStarFilter === 'all'
                    ? productReviews
                    : productReviews.filter((r) => r.rating === reviewStarFilter);

                const SPEC_LABELS: Record<string, string> = {
                  brand: 'Thương hiệu',
                  cpu: 'Vi xử lý (CPU)',
                  chip: 'Chip xử lý',
                  ram: 'Bộ nhớ RAM',
                  storage: 'Ổ cứng / Bộ nhớ trong',
                  ram_storage: 'RAM & Bộ nhớ',
                  display: 'Màn hình',
                  panel: 'Tấm nền màn hình',
                  refresh_rate: 'Tần số quét',
                  color: 'Độ phủ màu',
                  battery: 'Pin / Thời lượng',
                  connectivity: 'Kết nối',
                  weight: 'Trọng lượng',
                  switch: 'Loại Switch',
                  layout: 'Bố cục phím',
                  case: 'Chất liệu vỏ',
                  sensor: 'Cảm biến',
                  polling_rate: 'Tần số phản hồi',
                  material: 'Chất liệu',
                  armrest: 'Kê tay',
                  max_load: 'Tải trọng tối đa',
                  size: 'Kích thước',
                  water_resistance: 'Kháng nước',
                  angle: 'Góc công thái học',
                  anc: 'Chống ồn chủ động',
                  audio: 'Âm thanh',
                  motor: 'Động cơ',
                  height_range: 'Chiều cao điều chỉnh',
                };

                const eligibleOrderForReview = currentUser
                  ? (ordersData?.orders || []).find((ord) => {
                      const isMine =
                        ord.user_id === currentUser._id ||
                        (ord.customer_email &&
                          ord.customer_email.toLowerCase() === currentUser.email.toLowerCase());
                      if (!isMine || ord.status !== 'delivered') return false;
                      const hasItem = ord.items?.some(
                        (it) => it.product_id === selectedProduct._id
                      );
                      if (!hasItem) return false;
                      const win = getOrderReviewWindow(ord);
                      if (!win.canReview) return false;
                      const already = productReviews.some(
                        (r) => r.order_id === ord._id && r.product_id === selectedProduct._id
                      );
                      return !already;
                    })
                  : undefined;

                return (
                  <div className="max-h-[91vh] overflow-y-auto">
                    {/* Header tên sản phẩm & sao đánh giá toàn chiều rộng kiểu Điện Máy Xanh */}
                    <div className="bg-white px-5 sm:px-8 py-4 border-b border-slate-200/80">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1.5">
                          <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
                            {selectedProduct.name}
                          </h2>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                            <button
                              type="button"
                              onClick={() =>
                                reviewsSectionRef.current?.scrollIntoView({
                                  behavior: 'smooth',
                                  block: 'start',
                                })
                              }
                              className="inline-flex items-center gap-1 hover:underline"
                            >
                              <div className="inline-flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`w-3.5 h-3.5 ${
                                      s <= Math.round(computedAvg || 5)
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-200'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="font-bold text-[#7c3aed] ml-0.5">
                                {totalRevs > 0
                                  ? `${computedAvg.toFixed(1)} (${totalRevs} đánh giá)`
                                  : 'Chưa có đánh giá'}
                              </span>
                            </button>
                            <span className="text-slate-300">|</span>
                            <span className="font-mono text-slate-600">
                              Mã SP: <strong className="text-slate-800">{selectedProduct.sku}</strong>
                            </span>
                            <span className="text-slate-300">|</span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                selectedProduct.stock > 0 ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              <PackageCheck className="w-3.5 h-3.5" />
                              {selectedProduct.stock > 0
                                ? `Sẵn hàng (${selectedProduct.stock})`
                                : 'Tạm hết hàng'}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleWishlist(selectedProduct)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition shrink-0 ${
                            wishlistIds.includes(selectedProduct._id)
                              ? 'bg-rose-50 text-rose-600 border-rose-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-rose-500 hover:border-rose-200'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              wishlistIds.includes(selectedProduct._id)
                                ? 'fill-rose-500 text-rose-500'
                                : ''
                            }`}
                          />
                          <span>
                            {wishlistIds.includes(selectedProduct._id) ? 'Đã thích' : 'Yêu thích'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Bố cục 2 cột đặc trưng Điện Máy Xanh: Trái 7 cột / Phải 5 cột */}
                    <div className="p-5 sm:p-7 space-y-6">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* CỘT TRÁI (7 CỘT): Ảnh lớn + Cam kết DMX + Thông số & Mô tả + Đánh giá */}
                        <div className="lg:col-span-7 space-y-5">
                          {/* Khung trưng bày ảnh sản phẩm chuẩn DMX */}
                          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3">
                            <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
                              <img
                                src={selectedProduct.thumbnail}
                                alt={selectedProduct.name}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                {detailDiscount > 0 && (
                                  <span className="px-2.5 py-1 rounded-lg bg-[#d0021c] text-white text-xs font-extrabold shadow-sm">
                                    Giảm {detailDiscount}%
                                  </span>
                                )}
                                <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-900 text-xs font-extrabold shadow-sm">
                                  Trả góp 0%
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-[#7c3aed] text-white text-xs font-bold shadow-sm">
                                  Chính hãng 100%
                                </span>
                              </div>
                              {selectedProduct.attributes?.brand && (
                                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 text-slate-800 text-xs font-extrabold border border-slate-200 shadow-sm">
                                  {selectedProduct.attributes.brand}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-semibold text-slate-500 pt-1">
                              <span className="inline-flex items-center gap-1 text-[#7c3aed]">
                                <ImageIcon className="w-3.5 h-3.5" /> Hình ảnh sản phẩm thực tế
                              </span>
                              <span>•</span>
                              <span>Nguyên hộp chính hãng</span>
                              <span>•</span>
                              <span>Kiểm tra hàng trước khi thanh toán</span>
                            </div>
                          </div>

                          {/* Khung "ShopMini cam kết" */}
                          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-3.5">
                            <h4 className="text-sm font-extrabold text-slate-900">
                              ShopMini cam kết
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs text-slate-700">
                              <div className="flex items-start gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-violet-50 text-[#7c3aed] border border-violet-200 flex items-center justify-center shrink-0">
                                  <RotateCcw className="w-4 h-4" />
                                </div>
                                <p className="leading-relaxed">
                                  <strong>Hoàn hàng / Đổi trả 7 ngày</strong> miễn phí nếu lỗi kỹ
                                  thuật, hư hỏng vận chuyển, giao sai hoặc không đúng mô tả.
                                </p>
                              </div>
                              <div className="flex items-start gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-violet-50 text-[#7c3aed] border border-violet-200 flex items-center justify-center shrink-0">
                                  <ShieldCheck className="w-4 h-4" />
                                </div>
                                <p className="leading-relaxed">
                                  <strong>Bảo hành chính hãng 2 năm</strong> tại các trung tâm bảo
                                  hành hãng, hỗ trợ bảo hành điện tử.
                                </p>
                              </div>
                              <div className="flex items-start gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-violet-50 text-[#7c3aed] border border-violet-200 flex items-center justify-center shrink-0">
                                  <Package className="w-4 h-4" />
                                </div>
                                <p className="leading-relaxed">
                                  <strong>Bộ sản phẩm gồm:</strong> Hộp máy, Sách hướng dẫn, Cáp và
                                  phụ kiện tiêu chuẩn từ nhà sản xuất.
                                </p>
                              </div>
                              <div className="flex items-start gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-violet-50 text-[#7c3aed] border border-violet-200 flex items-center justify-center shrink-0">
                                  <Truck className="w-4 h-4" />
                                </div>
                                <p className="leading-relaxed">
                                  <strong>Giao nhanh tận nhà 2 giờ</strong> nội thành, hỗ trợ cài
                                  đặt phần mềm cơ bản miễn phí.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Khung 2 Tab: Thông số kỹ thuật | Thông tin sản phẩm */}
                          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70 p-1.5 gap-1.5">
                              <button
                                type="button"
                                onClick={() => setDetailInfoTab('specs')}
                                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition ${
                                  detailInfoTab === 'specs'
                                    ? 'bg-[#7c3aed] text-white shadow-sm'
                                    : 'text-slate-600 hover:bg-white'
                                }`}
                              >
                                Thông số kỹ thuật
                              </button>
                              <button
                                type="button"
                                onClick={() => setDetailInfoTab('desc')}
                                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition ${
                                  detailInfoTab === 'desc'
                                    ? 'bg-[#7c3aed] text-white shadow-sm'
                                    : 'text-slate-600 hover:bg-white'
                                }`}
                              >
                                Thông tin sản phẩm
                              </button>
                            </div>

                            <div className="p-4 sm:p-5">
                              {detailInfoTab === 'specs' ? (
                                selectedProduct.attributes &&
                                Object.keys(selectedProduct.attributes).length > 0 ? (
                                  <div className="rounded-xl border border-slate-200/80 overflow-hidden text-xs">
                                    {Object.entries(selectedProduct.attributes).map(
                                      ([key, val], idx) => (
                                        <div
                                          key={key}
                                          className={`grid grid-cols-12 px-3.5 py-2.5 gap-2 ${
                                            idx % 2 === 0 ? 'bg-slate-50/90' : 'bg-white'
                                          }`}
                                        >
                                          <span className="col-span-5 font-semibold text-slate-600">
                                            {SPEC_LABELS[key] || key.toUpperCase()}
                                          </span>
                                          <span className="col-span-7 font-bold text-slate-900">
                                            {val}
                                          </span>
                                        </div>
                                      )
                                    )}
                                    <div className="grid grid-cols-12 px-3.5 py-2.5 gap-2 bg-slate-50/90 border-t border-slate-100">
                                      <span className="col-span-5 font-semibold text-slate-600">
                                        Mã kho (SKU)
                                      </span>
                                      <span className="col-span-7 font-mono font-bold text-slate-900">
                                        {selectedProduct.sku}
                                      </span>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-xs text-slate-500 italic">
                                    Thông số kỹ thuật đang được cập nhật.
                                  </p>
                                )
                              ) : (
                                <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                                  <p className="font-bold text-slate-900">
                                    Đặc điểm nổi bật của {selectedProduct.name}
                                  </p>
                                  <p>{selectedProduct.description}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Khung Đánh giá sản phẩm chuẩn Điện Máy Xanh */}
                          <div
                            ref={reviewsSectionRef}
                            className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4 scroll-mt-16"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                                <MessageSquare className="w-4 h-4 text-[#7c3aed]" />
                                <span>Đánh giá {selectedProduct.name}</span>
                              </h4>
                              {eligibleOrderForReview ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReviewTarget({
                                      order: eligibleOrderForReview,
                                      productId: selectedProduct._id,
                                      productName: selectedProduct.name,
                                      productThumbnail: selectedProduct.thumbnail,
                                    });
                                    setReviewRating(5);
                                    setReviewComment('');
                                    setReviewError('');
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition shadow-sm"
                                >
                                  <Star className="w-3.5 h-3.5 fill-white text-white" />
                                  <span>Viết đánh giá ngay</span>
                                </button>
                              ) : null}
                            </div>

                            {totalRevs > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 p-4 rounded-xl bg-amber-50/40 border border-amber-200/70">
                                <div className="sm:col-span-4 flex flex-col items-center justify-center sm:border-r border-amber-200/70 sm:pr-4">
                                  <div className="text-3xl font-extrabold text-amber-500 leading-none">
                                    {computedAvg.toFixed(1)}
                                    <span className="text-sm font-semibold text-slate-400">
                                      /5
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-0.5 my-2">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                      <Star
                                        key={s}
                                        className={`w-4 h-4 ${
                                          s <= Math.round(computedAvg)
                                            ? 'fill-amber-400 text-amber-400'
                                            : 'text-slate-200'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-[11px] font-semibold text-slate-600 text-center">
                                    {totalRevs} đánh giá đã mua hàng
                                  </span>
                                </div>

                                <div className="sm:col-span-8 space-y-1.5">
                                  {([5, 4, 3, 2, 1] as const).map((starLevel) => {
                                    const count = productReviews.filter(
                                      (r) => r.rating === starLevel
                                    ).length;
                                    const pct =
                                      totalRevs > 0 ? Math.round((count / totalRevs) * 100) : 0;
                                    return (
                                      <button
                                        key={starLevel}
                                        type="button"
                                        onClick={() =>
                                          setReviewStarFilter((prev) =>
                                            prev === starLevel ? 'all' : starLevel
                                          )
                                        }
                                        className="w-full flex items-center gap-2 text-xs hover:opacity-80 transition"
                                      >
                                        <span className="w-9 text-left font-bold text-slate-700 inline-flex items-center gap-0.5 shrink-0">
                                          {starLevel}
                                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                        </span>
                                        <div className="flex-1 h-2 rounded-full bg-slate-200/70 overflow-hidden">
                                          <div
                                            className="h-full rounded-full bg-amber-400 transition-all"
                                            style={{ width: `${pct}%` }}
                                          />
                                        </div>
                                        <span className="w-12 text-right text-[11px] font-bold text-[#7c3aed] shrink-0">
                                          {pct}%
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {totalRevs > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setReviewStarFilter('all')}
                                  className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                                    reviewStarFilter === 'all'
                                      ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                                      : 'bg-white text-slate-600 border-slate-200 hover:border-[#7c3aed]'
                                  }`}
                                >
                                  Tất cả ({totalRevs})
                                </button>
                                {([5, 4, 3, 2, 1] as const).map((starLevel) => {
                                  const cnt = productReviews.filter(
                                    (r) => r.rating === starLevel
                                  ).length;
                                  return (
                                    <button
                                      key={starLevel}
                                      type="button"
                                      onClick={() => setReviewStarFilter(starLevel)}
                                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1 ${
                                        reviewStarFilter === starLevel
                                          ? 'bg-amber-500 text-white border-amber-500'
                                          : 'bg-white text-slate-600 border-slate-200 hover:border-amber-400'
                                      }`}
                                    >
                                      <span>{starLevel} ★</span>
                                      <span className="opacity-80">({cnt})</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {totalRevs === 0 ? (
                              <div className="p-5 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-1">
                                <p className="text-xs font-bold text-slate-700">
                                  Chưa có đánh giá nào cho sản phẩm này
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  Khách hàng đã mua và nhận hàng thành công có thể gửi đánh giá
                                  trong vòng 30 ngày.
                                </p>
                              </div>
                            ) : filteredReviews.length === 0 ? (
                              <p className="text-xs text-slate-500 italic text-center py-3">
                                Không có đánh giá nào ở mức {reviewStarFilter} sao.
                              </p>
                            ) : (
                              <div className="divide-y divide-slate-100">
                                {filteredReviews.map((rev) => (
                                  <div key={rev._id} className="py-3.5 first:pt-1 last:pb-0 space-y-1.5 text-xs">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <div className="w-7 h-7 rounded-full bg-[#7c3aed] text-white font-bold text-xs flex items-center justify-center shrink-0">
                                          {(rev.customer_name || 'K').trim().charAt(0).toUpperCase()}
                                        </div>
                                        <span className="font-bold text-slate-900">
                                          {rev.customer_name}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-[11px]">
                                          <CheckCircle2 className="w-3.5 h-3.5" />
                                          Đã mua tại ShopMini ({rev.order_code})
                                        </span>
                                      </div>
                                      <span className="text-[11px] text-slate-400">
                                        {new Date(rev.created_at).toLocaleDateString('vi-VN')}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-0.5 pl-9">
                                      {[1, 2, 3, 4, 5].map((s) => (
                                        <Star
                                          key={s}
                                          className={`w-3.5 h-3.5 ${
                                            s <= rev.rating
                                              ? 'fill-amber-400 text-amber-400'
                                              : 'text-slate-200'
                                          }`}
                                        />
                                      ))}
                                    </div>
                                    <p className="text-slate-700 leading-relaxed pl-9">
                                      {rev.comment}
                                    </p>
                                    {rev.admin_reply && (
                                      <div className="ml-9 mt-2 p-2.5 rounded-xl bg-violet-50/80 border border-violet-200/80 text-xs">
                                        <span className="font-bold text-[#6d28d9] inline-flex items-center gap-1 mb-0.5">
                                          <BadgeCheck className="w-3.5 h-3.5" />
                                          Phản hồi từ ShopMini
                                        </span>
                                        <p className="text-slate-700 leading-relaxed">
                                          {rev.admin_reply}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* CỘT PHẢI (5 CỘT — STICKY): Giá Online Rẻ Quá + Hộp Khuyến mãi 1-2-3 + Nút Cam MUA NGAY */}
                        {/* CỘT PHẢI (5 CỘT — STICKY): Giá Online Rẻ Quá + Hộp Khuyến mãi 1-2-3 + Nút Cam MUA NGAY */}
                        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-16">
                          {/* Khung Giá Ưu Đãi ShopMini */}
                          <div className="rounded-2xl overflow-hidden border border-violet-200 bg-white shadow-sm">
                            <div className="px-4 py-2.5 bg-gradient-to-r from-[#7c3aed] to-[#5b21b6] text-white flex items-center justify-between gap-2">
                              <span className="text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5">
                                <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
                                Giá Ưu Đãi Online ShopMini
                              </span>
                              <span className="text-[11px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded-md">
                                {flashHours}:{flashMins}:{flashSecs}
                              </span>
                            </div>

                            <div className="p-4 space-y-2">
                              <div className="flex items-baseline flex-wrap gap-2">
                                <span className="text-2xl sm:text-3xl font-extrabold text-[#d0021c] tracking-tight">
                                  {formatVND(selectedProduct.price)}
                                </span>
                                {selectedProduct.original_price &&
                                  selectedProduct.original_price > selectedProduct.price && (
                                    <>
                                      <span className="text-sm text-slate-400 line-through">
                                        {formatVND(selectedProduct.original_price)}
                                      </span>
                                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-[#d0021c] text-xs font-extrabold">
                                        -
                                        {Math.round(
                                          ((selectedProduct.original_price - selectedProduct.price) /
                                            selectedProduct.original_price) *
                                            100
                                        )}
                                        %
                                      </span>
                                    </>
                                  )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                <span
                                  className={`px-2 py-0.5 rounded-full font-bold ${
                                    selectedProduct.stock > 0
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}
                                >
                                  {selectedProduct.stock > 0
                                    ? `Còn hàng (${selectedProduct.stock} sản phẩm)`
                                    : 'Tạm hết hàng'}
                                </span>
                                <span className="text-slate-500">• Đã bao gồm VAT</span>
                              </div>
                            </div>
                          </div>

                          <div className="rounded-2xl overflow-hidden border border-violet-100 bg-white shadow-sm">
                            <div className="px-4 py-2.5 bg-violet-50/70 border-b border-violet-100">
                              <p className="text-xs font-extrabold text-[#4c1d95] uppercase flex items-center gap-1.5">
                                <Ticket className="w-4 h-4 text-[#7c3aed]" />
                                <span>Ưu đãi & Mã giảm giá đang áp dụng</span>
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Đồng bộ tự động từ hệ thống Voucher ShopMini (bấm mã để sao chép)
                              </p>
                            </div>
                            <div className="p-4 space-y-2.5 text-xs text-slate-700">
                              {AVAILABLE_VOUCHERS.slice(0, 4).map((v, vIdx) => (
                                <div key={`dtl-vch-${v.code}`} className="flex items-start gap-2.5">
                                  <span className="w-5 h-5 rounded-full bg-[#7c3aed] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                    {vIdx + 1}
                                  </span>
                                  <p className="leading-relaxed">
                                    Mã{' '}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard?.writeText(v.code).catch(() => {});
                                        setVoucherInput(v.code);
                                        showNotice(`Đã sao chép mã giảm giá ${v.code}!`);
                                      }}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-violet-50 border border-dashed border-[#7c3aed] text-[#6d28d9] font-mono font-extrabold hover:bg-violet-100 transition"
                                    >
                                      <span>{v.code}</span>
                                      <Copy className="w-3 h-3 opacity-70" />
                                    </button>{' '}
                                    — {v.label} (đơn từ {formatVND(v.minOrder)}).
                                  </p>
                                </div>
                              ))}
                              <div className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-[#7c3aed] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                  {Math.min(AVAILABLE_VOUCHERS.length, 4) + 1}
                                </span>
                                <p className="leading-relaxed">
                                  <strong>Miễn phí giao hàng toàn quốc</strong> đơn từ 500.000₫ &
                                  hỗ trợ cài đặt, vệ sinh máy miễn phí 12 tháng.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Đa đường dẫn phân cấp Cha -> Con của sản phẩm (điểm nhấn NoSQL Đa danh mục) */}
                          <div className="rounded-2xl p-4 border border-violet-200/80 bg-violet-50/40 shadow-sm space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4c1d95] flex items-center gap-1.5">
                                <FolderTree className="w-3.5 h-3.5 text-[#7c3aed]" />
                                <span>
                                  Xuất hiện trên {selectedProduct.categories?.length || 0} danh mục (Đa đường dẫn):
                                </span>
                              </span>
                              {(selectedProduct.categories?.length || 0) >= 2 && (
                                <span className="px-2 py-0.5 rounded-full bg-[#7c3aed] text-white text-[10px] font-bold">
                                  Đa danh mục
                                </span>
                              )}
                            </div>

                            <div className="space-y-1.5">
                              {getProductCategoryPaths(selectedProduct).map((pathChain, pIdx) => (
                                <div
                                  key={`${selectedProduct._id}_path_${pIdx}`}
                                  className="flex flex-wrap items-center gap-1 text-[11px] bg-white px-2.5 py-1.5 rounded-xl border border-violet-100"
                                >
                                  <Tag className="w-3 h-3 text-[#7c3aed] shrink-0 mr-0.5" />
                                  {pathChain.map((node, nIdx) => (
                                    <React.Fragment key={node._id}>
                                      {nIdx > 0 && (
                                        <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setDetailModalOpen(false);
                                          selectSingleCategory(node._id);
                                        }}
                                        className={`hover:underline transition ${
                                          nIdx === pathChain.length - 1
                                            ? 'font-bold text-[#7c3aed]'
                                            : 'font-semibold text-slate-600 hover:text-[#7c3aed]'
                                        }`}
                                      >
                                        {node.name}
                                      </button>
                                    </React.Fragment>
                                  ))}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Chọn số lượng & Bộ nút MUA NGAY (Cam DMX) + THÊM GIỎ (Xanh DMX) */}
                          <div className="rounded-2xl p-4 border border-slate-200 bg-white shadow-sm space-y-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-700">Chọn số lượng mua:</span>
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setDetailQuantity((q) => Math.max(1, q - 1))}
                                  className="w-7 h-7 rounded-lg border border-slate-300 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <input
                                  type="number"
                                  min={1}
                                  max={selectedProduct.stock}
                                  value={detailQuantity}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    setDetailQuantity(
                                      isNaN(val) || val < 1
                                        ? 1
                                        : Math.min(selectedProduct.stock || 99, val)
                                    );
                                  }}
                                  className="w-12 h-7 text-center text-xs font-bold border border-slate-300 rounded-lg bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDetailQuantity((q) =>
                                      Math.min(selectedProduct.stock || 99, q + 1)
                                    )
                                  }
                                  className="w-7 h-7 rounded-lg border border-slate-300 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* Nút MUA NGAY đồng bộ tông Tím ShopMini */}
                            <button
                              type="button"
                              onClick={() => {
                                addToCart(selectedProduct, detailQuantity, true);
                                setDetailModalOpen(false);
                              }}
                              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] hover:from-[#6d28d9] hover:to-[#5b21b6] text-white transition shadow-md shadow-violet-500/25 flex flex-col items-center justify-center"
                            >
                              <span className="text-sm font-extrabold uppercase tracking-wide flex items-center gap-1.5">
                                <Zap className="w-4 h-4 fill-white" />
                                MUA NGAY ({formatVND(selectedProduct.price * detailQuantity)})
                              </span>
                              <span className="text-[11px] font-medium text-violet-100 mt-0.5">
                                Giao tận nơi nhanh 2H hoặc nhận tại Showroom
                              </span>
                            </button>

                            {/* 2 nút phụ bên dưới */}
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => addToCart(selectedProduct, detailQuantity, false)}
                                className="py-2.5 px-3 rounded-xl bg-white text-[#7c3aed] border-2 border-[#7c3aed] hover:bg-violet-50 font-extrabold text-xs transition flex items-center justify-center gap-1.5"
                              >
                                <ShoppingCart className="w-4 h-4 shrink-0" />
                                <span>THÊM VÀO GIỎ</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  reviewsSectionRef.current?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'start',
                                  })
                                }
                                className="py-2.5 px-3 rounded-xl bg-amber-50/70 text-amber-800 border-2 border-amber-400 hover:bg-amber-100 font-extrabold text-xs transition flex items-center justify-center gap-1.5"
                              >
                                <Star className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
                                <span>ĐÁNH GIÁ ({totalRevs})</span>
                              </button>
                            </div>

                            <p className="text-center text-xs text-slate-500 pt-1">
                              Gọi đặt mua{' '}
                              <strong className="text-[#7c3aed]">1900 8888</strong> (7:30 – 22:00)
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Sản phẩm tương tự cùng danh mục */}
                      {relatedProducts.length > 0 && (
                        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-3.5">
                          <h4 className="text-sm font-extrabold text-slate-900">
                            Sản phẩm tương tự cùng danh mục
                          </h4>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {relatedProducts.map((rel) => (
                              <div
                                key={rel._id}
                                onClick={() => openProductDetail(rel._id)}
                                className="p-3 rounded-xl border border-slate-200/80 hover:border-[#7c3aed] hover:shadow-md cursor-pointer transition space-y-2 bg-white group"
                              >
                                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-50">
                                  <img
                                    src={rel.thumbnail}
                                    alt={rel.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                  />
                                </div>
                                <p className="text-xs font-bold text-slate-800 group-hover:text-[#7c3aed] line-clamp-2 min-h-[2rem]">
                                  {rel.name}
                                </p>
                                <p className="text-xs font-extrabold text-[#d0021c]">
                                  {formatVND(rel.price)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1B: ĐÁNH GIÁ SẢN PHẨM (TRONG VÒNG 1 THÁNG SAU KHI GIAO HÀNG)    */}
      {/* ===================================================================== */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 bg-[#1e1b4b]/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-violet-100 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-violet-100">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                <span>Đánh giá Sản phẩm</span>
              </h3>
              <button
                onClick={() => setReviewTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-violet-50/50 border border-violet-100">
              <img
                src={reviewTarget.productThumbnail}
                alt={reviewTarget.productName}
                className="w-12 h-12 rounded-lg object-cover shrink-0 border border-violet-100"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 line-clamp-1">
                  {reviewTarget.productName}
                </p>
                <p className="text-[11px] text-violet-700 font-medium">
                  Đơn hàng: {reviewTarget.order.order_code} • Đã giao thành công
                </p>
              </div>
            </div>

            {reviewError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {reviewError}
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Mức độ hài lòng của bạn ({reviewRating}/5 sao):
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= reviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200 hover:text-amber-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nhận xét chi tiết <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Chia sẻ trải nghiệm thực tế của bạn về chất lượng sản phẩm và dịch vụ giao hàng..."
                  className="w-full px-3 py-2 rounded-xl border border-violet-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    'Sản phẩm chính hãng, đóng gói cẩn thận!',
                    'Giao hàng rất nhanh, chất lượng tuyệt vời.',
                    'Đúng mô tả, rất đáng tiền.',
                  ].map((quickText) => (
                    <button
                      type="button"
                      key={quickText}
                      onClick={() => setReviewComment(quickText)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200/70 hover:bg-violet-100 transition"
                    >
                      + {quickText}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#7c3aed] text-white text-xs sm:text-sm font-bold hover:bg-[#6d28d9] transition shadow-sm disabled:opacity-60"
                >
                  {submittingReview ? 'Đang gửi...' : 'Gửi Đánh giá'}
                </button>
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="py-2.5 px-4 rounded-xl border border-violet-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL YÊU CẦU ĐĂNG NHẬP / ĐĂNG KÝ TRƯỚC KHI MUA HÀNG                  */}
      {/* ===================================================================== */}
      {requireAuthModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1e1b4b]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-violet-100 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    Yêu cầu Đăng nhập để Mua hàng
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Bảo vệ đơn hàng & theo dõi vận chuyển của bạn
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRequireAuthModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-violet-50/70 border border-violet-100 text-xs text-slate-700 leading-relaxed">
              Để có thể <strong>chọn mua sản phẩm</strong>, <strong>lưu lịch sử đơn hàng</strong>, theo dõi tiến trình giao hàng và đánh giá sản phẩm, bạn cần <strong>đăng nhập tài khoản</strong> hoặc <strong>đăng ký tài khoản mới</strong> nếu chưa có.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  setRequireAuthModalOpen(false);
                  router.push('/login');
                }}
                className="py-2.5 px-4 rounded-xl bg-[#7c3aed] text-white font-bold text-xs sm:text-sm hover:bg-[#6d28d9] transition flex items-center justify-center gap-2 shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                <span>Đăng nhập ngay</span>
              </button>
              <button
                onClick={() => {
                  setRequireAuthModalOpen(false);
                  router.push('/register');
                }}
                className="py-2.5 px-4 rounded-xl bg-white text-violet-700 border border-violet-200 font-bold text-xs sm:text-sm hover:bg-violet-50 transition flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Đăng ký tài khoản</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: ĐĂNG NHẬP & ĐĂNG KÝ TÀI KHOẢN                                */}
      {/* ===================================================================== */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1e1b4b]/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-violet-100 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#7c3aed] text-white flex items-center justify-center">
                  {authTab === 'login' ? (
                    <LogIn className="w-5 h-5" />
                  ) : (
                    <UserPlus className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">
                    {authTab === 'login'
                      ? authRedirectAdmin
                        ? 'Đăng nhập Quản trị viên'
                        : 'Đăng nhập Tài khoản'
                      : 'Đăng ký Tài khoản Mới'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {authTab === 'login'
                      ? authRedirectAdmin
                        ? 'Vui lòng dùng tài khoản Admin để vào trang Quản lý'
                        : 'Đăng nhập để mua sắm và theo dõi đơn hàng'
                      : 'Tạo tài khoản khách hàng miễn phí trong 10 giây'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chuyển Tab Đăng nhập / Đăng ký */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-violet-50 border border-violet-100 mb-4 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError('');
                }}
                className={`py-2 rounded-lg transition ${
                  authTab === 'login'
                    ? 'bg-white text-violet-700 shadow-sm'
                    : 'text-slate-500 hover:text-violet-700'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthRedirectAdmin(false);
                  setAuthError('');
                }}
                className={`py-2 rounded-lg transition ${
                  authTab === 'register'
                    ? 'bg-white text-violet-700 shadow-sm'
                    : 'text-slate-500 hover:text-violet-700'
                }`}
              >
                Đăng ký tài khoản
              </button>
            </div>

            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {authError}
              </div>
            )}

            {authTab === 'login' ? (
              <>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email đăng nhập <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="nhapemail@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mật khẩu <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Nhập mật khẩu..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#7c3aed] text-white font-semibold text-sm hover:bg-[#6d28d9] transition disabled:opacity-60"
                  >
                    {authLoading ? 'Đang đăng nhập...' : 'Đăng nhập ngay'}
                  </button>
                </form>

                <div className="mt-4 pt-3 border-t border-violet-50 space-y-2 text-xs text-slate-500">
                  <p className="font-semibold text-slate-600">Chọn nhanh tài khoản mẫu để thử:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail('hoang.le@gmail.com');
                        setLoginPassword('customer123');
                        setAuthRedirectAdmin(false);
                        setAuthError('');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-violet-50 text-violet-700 border border-violet-200/70 hover:bg-violet-100 font-semibold transition"
                    >
                      👤 Khách hàng mẫu
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail('admin@danosql-shop.vn');
                        setLoginPassword('admin123');
                        setAuthError('');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 font-semibold transition"
                    >
                      🛡️ Quản trị viên (Admin)
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Họ và tên <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    placeholder="VD: Nguyễn Minh Anh"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="minhanh@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mật khẩu (tối thiểu 6 ký tự) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Nhập mật khẩu..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nhập lại mật khẩu <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Xác nhận lại mật khẩu..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#7c3aed] text-white font-semibold text-sm hover:bg-[#6d28d9] transition disabled:opacity-60"
                >
                  {authLoading ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: BẢNG PHÂN QUYỀN CHỨC NĂNG HỆ THỐNG                           */}
      {/* ===================================================================== */}
      {roleInfoModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1e1b4b]/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 border border-violet-100 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-violet-100 mb-4">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-violet-600" />
                <span>Phân quyền Chức năng Hệ thống (Khách hàng & Quản trị viên)</span>
              </h3>
              <button
                onClick={() => setRoleInfoModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-violet-50/60 border border-violet-100 space-y-2">
                <p className="font-bold text-violet-900 text-sm">1. Quản trị viên (Admin)</p>
                <ul className="space-y-1.5 text-slate-600">
                  <li>• Đăng nhập hệ thống quản trị</li>
                  <li>• Quản lý danh mục sản phẩm (Thêm, Sửa, Xóa)</li>
                  <li>• Quản lý danh mục Cha và danh mục Con</li>
                  <li>• Quản lý sản phẩm (Thêm, Sửa, Xóa)</li>
                  <li>• Gán 1 sản phẩm vào nhiều danh mục cùng lúc</li>
                  <li>• Tìm kiếm và lọc sản phẩm</li>
                  <li>• Quản lý tài khoản người dùng</li>
                  <li>• Thống kê số lượng sản phẩm và danh mục</li>
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
                <p className="font-bold text-slate-800 text-sm">2. Khách hàng (Customer)</p>
                <ul className="space-y-1.5 text-slate-600">
                  <li>• Xem trang chủ & sản phẩm nổi bật</li>
                  <li>• Xem danh sách danh mục (Cây Cha - Con)</li>
                  <li>• Xem danh sách sản phẩm & Giỏ hàng</li>
                  <li>• Lọc sản phẩm theo từng danh mục</li>
                  <li>• Tìm kiếm sản phẩm theo từ khóa / SKU</li>
                  <li>• Xem chi tiết sản phẩm & thông số kỹ thuật</li>
                  <li>• Xem sản phẩm kết hợp nhiều danh mục khác nhau</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: KHÁCH HÀNG HỦY ĐƠN HÀNG & CHỌN LÝ DO                         */}
      {/* ===================================================================== */}
      {cancelOrderTarget && (
        <div className="fixed inset-0 z-50 bg-[#1e1b4b]/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-violet-100 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-violet-100">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  Xác nhận Hủy đơn hàng
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Mã đơn <strong className="text-violet-700">{cancelOrderTarget.order_code}</strong> •{' '}
                  {cancelOrderTarget.total_quantity} sản phẩm •{' '}
                  <strong className="text-slate-800">
                    {formatVND(cancelOrderTarget.total_amount)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancelOrderTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cancelError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {cancelError}
              </div>
            )}

            <form onSubmit={handleCustomerCancelOrder} className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">
                  Vui lòng chọn lý do bạn muốn hủy đơn hàng <span className="text-rose-500">*</span>
                </p>
                <div className="space-y-2">
                  {CANCEL_ORDER_REASONS.map((reason) => {
                    const checked = cancelReason === reason;
                    return (
                      <label
                        key={reason}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition ${
                          checked
                            ? 'bg-violet-50/80 border-violet-400 text-violet-900 font-semibold'
                            : 'bg-slate-50/60 border-slate-200/80 text-slate-700 hover:border-violet-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="cancel_order_reason"
                          value={reason}
                          checked={checked}
                          onChange={() => {
                            setCancelReason(reason);
                            if (cancelError) setCancelError('');
                          }}
                          className="mt-0.5 text-violet-600 focus:ring-[#7c3aed]"
                        />
                        <span>{reason}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {cancelReason === 'Lý do khác' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nhập lý do cụ thể <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={cancelCustomReason}
                    onChange={(e) => {
                      setCancelCustomReason(e.target.value);
                      if (cancelError) setCancelError('');
                    }}
                    placeholder="VD: Tôi muốn đổi sang màu khác hoặc đặt lại vào dịp khác..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCancelOrderTarget(null)}
                  disabled={cancellingOrder}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50 transition"
                >
                  Giữ lại đơn hàng
                </button>
                <button
                  type="submit"
                  disabled={cancellingOrder}
                  className="px-4 py-2.5 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 transition shadow-sm disabled:opacity-60"
                >
                  {cancellingOrder ? 'Đang hủy đơn...' : 'Xác nhận hủy đơn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ===================================================================== */}
      {/* MODAL ADMIN: BÀN GIAO VẬN CHUYỂN & CẤP MÃ VẬN ĐƠN                     */}
      {/* ===================================================================== */}
      {dispatchOrderTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 bg-[#7c3aed] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                <div>
                  <h3 className="font-extrabold text-sm">Bàn giao Đơn vị Vận chuyển</h3>
                  <p className="text-[11px] text-violet-100">
                    Đơn hàng {dispatchOrderTarget.order_code} • {dispatchOrderTarget.customer_name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDispatchOrderTarget(null)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmDispatch} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Chọn Đơn vị vận chuyển *
                </label>
                <select
                  value={dispatchCarrier}
                  onChange={(e) => {
                    const nextCarrier = e.target.value;
                    setDispatchCarrier(nextCarrier);
                    const pfx = nextCarrier.toLowerCase().includes('ghn')
                      ? 'GHN'
                      : nextCarrier.toLowerCase().includes('viettel')
                      ? 'VTP'
                      : nextCarrier.toLowerCase().includes('ghtk')
                      ? 'GHTK'
                      : nextCarrier.toLowerCase().includes('showroom')
                      ? 'PICKUP'
                      : 'DMM2H';
                    setDispatchTracking(`${pfx}-${Math.floor(100000 + Math.random() * 900000)}`);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800"
                >
                  <option value="ShopMini Express 2H">ShopMini Express 2H (Nội bộ)</option>
                  <option value="Giao Hàng Nhanh (GHN)">Giao Hàng Nhanh (GHN)</option>
                  <option value="Viettel Post">Viettel Post</option>
                  <option value="Giao Hàng Tiết Kiệm (GHTK)">Giao Hàng Tiết Kiệm (GHTK)</option>
                  <option value="Nhận tại Showroom ShopMini">Nhận tại Showroom ShopMini</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mã vận đơn (tự sinh, có thể chỉnh sửa) *
                </label>
                <input
                  type="text"
                  required
                  value={dispatchTracking}
                  onChange={(e) => setDispatchTracking(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-mono text-xs sm:text-sm font-bold text-[#7c3aed]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Thời gian giao dự kiến
                </label>
                <input
                  type="text"
                  value={dispatchEta}
                  onChange={(e) => setDispatchEta(e.target.value)}
                  placeholder="VD: Dự kiến giao trong 2 giờ nội thành"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDispatchOrderTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={dispatchBusy}
                  className="px-4 py-2 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {dispatchBusy ? 'Đang cập nhật...' : 'Xác nhận Bàn giao'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL ADMIN: HỦY ĐƠN HÀNG CÓ LÝ DO RÕ RÀNG                            */}
      {/* ===================================================================== */}
      {adminCancelTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 bg-[#e11d48] text-white flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm">Xác nhận Hủy đơn hàng (Admin)</h3>
                <p className="text-[11px] text-rose-100">
                  Mã đơn: {adminCancelTarget.order_code} • Tồn kho sẽ được hoàn lại tự động
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdminCancelTarget(null)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmAdminCancel} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Lý do hủy đơn *
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {[
                    'Không liên hệ được khách hàng xác nhận đơn',
                    'Khách hàng yêu cầu hủy đơn',
                    'Sản phẩm tạm hết hàng trong kho',
                    'Giao hàng thất bại — hoàn kho',
                  ].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setAdminCancelReason(r)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                        adminCancelReason === r
                          ? 'bg-rose-50 text-[#e11d48] border-rose-300'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  required
                  value={adminCancelReason}
                  onChange={(e) => setAdminCancelReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAdminCancelTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={adminCancelBusy}
                  className="px-4 py-2 rounded-xl bg-[#e11d48] hover:bg-rose-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {adminCancelBusy ? 'Đang hủy đơn...' : 'Xác nhận Hủy & Hoàn kho'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL KHÁCH HÀNG: YÊU CẦU HOÀN HÀNG / ĐỔI TRẢ (CHÍNH SÁCH 7 NGÀY)     */}
      {/* ===================================================================== */}
      {returnOrderTarget && (
        <div className="fixed inset-0 z-50 bg-[#1e1b4b]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-violet-200">
            <div className="px-5 py-4 bg-gradient-to-r from-[#6d28d9] to-[#7c3aed] text-white flex items-center justify-between sticky top-0 z-10">
              <div>
                <h3 className="font-extrabold text-sm sm:text-base flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" />
                  <span>Yêu cầu Hoàn hàng / Đổi trả</span>
                </h3>
                <p className="text-[11px] text-violet-100 mt-0.5">
                  Đơn hàng {returnOrderTarget.order_code} • Gửi yêu cầu trong vòng 7 ngày kể từ khi nhận hàng
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReturnOrderTarget(null)}
                className="p-1.5 rounded-lg hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReturnRequest} className="p-5 space-y-4 text-xs sm:text-sm">
              {returnError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{returnError}</span>
                </div>
              )}

              {/* Khối Chính sách & 6 Điều kiện chấp nhận hoàn hàng */}
              <div className="rounded-2xl border border-violet-200 bg-violet-50/60 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowReturnPolicyDetail((prev) => !prev)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-violet-100/60 transition"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#7c3aed] shrink-0" />
                    <span className="text-xs font-extrabold text-[#4c1d95]">
                      Chính sách & 6 Điều kiện chấp nhận hoàn hàng tại ShopMini (7 ngày)
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-[#7c3aed] inline-flex items-center gap-1 shrink-0">
                    <span>{showReturnPolicyDetail ? 'Thu gọn' : 'Xem chi tiết'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        showReturnPolicyDetail ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {showReturnPolicyDetail && (
                  <div className="px-4 pb-4 space-y-3 border-t border-violet-200/70 pt-3 bg-white/85 text-xs">
                    {/* Bảng 6 điều kiện chính */}
                    <div className="overflow-x-auto rounded-xl border border-violet-100">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr className="bg-violet-50 text-[#4c1d95] font-bold border-b border-violet-100">
                            <th className="py-2 px-2.5 w-10 text-center">STT</th>
                            <th className="py-2 px-2.5 w-36">Điều kiện</th>
                            <th className="py-2 px-2.5">Quy định áp dụng</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-violet-50">
                          {RETURN_POLICY_CONDITIONS.map((cond) => (
                            <tr key={cond.stt} className="bg-white">
                              <td className="py-1.5 px-2.5 text-center font-bold text-[#7c3aed]">
                                {cond.stt}
                              </td>
                              <td className="py-1.5 px-2.5 font-bold text-slate-800">
                                {cond.title}
                              </td>
                              <td className="py-1.5 px-2.5 text-slate-600">{cond.rule}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* 2 cột: Được xem xét chấp nhận vs Không đủ điều kiện */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                        <p className="text-[11px] font-extrabold text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Được xem xét chấp nhận</span>
                        </p>
                        <ul className="space-y-1 text-[11px] text-emerald-950">
                          {RETURN_ORDER_REASONS.map((r) => (
                            <li key={r.title} className="leading-snug">
                              • <strong>{r.title}:</strong> {r.example.replace(/^VD:\s*/, '')}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 space-y-1.5">
                        <p className="text-[11px] font-extrabold text-rose-800 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>Không đủ điều kiện thông thường</span>
                        </p>
                        <ul className="space-y-1 text-[11px] text-rose-950">
                          {RETURN_INELIGIBLE_CASES.map((item) => (
                            <li key={item} className="leading-snug">
                              • {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 1. Chọn sản phẩm cần hoàn trong đơn */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-800">
                    1. Chọn sản phẩm cần hoàn trong đơn ({returnSelectedItemIds.length}/
                    {returnOrderTarget.items.length}) *
                  </label>
                </div>
                <div className="space-y-1.5">
                  {returnOrderTarget.items.map((item, idx) => {
                    const checked = returnSelectedItemIds.includes(item.product_id);
                    return (
                      <label
                        key={`${item.product_id}_${idx}`}
                        className={`flex items-center justify-between gap-2.5 p-2 rounded-xl border cursor-pointer text-xs transition ${
                          checked
                            ? 'bg-white border-[#7c3aed] shadow-2xs'
                            : 'bg-white/60 border-slate-200 hover:border-violet-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setReturnSelectedItemIds((prev) =>
                                prev.includes(item.product_id)
                                  ? prev.filter((id) => id !== item.product_id)
                                  : [...prev, item.product_id]
                              )
                            }
                            className="accent-[#7c3aed]"
                          />
                          <img
                            src={item.thumbnail}
                            alt={item.product_name}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <span className="font-semibold text-slate-800 truncate">
                            {item.product_name}
                          </span>
                        </div>
                        <span className="text-slate-500 font-semibold shrink-0">
                          x{item.quantity}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 2. Chọn hình thức xử lý */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-800">
                  2. Hình thức hỗ trợ mong muốn *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setReturnRefundMethod('exchange_new')}
                    className={`p-3 rounded-xl border text-left transition ${
                      returnRefundMethod === 'exchange_new'
                        ? 'bg-violet-50 border-[#7c3aed] ring-1 ring-violet-400/50'
                        : 'bg-white border-slate-200 hover:border-violet-200'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-slate-900">Đổi mới 1 đổi 1</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Giao máy mới nguyên seal, thu hồi hàng lỗi miễn phí
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReturnRefundMethod('bank_refund')}
                    className={`p-3 rounded-xl border text-left transition ${
                      returnRefundMethod === 'bank_refund'
                        ? 'bg-violet-50 border-[#7c3aed] ring-1 ring-violet-400/50'
                        : 'bg-white border-slate-200 hover:border-violet-200'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-slate-900">
                      Trả hàng & Hoàn tiền 100%
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Hoàn đủ {formatVND(returnOrderTarget.total_amount)} về tài khoản/ví
                    </p>
                  </button>
                </div>
              </div>

              {/* 3. Chọn 1 trong 5 trường hợp được xem xét chấp nhận */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-800">
                  3. Tình trạng sản phẩm / Lý do hoàn hàng *
                </label>
                <div className="space-y-1.5">
                  {RETURN_ORDER_REASONS.map((reasonObj) => (
                    <label
                      key={reasonObj.title}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer text-xs transition ${
                        returnReason === reasonObj.title
                          ? 'bg-violet-50 border-[#7c3aed] text-[#4c1d95]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-violet-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="return_reason"
                        checked={returnReason === reasonObj.title}
                        onChange={() => setReturnReason(reasonObj.title)}
                        className="mt-0.5 accent-[#7c3aed]"
                      />
                      <div>
                        <p className="font-bold text-slate-900">{reasonObj.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{reasonObj.example}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* 4. Kiểm tra điều kiện phụ kiện, hộp & cam kết */}
              <div className="p-3.5 rounded-xl bg-violet-50/50 border border-violet-200/80 space-y-2.5">
                <p className="text-xs font-bold text-[#4c1d95]">
                  4. Xác nhận tình trạng phụ kiện, bao bì & điều kiện hoàn hàng *
                </p>
                <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={returnHasFullAccessories}
                    onChange={(e) => setReturnHasFullAccessories(e.target.checked)}
                    className="mt-0.5 accent-[#7c3aed]"
                  />
                  <span>
                    <strong>Đầy đủ phụ kiện đi kèm:</strong> Tôi cam kết hoàn trả đầy đủ phụ kiện,
                    quà tặng đi kèm (nếu có) của sản phẩm.
                  </span>
                </label>
                <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={returnHasOriginalBox}
                    onChange={(e) => setReturnHasOriginalBox(e.target.checked)}
                    className="mt-0.5 accent-[#7c3aed]"
                  />
                  <span>
                    <strong>Hộp và bao bì:</strong> Sản phẩm còn đầy đủ hộp và bao bì nguyên vẹn
                    (ưu tiên đối với sản phẩm công nghệ).
                  </span>
                </label>
                <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={returnConfirmPolicy}
                    onChange={(e) => setReturnConfirmPolicy(e.target.checked)}
                    className="mt-0.5 accent-[#7c3aed]"
                  />
                  <span>
                    <strong>Cam kết điều kiện:</strong> Sản phẩm không thuộc diện đổi ý, không hư
                    hỏng do người dùng làm rơi/va đập và không có dấu hiệu can thiệp, sửa chữa trái
                    phép.
                  </span>
                </label>
              </div>

              {/* 5. Mô tả chi tiết & Bằng chứng ảnh / video */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    5. Mô tả chi tiết tình trạng sản phẩm
                  </label>
                  <textarea
                    rows={2}
                    value={returnDescription}
                    onChange={(e) => setReturnDescription(e.target.value)}
                    placeholder="VD: Máy không lên nguồn dù đã cắm sạc 30 phút, màn hình bị nứt góc phải khi mở hộp..."
                    className="w-full px-3 py-2 rounded-xl border border-violet-200 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500/35"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-violet-200/80 space-y-3">
                  <label className="block text-xs font-bold text-slate-800">
                    6. Bằng chứng tình trạng sản phẩm (Ảnh chụp hoặc Link Video khi cần)
                  </label>
                  <div className="flex items-center gap-3">
                    {returnEvidenceImage ? (
                      <div className="relative">
                        <img
                          src={returnEvidenceImage}
                          alt="Ảnh minh chứng"
                          className="w-16 h-16 rounded-xl object-cover border border-violet-200"
                        />
                        <button
                          type="button"
                          onClick={() => setReturnEvidenceImage('')}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-xs"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white border border-dashed border-violet-300 flex items-center justify-center text-violet-400 shrink-0">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}
                    <div className="space-y-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold cursor-pointer transition">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Tải ảnh chứng minh từ máy</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleReturnEvidenceUpload}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[11px] text-slate-500">
                        Hỗ trợ JPG, PNG, WEBP — giúp ShopMini duyệt nhanh hơn
                      </p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Hoặc dán Link Video mở hộp / quay lỗi (Google Drive, YouTube, TikTok...)
                    </label>
                    <input
                      type="url"
                      value={returnEvidenceVideoUrl}
                      onChange={(e) => setReturnEvidenceVideoUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-1.5 rounded-xl border border-violet-200 bg-white text-xs focus:outline-none focus:border-[#7c3aed]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReturnOrderTarget(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={submittingReturn}
                  className="px-5 py-2.5 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-extrabold shadow-sm disabled:opacity-50 transition"
                >
                  {submittingReturn ? 'Đang gửi yêu cầu...' : 'Gửi yêu cầu hoàn hàng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL ADMIN: TỪ CHỐI YÊU CẦU HOÀN HÀNG THEO CHÍNH SÁCH                */}
      {/* ===================================================================== */}
      {adminRejectReturnTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-4 bg-[#e11d48] text-white flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm">Từ chối yêu cầu hoàn hàng</h3>
                <p className="text-[11px] text-rose-100">
                  Mã đơn: {adminRejectReturnTarget.order_code} • Chọn lý do theo chính sách ShopMini
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdminRejectReturnTarget(null)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!adminRejectReturnNote.trim()) return;
                handleAdminReturnAction(
                  adminRejectReturnTarget,
                  'rejected',
                  adminRejectReturnNote
                );
              }}
              className="p-5 space-y-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-700">
                  Chọn nhanh trường hợp không đủ điều kiện:
                </p>
                <div className="space-y-1.5">
                  {RETURN_INELIGIBLE_CASES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAdminRejectReturnNote(preset)}
                      className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition ${
                        adminRejectReturnNote === preset
                          ? 'bg-rose-50 border-rose-400 text-rose-800 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-rose-300'
                      }`}
                    >
                      • {preset}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nội dung phản hồi gửi tới khách hàng *
                </label>
                <textarea
                  rows={2}
                  required
                  value={adminRejectReturnNote}
                  onChange={(e) => setAdminRejectReturnNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAdminRejectReturnTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={adminReturnActionBusyId === adminRejectReturnTarget._id}
                  className="px-4 py-2 rounded-xl bg-[#e11d48] hover:bg-rose-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  Xác nhận Từ chối
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* WIDGET TRỢ LÝ AI CHATBOT (RAG VECTOR DB + WORKERS AI LLAMA 3.3)       */}
      {/* ===================================================================== */}
      {roleMode === 'customer' && (
        <TechRagChatbot
          currentUser={currentUser}
          allProducts={products}
          onViewProduct={(productId) => openProductDetail(productId)}
          onAddToCart={(product, qty, openDrawer) => addToCart(product, qty, openDrawer)}
          onGoToOrders={() => navigateSection('orders_history_view')}
        />
      )}
    </div>
  );
}
