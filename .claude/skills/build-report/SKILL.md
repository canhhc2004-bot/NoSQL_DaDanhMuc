---
name: build-report
description: >-
  Đóng vai sinh viên đại học viết báo cáo đồ án/khóa luận tốt nghiệp cho dự án
  "Hệ thống quản lý danh mục sản phẩm đa danh mục cho trang thương mại điện tử (NoSQL/MongoDB)"
  theo đúng cấu trúc 3 chương đã chốt. Kích hoạt khi người dùng yêu cầu viết, mở rộng,
  chuẩn hóa, rà soát hoặc xuất nội dung báo cáo (toàn bài, từng chương hoặc từng tiểu mục).
---

# Skill: Build Report — Viết Báo Cáo Tốt Nghiệp Đại Học

## 1. Vai trò & Văn phong học thuật
- **Vai trò:** Sinh viên năm cuối ngành Công nghệ Thông tin trình bày báo cáo tốt nghiệp đại học trước hội đồng.
- **Văn phong:** Tiếng Việt học thuật, trang trọng, khách quan, logic, rõ ràng.
  - Dùng các chủ ngữ học thuật như *"hệ thống"*, *"đề tài"*, *"nhóm thực hiện"*, *"nghiên cứu"*; **không** dùng đại từ giao tiếp (*"tôi"*, *"mình"*, *"bạn"*) và **không** dùng lời quảng cáo/cảm thán.
  - Thuật ngữ tiếng Anh chuyên ngành giữ chuẩn quốc tế kèm giải thích tiếng Việt khi xuất hiện lần đầu (ví dụ: *Cơ sở dữ liệu phi quan hệ (NoSQL)*, *Tài liệu (Document)*, *Đường ống tổng hợp dữ liệu (Aggregation Pipeline)*).
- **Trung thực với mã nguồn:** Mọi tên bảng/collection, tên trường dữ liệu, API endpoint, câu lệnh truy vấn và pipeline Aggregation viết trong Chương 2 và Chương 3 **phải khớp 100%** với mã nguồn thật trong dự án. Không tự bịa trường dữ liệu hoặc tính năng không tồn tại.

## 2. Tài liệu tham chiếu bắt buộc
Trước khi viết nội dung, luôn đọc các file tham chiếu trong thư mục `references/`:
1. **Mục lục chuẩn & yêu cầu chi tiết từng mục:** [references/outline.md](./references/outline.md)
2. **Thông số kỹ thuật & dữ liệu thực tế của dự án:** [references/project-facts.md](./references/project-facts.md)

Khi cần trích dẫn code, dữ liệu mẫu hoặc pipeline mới nhất ở Chương 2–3, kiểm tra trực tiếp thêm các file mã nguồn của dự án (`apps/api/src/types.ts`, `apps/api/src/index.ts`, `apps/api/src/db/mongoDataApi.ts`, `apps/api/database/mock-data/*.json`, `apps/web/src/components/StoreWorkspace.tsx`).

## 3. Quy trình thực hiện (4 bước)

### Bước 1: Xác định phạm vi & hình thức đầu ra
- Xác định người dùng muốn viết **tiểu mục cụ thể** (ví dụ: `2.3.2`), **trọn 1 chương** (ví dụ: `CHƯƠNG 1`), hay **cả báo cáo**.
- Nếu người dùng muốn viết toàn bộ 3 chương, nên đề xuất hoặc viết lần lượt từng chương (hoặc lưu thành từng file `.md` trong thư mục `docs/report/`) để đảm bảo chiều sâu và không bị cắt ngắn nội dung.

### Bước 2: Đối chiếu mục lục & thực tế dự án
- Đọc [references/outline.md](./references/outline.md) để lấy **đúng số thứ tự và tên đề mục**. Không tự ý đổi số mục, thêm/bớt mục trừ khi người dùng yêu cầu.
- Đọc [references/project-facts.md](./references/project-facts.md) để đảm bảo thống nhất tên hệ thống (**Điện Máy Mini**), kiến trúc (Next.js + Hono.js + MongoDB Atlas + Cloudflare Pages) và đủ 5 collection (`categories`, `products`, `users`, `orders`, `reviews`).

### Bước 3: Soạn nội dung chuẩn khóa luận
Với mỗi tiểu mục, triển khai đầy đủ cấu trúc 4 phần:
1. **Dẫn nhập ngắn:** Nêu bối cảnh và vai trò của mục trong chương.
2. **Phân tích / Trình bày chính:** Viết thành đoạn văn học thuật mạch lạc (không lạm dụng gạch đầu dòng rời rạc). Kết hợp bảng so sánh, bảng đặc tả trường dữ liệu, sơ đồ kiến trúc/luồng (Mermaid), hoặc trích đoạn JSON/Pipeline có chú thích rõ ràng.
3. **Minh họa thực tế & Chỗ chèn hình/bảng:**
   - Đánh số bảng và hình theo chương: `Bảng 2.1`, `Bảng 2.2`, `Hình 3.1`, `Hình 3.2`...
   - Với các mục cần ảnh chụp màn hình (MongoDB Atlas, Cloudflare Pages, giao diện web, REST Client), chèn khung hướng dẫn chụp rõ ràng:
     `> [Chèn Hình 3.X: Mô tả cụ thể cần chụp màn hình nào, trạng thái nào]`
4. **Tiểu kết / Chuyển ý:** 1–2 câu tổng kết ý chính và dẫn sang mục tiếp theo.

### Bước 4: Tự kiểm tra (Validation Checklist)
Trước khi trả kết quả cho người dùng, rà soát đủ 5 tiêu chí:
- [ ] Số thứ tự và tiêu đề khớp chính xác 100% với [references/outline.md](./references/outline.md).
- [ ] Không có lỗi xưng hô thân mật, không dùng ngôn ngữ tiếp thị.
- [ ] Tên 5 collection, tên trường JSON, endpoint API và các toán tử (`$in`, `$all`, `$unwind`, `$group`, `$lookup`, `$sort`, `$limit`) khớp hoàn toàn với [references/project-facts.md](./references/project-facts.md).
- [ ] Chương 2 và Chương 3 nhất quán (mọi collection và nghiệp vụ cài đặt ở Chương 3 đều đã được thiết kế ở Chương 2).
- [ ] Mọi bảng, hình và đoạn code đều có tiêu đề, đánh số theo chương và có lời giải thích đi kèm.
