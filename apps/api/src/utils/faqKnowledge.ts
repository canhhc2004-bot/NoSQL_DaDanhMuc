export interface FaqItem {
  id: string;
  topic:
    | 'shipping'
    | 'payment'
    | 'voucher'
    | 'warranty'
    | 'order'
    | 'multicat'
    | 'laptop'
    | 'gaming'
    | 'audio_ergo'
    | 'account_store';
  q: string;
  a: string;
  tags: string[];
}

/**
 * KHO 200 CÂU HỎI & CÂU TRẢ LỜI THƯỜNG GẶP (FAQ) CHUẨN HÓA CHO SHOPMINI
 * Phủ đủ 10 nhóm nghiệp vụ TMĐT & thiết bị công nghệ đa danh mục.
 */
export const FAQ_200_ITEMS: FaqItem[] = [
  // =========================================================================
  // NHÓM 1: GIAO HÀNG & THỜI GIAN NHẬN HÀNG THEO VÙNG MIỀN (20 CÂU)
  // =========================================================================
  {
    id: 'faq-001',
    topic: 'shipping',
    q: 'Bao lâu thì nhận được hàng sau khi đặt mua?',
    a: 'Thời gian giao hàng cố định tại **ShopMini**: **Nội thành Hà Nội & TP.HCM** giao nhanh trong **2 giờ**; **Miền Bắc** từ **1 – 2 ngày**; **Miền Nam** từ **2 – 3 ngày**; **Miền Trung** từ **3 – 4 ngày** làm việc. Ngoài ra bạn có thể nhận trực tiếp tại Showroom sau **30 phút**.',
    tags: ['bao lau', 'nhan duoc hang', 'thoi gian giao', 'may ngay', 'giao hang'],
  },
  {
    id: 'faq-002',
    topic: 'shipping',
    q: 'Giao hàng về khu vực Miền Bắc mất bao lâu?',
    a: 'Đơn hàng giao về các tỉnh **Miền Bắc** (như Hải Phòng, Quảng Ninh, Bắc Ninh, Thái Nguyên, Nam Định, Hưng Yên...) nhận hàng trong **1 – 2 ngày** làm việc. Riêng nội thành Hà Nội hỗ trợ giao siêu tốc **2 giờ**.',
    tags: ['mien bac', 'ha noi', 'hai phong', 'thai nguyen', 'bac ninh', 'may ngay'],
  },
  {
    id: 'faq-003',
    topic: 'shipping',
    q: 'Giao hàng về khu vực Miền Nam mất mấy ngày?',
    a: 'Đơn hàng giao về các tỉnh **Miền Nam** (như Bình Dương, Đồng Nai, Cần Thơ, Vũng Tàu, Long An, Tây Ninh...) nhận hàng trong **2 – 3 ngày** làm việc. Riêng nội thành TP.HCM hỗ trợ giao nhanh trong **2 giờ**.',
    tags: ['mien nam', 'tp hcm', 'sai gon', 'binh duong', 'can tho', 'dong nai', 'may ngay'],
  },
  {
    id: 'faq-004',
    topic: 'shipping',
    q: 'Giao hàng về Miền Trung mất bao nhiêu ngày?',
    a: 'Đơn hàng giao về các tỉnh **Miền Trung** (như Đà Nẵng, Huế, Nghệ An, Thanh Hóa, Nha Trang, Quy Nhơn, Buôn Ma Thuột...) nhận hàng trong **3 – 4 ngày** làm việc.',
    tags: ['mien trung', 'da nang', 'hue', 'nghe an', 'nha trang', 'tay nguyen', 'may ngay'],
  },
  {
    id: 'faq-005',
    topic: 'shipping',
    q: 'Shop có giao hàng hỏa tốc trong ngày không?',
    a: 'Có! Với khách hàng tại nội thành **Hà Nội** và **TP.HCM**, ShopMini hỗ trợ **Giao nhanh 2H (ShopMini Express 2H)** — nhận hàng chỉ sau **2 giờ** kể từ khi duyệt đơn.',
    tags: ['hoa toc', 'trong ngay', 'giao nhanh', '2h', '2 gio', 'sieu toc'],
  },
  {
    id: 'faq-006',
    topic: 'shipping',
    q: 'Phí vận chuyển (phí ship) của shop là bao nhiêu?',
    a: 'Đơn hàng từ **500.000đ** trở lên được **MIỄN PHÍ VẬN CHUYỂN (Freeship)** toàn quốc. Với đơn dưới 500.000đ: Giao nhanh 2H phí **30.000đ**, Giao tiêu chuẩn toàn quốc phí **20.000đ**, Nhận tại Showroom **0đ**.',
    tags: ['phi ship', 'phi van chuyen', 'freeship', 'mien phi ship', '500k'],
  },
  {
    id: 'faq-007',
    topic: 'shipping',
    q: 'Đơn hàng bao nhiêu tiền thì được miễn phí ship?',
    a: 'Mọi đơn hàng có giá trị từ **500.000đ trở lên** đều được **Freeship 100%** toàn quốc (áp dụng cho cả Giao nhanh 2H lẫn Giao tiêu chuẩn GHN / Viettel Post).',
    tags: ['mien phi ship', 'freeship', '500k', 'bao nhieu tien'],
  },
  {
    id: 'faq-008',
    topic: 'shipping',
    q: 'Shop sử dụng đơn vị vận chuyển nào?',
    a: 'ShopMini sử dụng 3 hình thức: **ShopMini Express 2H** (đội giao nội bộ siêu tốc), **Giao Hàng Nhanh (GHN)**, **Viettel Post (VTP)** và **Giao Hàng Tiết Kiệm (GHTK)** cho đơn toàn quốc.',
    tags: ['don vi van chuyen', 'ghn', 'viettel post', 'ghtk', 'shipper'],
  },
  {
    id: 'faq-009',
    topic: 'shipping',
    q: 'Khi nhận hàng có được kiểm tra hàng (đồng kiểm) trước khi trả tiền không?',
    a: 'Có! ShopMini áp dụng chính sách **đồng kiểm 100% trước khi thanh toán**. Bạn được kiểm tra đúng mẫu mã, ngoại quan hộp nguyên vẹn, đúng số lượng rồi mới trả tiền cho shipper.',
    tags: ['dong kiem', 'kiem tra hang', 'mo hop', 'truoc khi thanh toan'],
  },
  {
    id: 'faq-010',
    topic: 'shipping',
    q: 'Shop có giao hàng vào Thứ 7, Chủ nhật hoặc buổi tối không?',
    a: 'Có! Đội giao nhanh nội thành 2H phục vụ từ **08:00 – 21:00 tất cả các ngày trong tuần** kể cả Thứ 7 và Chủ nhật. Bạn chỉ cần ghi khung giờ mong muốn vào ô **Ghi chú giao hàng** khi đặt mua.',
    tags: ['thu 7', 'chu nhat', 'cuoi tuan', 'buoi toi', 'gio giao'],
  },
  {
    id: 'faq-011',
    topic: 'shipping',
    q: 'Tôi có thể hẹn giờ giao hàng cụ thể được không?',
    a: 'Được bạn nhé! Khi đặt hàng trong Giỏ hàng, bạn nhập khung giờ thuận tiện (VD: *"Giao sau 17h30"* hoặc *"Giao giờ hành chính"*) vào ô **Ghi chú giao hàng**, shipper sẽ gọi xác nhận trước 15–30 phút.',
    tags: ['hen gio giao', 'ghi chu', 'gio hanh chinh', 'goi truoc'],
  },
  {
    id: 'faq-012',
    topic: 'shipping',
    q: 'Tôi muốn đặt online rồi ra Showroom lấy hàng trực tiếp được không?',
    a: 'Hoàn toàn được! Bạn chọn phương thức **"Nhận trực tiếp tại Showroom ShopMini"** (phí **0đ**). Máy sẽ được giữ sẵn sau **30 phút** tại Showroom Quận 3 TP.HCM hoặc Cầu Giấy Hà Nội.',
    tags: ['nhan tai showroom', 'ra cua hang lay', 'tu den lay', '0d'],
  },
  {
    id: 'faq-013',
    topic: 'shipping',
    q: 'Đặt hàng xong muốn đổi địa chỉ hoặc số điện thoại nhận hàng thì làm sao?',
    a: 'Nếu đơn đang ở trạng thái **Chờ duyệt** hoặc **Đã duyệt & Đóng gói**, bạn có thể hủy đơn đặt lại hoặc gọi ngay **Hotline 1900 8888** để nhân viên hỗ trợ đổi địa chỉ/SĐT trước khi bàn giao vận chuyển.',
    tags: ['doi dia chi', 'sua dia chi', 'doi so dien thoai', 'nham dia chi'],
  },
  {
    id: 'faq-014',
    topic: 'shipping',
    q: 'Nếu lúc shipper giao mà tôi đi vắng không nghe máy thì sao?',
    a: 'Shipper sẽ liên hệ lại tối đa **3 lần giao** trong 2–3 ngày liên tiếp. Bạn cũng có thể gọi lại cho shipper hoặc Hotline **1900 8888** để hẹn giờ giao lại thuận tiện hơn.',
    tags: ['di vang', 'khong nghe may', 'giao lai', 'hen lai'],
  },
  {
    id: 'faq-015',
    topic: 'shipping',
    q: 'Shop có giao hàng tới vùng sâu, vùng xa, hải đảo không?',
    a: 'Có! ShopMini giao hàng phủ khắp **63 tỉnh thành** toàn quốc qua Viettel Post & GHN. Riêng khu vực huyện đảo/xã vùng xa thời gian nhận có thể cộng thêm **1 – 2 ngày** so với khung vùng miền tiêu chuẩn.',
    tags: ['vung sau', 'vung xa', 'hai dao', '63 tinh thanh', 'toan quoc'],
  },
  {
    id: 'faq-016',
    topic: 'shipping',
    q: 'Hàng điện tử giá trị cao như Laptop, Màn hình đóng gói vận chuyển có an toàn không?',
    a: 'Rất an toàn! Mọi thiết bị công nghệ đều được bọc **xốp chống sốc 3 lớp**, dán **tem niêm phong vỡ**, có **bảo hiểm hàng hóa 100%** trong suốt quá trình vận chuyển. Nếu móp méo khi giao, bạn có quyền từ chối nhận ngay.',
    tags: ['dong goi', 'chong soc', 'an toan', 'vo man hinh', 'bao hiem hang hoa'],
  },
  {
    id: 'faq-017',
    topic: 'shipping',
    q: 'Làm sao biết mã vận đơn của đơn hàng mình đã đặt?',
    a: 'Ngay khi Shop bấm **Bàn giao Vận chuyển**, hệ thống tự cấp **Mã vận đơn** (VD: `DMM2H-...`, `GHN-...`, `VTP-...`) và hiển thị trực tiếp trong mục **Lịch sử mua hàng** hoặc bạn hỏi ngay chatbot này.',
    tags: ['ma van don', 'tracking', 'theo doi giao hang'],
  },
  {
    id: 'faq-018',
    topic: 'shipping',
    q: 'Ghế công thái học hoặc bàn nâng hạ cồng kềnh giao thế nào, có hỗ trợ lắp đặt không?',
    a: 'Tại nội thành Hà Nội & TP.HCM, kỹ thuật viên giao và **hỗ trợ lắp đặt tận nơi miễn phí**. Với khách tỉnh (Miền Bắc 1–2 ngày, Miền Nam 2–3 ngày, Miền Trung 3–4 ngày), sản phẩm đóng thùng gọn kèm bộ dụng cụ & video hướng dẫn lắp trong 10 phút.',
    tags: ['lap dat', 'ghe cong thai hoc', 'ban nang ha', 'cong kenh'],
  },
  {
    id: 'faq-019',
    topic: 'shipping',
    q: 'Tôi có thể nhờ người thân nhận hộ đơn hàng được không?',
    a: 'Được bạn nhé! Bạn chỉ cần ghi tên và SĐT người nhận hộ vào ô **Ghi chú giao hàng** (hoặc báo trước khi shipper gọi) để bàn giao đúng người.',
    tags: ['nhan ho', 'nguoi than nhan', 'giao cho nguoi khac'],
  },
  {
    id: 'faq-020',
    topic: 'shipping',
    q: 'Đặt hàng ban đêm thì khi nào shop bắt đầu giao?',
    a: 'Đơn đặt sau **21:00** sẽ được hệ thống ghi nhận ngay lập tức và ưu tiên duyệt + xuất kho từ **08:00 sáng hôm sau** (nội thành nhận trước 10:00, liên tỉnh giao theo mốc Miền Bắc 1–2 ngày, Miền Nam 2–3 ngày, Miền Trung 3–4 ngày).',
    tags: ['dat ban dem', 'dat khuya', 'sau 21h', 'khi nao giao'],
  },

  // =========================================================================
  // NHÓM 2: THANH TOÁN, TRẢ GÓP 0% & HÓA ĐƠN VAT (20 CÂU)
  // =========================================================================
  {
    id: 'faq-021',
    topic: 'payment',
    q: 'Shop hỗ trợ những phương thức thanh toán nào?',
    a: 'ShopMini hỗ trợ 3 phương thức: **Thanh toán khi nhận hàng (COD)**, **Chuyển khoản QR Ngân hàng (VietQR MB Bank)** và **Ví điện tử MoMo / VNPay**.',
    tags: ['phuong thuc thanh toan', 'cod', 'vietqr', 'momo', 'vnpay'],
  },
  {
    id: 'faq-022',
    topic: 'payment',
    q: 'Số tài khoản ngân hàng chuyển khoản của ShopMini là gì?',
    a: 'Thông tin chuyển khoản chính thức: Ngân hàng **MB Bank (Quân Đội)** — Số tài khoản: **`0988 686 888`** — Chủ tài khoản: **SHOPMINI OFFICIAL** — Nội dung: Mã đơn hàng + SĐT.',
    tags: ['so tai khoan', 'stk', 'chuyen khoan', 'mb bank', 'vietqr'],
  },
  {
    id: 'faq-023',
    topic: 'payment',
    q: 'Mua hàng giá trị cao trên 20 triệu có được thanh toán COD không?',
    a: 'Có! ShopMini vẫn hỗ trợ thanh toán **COD** (tiền mặt hoặc chuyển khoản trực tiếp khi đồng kiểm cùng shipper) cho mọi đơn hàng chính hãng.',
    tags: ['cod', 'gia tri cao', 'tren 20 trieu', 'tra tien mat'],
  },
  {
    id: 'faq-024',
    topic: 'payment',
    q: 'Shop có hỗ trợ mua trả góp 0% lãi suất không?',
    a: 'Có! ShopMini hỗ trợ **trả góp 0% lãi suất** qua thẻ tín dụng của hơn 25 ngân hàng (kỳ hạn 3, 6, 9, 12 tháng) hoặc trả góp qua công ty tài chính chỉ cần **CCCD gắn chip**.',
    tags: ['tra gop', '0%', 'lai suat', 'the tin dung', 'cccd'],
  },
  {
    id: 'faq-025',
    topic: 'payment',
    q: 'Điều kiện để mua trả góp 0% qua thẻ tín dụng là gì?',
    a: 'Chỉ cần đơn hàng từ **3.000.000đ** trở lên và thẻ tín dụng (Visa/Mastercard/JCB) còn đủ hạn mức. Không cần chứng minh thu nhập, duyệt tự động trong **5 phút**.',
    tags: ['dieu kien tra gop', 'the tin dung', 'han muc', 'visa'],
  },
  {
    id: 'faq-026',
    topic: 'payment',
    q: 'Không có thẻ tín dụng thì có mua trả góp được không?',
    a: 'Được bạn nhé! Bạn có thể làm hồ sơ trả góp bằng **CCCD gắn chip** (đủ từ 18 tuổi), trả trước từ **10% – 30%** giá trị máy, duyệt hồ sơ nhanh trong **15 – 30 phút** tại Showroom hoặc online qua Hotline **1900 8888**.',
    tags: ['khong co the tin dung', 'tra gop cccd', 'tra truoc', 'sinh vien tra gop'],
  },
  {
    id: 'faq-027',
    topic: 'payment',
    q: 'Mua hàng tại ShopMini có xuất hóa đơn đỏ VAT công ty không?',
    a: 'Có! **100% sản phẩm** đều là hàng chính hãng nên hỗ trợ xuất **hóa đơn điện tử VAT** cho cá nhân và doanh nghiệp ngay trong ngày nhận hàng (giá niêm yết đã bao gồm VAT).',
    tags: ['hoa don vat', 'hoa don do', 'cong ty', 'doanh nghiep', 'thue'],
  },
  {
    id: 'faq-028',
    topic: 'payment',
    q: 'Làm sao yêu cầu xuất hóa đơn VAT khi đặt online?',
    a: 'Bạn chỉ cần ghi **Tên công ty, Mã số thuế (MST) và Email nhận hóa đơn** vào ô **Ghi chú giao hàng** khi đặt mua, hoặc gửi qua email `cskh@shopmini.vn` kèm mã đơn hàng.',
    tags: ['xuat hoa don', 'ma so thue', 'mst', 'hoa don dien tu'],
  },
  {
    id: 'faq-029',
    topic: 'payment',
    q: 'Thanh toán qua VietQR hoặc MoMo/VNPay có bị mất phí giao dịch không?',
    a: 'Hoàn toàn **miễn phí giao dịch (0đ)**. Bạn chỉ thanh toán đúng số tiền hiển thị ở dòng **Tổng thanh toán** sau khi đã trừ Voucher.',
    tags: ['phi giao dich', 'momo', 'vnpay', 'vietqr', 'mien phi'],
  },
  {
    id: 'faq-030',
    topic: 'payment',
    q: 'Tôi lỡ chuyển khoản nhầm số tiền hoặc quên ghi mã đơn thì xử lý sao?',
    a: 'Bạn đừng lo nhé! Hãy chụp biên lai chuyển khoản và liên hệ ngay **Hotline 1900 8888** hoặc email `cskh@shopmini.vn`, kế toán sẽ đối soát và xác nhận đơn trong vòng **15 phút**.',
    tags: ['chuyen khoan nham', 'quen noi dung', 'bien lai', 'doi soat'],
  },
  {
    id: 'faq-031',
    topic: 'payment',
    q: 'Nếu tôi hủy đơn đã thanh toán chuyển khoản thì bao lâu được hoàn tiền?',
    a: 'ShopMini hoàn tiền **100%** về đúng tài khoản ngân hàng hoặc ví điện tử của bạn trong vòng **24 giờ làm việc** (tối đa 1–3 ngày với thẻ quốc tế).',
    tags: ['hoan tien', 'bao lau nhan lai tien', 'huy don da thanh toan'],
  },
  {
    id: 'faq-032',
    topic: 'payment',
    q: 'Giá hiển thị trên website đã bao gồm thuế VAT chưa?',
    a: 'Tất cả giá bán niêm yết trên **ShopMini** đều là **giá cuối cùng đã bao gồm VAT**, tuyệt đối không phát sinh phụ phí ẩn khi thanh toán.',
    tags: ['gia da gom vat', 'phu phi', 'thue vat'],
  },
  {
    id: 'faq-033',
    topic: 'payment',
    q: 'Shop có chấp nhận quẹt thẻ trực tiếp tại Showroom không?',
    a: 'Có! Cả 2 Showroom (Quận 3 TP.HCM & Cầu Giấy Hà Nội) đều hỗ trợ quẹt thẻ **ATM nội địa, Visa, Mastercard, JCB, Apple Pay, Samsung Pay** hoàn toàn miễn phí quẹt thẻ.',
    tags: ['quet the', 'pos', 'apple pay', 'tai showroom'],
  },
  {
    id: 'faq-034',
    topic: 'payment',
    q: 'Có cần đặt cọc trước khi đặt mua Laptop hay Màn hình online không?',
    a: 'Không bắt buộc đặt cọc cho đơn lẻ thông thường — bạn có thể chọn **COD thanh toán khi nhận hàng** sau khi kiểm tra đúng sản phẩm.',
    tags: ['dat coc', 'coc truoc', 'mua online'],
  },
  {
    id: 'faq-035',
    topic: 'payment',
    q: 'Mua số lượng nhiều cho công ty có được ký hợp đồng và thanh toán chuyển khoản công ty không?',
    a: 'Có! Với đơn hàng doanh nghiệp/trường học (từ 3 máy trở lên), ShopMini cung cấp đầy đủ **báo giá dấu đỏ, hợp đồng mua bán, hóa đơn VAT** và chính sách chiết khấu riêng qua Hotline **1900 8888**.',
    tags: ['mua so luong lon', 'doanh nghiep', 'hop dong', 'bao gia'],
  },
  {
    id: 'faq-036',
    topic: 'payment',
    q: 'Trả góp 0% có được áp dụng đồng thời với giá Flash Sale không?',
    a: 'Có! Các sản phẩm đang giảm giá **Flash Sale** tại ShopMini vẫn được hỗ trợ **trả góp 0% lãi suất** theo đúng giá ưu đãi đang hiển thị.',
    tags: ['tra gop flash sale', 'uu dai tra gop'],
  },
  {
    id: 'faq-037',
    topic: 'payment',
    q: 'Tôi có thể thanh toán một phần tiền mặt và một phần chuyển khoản không?',
    a: 'Được bạn nhé! Bạn có thể thanh toán kết hợp **tiền mặt + chuyển khoản** khi mua tại Showroom hoặc khi nhận hàng đồng kiểm với shipper.',
    tags: ['ket hop thanh toan', 'tien mat va chuyen khoan'],
  },
  {
    id: 'faq-038',
    topic: 'payment',
    q: 'Tại sao tổng tiền đơn hàng của tôi khác với giá gốc sản phẩm?',
    a: 'Tổng thanh toán cuối cùng được hệ thống tính minh bạch theo công thức: **Tạm tính tiền hàng + Phí vận chuyển (0đ nếu đơn ≥ 500K) − Giảm giá Voucher**. Bạn có thể xem rõ từng dòng ngay trong chi tiết đơn hàng.',
    tags: ['tong tien', 'tinh tien', 'tam tinh', 'lech tien'],
  },
  {
    id: 'faq-039',
    topic: 'payment',
    q: 'Chuyển khoản xong có cần gửi ảnh biên lai cho shop không?',
    a: 'Nếu bạn ghi đúng **Mã đơn hàng** trong nội dung chuyển khoản thì hệ thống tự đối soát nhanh. Bạn có thể gửi thêm biên lai qua Hotline/Zalo **1900 8888** nếu cần duyệt giao hỏa tốc ngay lập tức.',
    tags: ['gui bien lai', 'xac nhan chuyen khoan'],
  },
  {
    id: 'faq-040',
    topic: 'payment',
    q: 'Shop có hỗ trợ thanh toán bằng ví trả sau MoMo hoặc Kredivo không?',
    a: 'Có! Khi chọn **Ví điện tử MoMo / VNPay**, bạn có thể chọn nguồn tiền từ **Ví Trả Sau MoMo** ngay trên ứng dụng để chia nhỏ kỳ thanh toán linh hoạt.',
    tags: ['vi tra sau', 'momo tra sau', 'kredivo'],
  },

  // =========================================================================
  // NHÓM 3: MÃ GIẢM GIÁ (VOUCHER), FLASH SALE & QUÀ TẶNG (20 CÂU)
  // =========================================================================
  {
    id: 'faq-041',
    topic: 'voucher',
    q: 'Hiện tại shop đang có những mã giảm giá (Voucher) nào?',
    a: 'ShopMini đang áp dụng 3 mã Voucher chính thức ngay trong Giỏ hàng:\n• **`DIENMAY50K`**: Giảm **50.000đ** cho đơn từ **500.000đ**.\n• **`FLASH100K`**: Giảm **100.000đ** cho đơn từ **3.000.000đ**.\n• **`VIP5`**: Giảm **5%** (tối đa **500.000đ**) cho đơn từ **1.000.000đ**.',
    tags: ['voucher', 'ma giam gia', 'dienmay50k', 'flash100k', 'vip5', 'khuyen mai'],
  },
  {
    id: 'faq-042',
    topic: 'voucher',
    q: 'Mã DIENMAY50K áp dụng cho đơn hàng nào?',
    a: 'Mã **`DIENMAY50K`** giảm thẳng **50.000đ** cho mọi đơn hàng có tổng tiền hàng từ **500.000đ trở lên** (kết hợp cùng Freeship toàn quốc).',
    tags: ['dienmay50k', '50k', '500k'],
  },
  {
    id: 'faq-043',
    topic: 'voucher',
    q: 'Mã FLASH100K giảm bao nhiêu và điều kiện gì?',
    a: 'Mã **`FLASH100K`** giảm ngay **100.000đ** cho mọi đơn hàng từ **3.000.000đ trở lên** — rất phù hợp khi mua màn hình, tai nghe, bàn phím, ghế công thái học hoặc phụ kiện cao cấp.',
    tags: ['flash100k', '100k', '3 trieu'],
  },
  {
    id: 'faq-044',
    topic: 'voucher',
    q: 'Mã VIP5 giảm được tối đa bao nhiêu tiền?',
    a: 'Mã **`VIP5`** giảm **5% tổng tiền hàng** (tối đa **500.000đ**) cho đơn từ **1.000.000đ trở lên**. Với đơn từ 10 triệu trở lên (như Laptop, iPhone, Màn hình OLED), dùng **`VIP5`** sẽ có lợi nhất (giảm trọn **500.000đ**)!',
    tags: ['vip5', 'giam 5%', 'toi da 500k', 'ma nao loi nhat'],
  },
  {
    id: 'faq-045',
    topic: 'voucher',
    q: 'Cách nhập mã giảm giá ở đâu trên website?',
    a: 'Bạn thêm sản phẩm vào **Giỏ hàng**, mở ngăn Giỏ hàng bên phải ➔ kéo tới mục **Mã giảm giá (Voucher)** ➔ bấm chọn nhanh 1 trong 3 mã (`DIENMAY50K`, `FLASH100K`, `VIP5`) hoặc gõ mã rồi bấm **Áp dụng**.',
    tags: ['cach nhap ma', 'nhap voucher o dau', 'ap dung ma'],
  },
  {
    id: 'faq-046',
    topic: 'voucher',
    q: 'Một đơn hàng có dùng được nhiều mã giảm giá cùng lúc không?',
    a: 'Mỗi đơn hàng áp dụng tối đa **1 mã Voucher tốt nhất**, nhưng **VẪN được cộng dồn** với giá giảm **Flash Sale** của sản phẩm và chương trình **Freeship đơn từ 500K**!',
    tags: ['nhieu ma cung luc', 'chong ma', 'cong don'],
  },
  {
    id: 'faq-047',
    topic: 'voucher',
    q: 'Đơn trên 10 triệu nên chọn mã nào để giảm nhiều tiền nhất?',
    a: 'Với đơn từ **10.000.000đ** trở lên, bạn nên chọn mã **`VIP5`** để được giảm tối đa **500.000đ** (nhiều hơn gấp 5 lần so với `FLASH100K`).',
    tags: ['don 10 trieu', 'chon ma nao', 'giam nhieu nhat'],
  },
  {
    id: 'faq-048',
    topic: 'voucher',
    q: 'Đơn từ 2 triệu đến 5 triệu nên dùng mã giảm giá nào?',
    a: 'Từ **1 – 2 triệu**: dùng **`VIP5`** (giảm 50K–100K). Từ **2 – 10 triệu**: **`VIP5`** luôn lợi nhất (giảm 100K–500K). Đơn **500K – dưới 1 triệu**: dùng **`DIENMAY50K`** (giảm 50K).',
    tags: ['don 2 trieu', 'don 5 trieu', 'so sanh voucher'],
  },
  {
    id: 'faq-049',
    topic: 'voucher',
    q: 'Mua hàng tại ShopMini có quà tặng kèm gì không?',
    a: 'Khi mua máy tại ShopMini, bạn được **tặng gói cài đặt phần mềm cơ bản + vệ sinh, bảo dưỡng máy miễn phí 12 tháng**, kèm Freeship 2H cho đơn từ 500K và mã giảm giá trực tiếp.',
    tags: ['qua tang', 'tang kem', 've sinh may', 'cai dat mien phi'],
  },
  {
    id: 'faq-050',
    topic: 'voucher',
    q: 'Chương trình Flash Sale diễn ra khi nào và xem ở đâu?',
    a: 'Khu vực **Flash Sale — Giá Sốc Hôm Nay** hiển thị ngay trên **Trang chủ** kèm đồng hồ đếm ngược, hoặc bạn vào danh mục **Khuyến mãi & Flash Sale** để xem toàn bộ sản phẩm đang giảm sâu.',
    tags: ['flash sale', 'khuyen mai hom nay', 'san deal'],
  },
  {
    id: 'faq-051',
    topic: 'voucher',
    q: 'Học sinh, sinh viên mua laptop có được ưu đãi thêm không?',
    a: 'Có! Sinh viên được áp dụng đầy đủ giá Flash Sale, mã giảm giá **`VIP5`** (giảm tới 500.000đ), **trả góp 0%** và tặng gói **cài đặt phần mềm học tập + vệ sinh máy miễn phí 12 tháng**.',
    tags: ['sinh vien', 'hoc sinh', 'uu dai sinh vien', 'back to school'],
  },
  {
    id: 'faq-052',
    topic: 'voucher',
    q: 'Tại sao tôi nhập mã giảm giá mà hệ thống báo chưa đủ điều kiện?',
    a: 'Hãy kiểm tra tổng tiền hàng tối thiểu của mã: **`DIENMAY50K`** cần ≥ **500.000đ**, **`VIP5`** cần ≥ **1.000.000đ**, **`FLASH100K`** cần ≥ **3.000.000đ** (tính theo tiền hàng trước phí ship).',
    tags: ['khong dung duoc ma', 'loi voucher', 'chua du dieu kien'],
  },
  {
    id: 'faq-053',
    topic: 'voucher',
    q: 'Khách hàng mới đăng ký tài khoản có ưu đãi gì?',
    a: 'Thành viên mới được giảm trực tiếp qua các mã **`DIENMAY50K` / `FLASH100K` / `VIP5`**, hưởng giá ưu đãi **Flash Sale đến 15%**, Freeship từ 500K và theo dõi tiến trình đơn hàng thời gian thực.',
    tags: ['thanh vien moi', 'khach moi', 'uu dai dang ky'],
  },
  {
    id: 'faq-054',
    topic: 'voucher',
    q: 'Giá Flash Sale có áp dụng khi mua trực tiếp tại Showroom không?',
    a: 'Có! Giá **Online Giá Rẻ Quá / Flash Sale** áp dụng đồng nhất cho cả đặt hàng online lẫn đặt giữ hàng nhận tại Showroom ShopMini.',
    tags: ['gia showroom', 'gia online', 'dong nhat gia'],
  },
  {
    id: 'faq-055',
    topic: 'voucher',
    q: 'Tôi có thể xem những sản phẩm vừa là Gaming vừa đang Flash Sale không?',
    a: 'Có! Bạn vào mục **Lọc kết hợp danh mục** rồi bấm 1 chạm vào tổ hợp nhanh **`Gaming ∩ Flash Sale`** (truy vấn MongoDB `$all`) để lọc chính xác các sản phẩm Gaming đang giảm giá.',
    tags: ['gaming flash sale', 'loc giam gia', 'san pham gaming giam gia'],
  },
  {
    id: 'faq-056',
    topic: 'voucher',
    q: 'Tôi có thể xem các sản phẩm Văn phòng đang giảm giá không?',
    a: 'Bạn chỉ cần vào **Lọc kết hợp danh mục** và bấm tổ hợp nhanh **`Văn phòng ∩ Flash Sale`** để xem ngay toàn bộ thiết bị làm việc, laptop và đồ công thái học đang ưu đãi.',
    tags: ['van phong flash sale', 'do van phong giam gia'],
  },
  {
    id: 'faq-057',
    topic: 'voucher',
    q: 'Nếu tôi hủy đơn hàng thì mã Voucher có dùng lại cho đơn mới được không?',
    a: 'Được bạn nhé! Các mã **`DIENMAY50K`, `FLASH100K`, `VIP5`** vẫn áp dụng bình thường khi bạn đặt đơn mới.',
    tags: ['dung lai voucher', 'huy don mat ma'],
  },
  {
    id: 'faq-058',
    topic: 'voucher',
    q: 'Mua combo nhiều sản phẩm (VD: Laptop + Chuột + Màn hình) có giảm thêm không?',
    a: 'Khi mua gộp nhiều sản phẩm trong 1 giỏ hàng, tổng đơn dễ đạt ngưỡng **Freeship 500K** và tối đa mức giảm **500.000đ** của mã **`VIP5`**. Với đơn combo từ 30 triệu trở lên, bạn có thể gọi **1900 8888** để nhận thêm ưu đãi phụ kiện.',
    tags: ['mua combo', 'mua nhieu san pham', 'giam them'],
  },
  {
    id: 'faq-059',
    topic: 'voucher',
    q: 'Quên nhập mã giảm giá sau khi lỡ bấm đặt hàng thì làm sao?',
    a: 'Nếu đơn đang ở trạng thái **Chờ duyệt**, bạn chỉ cần vào **Lịch sử mua hàng** bấm **Hủy đơn hàng** (chọn lý do *Muốn áp dụng ưu đãi khác*) rồi đặt lại đơn mới có nhập mã Voucher chỉ mất 30 giây.',
    tags: ['quen nhap ma', 'quen voucher', 'dat lai'],
  },
  {
    id: 'faq-060',
    topic: 'voucher',
    q: 'Giá sản phẩm có thay đổi bất ngờ khi đang ở trong giỏ hàng không?',
    a: 'Hệ thống luôn xác thực giá thực tế trực tiếp từ **MongoDB Atlas** tại thời điểm chốt đơn và hiển thị rõ ràng trước khi bạn bấm **Xác nhận Đặt mua**.',
    tags: ['thay doi gia', 'gia trong gio hang'],
  },

  // =========================================================================
  // NHÓM 4: ĐỔI TRẢ 30 NGÀY & BẢO HÀNH 24 THÁNG (20 CÂU)
  // =========================================================================
  {
    id: 'faq-061',
    topic: 'warranty',
    q: 'Chính sách đổi trả, hoàn hàng của ShopMini như thế nào?',
    a: 'ShopMini hỗ trợ **hoàn hàng / đổi trả trong vòng 7 ngày kể từ khi nhận hàng** cho các trường hợp: **lỗi kỹ thuật** (không lên nguồn, không nhận sạc), **hư hỏng khi vận chuyển** (vỡ màn, móp méo), **giao sai sản phẩm**, **không đúng mô tả/cấu hình**, hoặc **thiếu phụ kiện quan trọng**. Không áp dụng nếu khách đổi ý, tự làm rơi vỡ, tự ý sửa chữa, quá 7 ngày hoặc không chứng minh được mua tại ShopMini.',
    tags: ['doi tra', 'hoan hang', '7 ngay', '1 doi 1', 'chinh sach doi tra', 'chinh sach hoan hang'],
  },
  {
    id: 'faq-062',
    topic: 'warranty',
    q: 'Sản phẩm tại ShopMini được bảo hành bao lâu?',
    a: 'Mọi thiết bị được **bảo hành điện tử chính hãng 24 tháng** (hoặc theo tiêu chuẩn hãng sản xuất như Apple, ASUS, Sony, LG, Dell, Logitech, Razer, Sihoo) trên toàn quốc.',
    tags: ['bao hanh', '24 thang', 'bao hanh bao lau', 'bao hanh dien tu'],
  },
  {
    id: 'faq-063',
    topic: 'warranty',
    q: 'Hàng tại ShopMini có phải chính hãng nguyên seal không?',
    a: 'Cam kết **100% hàng chính hãng nguyên hộp, nguyên seal**, đầy đủ số Serial/IMEI kiểm tra trực tiếp trên website của hãng và có hóa đơn VAT đầy đủ.',
    tags: ['chinh hang', 'nguyen seal', 'check serial', 'hang gia'],
  },
  {
    id: 'faq-064',
    topic: 'warranty',
    q: 'Điều kiện để được chấp nhận hoàn hàng / đổi trả tại ShopMini là gì?',
    a: 'Có **6 điều kiện chấp nhận hoàn hàng**: (1) Gửi yêu cầu trong vòng **7 ngày** kể từ khi nhận hàng; (2) Sản phẩm **lỗi kỹ thuật, hư hỏng vận chuyển, giao sai hoặc không đúng mô tả**; (3) Hoàn trả **đầy đủ phụ kiện, quà tặng** nếu có; (4) **Ưu tiên còn đầy đủ hộp và bao bì**; (5) Có **ảnh hoặc video bằng chứng** khi cần; (6) Đơn hàng đã giao thành công và xác định rõ sản phẩm mua tại ShopMini.',
    tags: ['dieu kien doi tra', 'dieu kien hoan hang', '6 dieu kien', 'con hop', 'loi nha san xuat'],
  },
  {
    id: 'faq-065',
    topic: 'warranty',
    q: 'Tôi ở tỉnh xa không gần Showroom thì gửi bảo hành bằng cách nào?',
    a: 'Bạn chỉ cần gọi **Hotline 1900 8888**, ShopMini sẽ hướng dẫn gửi máy về trung tâm bảo hành gần nhất hoặc **hỗ trợ thu hồi tận nhà qua chuyển phát** (miễn phí vận chuyển 2 chiều nếu phát sinh lỗi đủ điều kiện hoàn hàng trong 7 ngày đầu).',
    tags: ['bao hanh tinh xa', 'gui bao hanh', 'o tinh bao hanh sao'],
  },
  {
    id: 'faq-066',
    topic: 'warranty',
    q: 'Thời gian xử lý bảo hành mất bao lâu?',
    a: 'Với lỗi phần mềm hoặc vệ sinh cài đặt: xử lý ngay trong **30 – 60 phút**. Với bảo hành linh kiện chính hãng: từ **3 – 7 ngày làm việc** (có cập nhật tiến độ qua SĐT/Email).',
    tags: ['thoi gian bao hanh', 'sua bao lau', 'cho bao hanh'],
  },
  {
    id: 'faq-067',
    topic: 'warranty',
    q: 'Mất phiếu bảo hành giấy thì có được bảo hành không?',
    a: 'Vẫn được bảo hành bình thường bạn nhé! ShopMini áp dụng **bảo hành điện tử theo Số điện thoại, Mã đơn hàng (`DH-2026-...`) và Số Serial máy** nên không cần giữ phiếu giấy.',
    tags: ['mat phieu bao hanh', 'bao hanh dien tu', 'so dien thoai'],
  },
  {
    id: 'faq-068',
    topic: 'warranty',
    q: 'Màn hình bị điểm chết (dead pixel) hoặc hở sáng có được đổi mới không?',
    a: 'Trong **7 ngày đầu**, nếu màn hình gặp lỗi sọc màn, lỗi hiển thị, vỡ do vận chuyển hoặc điểm chết vượt quy chuẩn của hãng (LG/Dell/ASUS), ShopMini hỗ trợ **hoàn hàng / đổi mới 1 đổi 1 miễn phí**.',
    tags: ['diem chet', 'ho sang', 'soc man hinh', 'bao hanh man hinh'],
  },
  {
    id: 'faq-069',
    topic: 'warranty',
    q: 'Máy bị rơi vỡ hoặc đổ nước vào có được bảo hành miễn phí không?',
    a: 'Các trường hợp tác động vật lý (rơi vỡ, nứt màn hình, vào chất lỏng, cháy nổ do nguồn điện sai) không thuộc diện bảo hành miễn phí của hãng, nhưng trung tâm kỹ thuật của shop vẫn **hỗ trợ sửa chữa/thay linh kiện chính hãng với chi phí ưu đãi**.',
    tags: ['roi vo', 'vao nuoc', 'do nuoc', 'sua chua dich vu'],
  },
  {
    id: 'faq-070',
    topic: 'warranty',
    q: 'Hoàn hàng / đổi trả trong 7 ngày có mất phí ship 2 chiều không?',
    a: 'Nếu sản phẩm lỗi kỹ thuật, hư hỏng vận chuyển, giao sai hoặc không đúng mô tả theo 6 điều kiện của ShopMini, shop **chịu 100% chi phí vận chuyển 2 chiều** cho bạn.',
    tags: ['phi ship doi tra', 'doi tra mat phi khong'],
  },
  {
    id: 'faq-071',
    topic: 'warranty',
    q: 'Khách hàng đổi ý, không còn nhu cầu sử dụng thì có được hoàn hàng không?',
    a: 'Theo chính sách thông thường tại ShopMini, trường hợp **khách hàng đổi ý, không còn nhu cầu sử dụng** sẽ **không đủ điều kiện hoàn hàng**. ShopMini chỉ xem xét hoàn hàng trong 7 ngày khi sản phẩm bị lỗi kỹ thuật, hư hỏng khi vận chuyển, giao sai, không đúng mô tả hoặc thiếu phụ kiện quan trọng.',
    tags: ['doi y', 'doi sang mau khac', 'bu chenh lech'],
  },
  {
    id: 'faq-072',
    topic: 'warranty',
    q: 'Sản phẩm Apple (MacBook, iPhone, AirPods, Apple Watch) bảo hành ở đâu?',
    a: 'Được bảo hành chính hãng tại **toàn bộ Trung tâm Bảo hành Ủy quyền Apple (AASP)** trên toàn quốc và hỗ trợ tiếp nhận trực tiếp tại 2 Showroom của ShopMini.',
    tags: ['bao hanh apple', 'macbook', 'iphone', 'airpods', 'aasp'],
  },
  {
    id: 'faq-073',
    topic: 'warranty',
    q: 'Tai nghe bị lệch âm lượng 1 bên hoặc không sạc được có được đổi mới không?',
    a: 'Có! Nếu phát sinh lỗi kỹ thuật trong **7 ngày đầu**, shop hỗ trợ **hoàn hàng / đổi mới 1 đổi 1 ngay lập tức**; sau 7 ngày sẽ được bảo hành chính hãng miễn phí đến hết **24 tháng**.',
    tags: ['bao hanh tai nghe', 'lech ben', 'khong sac duoc'],
  },
  {
    id: 'faq-074',
    topic: 'warranty',
    q: 'Chuột gaming bị double-click hoặc bàn phím cơ bị liệt phím bảo hành thế nào?',
    a: 'Lỗi double-click, lỗi switch, lỗi mạch LED hoặc mất kết nối không dây đều thuộc lỗi phần cứng của hãng — được **hoàn hàng / đổi mới trong 7 ngày đầu** và **bảo hành 24 tháng** miễn phí.',
    tags: ['double click', 'liet phim', 'bao hanh chuot', 'bao hanh ban phim'],
  },
  {
    id: 'faq-075',
    topic: 'warranty',
    q: 'Ghế công thái học Sihoo bảo hành những bộ phận nào?',
    a: 'Bảo hành chính hãng **24 tháng** cho **piston nâng hạ, khung chân, bánh xe, mâm ghế và cơ cấu ngả lưng**.',
    tags: ['bao hanh ghe', 'sihoo', 'piston'],
  },
  {
    id: 'faq-076',
    topic: 'warranty',
    q: 'Shop có hỗ trợ vệ sinh laptop và tra keo tản nhiệt miễn phí không?',
    a: 'Có! Khách mua laptop tại ShopMini được **tặng gói vệ sinh máy & cài đặt phần mềm miễn phí trong 12 tháng** tại Showroom.',
    tags: ['ve sinh laptop', 'keo tan nhiet', 'bao duong'],
  },
  {
    id: 'faq-077',
    topic: 'warranty',
    q: 'Khi nhận hàng thấy hộp bị móp méo hoặc rách niêm phong thì phải làm gì?',
    a: 'Bạn **từ chối nhận hàng ngay lúc đồng kiểm**, chụp ảnh/quay video gói hàng và báo **Hotline 1900 8888** để shop lập tức xuất đổi 1 sản phẩm mới nguyên seal gửi lại miễn phí.',
    tags: ['hop mop meo', 'rach seal', 'tu choi nhan hang'],
  },
  {
    id: 'faq-078',
    topic: 'warranty',
    q: 'Pin laptop hoặc điện thoại bị chai có được bảo hành không?',
    a: 'Nếu pin bị phồng, sập nguồn đột ngột hoặc tụt dung lượng bất thường dưới 80% do lỗi cell pin trong thời gian bảo hành, hãng sẽ **thay pin mới miễn phí** theo chính sách bảo hành chính hãng.',
    tags: ['chai pin', 'phong pin', 'bao hanh pin'],
  },
  {
    id: 'faq-079',
    topic: 'warranty',
    q: 'Phụ kiện đi kèm trong hộp (cáp sạc, củ sạc) có được bảo hành không?',
    a: 'Có! Cáp và củ sạc chính hãng đi kèm trong hộp đều được bảo hành đồng bộ theo tiêu chuẩn của hãng (thường từ 6 – 12 tháng).',
    tags: ['bao hanh phu kien', 'cu sac', 'cap sac'],
  },
  {
    id: 'faq-080',
    topic: 'warranty',
    q: 'Làm sao kiểm tra tình trạng bảo hành máy đã mua?',
    a: 'Bạn cung cấp **Mã đơn hàng (`DH-2026-...`)** hoặc **Số điện thoại mua hàng** qua Hotline **1900 8888** hoặc email `cskh@shopmini.vn`, kỹ thuật viên sẽ tra cứu ngay hạn bảo hành điện tử cho bạn.',
    tags: ['kiem tra bao hanh', 'han bao hanh', 'tra cuu bao hanh'],
  },

  // =========================================================================
  // NHÓM 5: ĐƠN HÀNG, HỦY ĐƠN, XÁC NHẬN NHẬN HÀNG & ĐÁNH GIÁ (20 CÂU)
  // =========================================================================
  {
    id: 'faq-081',
    topic: 'order',
    q: 'Làm sao để đặt mua hàng trên ShopMini?',
    a: 'Rất đơn giản: (1) Đăng nhập tài khoản ➔ (2) Bấm **Thêm giỏ** hoặc **Mua ngay** trên sản phẩm ➔ (3) Mở Giỏ hàng chọn **Mã Voucher**, **Phương thức giao hàng** & **Thanh toán** ➔ (4) Nhập SĐT, địa chỉ và bấm **Xác nhận Đặt mua**.',
    tags: ['cach dat hang', 'huong dan mua hang', 'dat mua'],
  },
  {
    id: 'faq-082',
    topic: 'order',
    q: 'Không đăng nhập tài khoản có đặt mua hàng được không?',
    a: 'Để bảo mật đơn hàng, lưu lịch sử giao dịch, theo dõi lộ trình vận chuyển và mở khóa đánh giá sản phẩm, bạn cần **đăng nhập** (hoặc đăng ký tài khoản mới miễn phí chỉ mất 15 giây). Khách chưa đăng nhập vẫn xem và lọc sản phẩm thoải mái.',
    tags: ['khong dang nhap', 'dat hang can dang nhap'],
  },
  {
    id: 'faq-083',
    topic: 'order',
    q: 'Làm thế nào để tra cứu trạng thái đơn hàng của tôi?',
    a: 'Bạn có 2 cách nhanh nhất: (1) Vào mục **Lịch sử mua hàng** ở thanh menu bên trái; hoặc (2) Nhắn ngay **Mã đơn (`DH-2026-...`)**, **SĐT 10 số** hoặc câu **"Kiểm tra đơn hàng của tôi"** trực tiếp vào khung chat này!',
    tags: ['tra cuu don hang', 'kiem tra don hang', 'xem trang thai don'],
  },
  {
    id: 'faq-084',
    topic: 'order',
    q: 'Đơn hàng tại ShopMini trải qua những trạng thái nào?',
    a: 'Đơn hàng đi qua 4 bước tiến trình rõ ràng: **1. Chờ duyệt đơn** ➔ **2. Đã duyệt & Đang đóng gói** ➔ **3. Đang vận chuyển** (kèm mã vận đơn) ➔ **4. Đã giao hàng thành công** (tự động mở khóa Đánh giá sản phẩm và đếm ngược 7 ngày Hoàn hàng; hết 7 ngày tự động chốt **Hoàn thành**).',
    tags: ['trang thai don hang', 'quy trinh xu ly don', 'cac buoc giao hang'],
  },
  {
    id: 'faq-085',
    topic: 'order',
    q: 'Khi nào tôi có thể tự hủy đơn hàng trên website?',
    a: 'Bạn có thể chủ động bấm **Hủy đơn hàng** (và chọn lý do hủy) trong mục **Lịch sử mua hàng** khi đơn đang ở trạng thái **Chờ duyệt đơn** hoặc **Đã duyệt & Đang đóng gói**.',
    tags: ['huy don hang', 'khi nao duoc huy', 'cach huy don'],
  },
  {
    id: 'faq-086',
    topic: 'order',
    q: 'Tại sao đơn hàng của tôi không hiện nút Hủy đơn nữa?',
    a: 'Khi đơn hàng đã chuyển sang **Đang vận chuyển** hoặc **Đã giao thành công**, nút tự hủy sẽ được khóa để tránh sai lệch với đơn vị giao hàng. Nếu có phát sinh khẩn cấp, vui lòng gọi **Hotline 1900 8888**.',
    tags: ['khong huy duoc don', 'mat nut huy don', 'dang van chuyen huy sao'],
  },
  {
    id: 'faq-087',
    topic: 'order',
    q: 'Khi hủy đơn thì số lượng tồn kho có được hoàn lại không?',
    a: 'Có! Ngay khi đơn hàng chuyển sang trạng thái **Đã hủy**, hệ thống tự động cộng hoàn lại số lượng tồn kho sản phẩm trong cơ sở dữ liệu **MongoDB**.',
    tags: ['hoan ton kho', 'huy don ton kho'],
  },
  {
    id: 'faq-088',
    topic: 'order',
    q: 'Khi nào tôi có thể gửi đánh giá sản phẩm sau khi mua hàng?',
    a: 'Ngay khi đơn hàng chuyển sang trạng thái **Đã giao hàng thành công**, nút **Đánh giá sản phẩm** sẽ tự động mở khóa ngay trong mục **Lịch sử mua hàng** và trên trang chi tiết sản phẩm (khách không cần bấm xác nhận nhận hàng thủ công).',
    tags: ['chua thay nut danh gia', 'tai sao khong danh gia duoc', 'danh gia san pham'],
  },
  {
    id: 'faq-089',
    topic: 'order',
    q: 'Tôi có cần bấm nút "Xác nhận đã nhận đơn hàng" sau khi nhận hàng không?',
    a: 'Không cần bạn nhé! ShopMini áp dụng quy trình gọn nhẹ tương tự TikTok Shop: khi đơn hàng đã giao thành công, hệ thống tự mở khóa **Đánh giá sản phẩm** và mở thời hạn **7 ngày Yêu cầu hoàn hàng** nếu có lỗi. Hết 7 ngày không phát sinh khiếu nại, đơn sẽ tự động chốt **Hoàn thành**.',
    tags: ['nut xac nhan', 'xac nhan nhan hang', 'tu dong hoan thanh'],
  },
  {
    id: 'faq-090',
    topic: 'order',
    q: 'Sau khi nhận hàng tôi có bao nhiêu ngày để viết đánh giá sản phẩm?',
    a: 'Bạn có **30 ngày (1 tháng)** kể từ thời điểm đơn hàng được giao thành công để gửi đánh giá từ 1–5 sao kèm nhận xét chi tiết cho từng sản phẩm trong đơn.',
    tags: ['thoi han danh gia', '30 ngay danh gia', 'viet danh gia'],
  },
  {
    id: 'faq-091',
    topic: 'order',
    q: 'Tôi có thể đánh giá 1 sản phẩm nhiều lần trong cùng 1 đơn hàng không?',
    a: 'Mỗi sản phẩm trong 1 đơn hàng đã xác nhận nhận hàng được gửi **1 đánh giá xác thực duy nhất** để đảm bảo điểm sao trung bình công bằng và minh bạch cho người mua sau.',
    tags: ['danh gia nhieu lan', 'sua danh gia'],
  },
  {
    id: 'faq-092',
    topic: 'order',
    q: 'Đánh giá của tôi sẽ hiển thị ở đâu trên website?',
    a: 'Ngay sau khi gửi, đánh giá kèm số sao và tên người mua sẽ hiển thị tức thì trong mục **Đánh giá từ người mua** ngay bên trong trang **Chi tiết sản phẩm** và tự động cập nhật điểm sao trung bình.',
    tags: ['xem danh gia o dau', 'hien thi danh gia'],
  },
  {
    id: 'faq-093',
    topic: 'order',
    q: 'Tại sao hệ thống báo không đủ tồn kho khi tôi đặt hàng?',
    a: 'Hệ thống kiểm tra tồn kho trực tiếp trên **MongoDB Atlas** trước khi chốt đơn. Nếu số lượng bạn đặt vượt quá số máy đang còn trong kho, hệ thống sẽ báo chính xác số chiếc còn lại để bạn điều chỉnh.',
    tags: ['khong du ton kho', 'het hang', 'dat vuot ton kho'],
  },
  {
    id: 'faq-094',
    topic: 'order',
    q: 'Tôi muốn đặt lại nhanh sản phẩm đã mua trước đó thì làm thế nào?',
    a: 'Bạn chỉ cần tìm lại sản phẩm hoặc mở mục **Sản phẩm bạn vừa xem** / **Yêu thích** (biểu tượng trái tim trên thanh đầu trang) rồi bấm **Mua ngay**.',
    tags: ['dat lai', 'mua lai', 'yeu thich', 'wishlist'],
  },
  {
    id: 'faq-095',
    topic: 'order',
    q: 'Shop duyệt đơn hàng mới trong bao lâu?',
    a: 'Trong khung giờ làm việc **08:00 – 21:30**, đơn hàng mới thường được nhân viên duyệt và đóng gói chỉ trong **10 – 20 phút**.',
    tags: ['duyet don bao lau', 'cho duyet don'],
  },
  {
    id: 'faq-096',
    topic: 'order',
    q: 'Nếu nhận hàng bị giao thiếu phụ kiện hoặc sai mẫu thì xử lý thế nào?',
    a: 'Bạn giữ nguyên tình trạng gói hàng và liên hệ ngay **Hotline 1900 8888** kèm mã đơn `DH-2026-...`. Shop sẽ lập tức giao bù miễn phí trong **2 giờ** (nội thành) hoặc gửi chuyển phát nhanh miễn phí trong ngày.',
    tags: ['giao thieu', 'giao nham', 'sai mau', 'khieu nai'],
  },
  {
    id: 'faq-097',
    topic: 'order',
    q: 'Tôi có thể mua nhiều sản phẩm khác danh mục trong cùng 1 đơn hàng không?',
    a: 'Hoàn toàn được! Bạn có thể thêm đồng thời Laptop, Tai nghe, Chuột, Ghế công thái học vào cùng 1 giỏ hàng để thanh toán 1 lần, gộp Freeship và áp dụng chung mã giảm giá.',
    tags: ['gop don', 'mua nhieu mon', 'nhieu san pham'],
  },
  {
    id: 'faq-098',
    topic: 'order',
    q: 'Mục Yêu thích (Wishlist) hoạt động như thế nào?',
    a: 'Bạn bấm biểu tượng **Trái tim (❤️)** trên bất kỳ thẻ sản phẩm nào để lưu lại danh sách quan tâm. Nhấn nút **Yêu thích** trên thanh header để xem lại và thêm nhanh vào giỏ hàng bất cứ lúc nào.',
    tags: ['yeu thich', 'wishlist', 'luu san pham'],
  },
  {
    id: 'faq-099',
    topic: 'order',
    q: 'Lịch sử mua hàng của tôi có bị người khác xem thấy không?',
    a: 'Không! Mục **Lịch sử mua hàng** được bảo vệ theo tài khoản đăng nhập (`user_id` & `email`), chỉ hiển thị đúng các đơn hàng của riêng bạn.',
    tags: ['rieng tu don hang', 'bao mat don hang'],
  },
  {
    id: 'faq-100',
    topic: 'order',
    q: 'Tôi đã đặt hàng thành công nhưng chưa thấy cập nhật trạng thái vận chuyển?',
    a: 'Đơn hàng mới tạo sẽ ở bước **1. Chờ duyệt đơn**. Hệ thống tự động đồng bộ trạng thái liên tục; khi Shop bấm duyệt và bàn giao vận chuyển, mã vận đơn sẽ hiện ngay trên thanh tiến trình 4 bước của bạn.',
    tags: ['chua cap nhat trang thai', 'tien trinh don'],
  },

  // =========================================================================
  // NHÓM 6: HỆ THỐNG ĐA DANH MỤC & LỌC SẢN PHẨM THÔNG MINH (20 CÂU)
  // =========================================================================
  {
    id: 'faq-101',
    topic: 'multicat',
    q: 'Hệ thống Đa danh mục (Multi-Category) trên ShopMini là gì?',
    a: 'Khác với web truyền thống chỉ cho 1 sản phẩm nằm trong 1 danh mục duy nhất, **ShopMini** dùng **NoSQL MongoDB (`category_ids: [...]`)** cho phép 1 sản phẩm đồng thời xuất hiện ở nhiều danh mục (VD: Laptop Gaming vừa nằm ở *Laptop*, *Gaming Gear* và *Flash Sale*).',
    tags: ['da danh muc la gi', 'multi category', 'category_ids'],
  },
  {
    id: 'faq-102',
    topic: 'multicat',
    q: 'Hiện tại shop có bao nhiêu danh mục sản phẩm và phân cấp thế nào?',
    a: 'Hệ thống có **13 danh mục** tổ chức theo cây 2 cấp Cha – Con: **4 Danh mục Cha gốc** (*Thiết bị điện tử*, *Gaming Gear & Esports*, *Góc làm việc & Văn phòng*, *Khuyến mãi & Flash Sale*) và **9 Danh mục Con trực thuộc**.',
    tags: ['bao nhieu danh muc', 'cay danh muc', 'cha con', '13 danh muc'],
  },
  {
    id: 'faq-103',
    topic: 'multicat',
    q: 'Chế độ lọc "Khớp tất cả ($all • ∩)" khác gì "Thuộc bất kỳ ($in • ∪)"?',
    a: '• **Khớp tất cả (`$all` — Phép giao ∩):** Chỉ hiện sản phẩm thỏa mãn **đồng thời tất cả** các danh mục bạn tick chọn (VD: vừa là *Laptop* vừa phục vụ *Văn phòng*).\n• **Thuộc bất kỳ (`$in` — Phép hợp ∪):** Hiện tất cả sản phẩm thuộc **ít nhất 1** trong các danh mục bạn chọn.',
    tags: ['all va in', 'khop tat ca', 'thuoc bat ky', 'phep giao', 'phep hop'],
  },
  {
    id: 'faq-104',
    topic: 'multicat',
    q: 'Làm sao tìm nhanh sản phẩm vừa chơi game vừa đang giảm giá?',
    a: 'Bạn bấm vào mục **Lọc kết hợp danh mục** bên thanh menu trái ➔ bấm nút tổ hợp nhanh **`Gaming ∩ Flash Sale`** (chế độ `$all`), hệ thống sẽ trả về ngay các sản phẩm Gaming đang ưu đãi.',
    tags: ['tim san pham vua gaming vua giam gia', 'to hop loc nhanh'],
  },
  {
    id: 'faq-105',
    topic: 'multicat',
    q: 'Khi tôi bấm vào Danh mục Cha thì có hiển thị sản phẩm của Danh mục Con không?',
    a: 'Có! Nhờ cấu trúc phân cấp **Materialized Path (`ancestors`)** trong MongoDB, khi bạn chọn Danh mục Cha (VD: *Thiết bị điện tử*), hệ thống tự động lấy toàn bộ sản phẩm của danh mục Cha lẫn mọi Danh mục Con trực thuộc.',
    tags: ['danh muc cha', 'danh muc con', 'ancestors', 'phan cap'],
  },
  {
    id: 'faq-106',
    topic: 'multicat',
    q: 'Làm sao lọc sản phẩm theo khoảng giá (dưới 5 triệu, 5–15 triệu, 15–30 triệu)?',
    a: 'Tại trang **Tất cả sản phẩm** hoặc **Lọc kết hợp danh mục**, ngay dưới khu vực chọn danh mục có hàng nút **Khoảng giá** (*Dưới 5 triệu*, *5 – 15 triệu*, *15 – 30 triệu*, *Trên 30 triệu*) và **Thương hiệu** để lọc kết hợp tức thì.',
    tags: ['loc khoang gia', 'loc theo gia', 'loc thuong hieu'],
  },
  {
    id: 'faq-107',
    topic: 'multicat',
    q: 'Tôi có thể sắp xếp sản phẩm theo giá tăng dần hoặc giảm dần không?',
    a: 'Có! Ở góc phải phía trên danh sách sản phẩm có hộp chọn **Sắp xếp**: *Mới nhất*, *Giá: Thấp đến Cao*, hoặc *Giá: Cao đến Thấp*.',
    tags: ['sap xep gia', 'thap den cao', 'cao den thap'],
  },
  {
    id: 'faq-108',
    topic: 'multicat',
    q: 'Đa đường dẫn phân cấp trong Chi tiết sản phẩm có ý nghĩa gì?',
    a: 'Khi mở Chi tiết sản phẩm, mục **Xuất hiện trên X danh mục (Đa đường dẫn)** cho thấy toàn bộ các nhánh cây Cha ➔ Con mà sản phẩm đó thuộc về, giúp bạn bấm nhảy nhanh sang nhóm nhu cầu liên quan.',
    tags: ['da duong dan', 'nhieu nhanh', 'chi tiet san pham'],
  },
  {
    id: 'faq-109',
    topic: 'multicat',
    q: 'Nhãn "3 danh mục" hoặc "4 danh mục" trên góc thẻ sản phẩm nghĩa là gì?',
    a: 'Đó là số lượng danh mục mà sản phẩm đó đang được phân loại đồng thời, thể hiện tính đa năng (VD: tai nghe vừa dùng học tập văn phòng, vừa chống ồn du lịch, vừa thuộc thiết bị âm thanh).',
    tags: ['nhan danh muc', '3 danh muc', '4 danh muc'],
  },
  {
    id: 'faq-110',
    topic: 'multicat',
    q: 'Danh mục "Thiết bị điện tử" gồm những danh mục con nào?',
    a: 'Gồm 5 danh mục con: **Laptop & Máy tính**, **Điện thoại & Tablet**, **Màn hình Đồ họa & Gaming**, **Âm thanh & Tai nghe**, và **Đồng hồ thông minh & Wearable**.',
    tags: ['thiet bi dien tu', 'danh muc con'],
  },
  {
    id: 'faq-111',
    topic: 'multicat',
    q: 'Danh mục "Gaming Gear & Esports" gồm những danh mục con nào?',
    a: 'Gồm 2 danh mục con: **Laptop Gaming & Handheld** và **Chuột, Phím cơ & Tay cầm**.',
    tags: ['gaming gear esports', 'danh muc gaming'],
  },
  {
    id: 'faq-112',
    topic: 'multicat',
    q: 'Danh mục "Góc làm việc & Văn phòng" gồm những danh mục con nào?',
    a: 'Gồm 2 danh mục con: **Bàn ghế Công thái học** và **Phụ kiện Setup & Hub chuyển đổi**.',
    tags: ['goc lam viec', 'van phong', 'danh muc van phong'],
  },
  {
    id: 'faq-113',
    topic: 'multicat',
    q: 'Làm sao tìm sản phẩm theo tên hãng như Apple, Sony, LG, ASUS, Razer?',
    a: 'Bạn có thể gõ trực tiếp tên hãng vào **ô Tìm kiếm** trên thanh Header, hoặc bấm chọn nút **Thương hiệu** ngay trong bảng bộ lọc sản phẩm.',
    tags: ['tim theo hang', 'loc thuong hieu', 'apple', 'sony', 'lg'],
  },
  {
    id: 'faq-114',
    topic: 'multicat',
    q: 'Mục "Sản phẩm bạn vừa xem" dùng để làm gì?',
    a: 'Hệ thống tự động ghi nhớ các sản phẩm bạn vừa mở xem chi tiết ngay trên Trang chủ để bạn dễ dàng so sánh lại giá và thông số mà không cần tìm lại từ đầu.',
    tags: ['vua xem', 'lich su xem'],
  },
  {
    id: 'faq-115',
    topic: 'multicat',
    q: 'Tại sao một sản phẩm Laptop lại xuất hiện ở cả danh mục Góc làm việc & Văn phòng?',
    a: 'Vì theo thiết kế **Đa danh mục**, khách tìm đồ cho *Góc làm việc & Văn phòng* cũng thường cần Laptop văn phòng siêu nhẹ hoặc MacBook — gắn đa danh mục giúp khách không bỏ sót sản phẩm phù hợp.',
    tags: ['tai sao xuat hien nhieu danh muc', 'loi ich da danh muc'],
  },
  {
    id: 'faq-116',
    topic: 'multicat',
    q: 'Làm sao xóa nhanh toàn bộ bộ lọc đang chọn để xem lại tất cả sản phẩm?',
    a: 'Bạn chỉ cần bấm nút đỏ **"Bỏ lọc tất cả"** ở góc trên bên phải khung Bộ lọc Đa Danh Mục hoặc bấm mục **Tất cả sản phẩm** trên thanh menu trái.',
    tags: ['bo loc', 'xoa loc', 'reset loc'],
  },
  {
    id: 'faq-117',
    topic: 'multicat',
    q: 'Web dùng công nghệ cơ sở dữ liệu gì để quản lý đa danh mục nhanh như vậy?',
    a: 'Hệ thống dùng **MongoDB Atlas (NoSQL Document DB)** kết hợp **Multikey Index** trên mảng `category_ids` và `ancestors`, cho phép lọc `$all` / `$in` và thống kê Aggregation `$unwind` với độ trễ cực thấp.',
    tags: ['cong nghe', 'mongodb atlas', 'multikey index', 'aggregation'],
  },
  {
    id: 'faq-118',
    topic: 'multicat',
    q: 'Quản trị viên có thể gán 1 danh mục cho nhiều sản phẩm cùng lúc không?',
    a: 'Có! Trong trang **Admin ➔ Sản phẩm & Đa danh mục**, quản trị viên có thể tick chọn nhiều sản phẩm rồi dùng thanh **Thao tác đa danh mục hàng loạt** để **Gán thêm** hoặc **Gỡ khỏi danh mục** chỉ trong 1 click.',
    tags: ['gan hang loat', 'quan tri da danh muc', 'admin'],
  },
  {
    id: 'faq-119',
    topic: 'multicat',
    q: 'Làm sao xem toàn bộ cây danh mục Cha – Con của cửa hàng?',
    a: 'Bạn bấm mục **Tất cả danh mục** ở thanh menu bên trái để xem trực quan toàn bộ 4 nhánh Cha gốc cùng 9 danh mục Con và số lượng sản phẩm trong từng nhánh.',
    tags: ['xem cay danh muc', 'tat ca danh muc'],
  },
  {
    id: 'faq-120',
    topic: 'multicat',
    q: 'Có thể kết hợp lọc nhiều danh mục cùng lúc với lọc giá và thương hiệu không?',
    a: 'Hoàn toàn được! Bạn có thể chọn đồng thời **nhiều danh mục (`$all` hoặc `$in`) + Khoảng giá + Thương hiệu + Sắp xếp giá** trong cùng một màn hình.',
    tags: ['loc ket hop nhieu dieu kien', 'loc nang cao'],
  },

  // =========================================================================
  // NHÓM 7: TƯ VẤN LAPTOP, MÁY TÍNH & PHỤ KIỆN VĂN PHÒNG (20 CÂU)
  // =========================================================================
  {
    id: 'faq-121',
    topic: 'laptop',
    q: 'Sinh viên CNTT / Lập trình nên chọn laptop nào tại shop?',
    a: 'Nếu thích hệ sinh thái ổn định, pin trâu, biên dịch code siêu nhanh: chọn **MacBook Pro 14 inch M4 Pro (24GB/512GB)**. Nếu cần chạy máy ảo Windows/AI có GPU rời RTX: chọn **ASUS ROG Zephyrus G16 OLED RTX 5070 Ti**. Nếu thích Windows siêu nhẹ mang đi học cả ngày: chọn **LG Gram Pro 16 (1.19kg)**.',
    tags: ['sinh vien it', 'lap trinh', 'code', 'laptop cntt'],
  },
  {
    id: 'faq-122',
    topic: 'laptop',
    q: 'Dân văn phòng hay di chuyển nhiều nên mua laptop nào nhẹ và pin lâu?',
    a: 'Gợi ý số 1 là **Laptop Văn phòng Siêu nhẹ LG Gram Pro 16 (2026)** nặng chỉ **1.19kg** màn hình lớn 16 inch, hoặc **MacBook Pro 14 inch M4 Pro** thời lượng pin vượt trội cho cả ngày làm việc.',
    tags: ['laptop nhe', 'di chuyen nhieu', 'pin lau', 'lg gram'],
  },
  {
    id: 'faq-123',
    topic: 'laptop',
    q: 'Làm thiết kế đồ họa, dựng video 4K nên chọn cấu hình laptop thế nào?',
    a: 'Nên ưu tiên màn hình chuẩn màu, **RAM từ 24GB trở lên** và chip đồ họa mạnh như **MacBook Pro 14 inch M4 Pro 24GB/512GB** (dựng ProRes cực mượt) hoặc **ASUS ROG Zephyrus G16 OLED RTX 5070 Ti** (render 3D/Blender/Premiere mạnh mẽ).',
    tags: ['thiet ke do hoa', 'dung video', 'premiere', 'blender', 'render'],
  },
  {
    id: 'faq-124',
    topic: 'laptop',
    q: 'RAM 16GB và 24GB trên laptop khác nhau nhiều không?',
    a: 'RAM **16GB** đủ tốt cho văn phòng, học tập, mở nhiều tab Chrome. RAM **24GB – 32GB** giúp chạy mượt đồng thời Docker, máy ảo, chỉnh sửa ảnh RAW, dựng video 4K hoặc mở nhiều phần mềm nặng không bị tràn RAM.',
    tags: ['ram 16gb', 'ram 24gb', 'chon ram'],
  },
  {
    id: 'faq-125',
    topic: 'laptop',
    q: 'MacBook có dùng được Word, Excel, PowerPoint bình thường không?',
    a: 'Dùng hoàn toàn bình thường bạn nhé! Bộ **Microsoft 365 (Word, Excel, PowerPoint)** chạy gốc rất mượt trên chip Apple Silicon (M4 Pro), shop hỗ trợ cài đặt miễn phí khi nhận máy.',
    tags: ['macbook word excel', 'office tren macbook', 'macos'],
  },
  {
    id: 'faq-126',
    topic: 'laptop',
    q: 'MacBook Pro có ít cổng kết nối thì nên mua thêm Hub nào?',
    a: 'Bạn nên kết hợp **Trạm Sạc & Hub Thunderbolt 4 Anker Prime Charging Docking 14-in-1** — vừa xuất màn hình 4K/8K, truyền dữ liệu tốc độ cao, cắm mạng LAN vừa sạc nhanh gọn chỉ bằng **1 sợi cáp duy nhất**.',
    tags: ['hub cho macbook', 'cong ket noi', 'thunderbolt', 'anker 14 in 1'],
  },
  {
    id: 'faq-127',
    topic: 'laptop',
    q: 'Shop có bán trạm sạc để bàn hoặc sạc nhanh GaN nhiều cổng không?',
    a: 'Có! Bạn vào danh mục **Phụ kiện Setup & Hub chuyển đổi** để xem **Trạm Sạc & Hub Anker Prime 14-in-1** và các bộ sạc GaN công suất lớn dùng chung cho Laptop, điện thoại và tai nghe.',
    tags: ['sac gan', 'tram sac', 'hub chuyen doi', 'anker'],
  },
  {
    id: 'faq-128',
    topic: 'laptop',
    q: 'Nên dùng đèn treo màn hình không, có giúp đỡ mỏi mắt không?',
    a: 'Rất nên! **Đèn treo màn hình bảo vệ mắt** chiếu sáng bất đối xứng thẳng xuống mặt bàn phím mà **không gây chói lóa màn hình**, giảm mỏi mắt rõ rệt khi làm việc hoặc học bài buổi tối.',
    tags: ['den treo man hinh', 'bao ve mat', 'chong choi'],
  },
  {
    id: 'faq-129',
    topic: 'laptop',
    q: 'Cách sạc pin laptop đúng cách để ít bị chai pin?',
    a: 'Bạn có thể cắm sạc khi làm việc nặng (các laptop đời mới như MacBook M4, ASUS ROG, LG Gram đều tự ngắt dòng sạc vào pin khi đầy hoặc hỗ trợ giới hạn mức sạc 80%), tránh để pin cạn kiệt về 0% thường xuyên.',
    tags: ['sac pin laptop', 'chong chai pin', 'bao quan pin'],
  },
  {
    id: 'faq-130',
    topic: 'laptop',
    q: 'Shop có hỗ trợ cài Windows, Office và phần mềm đồ họa khi mua laptop không?',
    a: 'Có! ShopMini **tặng miễn phí gói cài đặt phần mềm cơ bản, font chữ, bộ gõ tiếng Việt và tối ưu hệ thống** trong suốt 12 tháng đầu.',
    tags: ['cai win', 'cai phan mem', 'ho tro cai dat'],
  },
  {
    id: 'faq-131',
    topic: 'laptop',
    q: 'Laptop Windows hay MacBook phù hợp cho sinh viên kinh tế, marketing?',
    a: 'Cả hai đều rất tốt: **LG Gram Pro 16** mạnh về Excel nâng cao, phần mềm kế toán Windows và siêu nhẹ; **MacBook Pro 14 M4 Pro** cực mạnh cho làm content, thiết kế Canva/Photoshop/CapCut và pin dùng cả ngày ở quán cà phê.',
    tags: ['kinh te', 'marketing', 'ke toan', 'chon macbook hay windows'],
  },
  {
    id: 'faq-132',
    topic: 'laptop',
    q: 'Laptop có xuất ra được 2 màn hình rời cùng lúc không?',
    a: 'Các dòng cao cấp như **MacBook Pro M4 Pro**, **ASUS ROG Zephyrus G16** và **LG Gram Pro 16** đều hỗ trợ xuất **2 màn hình rời độ phân giải cao** (kết hợp rất mượt với Dock Thunderbolt 4 Anker Prime 14-in-1).',
    tags: ['xuat 2 man hinh', 'ket noi man hinh roi'],
  },
  {
    id: 'faq-133',
    topic: 'laptop',
    q: 'Độ bền và tản nhiệt của laptop mỏng nhẹ có tốt không?',
    a: 'Các dòng thế hệ 2026 như **LG Gram Pro 16** đạt chuẩn độ bền quân đội nhẹ mà cứng cáp, còn **MacBook Pro M4 Pro** chạy cực mát và êm nhờ kiến trúc chip ARM tiết kiệm điện.',
    tags: ['do ben', 'tan nhiet', 'laptop mong nhe'],
  },
  {
    id: 'faq-134',
    topic: 'laptop',
    q: 'Ổ cứng SSD 512GB có đủ dùng không hay cần 1TB?',
    a: 'Với nhu cầu học tập, code, văn phòng kết hợp lưu trữ đám mây thì **512GB** dùng rất thoải mái. Nếu bạn thường xuyên quay/dựng video 4K hoặc cài nhiều game AAA (>100GB/game), nên ưu tiên **1TB** hoặc gắn thêm ổ cứng rời tốc độ cao.',
    tags: ['ssd 512gb', 'ssd 1tb', 'o cung'],
  },
  {
    id: 'faq-135',
    topic: 'laptop',
    q: 'Bàn phím cơ nào gọn nhẹ, gõ êm để mang đi làm văn phòng?',
    a: 'Gợi ý hàng đầu là **Bàn phím cơ không dây Keychron K2 Pro QMK/VIA** — layout 75% gọn đẹp, kết nối Bluetooth đa thiết bị (chuyển nhanh giữa MacBook, Windows và iPad), hỗ trợ hot-swap và tùy chỉnh phím.',
    tags: ['ban phim van phong', 'keychron', 'ban phim cho macbook'],
  },
  {
    id: 'faq-136',
    topic: 'laptop',
    q: 'Chuột nào dùng làm văn phòng lâu không bị đau cổ tay?',
    a: 'Bạn nên chọn **Chuột Dọc Công Thái Học Logitech Lift Vertical Ergonomic** — góc nghiêng 57 độ tự nhiên giúp giảm áp lực lên cổ tay, bấm siêu êm (Silent Click) rất hợp môi trường văn phòng.',
    tags: ['chuot van phong', 'dau co tay', 'logitech lift', 'chuot doc'],
  },
  {
    id: 'faq-137',
    topic: 'laptop',
    q: 'Setup một góc làm việc tại nhà cơ bản cần những món gì?',
    a: 'Bộ góc làm việc chuẩn tại ShopMini gồm: **Laptop + Màn hình rời 27 inch + Hub Thunderbolt 4 + Bàn phím cơ không dây Keychron + Chuột công thái học + Ghế lưới Sihoo Doro C300 Pro**.',
    tags: ['setup goc lam viec', 'work from home', 'ban lam viec'],
  },
  {
    id: 'faq-138',
    topic: 'laptop',
    q: 'Hub chuyển đổi Anker Prime 14-in-1 có dùng được cho cả Windows và MacBook không?',
    a: 'Có! Chuẩn **Thunderbolt 4 / USB-C** tương thích hoàn hảo với cả **MacBook (macOS)** lẫn **Laptop Windows** có cổng Type-C hỗ trợ Power Delivery & DisplayPort.',
    tags: ['anker prime', 'tuong thich hub', 'windows va mac'],
  },
  {
    id: 'faq-139',
    topic: 'laptop',
    q: 'Mua laptop tại shop có sẵn Windows bản quyền không?',
    a: 'Tất cả laptop Windows chính hãng tại ShopMini đều đi kèm **Windows 11 Home bản quyền trọn đời theo máy** ngay từ khi xuất xưởng.',
    tags: ['windows ban quyen', 'win 11'],
  },
  {
    id: 'faq-140',
    topic: 'laptop',
    q: 'Tôi có thể đến Showroom gõ thử bàn phím và xem màn hình laptop trước khi mua không?',
    a: 'Rất hoan nghênh! Cả 2 Showroom (Quận 3 TP.HCM & Cầu Giấy Hà Nội) đều có khu vực trải nghiệm máy trực tiếp từ **08:00 – 21:30** hàng ngày.',
    tags: ['trai nghiem thu', 'xem may truc tiep', 'test may'],
  },

  // =========================================================================
  // NHÓM 8: TƯ VẤN GAMING GEAR, MÀN HÌNH OLED & ĐỒ HỌA (20 CÂU)
  // =========================================================================
  {
    id: 'faq-141',
    topic: 'gaming',
    q: 'Laptop Gaming nào chơi mượt game AAA và làm đồ họa 3D nặng?',
    a: 'Đề cử mạnh nhất là **ASUS ROG Zephyrus G16 (2026) OLED RTX 5070 Ti** — màn hình OLED tần số quét cao siêu mượt, GPU RTX 5070 Ti chiến mượt mọi game AAA, đồng thời thiết kế nhôm mỏng đẹp dễ mang đi học/làm.',
    tags: ['laptop gaming', 'game aaa', 'rtx 5070', 'zephyrus'],
  },
  {
    id: 'faq-142',
    topic: 'gaming',
    q: 'Màn hình OLED 240Hz và IPS 180Hz khác nhau thế nào, nên chọn loại nào?',
    a: '• **LG UltraGear 27 inch OLED 240Hz (0.03ms):** Màu đen tuyệt đối, tương phản vô cực, phản hồi gần như tức thì — đỉnh cao cho Esports và phim HDR.\n• **LG UltraGear 27 inch 2K QHD 180Hz IPS:** Giá dễ tiếp cận hơn, độ sáng ổn định, không lo burn-in khi làm văn phòng nhiều giờ.',
    tags: ['oled vs ips', '240hz', '180hz', 'so sanh man hinh'],
  },
  {
    id: 'faq-143',
    topic: 'gaming',
    q: 'Màn hình 27 inch nên chọn độ phân giải Full HD hay 2K QHD?',
    a: 'Ở kích thước **27 inch**, độ phân giải **2K QHD (2560×1440)** là điểm ngọt hoàn hảo: chữ và hình ảnh sắc nét hơn hẳn Full HD mà không đòi hỏi card đồ họa quá đắt như 4K.',
    tags: ['27 inch', '2k qhd', 'full hd', 'do phan giai'],
  },
  {
    id: 'faq-144',
    topic: 'gaming',
    q: 'Màn hình OLED chơi game lâu có bị lưu ảnh (burn-in) không?',
    a: 'Các màn hình **LG UltraGear OLED** thế hệ mới tích hợp sẵn cơ chế **Pixel Cleaning & Screen Move** tự động bảo vệ tấm nền và được **bảo hành chính hãng 24 tháng**, giúp bạn yên tâm sử dụng lâu dài.',
    tags: ['burn in', 'luu anh', 'man hinh oled ben khong'],
  },
  {
    id: 'faq-145',
    topic: 'gaming',
    q: 'Chuột gaming không dây nào siêu nhẹ cho game FPS (Valorant, CS2)?',
    a: 'Lựa chọn hàng đầu của tuyển thủ Esports là **Chuột Gaming Razer Viper V3 Pro** — trọng lượng siêu nhẹ chỉ **54g**, cảm biến quang học cực nhạy, kết nối không dây độ trễ gần bằng 0.',
    tags: ['chuot fps', 'valorant', 'cs2', 'razer viper', '54g'],
  },
  {
    id: 'faq-146',
    topic: 'gaming',
    q: 'Chuột không dây gaming có bị trễ (delay) so với chuột có dây không?',
    a: 'Hoàn toàn không! Công nghệ không dây thế hệ mới trên **Razer Viper V3 Pro** đạt tốc độ phản hồi siêu cao (polling rate hàng nghìn Hz), thậm chí mượt và thoáng tay hơn chuột có dây.',
    tags: ['chuot khong day delay', 'do tre chuot'],
  },
  {
    id: 'faq-147',
    topic: 'gaming',
    q: 'Tai nghe gaming nào đeo lâu không đau tai và nghe rõ tiếng bước chân?',
    a: 'Gợi ý chuẩn nhất là **Tai nghe Gaming HyperX Cloud III Wireless** — nổi tiếng về đệm tai Memory Foam siêu êm, định vị âm thanh bước chân FPS chuẩn xác, micro lọc ồn rõ và pin cực trâu.',
    tags: ['tai nghe gaming', 'hyperx cloud', 'nghe buoc chan', 'khong dau tai'],
  },
  {
    id: 'faq-148',
    topic: 'gaming',
    q: 'Tay cầm Sony DualSense Edge có dùng được trên máy tính PC không?',
    a: 'Có! **Tay cầm Sony DualSense Edge Wireless** tương thích hoàn hảo cả **PS5 lẫn PC (Steam / Windows)** qua Bluetooth hoặc cáp USB-C, có thêm nút phụ phía sau và tùy chỉnh hành trình cò.',
    tags: ['dualsense', 'tay cam choi game', 'ps5', 'tay cam pc'],
  },
  {
    id: 'faq-149',
    topic: 'gaming',
    q: 'Bàn phím cơ Keychron K2 Pro có chơi game tốt không?',
    a: 'Chơi rất tốt! **Keychron K2 Pro** hỗ trợ cắm dây USB-C độ trễ thấp khi chơi game, có switch cơ phản hồi rõ ràng, hỗ trợ **QMK/VIA** gán macro và hot-swap thay switch tùy thích.',
    tags: ['keychron choi game', 'ban phim co gaming', 'hot swap'],
  },
  {
    id: 'faq-150',
    topic: 'gaming',
    q: 'Màn hình 180Hz hay 240Hz cần cắm dây gì để lên đủ tần số quét?',
    a: 'Bạn nên dùng cáp **DisplayPort 1.4** hoặc **HDMI 2.1** (có sẵn trong hộp màn hình) để xuất trọn vẹn độ phân giải 2K ở **180Hz / 240Hz** kèm công nghệ chống xé hình G-Sync / FreeSync.',
    tags: ['displayport', 'hdmi', 'len du 240hz', 'tan so quet'],
  },
  {
    id: 'faq-151',
    topic: 'gaming',
    q: 'Chơi game trên màn hình lớn có gắn được tay nâng màn hình (Arm) không?',
    a: 'Có! Các màn hình **LG UltraGear** tại shop đều hỗ trợ chuẩn ngàm **VESA 100×100mm**, gắn cực gọn lên arm màn hình để giải phóng không gian bàn.',
    tags: ['vesa', 'arm man hinh', 'gia do man hinh'],
  },
  {
    id: 'faq-152',
    topic: 'gaming',
    q: 'Ngân sách khoảng 10 triệu có mua được màn hình Gaming xịn không?',
    a: 'Rất thoải mái! Với ngân sách dưới 10 triệu bạn đã sở hữu ngay **Màn hình Gaming LG UltraGear 27 inch 2K QHD 180Hz IPS** chuẩn màu đẹp, mượt mà cả chơi game lẫn thiết kế đồ họa.',
    tags: ['man hinh duoi 10 trieu', 'ngan sach man hinh'],
  },
  {
    id: 'faq-153',
    topic: 'gaming',
    q: 'Máy chơi game cầm tay (Handheld) khác gì Laptop Gaming?',
    a: 'Handheld nhỏ gọn để chơi game mọi lúc khi nằm/đi du lịch; còn **Laptop Gaming** màn hình lớn, mạnh hơn nhiều và kiêm luôn công việc học tập, lập trình, dựng phim chuyên nghiệp.',
    tags: ['handheld', 'may choi game cam tay'],
  },
  {
    id: 'faq-154',
    topic: 'gaming',
    q: 'Cần bộ Gaming Gear đầy đủ (Chuột + Phím + Tai nghe) tầm giá hợp lý?',
    a: 'Bộ 3 hoàn hảo tại shop: **Chuột Razer Viper V3 Pro** + **Bàn phím cơ Keychron K2 Pro** + **Tai nghe HyperX Cloud III Wireless** — gộp giỏ còn được áp mã **`VIP5`** giảm ngay 5% (tới 500K) và Freeship 2H!',
    tags: ['combo gaming gear', 'bo gaming'],
  },
  {
    id: 'faq-155',
    topic: 'gaming',
    q: 'Màn hình Gaming LG UltraGear có dùng làm thiết kế đồ họa được không?',
    a: 'Rất tốt! Cả bản **OLED 240Hz** lẫn **IPS 180Hz** đều có độ phủ màu rộng (DCI-P3 cao) và hiển thị sắc nét, nên được xếp đồng thời vào cả danh mục **Màn hình Đồ họa & Gaming** và **Góc làm việc & Văn phòng**.',
    tags: ['man hinh lam do hoa', 'chuan mau', 'dci p3'],
  },
  {
    id: 'faq-156',
    topic: 'gaming',
    q: 'Laptop Gaming khi chơi game bị nóng thì có cách nào giảm nhiệt?',
    a: 'Nên kê máy thoáng mặt đáy (dùng đế tản nhiệt hoặc chân kê laptop), bật chế độ quạt Turbo khi chơi game nặng và mang máy qua shop **vệ sinh miễn phí định kỳ 6 tháng/lần**.',
    tags: ['laptop nong', 'de tan nhiet', 'quat turbo'],
  },
  {
    id: 'faq-157',
    topic: 'gaming',
    q: 'G-Sync và FreeSync trên màn hình gaming có tác dụng gì?',
    a: 'Giúp đồng bộ tốc độ khung hình của card đồ họa với tần số quét màn hình, loại bỏ hoàn toàn hiện tượng **xé hình (screen tearing)** và giật khung khi lia chuột nhanh.',
    tags: ['gsync', 'freesync', 'xe hinh'],
  },
  {
    id: 'faq-158',
    topic: 'gaming',
    q: 'Switch Red, Brown và Blue trên bàn phím cơ khác nhau thế nào?',
    a: '• **Red (Linear):** Nhấn thẳng êm nhẹ, ít ồn — rất hợp chơi game và văn phòng.\n• **Brown (Tactile):** Có khấc nhẹ vừa phải — gõ văn bản sướng mà không quá ồn.\n• **Blue (Clicky):** Tiếng lạch cạch to rõ — hợp gõ phím tại nhà riêng.',
    tags: ['switch red', 'switch brown', 'switch blue', 'chon switch'],
  },
  {
    id: 'faq-159',
    topic: 'gaming',
    q: 'Tai nghe HyperX Cloud III Wireless có dùng được cho điện thoại hoặc PS5 không?',
    a: 'Có! Đi kèm đầu thu USB-C 2.4GHz tương thích mượt mà với **PC, Laptop, PS5, Nintendo Switch** và cả điện thoại Android có cổng Type-C.',
    tags: ['hyperx ps5', 'tai nghe da nen tang'],
  },
  {
    id: 'faq-160',
    topic: 'gaming',
    q: 'Bàn phím Keychron có dùng tốt cho cả máy Mac và Windows không?',
    a: 'Rất tốt! Keychron có sẵn **công tắc gạt chuyển đổi nhanh giữa macOS và Windows** cùng đầy đủ nút keycap cho cả 2 hệ điều hành ngay trong hộp.',
    tags: ['keychron mac windows', 'chuyen che do ban phim'],
  },

  // =========================================================================
  // NHÓM 9: TƯ VẤN ÂM THANH, ĐIỆN THOẠI, SMARTWATCH & CÔNG THÁI HỌC (20 CÂU)
  // =========================================================================
  {
    id: 'faq-161',
    topic: 'audio_ergo',
    q: 'Tai nghe chống ồn nào tốt nhất để tập trung làm việc hoặc đi máy bay?',
    a: 'Lựa chọn hàng đầu là **Tai nghe chụp tai Sony WH-1000XM6 Wireless** (chống ồn chủ động ANC đỉnh cao, đeo cực êm, pin dùng nhiều ngày) hoặc gọn nhẹ nhét tai với **Apple AirPods Pro 3 USB-C MagSafe**.',
    tags: ['tai nghe chong on', 'anc', 'sony wh 1000xm6', 'airpods pro'],
  },
  {
    id: 'faq-162',
    topic: 'audio_ergo',
    q: 'Nên chọn Sony WH-1000XM6 hay AirPods Pro 3?',
    a: '• Chọn **Sony WH-1000XM6** nếu ưu tiên chống ồn sâu tối đa, âm bass ấm chi tiết và pin siêu lâu khi ngồi làm việc hoặc bay đường dài.\n• Chọn **Apple AirPods Pro 3** nếu dùng iPhone/MacBook, thích bỏ túi gọn nhẹ và tập thể thao.',
    tags: ['so sanh sony va airpods', 'chup tai hay nhet tai'],
  },
  {
    id: 'faq-163',
    topic: 'audio_ergo',
    q: 'Tai nghe Sony WH-1000XM6 có kết nối cùng lúc 2 thiết bị được không?',
    a: 'Có! Hỗ trợ **Multipoint Bluetooth**, cho phép kết nối đồng thời cả **Laptop và Điện thoại** — đang nghe nhạc/họp trên máy tính có cuộc gọi tới điện thoại tự chuyển mượt mà.',
    tags: ['multipoint', 'ket noi 2 thiet bi', 'sony xm6'],
  },
  {
    id: 'faq-164',
    topic: 'audio_ergo',
    q: 'AirPods Pro 3 có dùng được với điện thoại Android không?',
    a: 'Vẫn kết nối nghe nhạc và chống ồn qua Bluetooth bình thường với Android, nhưng sẽ phát huy tối đa 100% tính năng (chuyển thiết bị tự động, Find My, Spatial Audio) khi dùng với **iPhone / iPad / MacBook**.',
    tags: ['airpods android', 'tuong thich airpods'],
  },
  {
    id: 'faq-165',
    topic: 'audio_ergo',
    q: 'Đồng hồ thông minh Apple Watch Series 10 có những tính năng sức khỏe nào?',
    a: '**Apple Watch Series 10 GPS 46mm** có màn hình rộng siêu mỏng, đo **nhịp tim, điện tâm đồ ECG, theo dõi giấc ngủ, phát hiện té ngã, chống nước bơi lội** và đồng bộ mượt với iPhone.',
    tags: ['apple watch', 'dong ho thong minh', 'suc khoe', 'series 10'],
  },
  {
    id: 'faq-166',
    topic: 'audio_ergo',
    q: 'Apple Watch Series 10 có kết nối được với điện thoại Samsung / Android không?',
    a: 'Apple Watch chỉ hỗ trợ ghép nối với **iPhone (iOS)**. Nếu bạn dùng điện thoại Android, bạn nên chọn dòng smartwatch tương thích đa nền tảng như **Garmin** hoặc **Samsung Galaxy Watch** tại danh mục *Đồng hồ thông minh & Wearable*.',
    tags: ['apple watch android', 'dong ho cho android'],
  },
  {
    id: 'faq-167',
    topic: 'audio_ergo',
    q: 'Ngồi làm việc 8–10 tiếng hay bị đau lưng mỏi cổ nên mua ghế nào?',
    a: 'Đề cử số 1 tại shop là **Ghế Công Thái Học Sihoo Doro C300 Pro Lưới Cloud Mesh** — tự động ôm theo đường cong thắt lưng khi thay đổi tư thế, kê tay chỉnh đa chiều, tựa đầu 3D và lưới thoáng khí không bị bí nóng.',
    tags: ['dau lung', 'moi co', 'ghe cong thai hoc', 'sihoo c300'],
  },
  {
    id: 'faq-168',
    topic: 'audio_ergo',
    q: 'Ghế lưới công thái học Sihoo chịu tải bao nhiêu kg, có hợp người cao 1m8 không?',
    a: 'Ghế **Sihoo Doro C300 Pro** chịu tải lên đến **136–150kg**, tựa lưng và tựa đầu điều chỉnh linh hoạt chiều cao nên phù hợp rất tốt cho người từ **1m55 đến 1m85**.',
    tags: ['chiu tai ghe', 'nguoi cao 1m8', 'kich thuoc ghe'],
  },
  {
    id: 'faq-169',
    topic: 'audio_ergo',
    q: 'Chuột dọc Logitech Lift dùng có khó làm quen không?',
    a: 'Thường chỉ mất **1 – 2 ngày** làm quen là bạn sẽ cảm nhận rõ cổ tay thư giãn, không còn bị vặn xương cẳng tay hay tê ngón tay khi làm việc văn phòng nhiều giờ.',
    tags: ['chuot doc kho dung khong', 'logitech lift', 'te tay'],
  },
  {
    id: 'faq-170',
    topic: 'audio_ergo',
    q: 'Shop có bán điện thoại iPhone và Samsung chính hãng VN/A không?',
    a: 'Có! Toàn bộ điện thoại và tablet trong danh mục **Điện thoại & Tablet** đều là bản **chính hãng Việt Nam (VN/A / chính hãng Samsung VN)**, bảo hành điện tử chính hãng toàn quốc.',
    tags: ['iphone vna', 'samsung chinh hang', 'dien thoai'],
  },
  {
    id: 'faq-171',
    topic: 'audio_ergo',
    q: 'Nên mua máy tính bảng (iPad / Tablet) hay Laptop cho việc ghi chú học tập?',
    a: 'Nếu hay ghi chép bài giảng bằng bút cảm ứng, đọc PDF, vẽ minh họa: **Tablet/iPad** cực tiện. Nếu phải lập trình, làm báo cáo Word/Excel nặng, chạy phần mềm chuyên ngành: **Laptop** là lựa chọn bắt buộc.',
    tags: ['ipad hay laptop', 'tablet hoc tap'],
  },
  {
    id: 'faq-172',
    topic: 'audio_ergo',
    q: 'Tai nghe chống ồn có mic đàm thoại rõ khi họp Zoom / Google Meet không?',
    a: 'Rất rõ! Cả **Sony WH-1000XM6** và **Apple AirPods Pro 3** đều tích hợp thuật toán **AI lọc tạp âm môi trường khi gọi thoại**, giữ giọng nói trong trẻo ngay cả ở quán cà phê đông người.',
    tags: ['hop zoom', 'google meet', 'mic tai nghe', 'dam thoai'],
  },
  {
    id: 'faq-173',
    topic: 'audio_ergo',
    q: 'Bàn nâng hạ chiều cao có tác dụng gì cho dân văn phòng?',
    a: 'Cho phép chuyển đổi linh hoạt giữa **ngồi và đứng làm việc** chỉ bằng 1 nút bấm, giúp giảm áp lực cột sống, tăng tỉnh táo và giảm nguy cơ đau lưng mãn tính.',
    tags: ['ban nang ha', 'dung lam viec'],
  },
  {
    id: 'faq-174',
    topic: 'audio_ergo',
    q: 'Màn hình lớn có giúp bảo vệ mắt hơn màn hình laptop nhỏ không?',
    a: 'Có! Làm việc trên **màn hình rời 27 inch** đặt đúng tầm mắt giúp bạn giữ thẳng cổ, nhìn chữ to rõ không phải cúi gằm xuống laptop, giảm đau mỏi vai gáy rõ rệt.',
    tags: ['man hinh roi bao ve mat', 'tu the ngoi'],
  },
  {
    id: 'faq-175',
    topic: 'audio_ergo',
    q: 'Đồng hồ thông minh có chống nước đi mưa hoặc đi bơi được không?',
    a: 'Các mẫu smartwatch như **Apple Watch Series 10** đạt chuẩn kháng nước **50m (WR50)**, đeo rửa tay, đi mưa và bơi hồ bơi hoàn toàn yên tâm (tránh xông hơi nước nóng).',
    tags: ['chong nuoc dong ho', 'di boi', 'di mua'],
  },
  {
    id: 'faq-176',
    topic: 'audio_ergo',
    q: 'Ghế công thái học có ngả lưng nghỉ trưa ở văn phòng được không?',
    a: 'Được bạn nhé! **Sihoo Doro C300 Pro** hỗ trợ khóa ngả lưng sâu êm ái (nhiều nấc góc ngả), rất tiện nghỉ trưa ngay tại chỗ làm việc.',
    tags: ['nga lung', 'nghi trua', 'ghe van phong'],
  },
  {
    id: 'faq-177',
    topic: 'audio_ergo',
    q: 'Tai nghe AirPods Pro 3 sạc bằng cổng gì?',
    a: 'Hộp sạc **AirPods Pro 3** dùng cổng **USB-C** phổ biến và hỗ trợ luôn **sạc không dây MagSafe / Qi**, rất tiện dùng chung dây sạc với iPhone và MacBook.',
    tags: ['sac airpods', 'usb c', 'magsafe'],
  },
  {
    id: 'faq-178',
    topic: 'audio_ergo',
    q: 'Loa Bluetooth hay tai nghe chống ồn hợp cho phòng trọ sinh viên?',
    a: 'Nếu ở ghép cần yên tĩnh tránh làm phiền bạn cùng phòng: chọn **Tai nghe chống ồn Sony WH-1000XM6 / AirPods Pro 3**. Nếu ở phòng riêng thích nghe nhạc chill cùng bạn bè: chọn **Loa Bluetooth**.',
    tags: ['phong tro', 'loa bluetooth', 'tai nghe'],
  },
  {
    id: 'faq-179',
    topic: 'audio_ergo',
    q: 'Shop có sản phẩm nào dưới 5 triệu làm quà tặng công nghệ không?',
    a: 'Rất nhiều lựa chọn cực chất dưới 5 triệu: **Chuột dọc Logitech Lift**, **Bàn phím cơ Keychron K2 Pro**, **Tai nghe HyperX Cloud III Wireless**, **Trạm sạc Hub Anker Prime 14-in-1** hoặc **Tay cầm Sony DualSense Edge**!',
    tags: ['qua tang cong nghe', 'duoi 5 trieu'],
  },
  {
    id: 'faq-180',
    topic: 'audio_ergo',
    q: 'Làm sao vệ sinh lưới ghế công thái học tại nhà?',
    a: 'Bạn chỉ cần dùng máy hút bụi cầm tay hút bụi bề mặt lưới định kỳ 1 tháng/lần và lau nhẹ khung ghế bằng khăn ẩm vắt ráo nước.',
    tags: ['ve sinh ghe', 'bao quan ghe luoi'],
  },

  // =========================================================================
  // NHÓM 10: TÀI KHOẢN, BẢO MẬT, SHOWROOM & HỖ TRỢ CSKH (20 CÂU)
  // =========================================================================
  {
    id: 'faq-181',
    topic: 'account_store',
    q: 'Địa chỉ Showroom ShopMini ở đâu?',
    a: 'ShopMini hiện có 2 Showroom chính thức:\n• **Showroom 1 (TP. HCM):** 128 Nguyễn Thị Minh Khai, Quận 3, TP. HCM.\n• **Showroom 2 (Hà Nội):** 245 Cầu Giấy, Quận Cầu Giấy, Hà Nội.',
    tags: ['dia chi', 'showroom', 'cua hang o dau', 'quan 3', 'cau giay'],
  },
  {
    id: 'faq-182',
    topic: 'account_store',
    q: 'Giờ mở cửa của ShopMini là mấy giờ?',
    a: 'Cả 2 Showroom và Tổng đài CSKH đều mở cửa từ **08:00 – 21:30 tất cả các ngày trong tuần** (kể cả Thứ 7 và Chủ nhật).',
    tags: ['gio mo cua', 'may gio dong cua', 'lam viec chu nhat'],
  },
  {
    id: 'faq-183',
    topic: 'account_store',
    q: 'Số điện thoại Hotline chăm sóc khách hàng của shop là bao nhiêu?',
    a: 'Tổng đài miễn phí của ShopMini là **`1900 8888`** (hoạt động 08:00 – 21:30 hàng ngày) và Email hỗ trợ: **`cskh@shopmini.vn`**.',
    tags: ['hotline', 'so dien thoai', 'lien he', 'cskh', '1900 8888'],
  },
  {
    id: 'faq-184',
    topic: 'account_store',
    q: 'Email hỗ trợ khiếu nại và bảo hành của ShopMini là gì?',
    a: 'Bạn có thể gửi mọi yêu cầu hỗ trợ, xuất hóa đơn VAT hoặc bảo hành về email chính thức **`cskh@shopmini.vn`** (phản hồi trong vòng 2 giờ làm việc).',
    tags: ['email', 'thu dien tu', 'cskh'],
  },
  {
    id: 'faq-185',
    topic: 'account_store',
    q: 'Showroom có chỗ để xe ô tô và xe máy miễn phí không?',
    a: 'Có! Cả Showroom Quận 3 TP.HCM và Showroom Cầu Giấy Hà Nội đều có **bãi giữ xe máy và điểm đỗ ô tô rộng rãi miễn phí** có nhân viên bảo vệ trông coi.',
    tags: ['cho gui xe', 'dau o to', 'bai giu xe'],
  },
  {
    id: 'faq-186',
    topic: 'account_store',
    q: 'Cách đăng ký tài khoản thành viên mới trên website?',
    a: 'Bạn bấm nút **Đăng ký** ở góc phải trên cùng ➔ nhập **Họ tên, Email và Mật khẩu (tối thiểu 6 ký tự)** ➔ bấm **Đăng ký tài khoản** là sử dụng được ngay lập tức.',
    tags: ['dang ky tai khoan', 'tao tai khoan'],
  },
  {
    id: 'faq-187',
    topic: 'account_store',
    q: 'Tôi quên mật khẩu đăng nhập thì phải làm sao?',
    a: 'Vui lòng liên hệ **Hotline miễn phí 1900 8888** hoặc email `cskh@shopmini.vn` từ email đã đăng ký để Quản trị viên xác minh và cấp lại mật khẩu an toàn cho bạn.',
    tags: ['quen mat khau', 'khoi phuc mat khau', 'khong dang nhap duoc'],
  },
  {
    id: 'faq-188',
    topic: 'account_store',
    q: 'Tại sao tài khoản của tôi báo bị khóa khi đăng nhập?',
    a: 'Tài khoản có thể tạm bị khóa nếu vi phạm chính sách đặt hàng ảo hoặc cần xác minh bảo mật. Vui lòng gọi **Hotline 1900 8888** để được kiểm tra và mở khóa nhanh chóng.',
    tags: ['tai khoan bi khoa', 'mo khoa tai khoan'],
  },
  {
    id: 'faq-189',
    topic: 'account_store',
    q: 'Thông tin cá nhân, SĐT và địa chỉ của tôi có được bảo mật không?',
    a: 'Cam kết bảo mật tuyệt đối! Thông tin của bạn chỉ được sử dụng cho mục đích **xử lý đơn hàng, giao nhận và bảo hành điện tử**, không chia sẻ cho bên thứ ba ngoài đơn vị vận chuyển.',
    tags: ['bao mat thong tin', 'chinh sach bao mat', 'rieng tu'],
  },
  {
    id: 'faq-190',
    topic: 'account_store',
    q: 'Trợ lý AI ShopMini hoạt động bằng công nghệ gì?',
    a: 'Trợ lý AI sử dụng kiến trúc **RAG (Chunking ➔ Word Embedding `@cf/baai/bge-m3` 1024 chiều ➔ MongoDB Vector Store `rag_chunks` ➔ LLM `@cf/meta/llama-3.3-70b-instruct-fp8-fast`)** kết hợp **Kho 200 FAQ chuẩn hóa** và tra cứu đơn hàng thời gian thực!',
    tags: ['cong nghe chatbot', 'rag la gi', 'tro ly ai', 'bge m3', 'llama'],
  },
  {
    id: 'faq-191',
    topic: 'account_store',
    q: 'Tại sao dưới mỗi câu trả lời của chatbot có nút "RAG Vector (... chunks)"?',
    a: 'Đó là tính năng **RAG Trace Debugger** minh bạch: khi bấm mở ra, bạn sẽ thấy chính xác các đoạn tri thức và độ tương đồng (%) mà AI đã trích xuất từ **MongoDB Vector DB** để trả lời — đảm bảo AI không bịa đặt thông tin.',
    tags: ['rag trace', 'rag vector', 'do khop', 'minh bach'],
  },
  {
    id: 'faq-192',
    topic: 'account_store',
    q: 'ShopMini có kênh bán hàng trực tuyến hoạt động 24/7 không?',
    a: 'Có! Website **ShopMini** hoạt động **24/7** trên hạ tầng Cloudflare Edge + MongoDB Atlas (có sẵn cơ chế dự phòng đọc tự động), bạn có thể xem sản phẩm, lọc đa danh mục và đặt hàng mọi lúc.',
    tags: ['hoat dong 24/7', 'mua online dem', 'website'],
  },
  {
    id: 'faq-193',
    topic: 'account_store',
    q: 'Tôi có thể gọi video hoặc nhắn tin nhờ nhân viên tư vấn kỹ thuật trực tiếp không?',
    a: 'Có! Ngoài Trợ lý AI 24/7 trên web, đội ngũ kỹ thuật viên luôn trực **Hotline 1900 8888** từ **08:00 – 21:30** hàng ngày để tư vấn cấu hình chuyên sâu theo nhu cầu riêng của bạn.',
    tags: ['gap nhan vien', 'tu van truc tiep', 'ky thuat vien'],
  },
  {
    id: 'faq-194',
    topic: 'account_store',
    q: 'ShopMini có nhận thu cũ đổi mới (Trade-in) không?',
    a: 'Showroom hiện hỗ trợ kiểm tra định giá trực tiếp cho các dòng **MacBook, iPhone, iPad chính hãng** khi nâng cấp lên đời mới. Bạn vui lòng mang máy qua Showroom Quận 3 hoặc Cầu Giấy để kỹ thuật viên báo giá minh bạch.',
    tags: ['thu cu doi moi', 'trade in', 'len doi may'],
  },
  {
    id: 'faq-195',
    topic: 'account_store',
    q: 'Showroom có mở cửa vào ngày lễ Tết không?',
    a: 'Vào các ngày lễ lớn (30/4, 2/9, Tết Dương lịch), Showroom vẫn mở cửa bình thường từ **08:00 – 21:30**. Lịch nghỉ Tết Nguyên Đán sẽ được thông báo trước trên trang chủ và hotline **1900 8888**.',
    tags: ['ngay le', 'tet', 'mo cua le'],
  },
  {
    id: 'faq-196',
    topic: 'account_store',
    q: 'Tôi muốn phản ánh thái độ phục vụ hoặc góp ý cải thiện dịch vụ thì liên hệ đâu?',
    a: 'Mọi góp ý quý báu xin gửi về **`cskh@shopmini.vn`** hoặc gọi trực tiếp **Hotline 1900 8888** (nhánh quản lý chất lượng). Chúng tôi luôn tiếp thu và phản hồi trong ngày.',
    tags: ['gop y', 'phan anh', 'khieu nai dich vu'],
  },
  {
    id: 'faq-197',
    topic: 'account_store',
    q: 'Làm sao đăng xuất tài khoản khi dùng máy tính công cộng?',
    a: 'Bạn bấm nút **Đăng xuất** màu đỏ ở góc trên bên phải thanh Header (cạnh nút Giỏ hàng) để xóa sạch phiên đăng nhập trên trình duyệt.',
    tags: ['dang xuat', 'logout', 'thoat tai khoan'],
  },
  {
    id: 'faq-198',
    topic: 'account_store',
    q: 'Tôi có tài khoản dùng thử để trải nghiệm hệ thống không?',
    a: 'Có! Ngay trên trang **Đăng nhập (`/login`)** có sẵn nút chọn nhanh tài khoản dùng thử cho vai trò **Khách hàng** (`hoang.le@gmail.com`) và **Quản trị viên** để trải nghiệm đầy đủ tính năng.',
    tags: ['tai khoan dung thu', 'demo', 'test web'],
  },
  {
    id: 'faq-199',
    topic: 'account_store',
    q: 'Hệ thống có tự động đồng bộ giá và tồn kho khi quản trị viên cập nhật không?',
    a: 'Có! Mọi cập nhật từ trang Admin được ghi trực tiếp vào **MongoDB Atlas**, đồng thời tự đồng bộ sang giao diện khách hàng và dữ liệu sản phẩm của **Trợ lý AI Chatbot**.',
    tags: ['dong bo du lieu', 'cap nhat ton kho', 'thoi gian thuc'],
  },
  {
    id: 'faq-200',
    topic: 'account_store',
    q: 'Tại sao nên chọn mua thiết bị công nghệ tại ShopMini?',
    a: 'Vì ShopMini hội tụ đủ 5 cam kết: **100% chính hãng nguyên seal**, **Bảo hành điện tử 24 tháng**, **Đổi mới 1 đổi 1 trong 30 ngày**, **Giao nhanh 2H nội thành / Miền Bắc 1–2 ngày / Miền Nam 2–3 ngày / Miền Trung 3–4 ngày (Freeship ≥ 500K)**, cùng **Bộ lọc Đa danh mục & Trợ lý AI** tìm đúng máy cực nhanh!',
    tags: ['tai sao chon', 'uy tin khong', 'cam ket', 'dien may mini'],
  },
];

function normalizeFaqText(input: string): string {
  return (input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const FAQ_STOPWORDS = new Set([
  'cho',
  'hoi',
  'toi',
  'minh',
  'ban',
  'cua',
  'voi',
  'cac',
  'nhung',
  'mot',
  'nhu',
  'the',
  'nao',
  'khong',
  'duoc',
  'co',
  'la',
  'va',
  'hay',
  'gi',
  'nhe',
  'nha',
  'shop',
  'ad',
  'thi',
  'bao',
  'lam',
  'sao',
  'khi',
  'tai',
  've',
  'o',
  'dau',
  'co',
  'phai',
  'se',
  'da',
  'dang',
  'cung',
]);

export interface MatchedFaqItem {
  item: FaqItem;
  score: number;
}

/**
 * Tìm kiếm siêu nhanh (< 2ms) trên toàn bộ 200 câu hỏi FAQ bằng kết hợp:
 * - Khớp cụm từ khóa chuyên biệt (tags)
 * - Độ phủ từ khóa ngữ nghĩa của câu hỏi mẫu (q)
 * - Khớp cụm bigram tiếng Việt
 */
export function searchFaq200(query: string, topK = 3): MatchedFaqItem[] {
  const normQ = normalizeFaqText(query);
  if (!normQ) return [];

  const qTokens = Array.from(
    new Set(
      normQ
        .split(' ')
        .filter((w) => w.length >= 2 && !FAQ_STOPWORDS.has(w))
    )
  );
  if (qTokens.length === 0) return [];

  const qBigrams: string[] = [];
  const rawWords = normQ.split(' ').filter(Boolean);
  for (let i = 0; i + 1 < rawWords.length; i++) {
    qBigrams.push(`${rawWords[i]} ${rawWords[i + 1]}`);
  }

  const scored: MatchedFaqItem[] = [];

  for (const item of FAQ_200_ITEMS) {
    const normItemQ = normalizeFaqText(item.q);
    const normItemA = normalizeFaqText(item.a);

    // 1. Điểm khớp tag (cụm từ khóa đặc trưng)
    let tagScore = 0;
    for (const tag of item.tags) {
      const nt = normalizeFaqText(tag);
      if (nt && normQ.includes(nt)) {
        tagScore += nt.includes(' ') ? 0.32 : 0.18;
      }
    }
    tagScore = Math.min(0.68, tagScore);

    // 2. Độ phủ token trên câu hỏi mẫu (q) & câu trả lời (a)
    let qTokenHits = 0;
    let aTokenHits = 0;
    for (const tok of qTokens) {
      if (normItemQ.includes(tok)) qTokenHits++;
      else if (normItemA.includes(tok)) aTokenHits++;
    }
    const qOverlap = qTokenHits / qTokens.length;
    const aOverlap = (aTokenHits / qTokens.length) * 0.45;

    // 3. Điểm thưởng khớp cụm 2 từ liên tiếp (bigram) trên câu hỏi mẫu
    let bigramHits = 0;
    for (const bg of qBigrams) {
      if (normItemQ.includes(bg)) bigramHits++;
    }
    const bigramBonus = Math.min(0.28, bigramHits * 0.09);

    const totalScore = Math.min(0.995, tagScore + qOverlap * 0.42 + aOverlap * 0.2 + bigramBonus);
    if (totalScore >= 0.42) {
      scored.push({ item, score: Number(totalScore.toFixed(4)) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}
