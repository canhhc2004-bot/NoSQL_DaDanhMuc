# Mục Lục Chuẩn Báo Cáo Tốt Nghiệp & Định Hướng Từng Mục

> **Quy tắc bắt buộc:** Giữ đúng nguyên văn mã số và tên các chương/mục dưới đây khi viết báo cáo.

---

## CHƯƠNG 1. CƠ SỞ LÝ THUYẾT

### 1.1. Tổng quan về thương mại điện tử và bài toán đa danh mục
- **1.1.1. Khái niệm, đặc điểm thương mại điện tử và vai trò quản lý sản phẩm**
  - Khái niệm TMĐT (E-Commerce), đặc điểm nổi bật (không giới hạn không gian/thời gian, số hóa dữ liệu, cá nhân hóa trải nghiệm, tốc độ cập nhật lớn).
  - Vai trò sống còn của hệ thống quản lý danh mục và sản phẩm trong tìm kiếm, điều hướng, tăng tỷ lệ chuyển đổi và quản lý tồn kho.
- **1.1.2. Mô hình quản lý sản phẩm đa danh mục và danh mục phân cấp cha – con**
  - Hạn chế của mô hình truyền thống (1 sản phẩm chỉ thuộc 1 danh mục ➔ khó gắn đồng thời các nhãn như *Laptop*, *Gaming*, *Khuyến mãi*).
  - Bản chất mô hình **đa danh mục (N–N)** và **cây danh mục phân cấp cha – con** (mô hình *Parent Reference* kết hợp mảng *Materialized Path / Ancestors* `ancestors[]`, `level`).
  - Gợi ý minh họa: Sơ đồ cây danh mục Cha – Con (Mermaid) + Bảng so sánh mô hình đơn danh mục và đa danh mục.

### 1.2. Tổng quan về cơ sở dữ liệu SQL và NoSQL
- **1.2.1. Cơ sở dữ liệu quan hệ (SQL) và phi quan hệ (NoSQL)**
  - Bản chất RDBMS (lược đồ cố định, bảng–hàng–cột, chuẩn hóa, ACID, khóa ngoại & JOIN).
  - Bản chất NoSQL (lược đồ linh hoạt *Schema-less/Flexible Schema*, tối ưu mở rộng ngang, hiệu năng đọc/ghi cao cho dữ liệu bán cấu trúc).
- **1.2.2. Các mô hình cơ sở dữ liệu NoSQL**
  - Trình bày 4 mô hình chính: *Key-Value*, *Document-Oriented*, *Column-Family*, *Graph* kèm ví dụ thực tế (Redis, MongoDB, Cassandra, Neo4j).
- **1.2.3. So sánh SQL và NoSQL, lựa chọn phương án phù hợp**
  - Lập **Bảng so sánh SQL và NoSQL** (cấu trúc, lược đồ, quan hệ N–N, truy vấn, mở rộng, trường hợp sử dụng).
  - Lý giải thuyết phục vì sao bài toán TMĐT đa danh mục có thuộc tính sản phẩm động (`attributes` khác nhau giữa Laptop, Tai nghe, Ghế công thái học...) phù hợp với **Document-Oriented NoSQL (MongoDB)**.

### 1.3. Cơ sở lý thuyết về MongoDB
- **1.3.1. Đặc điểm và cấu trúc lưu trữ (Database, Collection, Document, BSON)**
  - So sánh ánh xạ khái niệm SQL vs MongoDB (Table ↔ Collection, Row ↔ Document, Column ↔ Field).
  - Giải thích định dạng nhị phân **BSON** và lợi ích về kiểu dữ liệu phong phú, mảng (`Array`), đối tượng lồng nhau (`Embedded Document`).
- **1.3.2. Tổ chức liên kết dữ liệu và các thao tác CRUD**
  - So sánh **Embedding (nhúng)** và **Referencing (tham chiếu)** — khi nào chọn nhúng (ví dụ `items`, `timeline` trong đơn hàng), khi nào chọn tham chiếu (ví dụ `category_ids[]` trong sản phẩm).
  - Trình bày nhóm thao tác CRUD (`insertOne`, `find`, `updateOne`, `deleteOne`) và các toán tử truy vấn mảng quan trọng (`$in`, `$all`).
- **1.3.3. Tổng quan về Aggregation Framework**
  - Khái niệm **Aggregation Pipeline** (xử lý dữ liệu qua chuỗi giai đoạn *stages*).
  - Giải thích các stage cốt lõi dùng trong đề tài: `$match`, `$unwind`, `$group`, `$lookup`, `$sort`, `$limit`, kèm tích lũy `$sum`, `$avg`, `$min`, `$max`.

---

## CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

### 2.1. Khảo sát và phân tích yêu cầu bài toán
- **2.1.1. Mô tả bài toán quản lý sản phẩm đa danh mục và mục tiêu hệ thống**
  - Bối cảnh cửa hàng thiết bị công nghệ **Điện Máy Mini** (đa ngành hàng: Điện tử, Gaming, Văn phòng, Khuyến mãi).
  - Mục tiêu: quản lý cây danh mục đa cấp, gán 1 sản phẩm vào nhiều danh mục, lọc kết hợp linh hoạt, hỗ trợ quy trình mua hàng/đánh giá và thống kê tự động bằng Aggregation.
- **2.1.2. Yêu cầu chức năng và phi chức năng**
  - Phân nhóm chức năng theo tác nhân: Khách vãng lai/Khách hàng (duyệt, lọc đa danh mục, giỏ hàng, đặt/hủy đơn có lý do, đánh giá trong 30 ngày sau giao hàng) và Quản trị viên (CRUD danh mục/sản phẩm, xử lý đơn hàng, quản lý tài khoản, xem thống kê Aggregation).
  - Yêu cầu phi chức năng: hiệu năng phản hồi, đồng bộ dữ liệu thời gian thực, bảo mật, khả năng mở rộng, giao diện responsive (PC/Mobile), vận hành tối ưu chi phí (Free Tier Cloud).
- **2.1.3. Vai trò của NoSQL trong hệ thống**
  - Lưu trữ thuộc tính kỹ thuật động (`attributes`) không cần tạo bảng phụ.
  - Biểu diễn quan hệ N–N trực tiếp qua mảng `category_ids[]` thay cho bảng trung gian `product_categories`.
  - Hỗ trợ cây phân cấp (`parent_id`, `ancestors[]`, `level`) và phân tích dữ liệu đa chiều bằng Aggregation Pipeline.

### 2.2. Lựa chọn mô hình triển khai, công nghệ và kiến trúc hệ thống
- **2.2.1. So sánh và lựa chọn mô hình cơ sở dữ liệu đám mây (MongoDB Atlas)**
  - So sánh 3 mô hình: Tập trung cục bộ (*On-premise*), Phân tán tự vận hành, và Đám mây (*DBaaS — MongoDB Atlas*).
  - Lý do chọn **MongoDB Atlas (Cluster M0 Cloud)**: sẵn sàng cao, tự động sao lưu, bảo mật kết nối TLS/IP Whitelist, đồng bộ 1 nguồn dữ liệu duy nhất cho cả môi trường phát triển cục bộ và môi trường sản phẩm online.
- **2.2.2. Lựa chọn công nghệ xây dựng (Next.js, Hono.js, MongoDB, Cloudflare)**
  - Trình bày bảng công nghệ và vai trò từng thành phần: Frontend (**Next.js / React / Tailwind CSS**), Backend API (**Hono.js** chạy trên **Cloudflare Pages Functions**), Cơ sở dữ liệu (**MongoDB Atlas** qua **Official MongoDB Node.js Driver v7** với `nodejs_compat`).
- **2.2.3. Kiến trúc tổng thể và luồng xử lý nghiệp vụ chính**
  - Vẽ sơ đồ kiến trúc tổng thể (Client Browser ➔ Cloudflare Pages Static UI & Edge Functions Hono API ➔ MongoDB Atlas Cluster0).
  - Mô tả 2–3 luồng nghiệp vụ chính (ví dụ: Luồng lọc sản phẩm đa danh mục, Luồng đặt hàng & trừ tồn kho, Luồng thống kê Aggregation).

### 2.3. Thiết kế cơ sở dữ liệu MongoDB
- **2.3.1. Nguyên tắc thiết kế và mối quan hệ giữa các collection**
  - Nguyên tắc thiết kế hướng truy vấn (*Query-Driven Schema Design*): cân bằng giữa Embedding và Referencing.
  - Vẽ sơ đồ quan hệ giữa **5 collection**: `categories`, `products`, `users`, `orders`, `reviews`.
- **2.3.2. Thiết kế chi tiết các collection (categories, products, users, orders, reviews)**
  - Lập **5 bảng đặc tả cấu trúc trường** (Tên trường, Kiểu dữ liệu, Ràng buộc/Bắt buộc, Mô tả) + kèm 1 ví dụ JSON rút gọn cho từng collection, khớp chính xác `apps/api/src/types.ts`.
- **2.3.3. Kiểm soát tính hợp lệ dữ liệu và xây dựng chỉ mục (Indexing)**
  - Cơ chế kiểm tra dữ liệu đầu vào ở tầng API (bắt buộc `name`, `category_ids` tối thiểu 1 phần tử, chống trùng email, chống đánh giá lặp trong 1 đơn hàng, giới hạn đánh giá 30 ngày sau `delivered`, hoàn tồn kho khi hủy đơn).
  - Chiến lược đánh chỉ mục đề xuất: Multikey Index trên `products.category_ids`, Single/Unique Index trên `categories.slug`, `products.slug`, `users.email`, Compound Index trên `orders(status, created_at)` và `reviews(product_id, created_at)`.

### 2.4. Thiết kế chức năng, phân quyền và an toàn vận hành
- **2.4.1. Chức năng khách hàng, quản trị viên và phân quyền người dùng**
  - Sơ đồ Use Case tổng quát (Mermaid) và **Bảng ma trận phân quyền** giữa Khách vãng lai, Khách hàng (`customer`) và Quản trị viên (`admin`).
- **2.4.2. Thiết kế chức năng thống kê và khai thác dữ liệu bằng Aggregation**
  - Thiết kế 3 nhóm chỉ số thống kê: (1) Trạng thái & doanh thu đơn hàng (`orders`), (2) Phân bố sản phẩm, tồn kho, giá TB/min/max theo danh mục (`products` + `$unwind` + `$lookup categories`), (3) Top 5 sản phẩm đánh giá cao nhất (`reviews` + `$lookup products`).
- **2.4.3. Đảm bảo an toàn, toàn vẹn, sao lưu dữ liệu và đánh giá thiết kế**
  - Bảo mật kết nối (`MONGODB_URI` lưu qua Secret/Environment Variables, không commit `.env.local`), xử lý toàn vẹn khi xóa danh mục (tự gỡ ID khỏi `category_ids[]` của sản phẩm và nâng danh mục con lên cấp gốc), hoàn kho khi hủy đơn.
  - Sao lưu/khôi phục dữ liệu (MongoDB Atlas + script `seed-atlas.mjs` chế độ Upsert an toàn và `--reset`).
  - Đánh giá ưu điểm và hạn chế của phương án thiết kế.

---

## CHƯƠNG 3. XÂY DỰNG VÀ TRIỂN KHAI HỆ THỐNG

### 3.1. Cài đặt môi trường và triển khai hệ thống đám mây
- **3.1.1. Thiết lập cơ sở dữ liệu trên MongoDB Atlas**
  - Tạo Cluster0 (M0 Free), cấu hình Database User, Network Access, tạo database `ecommerce_multicat_db` và nạp dữ liệu mẫu qua `npm run seed` (`seed-atlas.mjs`).
  - Chèn hướng dẫn hình ảnh giao diện MongoDB Atlas Browse Collections hiển thị 5 collections.
- **3.1.2. Triển khai ứng dụng Backend và Frontend lên Cloudflare Pages**
  - Cơ chế đóng gói tĩnh Frontend (`next.config.mjs` static export qua `build-cloudflare.mjs`), gắn API Hono vào `functions/api/[[route]].ts`, cấu hình `wrangler.toml` (`nodejs_compat`) và khai báo biến môi trường bí mật `MONGODB_URI` trên Cloudflare Pages.
  - Kết quả triển khai live tại `https://dien-may-mini.pages.dev` và kiểm chứng qua `/api/health`.

### 3.2. Xây dựng API và thực thi các thao tác CRUD
- **3.2.1. Kết nối ứng dụng với MongoDB Atlas và xây dựng REST API**
  - Trình bày cơ chế tối ưu 1 kết nối `MongoClient` dùng chung cho mỗi HTTP Request và tự đóng ở middleware `finally` trong `apps/api/src/index.ts` & `mongoDataApi.ts` (tránh vượt giới hạn kết nối trên Edge/Serverless).
  - Bảng tổng hợp các REST API endpoint chính (`GET/POST/PUT/DELETE` cho `/api/categories`, `/api/products`, `/api/orders`, `/api/users`, `/api/reviews`).
- **3.2.2. Thực thi chức năng Thêm, Sửa, Xóa sản phẩm và danh mục**
  - Trình bày luồng và trích đoạn xử lý thực tế cho Thêm (`POST`), Sửa (`PUT`), Xóa (`DELETE`) sản phẩm đa danh mục (kèm upload/nén ảnh sản phẩm) và danh mục cha–con (tự động tính `ancestors`/`level`, xử lý gỡ liên kết khi xóa).
  - Minh họa kiểm thử API bằng REST Client (`test-local.http` / `test-cloudflare.http`) và trên giao diện Admin.

### 3.3. Khai thác dữ liệu bằng truy vấn MongoDB
- **3.3.1. Truy xuất, hiển thị và tìm kiếm sản phẩm**
  - Truy vấn danh sách sản phẩm kèm làm giàu thông tin danh mục (`categories`), điểm đánh giá trung bình (`avg_rating`), tìm kiếm theo từ khóa (`q` trên tên, SKU, mô tả), lọc sản phẩm nổi bật (`featured`), sắp xếp (`newest`, `price_asc`, `price_desc`).
- **3.3.2. Lọc sản phẩm theo danh mục phân cấp và lọc đa danh mục (`$in`, `$all`)**
  - Cơ chế mở rộng cây con cháu (`getDescendantIds`) khi chọn danh mục cha (ví dụ chọn `cat_electronics` sẽ lấy luôn sản phẩm của `cat_laptops`, `cat_phones`...).
  - So sánh và minh họa thực tế 2 chế độ lọc đa danh mục: **Khớp bất kỳ (`mode=any` / `$in`)** và **Khớp đồng thời tất cả (`mode=all` / `$all`)** kèm ví dụ URL truy vấn và kết quả trả về.

### 3.4. Thực thi và tích hợp Aggregation Framework
- **3.4.1. Aggregation cơ bản (Thống kê số lượng đơn hàng và doanh thu)**
  - Trích xuất pipeline thực tế trên collection `orders` (`$group` theo `$status`, tính `count`/`order_count`, `total_quantity`, `total_revenue`, `$sort`).
  - Phân tách rõ 3 chỉ số doanh thu: *Tổng doanh thu* (trừ đơn hủy), *Doanh thu thực nhận* (`delivered`), và *Doanh thu đang xử lý* (`pending`/`confirmed`/`shipping`).
- **3.4.2. Aggregation nâng cao (Thống kê sản phẩm, tồn kho, giá theo danh mục và đánh giá)**
  - Trích xuất pipeline 1 trên `products`: `$unwind: '$category_ids'` ➔ `$group` (`product_count`, `total_stock`, `avg_price`, `max_price`, `min_price`) ➔ `$lookup` sang `categories` ➔ `$sort`.
  - Trích xuất pipeline 2 trên `reviews`: `$group` theo `$product_id` (`avg_rating`, `review_count`) ➔ `$lookup` sang `products` ➔ `$sort` ➔ `$limit: 5`.
  - Giải thích kết quả JSON trả về từ `/api/analytics/aggregation`.
- **3.4.3. Tích hợp kết quả Aggregation lên giao diện quản trị**
  - Trình bày cách trang quản trị (`/admin` ➔ tab Thống kê) gọi `/api/stats` để hiển thị 3 thẻ tổng quan doanh thu, biểu đồ/bảng phân bố sản phẩm theo từng danh mục, thống kê đơn hàng theo trạng thái và top sản phẩm đánh giá cao.

### 3.5. Giao diện website, kiểm thử và đánh giá kết quả
- **3.5.1. Giao diện trang khách hàng (Trang chủ, Chi tiết sản phẩm, Giỏ hàng)**
  - Mô tả bố cục thực tế: thanh điều hướng cố định (Sidebar cây danh mục), Hero Banner, Flash Sale, bộ lọc đa danh mục, thẻ sản phẩm (Thêm giỏ / Mua ngay / Xem chi tiết), Modal chi tiết kèm sản phẩm liên quan và đánh giá, Giỏ hàng & Thanh toán, Đơn hàng của tôi (có chức năng Hủy đơn kèm lý do và Đánh giá).
- **3.5.2. Giao diện trang quản trị hệ thống (Admin)**
  - Mô tả các phân hệ quản trị: Quản lý Sản phẩm (kèm chọn/tải ảnh nén JPEG & chọn nhiều danh mục), Quản lý Danh mục (Cha–Con), Quản lý Đơn hàng (cập nhật trạng thái & xem lý do hủy), Quản lý Người dùng, Thống kê Aggregation.
- **3.5.3. Kiểm thử chức năng và đánh giá kết quả đạt được**
  - Lập **Bảng kịch bản kiểm thử (Test Cases)** bao quát: Đăng nhập/Phân quyền, CRUD Sản phẩm/Danh mục, Lọc đa danh mục (`$in`/`$all`), Đặt hàng/Hủy đơn hoàn kho, Đánh giá 30 ngày, Đồng bộ thời gian thực Admin ↔ Khách hàng, và Aggregation Pipeline.
  - Tổng hợp kết quả đạt được, ưu điểm nổi bật, tồn tại và hướng phát triển tiếp theo.
