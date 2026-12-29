# Hướng Dẫn Thao Tác Với Dữ Liệu Trực Tiếp Trên MongoDB Atlas Online

Tài liệu này hướng dẫn chi tiết từng bước thực hiện **Xem – Lọc – Thêm – Sửa – Xóa – Chạy Aggregation Pipeline – Tạo Index** trực tiếp trên giao diện web **MongoDB Atlas Online** (`https://cloud.mongodb.com`) cho cơ sở dữ liệu **`ecommerce_multicat_db`** của dự án **Điện Máy Mini**.

> **Lưu ý đồng bộ:** Mọi thay đổi bạn thực hiện trên MongoDB Atlas Online sẽ tự động cập nhật trực tiếp lên cả **web online (`https://dien-may-mini.pages.dev`)** lẫn **bản chạy local (`http://localhost:3000`)** vì cả hai dùng chung cụm `Cluster0`.

---

## 1. Mở giao diện quản lý dữ liệu trên MongoDB Atlas Online

1. Truy cập [https://cloud.mongodb.com](https://cloud.mongodb.com) và đăng nhập tài khoản MongoDB Atlas của bạn.
2. Ở menu bên trái chọn **Database** (hoặc **Clusters**) ➔ tìm cụm **`Cluster0`**.
3. Bấm nút **Browse Collections** (nằm bên cạnh nút *Connect*).
4. Ở cột danh sách bên trái, mở cơ sở dữ liệu **`ecommerce_multicat_db`**, bạn sẽ thấy đủ **5 Collections**:
   - `categories` — Danh mục phân cấp Cha – Con
   - `products` — Sản phẩm đa danh mục
   - `users` — Tài khoản Quản trị viên & Khách hàng
   - `orders` — Đơn đặt hàng (nhúng `items[]` và `timeline[]`)
   - `reviews` — Đánh giá sản phẩm sau khi giao hàng

---

## 2. Xem, Tìm kiếm & Lọc dữ liệu (Find / Filter)

Chọn một collection (ví dụ **`products`**), ở phía trên danh sách tài liệu sẽ có thanh **`Filter`** (ô nhập `{ field: 'value' }`) và nút **Apply** (hoặc **Find**).

### 2.1. Các câu lọc thường dùng (dán thẳng vào ô `Filter` rồi bấm **Apply**)

- **Tìm theo mã sản phẩm (`_id`):**
  ```json
  { "_id": "prd_01" }
  ```
- **Tìm sản phẩm theo từ khóa tên (không phân biệt hoa/thường):**
  ```json
  { "name": { "$regex": "logitech", "$options": "i" } }
  ```
- **Lọc sản phẩm có giá từ 5 triệu đến 20 triệu:**
  ```json
  { "price": { "$gte": 5000000, "$lte": 20000000 } }
  ```
- **Lọc sản phẩm thuộc BẤT KỲ danh mục nào trong danh sách (`$in` — logic HOẶC):**
  ```json
  { "category_ids": { "$in": ["cat_laptops", "cat_monitors"] } }
  ```
- **Lọc sản phẩm thuộc ĐỒNG THỜI TẤT CẢ danh mục (`$all` — logic VÀ — đa danh mục):**
  ```json
  { "category_ids": { "$all": ["cat_laptops", "cat_gaming", "cat_promotions"] } }
  ```
- **Lọc sản phẩm nổi bật (`is_featured`) và còn tồn kho (`stock > 0`):**
  ```json
  { "is_featured": true, "stock": { "$gt": 0 } }
  ```
- **Lọc đơn hàng đã giao thành công (chọn collection `orders`):**
  ```json
  { "status": "delivered" }
  ```

### 2.2. Sắp xếp (`Sort`) & Giới hạn (`Limit`)
- Bấm chữ **Options** ngay bên phải thanh `Filter`:
  - **Sort:** nhập `{ "price": -1 }` (giá cao đến thấp) hoặc `{ "price": 1 }` (giá thấp đến cao).
  - **Limit:** nhập `5` để xem 5 kết quả đầu tiên.
- Muốn xem lại toàn bộ dữ liệu: bấm nút **Reset** bên cạnh **Apply**.

---

## 3. Thêm mới dữ liệu (Insert Document)

### 3.1. Thêm 1 Sản phẩm mới vào collection `products`
1. Chọn collection **`products`** ở cột bên trái.
2. Bấm nút màu xanh lá **INSERT DOCUMENT** (góc trên bên phải danh sách).
3. Ở góc trên bên trái hộp thoại vừa mở, chọn biểu tượng **`{}`** (chế độ **JSON View**) để dán nhanh toàn bộ cấu trúc JSON.
4. Xóa nội dung mẫu mặc định trong ô, dán mẫu JSON sau vào *(nhớ đổi `_id` nếu đã tồn tại)*:
   ```json
   {
     "_id": "prd_atlas_01",
     "name": "Loa Bluetooth Marshall Emberton III Chính Hãng",
     "slug": "loa-bluetooth-marshall-emberton-iii",
     "sku": "MS-EMB3-BLK",
     "price": 4290000,
     "original_price": 4790000,
     "stock": 20,
     "category_ids": [
       "cat_electronics",
       "cat_audio",
       "cat_desk_setup",
       "cat_promotions"
     ],
     "is_featured": true,
     "status": "active",
     "thumbnail": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=80",
     "description": "Loa di động chống nước IP67, âm thanh 360 độ True Stereophonic và thời lượng pin lên đến 32 giờ.",
     "attributes": {
       "brand": "Marshall",
       "battery": "32 giờ",
       "waterproof": "IP67",
       "connectivity": "Bluetooth 5.3 LE Audio"
     },
     "created_at": "2026-12-04T08:30:00.000Z"
   }
   ```
5. Bấm nút **Insert** ➔ sản phẩm sẽ lưu ngay vào MongoDB Atlas và hiện trên web `https://dien-may-mini.pages.dev`.

### 3.2. Thêm 1 Danh mục mới vào collection `categories`
1. Chọn collection **`categories`** ➔ bấm **INSERT DOCUMENT** ➔ chọn chế độ **`{}`**.
2. Dán mẫu danh mục con (thuộc danh mục cha `cat_electronics`):
   ```json
   {
     "_id": "cat_cameras",
     "name": "Máy ảnh & Quay phim",
     "slug": "may-anh-quay-phim",
     "description": "Máy ảnh Mirrorless, Action Cam và phụ kiện quay dựng chuyên nghiệp.",
     "parent_id": "cat_electronics",
     "ancestors": ["cat_electronics"],
     "level": 1,
     "icon": "Camera",
     "status": "active",
     "created_at": "2026-12-04T08:35:00.000Z"
   }
   ```
3. Bấm **Insert**.

---

## 4. Sửa dữ liệu (Edit / Update Document)

1. Tìm document muốn sửa (ví dụ lọc `{ "_id": "prd_atlas_01" }` trong `products`).
2. Rê chuột vào khung document đó ➔ ở góc trên bên phải sẽ hiện thanh công cụ nhỏ ➔ bấm biểu tượng **Cây bút (Edit Document)**.
3. Thực hiện chỉnh sửa trực tiếp:
   - **Sửa giá trị có sẵn:** nhấp vào giá trị của `price`, `stock`, `name`... và gõ giá trị mới *(lưu ý cột kiểu dữ liệu bên phải: `price` và `stock` phải giữ kiểu **`Int32`** hoặc **`Int64`** — số nguyên, không đổi sang `String`)*.
   - **Thêm danh mục vào mảng `category_ids`:** bấm mũi tên mở rộng dòng `category_ids`, rê chuột vào phần tử cuối cùng và bấm nút **`+` (Add element after)** ➔ nhập thêm mã danh mục (ví dụ `cat_gaming`).
   - **Thêm thông số kỹ thuật vào `attributes`:** mở rộng `attributes` ➔ bấm **`+` (Add field)** ➔ nhập tên trường mới (ví dụ `warranty`: `"12 tháng"`).
4. Bấm nút màu xanh lá **Update** ở cuối khung document để lưu.

---

## 5. Xóa dữ liệu (Delete Document)

1. Tìm document cần xóa trong collection tương ứng.
2. Rê chuột vào góc trên bên phải của document ➔ bấm biểu tượng **Thùng rác (Delete Document)**.
3. Bấm nút màu đỏ **Delete** để xác nhận xóa vĩnh viễn.

> **Lưu ý quan trọng khi xóa Danh mục:** Nếu bạn xóa trực tiếp 1 danh mục trên giao diện MongoDB Atlas, MongoDB sẽ **chỉ xóa bản ghi trong `categories`** chứ không tự gỡ ID danh mục đó khỏi `category_ids` của các sản phẩm. Do đó, với thao tác **xóa danh mục**, khuyên dùng giao diện **Admin online** hoặc API `DELETE /api/categories/:id` để hệ thống tự động dọn sạch liên kết toàn vẹn.

---

## 6. Chạy Aggregation Pipeline trực tiếp trên MongoDB Atlas Online

MongoDB Atlas có sẵn công cụ **Aggregation Pipeline Builder** trực quan (rất thích hợp để demo bảo vệ đồ án hoặc chụp ảnh chèn Chương 3 báo cáo):

1. Chọn collection cần thống kê ➔ chuyển từ tab **Find** sang tab **Aggregation** (nằm ngay cạnh tab *Find* / *Indexes*).
2. Từng bước bấm **+ Add Stage**, chọn tên stage ở ô thả xuống bên trái rồi dán đoạn JSON tương ứng vào ô bên phải — Atlas sẽ hiển thị ngay **kết quả xem trước (Preview)** theo từng giai đoạn!

### Bài toán 1: Thống kê số lượng đơn hàng & doanh thu theo trạng thái (Collection `orders`)
- **Stage 1 — chọn `$group`:**
  ```json
  {
    "_id": "$status",
    "order_count": { "$sum": 1 },
    "total_quantity": { "$sum": "$total_quantity" },
    "total_revenue": { "$sum": "$total_amount" }
  }
  ```
- **Stage 2 — chọn `$sort`:**
  ```json
  {
    "total_revenue": -1
  }
  ```

### Bài toán 2: Thống kê số sản phẩm, tồn kho & giá TB/min/max theo từng danh mục (Collection `products`)
- **Stage 1 — chọn `$unwind`:**
  ```json
  {
    "path": "$category_ids"
  }
  ```
- **Stage 2 — chọn `$group`:**
  ```json
  {
    "_id": "$category_ids",
    "product_count": { "$sum": 1 },
    "total_stock": { "$sum": "$stock" },
    "avg_price": { "$avg": "$price" },
    "max_price": { "$max": "$price" },
    "min_price": { "$min": "$price" }
  }
  ```
- **Stage 3 — chọn `$lookup`:**
  ```json
  {
    "from": "categories",
    "localField": "_id",
    "foreignField": "_id",
    "as": "category"
  }
  ```
- **Stage 4 — chọn `$sort`:**
  ```json
  {
    "product_count": -1
  }
  ```

### Bài toán 3: Top 5 sản phẩm có điểm đánh giá cao nhất (Collection `reviews`)
- **Stage 1 — chọn `$group`:**
  ```json
  {
    "_id": "$product_id",
    "avg_rating": { "$avg": "$rating" },
    "review_count": { "$sum": 1 }
  }
  ```
- **Stage 2 — chọn `$lookup`:**
  ```json
  {
    "from": "products",
    "localField": "_id",
    "foreignField": "_id",
    "as": "product"
  }
  ```
- **Stage 3 — chọn `$sort`:**
  ```json
  {
    "avg_rating": -1,
    "review_count": -1
  }
  ```
- **Stage 4 — chọn `$limit`:**
  ```json
  5
  ```

---

## 7. Tạo Chỉ mục (Indexes) tăng tốc truy vấn trên Atlas

1. Chọn collection **`products`** ➔ mở tab **Indexes** ➔ bấm nút **CREATE INDEX**.
2. Trong ô **Fields**, dán cấu trúc chỉ mục **Multikey Index** cho mảng đa danh mục:
   ```json
   { "category_ids": 1 }
   ```
3. Bấm **Confirm** (chờ vài giây để Atlas tạo index xong).
4. Tương tự, có thể tạo thêm:
   - Collection `products`: `{ "slug": 1 }` (tùy chọn bật `unique: true`)
   - Collection `users`: `{ "email": 1 }` (bật `unique: true` để chặn trùng email ngay ở tầng DB)
   - Collection `orders`: `{ "status": 1, "created_at": -1 }`

---

## 8. Đồng bộ & Khôi phục dữ liệu từ máy tính lên Atlas

Nếu trong lúc thực hành trên Atlas bạn lỡ sửa hoặc xóa nhầm dữ liệu, bạn luôn có thể đồng bộ lại từ thư mục dự án `d:\DANoSQL` qua PowerShell:

- **Đẩy bổ sung/cập nhật dữ liệu từ các file JSON mẫu (an toàn, KHÔNG xóa dữ liệu bạn đã tự thêm trên web/Atlas):**
  ```powershell
  npm run seed
  ```
- **Khôi phục sạch toàn bộ 5 collection về đúng bộ dữ liệu mẫu ban đầu (xóa sạch dữ liệu thử nghiệm):**
  ```powershell
  npm run seed -- --reset
  ```

---

## 9. Các lỗi hay gặp khi thao tác trên MongoDB Atlas & Cách khắc phục

| Lỗi gặp phải | Nguyên nhân | Cách khắc phục |
| :--- | :--- | :--- |
| `E11000 duplicate key error` khi Insert | Trùng mã `_id` với document đã có sẵn trong collection | Đổi `_id` sang mã chưa tồn tại (VD: `prd_atlas_02`) |
| Nút **Insert** bị mờ không bấm được | Sai cú pháp JSON (thiếu dấu phẩy `,`, dư dấu phẩy cuối dòng `}`, hoặc dùng nháy đơn `'...'` thay vì nháy kép `"..."`) | Kiểm tra dấu đỏ báo dòng lỗi ngay bên lề trái ô JSON |
| Giá hoặc tồn kho hiển thị sai / `NaN` trên web | Sửa `price` hoặc `stock` trên Atlas nhưng để nhầm kiểu `String` (`"2500000"`) thay vì số (`2500000`) | Bấm **Edit**, đổi kiểu cột bên phải từ `String` về `Int32` (hoặc `Double`) rồi bấm **Update** |
| Thêm trên Atlas rồi nhưng web chưa hiện ngay | Trình duyệt đang xem trạng thái cũ chưa đến chu kỳ tải lại | Chờ tối đa 15 giây, bấm chuyển tab hoặc bấm `F5` trên trình duyệt |
