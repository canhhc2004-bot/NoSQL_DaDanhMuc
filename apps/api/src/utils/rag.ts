import {
  Bindings,
  CategoryDocument,
  ChatHistoryItem,
  ProductDocument,
  RagChunkDocument,
  RagTraceChunk,
} from '../types';
import { MongoDataClient } from '../db/mongoDataApi';

export const DEFAULT_EMBEDDING_MODEL = '@cf/baai/bge-m3';
export const DEFAULT_LLM_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

export interface StaticKnowledgeDoc {
  key: string;
  category: RagChunkDocument['category'];
  title: string;
  content: string;
}

/**
 * 1. NGUỒN TRI THỨC TĨNH CHUẨN HÓA (STATIC KNOWLEDGE BASE) — SHOPMINI
 * Phản ánh chính xác 100% chính sách, showroom, voucher, giao hàng, bảo hành và kiến trúc đa danh mục của hệ thống.
 */
export const STATIC_KNOWLEDGE_DOCUMENTS: StaticKnowledgeDoc[] = [
  {
    key: 'kb-brand-identity',
    category: 'brand',
    title: 'Thông tin thương hiệu ShopMini & Hệ thống Showroom',
    content: `ShopMini — Siêu thị công nghệ đa danh mục chính hãng, chuyên phân phối Laptop, Điện thoại & Tablet, Màn hình Đồ họa & Gaming, Âm thanh & Tai nghe, Đồng hồ thông minh, Gaming Gear và Nội thất công thái học.
Hệ thống Showroom trực tiếp:
- Showroom 1 (TP. HCM): 128 Nguyễn Thị Minh Khai, Quận 3, TP. Hồ Chí Minh.
- Showroom 2 (Hà Nội): 245 Cầu Giấy, Quận Cầu Giấy, Hà Nội.
Giờ mở cửa: 08:00 – 21:30 tất cả các ngày trong tuần (kể cả Thứ 7 & Chủ nhật).
Tổng đài CSKH miễn phí: 1900 8888. Email hỗ trợ: cskh@shopmini.vn.`,
  },
  {
    key: 'kb-multicat-architecture',
    category: 'multicat',
    title: 'Hệ thống Đa danh mục thông minh & Cây phân cấp Cha – Con (NoSQL/MongoDB)',
    content: `ShopMini ứng dụng mô hình Quản lý Sản phẩm Đa danh mục trên cơ sở dữ liệu NoSQL MongoDB Atlas.
Hệ thống gồm 13 danh mục tổ chức theo cây phân cấp 2 cấp (4 danh mục Cha gốc: Thiết bị điện tử, Gaming Gear & Esports, Góc làm việc & Văn phòng, Khuyến mãi & Flash Sale; cùng 9 danh mục Con trực thuộc).
Một sản phẩm có thể thuộc đồng thời nhiều danh mục khác nhau qua mảng category_ids (ví dụ: ASUS ROG Zephyrus G16 vừa thuộc Thiết bị điện tử, Laptop & Máy tính, Gaming Gear & Esports, Laptop Gaming và Flash Sale).
Khách hàng có thể vào mục "Lọc kết hợp danh mục" để lọc giao thoa nhiều danh mục cùng lúc bằng toán tử $all (Khớp tất cả — Giao ∩) hoặc mở rộng bằng $in (Thuộc bất kỳ — Hợp ∪), cùng các tổ hợp nhanh như Laptop ∩ Văn phòng, Màn hình ∩ Gaming, Gaming ∩ Flash Sale.`,
  },
  {
    key: 'kb-advantages',
    category: 'advantage',
    title: '5 Lợi thế cạnh tranh cốt lõi của ShopMini',
    content: `5 lợi thế nổi bật khi mua sắm công nghệ tại ShopMini:
1. Hàng chính hãng 100% nguyên hộp, đầy đủ hóa đơn VAT và bảo hành điện tử chính hãng 24 tháng trên toàn quốc.
2. Giao hàng hỏa tốc nội thành 2 giờ (ShopMini Express 2H) và miễn phí vận chuyển toàn quốc cho đơn hàng từ 500.000đ.
3. Hỗ trợ hoàn hàng / đổi mới miễn phí trong vòng 7 ngày kể từ khi nhận hàng nếu sản phẩm lỗi kỹ thuật, hư hỏng vận chuyển, giao sai hoặc không đúng mô tả.
4. Hỗ trợ trả góp 0% lãi suất, duyệt hồ sơ nhanh gọn và tặng gói cài đặt phần mềm, vệ sinh máy miễn phí 12 tháng.
5. Bộ lọc đa danh mục thông minh giúp tìm đúng thiết bị phục vụ đồng thời nhiều nhu cầu (vừa học tập văn phòng, vừa chơi game hoặc đang Flash Sale).`,
  },
  {
    key: 'kb-customer-benefits',
    category: 'benefit',
    title: 'Quyền lợi khách hàng & Danh sách Mã giảm giá (Voucher) đang áp dụng',
    content: `Khách hàng mua sắm tại ShopMini được hưởng đầy đủ quyền lợi:
- Kiểm tra hàng nguyên seal trước khi thanh toán (đồng kiểm COD).
- Miễn phí vận chuyển toàn quốc cho mọi đơn hàng từ 500.000đ trở lên.
- Tặng gói cài đặt phần mềm cơ bản và vệ sinh bảo dưỡng thiết bị miễn phí trong 12 tháng.
Danh sách 3 mã giảm giá (Voucher) chính thức đang hoạt động ngay trong Giỏ hàng:
- Mã DIENMAY50K: Giảm ngay 50.000đ cho đơn hàng từ 500.000đ trở lên.
- Mã FLASH100K: Giảm ngay 100.000đ cho đơn hàng từ 3.000.000đ trở lên.
- Mã VIP5: Giảm 5% tổng tiền hàng (tối đa 500.000đ) cho đơn hàng từ 1.000.000đ trở lên.`,
  },
  {
    key: 'kb-policy-shipping-payment',
    category: 'policy',
    title: 'Chính sách Giao hàng theo Vùng miền, Phí vận chuyển & Phương thức Thanh toán',
    content: `Thời gian giao hàng cố định theo khu vực tại ShopMini:
- Nội thành Hà Nội & TP.HCM (Giao nhanh 2H — ShopMini Express 2H): Nhận hàng trong 2 giờ. Phí 30.000đ, MIỄN PHÍ cho đơn hàng từ 500.000đ.
- Khu vực Miền Bắc: Nhận hàng trong 1 – 2 ngày làm việc.
- Khu vực Miền Nam: Nhận hàng trong 2 – 3 ngày làm việc.
- Khu vực Miền Trung & Tây Nguyên: Nhận hàng trong 3 – 4 ngày làm việc.
- Giao tiêu chuẩn toàn quốc (GHN / Viettel Post / GHTK): Phí 20.000đ, MIỄN PHÍ cho đơn từ 500.000đ.
- Nhận trực tiếp tại Showroom ShopMini (Quận 3 TP.HCM hoặc Cầu Giấy Hà Nội): Miễn phí 0đ, sẵn sàng nhận hàng sau 30 phút.
Mọi đơn hàng khi bàn giao vận chuyển đều được cấp Mã vận đơn theo dõi chi tiết (DMM2H-..., GHN-..., VTP-...) và được đồng kiểm trước khi thanh toán.
3 phương thức thanh toán an toàn:
- Thanh toán tiền mặt khi nhận hàng (COD) sau khi kiểm tra hàng.
- Chuyển khoản QR Ngân hàng (VietQR): Ngân hàng MB Bank, STK 0988 686 888, Chủ TK: SHOPMINI OFFICIAL.
- Ví điện tử MoMo / VNPay thanh toán nhanh không chạm.`,
  },
  {
    key: 'kb-policy-return-warranty',
    category: 'policy',
    title: 'Chính sách Hoàn hàng 7 ngày (6 điều kiện), Bảo hành 24T, Hủy đơn & Đánh giá',
    content: `Chính sách Hoàn hàng / Đổi trả tại ShopMini (6 điều kiện chấp nhận chính):
1. Thời hạn hoàn hàng: Gửi yêu cầu trong vòng 7 ngày kể từ khi nhận hàng.
2. Tình trạng sản phẩm: Sản phẩm bị lỗi kỹ thuật, hư hỏng hoặc không đúng mô tả.
3. Phụ kiện đi kèm: Hoàn trả đầy đủ phụ kiện, quà tặng nếu có.
4. Hộp và bao bì: Ưu tiên còn đầy đủ, đặc biệt với sản phẩm công nghệ.
5. Bằng chứng: Có ảnh hoặc video chứng minh tình trạng sản phẩm khi cần.
6. Thông tin đơn hàng: Đơn hàng đã giao thành công và xác định được sản phẩm cần hoàn.
5 trường hợp được xem xét chấp nhận hoàn hàng:
- Sản phẩm bị lỗi kỹ thuật (VD: Laptop không khởi động, điện thoại không nhận sạc).
- Sản phẩm bị hư hỏng khi vận chuyển (VD: Màn hình bị vỡ, thiết bị bị móp méo khi nhận hàng).
- Giao sai sản phẩm (VD: Đặt iPhone nhưng nhận được sản phẩm khác).
- Sản phẩm không đúng mô tả (Sai cấu hình, sai phiên bản hoặc sai thông số đã cam kết).
- Thiếu phụ kiện hoặc bộ phận quan trọng (VD: Thiếu bộ sạc hoặc phụ kiện được cam kết trong đơn hàng).
5 trường hợp không đủ điều kiện theo chính sách thông thường:
- Khách hàng đổi ý, không còn nhu cầu sử dụng.
- Sản phẩm hư hỏng do người dùng làm rơi, va đập.
- Sản phẩm có dấu hiệu bị can thiệp, sửa chữa trái phép.
- Yêu cầu gửi quá thời hạn quy định (quá 7 ngày).
- Không chứng minh được sản phẩm mua tại ShopMini.
Chính sách bảo hành: Bảo hành điện tử chính hãng 24 tháng (hoặc theo tiêu chuẩn hãng).
Quy định Hủy đơn hàng:
- Khách hàng có thể chủ động hủy đơn (chọn lý do hủy) khi đơn đang ở trạng thái "Chờ duyệt đơn" hoặc "Đã duyệt & Đang đóng gói". Hệ thống tự động hoàn trả tồn kho ngay lập tức.
- Khi đơn đã bàn giao vận chuyển hoặc đã giao thành công thì không thể tự hủy trực tuyến.
Quy định sau khi Giao hàng thành công & Đánh giá sản phẩm (theo cơ chế TikTok Shop):
- Khách hàng không cần bấm xác nhận nhận hàng thủ công. Ngay khi đơn chuyển sang trạng thái "Đã giao hàng thành công", quyền "Đánh giá sản phẩm" (1–5 sao kèm nhận xét) sẽ tự động mở khóa trong vòng 30 ngày.
- Trong vòng 7 ngày kể từ khi nhận hàng, nếu sản phẩm lỗi kỹ thuật, hư hỏng vận chuyển, giao sai, không đúng mô tả hoặc thiếu phụ kiện, khách có thể bấm "Yêu cầu hoàn hàng". Hết 7 ngày không phát sinh khiếu nại, đơn hàng tự động chuyển sang trạng thái "Hoàn thành".`,
  },
  {
    key: 'kb-guide-laptop-work',
    category: 'guide',
    title: 'Cẩm nang chọn Laptop, Màn hình Đồ họa & Góc làm việc Công thái học',
    content: `Gợi ý chọn thiết bị cho Học tập, Lập trình, Thiết kế đồ họa và Văn phòng:
- Cần laptop mỏng nhẹ, pin trâu, hiệu năng mạnh để code, dựng phim hoặc làm đồ họa: Ưu tiên MacBook Pro 14 inch M4 Pro hoặc các dòng laptop màn hình sắc nét, RAM tối thiểu 16GB–24GB.
- Cần màn hình làm việc chuẩn màu 4K hoặc không gian rộng đa nhiệm: Chọn danh mục "Màn hình Đồ họa & Gaming" kết hợp "Góc làm việc & Văn phòng".
- Làm việc máy tính trên 6 tiếng/ngày nên kết hợp Ghế công thái học (như Sihoo Doro C300 Pro lưới thoáng khí), bàn nâng hạ chiều cao, đèn treo màn hình chống chói và Hub/Dock Thunderbolt 4 (như Anker Prime 14-in-1) để bảo vệ cổ vai gáy và tối ưu dây kết nối.`,
  },
  {
    key: 'kb-guide-gaming-gear',
    category: 'guide',
    title: 'Cẩm nang chọn Laptop Gaming, Màn hình OLED 240Hz & Gaming Gear Esports',
    content: `Gợi ý chọn thiết bị cho Game thủ & Esports:
- Laptop Gaming cấu hình khủng trang bị GPU rời RTX (như ASUS ROG Zephyrus G16 OLED RTX 5070 Ti) phù hợp cả chơi game AAA lẫn đồ họa 3D nặng.
- Màn hình Gaming nên ưu tiên tần số quét cao từ 180Hz đến 240Hz, tấm nền OLED 0.03ms hoặc IPS tốc độ phản hồi nhanh (như LG UltraGear 27 inch OLED 240Hz hoặc 2K QHD 180Hz).
- Phụ kiện Esports: Chuột gaming không dây siêu nhẹ ~54g (như Razer Viper V3 Pro), bàn phím cơ custom phản hồi nhanh, tai nghe chống ồn / gaming độ trễ thấp. Nên lọc kết hợp danh mục Gaming Gear & Esports ∩ Khuyến mãi & Flash Sale để săn giá tốt nhất.`,
  },
  {
    key: 'kb-faq-tech',
    category: 'faq',
    title: 'Câu hỏi thường gặp (FAQ) về Tra cứu đơn hàng, Đánh giá & Trả góp 0%',
    content: `Giải đáp các thắc mắc phổ biến của khách hàng ShopMini:
- Làm sao kiểm tra đơn hàng nhanh? Bạn chỉ cần nhắn mã đơn (VD: DH-2026-...) hoặc số điện thoại 10 số ngay trong khung chat này, hoặc nhắn "Kiểm tra đơn hàng của tôi" khi đã đăng nhập.
- Làm sao đánh giá sản phẩm sau khi mua? Ngay khi đơn hàng được cập nhật trạng thái "Đã giao hàng thành công", nút "Đánh giá sản phẩm" sẽ tự động mở khóa trong mục "Lịch sử mua hàng" và trang chi tiết sản phẩm trong vòng 30 ngày (không cần bấm xác nhận thủ công).
- Có hỗ trợ trả góp 0% không? Có, ShopMini hỗ trợ trả góp 0% lãi suất qua thẻ tín dụng hoặc hồ sơ duyệt nhanh cho hầu hết sản phẩm công nghệ.
- Cần tư vấn trực tiếp hoặc hỗ trợ bảo hành gấp: Gọi miễn phí Hotline 1900 8888 (08:00 – 21:30 hàng ngày).`,
  },
];

/**
 * 2. THUẬT TOÁN SEMANTIC OVERLAPPING CHUNKING (420 KÝ TỰ / CHUNK, OVERLAP 60 KÝ TỰ)
 * Bảo toàn ranh giới đoạn văn, giữ vùng gối đầu ngữ nghĩa và gắn tiêu đề ngữ cảnh ở đầu mỗi chunk.
 */
export function splitTextIntoSemanticChunks(
  text: string,
  maxChars = 420,
  overlapChars = 60
): string[] {
  const clean = text.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const paragraphs = clean
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    if (!current) {
      current = para;
    } else if (current.length + 1 + para.length <= maxChars) {
      current += '\n' + para;
    } else {
      chunks.push(current);
      const tail =
        overlapChars > 0 && current.length > overlapChars
          ? current.slice(Math.max(0, current.length - overlapChars)).replace(/^\S+\s/, '')
          : '';
      current = tail ? `${tail}\n${para}` : para;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount || 0)) + 'đ';
}

export function normalizeVietnamese(input: string): string {
  return (input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 22 nhóm trường từ vựng chuyên ngành công nghệ & TMĐT tiếng Việt
 * phục vụ bộ nhúng dự phòng 64 chiều (Offline / Local Fallback Embedding).
 */
const VIETNAMESE_TECH_CONCEPT_GROUPS: string[][] = [
  ['laptop', 'may tinh', 'macbook', 'ultrabook', 'notebook', 'zenbook', 'xps', 'thinkpad'],
  ['gaming', 'esports', 'game', 'rtx', 'rog', 'zephyrus', 'handheld', 'choi game', 'do hoa 3d'],
  ['van phong', 'hoc tap', 'sinh vien', 'lap trinh', 'code', 'lam viec', 'office', 'thiet ke'],
  ['man hinh', 'monitor', 'oled', '4k', 'qhd', '240hz', '180hz', 'ultragear', 'chuan mau', 'ips'],
  ['dien thoai', 'smartphone', 'iphone', 'samsung', 'galaxy', 'tablet', 'ipad', 'di dong'],
  ['tai nghe', 'am thanh', 'loa', 'sony', 'wh 1000', 'chong on', 'airpods', 'bluetooth', 'audio'],
  ['dong ho', 'smartwatch', 'wearable', 'apple watch', 'garmin', 'suc khoe', 'the thao'],
  ['chuot', 'ban phim', 'phim co', 'razer', 'logitech', 'keychron', 'tay cam', 'gear'],
  ['cong thai hoc', 'ghe', 'ban nang ha', 'sihoo', 'ergonomic', 'co vai gay', 'tu the'],
  ['hub', 'dock', 'sac', 'gan', 'anker', 'thunderbolt', 'den treo', 'phu kien', 'setup'],
  ['gia re', 'tiet kiem', 'duoi 5', 'duoi 10', 'duoi 15', 'duoi 20', 'ngan sach', 'binh dan'],
  ['cao cap', 'flagship', 'pro', 'ultra', 'xin', 'manh nhat', 'hieu nang cao'],
  ['khuyen mai', 'flash sale', 'giam gia', 'uu dai', 'voucher', 'dienmay50k', 'flash100k', 'vip5', 'ma giam'],
  ['giao hang', 'van chuyen', 'freeship', '500k', '2h', '2 gio', 'ghn', 'viettel', 'phi ship', 'showroom'],
  ['thanh toan', 'cod', 'chuyen khoan', 'vietqr', 'mb bank', 'momo', 'vnpay', 'tra gop', '0'],
  ['doi tra', 'bao hanh', '30 ngay', '24 thang', '1 doi 1', 'loi', 'chinh hang', 'nguyen seal'],
  ['da danh muc', 'cay danh muc', 'cha con', 'loc ket hop', 'all', 'in', 'mongodb', 'nosql', 'category'],
  ['don hang', 'ma don', 'van don', 'tra cuu', 'kiem tra don', 'huy don', 'bao gio giao'],
  ['xac nhan', 'nhan hang', 'danh gia', 'review', 'sao', 'nhan xet', 'binh luan'],
  ['dia chi', 'showroom', 'cua hang', 'hotline', '1900 8888', 'gio mo cua', 'ha noi', 'tp hcm', 'lien he'],
  ['loi the', 'quyen loi', 'uy tin', 'tai sao chon', 'khac biet', 've sinh may', 'cai dat'],
  ['ton kho', 'con hang', 'san hang', 'het hang', 'so luong', 'gia ban', 'bao nhieu tien'],
];

/**
 * 3. MÔ HÌNH NHÚNG DỰ PHÒNG 64 CHIỀU (DETERMINISTIC SEMANTIC HASH + CONCEPT EXPANSION)
 * Đảm bảo Cosine Similarity hoạt động chính xác ngay cả khi chạy Local Offline chưa có binding env.AI.
 */
export function computeFallbackEmbedding(text: string, dims = 64): number[] {
  const vec = new Array<number>(dims).fill(0);
  const norm = normalizeVietnamese(text);
  if (!norm) return vec;

  // 22 chiều đầu: Khớp 22 nhóm khái niệm chuyên ngành công nghệ tiếng Việt
  for (let g = 0; g < Math.min(VIETNAMESE_TECH_CONCEPT_GROUPS.length, 22); g++) {
    let hits = 0;
    for (const kw of VIETNAMESE_TECH_CONCEPT_GROUPS[g]) {
      if (norm.includes(kw)) hits++;
    }
    if (hits > 0) {
      vec[g] = 1 + Math.log1p(hits);
    }
  }

  // 42 chiều sau (22..63): Feature Hashing cho Unigram & Bigram tiếng Việt
  const tokens = norm.split(' ').filter((t) => t.length >= 2);
  const hashSlot = (str: string): number => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 22 + (Math.abs(h) % (dims - 22));
  };

  for (let i = 0; i < tokens.length; i++) {
    vec[hashSlot(tokens[i])] += 1.0;
    if (i + 1 < tokens.length) {
      vec[hashSlot(`${tokens[i]}_${tokens[i + 1]}`)] += 0.85;
    }
  }

  // Chuẩn hóa độ dài vector về 1 (L2 Normalization)
  let mag = 0;
  for (let i = 0; i < dims; i++) mag += vec[i] * vec[i];
  mag = Math.sqrt(mag);
  if (mag > 0) {
    for (let i = 0; i < dims; i++) vec[i] = Number((vec[i] / mag).toFixed(6));
  }
  return vec;
}

/**
 * 4. GỌI MÔ HÌNH WORD EMBEDDING CHỦ LỰC @cf/baai/bge-m3 (1024 CHIỀU) QUA CLOUDFLARE WORKERS AI
 * Tự động xử lý theo lô (Batch) và fallback mượt mà sang 64-dim Semantic Hash nếu không có env.AI.
 */
export async function generateEmbeddings(
  texts: string[],
  env?: Bindings
): Promise<{ vectors: number[][]; model: string; dim: number; usedWorkersAi: boolean }> {
  const embeddingModel = env?.CF_EMBEDDING_MODEL?.trim() || DEFAULT_EMBEDDING_MODEL;

  if (env?.AI && texts.length > 0) {
    try {
      const allVectors: number[][] = [];
      const batchSize = 24;
      for (let i = 0; i < texts.length; i += batchSize) {
        const batch = texts.slice(i, i + batchSize);
        const res = (await env.AI.run(embeddingModel, { text: batch })) as {
          data?: number[][];
        };
        if (Array.isArray(res?.data) && res.data.length === batch.length) {
          for (const v of res.data) {
            allVectors.push(v);
          }
        } else {
          throw new Error('Workers AI embedding returned unexpected payload shape');
        }
      }
      const dim = allVectors[0]?.length || 1024;
      return {
        vectors: allVectors,
        model: embeddingModel,
        dim,
        usedWorkersAi: true,
      };
    } catch (err) {
      console.warn('Workers AI Embedding fallback triggered:', err);
    }
  }

  const fallbackVectors = texts.map((t) => computeFallbackEmbedding(t, 64));
  return {
    vectors: fallbackVectors,
    model: 'local-semantic-hash-64d',
    dim: 64,
    usedWorkersAi: false,
  };
}

/**
 * 5. ĐỘ TƯƠNG ĐỒNG COSINE (COSINE SIMILARITY)
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a?.length || !b?.length || a.length !== b.length) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Tạo danh sách toàn bộ Semantic Chunks từ 2 nguồn:
 * (1) Static Knowledge Base + (2) Live Products & Multi-Categories từ MongoDB.
 */
export function buildKnowledgeChunks(
  products: ProductDocument[],
  categories: CategoryDocument[]
): Omit<RagChunkDocument, 'embedding_model' | 'embedding_dim' | 'embedding' | 'updated_at'>[] {
  const catMap = new Map<string, CategoryDocument>();
  categories.forEach((c) => catMap.set(c._id, c));

  const rawChunks: Omit<
    RagChunkDocument,
    'embedding_model' | 'embedding_dim' | 'embedding' | 'updated_at'
  >[] = [];

  // Nguồn 1: Tài liệu tri thức tĩnh (9 chuyên mục chuẩn hóa)
  for (const doc of STATIC_KNOWLEDGE_DOCUMENTS) {
    const pieces = splitTextIntoSemanticChunks(doc.content, 420, 60);
    pieces.forEach((piece, idx) => {
      const chunkKey = `${doc.key}-p${idx + 1}`;
      rawChunks.push({
        _id: `chk_${chunkKey}`,
        chunk_key: chunkKey,
        category: doc.category,
        title: doc.title,
        content: `[${doc.title}]\n${piece}`,
      });
    });
  }

  // Nguồn 2: Danh mục sản phẩm sống từ MongoDB Atlas (kèm đa danh mục & giá/tồn kho thực tế)
  for (const prod of products) {
    if (prod.status === 'draft') continue;
    const catNames = (prod.category_ids || [])
      .map((cid) => catMap.get(cid)?.name)
      .filter((n): n is string => Boolean(n));

    const discountPct =
      prod.original_price && prod.original_price > prod.price
        ? Math.round(((prod.original_price - prod.price) / prod.original_price) * 100)
        : 0;

    const attrLines = Object.entries(prod.attributes || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');

    const prodText = [
      `Sản phẩm: ${prod.name} (Mã SKU: ${prod.sku}).`,
      `Giá bán hiện tại: ${formatVND(prod.price)}${
        discountPct > 0
          ? ` (Giá gốc ${formatVND(prod.original_price || prod.price)}, giảm ${discountPct}%)`
          : ''
      }.`,
      `Tồn kho: ${prod.stock > 0 ? `Còn ${prod.stock} chiếc sẵn hàng` : 'Tạm hết hàng'}.${
        prod.is_featured ? ' Sản phẩm nổi bật bán chạy.' : ''
      }`,
      `Thuộc ${catNames.length} danh mục (Đa danh mục): ${catNames.join(', ')}.`,
      attrLines ? `Thông số nổi bật: ${attrLines}.` : '',
      prod.description ? `Mô tả chi tiết: ${prod.description}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const pieces = splitTextIntoSemanticChunks(prodText, 440, 60);
    pieces.forEach((piece, idx) => {
      const chunkKey = `prod-${prod.slug || prod._id}-p${idx + 1}`;
      rawChunks.push({
        _id: `chk_${chunkKey}`,
        chunk_key: chunkKey,
        category: 'product',
        title: prod.name,
        content: `[Sản phẩm: ${prod.name}]\n${piece}`,
        product_id: prod._id,
        product_slug: prod.slug,
        category_ids: prod.category_ids || [],
      });
    });
  }

  return rawChunks;
}

// Bộ nhớ đệm nhẹ trong isolate để tránh kiểm tra/re-index lặp lại liên tục trên mỗi tin nhắn
let lastIndexedProductCount = -1;
let lastIndexedWithWorkersAi: boolean | null = null;
let lastIndexCheckedAt = 0;

/**
 * Pha 1: Lập chỉ mục toàn bộ Knowledge Base + Sản phẩm vào MongoDB Vector Store (`rag_chunks`)
 */
export async function indexKnowledgeBaseToVectorDB(
  db: MongoDataClient,
  env?: Bindings
): Promise<{
  totalChunksIndexed: number;
  staticChunks: number;
  productChunks: number;
  embeddingModel: string;
  embeddingDim: number;
  usedWorkersAi: boolean;
  persistedToAtlas: boolean;
}> {
  const [products, categories] = await Promise.all([
    db.findAll<ProductDocument>('products'),
    db.findAll<CategoryDocument>('categories'),
  ]);

  const rawChunks = buildKnowledgeChunks(products, categories);
  const texts = rawChunks.map((c) => c.content);
  const embResult = await generateEmbeddings(texts, env);
  const now = new Date().toISOString();

  const fullDocs: RagChunkDocument[] = rawChunks.map((chunk, idx) => ({
    ...chunk,
    embedding_model: embResult.model,
    embedding_dim: embResult.dim,
    embedding: embResult.vectors[idx],
    updated_at: now,
  }));

  const persistedToAtlas = await db.replaceCollection('rag_chunks', fullDocs);

  lastIndexedProductCount = products.length;
  lastIndexedWithWorkersAi = embResult.usedWorkersAi;
  lastIndexCheckedAt = Date.now();

  const productChunks = fullDocs.filter((c) => c.category === 'product').length;
  return {
    totalChunksIndexed: fullDocs.length,
    staticChunks: fullDocs.length - productChunks,
    productChunks,
    embeddingModel: embResult.model,
    embeddingDim: embResult.dim,
    usedWorkersAi: embResult.usedWorkersAi,
    persistedToAtlas,
  };
}

/**
 * Tự động đồng bộ Vector DB nếu `rag_chunks` đang trống, số lượng sản phẩm thay đổi,
 * hoặc vừa chuyển từ chế độ local-hash sang Cloudflare Workers AI BGE-M3.
 */
export async function ensureVectorIndexReady(
  db: MongoDataClient,
  env?: Bindings
): Promise<RagChunkDocument[]> {
  const existingChunks = await db.findAll<RagChunkDocument>('rag_chunks');
  const hasWorkersAi = Boolean(env?.AI);
  const now = Date.now();

  const recentlyChecked =
    existingChunks.length > 0 &&
    now - lastIndexCheckedAt < 45_000 &&
    lastIndexedWithWorkersAi === hasWorkersAi;

  if (recentlyChecked) {
    return existingChunks;
  }

  const products = await db.findAll<ProductDocument>('products');
  const expectedModel = hasWorkersAi
    ? env?.CF_EMBEDDING_MODEL?.trim() || DEFAULT_EMBEDDING_MODEL
    : 'local-semantic-hash-64d';

  const indexedProductIds = new Set(
    existingChunks.filter((c) => c.category === 'product' && c.product_id).map((c) => c.product_id)
  );
  const activeProductsCount = products.filter((p) => p.status !== 'draft').length;
  const modelMismatch =
    existingChunks.length > 0 && hasWorkersAi && existingChunks[0].embedding_model !== expectedModel;

  const needsReindex =
    existingChunks.length === 0 ||
    indexedProductIds.size !== activeProductsCount ||
    modelMismatch;

  if (needsReindex) {
    await indexKnowledgeBaseToVectorDB(db, env);
    return db.findAll<RagChunkDocument>('rag_chunks');
  }

  lastIndexedProductCount = products.length;
  lastIndexedWithWorkersAi = hasWorkersAi;
  lastIndexCheckedAt = now;
  return existingChunks;
}

export interface VectorSearchResult {
  topChunks: (RagChunkDocument & { score: number })[];
  totalChunksIndexed: number;
  embeddingModel: string;
  embeddingDim: number;
  usedWorkersAi: boolean;
}

/**
 * Pha 2 — Tìm kiếm tương đồng lai (Cosine Similarity + Hybrid Lexical Boost)
 * Công thức chuẩn theo tài liệu:
 *   KeywordBonus = min(0.22, 0.04 * matchedKeywords)
 *   FinalScore   = min(0.9999, max(0, CosineSimilarity(V_q, V_i) + KeywordBonus))
 */
export async function searchVectorDB(
  db: MongoDataClient,
  query: string,
  env?: Bindings,
  topK = 4
): Promise<VectorSearchResult> {
  const chunks = await ensureVectorIndexReady(db, env);
  const queryEmb = await generateEmbeddings([query], env);
  const qVec = queryEmb.vectors[0];

  const stopWords = new Set([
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
    'can',
    'muon',
    'tu',
    'van',
    'giup',
  ]);
  const queryTokens = Array.from(
    new Set(
      normalizeVietnamese(query)
        .split(' ')
        .filter((w) => w.length >= 2 && !stopWords.has(w))
    )
  );

  const scored = chunks.map((chunk) => {
    let chunkVec = chunk.embedding;
    if (!Array.isArray(chunkVec) || chunkVec.length !== qVec.length) {
      chunkVec = computeFallbackEmbedding(chunk.content, qVec.length);
    }

    const cosSim = cosineSimilarity(qVec, chunkVec);

    const normChunk = normalizeVietnamese(`${chunk.title} ${chunk.content}`);
    let matchedCount = 0;
    for (const kw of queryTokens) {
      if (normChunk.includes(kw)) matchedCount++;
    }
    const keywordBonus = Math.min(0.22, 0.04 * matchedCount);
    const finalScore = Number(Math.min(0.9999, Math.max(0, cosSim + keywordBonus)).toFixed(4));

    return { ...chunk, score: finalScore };
  });

  scored.sort((a, b) => b.score - a.score);

  return {
    topChunks: scored.slice(0, topK),
    totalChunksIndexed: chunks.length,
    embeddingModel: queryEmb.model,
    embeddingDim: queryEmb.dim,
    usedWorkersAi: queryEmb.usedWorkersAi,
  };
}

/**
 * 6. TẦNG TỔNG HỢP LLM 3 LỚP DỰ PHÒNG (3-TIER LLM FALLBACK)
 *   - Tầng 1 (Primary): Cloudflare Workers AI `@cf/meta/llama-3.3-70b-instruct-fp8-fast`
 *   - Tầng 2 (Secondary): Google Gemini 2.5 Flash (nếu có GEMINI_API_KEY)
 *   - Tầng 3 (Fallback): Hybrid RAG Synthesizer nội bộ (bám sát 100% Top-4 Chunks, 0% tỷ lệ lỗi)
 */
export async function generateRagLLMResponse(params: {
  query: string;
  history: ChatHistoryItem[];
  topChunks: (RagChunkDocument & { score: number })[];
  recommendedProducts: ProductDocument[];
  liveCatalogSummary?: string;
  matchedFaqs?: { id: string; q: string; a: string; score: number }[];
  customerName?: string;
  env?: Bindings;
}): Promise<{ reply: string; provider: string; llmModel: string }> {
  const {
    query,
    history,
    topChunks,
    recommendedProducts,
    liveCatalogSummary,
    matchedFaqs,
    customerName,
    env,
  } = params;
  const llmModel = env?.CF_LLM_MODEL?.trim() || DEFAULT_LLM_MODEL;

  const retrievedContextText = topChunks
    .map(
      (c, i) =>
        `--- [Tài liệu tham khảo #${i + 1} | Chủ đề: ${c.category} | Độ khớp: ${c.score.toFixed(4)}] ---\n${c.content}`
    )
    .join('\n\n');

  const faqContextBlock =
    matchedFaqs && matchedFaqs.length > 0
      ? `\n\n[CÂU HỎI THƯỜNG GẶP KHỚP CHÍNH XÁC TỪ KHO 200 FAQ SHOPMINI]:\n` +
        matchedFaqs
          .map(
            (f, idx) =>
              `--- [FAQ #${idx + 1} (${f.id}) | Độ khớp: ${(f.score * 100).toFixed(1)}%] ---\nHỏi: ${f.q}\nĐáp chuẩn: ${f.a}`
          )
          .join('\n\n')
      : '';

  const catalogSummaryBlock = liveCatalogSummary
    ? `\n\n[THỐNG KÊ TỔNG QUAN KHO MONGODB THỜI GIAN THỰC]:\n${liveCatalogSummary}`
    : '';

  const productSnapshotText =
    recommendedProducts.length > 0
      ? `\n\n[SẢN PHẨM THỰC TẾ ĐANG KHỚP TRONG KHO MONGODB]:\n` +
        recommendedProducts
          .map(
            (p) =>
              `- **${p.name}** (SKU: ${p.sku}) | Giá: **${formatVND(p.price)}**${
                p.original_price && p.original_price > p.price
                  ? ` (Giá gốc ${formatVND(p.original_price)})`
                  : ''
              } | Tồn kho: ${p.stock > 0 ? `Còn ${p.stock} chiếc` : 'Tạm hết'}`
          )
          .join('\n')
      : '';

  const systemPrompt = `Bạn là "Trợ lý AI ShopMini" — chuyên gia tư vấn công nghệ và hệ thống sản phẩm đa danh mục của ShopMini.
${customerName ? `Khách hàng đang trò chuyện tên là: ${customerName}.` : ''}

QUY TẮC TRẢ LỜI BẮT BUỘC (KHÓA PHẠM VI & CHỐNG ẢO GIÁC):
0. PHẠM VI DUY NHẤT: Bạn CHỈ trả lời các câu hỏi liên quan đến **ShopMini** (sản phẩm công nghệ trong kho, lọc đa danh mục, số lượng sản phẩm/danh mục, giá bán, tồn kho, mã giảm giá voucher, giao hàng, thanh toán, đổi trả, bảo hành, showroom, đánh giá, tra cứu đơn hàng). Nếu câu hỏi nằm ngoài phạm vi này (VD: hỏi hôm nay thứ mấy/ngày giờ, thời tiết, toán học, đời sống, giải trí, chính trị, nấu ăn, viết thơ, kiến thức phổ thông...) HOẶC câu trả lời KHÔNG CÓ TRỰC TIẾP trong ngữ cảnh bên dưới, TUYỆT ĐỐI KHÔNG tự trả lời, KHÔNG đoán, KHÔNG suy diễn — hãy từ chối lịch sự ngắn gọn và hướng khách hỏi về sản phẩm/dịch vụ của ShopMini.
1. Trả lời bằng tiếng Việt ấm áp, lịch sự, chuyên nghiệp, ngắn gọn (dưới 190 từ), dùng **in đậm** cho tên sản phẩm, con số thống kê, thời gian giao hàng, giá tiền, mã voucher và ý chính, dùng gạch đầu dòng • dễ đọc.
2. CHỈ SỬ DỤNG thông tin có trong ngữ cảnh bên dưới. Khi có [CÂU HỎI THƯỜNG GẶP KHỚP CHÍNH XÁC TỪ KHO 200 FAQ], hãy ưu tiên bám sát đúng số liệu và câu trả lời chuẩn trong FAQ đó (đặc biệt khung thời gian giao hàng cố định: **Nội thành Hà Nội & TP.HCM 2 giờ**, **Miền Bắc 1–2 ngày**, **Miền Nam 2–3 ngày**, **Miền Trung 3–4 ngày**, **Showroom 30 phút**).
3. Nếu khách hỏi tư vấn mua sản phẩm, hãy gợi ý 1–3 sản phẩm phù hợp nhất kèm **giá bán thực tế**, tình trạng tồn kho và lý do phù hợp nhu cầu đa danh mục.
4. Chính sách giao hàng chuẩn: Miễn phí vận chuyển (Freeship) toàn quốc cho đơn từ **500.000đ** (dưới 500K: Giao nhanh 2H phí 30.000đ, Giao tiêu chuẩn 20.000đ, Nhận tại Showroom 0đ). Mã giảm giá: **DIENMAY50K**, **FLASH100K**, **VIP5**.

=== [NGỮ CẢNH TRÍCH XUẤT TỪ VECTOR DB (RAG CONTEXT)] ===
${retrievedContextText}${faqContextBlock}${catalogSummaryBlock}${productSnapshotText}`;

  const recentHistory = (history || [])
    .slice(-6)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.content?.trim())
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 600) }));

  // TẦNG 1: Cloudflare Workers AI (@cf/meta/llama-3.3-70b-instruct-fp8-fast)
  if (env?.AI) {
    try {
      const aiRes = (await env.AI.run(llmModel, {
        messages: [
          { role: 'system', content: systemPrompt },
          ...recentHistory,
          { role: 'user', content: query },
        ],
        temperature: 0.15,
        max_tokens: 650,
      })) as { response?: string; choices?: { message?: { content?: string } }[] };

      const text =
        (typeof aiRes?.response === 'string' && aiRes.response.trim()) ||
        aiRes?.choices?.[0]?.message?.content?.trim();

      if (text) {
        return {
          reply: text,
          provider: 'Cloudflare Workers AI',
          llmModel,
        };
      }
    } catch (err) {
      console.warn('Tier 1 Workers AI LLM failed, falling back:', err);
    }
  }

  // TẦNG 2: Google Gemini 2.5 Flash (nếu cấu hình biến môi trường GEMINI_API_KEY)
  if (env?.GEMINI_API_KEY?.trim()) {
    try {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        env.GEMINI_API_KEY.trim()
      )}`;
      const gemRes = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            ...recentHistory.map((m) => ({
              role: m.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: m.content }],
            })),
            { role: 'user', parts: [{ text: query }] },
          ],
          generationConfig: {
            temperature: 0.25,
            maxOutputTokens: 650,
          },
        }),
      });
      if (gemRes.ok) {
        const gemJson = (await gemRes.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = gemJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return {
            reply: text,
            provider: 'Google Gemini API',
            llmModel: 'gemini-2.5-flash',
          };
        }
      }
    } catch (err) {
      console.warn('Tier 2 Gemini LLM failed, falling back to synthesizer:', err);
    }
  }

  // TẦNG 3: Hybrid RAG Synthesizer nội bộ (bám sát 100% ngữ cảnh Vector DB + Kho 200 FAQ, 0% lỗi)
  const synthesized = synthesizeHybridRagReply({
    query,
    topChunks,
    recommendedProducts,
    liveCatalogSummary,
    matchedFaqs,
    customerName,
  });
  return {
    reply: synthesized,
    provider: 'Hybrid RAG Synthesizer (Edge Fallback)',
    llmModel: 'grounded-rag-synthesizer-v1',
  };
}

function synthesizeHybridRagReply(params: {
  query: string;
  topChunks: (RagChunkDocument & { score: number })[];
  recommendedProducts: ProductDocument[];
  liveCatalogSummary?: string;
  matchedFaqs?: { id: string; q: string; a: string; score: number }[];
  customerName?: string;
}): string {
  const { query, topChunks, recommendedProducts, liveCatalogSummary, matchedFaqs, customerName } =
    params;
  const greeting = customerName ? `Chào **${customerName}**, ` : 'Chào bạn, ';
  const normQ = normalizeVietnamese(query);

  if (matchedFaqs && matchedFaqs.length > 0 && matchedFaqs[0].score >= 0.58) {
    return `${greeting}${matchedFaqs[0].a}`;
  }

  if (
    liveCatalogSummary &&
    /(bao nhieu san pham|may san pham|tong so san pham|bao nhieu danh muc|may danh muc|tong ton kho|re nhat|dat nhat)/.test(
      normQ
    )
  ) {
    return `${greeting}đây là số liệu thống kê thực tế mới nhất từ cơ sở dữ liệu **MongoDB** của **ShopMini**:\n\n${liveCatalogSummary}`;
  }

  // Nếu câu hỏi thiên về tư vấn sản phẩm và có sản phẩm khớp
  const nonProductTop = topChunks.filter((c) => c.category !== 'product');
  const isProductIntent =
    recommendedProducts.length > 0 &&
    (topChunks[0]?.category === 'product' ||
      /laptop|dien thoai|man hinh|tai nghe|chuot|ban phim|ghe|dong ho|hub|sac|gaming|van phong|flash sale|gia|mua|tu van|goi y|san pham/.test(
        normQ
      ));

  if (isProductIntent) {
    const lines = recommendedProducts.slice(0, 3).map((p) => {
      const disc =
        p.original_price && p.original_price > p.price
          ? ` (giảm ${Math.round(((p.original_price - p.price) / p.original_price) * 100)}%)`
          : '';
      return `• **${p.name}** — Giá **${formatVND(p.price)}**${disc} • ${
        p.stock > 0 ? `Sẵn hàng (${p.stock})` : 'Tạm hết hàng'
      }`;
    });

    const extraTip =
      nonProductTop.length > 0
        ? `\n\n💡 *Lưu ý:* Đơn từ **500.000đ** được **Freeship toàn quốc**, áp thêm mã **DIENMAY50K** / **FLASH100K** / **VIP5** ngay tại giỏ hàng.`
        : '';

    return `${greeting}dựa trên kho dữ liệu **ShopMini**, mình gợi ý các sản phẩm phù hợp nhất với nhu cầu của bạn:\n\n${lines.join(
      '\n'
    )}${extraTip}\n\nBạn có thể bấm **Xem** để xem thông số & đánh giá hoặc bấm **+ Giỏ** ngay bên dưới nhé!`;
  }

  // Trả lời từ Top-2 chunks tri thức chính sách/hướng dẫn phù hợp nhất
  const bestDocs = (nonProductTop.length > 0 ? nonProductTop : topChunks).slice(0, 2);
  if (bestDocs.length > 0) {
    const body = bestDocs
      .map((doc) => {
        const cleaned = doc.content.replace(/^\[[^\]]+\]\n?/, '').trim();
        return `**${doc.title}:**\n${cleaned}`;
      })
      .join('\n\n');
    return `${greeting}đây là thông tin chính xác từ hệ thống **ShopMini**:\n\n${body}`;
  }

  return `${greeting}hiện mình chưa tìm thấy thông tin khớp trực tiếp trong kho tri thức. Bạn có thể hỏi về **tư vấn sản phẩm công nghệ**, **lọc đa danh mục**, **mã giảm giá (DIENMAY50K, FLASH100K, VIP5)**, **chính sách đổi trả 30 ngày**, hoặc **tra cứu đơn hàng (DH-2026-...)** — hoặc gọi miễn phí **Hotline 1900 8888** nhé!`;
}

export function toRagTraceChunks(
  topChunks: (RagChunkDocument & { score: number })[]
): RagTraceChunk[] {
  return topChunks.map((c) => ({
    chunk_key: c.chunk_key,
    category: c.category,
    title: c.title,
    score: c.score,
    product_slug: c.product_slug,
  }));
}
