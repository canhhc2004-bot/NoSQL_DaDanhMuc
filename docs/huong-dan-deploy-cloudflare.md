# Hướng Dẫn Đẩy Thẳng Website Điện Máy Mini Lên Cloudflare (Từ Máy Tính)

Tài liệu này hướng dẫn đẩy trực tiếp toàn bộ website **Điện Máy Mini** (*Frontend Next.js + Backend Hono API + Dữ liệu NoSQL MongoDB*) từ máy tính Windows của bạn lên **Cloudflare Pages** chỉ bằng dòng lệnh, **không cần thông qua GitHub** và **không bị lỗi `@cloudflare/next-on-pages` trên Windows**.

---

## Cách 1: Đẩy Nguyên Bộ Full-Stack (Web + API) Trong 1 Lệnh (Khuyên Dùng)

Ở cách này, cả giao diện **Điện Máy Mini** (`apps/web/out`) và toàn bộ API Backend (`functions/api/[[route]].ts` nối vào `apps/api/src/index.ts`) được đóng gói và đẩy chung lên **1 dự án Cloudflare Pages duy nhất** (`https://dien-may-mini.pages.dev`).
- Không cần tạo 2 project rời rạc.
- Không cần cấu hình `.env.production` hay lo lỗi CORS.
- Có sẵn toàn bộ dữ liệu mẫu (5 tài khoản, 13 danh mục Cha – Con, 24 sản phẩm đa danh mục, đơn hàng, đánh giá) chạy ngay trên Cloudflare Edge.

### Bước 1: Mở PowerShell tại thư mục dự án
```powershell
cd d:\DANoSQL
```

### Bước 2: Đăng nhập Cloudflare
Chọn **1 trong 2 cách** dưới đây:

- **Cách A — Đăng nhập nhanh qua trình duyệt:**
  ```powershell
  npx wrangler login
  ```
  *(Trình duyệt sẽ mở ra, bạn bấm **Allow** để cấp quyền cho Wrangler).*

- **Cách B — Dùng API Token (nếu máy Windows bị treo ở bước callback trình duyệt):**
  1. Vào [dash.cloudflare.com/profile/api-tokens](https://dash.cloudflare.com/profile/api-tokens) ➔ **Create Token**.
  2. Chọn mẫu **Edit Cloudflare Workers** ➔ tại mục **Permissions** bấm **+ Add more** và thêm quyền: `Account` | `Cloudflare Pages` | `Edit`.
  3. Bấm **Continue to summary** ➔ **Create Token** ➔ copy mã Token và dán vào PowerShell:
     ```powershell
     $env:CLOUDFLARE_API_TOKEN="DAN_MA_TOKEN_CUA_BAN_VAO_DAY"
     npx wrangler whoami
     ```

### Bước 3: Build và đẩy thẳng lên Cloudflare Pages
Chạy lệnh duy nhất sau tại `d:\DANoSQL`:

```powershell
npm run deploy:cf
```

*(Hoặc nếu muốn chạy từng lệnh rời:)*
```powershell
npm run build:cf
npx wrangler pages deploy apps/web/out --project-name=dien-may-mini --branch=main
```

> **Lưu ý lần đầu tiên:** Nếu Cloudflare hỏi `The project "dien-may-mini" does not exist. Would you like to create it?`, hãy chọn **`Create a new project`** và nhấn **Enter** ở nhánh `main`.

Sau khoảng 15–30 giây, màn hình sẽ trả về đường dẫn trực tuyến của bạn:
- **Website chính thức:** `https://dien-may-mini.pages.dev`
- **Trang đăng nhập:** `https://dien-may-mini.pages.dev/login`
- **Trang quản trị (Admin):** `https://dien-may-mini.pages.dev/admin`
- **API Health Check:** `https://dien-may-mini.pages.dev/api/health`

---

## Cách 2: Đẩy Tách Riêng Backend Worker (`apps/api`) & Frontend Pages (`apps/web`)

Dành cho trường hợp bạn muốn tách riêng 1 dịch vụ **Cloudflare Workers** cho Backend API và 1 dịch vụ **Cloudflare Pages** cho Frontend.

### Bước 1: Đẩy Backend (`apps/api`) lên Cloudflare Workers
```powershell
cd d:\DANoSQL\apps\api
npx wrangler deploy
```
Sau khi chạy xong, copy lại URL Worker được cấp, ví dụ:
`https://danosql-ecommerce-api.<ten-tai-khoan>.workers.dev`

### Bước 2: Trỏ Frontend về URL Worker và đẩy lên Cloudflare Pages
1. Tạo file `d:\DANoSQL\apps\web\.env.production` với nội dung (không có dấu `/` ở cuối):
   ```env
   NEXT_PUBLIC_API_URL=https://danosql-ecommerce-api.<ten-tai-khoan>.workers.dev
   ```
2. Quay về thư mục gốc và đẩy lên Cloudflare Pages:
   ```powershell
   cd d:\DANoSQL
   npm run deploy:cf
   ```

---

## (Tùy chọn) Kết Nối MongoDB Atlas Thật Trên Cloudflare (Miễn Phí M0)

Mặc định sau khi đẩy lên, web hoạt động ngay với **MongoDB Edge Mock Store**. Để kết nối trực tiếp vào **MongoDB Atlas (gói M0 Free)** bằng chuỗi `MONGODB_URI`:

1. **Nạp 5 Collections dữ liệu mẫu lên MongoDB Atlas từ máy tính:**
   ```powershell
   cd d:\DANoSQL
   $env:MONGODB_URI="mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/"
   npm run seed
   ```
2. **Khai báo biến `MONGODB_URI` cho Cloudflare Pages (Secret bảo mật):**
   ```powershell
   npx wrangler@latest pages secret put MONGODB_URI --project-name=dien-may-mini
   ```
   *(Dán chuỗi `mongodb+srv://...` vào rồi nhấn Enter).*
3. **Đẩy lại bản cập nhật để kích hoạt `nodejs_compat` trong `wrangler.toml`:**
   ```powershell
   npx wrangler@latest pages deploy apps/web/out --project-name=dien-may-mini --branch=main
   ```
4. Mở `https://dien-may-mini.pages.dev/api/health` — thấy `"database_mode": "MongoDB Atlas (Official Driver)"` là đã kết nối thành công!

---

## Tài Khoản Dùng Thử Sau Khi Deploy

Khi mở `https://dien-may-mini.pages.dev/login`, bạn có thể bấm chọn nhanh 1 trong 2 tài khoản demo:
- **Khách hàng:** `hoang.le@gmail.com` / `customer123`
- **Quản trị viên (Admin):** `admin@danosql-shop.vn` / `admin123`
