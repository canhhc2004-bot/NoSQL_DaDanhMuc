export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  parent_id: string | null;
  parent_name?: string | null;
  ancestors: string[];
  level: number;
  icon?: string;
  status: 'active' | 'hidden';
  product_count: number;
  children?: Category[];
  created_at: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  original_price?: number;
  stock: number;
  category_ids: string[];
  categories?: Category[];
  is_featured: boolean;
  status: 'active' | 'draft' | 'out_of_stock';
  thumbnail: string;
  description: string;
  attributes: Record<string, string>;
  avg_rating?: number;
  review_count?: number;
  created_at: string;
}

export interface Review {
  _id: string;
  order_id: string;
  order_code: string;
  product_id: string;
  customer_name: string;
  customer_phone: string;
  rating: number;
  comment: string;
  status?: 'visible' | 'hidden';
  admin_reply?: string;
  admin_reply_at?: string;
  created_at: string;
}

export interface Voucher {
  _id: string;
  code: string;
  title: string;
  description?: string;
  discount_type: 'fixed' | 'percent';
  discount_value: number;
  max_discount?: number;
  min_order_value: number;
  usage_limit: number;
  used_count: number;
  start_date?: string;
  end_date?: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface SavedShippingAddress {
  recipient_name: string;
  phone: string;
  address: string;
  updated_at: string;
}

export interface User {
  _id: string;
  full_name: string;
  email: string;
  role: 'admin' | 'customer';
  status: 'active' | 'locked';
  avatar?: string;
  default_phone?: string;
  default_address?: string;
  saved_addresses?: SavedShippingAddress[];
  deleted_addresses?: string[];
  created_at: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';
export type ShippingMethod = 'express_2h' | 'standard' | 'store_pickup';
export type PaymentMethod = 'cod' | 'bank_qr' | 'ewallet';
export type ReturnRequestStatus = 'requested' | 'approved' | 'rejected' | 'refunded';
export type ReturnRefundMethod = 'exchange_new' | 'bank_refund';

export interface OrderReturnRequest {
  status: ReturnRequestStatus;
  reason: string;
  description?: string;
  refund_method: ReturnRefundMethod;
  selected_items?: {
    product_id: string;
    product_name: string;
    quantity: number;
  }[];
  has_full_accessories?: boolean;
  has_original_box?: boolean;
  evidence_image?: string;
  evidence_video_url?: string;
  requested_at: string;
  resolved_at?: string;
  admin_note?: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  sku: string;
  price: number;
  quantity: number;
  thumbnail: string;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  label: string;
  note: string;
  updated_at: string;
}

export interface Order {
  _id: string;
  order_code: string;
  user_id?: string;
  customer_email?: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  items: OrderItem[];
  total_quantity: number;
  subtotal?: number;
  shipping_fee?: number;
  voucher_code?: string;
  discount_amount?: number;
  total_amount: number;
  payment_method?: PaymentMethod;
  shipping_method?: ShippingMethod;
  shipping_carrier?: string;
  tracking_code?: string;
  estimated_delivery?: string;
  order_note?: string;
  status: OrderStatus;
  delivered_at?: string;
  customer_confirmed_received?: boolean;
  customer_received_at?: string;
  return_request?: OrderReturnRequest;
  cancel_reason?: string;
  cancelled_by?: 'customer' | 'admin';
  timeline: OrderTimelineEvent[];
  created_at: string;
}

export interface OrdersResponse {
  counts: {
    total: number;
    pending: number;
    confirmed: number;
    shipping: number;
    delivered: number;
    cancelled: number;
  };
  orders: Order[];
}

export interface StatsResponse {
  summary: {
    total_products: number;
    total_categories: number;
    root_categories: number;
    sub_categories: number;
    multi_category_products: number;
    featured_products: number;
    total_users: number;
    total_stock: number;
    total_inventory_value: number;
    total_orders?: number;
    pending_orders?: number;
    delivered_orders?: number;
    cancelled_orders?: number;
    delivered_revenue?: number;
    pending_revenue?: number;
    total_revenue?: number;
  };
  category_distribution: {
    _id: string;
    name: string;
    parent_name: string | null;
    level: number;
    product_count: number;
    direct_product_count: number;
    avg_price?: number;
  }[];
  aggregation_analytics?: {
    orders_by_status: {
      _id: OrderStatus;
      count: number;
      total_revenue: number;
    }[];
    top_rated_products: {
      product_id: string;
      product_name: string;
      avg_rating: number;
      review_count: number;
    }[];
  };
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

function notifyDbMode(mode: string | null) {
  if (!mode || typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent('danosql:db-mode', { detail: { mode } }));
  } catch {
    // ignore event error
  }
}

export async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const maxAttempts = 3;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options?.headers || {}),
        },
        cache: 'no-store',
      });

      const dbMode = res.headers.get('X-DB-Mode');
      if (dbMode) {
        notifyDbMode(dbMode);
      }

      // Nếu backend đã xác nhận đang ở chế độ dự phòng (fallback-readonly) và trả 503 cho thao tác ghi,
      // không retry vô ích mà hiển thị ngay thông báo rõ ràng cho người dùng.
      const isControlledFallback503 = res.status === 503 && dbMode === 'fallback-readonly';

      // Tự động thử lại tối đa 2 lần nếu Cloudflare Workers / Atlas tạm báo 502/503/504
      if (
        !isControlledFallback503 &&
        (res.status === 502 || res.status === 503 || res.status === 504) &&
        attempt < maxAttempts
      ) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        continue;
      }

      const rawText = await res.text();
      let data: { error?: string; code?: string; fallback_mode?: boolean } | null = null;
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
          continue;
        }
        throw new Error(
          `Máy chủ đang bận hoặc kết nối dữ liệu tạm gián đoạn (HTTP ${res.status}). Vui lòng thử lại sau vài giây!`
        );
      }

      if (data?.fallback_mode) {
        notifyDbMode('fallback-readonly');
      }

      if (!res.ok) {
        throw new Error(data?.error || `Đã xảy ra lỗi khi gọi API (HTTP ${res.status})`);
      }
      return data as T;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('Lỗi kết nối máy chủ');
      // Chỉ tự retry lỗi mạng tạm thời, không retry các lỗi nghiệp vụ 4xx hoặc thông báo fallback đã rõ ràng
      if (attempt < maxAttempts && /Failed to fetch|NetworkError|HTTP 50[234]/i.test(lastError.message)) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        continue;
      }
      throw lastError;
    }
  }

  throw lastError || new Error('Không thể kết nối tới máy chủ');
}

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
}
