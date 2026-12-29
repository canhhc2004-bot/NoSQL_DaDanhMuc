# Hướng Dẫn Các Bước Thêm, Sửa, Xóa Danh Mục & Sản Phẩm — Điện Máy Mini

Tài liệu này hướng dẫn chi tiết cách **Thêm, Sửa, Xóa (CRUD)** đối với **Danh mục Cha – Con (`categories`)** và **Sản phẩm Đa Danh Mục (`products`)** theo **3 cách**:
1. Thao tác trực tiếp trên **Giao diện Quản trị Web (`/admin`)** *(dễ dùng nhất)*.
2. Thao tác bằng **API REST** (qua file `test-local.http` / `test-cloudflare.http`).
3. Thao tác trực tiếp trên **MongoDB Atlas / MongoDB Compass** bằng lệnh NoSQL (`mongosh`).

> Mọi thao tác đều lưu trực tiếp vào database **`ecommerce_multicat_db`** trên **MongoDB Atlas Online (`Cluster0`)**.

---

## Phần 1: Thực Hiện Trên Giao Diện Quản Trị Web (`/admin`)

### Bước 0: Đăng nhập bằng tài khoản Quản trị viên (Admin)
1. Truy cập website:
   - Bản Online: `https://dien-may-mini.pages.dev/login`
   - Hoặc bản Local: `http://localhost:3000/login`
2. Bấm nút **Quản trị viên** ở mục *Tài khoản dùng thử nhanh* (hoặc nhập `admin@danosql-shop.vn` / `admin123`) ➔ bấm **Đăng nhập**.
3. Hệ thống tự động chuyển vào trang **Quản trị (`/admin`)**.

---

### 1.1. Quản lý Danh mục Cha – Con

Trên thanh menu bên trái, chọn mục **Quản lý danh mục**.

#### A. Thêm Danh mục mới (Cha hoặc Con)
1. Nhìn khung **Thêm Danh mục Cha / Con** ở cột bên trái.
2. **Tên danh mục `*`:** Nhập tên danh mục (VD: `Máy ảnh & Quay phim`).
3. **Danh mục Cha:**
   - Để trống (`-- Danh mục gốc (Danh mục Cha) --`) nếu muốn tạo **Danh mục Cha (cấp 0)**.
   - Chọn 1 danh mục có sẵn (VD: `Thiết bị điện tử`) nếu muốn tạo **Danh mục Con (cấp 1)** trực thuộc danh mục đó.
4. **Mô tả:** Nhập mô tả ngắn cho danh mục.
5. Bấm nút xanh **Thêm Danh mục** ➔ danh mục mới xuất hiện ngay trong bảng bên phải và được lưu vào collection `categories` trên MongoDB Atlas.

#### B. Sửa Danh mục
1. Tại bảng danh sách danh mục bên phải, bấm biểu tượng **bút chì (Sửa)** ở dòng danh mục cần chỉnh.
2. Thông tin danh mục sẽ tự động điền vào form bên trái (tiêu đề đổi thành `Sửa danh mục: ...`).
3. Chỉnh sửa **Tên danh mục**, **Danh mục Cha** hoặc **Mô tả**.
4. Bấm **Cập nhật** để lưu thay đổi *(hoặc bấm **Hủy** nếu không muốn sửa nữa)*.

#### C. Xóa Danh mục
1. Tại bảng danh sách bên phải, bấm biểu tượng **thùng rác (Xóa)** ở dòng danh mục muốn xóa.
2. Hộp thoại xác nhận hiện lên ➔ bấm **OK**.
3. Hệ thống tự động xóa danh mục khỏi MongoDB Atlas và gỡ liên kết danh mục đó ra khỏi các sản phẩm đang gắn.

---

### 1.2. Quản lý Sản phẩm & Gán Đa Danh Mục

Trên thanh menu bên trái, chọn mục **Sản phẩm & Đa danh mục**.

#### A. Thêm Sản phẩm mới (Gắn vào nhiều danh mục cùng lúc)
1. Tại form **Thêm Sản phẩm & Gán Nhiều Danh mục** ở cột bên trái, điền thông tin:
   - **Tên sản phẩm `*`:** VD `Tai nghe Gaming Logitech G Pro X`.
   - **Mã SKU** & **Thương hiệu:** VD `LOGI-GPROX`, `Logitech`.
   - **Giá bán**, **Giá gốc**, **Tồn kho:** Nhập số tiền (VND) và số lượng tồn.
2. **Chọn Ảnh sản phẩm** *(chọn 1 trong 3 cách)*:
   - Bấm **Chọn ảnh từ máy tính** (JPG, PNG, WEBP — tự nén gọn lưu trực tiếp vào MongoDB).
   - Hoặc dán đường dẫn ảnh (`https://...`) vào ô URL.
   - Hoặc bấm 1 nút trong dãy **Ảnh mẫu nhanh** (*Laptop*, *Điện thoại*, *Tai nghe*, *Màn hình*, *Bàn phím*, *Chuột / Phụ kiện*).
3. **Gán vào nhiều danh mục `*`:** Tick chọn **1 hoặc nhiều danh mục** cùng lúc (VD: tick đồng thời `Thiết bị điện tử`, `Âm thanh & Tai nghe`, `Gaming Gear & Esports`, `Khuyến mãi & Flash Sale`).
4. Nhập **Mô tả** và tick chọn **Đánh dấu là Sản phẩm Nổi bật** (nếu muốn hiển thị ở mục Nổi bật).
5. Bấm **Thêm Sản phẩm Đa Danh Mục** ➔ sản phẩm lưu ngay vào collection `products` trên MongoDB Atlas và hiển thị ngoài cửa hàng.

#### B. Sửa Sản phẩm (Sửa giá, tồn kho, đổi ảnh, đổi danh mục gán)
1. Ở bảng danh sách sản phẩm bên phải (có thể dùng ô tìm kiếm hoặc lọc theo danh mục để tìm nhanh), bấm biểu tượng **bút chì (Sửa)** trên sản phẩm cần cập nhật.
2. Chỉnh lại thông tin cần sửa (tên, giá, tồn kho, tải ảnh mới, hoặc tick thêm/bỏ bớt danh mục trong khung **Gán vào nhiều danh mục**).
3. Bấm **Lưu cập nhật** ➔ dữ liệu cập nhật ngay lên MongoDB Atlas.

#### C. Xóa Sản phẩm
1. Tại bảng danh sách bên phải, bấm biểu tượng **thùng rác (Xóa)** ở sản phẩm cần xóa.
2. Bấm **OK** xác nhận ➔ sản phẩm bị xóa vĩnh viễn khỏi collection `products`.

---

## Phần 2: Thực Hiện Bằng API REST (`.http`)

Mở file [test-local.http](../test-local.http) *(khi chạy local `http://localhost:3000`)* hoặc đổi URL sang `https://dien-may-mini.pages.dev` *(bản Cloudflare)* trong VS Code (cài extension **REST Client**) và bấm **Send Request**:

### 2.1. CRUD Danh mục (`/api/categories`)

```http
### Thêm danh mục con
POST http://localhost:3000/api/categories HTTP/1.1
content-type: application/json

{
    "_id": "cat_test_01",
    "name": "Máy ảnh & Quay phim",
    "parent_id": "cat_electronics",
    "description": "Danh mục thử nghiệm"
}

### Sửa danh mục
PUT http://localhost:3000/api/categories/cat_test_01 HTTP/1.1
content-type: application/json

{
    "name": "Máy ảnh Mirrorless",
    "parent_id": "cat_electronics",
    "description": "Đã cập nhật tên danh mục"
}

### Xóa danh mục
DELETE http://localhost:3000/api/categories/cat_test_01 HTTP/1.1
content-type: application/json
```

### 2.2. CRUD Sản phẩm Đa Danh Mục (`/api/products`)

```http
### Thêm sản phẩm gắn nhiều danh mục
POST http://localhost:3000/api/products HTTP/1.1
content-type: application/json

{
    "_id": "prd_test_01",
    "name": "Chuột Gaming Test Local",
    "sku": "TEST-01",
    "price": 1890000,
    "original_price": 2190000,
    "stock": 15,
    "category_ids": ["cat_electronics", "cat_gaming", "cat_gaming_accessories"],
    "is_featured": true,
    "description": "Sản phẩm mẫu gắn 3 danh mục",
    "attributes": { "brand": "Logitech" }
}

### Sửa giá & danh mục gán cho sản phẩm
PUT http://localhost:3000/api/products/prd_test_01 HTTP/1.1
content-type: application/json

{
    "price": 1750000,
    "stock": 12,
    "category_ids": ["cat_electronics", "cat_gaming", "cat_office"]
}

### Xóa sản phẩm
DELETE http://localhost:3000/api/products/prd_test_01 HTTP/1.1
content-type: application/json
```

---

## Phần 3: Thực Hiện Trực Tiếp Bằng Code MongoDB (`mongosh` / Compass)

Mở **MongoDB Compass** kết nối tới `Cluster0` ➔ mở thanh **`>_ MONGOSH`** ở góc dưới trái và chạy:

```javascript
use ecommerce_multicat_db;
```

### 3.1. Thêm, Sửa, Xóa Danh mục (`categories`)

```javascript
// 1. THÊM danh mục mới
db.categories.insertOne({
  _id: "cat_cameras",
  name: "Máy ảnh & Quay phim",
  slug: "may-anh-quay-phim",
  description: "Máy ảnh Mirrorless, Action Cam và phụ kiện.",
  parent_id: "cat_electronics",
  ancestors: ["cat_electronics"],
  level: 1,
  status: "active",
  created_at: new Date().toISOString()
});

// 2. SỬA tên và mô tả danh mục
db.categories.updateOne(
  { _id: "cat_cameras" },
  {
    $set: {
      name: "Máy ảnh & Phụ kiện Quay phim",
      description: "Cập nhật mô tả mới"
    }
  }
);

// 3. XÓA danh mục
db.categories.deleteOne({ _id: "cat_cameras" });
```

### 3.2. Thêm, Sửa, Xóa Sản phẩm Đa Danh Mục (`products`)

```javascript
// 1. THÊM sản phẩm gắn nhiều danh mục
db.products.insertOne({
  _id: "prd_demo_99",
  name: "Sony Alpha A6700 Mirrorless 4K",
  slug: "sony-alpha-a6700",
  sku: "SONY-A6700",
  price: 34990000,
  original_price: 36990000,
  stock: 10,
  category_ids: ["cat_electronics", "cat_promotions"],
  is_featured: true,
  status: "active",
  thumbnail: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80",
  description: "Máy ảnh Mirrorless cảm biến APS-C 26MP quay 4K 120fps.",
  attributes: { brand: "Sony", video: "4K 120fps" },
  created_at: new Date().toISOString()
});

// 2. SỬA giá, tồn kho & gán thêm danh mục vào mảng category_ids ($set + $addToSet)
db.products.updateOne(
  { _id: "prd_demo_99" },
  {
    $set: { price: 33990000, stock: 8 },
    $addToSet: { category_ids: "cat_office" }
  }
);

// (Tùy chọn) Gỡ 1 danh mục khỏi sản phẩm bằng $pull
db.products.updateOne(
  { _id: "prd_demo_99" },
  { $pull: { category_ids: "cat_promotions" } }
);

// 3. XÓA sản phẩm
db.products.deleteOne({ _id: "prd_demo_99" });
```

---

## Phần 4: Kiểm Tra Kết Quả Trên MongoDB Atlas Online (`cloud.mongodb.com`)

1. Vào **Data Explorer** ➔ chọn **`Cluster0`** ➔ **`ecommerce_multicat_db`** ➔ bấm vào **`categories`** hoặc **`products`**.
2. Bấm nút **`Refresh` (↻)** hoặc nút xanh **`Find`** để nạp dữ liệu mới nhất.
3. Nếu danh sách dài hơn 25 bản ghi, bấm mũi tên sang trang **`>`** (hoặc bấm **Options** ➔ nhập `{ "created_at": -1 }` vào ô **Sort** ➔ bấm **Find**) để thấy sản phẩm/danh mục mới thêm nằm ngay đầu trang.
