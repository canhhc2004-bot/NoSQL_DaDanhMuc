# Hướng Dẫn Tạo & Đẩy Dữ Liệu Lên MongoDB Atlas Online (Miễn Phí)

Tài liệu này hướng dẫn từng bước tạo cụm cơ sở dữ liệu NoSQL miễn phí trên **MongoDB Atlas Online**, đẩy toàn bộ **5 Collections** (`users`, `categories`, `products`, `orders`, `reviews`) lên đám mây và chạy thử **CRUD + Aggregation Pipeline** trực quan trên **MongoDB Compass**.

---

## 1. Bước 1 — Tạo Cluster Miễn Phí (M0 Sandbox — 0 Đồng, Không Cần Thẻ Visa)

1. Truy cập [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) ➔ bấm **Try Free** (có thể đăng nhập nhanh bằng tài khoản Google).
2. Sau khi vào Dashboard, bấm **+ Create** (hoặc **Build a Cluster**):
   - Chọn gói **M0 (Free)** *(512 MB lưu trữ miễn phí trọn đời)*.
   - **Name**: giữ mặc định `Cluster0`.
   - **Provider**: chọn `AWS` ➔ **Region**: chọn `Singapore (ap-southeast-1)` *(gần Việt Nam nhất, tốc độ nhanh)*.
   - Bấm **Create Deployment** và chờ khoảng 1–2 phút để Cluster khởi tạo xong.

---

## 2. Bước 2 — Tạo Tài Khoản Database & Mở Quyền Truy Cập Mạng

### 2.1. Tạo Database User (Username & Password)
1. Ở menu bên trái chọn **Database Access** (hoặc ngay trên bảng hiện ra sau khi tạo Cluster).
2. Bấm **+ Add New Database User**:
   - **Authentication Method**: chọn `Password`.
   - **Username**: ví dụ `danosql_admin`.
   - **Password**: nhập mật khẩu dễ nhớ *(tránh các ký tự đặc biệt như `@`, `#`, `/` để khỏi phải mã hóa URL)*, ví dụ `Danosql2026`.
   - **Database User Privileges**: chọn `Read and write to any database`.
   - Bấm **Add User**.

### 2.2. Mở IP truy cập (Network Access)
1. Ở menu bên trái chọn **Network Access**.
2. Bấm **+ Add IP Address** ➔ chọn **Allow Access from Anywhere** (tự điền `0.0.0.0/0`) ➔ bấm **Confirm**.

---

## 3. Bước 3 — Lấy Chuỗi Kết Nối (`mongodb+srv://...`)

1. Quay lại menu **Database** (hoặc **Clusters**) ➔ bấm nút **Connect** trên `Cluster0`.
2. Chọn **Compass** (nếu dùng phần mềm MongoDB Compass) hoặc **Drivers** (nếu kết nối từ code Node.js).
3. Copy chuỗi kết nối có dạng:
   ```text
   mongodb+srv://danosql_admin:<db_password>@cluster0.xxxxx.mongodb.net/
   ```
4. Thay `<db_password>` bằng mật khẩu bạn vừa tạo ở Bước 2.1 (ví dụ `Danosql2026`).

---

## 4. Bước 4 — Đẩy 5 Collections Dữ Liệu Mẫu Lên MongoDB Atlas Online

Toàn bộ dữ liệu mẫu chuẩn JSON của dự án nằm tại thư mục:
`d:\DANoSQL\apps\api\database\mock-data\`

Gồm 5 file:
1. `users.json` (5 tài khoản)
2. `categories.json` (13 danh mục Cha & Con)
3. `products.json` (24 sản phẩm đa danh mục)
4. `orders.json` (3 đơn hàng)
5. `reviews.json` (2 đánh giá)

### Cách 1 (Khuyên dùng — Dễ & Trực quan nhất): Đẩy bằng **MongoDB Compass**
1. Tải và mở **MongoDB Compass** (miễn phí tại [mongodb.com/try/download/compass](https://www.mongodb.com/try/download/compass)).
2. Dán chuỗi `mongodb+srv://danosql_admin:Danosql2026@cluster0.xxxxx.mongodb.net/` vào ô URI ➔ bấm **Connect**.
3. Sau khi kết nối thành công vào Atlas Online:
   - Bấm nút **+ Create database**:
     - **Database Name**: `ecommerce_multicat_db`
     - **Collection Name**: `users`
     - Bấm **Create Database**.
   - Bấm dấu **`+`** cạnh tên database `ecommerce_multicat_db` để tạo thêm 4 collections còn lại:
     - `categories`
     - `products`
     - `orders`
     - `reviews`
4. Chọn lần lượt từng collection ➔ bấm nút **ADD DATA** ➔ **Import JSON or CSV file**:
   - Vào `users` ➔ chọn `d:\DANoSQL\apps\api\database\mock-data\users.json` ➔ bấm **Import**.
   - Vào `categories` ➔ chọn `categories.json` ➔ **Import**.
   - Vào `products` ➔ chọn `products.json` ➔ **Import**.
   - Vào `orders` ➔ chọn `orders.json` ➔ **Import**.
   - Vào `reviews` ➔ chọn `reviews.json` ➔ **Import**.

### Cách 2 (Dùng dòng lệnh `mongoimport` nếu đã cài MongoDB Database Tools)
Mở PowerShell tại `d:\DANoSQL` và chạy 5 lệnh sau (thay đúng chuỗi URI của bạn):

```powershell
$URI = "mongodb+srv://danosql_admin:Danosql2026@cluster0.xxxxx.mongodb.net/ecommerce_multicat_db"

mongoimport --uri $URI --collection users --file apps/api/database/mock-data/users.json --jsonArray --drop
mongoimport --uri $URI --collection categories --file apps/api/database/mock-data/categories.json --jsonArray --drop
mongoimport --uri $URI --collection products --file apps/api/database/mock-data/products.json --jsonArray --drop
mongoimport --uri $URI --collection orders --file apps/api/database/mock-data/orders.json --jsonArray --drop
mongoimport --uri $URI --collection reviews --file apps/api/database/mock-data/reviews.json --jsonArray --drop
```

---

## 5. Bước 5 — Kiểm Tra Dữ Liệu & Chạy Thử Aggregation Trên MongoDB Atlas Online

Sau khi import xong 5 collections, bạn có thể kiểm tra và chụp ảnh minh chứng báo cáo ngay trên **MongoDB Compass** (hoặc tab **Browse Collections** trên web [cloud.mongodb.com](https://cloud.mongodb.com)):

1. Mở thanh **`>_ MONGOSH`** ở góc dưới bên trái của MongoDB Compass.
2. Gõ lệnh chọn database:
   ```javascript
   use ecommerce_multicat_db
   ```
3. Copy từng câu lệnh trong file [docs/mongodb-queries-demo.js](./mongodb-queries-demo.js) để chạy trực tiếp trên dữ liệu MongoDB Atlas Online:
   - **CRUD cơ bản**: `insertOne`, `updateOne ($set, $addToSet)`, `deleteOne`.
   - **Khai thác dữ liệu**: `$all`, `$in`, `$regex`, `ancestors`.
   - **Aggregation cơ bản**: `$match`, `$group`, `$sum`, `$avg`, `$sort`, `$limit`, `$project`.
   - **Aggregation nâng cao**: `$unwind "$category_ids"`, `$lookup` (nối `products` ➔ `categories` và `reviews` ➔ `products`), `$bucket`, `$facet`.
4. Hoặc mở tab **Aggregations** trên collection `products` trong MongoDB Compass để kéo-thả trực quan từng stage `$unwind` ➔ `$group` ➔ `$lookup` ➔ `$sort` và xem dữ liệu biến đổi theo từng bước!
