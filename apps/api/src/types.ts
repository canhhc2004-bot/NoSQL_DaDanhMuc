export interface SavedShippingAddress {
  recipient_name: string;
  phone: string;
  address: string;
  updated_at: string;
}

export interface UserDocument {
  _id: string;
  full_name: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'customer';
  status: 'active' | 'locked';
  avatar?: string;
  default_phone?: string;
  default_address?: string;
  saved_addresses?: SavedShippingAddress[];
  deleted_addresses?: string[];
  created_at: string;
}

export interface CategoryDocument {
  _id: string;
  name: string;
  slug: string;
  description: string;
  parent_id: string | null;
  ancestors: string[];
  level: number;
  icon?: string;
  status: 'active' | 'hidden';
  created_at: string;
}

export interface CategoryTreeNode extends CategoryDocument {
  product_count: number;
  children: CategoryTreeNode[];
}

export interface ProductDocument {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  original_price?: number;
  stock: number;
  category_ids: string[];
  is_featured: boolean;
  status: 'active' | 'draft' | 'out_of_stock';
  thumbnail: string;
  description: string;
  attributes: Record<string, string>;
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

export interface OrderDocument {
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

export interface ReviewDocument {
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

export interface VoucherDocument {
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

export interface RagChunkDocument {
  _id: string;
  chunk_key: string;
  category:
    | 'brand'
    | 'multicat'
    | 'advantage'
    | 'benefit'
    | 'policy'
    | 'guide'
    | 'faq'
    | 'product';
  title: string;
  content: string;
  product_id?: string;
  product_slug?: string;
  category_ids?: string[];
  embedding_model: string;
  embedding_dim: number;
  embedding: number[];
  updated_at: string;
}

export interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatStoredMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  intent?: string;
  recommendedProducts?: unknown[];
  matchedOrders?: unknown[];
  suggestions?: string[];
  rag?: RagTraceInfo;
  createdAt: string;
}

export interface ChatHistoryDocument {
  _id: string;
  owner_key: string;
  user_id?: string;
  user_email?: string;
  customer_name?: string;
  session_id?: string;
  messages: ChatStoredMessage[];
  total_turns: number;
  updated_at: string;
  created_at: string;
}

export interface RagTraceChunk {
  chunk_key: string;
  category: string;
  title: string;
  score: number;
  product_slug?: string;
}

export interface RagTraceInfo {
  provider: string;
  embeddingModel: string;
  llmModel: string;
  embeddingDim: number;
  totalChunksIndexed: number;
  vectorBackend: string;
  retrievedChunks: RagTraceChunk[];
}

export interface AiBinding {
  run: (model: string, input: Record<string, unknown>) => Promise<unknown>;
}

export interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement;
  all: <T = Record<string, unknown>>() => Promise<{ results?: T[] }>;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  run: () => Promise<{ success?: boolean }>;
}

export interface D1DatabaseBinding {
  prepare: (query: string) => D1PreparedStatement;
  batch: (statements: D1PreparedStatement[]) => Promise<unknown[]>;
}

export interface Bindings {
  MONGODB_URI?: string;
  MONGODB_DATA_API_URL?: string;
  MONGODB_DATA_API_KEY?: string;
  MONGODB_DATA_SOURCE?: string;
  MONGODB_DATABASE?: string;
  AI?: AiBinding;
  BACKUP_DB?: D1DatabaseBinding;
  CF_EMBEDDING_MODEL?: string;
  CF_LLM_MODEL?: string;
  GEMINI_API_KEY?: string;
}
