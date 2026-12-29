/**
 * Script đồng bộ dữ liệu mẫu Điện Máy Mini lên MongoDB Atlas
 *
 * - Mặc định (AN TOÀN — KHÔNG XÓA DỮ LIỆU ĐANG CÓ TRÊN WEB):
 *     npm run seed
 *   Chỉ thêm mới hoặc cập nhật (upsert) các document có trong thư mục mock-data/,
 *   giữ nguyên toàn bộ sản phẩm, đơn hàng, tài khoản đã tạo trên web.
 *
 * - Khi muốn xóa trắng & nạp lại toàn bộ dữ liệu mẫu gốc:
 *     npm run seed -- --reset
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isResetMode = process.argv.includes('--reset');
const isDryRun = process.argv.includes('--dry-run');

// Tự động đọc MONGODB_URI từ apps/web/.env.local nếu chưa truyền qua biến môi trường PowerShell
function loadEnvFallback() {
  const envPath = path.resolve(__dirname, '..', '..', 'web', '.env.local');
  if (!fs.existsSync(envPath)) return {};
  const result = {};
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    result[key] = val;
  }
  return result;
}

const fileEnv = loadEnvFallback();
const URI = process.env.MONGODB_URI || fileEnv.MONGODB_URI;
const DATABASE = process.env.MONGODB_DATABASE || fileEnv.MONGODB_DATABASE || 'ecommerce_multicat_db';

const collections = ['users', 'categories', 'products', 'orders', 'reviews'];

async function main() {
  console.log(
    isResetMode
      ? '⚠️  Chế độ RESET: Xóa và nạp lại toàn bộ 5 Collections lên MongoDB Atlas...'
      : '🚀 Chế độ AN TOÀN (Upsert): Thêm mới / cập nhật từ JSON mà KHÔNG xóa dữ liệu đang có trên web...'
  );

  if (!URI || isDryRun) {
    console.log(
      !URI
        ? '⚠️  Chưa tìm thấy MONGODB_URI. Chạy chế độ kiểm tra (DRY-RUN):'
        : 'ℹ️  Đang chạy chế độ kiểm tra (--dry-run):'
    );
    for (const col of collections) {
      const filePath = path.join(__dirname, 'mock-data', `${col}.json`);
      const docs = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      console.log(`   - ${col}: sẵn sàng ${docs.length} documents`);
    }
    return;
  }

  const client = new MongoClient(URI);
  try {
    await client.connect();
    const db = client.db(DATABASE);
    console.log(`✅ Đã kết nối tới MongoDB Atlas (Database: ${DATABASE})`);

    for (const colName of collections) {
      const filePath = path.join(__dirname, 'mock-data', `${colName}.json`);
      const documents = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      const col = db.collection(colName);

      if (isResetMode) {
        await col.deleteMany({});
        if (documents.length > 0) {
          const res = await col.insertMany(documents);
          console.log(`   ✔ [RESET] Collection "${colName}": đã nạp lại ${res.insertedCount} documents`);
        }
      } else {
        if (documents.length === 0) continue;
        const ops = documents.map((doc) => ({
          updateOne: {
            filter: { _id: doc._id },
            update: { $set: doc },
            upsert: true,
          },
        }));
        const res = await col.bulkWrite(ops, { ordered: false });
        const totalNow = await col.countDocuments();
        console.log(
          `   ✔ [UPSERT] Collection "${colName}": thêm mới ${res.upsertedCount}, cập nhật ${res.modifiedCount} (tổng hiện tại trên Atlas: ${totalNow})`
        );
      }
    }

    // Tự động khởi tạo đầy đủ bộ Chỉ mục (Indexes) khớp thiết kế báo cáo
    console.log('\n🔎 Đang khởi tạo & kiểm tra chỉ mục (Indexes) trên MongoDB Atlas...');
    const indexPlans = [
      { col: 'products', spec: { category_ids: 1 }, opts: { name: 'idx_products_category_ids_multikey' } },
      { col: 'products', spec: { status: 1, price: 1 }, opts: { name: 'idx_products_status_price' } },
      { col: 'products', spec: { slug: 1 }, opts: { name: 'idx_products_slug' } },
      { col: 'categories', spec: { parent_id: 1 }, opts: { name: 'idx_categories_parent_id' } },
      { col: 'categories', spec: { ancestors: 1 }, opts: { name: 'idx_categories_ancestors_multikey' } },
      { col: 'users', spec: { email: 1 }, opts: { name: 'idx_users_email_unique', unique: true } },
      { col: 'orders', spec: { status: 1, created_at: -1 }, opts: { name: 'idx_orders_status_created' } },
      { col: 'reviews', spec: { product_id: 1, created_at: -1 }, opts: { name: 'idx_reviews_product_created' } },
    ];

    for (const plan of indexPlans) {
      try {
        const idxName = await db.collection(plan.col).createIndex(plan.spec, plan.opts);
        console.log(`   ✔ [INDEX] ${plan.col}: ${idxName}`);
      } catch (idxErr) {
        console.log(`   ⚠️ [INDEX] ${plan.col} (${plan.opts.name}): ${idxErr.message}`);
      }
    }

    console.log('\n🎉 Hoàn tất đồng bộ dữ liệu & chỉ mục lên MongoDB Atlas!');
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error('❌ Lỗi khi đồng bộ dữ liệu:', err.message || err);
  process.exit(1);
});
