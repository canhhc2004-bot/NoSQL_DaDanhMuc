# Thông Số Kỹ Thuật & Dữ Liệu Thực Tế Của Dự Án (Điện Máy Mini)

> Dùng file này làm nguồn sự thật duy nhất (Single Source of Truth) khi viết Chương 2 và Chương 3.

## 1. Thông tin chung hệ thống
- **Tên hệ thống / Cửa hàng demo:** Điện Máy Mini
- **Đề tài:** Hệ thống quản lý danh mục sản phẩm đa danh mục cho trang thương mại điện tử sử dụng cơ sở dữ liệu NoSQL (MongoDB)
- **Địa chỉ triển khai trực tuyến (Production):** `https://dien-may-mini.pages.dev`
- **Cơ sở dữ liệu đám mây:** MongoDB Atlas (`Cluster0` — M0 Free Tier), tên database: `ecommerce_multicat_db`
- **Kiến trúc triển khai:** Full-stack trên Cloudflare Pages (Frontend Static Export + Backend Hono.js chạy qua Cloudflare Pages Functions tại `functions/api/[[route]].ts`)

## 2. Công nghệ sử dụng (Tech Stack)
- **Frontend:** Next.js (App Router, Static Export), React, TypeScript, Tailwind CSS, Lucide Icons
- **Backend API:** Hono.js (TypeScript) trên Cloudflare Workers / Pages Functions (`nodejs_compat` bật trong `wrangler.toml`)
- **Database Driver:** Official MongoDB Node.js Driver (`mongodb` v7.9.x) kết nối qua biến môi trường `MONGODB_URI`, sử dụng cơ chế **1 kết nối lazy `MongoClient` dùng chung cho mỗi HTTP Request** và tự động đóng trong middleware `finally` (`apps/api/src/db/mongoDataApi.ts`, `apps/api/src/index.ts`)
- **Công cụ kiểm thử & Nạp dữ liệu:** VS Code REST Client (`test-local.http`, `test-cloudflare.http`), script nạp dữ liệu `apps/api/database/seed-atlas.mjs` (hỗ trợ chế độ **Upsert an toàn** mặc định qua `npm run seed` và chế độ reset sạch qua `npm run seed -- --reset`)

## 3. Cấu trúc 5 Collection thực tế (`apps/api/src/types.ts`)

### 3.1. `categories` (`CategoryDocument`)
| Trường | Kiểu dữ liệu | Ghi chú |
| :--- | :--- | :--- |
| `_id` | `string` | Khóa chính định danh (VD: `cat_electronics`, `cat_laptops`) |
| `name` | `string` | Tên danh mục |
| `slug` | `string` | Chuỗi URL thân thiện |
| `description` | `string` | Mô tả danh mục |
| `parent_id` | `string \| null` | ID danh mục cha (`null` nếu là danh mục gốc cấp 0) |
| `ancestors` | `string[]` | Mảng ID các danh mục tổ tiên (phục vụ truy vấn cây phân cấp) |
| `level` | `number` | Cấp độ phân cấp (`0`: gốc, `1`: con, ...) |
| `icon` | `string` (tùy chọn) | Tên biểu tượng hiển thị |
| `status` | `'active' \| 'hidden'` | Trạng thái hiển thị |
| `created_at` | `string` (ISO 8601) | Thời điểm tạo |

- **Dữ liệu mẫu thực tế:** 4 danh mục gốc (`cat_electronics`, `cat_gaming`, `cat_office`, `cat_promotions`) và 9 danh mục con (`cat_laptops`, `cat_phones`, `cat_monitors`, `cat_audio`, `cat_wearables`, `cat_gaming_laptop`, `cat_gaming_accessories`, `cat_ergonomic`, `cat_desk_setup`).

### 3.2. `products` (`ProductDocument`)
| Trường | Kiểu dữ liệu | Ghi chú |
| :--- | :--- | :--- |
| `_id` | `string` | Khóa chính (VD: `prd_01` ... `prd_28`) |
| `name` | `string` | Tên sản phẩm (bắt buộc) |
| `slug` | `string` | Đường dẫn URL thân thiện |
| `sku` | `string` | Mã kho hàng |
| `price` | `number` | Giá bán thực tế (VNĐ) |
| `original_price` | `number` (tùy chọn) | Giá niêm yết gốc để tính % giảm giá |
| `stock` | `number` | Số lượng tồn kho |
| `category_ids` | `string[]` | **Mảng ID danh mục** — thể hiện quan hệ đa danh mục N–N (tối thiểu 1 phần tử) |
| `is_featured` | `boolean` | Đánh dấu sản phẩm nổi bật / Flash Sale |
| `status` | `'active' \| 'draft' \| 'out_of_stock'` | Trạng thái bán |
| `thumbnail` | `string` | URL ảnh hoặc Data URL JPEG đã nén (`<=720px`) |
| `description` | `string` | Mô tả chi tiết sản phẩm |
| `attributes` | `Record<string, string>` | Đối tượng thuộc tính kỹ thuật linh hoạt (Schema-less: `brand`, `cpu`, `ram`, `display`, `switch`, `battery`, `weight`...) |
| `created_at` | `string` (ISO 8601) | Thời điểm tạo |

### 3.3. `users` (`UserDocument`)
| Trường | Kiểu dữ liệu | Ghi chú |
| :--- | :--- | :--- |
| `_id` | `string` | Khóa chính (VD: `usr_admin_01`, `usr_cust_01`) |
| `full_name` | `string` | Họ và tên |
| `email` | `string` | Email đăng nhập (duy nhất) |
| `password_hash` | `string` | Mật khẩu (không trả ra ngoài ở API response) |
| `role` | `'admin' \| 'customer'` | Vai trò phân quyền |
| `status` | `'active' \| 'locked'` | Trạng thái hoạt động / khóa tài khoản |
| `avatar` | `string` (tùy chọn) | Ảnh đại diện |
| `created_at` | `string` (ISO 8601) | Thời điểm tạo |

- **Tài khoản mẫu:** Admin (`admin@danosql-shop.vn` / `admin123`), Khách hàng (`hoang.le@gmail.com` / `customer123`).

### 3.4. `orders` (`OrderDocument`)
| Trường | Kiểu dữ liệu | Ghi chú |
| :--- | :--- | :--- |
| `_id` | `string` | Khóa chính |
| `order_code` | `string` | Mã đơn hàng hiển thị |
| `user_id` | `string` (tùy chọn) | Tham chiếu tới `users._id` |
| `customer_email` | `string` (tùy chọn) | Email người đặt |
| `customer_name` | `string` | Tên người nhận |
| `customer_phone` | `string` | Số điện thoại người nhận |
| `customer_address` | `string` | Địa chỉ giao hàng |
| `items` | `OrderItem[]` | **Mảng nhúng (Embedded)** danh sách sản phẩm mua (`product_id`, `product_name`, `sku`, `price`, `quantity`, `thumbnail`) |
| `total_quantity` | `number` | Tổng số lượng sản phẩm |
| `total_amount` | `number` | Tổng giá trị đơn hàng (VNĐ) |
| `status` | `'pending' \| 'confirmed' \| 'shipping' \| 'delivered' \| 'cancelled'` | Trạng thái xử lý đơn hàng |
| `delivered_at` | `string` (tùy chọn) | Thời điểm giao thành công (tính hạn 30 ngày đánh giá) |
| `cancel_reason` | `string` (tùy chọn) | Lý do hủy đơn |
| `cancelled_by` | `'customer' \| 'admin'` (tùy chọn) | Bên thực hiện hủy đơn |
| `timeline` | `OrderTimelineEvent[]` | **Mảng nhúng (Embedded)** lịch sử thay đổi trạng thái (`status`, `label`, `note`, `updated_at`) |
| `created_at` | `string` (ISO 8601) | Thời điểm đặt đơn |

### 3.5. `reviews` (`ReviewDocument`)
| Trường | Kiểu dữ liệu | Ghi chú |
| :--- | :--- | :--- |
| `_id` | `string` | Khóa chính |
| `order_id` | `string` | Tham chiếu tới `orders._id` (đảm bảo đã mua hàng) |
| `order_code` | `string` | Mã đơn hàng tương ứng |
| `product_id` | `string` | Tham chiếu tới `products._id` |
| `customer_name` | `string` | Tên khách đánh giá |
| `customer_phone` | `string` | Số điện thoại khách |
| `rating` | `number` | Điểm sao từ 1 đến 5 |
| `comment` | `string` | Nội dung nhận xét |
| `created_at` | `string` (ISO 8601) | Thời điểm gửi đánh giá |

## 4. Danh sách API Endpoint chính (`apps/api/src/index.ts`)
- **Hệ thống:** `GET /api/health`, `POST /api/seed`
- **Xác thực:** `POST /api/auth/login`, `POST /api/auth/register`
- **Danh mục:** `GET /api/categories` (trả cả `categories` phẳng & `tree` cha–con kèm `product_count`), `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`
- **Sản phẩm:** `GET /api/products` (hỗ trợ `?q=`, `?category=`, `?categories=a,b&mode=any|all`, `?featured=true`, `?sort=`), `GET /api/products/:id` (kèm `reviews` và `related_products` chung danh mục), `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`
- **Đơn hàng:** `GET /api/orders`, `POST /api/orders` (tự trừ tồn kho), `PUT /api/orders/:id/status` (hỗ trợ hủy đơn có `cancel_reason` và hoàn tồn kho)
- **Đánh giá:** `POST /api/reviews` (kiểm tra trạng thái `delivered`, giới hạn 30 ngày, chống đánh giá trùng)
- **Người dùng:** `GET /api/users`, `PUT /api/users/:id`
- **Thống kê & Aggregation:** `GET /api/stats`, `GET /api/analytics/aggregation`

## 5. Các MongoDB Aggregation Pipeline thực tế (`apps/api/src/index.ts`)
1. **Thống kê đơn hàng & doanh thu theo trạng thái (`orders`):**
   - `$group` theo `_id: '$status'` với `order_count: { $sum: 1 }`, `total_quantity: { $sum: '$total_quantity' }`, `total_revenue: { $sum: '$total_amount' }` ➔ `$sort`.
   - Tính tách bạch: `delivered_revenue` (`delivered`), `pending_revenue` (`pending`/`confirmed`/`shipping`), `total_revenue` (`delivered_revenue + pending_revenue`, loại trừ `cancelled`).
2. **Thống kê sản phẩm, tồn kho và giá theo từng danh mục (`products`):**
   - `$unwind: '$category_ids'` ➔ `$group` theo `_id: '$category_ids'` (`product_count: $sum`, `total_stock: $sum`, `avg_price: $avg`, `max_price: $max`, `min_price: $min`) ➔ `$lookup` vào `categories` ➔ `$sort: { product_count: -1 }`.
3. **Top 5 sản phẩm được đánh giá cao nhất (`reviews`):**
   - `$group` theo `_id: '$product_id'` (`avg_rating: { $avg: '$rating' }`, `review_count: { $sum: 1 }`) ➔ `$lookup` vào `products` ➔ `$sort: { avg_rating: -1, review_count: -1 }` ➔ `$limit: 5`.
