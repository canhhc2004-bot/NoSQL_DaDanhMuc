import { MongoClient, Document } from 'mongodb';
import {
  Bindings,
  CategoryDocument,
  ChatHistoryDocument,
  D1DatabaseBinding,
  OrderDocument,
  ProductDocument,
  RagChunkDocument,
  ReviewDocument,
  UserDocument,
  VoucherDocument,
} from '../types';
import initialUsers from '../../database/mock-data/users.json';
import initialCategories from '../../database/mock-data/categories.json';
import initialProducts from '../../database/mock-data/products.json';
import initialOrders from '../../database/mock-data/orders.json';
import initialReviews from '../../database/mock-data/reviews.json';
import initialVouchers from '../../database/mock-data/vouchers.json';

type CollectionName =
  | 'users'
  | 'categories'
  | 'products'
  | 'orders'
  | 'reviews'
  | 'vouchers'
  | 'rag_chunks'
  | 'chat_histories';

// Bộ nhớ đệm tại Edge khi chưa cấu hình MONGODB_URI (hoặc chạy demo không cần DB)
const memoryStore: {
  users: UserDocument[];
  categories: CategoryDocument[];
  products: ProductDocument[];
  orders: OrderDocument[];
  reviews: ReviewDocument[];
  vouchers: VoucherDocument[];
  rag_chunks: RagChunkDocument[];
  chat_histories: ChatHistoryDocument[];
} = {
  users: structuredClone(initialUsers) as unknown as UserDocument[],
  categories: structuredClone(initialCategories) as unknown as CategoryDocument[],
  products: structuredClone(initialProducts) as unknown as ProductDocument[],
  orders: structuredClone(initialOrders) as unknown as OrderDocument[],
  reviews: structuredClone(initialReviews) as unknown as ReviewDocument[],
  vouchers: structuredClone(initialVouchers) as unknown as VoucherDocument[],
  rag_chunks: [],
  chat_histories: [],
};

export function resetMemoryStore() {
  memoryStore.users = structuredClone(initialUsers) as unknown as UserDocument[];
  memoryStore.categories = structuredClone(initialCategories) as unknown as CategoryDocument[];
  memoryStore.products = structuredClone(initialProducts) as unknown as ProductDocument[];
  memoryStore.orders = structuredClone(initialOrders) as unknown as OrderDocument[];
  memoryStore.reviews = structuredClone(initialReviews) as unknown as ReviewDocument[];
  memoryStore.vouchers = structuredClone(initialVouchers) as unknown as VoucherDocument[];
  memoryStore.rag_chunks = [];
  memoryStore.chat_histories = [];
}

function getProcessEnv(key: string): string | undefined {
  try {
    const g = globalThis as unknown as { process?: { env?: Record<string, string | undefined> } };
    return g.process?.env?.[key];
  } catch {
    return undefined;
  }
}

// Mạch ngắt (Circuit Breaker) bảo vệ hệ thống khi MongoDB Atlas tạm mất kết nối:
// Khi Atlas lỗi, hệ thống tự động chuyển sang CSDL dự phòng Cloudflare D1 (Full Đọc + Ghi + Hàng đợi pending_ops)
// trong 20 giây để không bị treo timeout 5s mỗi lượt; sau 20 giây tự kiểm tra kết nối lại MongoDB Atlas
// và tự động đồng bộ ngược toàn bộ thao tác ghi trong hàng đợi D1 lên Atlas (Zero Data Loss).
const CIRCUIT_COOLDOWN_MS = 20_000;
const D1_SNAPSHOT_SYNC_INTERVAL_MS = 300_000; // Đồng bộ bản sao toàn collection sang D1 tối đa 5 phút/lần
const D1_PENDING_CHECK_INTERVAL_MS = 15_000; // Kiểm tra hàng đợi đồng bộ ngược D1 -> Atlas mỗi 15 giây
let atlasCircuitOpenUntil = 0;
let lastAtlasError: string | null = null;
const lastD1SnapshotSyncAt: Partial<Record<CollectionName, number>> = {};
let lastPendingFlushCheckAt = 0;

// 7 collection nghiệp vụ chính được đồng bộ bản sao bền vững sang Cloudflare D1
const D1_MIRRORED_COLLECTIONS: CollectionName[] = [
  'users',
  'categories',
  'products',
  'orders',
  'reviews',
  'vouchers',
  'chat_histories',
];

export class DatabaseUnavailableError extends Error {
  public readonly statusCode = 503;
  public readonly code = 'ATLAS_UNAVAILABLE';

  constructor(message?: string) {
    super(
      message ||
        'Cơ sở dữ liệu MongoDB Atlas đang tạm gián đoạn. Bạn vẫn có thể xem và lọc sản phẩm bình thường; vui lòng thử lại thao tác ghi sau ít phút!'
    );
    this.name = 'DatabaseUnavailableError';
  }
}

export interface AtlasStatusInfo {
  configured: boolean;
  mode: 'atlas' | 'd1-failover' | 'fallback-readonly' | 'local-mock';
  d1_backup_connected: boolean;
  circuit_open: boolean;
  retry_after_seconds: number;
  last_error: string | null;
}

export class MongoDataClient {
  private mongoUri?: string;
  private database: string;
  private d1?: D1DatabaseBinding;
  private client?: MongoClient;
  private connectPromise?: Promise<MongoClient>;
  private usedFallback = false;
  private flushedInRequest = false;

  constructor(env?: Bindings) {
    this.mongoUri = (env?.MONGODB_URI || getProcessEnv('MONGODB_URI'))?.trim() || undefined;
    this.database =
      (env?.MONGODB_DATABASE || getProcessEnv('MONGODB_DATABASE'))?.trim() ||
      'ecommerce_multicat_db';
    this.d1 = env?.BACKUP_DB;
  }

  public isAtlasConnected(): boolean {
    return Boolean(this.mongoUri);
  }

  public isD1BackupConnected(): boolean {
    return Boolean(this.d1);
  }

  private isAtlasAvailableNow(): boolean {
    return this.isAtlasConnected() && Date.now() >= atlasCircuitOpenUntil;
  }

  public isFallbackActive(): boolean {
    return this.isAtlasConnected() && (this.usedFallback || Date.now() < atlasCircuitOpenUntil);
  }

  public getAtlasStatus(): AtlasStatusInfo {
    if (!this.isAtlasConnected()) {
      return {
        configured: false,
        mode: 'local-mock',
        d1_backup_connected: this.isD1BackupConnected(),
        circuit_open: false,
        retry_after_seconds: 0,
        last_error: null,
      };
    }
    const remainingMs = Math.max(0, atlasCircuitOpenUntil - Date.now());
    const fallback = this.usedFallback || remainingMs > 0;
    return {
      configured: true,
      mode: fallback
        ? this.isD1BackupConnected()
          ? 'd1-failover'
          : 'fallback-readonly'
        : 'atlas',
      d1_backup_connected: this.isD1BackupConnected(),
      circuit_open: remainingMs > 0,
      retry_after_seconds: Math.ceil(remainingMs / 1000),
      last_error: fallback ? lastAtlasError : null,
    };
  }

  private tripCircuit(err: unknown): void {
    atlasCircuitOpenUntil = Date.now() + CIRCUIT_COOLDOWN_MS;
    lastAtlasError =
      err instanceof Error ? err.message.slice(0, 200) : 'MongoDB Atlas connection failed';
    this.usedFallback = true;
    const failedClient = this.client;
    this.client = undefined;
    this.connectPromise = undefined;
    if (failedClient) {
      failedClient.close().catch(() => {});
    }
  }

  private recordAtlasSuccess(): void {
    const wasDown = atlasCircuitOpenUntil > 0;
    atlasCircuitOpenUntil = 0;
    lastAtlasError = null;
    if (wasDown) {
      // Vừa hồi phục từ trạng thái sập: ép kiểm tra xả hàng đợi D1 ngay
      lastPendingFlushCheckAt = 0;
    }
  }

  // =========================================================================
  // LỚP CƠ SỞ DỮ LIỆU DỰ PHÒNG CLOUDFLARE D1 (BẢN SAO BỀN VỮNG + HÀNG ĐỢI GHI)
  // =========================================================================
  private async mirrorDocToD1(collection: CollectionName, doc: { _id: string }): Promise<void> {
    if (!this.d1 || !D1_MIRRORED_COLLECTIONS.includes(collection)) return;
    try {
      await this.d1
        .prepare(
          'INSERT INTO doc_snapshots (collection, doc_id, doc_json, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(collection, doc_id) DO UPDATE SET doc_json = excluded.doc_json, updated_at = excluded.updated_at'
        )
        .bind(collection, doc._id, JSON.stringify(doc), new Date().toISOString())
        .run();
    } catch {
      // Không để lỗi phụ ảnh hưởng request chính
    }
  }

  private async deleteDocFromD1(collection: CollectionName, docId: string): Promise<void> {
    if (!this.d1 || !D1_MIRRORED_COLLECTIONS.includes(collection)) return;
    try {
      await this.d1
        .prepare('DELETE FROM doc_snapshots WHERE collection = ? AND doc_id = ?')
        .bind(collection, docId)
        .run();
    } catch {
      // ignore
    }
  }

  private async mirrorCollectionToD1(
    collection: CollectionName,
    docs: Array<{ _id: string }>,
    force = false
  ): Promise<void> {
    if (!this.d1 || !D1_MIRRORED_COLLECTIONS.includes(collection)) return;
    const now = Date.now();
    if (!force && now - (lastD1SnapshotSyncAt[collection] || 0) < D1_SNAPSHOT_SYNC_INTERVAL_MS) {
      return;
    }
    try {
      const iso = new Date().toISOString();
      const stmts = [
        this.d1.prepare('DELETE FROM doc_snapshots WHERE collection = ?').bind(collection),
        ...docs.map((d) =>
          this.d1!
            .prepare(
              'INSERT INTO doc_snapshots (collection, doc_id, doc_json, updated_at) VALUES (?, ?, ?, ?)'
            )
            .bind(collection, d._id, JSON.stringify(d), iso)
        ),
      ];
      // D1 batch xử lý nguyên tử siêu nhanh
      await this.d1.batch(stmts);
      lastD1SnapshotSyncAt[collection] = now;
    } catch {
      // ignore
    }
  }

  private async readAllFromD1<T>(collection: CollectionName): Promise<T[] | null> {
    if (!this.d1 || !D1_MIRRORED_COLLECTIONS.includes(collection)) return null;
    try {
      const res = await this.d1
        .prepare('SELECT doc_json FROM doc_snapshots WHERE collection = ?')
        .bind(collection)
        .all<{ doc_json: string }>();
      const rows = res?.results || [];
      if (rows.length === 0) return null;
      return rows.map((r) => JSON.parse(r.doc_json) as T);
    } catch {
      return null;
    }
  }

  private async readByIdFromD1<T extends { _id: string }>(
    collection: CollectionName,
    id: string
  ): Promise<T | null | undefined> {
    if (!this.d1 || !D1_MIRRORED_COLLECTIONS.includes(collection)) return undefined;
    try {
      const direct = await this.d1
        .prepare('SELECT doc_json FROM doc_snapshots WHERE collection = ? AND doc_id = ?')
        .bind(collection, id)
        .first<{ doc_json: string }>();
      if (direct?.doc_json) {
        return JSON.parse(direct.doc_json) as T;
      }
      // Tìm theo slug nếu không khớp trực tiếp _id
      const all = await this.readAllFromD1<T>(collection);
      if (!all) return undefined;
      const bySlug = all.find(
        (item) => (item as unknown as { slug?: string }).slug === id
      );
      return bySlug || null;
    } catch {
      return undefined;
    }
  }

  private async enqueuePendingOp(
    collection: CollectionName,
    op: 'insert' | 'update' | 'delete' | 'upsert',
    docId: string,
    payload?: unknown
  ): Promise<void> {
    if (!this.d1) return;
    await this.d1
      .prepare(
        'INSERT INTO pending_ops (collection, op, doc_id, payload_json, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .bind(
        collection,
        op,
        docId,
        payload !== undefined ? JSON.stringify(payload) : null,
        new Date().toISOString()
      )
      .run();
  }

  /**
   * Tự động xả hàng đợi `pending_ops` trên Cloudflare D1 đẩy ngược lên MongoDB Atlas
   * ngay khi Atlas hoạt động trở lại (Write-Back Auto-Reconciliation).
   */
  public async flushPendingOpsToAtlas(force = false): Promise<{ replayed: number; remaining: number }> {
    if (!this.d1 || !this.isAtlasAvailableNow()) {
      return { replayed: 0, remaining: 0 };
    }
    const now = Date.now();
    if (!force && (this.flushedInRequest || now - lastPendingFlushCheckAt < D1_PENDING_CHECK_INTERVAL_MS)) {
      return { replayed: 0, remaining: 0 };
    }
    this.flushedInRequest = true;
    lastPendingFlushCheckAt = now;

    try {
      const res = await this.d1
        .prepare('SELECT id, collection, op, doc_id, payload_json FROM pending_ops ORDER BY id ASC LIMIT 50')
        .all<{
          id: number;
          collection: CollectionName;
          op: 'insert' | 'update' | 'delete' | 'upsert';
          doc_id: string;
          payload_json: string | null;
        }>();
      const ops = res?.results || [];
      if (ops.length === 0) return { replayed: 0, remaining: 0 };

      const client = await this.getClient();
      const db = client.db(this.database);
      let replayed = 0;

      for (const item of ops) {
        const col = db.collection(item.collection);
        if (item.op === 'delete') {
          await col.deleteOne({ _id: item.doc_id as unknown as never });
        } else if (item.op === 'update' && item.payload_json) {
          const fields = JSON.parse(item.payload_json) as Record<string, unknown>;
          delete fields._id;
          await col.updateOne({ _id: item.doc_id as unknown as never }, { $set: fields as Document });
        } else if ((item.op === 'insert' || item.op === 'upsert') && item.payload_json) {
          const doc = JSON.parse(item.payload_json) as Record<string, unknown>;
          delete doc._id;
          await col.updateOne(
            { _id: item.doc_id as unknown as never },
            { $set: doc as Document },
            { upsert: true }
          );
        }
        await this.d1.prepare('DELETE FROM pending_ops WHERE id = ?').bind(item.id).run();
        replayed++;
      }

      const rem = await this.d1
        .prepare('SELECT COUNT(*) as cnt FROM pending_ops')
        .first<{ cnt: number }>();
      this.recordAtlasSuccess();
      return { replayed, remaining: Number(rem?.cnt || 0) };
    } catch (err) {
      this.tripCircuit(err);
      return { replayed: 0, remaining: -1 };
    }
  }

  /**
   * Đồng bộ toàn bộ 6 collection nghiệp vụ từ MongoDB Atlas sang bản sao bền vững Cloudflare D1
   */
  public async syncAllCollectionsToD1(): Promise<{
    synced: Record<string, number>;
    replayed_pending: number;
  }> {
    if (!this.d1) {
      throw new Error('Chưa kết nối binding Cloudflare D1 (BACKUP_DB)');
    }
    const flushRes = await this.flushPendingOpsToAtlas(true);
    const synced: Record<string, number> = {};
    for (const colName of D1_MIRRORED_COLLECTIONS) {
      const docs = await this.findAll<{ _id: string }>(colName);
      await this.mirrorCollectionToD1(colName, docs, true);
      synced[colName] = docs.length;
    }
    return { synced, replayed_pending: flushRes.replayed };
  }

  public async getD1BackupStats(): Promise<{
    connected: boolean;
    pending_ops: number;
    snapshots: Record<string, number>;
  }> {
    if (!this.d1) {
      return { connected: false, pending_ops: 0, snapshots: {} };
    }
    try {
      const [snapRes, pendRes] = await Promise.all([
        this.d1
          .prepare('SELECT collection, COUNT(*) as cnt FROM doc_snapshots GROUP BY collection')
          .all<{ collection: string; cnt: number }>(),
        this.d1
          .prepare('SELECT COUNT(*) as cnt FROM pending_ops')
          .first<{ cnt: number }>(),
      ]);
      const snapshots: Record<string, number> = {};
      for (const row of snapRes?.results || []) {
        snapshots[row.collection] = Number(row.cnt || 0);
      }
      return {
        connected: true,
        pending_ops: Number(pendRes?.cnt || 0),
        snapshots,
      };
    } catch {
      return { connected: true, pending_ops: 0, snapshots: {} };
    }
  }

  /**
   * Dùng chung duy nhất 1 kết nối MongoClient trong suốt vòng đời 1 HTTP Request
   * (tránh mở nhiều kết nối TLS/SCRAM song song làm vượt giới hạn CPU/socket của Cloudflare Workers Free).
   */
  private async getClient(): Promise<MongoClient> {
    if (this.client) return this.client;
    if (!this.connectPromise) {
      const c = new MongoClient(this.mongoUri!, {
        maxPoolSize: 2,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        socketTimeoutMS: 8000,
      } as Record<string, unknown>);
      this.connectPromise = c
        .connect()
        .then((connected) => {
          this.client = connected;
          return connected;
        })
        .catch((err) => {
          this.connectPromise = undefined;
          throw err;
        });
    }
    return this.connectPromise;
  }

  public async close(): Promise<void> {
    if (this.client) {
      const c = this.client;
      this.client = undefined;
      this.connectPromise = undefined;
      try {
        await c.close();
      } catch {
        // ignore close error
      }
    } else if (this.connectPromise) {
      try {
        const c = await this.connectPromise;
        this.client = undefined;
        this.connectPromise = undefined;
        await c.close();
      } catch {
        // ignore
      }
    }
  }

  private async withCollection<R>(
    collection: CollectionName,
    fn: (col: ReturnType<ReturnType<MongoClient['db']>['collection']>) => Promise<R>
  ): Promise<R> {
    const client = await this.getClient();
    const db = client.db(this.database);
    return fn(db.collection(collection));
  }

  async seedAtlasAll(): Promise<void> {
    if (!this.isAtlasConnected()) {
      resetMemoryStore();
      return;
    }
    if (!this.isAtlasAvailableNow()) {
      throw new DatabaseUnavailableError();
    }
    try {
      const client = await this.getClient();
      const db = client.db(this.database);
      const datasets: Partial<Record<CollectionName, unknown[]>> = {
        users: initialUsers,
        categories: initialCategories,
        products: initialProducts,
        orders: initialOrders,
        reviews: initialReviews,
      };
      for (const [colName, docs] of Object.entries(datasets)) {
        if (!docs) continue;
        const col = db.collection(colName);
        await col.deleteMany({});
        if (docs.length > 0) {
          await col.insertMany(structuredClone(docs) as Document[]);
        }
      }
      this.recordAtlasSuccess();
      resetMemoryStore();
    } catch (err) {
      this.tripCircuit(err);
      throw new DatabaseUnavailableError();
    }
  }

  private matchesMongoFilter(doc: Record<string, unknown>, filter: Record<string, unknown>): boolean {
    if (!filter || Object.keys(filter).length === 0) return true;
    for (const [key, cond] of Object.entries(filter)) {
      if (key === '$and' && Array.isArray(cond)) {
        if (!cond.every((sub) => this.matchesMongoFilter(doc, sub as Record<string, unknown>))) {
          return false;
        }
        continue;
      }
      if (key === '$or' && Array.isArray(cond)) {
        if (!cond.some((sub) => this.matchesMongoFilter(doc, sub as Record<string, unknown>))) {
          return false;
        }
        continue;
      }
      const val = doc[key];
      if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
        const opObj = cond as Record<string, unknown>;
        if ('$in' in opObj && Array.isArray(opObj.$in)) {
          const allowed = opObj.$in;
          if (Array.isArray(val)) {
            if (!val.some((v) => allowed.includes(v))) return false;
          } else if (!allowed.includes(val)) {
            return false;
          }
        }
        if ('$all' in opObj && Array.isArray(opObj.$all)) {
          if (!Array.isArray(val)) return false;
          if (!opObj.$all.every((reqItem) => val.includes(reqItem))) return false;
        }
        if ('$regex' in opObj) {
          const flags = typeof opObj.$options === 'string' ? opObj.$options : '';
          const re = new RegExp(String(opObj.$regex), flags);
          if (!re.test(String(val ?? ''))) return false;
        }
      } else {
        if (Array.isArray(val)) {
          if (!val.includes(cond)) return false;
        } else if (val !== cond) {
          return false;
        }
      }
    }
    return true;
  }

  private sortDocuments<T>(items: T[], sort?: Record<string, 1 | -1>): T[] {
    if (!sort || Object.keys(sort).length === 0) return items;
    const entries = Object.entries(sort);
    return [...items].sort((a, b) => {
      for (const [field, dir] of entries) {
        const va = (a as Record<string, unknown>)[field];
        const vb = (b as Record<string, unknown>)[field];
        if (va === vb) continue;
        if (typeof va === 'number' && typeof vb === 'number') {
          return dir === 1 ? va - vb : vb - va;
        }
        const sa = String(va ?? '');
        const sb = String(vb ?? '');
        return dir === 1 ? sa.localeCompare(sb) : sb.localeCompare(sa);
      }
      return 0;
    });
  }

  /**
   * Thực thi truy vấn MongoDB MQL thật (hỗ trợ $all, $in, $and, $or, sort) trực tiếp trên Atlas.
   * Tự động failover sang D1 / Memory nếu MongoDB Atlas tạm gián đoạn.
   */
  async findMany<T>(
    collection: CollectionName,
    filter: Record<string, unknown> = {},
    sort?: Record<string, 1 | -1>
  ): Promise<{ items: T[]; executedOn: 'mongodb-atlas' | 'd1-failover' | 'memory-fallback' }> {
    const isUnfiltered = !filter || Object.keys(filter).length === 0;
    if (this.isAtlasAvailableNow()) {
      await this.flushPendingOpsToAtlas();
    }
    if (this.isAtlasAvailableNow()) {
      try {
        const docs = await this.withCollection(collection, async (col) => {
          let cursor = col.find(filter as Record<string, never>);
          if (sort && Object.keys(sort).length > 0) {
            cursor = cursor.sort(sort);
          }
          const rows = await cursor.toArray();
          return rows as unknown as T[];
        });
        this.recordAtlasSuccess();
        if (isUnfiltered) {
          (memoryStore[collection] as unknown as T[]) = structuredClone(docs);
          await this.mirrorCollectionToD1(collection, docs as unknown as Array<{ _id: string }>);
        }
        return { items: docs, executedOn: 'mongodb-atlas' };
      } catch (err) {
        this.tripCircuit(err);
      }
    } else if (this.isAtlasConnected()) {
      this.usedFallback = true;
    }

    const d1Docs = await this.readAllFromD1<T>(collection);
    if (d1Docs && d1Docs.length > 0) {
      const matched = d1Docs.filter((d) =>
        this.matchesMongoFilter(d as unknown as Record<string, unknown>, filter)
      );
      return { items: this.sortDocuments(matched, sort), executedOn: 'd1-failover' };
    }

    const memDocs = structuredClone(memoryStore[collection]) as unknown as T[];
    const matched = memDocs.filter((d) =>
      this.matchesMongoFilter(d as unknown as Record<string, unknown>, filter)
    );
    return { items: this.sortDocuments(matched, sort), executedOn: 'memory-fallback' };
  }

  async findAll<T>(collection: CollectionName): Promise<T[]> {
    if (this.isAtlasAvailableNow()) {
      // Nếu có thao tác ghi tạm đang chờ trong D1 từ sự cố trước, tự đồng bộ ngược lên Atlas trước khi đọc
      await this.flushPendingOpsToAtlas();
    }
    if (this.isAtlasAvailableNow()) {
      try {
        const docs = await this.withCollection(collection, async (col) => {
          const rows = await col.find({}).toArray();
          return rows as unknown as T[];
        });
        this.recordAtlasSuccess();
        // Cập nhật bản sao nóng vào memoryStore + đồng bộ định kỳ sang Cloudflare D1 bền vững
        (memoryStore[collection] as unknown as T[]) = structuredClone(docs);
        await this.mirrorCollectionToD1(collection, docs as unknown as Array<{ _id: string }>);
        return docs;
      } catch (err) {
        this.tripCircuit(err);
      }
    } else if (this.isAtlasConnected()) {
      this.usedFallback = true;
    }

    // Failover tầng 1: Đọc từ bản sao bền vững Cloudflare D1
    const d1Docs = await this.readAllFromD1<T>(collection);
    if (d1Docs && d1Docs.length > 0) {
      (memoryStore[collection] as unknown as T[]) = structuredClone(d1Docs);
      return d1Docs;
    }
    return structuredClone(memoryStore[collection]) as unknown as T[];
  }

  async findById<T extends { _id: string }>(
    collection: CollectionName,
    id: string
  ): Promise<T | null> {
    if (this.isAtlasAvailableNow()) {
      try {
        const doc = await this.withCollection(collection, async (col) => {
          const row = await col.findOne({
            $or: [{ _id: id as unknown as never }, { slug: id }],
          });
          return (row as unknown as T) || null;
        });
        this.recordAtlasSuccess();
        return doc;
      } catch (err) {
        this.tripCircuit(err);
      }
    } else if (this.isAtlasConnected()) {
      this.usedFallback = true;
    }

    // Failover tầng 1: Đọc trực tiếp từ Cloudflare D1
    const d1Doc = await this.readByIdFromD1<T>(collection, id);
    if (d1Doc !== undefined) {
      return d1Doc;
    }

    const list = memoryStore[collection] as unknown as T[];
    const found = list.find(
      (item) => item._id === id || (item as unknown as { slug?: string }).slug === id
    );
    return found ? structuredClone(found) : null;
  }

  async insertOne<T extends { _id: string }>(collection: CollectionName, document: T): Promise<T> {
    if (this.isAtlasConnected()) {
      if (this.isAtlasAvailableNow()) {
        try {
          const inserted = await this.withCollection(collection, async (col) => {
            await col.insertOne(document as unknown as Document);
            return document;
          });
          this.recordAtlasSuccess();
          (memoryStore[collection] as unknown as T[]).unshift(structuredClone(document));
          await this.mirrorDocToD1(collection, document);
          return inserted;
        } catch (err) {
          this.tripCircuit(err);
        }
      } else {
        this.usedFallback = true;
      }

      // Khi MongoDB Atlas sập: Ghi bền vững ngay vào Cloudflare D1 + Hàng đợi pending_ops (Full Đọc & Ghi!)
      if (this.d1) {
        (memoryStore[collection] as unknown as T[]).unshift(structuredClone(document));
        await this.mirrorDocToD1(collection, document);
        await this.enqueuePendingOp(collection, 'insert', document._id, document);
        return document;
      }
      throw new DatabaseUnavailableError();
    }
    (memoryStore[collection] as unknown as T[]).unshift(structuredClone(document));
    return document;
  }

  async updateById<T extends { _id: string }>(
    collection: CollectionName,
    id: string,
    updateFields: Partial<T>
  ): Promise<T | null> {
    if (this.isAtlasConnected()) {
      const cleanFields = { ...updateFields };
      delete cleanFields._id;
      if (this.isAtlasAvailableNow()) {
        try {
          const updated = await this.withCollection(collection, async (col) => {
            await col.updateOne({ _id: id as unknown as never }, { $set: cleanFields as Document });
            const row = await col.findOne({ _id: id as unknown as never });
            return (row as unknown as T) || null;
          });
          this.recordAtlasSuccess();
          if (updated) {
            await this.mirrorDocToD1(collection, updated);
          }
          return updated;
        } catch (err) {
          this.tripCircuit(err);
        }
      } else {
        this.usedFallback = true;
      }

      // Khi MongoDB Atlas sập: Cập nhật ngay trên bản sao Cloudflare D1 + ghi hàng đợi đồng bộ ngược
      if (this.d1) {
        const existing = await this.findById<T>(collection, id);
        if (!existing) return null;
        const merged = { ...existing, ...cleanFields, _id: id } as T;
        await this.mirrorDocToD1(collection, merged);
        await this.enqueuePendingOp(collection, 'update', id, cleanFields);
        const list = memoryStore[collection] as unknown as T[];
        const idx = list.findIndex((item) => item._id === id);
        if (idx >= 0) list[idx] = structuredClone(merged);
        return merged;
      }
      throw new DatabaseUnavailableError();
    }

    const list = memoryStore[collection] as unknown as T[];
    const idx = list.findIndex((item) => item._id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updateFields, _id: id };
    return structuredClone(list[idx]);
  }

  async deleteById(collection: CollectionName, id: string): Promise<boolean> {
    if (this.isAtlasConnected()) {
      if (this.isAtlasAvailableNow()) {
        try {
          const deleted = await this.withCollection(collection, async (col) => {
            const res = await col.deleteOne({ _id: id as unknown as never });
            return res.deletedCount > 0;
          });
          this.recordAtlasSuccess();
          if (deleted) {
            await this.deleteDocFromD1(collection, id);
          }
          return deleted;
        } catch (err) {
          this.tripCircuit(err);
        }
      } else {
        this.usedFallback = true;
      }

      // Khi MongoDB Atlas sập: Xóa trên Cloudflare D1 + ghi hàng đợi đồng bộ ngược
      if (this.d1) {
        await this.deleteDocFromD1(collection, id);
        await this.enqueuePendingOp(collection, 'delete', id);
        const list = memoryStore[collection] as Array<{ _id: string }>;
        const idx = list.findIndex((item) => item._id === id);
        if (idx >= 0) list.splice(idx, 1);
        return true;
      }
      throw new DatabaseUnavailableError();
    }

    const list = memoryStore[collection] as Array<{ _id: string }>;
    const idx = list.findIndex((item) => item._id === id);
    if (idx === -1) return false;
    list.splice(idx, 1);
    return true;
  }

  /**
   * Ghi hoặc cập nhật (Upsert) 1 bản ghi theo `_id` — dùng lưu lịch sử chat từng người dùng.
   * Khi Atlas sập tự động lưu bền vững vào Cloudflare D1 + hàng đợi đồng bộ ngược.
   */
  async upsertByIdSafe<T extends { _id: string }>(
    collection: CollectionName,
    document: T
  ): Promise<boolean> {
    const list = memoryStore[collection] as unknown as T[];
    const idx = list.findIndex((item) => item._id === document._id);
    if (idx >= 0) {
      list[idx] = structuredClone(document);
    } else {
      list.unshift(structuredClone(document));
    }

    if (this.isAtlasAvailableNow()) {
      try {
        const cleanDoc = { ...document } as Record<string, unknown>;
        delete cleanDoc._id;
        await this.withCollection(collection, async (col) => {
          await col.updateOne(
            { _id: document._id as unknown as never },
            { $set: cleanDoc as Document },
            { upsert: true }
          );
        });
        this.recordAtlasSuccess();
        await this.mirrorDocToD1(collection, document);
        return true;
      } catch (err) {
        this.tripCircuit(err);
      }
    }

    if (this.d1) {
      await this.mirrorDocToD1(collection, document);
      if (this.isAtlasConnected()) {
        await this.enqueuePendingOp(collection, 'upsert', document._id, document);
      }
      return true;
    }
    return false;
  }

  /**
   * Đồng bộ toàn bộ 1 collection (dùng cho việc nạp/cập nhật Vector DB `rag_chunks`).
   * Nếu Atlas tạm gián đoạn vẫn lưu thành công vào memoryStore để Chatbot RAG hoạt động liên tục.
   */
  async replaceCollection<T extends { _id: string }>(
    collection: CollectionName,
    documents: T[]
  ): Promise<boolean> {
    (memoryStore[collection] as unknown as T[]) = structuredClone(documents);
    if (this.isAtlasAvailableNow()) {
      try {
        await this.withCollection(collection, async (col) => {
          await col.deleteMany({});
          if (documents.length > 0) {
            await col.insertMany(structuredClone(documents) as Document[]);
          }
        });
        this.recordAtlasSuccess();
        return true;
      } catch (err) {
        this.tripCircuit(err);
        return false;
      }
    }
    return false;
  }

  /**
   * Thực thi MongoDB Aggregation Pipeline chuẩn ($match, $unwind, $lookup, $group, $sort, $limit, $project).
   * - Khi kết nối MongoDB Atlas (MONGODB_URI): gọi trực tiếp `collection.aggregate(pipeline)` trên MongoDB thật.
   * - Khi Atlas gián đoạn hoặc chạy Local Mock Store: tự động chạy bộ thực thi Aggregation Pipeline trên bộ nhớ Edge dự phòng.
   */
  async aggregate<T = Record<string, unknown>>(
    collection: CollectionName,
    pipeline: Record<string, unknown>[]
  ): Promise<T[]> {
    if (this.isAtlasAvailableNow()) {
      try {
        const docs = await this.withCollection(collection, async (col) => {
          const rows = await col.aggregate(pipeline).toArray();
          return rows as unknown as T[];
        });
        this.recordAtlasSuccess();
        return docs;
      } catch (err) {
        this.tripCircuit(err);
      }
    } else if (this.isAtlasConnected()) {
      this.usedFallback = true;
    }

    let docs: Record<string, unknown>[] = [];
    const d1Docs = await this.readAllFromD1<Record<string, unknown>>(collection);
    if (d1Docs && d1Docs.length > 0) {
      docs = structuredClone(d1Docs);
    } else {
      docs = structuredClone(memoryStore[collection]) as unknown as Record<string, unknown>[];
    }

    for (const stage of pipeline) {
      if ('$match' in stage) {
        const filter = stage.$match as Record<string, unknown>;
        docs = docs.filter((doc) =>
          Object.entries(filter).every(([field, condition]) => {
            const val = doc[field];
            if (condition && typeof condition === 'object' && !Array.isArray(condition)) {
              const condObj = condition as Record<string, unknown>;
              if ('$in' in condObj && Array.isArray(condObj.$in)) {
                return Array.isArray(val)
                  ? val.some((v) => (condObj.$in as unknown[]).includes(v))
                  : (condObj.$in as unknown[]).includes(val);
              }
              if ('$all' in condObj && Array.isArray(condObj.$all)) {
                return (
                  Array.isArray(val) &&
                  (condObj.$all as unknown[]).every((target) => val.includes(target))
                );
              }
              if ('$gte' in condObj) return Number(val) >= Number(condObj.$gte);
              if ('$lte' in condObj) return Number(val) <= Number(condObj.$lte);
              if ('$ne' in condObj) return val !== condObj.$ne;
            }
            return val === condition;
          })
        );
      } else if ('$unwind' in stage) {
        const rawPath =
          typeof stage.$unwind === 'string'
            ? stage.$unwind
            : (stage.$unwind as { path: string }).path;
        const field = rawPath.replace(/^\$/, '');
        const unwound: Record<string, unknown>[] = [];
        for (const doc of docs) {
          const arr = doc[field];
          if (Array.isArray(arr)) {
            for (const elem of arr) {
              unwound.push({ ...doc, [field]: elem });
            }
          }
        }
        docs = unwound;
      } else if ('$lookup' in stage) {
        const { from, localField, foreignField, as } = stage.$lookup as {
          from: CollectionName;
          localField: string;
          foreignField: string;
          as: string;
        };
        const foreignDocs = (memoryStore[from] || []) as unknown as Record<string, unknown>[];
        docs = docs.map((doc) => {
          const localVal = doc[localField];
          const matched = Array.isArray(localVal)
            ? foreignDocs.filter((fd) => localVal.includes(fd[foreignField]))
            : foreignDocs.filter((fd) => fd[foreignField] === localVal);
          return { ...doc, [as]: structuredClone(matched) };
        });
      } else if ('$group' in stage) {
        const groupSpec = stage.$group as Record<string, unknown>;
        const idExpr = groupSpec._id;
        const buckets = new Map<string, { _id: unknown; items: Record<string, unknown>[] }>();

        for (const doc of docs) {
          let groupKeyVal: unknown = null;
          if (typeof idExpr === 'string' && idExpr.startsWith('$')) {
            groupKeyVal = doc[idExpr.slice(1)] ?? null;
          } else {
            groupKeyVal = idExpr ?? null;
          }
          const mapKey = JSON.stringify(groupKeyVal);
          if (!buckets.has(mapKey)) {
            buckets.set(mapKey, { _id: groupKeyVal, items: [] });
          }
          buckets.get(mapKey)!.items.push(doc);
        }

        const grouped: Record<string, unknown>[] = [];
        Array.from(buckets.values()).forEach(({ _id, items }) => {
          const out: Record<string, unknown> = { _id };
          for (const [outField, accSpec] of Object.entries(groupSpec)) {
            if (outField === '_id') continue;
            const acc = accSpec as Record<string, unknown>;
            if ('$sum' in acc) {
              if (typeof acc.$sum === 'number') {
                out[outField] = items.length * acc.$sum;
              } else if (typeof acc.$sum === 'string' && acc.$sum.startsWith('$')) {
                const f = acc.$sum.slice(1);
                out[outField] = items.reduce(
                  (s: number, d: Record<string, unknown>) => s + (Number(d[f]) || 0),
                  0
                );
              }
            } else if ('$avg' in acc && typeof acc.$avg === 'string' && acc.$avg.startsWith('$')) {
              const f = acc.$avg.slice(1);
              const total = items.reduce(
                (s: number, d: Record<string, unknown>) => s + (Number(d[f]) || 0),
                0
              );
              out[outField] = items.length > 0 ? Math.round((total / items.length) * 10) / 10 : 0;
            } else if ('$max' in acc && typeof acc.$max === 'string' && acc.$max.startsWith('$')) {
              const f = acc.$max.slice(1);
              out[outField] = Math.max(
                ...items.map((d: Record<string, unknown>) => Number(d[f]) || 0)
              );
            } else if ('$min' in acc && typeof acc.$min === 'string' && acc.$min.startsWith('$')) {
              const f = acc.$min.slice(1);
              out[outField] = Math.min(
                ...items.map((d: Record<string, unknown>) => Number(d[f]) || 0)
              );
            }
          }
          grouped.push(out);
        });
        docs = grouped;
      } else if ('$sort' in stage) {
        const sortSpec = stage.$sort as Record<string, 1 | -1>;
        const entries = Object.entries(sortSpec);
        docs.sort((a, b) => {
          for (const [field, dir] of entries) {
            const av = a[field];
            const bv = b[field];
            if (av === bv) continue;
            if (typeof av === 'number' && typeof bv === 'number') {
              return (av - bv) * dir;
            }
            return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
          }
          return 0;
        });
      } else if ('$limit' in stage) {
        docs = docs.slice(0, Number(stage.$limit));
      } else if ('$project' in stage) {
        const proj = stage.$project as Record<string, unknown>;
        docs = docs.map((doc) => {
          const out: Record<string, unknown> = {};
          for (const [k, v] of Object.entries(proj)) {
            if (v === 1) out[k] = doc[k];
            else if (typeof v === 'string' && v.startsWith('$')) out[k] = doc[v.slice(1)];
          }
          return out;
        });
      }
    }

    return docs as T[];
  }
}
