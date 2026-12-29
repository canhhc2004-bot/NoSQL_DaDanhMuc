# Tài Liệu Kiến Trúc & Chức Năng Hệ Thống

## 1. Phân Khu Chức Năng

| Khu vực Quản trị viên (`/admin`) | Khu vực Khách hàng (`/`) |
| :--- | :--- |
| 1. Đăng nhập quản trị | 1. Xem trang chủ & Sản phẩm nổi bật |
| 2. Quản lý danh mục sản phẩm (Thêm, Sửa, Xóa) | 2. Xem danh sách danh mục (Cây Cha - Con) |
| 3. Quản lý danh mục Cha và danh mục Con | 3. Xem danh sách sản phẩm |
| 4. Quản lý sản phẩm (Thêm, Sửa, Xóa) | 4. Lọc sản phẩm theo danh mục |
| 5. Gán một sản phẩm vào nhiều danh mục | 5. Tìm kiếm sản phẩm |
| 6. Tìm kiếm và lọc sản phẩm | 6. Xem chi tiết sản phẩm |
| 7. Quản lý tài khoản người dùng | 7. Xem sản phẩm theo nhiều danh mục khác nhau |
| 8. Thống kê số lượng sản phẩm và danh mục | |

## 2. Thiết Kế Schema NoSQL (MongoDB Atlas)

- **`categories`**: Sử dụng kết hợp **Parent Reference (`parent_id`)** và **Array of Ancestors (`ancestors`)** giúp dựng cây phân cấp Cha - Con và truy vấn toàn bộ sản phẩm thuộc nhánh con chỉ trong 1 truy vấn.
- **`products`**: Sử dụng mảng **Multi-key Index (`category_ids: string[]`)** giúp một sản phẩm thuộc nhiều danh mục đồng thời và hỗ trợ lọc theo toán tử `$in` (Hợp) hoặc `$all` (Giao thoa đa danh mục).
- **`users`**: Lưu thông tin định danh, phân quyền `role` (`admin` / `customer`) và trạng thái tài khoản `status` (`active` / `locked`).

> Dữ liệu mẫu của 3 collection nằm tại `apps/api/database/mock-data/`.

## 3. Cấu Trúc Ứng Dụng

| Thư mục | Vai trò | Công nghệ |
| :--- | :--- | :--- |
| `apps/web` | Giao diện Khách hàng & Quản trị viên | Next.js 14 (App Router), React 18, Tailwind CSS |
| `apps/api` | REST API, kết nối cơ sở dữ liệu | Hono.js, Cloudflare Workers |
| `docs` | Tài liệu dự án | Markdown |

