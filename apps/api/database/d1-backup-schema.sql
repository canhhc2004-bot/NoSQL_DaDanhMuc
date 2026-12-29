-- Schema CSDL dự phòng Cloudflare D1 cho hệ thống Điện Máy Mini (NoSQL/MongoDB Failover)
-- 1) Bảng lưu bản sao nóng bền vững (Durable Document Snapshots) của cả 7 collection MongoDB
CREATE TABLE IF NOT EXISTS doc_snapshots (
  collection TEXT NOT NULL,
  doc_id TEXT NOT NULL,
  doc_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (collection, doc_id)
);

CREATE INDEX IF NOT EXISTS idx_doc_snapshots_collection ON doc_snapshots(collection);

-- 2) Bảng Hàng đợi ghi tạm (Write-Back Queue) hứng mọi thao tác Ghi khi MongoDB Atlas gián đoạn
--    và tự động đồng bộ ngược (Replay) lên MongoDB Atlas ngay khi Atlas hồi phục
CREATE TABLE IF NOT EXISTS pending_ops (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  collection TEXT NOT NULL,
  op TEXT NOT NULL, -- 'insert' | 'update' | 'delete' | 'upsert'
  doc_id TEXT NOT NULL,
  payload_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pending_ops_created ON pending_ops(id);
