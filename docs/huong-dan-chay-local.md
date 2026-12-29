# Hướng Dẫn Chạy Dự Án Trên Máy Local (Local Development Guide)

Tài liệu này hướng dẫn chi tiết từng bước để cài đặt, khởi chạy và kiểm thử toàn bộ chức năng của **Hệ thống Quản lý Danh mục Sản phẩm Đa Danh Mục (`DANoSQL Mart`)** trên máy tính cá nhân (Local).

---

## 1. Yêu Cầu Môi Trường (Prerequisites)

Trước khi bắt đầu, hãy đảm bảo máy tính của bạn đã cài đặt:
- **Node.js**: Phiên bản `>= 18.x` (Khuyên dùng Node.js 20 LTS). Kiểm tra bằng lệnh: `node -v`
- **NPM**: Phiên bản `>= 9.x` (Đi kèm khi cài Node.js). Kiểm tra bằng lệnh: `npm -v`

---

## 2. Các Bước Khởi Chạy Nhanh (Quick Start)

Mở Terminal (**PowerShell** hoặc **Command Prompt** hoặc Terminal trong VS Code) tại thư mục gốc của dự án `d:\DANoSQL` và chạy lần lượt 2 câu lệnh sau:

### Bước 1: Cài đặt thư viện cho toàn bộ Monorepo (`apps/web` và `apps/api`)
```bash
npm install
```

### Bước 2: Khởi chạy ứng dụng Web (Tích hợp sẵn cả Giao diện + Hono Edge API + Dữ liệu mẫu)
```bash
npm run dev
```

Sau khi Terminal hiện thông báo `Ready in ...s` tại cổng `3000`, bạn mở trình duyệt và truy cập:

- 🛍️ **Giao diện Khách hàng**: [http://localhost:3000](http://localhost:3000)
- 🛡️ **Giao diện Quản trị viên (Admin)**: [http://localhost:3000/admin](http://localhost:3000/admin) *(hoặc bấm nút **"Quản lý"** ở góc trên bên phải trang web)*

---

## 3. Thông Tin Tài Khoản Đăng Nhập Mẫu (Mock Accounts)

Khi chuyển sang mục **Quản lý (Admin)**, bạn sử dụng một trong các tài khoản Quản trị viên có sẵn sau (đã được điền sẵn trên form đăng nhập):

| Vai trò | Email đăng nhập | Mật khẩu | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Quản trị viên chính (Admin)** | `admin@danosql-shop.vn` | `admin123` | Đang hoạt động |
| **Biên tập viên (Admin)** | `editor@danosql-shop.vn` | `editor123` | Đang hoạt động |

---

## 4. Kịch Bản Kiểm Thử Đầy Đủ Các Chức Năng Ở Local

### A. Kiểm thử phía Khách hàng (`Khách hàng`)
1. **Xem Cây danh mục Cha - Con (`Tất cả danh mục`)**:
   - Bấm vào 1 **Danh mục Cha** (VD: *Thiết bị điện tử*, *Gaming Gear & Esports*, *Góc làm việc & Văn phòng*), hệ thống sẽ tự động lấy toàn bộ sản phẩm thuộc cả danh mục cha đó lẫn các **Danh mục Con** bên trong.
2. **Lọc kết hợp nhiều danh mục cùng lúc (`Lọc kết hợp danh mục`)**:
   - Tích chọn từ 2 đến 3 danh mục bất kỳ (VD: *Laptop & Máy tính* + *Laptop Gaming & Handheld* + *Khuyến mãi & Flash Sale*).
   - Chuyển đổi giữa 2 chế độ: **Khớp tất cả danh mục chọn (`$all`)** hoặc **Thuộc bất kỳ danh mục nào (`$in`)**.
3. **Đặt mua sản phẩm (Chọn số lượng, nhập SĐT & Địa chỉ)**:
   - Bấm nút **"Chọn mua"** trên sản phẩm bất kỳ (hoặc mở **"Chi tiết"** để chọn số lượng rồi bấm **"Chọn mua"**).
   - Tại bảng **Đặt mua & Giỏ hàng** bên phải:
     - Tăng/giảm (`-` / `+`) hoặc nhập trực tiếp **Số lượng mua**.
     - Nhập **Số điện thoại liên hệ (* bắt buộc)** và **Địa chỉ nhận hàng (* bắt buộc)**.
     - Bấm **"Xác nhận Đặt mua"**.
4. **Xem Lịch sử mua hàng & Quá trình vận chuyển (`Lịch sử mua hàng`)**:
   - Ngay sau khi đặt đơn, hệ thống tự động mở trang **Lịch sử Mua hàng & Quá trình Vận chuyển**.
   - Xem thanh tiến trình 4 bước: `1. Chờ duyệt đơn` ➔ `2. Đã duyệt & Đóng gói` ➔ `3. Đang vận chuyển` ➔ `4. Giao thành công` và nhật ký thời gian chi tiết.

### B. Kiểm thử phía Quản trị viên (`Quản lý`)
1. **Thống kê & Duyệt đơn hàng (`Đơn đặt & Duyệt đơn`)**:
   - Bấm nút **"Quản lý"** trên thanh Top Bar và đăng nhập Admin.
   - Trên Sidebar sẽ hiển thị mục **"Đơn đặt & Duyệt đơn"** kèm badge đỏ báo số lượng đơn đang chờ duyệt (VD: `1 chờ`).
   - Bấm **`✓ Duyệt đơn hàng`** ➔ **`🚚 Bàn giao Vận chuyển`** ➔ **`📦 Xác nhận Đã giao thành công`**.
   - Quay lại tab **Khách hàng** ➔ **Lịch sử mua hàng** để thấy thanh tiến trình vận chuyển của khách đã tự động cập nhật sang bước tương ứng!
2. **Quản lý Danh mục Cha / Con (`Quản lý danh mục`)**:
   - Thêm danh mục mới, chọn một Danh mục Cha hoặc để trống làm Danh mục gốc, sửa hoặc xóa danh mục.
3. **Quản lý Sản phẩm & Gán Đa Danh Mục (`Sản phẩm & Đa danh mục`)**:
   - Thêm hoặc sửa sản phẩm và tích chọn gán sản phẩm đó vào **nhiều danh mục cùng lúc**.
4. **Quản lý Người dùng (`Tài khoản người dùng`)**:
   - Thêm tài khoản mới, khóa/mở khóa hoặc xóa tài khoản.

---

## 5. Các Câu Lệnh Tùy Chọn Khác

| Câu lệnh | Mô tả chức năng |
| :--- | :--- |
| `npm run dev` | Chạy ứng dụng Web + Edge API tích hợp tại `http://localhost:3000` |
| `npm run dev:api` | Chạy riêng Cloudflare Worker API độc lập tại `http://localhost:8787` |
| `npm run seed` | Kiểm tra hoặc nạp bộ dữ liệu mẫu (`users`, `categories`, `products`, `orders`) lên MongoDB Atlas |
| `npm run build` | Biên dịch (Build) ứng dụng Next.js cho môi trường Production |

---

## 6. Kết Nối Với MongoDB Atlas Thật (Tùy Chọn)

Mặc định khi chạy ở Local, hệ thống tự động nạp sẵn **13 danh mục, 24 sản phẩm, 5 tài khoản và 3 đơn hàng mẫu** từ thư mục `apps/api/database/mock-data/` vào bộ nhớ đệm Edge nên bạn **không bắt buộc phải cấu hình database vẫn có thể chạy và thêm/sửa/xóa/đặt hàng ngay lập tức**.

Nếu muốn kết nối trực tiếp tới cụm **MongoDB Atlas** của bạn qua Data API:
1. Mở hoặc tạo file `.dev.vars` trong thư mục `apps/api/` (hoặc `.env.local` trong `apps/web/`):
   ```env
   MONGODB_DATA_API_URL="https://data.mongodb-api.com/app/<your-app-id>/endpoint/data/v1"
   MONGODB_DATA_API_KEY="<your-atlas-data-api-key>"
   MONGODB_DATA_SOURCE="Cluster0"
   MONGODB_DATABASE="ecommerce_multicat_db"
   ```
2. Chạy lệnh nạp dữ liệu mẫu lên Atlas:
   ```bash
   npm run seed
   ```
