# Hệ Thống Quản Lý Danh Mục Sản Phẩm Đa Danh Mục (Multi-Category E-Commerce)

Dự án được tổ chức theo cấu trúc **Monorepo** gồm 2 ứng dụng `apps/api` và `apps/web`, sử dụng kiến trúc **Edge** kết hợp cơ sở dữ liệu **NoSQL (MongoDB Atlas)**.

👉 **Tài liệu hướng dẫn chi tiết:**
- Chạy trên Local: [docs/huong-dan-chay-local.md](docs/huong-dan-chay-local.md)
- Triển khai lên Cloudflare: [docs/huong-dan-deploy-cloudflare.md](docs/huong-dan-deploy-cloudflare.md)

---

## 📁 Cấu Trúc Thư Mục

```text
DANoSQL/
├── apps/
│   ├── api/                     # Backend: Hono.js trên Cloudflare Workers
│   │   ├── database/
│   │   │   ├── mock-data/       # Dữ liệu mẫu: users, categories, products, orders (JSON)
│   │   │   └── seed-atlas.mjs   # Script nạp dữ liệu lên MongoDB Atlas
│   │   ├── src/
│   │   │   ├── db/              # Kết nối MongoDB Atlas Data API & Edge Memory Store
│   │   │   ├── index.ts         # Định nghĩa các REST API (Danh mục, Sản phẩm, Đơn hàng, Thống kê)
│   │   │   └── types.ts
│   │   └── wrangler.toml        # Cấu hình Cloudflare Workers
│   └── web/                     # Frontend: Next.js 14 (App Router) + Tailwind CSS
│       └── src/
│           ├── app/             # Trang Khách hàng (/) và Quản trị viên (/admin)
│           ├── components/      # StoreWorkspace.tsx (Không gian mua sắm & quản trị)
│           └── lib/             # Hàm gọi API & kiểu dữ liệu TypeScript
├── docs/                        # Tài liệu dự án
│   ├── architecture.md          # Đặc tả kiến trúc & thiết kế cơ sở dữ liệu
│   └── huong-dan-chay-local.md  # Hướng dẫn cài đặt, chạy và kiểm thử chi tiết trên Local
├── .gitignore
├── package.json                 # Cấu hình NPM Workspaces
├── package-lock.json
└── readme.md
```

---

## 🚀 Hướng Dẫn Chạy Nhanh Trên Local

Từ thư mục gốc `d:\DANoSQL`, mở Terminal và chạy:

```bash
# 1. Cài đặt thư viện (chỉ cần chạy lần đầu)
npm install

# 2. Khởi chạy ứng dụng Web + Edge API
npm run dev
```

Mở trình duyệt tại:
- 🛍️ **Giao diện Khách hàng**: [http://localhost:3000](http://localhost:3000)
- 🛡️ **Giao diện Quản trị viên (Admin)**: [http://localhost:3000/admin](http://localhost:3000/admin)
  *(Tài khoản Admin mẫu: `admin@danosql-shop.vn` / Mật khẩu: `admin123`)*

---

## ✨ Các Chức Năng Nổi Bật Đã Tích Hợp

- **Khách hàng**:
  - Xem trang chủ, sản phẩm nổi bật, cây danh mục phân cấp **Cha - Con** (`13 danh mục`).
  - Tìm kiếm sản phẩm, lọc theo 1 danh mục hoặc **lọc kết hợp nhiều danh mục cùng lúc** (`$all` / `$in`).
  - Chọn mua sản phẩm với **tùy chọn số lượng mua**, bắt buộc nhập **Số điện thoại & Địa chỉ nhận hàng**.
  - Xem **Lịch sử mua hàng** và theo dõi **Quá trình vận chuyển đơn hàng 4 bước** theo thời gian thực.
- **Quản trị viên (Admin)**:
  - Đăng nhập hệ thống quản trị, xem biểu đồ thống kê sản phẩm & danh mục.
  - Theo dõi **số lượng đơn đang được đặt**, **Duyệt đơn hàng** và cập nhật tiến trình vận chuyển (*Chờ duyệt ➔ Đã duyệt & Đóng gói ➔ Đang vận chuyển ➔ Đã giao thành công*).
  - Quản lý danh mục Cha/Con, quản lý sản phẩm & **gán 1 sản phẩm vào nhiều danh mục**, quản lý tài khoản người dùng.
