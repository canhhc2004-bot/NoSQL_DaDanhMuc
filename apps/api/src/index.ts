import { Hono } from 'hono';
import { cors } from 'hono/cors';
import {
  Bindings,
  CategoryDocument,
  CategoryTreeNode,
  ChatHistoryDocument,
  ChatStoredMessage,
  OrderDocument,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  ProductDocument,
  ReviewDocument,
  ShippingMethod,
  UserDocument,
  VoucherDocument,
} from './types';
import initialVouchersData from '../database/mock-data/vouchers.json';
import {
  DatabaseUnavailableError,
  MongoDataClient,
  resetMemoryStore,
} from './db/mongoDataApi';
import {
  DEFAULT_EMBEDDING_MODEL,
  DEFAULT_LLM_MODEL,
  ensureVectorIndexReady,
  indexKnowledgeBaseToVectorDB,
} from './utils/rag';
import { ChatRequestPayload, handleTechChat } from './utils/chatbot';
import { FAQ_200_ITEMS } from './utils/faqKnowledge';

const app = new Hono<{ Bindings: Bindings; Variables: { db: MongoDataClient } }>();

app.use(
  '/*',
  cors({
    origin: '*',
    exposeHeaders: ['X-DB-Mode'],
  })
);

// Dùng duy nhất 1 kết nối MongoDB cho mỗi HTTP Request, gắn header chế độ DB và tự đóng sạch sau khi trả kết quả
app.use('/api/*', async (c, next) => {
  const db = new MongoDataClient(c.env);
  c.set('db', db);
  try {
    await next();
    const status = db.getAtlasStatus();
    c.header('X-DB-Mode', status.mode);
  } finally {
    await db.close();
  }
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Xây dựng cây danh mục Cha - Con và đếm số sản phẩm trong từng danh mục
 * (Bao gồm cả sản phẩm thuộc danh mục con).
 */
function buildCategoryTree(
  categories: CategoryDocument[],
  products: ProductDocument[]
): { flat: (CategoryDocument & { product_count: number; parent_name: string | null })[]; tree: CategoryTreeNode[] } {
  const catMap = new Map<string, CategoryDocument>();
  categories.forEach((c) => catMap.set(c._id, c));

  // Tìm tất cả ID con cháu của 1 danh mục
  const getDescendantIds = (catId: string): string[] => {
    const children = categories.filter((c) => c.parent_id === catId || c.ancestors?.includes(catId));
    return [catId, ...children.map((c) => c._id)];
  };

  const countMap = new Map<string, number>();
  categories.forEach((c) => {
    const targetIds = new Set(getDescendantIds(c._id));
    const count = products.filter((p) => p.category_ids?.some((cid) => targetIds.has(cid))).length;
    countMap.set(c._id, count);
  });

  const flat = categories.map((c) => ({
    ...c,
    product_count: countMap.get(c._id) || 0,
    parent_name: c.parent_id ? catMap.get(c.parent_id)?.name || null : null,
  }));

  const nodeMap = new Map<string, CategoryTreeNode>();
  categories.forEach((c) => {
    nodeMap.set(c._id, {
      ...c,
      product_count: countMap.get(c._id) || 0,
      children: [],
    });
  });

  const tree: CategoryTreeNode[] = [];
  categories.forEach((c) => {
    const node = nodeMap.get(c._id)!;
    if (c.parent_id && nodeMap.has(c.parent_id)) {
      nodeMap.get(c.parent_id)!.children.push(node);
    } else {
      tree.push(node);
    }
  });

  return { flat, tree };
}

// Health check & thông tin kết nối / cơ chế dự phòng Cloudflare D1
app.get('/api/health', async (c) => {
  const db = c.get('db');
  const atlasStatus = db.getAtlasStatus();
  const d1Stats = await db.getD1BackupStats();
  return c.json({
    status:
      atlasStatus.mode === 'd1-failover'
        ? 'failover_d1_active'
        : atlasStatus.mode === 'fallback-readonly'
        ? 'degraded_fallback'
        : 'ok',
    engine: 'Hono.js on Cloudflare Workers (Edge)',
    database_mode:
      atlasStatus.mode === 'atlas'
        ? 'MongoDB Atlas (Chính) + Cloudflare D1 (Dự phòng đồng bộ)'
        : atlasStatus.mode === 'd1-failover'
        ? 'Cloudflare D1 Failover (Full Đọc & Ghi + Hàng đợi chờ đồng bộ Atlas)'
        : atlasStatus.mode === 'fallback-readonly'
        ? 'Edge Fallback Store (Read-Only - Atlas tạm gián đoạn)'
        : 'MongoDB Edge Mock Store (Local Ready)',
    fallback_policy:
      'Tự động chuyển sang Cloudflare D1 (Full Đọc & Ghi vào doc_snapshots + hàng đợi pending_ops) khi MongoDB Atlas gián đoạn; tự đồng bộ ngược lên Atlas ngay khi hồi phục',
    atlas_status: atlasStatus,
    d1_backup: d1Stats,
    timestamp: new Date().toISOString(),
  });
});

// Đồng bộ bản sao nóng 6 collections từ MongoDB Atlas -> Cloudflare D1 & xả hàng đợi pending_ops (nếu có)
app.post('/api/failover/sync', async (c) => {
  const db = c.get('db');
  const result = await db.syncAllCollectionsToD1();
  const d1Stats = await db.getD1BackupStats();
  return c.json({
    message: 'Đã đồng bộ toàn bộ bản sao từ MongoDB Atlas sang CSDL dự phòng Cloudflare D1!',
    ...result,
    d1_backup: d1Stats,
    timestamp: new Date().toISOString(),
  });
});

// Khôi phục dữ liệu mẫu
app.post('/api/seed', async (c) => {
  const db = c.get('db');
  if (db.isAtlasConnected()) {
    await db.seedAtlasAll();
    return c.json({ message: 'Đã nạp lại toàn bộ 5 Collections dữ liệu mẫu lên MongoDB Atlas!' });
  }
  resetMemoryStore();
  return c.json({ message: 'Đã khôi phục bộ dữ liệu mẫu (Mock Data) thành công!' });
});

// ==========================================
// 1. ĐĂNG NHẬP QUẢN TRỊ & NGƯỜI DÙNG (AUTH)
// ==========================================
app.post('/api/auth/login', async (c) => {
  const db = c.get('db');
  const { email, password } = await c.req.json<{ email: string; password: string }>();

  const users = await db.findAll<UserDocument>('users');
  const user = users.find(
    (u) => u.email.toLowerCase() === email?.trim().toLowerCase() && u.password_hash === password
  );

  if (!user) {
    return c.json({ error: 'Email hoặc mật khẩu không chính xác!' }, 401);
  }

  if (user.status === 'locked') {
    return c.json({ error: 'Tài khoản này đã bị khóa bởi Quản trị viên!' }, 403);
  }

  const { password_hash, ...safeUser } = user;
  return c.json({
    message: 'Đăng nhập thành công',
    token: `edge_jwt_${user._id}_${Date.now()}`,
    user: safeUser,
  });
});

app.post('/api/auth/register', async (c) => {
  const db = c.get('db');
  const { full_name, email, password } = await c.req.json<{
    full_name: string;
    email: string;
    password: string;
  }>();

  if (!full_name?.trim() || !email?.trim() || !password?.trim()) {
    return c.json({ error: 'Vui lòng nhập đầy đủ Họ tên, Email và Mật khẩu!' }, 400);
  }
  if (password.trim().length < 6) {
    return c.json({ error: 'Mật khẩu phải có ít nhất 6 ký tự!' }, 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const users = await db.findAll<UserDocument>('users');
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return c.json({ error: 'Email này đã được đăng ký tài khoản rồi!' }, 409);
  }

  const newUser: UserDocument = {
    _id: `usr_${Date.now()}`,
    full_name: full_name.trim(),
    email: normalizedEmail,
    password_hash: password.trim(),
    role: 'customer',
    status: 'active',
    avatar:
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
  };

  await db.insertOne('users', newUser);
  const { password_hash, ...safeUser } = newUser;
  return c.json(
    {
      message: 'Đăng ký tài khoản thành công!',
      token: `edge_jwt_${newUser._id}_${Date.now()}`,
      user: safeUser,
    },
    201
  );
});

// ==========================================
// 2. QUẢN LÝ DANH MỤC CHA / CON (CATEGORIES)
// ==========================================
app.get('/api/categories', async (c) => {
  const db = c.get('db');
  const [categories, products] = await Promise.all([
    db.findAll<CategoryDocument>('categories'),
    db.findAll<ProductDocument>('products'),
  ]);

  const { flat, tree } = buildCategoryTree(categories, products);
  return c.json({ categories: flat, tree });
});

app.post('/api/categories', async (c) => {
  const db = c.get('db');
  const body = await c.req.json<Partial<CategoryDocument>>();

  if (!body.name?.trim()) {
    return c.json({ error: 'Tên danh mục không được để trống' }, 400);
  }

  const allCategories = await db.findAll<CategoryDocument>('categories');
  let ancestors: string[] = [];
  let level = 0;
  const parentId = body.parent_id || null;

  if (parentId) {
    const parentCat = allCategories.find((cat) => cat._id === parentId);
    if (parentCat) {
      ancestors = [...(parentCat.ancestors || []), parentCat._id];
      level = (parentCat.level || 0) + 1;
    }
  }

  const newCategory: CategoryDocument = {
    _id: body._id || `cat_${Date.now()}`,
    name: body.name.trim(),
    slug: body.slug?.trim() || slugify(body.name),
    description: body.description?.trim() || '',
    parent_id: parentId,
    ancestors,
    level,
    icon: body.icon || 'FolderTree',
    status: body.status || 'active',
    created_at: new Date().toISOString(),
  };

  await db.insertOne('categories', newCategory);
  return c.json({ message: 'Thêm danh mục thành công', category: newCategory }, 201);
});

app.put('/api/categories/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const body = await c.req.json<Partial<CategoryDocument>>();

  const allCategories = await db.findAll<CategoryDocument>('categories');
  const existing = allCategories.find((cat) => cat._id === id);
  if (!existing) {
    return c.json({ error: 'Không tìm thấy danh mục' }, 404);
  }

  const parentId = body.parent_id !== undefined ? body.parent_id : existing.parent_id;
  if (parentId === id) {
    return c.json({ error: 'Danh mục không thể nhận chính nó làm danh mục cha' }, 400);
  }

  // Ngăn vòng lặp cây: không cho chọn danh mục con/cháu của chính nó làm cha mới
  if (parentId) {
    const targetParent = allCategories.find((cat) => cat._id === parentId);
    if (targetParent?.ancestors?.includes(id)) {
      return c.json(
        { error: 'Không thể di chuyển danh mục cha vào bên trong danh mục con của chính nó' },
        400
      );
    }
  }

  let ancestors: string[] = [];
  let level = 0;
  if (parentId) {
    const parentCat = allCategories.find((cat) => cat._id === parentId);
    if (parentCat) {
      ancestors = [...(parentCat.ancestors || []), parentCat._id];
      level = (parentCat.level || 0) + 1;
    }
  }

  const updated = await db.updateById<CategoryDocument>('categories', id, {
    name: body.name?.trim() || existing.name,
    slug: body.slug?.trim() || (body.name ? slugify(body.name) : existing.slug),
    description: body.description !== undefined ? body.description : existing.description,
    parent_id: parentId,
    ancestors,
    level,
    icon: body.icon || existing.icon,
    status: body.status || existing.status,
  });

  // Nếu thay đổi nhánh cha, tự động cập nhật đệ quy mảng ancestors & level cho toàn bộ danh mục con/cháu
  if (parentId !== existing.parent_id) {
    const updatedMap = new Map<string, CategoryDocument>();
    allCategories.forEach((cat) => updatedMap.set(cat._id, { ...cat }));
    if (updated) updatedMap.set(id, { ...updated });

    const queue: string[] = [id];
    while (queue.length > 0) {
      const currId = queue.shift()!;
      const currNode = updatedMap.get(currId);
      if (!currNode) continue;
      for (const child of Array.from(updatedMap.values())) {
        if (child.parent_id === currId) {
          const nextAncestors = [...(currNode.ancestors || []), currNode._id];
          const nextLevel = (currNode.level || 0) + 1;
          await db.updateById<CategoryDocument>('categories', child._id, {
            ancestors: nextAncestors,
            level: nextLevel,
          });
          updatedMap.set(child._id, { ...child, ancestors: nextAncestors, level: nextLevel });
          queue.push(child._id);
        }
      }
    }
  }

  return c.json({ message: 'Cập nhật danh mục & cây phân cấp thành công', category: updated });
});

app.delete('/api/categories/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');

  const [categories, products] = await Promise.all([
    db.findAll<CategoryDocument>('categories'),
    db.findAll<ProductDocument>('products'),
  ]);

  // Chuyển các danh mục con trực tiếp lên thành danh mục gốc (parent_id = null)
  for (const child of categories.filter((cat) => cat.parent_id === id)) {
    await db.updateById<CategoryDocument>('categories', child._id, {
      parent_id: null,
      ancestors: [],
      level: 0,
    });
  }

  // Gỡ ID danh mục đã xóa khỏi mảng category_ids của các sản phẩm
  for (const prod of products.filter((p) => p.category_ids?.includes(id))) {
    await db.updateById<ProductDocument>('products', prod._id, {
      category_ids: prod.category_ids.filter((cid) => cid !== id),
    });
  }

  const deleted = await db.deleteById('categories', id);
  if (!deleted) {
    return c.json({ error: 'Không tìm thấy danh mục để xóa' }, 404);
  }

  return c.json({ message: 'Đã xóa danh mục và cập nhật liên kết sản phẩm' });
});

// ==========================================
// 3. QUẢN LÝ SẢN PHẨM ĐA DANH MỤC (PRODUCTS)
// ==========================================
app.get('/api/products', async (c) => {
  const db = c.get('db');
  const q = (c.req.query('q') || '').trim().toLowerCase();
  const categoryParam = (c.req.query('category') || '').trim();
  const categoriesParam = (c.req.query('categories') || '').trim();
  const matchMode = (c.req.query('mode') || 'any').toLowerCase(); // 'any' ($in) hoặc 'all' ($all)
  const featuredParam = c.req.query('featured');
  const sortParam = c.req.query('sort') || 'newest';

  const categories = await db.findAll<CategoryDocument>('categories');

  const catMap = new Map<string, CategoryDocument>();
  categories.forEach((cat) => {
    catMap.set(cat._id, cat);
    catMap.set(cat.slug, cat);
  });

  // Hàm lấy tập ID của một danh mục và toàn bộ danh mục con của nó (dựa vào mảng ancestors)
  const expandCategoryWithChildren = (catKey: string): string[] => {
    const found = catMap.get(catKey);
    if (!found) return [catKey];
    const children = categories.filter(
      (c) => c.parent_id === found._id || c.ancestors?.includes(found._id)
    );
    return [found._id, ...children.map((c) => c._id)];
  };

  // Xây dựng truy vấn MongoDB MQL thật ($all, $in, $and) để đẩy thẳng xuống MongoDB Atlas
  const mongoFilter: Record<string, unknown> = {};

  if (categoriesParam) {
    const selectedKeys = categoriesParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (selectedKeys.length > 0) {
      if (matchMode === 'all') {
        const branches = selectedKeys.map((key) => expandCategoryWithChildren(key));
        const allLeaf = branches.every((ids) => ids.length === 1);
        if (allLeaf) {
          // Chế độ giao trực tiếp chuẩn MongoDB: { category_ids: { $all: [...] } }
          mongoFilter.category_ids = { $all: branches.map((ids) => ids[0]) };
        } else {
          // Khi có danh mục Cha, giao các nhánh Cha–Con bằng $and + $in
          mongoFilter.$and = branches.map((branchIds) => ({
            category_ids: { $in: branchIds },
          }));
        }
      } else {
        // Chế độ hợp chuẩn MongoDB: { category_ids: { $in: [...] } }
        const unionIds = Array.from(
          new Set(selectedKeys.flatMap((key) => expandCategoryWithChildren(key)))
        );
        mongoFilter.category_ids = { $in: unionIds };
      }
    }
  } else if (categoryParam && categoryParam !== 'all') {
    const validIds = Array.from(new Set(expandCategoryWithChildren(categoryParam)));
    mongoFilter.category_ids = { $in: validIds };
  }

  if (featuredParam === 'true') {
    mongoFilter.is_featured = true;
  }

  const mongoSort: Record<string, 1 | -1> =
    sortParam === 'price_asc'
      ? { price: 1 }
      : sortParam === 'price_desc'
      ? { price: -1 }
      : { created_at: -1 };

  // Thực thi trực tiếp truy vấn MQL trên MongoDB Atlas (tự failover D1 khi Atlas gián đoạn)
  const queryResult = await db.findMany<ProductDocument>('products', mongoFilter, mongoSort);
  let filtered = queryResult.items;

  // Tìm kiếm từ khóa mở rộng (gồm cả các thuộc tính động Schema-less trong attributes)
  if (q) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        Object.values(p.attributes || {}).some((val) => String(val).toLowerCase().includes(q))
    );
  }

  // Đính kèm chi tiết danh sách object danh mục & điểm đánh giá trung bình vào từng sản phẩm
  const allReviews = await db.findAll<ReviewDocument>('reviews');
  const enriched = filtered.map((p) => {
    const pReviews = allReviews.filter((r) => r.product_id === p._id);
    const avgRating =
      pReviews.length > 0
        ? Number((pReviews.reduce((s, r) => s + r.rating, 0) / pReviews.length).toFixed(1))
        : undefined;
    return {
      ...p,
      avg_rating: avgRating,
      review_count: pReviews.length,
      categories: (p.category_ids || [])
        .map((cid) => catMap.get(cid))
        .filter((cat): cat is CategoryDocument => Boolean(cat)),
    };
  });

  return c.json({
    total: enriched.length,
    mode: matchMode,
    nosql_query: {
      collection: 'products',
      operation: 'db.products.find(filter).sort(sort)',
      filter: mongoFilter,
      sort: mongoSort,
      executed_on: queryResult.executedOn,
    },
    products: enriched,
  });
});

app.get('/api/products/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');

  const [categories, products, allReviews] = await Promise.all([
    db.findAll<CategoryDocument>('categories'),
    db.findAll<ProductDocument>('products'),
    db.findAll<ReviewDocument>('reviews'),
  ]);

  const product = products.find((p) => p._id === id || p.slug === id);
  if (!product) {
    return c.json({ error: 'Không tìm thấy sản phẩm' }, 404);
  }

  const catMap = new Map<string, CategoryDocument>();
  categories.forEach((cat) => catMap.set(cat._id, cat));

  const productCategories = (product.category_ids || [])
    .map((cid) => catMap.get(cid))
    .filter((c): c is CategoryDocument => Boolean(c));

  const productReviews = allReviews
    .filter((r) => r.product_id === product._id && r.status !== 'hidden')
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const avgRating =
    productReviews.length > 0
      ? Number(
          (productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length).toFixed(1)
        )
      : undefined;

  // Tìm các sản phẩm liên quan có chung ít nhất 1 danh mục
  const relatedProducts = products
    .filter(
      (p) =>
        p._id !== product._id &&
        p.category_ids?.some((cid) => product.category_ids?.includes(cid))
    )
    .slice(0, 4)
    .map((p) => ({
      ...p,
      categories: (p.category_ids || [])
        .map((cid) => catMap.get(cid))
        .filter((c): c is CategoryDocument => Boolean(c)),
    }));

  return c.json({
    product: {
      ...product,
      avg_rating: avgRating,
      review_count: productReviews.length,
      categories: productCategories,
    },
    reviews: productReviews,
    related_products: relatedProducts,
  });
});

app.post('/api/products', async (c) => {
  const db = c.get('db');
  const body = await c.req.json<Partial<ProductDocument>>();

  if (!body.name?.trim()) {
    return c.json({ error: 'Tên sản phẩm là bắt buộc' }, 400);
  }

  if (!Array.isArray(body.category_ids) || body.category_ids.length === 0) {
    return c.json({ error: 'Vui lòng gán sản phẩm vào ít nhất 1 danh mục' }, 400);
  }

  const newProduct: ProductDocument = {
    _id: body._id || `prd_${Date.now()}`,
    name: body.name.trim(),
    slug: body.slug?.trim() || slugify(body.name),
    sku: body.sku?.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
    price: Number(body.price) || 0,
    original_price: Number(body.original_price) || Number(body.price) || 0,
    stock: Number(body.stock) ?? 10,
    category_ids: Array.from(new Set(body.category_ids)),
    is_featured: Boolean(body.is_featured),
    status: body.status || 'active',
    thumbnail:
      body.thumbnail?.trim() ||
      'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&auto=format&fit=crop&q=80',
    description: body.description?.trim() || '',
    attributes: body.attributes || {},
    created_at: new Date().toISOString(),
  };

  await db.insertOne('products', newProduct);
  return c.json({ message: 'Thêm sản phẩm đa danh mục thành công', product: newProduct }, 201);
});

app.post('/api/products/bulk-categories', async (c) => {
  const db = c.get('db');
  const body = await c.req.json<{
    product_ids?: string[];
    category_id?: string;
    action?: 'add' | 'remove';
  }>();

  const productIds = Array.isArray(body.product_ids) ? Array.from(new Set(body.product_ids)) : [];
  const categoryId = body.category_id?.trim();
  const action = body.action;

  if (productIds.length === 0) {
    return c.json({ error: 'Vui lòng chọn ít nhất 1 sản phẩm để thao tác hàng loạt!' }, 400);
  }
  if (!categoryId) {
    return c.json({ error: 'Vui lòng chọn danh mục cần gán hoặc gỡ!' }, 400);
  }
  if (action !== 'add' && action !== 'remove') {
    return c.json({ error: 'Hành động không hợp lệ (chỉ hỗ trợ add hoặc remove)' }, 400);
  }

  const targetCat = await db.findById<CategoryDocument>('categories', categoryId);
  if (!targetCat) {
    return c.json({ error: 'Không tìm thấy danh mục được chọn' }, 404);
  }

  let updatedCount = 0;
  let skippedLastCategoryCount = 0;

  for (const pid of productIds) {
    const existing = await db.findById<ProductDocument>('products', pid);
    if (!existing) continue;

    const currentIds = Array.isArray(existing.category_ids) ? existing.category_ids : [];
    if (action === 'add') {
      if (currentIds.includes(categoryId)) continue;
      const nextIds = Array.from(new Set([...currentIds, categoryId]));
      await db.updateById<ProductDocument>('products', pid, { category_ids: nextIds });
      updatedCount++;
    } else {
      if (!currentIds.includes(categoryId)) continue;
      const nextIds = currentIds.filter((cid) => cid !== categoryId);
      if (nextIds.length === 0) {
        skippedLastCategoryCount++;
        continue;
      }
      await db.updateById<ProductDocument>('products', pid, { category_ids: nextIds });
      updatedCount++;
    }
  }

  const actionLabel = action === 'add' ? 'gán thêm vào' : 'gỡ khỏi';
  const extraNote =
    skippedLastCategoryCount > 0
      ? ` (bỏ qua ${skippedLastCategoryCount} SP vì đây là danh mục duy nhất còn lại)`
      : '';

  return c.json({
    message: `Đã ${actionLabel} danh mục "${targetCat.name}" cho ${updatedCount} sản phẩm${extraNote}.`,
    updated_count: updatedCount,
    skipped_last_category_count: skippedLastCategoryCount,
  });
});

app.put('/api/products/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const body = await c.req.json<Partial<ProductDocument>>();

  const existing = await db.findById<ProductDocument>('products', id);
  if (!existing) {
    return c.json({ error: 'Không tìm thấy sản phẩm' }, 404);
  }

  const updated = await db.updateById<ProductDocument>('products', id, {
    name: body.name !== undefined ? body.name.trim() : existing.name,
    slug: body.name ? slugify(body.name) : existing.slug,
    sku: body.sku !== undefined ? body.sku.trim() : existing.sku,
    price: body.price !== undefined ? Number(body.price) : existing.price,
    original_price:
      body.original_price !== undefined ? Number(body.original_price) : existing.original_price,
    stock: body.stock !== undefined ? Number(body.stock) : existing.stock,
    category_ids:
      body.category_ids !== undefined ? Array.from(new Set(body.category_ids)) : existing.category_ids,
    is_featured: body.is_featured !== undefined ? Boolean(body.is_featured) : existing.is_featured,
    status: body.status || existing.status,
    thumbnail: body.thumbnail !== undefined ? body.thumbnail.trim() : existing.thumbnail,
    description: body.description !== undefined ? body.description.trim() : existing.description,
    attributes: body.attributes !== undefined ? body.attributes : existing.attributes,
  });

  return c.json({ message: 'Cập nhật sản phẩm thành công', product: updated });
});

app.delete('/api/products/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const deleted = await db.deleteById('products', id);
  if (!deleted) {
    return c.json({ error: 'Không tìm thấy sản phẩm' }, 404);
  }
  return c.json({ message: 'Đã xóa sản phẩm thành công' });
});



// ==========================================
// 4. QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG (USERS)
// ==========================================
app.get('/api/users', async (c) => {
  const db = c.get('db');
  const users = await db.findAll<UserDocument>('users');
  const safeUsers = users.map(({ password_hash, ...u }) => u);
  return c.json({ users: safeUsers });
});

app.post('/api/users', async (c) => {
  const db = c.get('db');
  const body = await c.req.json<Partial<UserDocument> & { password?: string }>();

  if (!body.email?.trim() || !body.full_name?.trim()) {
    return c.json({ error: 'Họ tên và Email là bắt buộc' }, 400);
  }

  const newUser: UserDocument = {
    _id: `usr_${Date.now()}`,
    full_name: body.full_name.trim(),
    email: body.email.trim().toLowerCase(),
    password_hash: body.password || '123456',
    role: body.role || 'customer',
    status: body.status || 'active',
    avatar:
      body.avatar ||
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
    created_at: new Date().toISOString(),
  };

  await db.insertOne('users', newUser);
  const { password_hash, ...safeUser } = newUser;
  return c.json({ message: 'Tạo tài khoản thành công', user: safeUser }, 201);
});

app.put('/api/users/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const body = await c.req.json<Partial<UserDocument>>();

  const updated = await db.updateById<UserDocument>('users', id, {
    full_name: body.full_name,
    role: body.role,
    status: body.status,
  });

  if (!updated) {
    return c.json({ error: 'Không tìm thấy người dùng' }, 404);
  }

  const { password_hash, ...safeUser } = updated;
  return c.json({ message: 'Cập nhật người dùng thành công', user: safeUser });
});

app.delete('/api/users/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const deleted = await db.deleteById('users', id);
  if (!deleted) {
    return c.json({ error: 'Không tìm thấy người dùng' }, 404);
  }
  return c.json({ message: 'Đã xóa tài khoản người dùng' });
});

app.delete('/api/users/:id/addresses', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const body = await c.req.json<{ phone?: string; address?: string }>();

  const phoneClean = (body.phone || '').trim();
  const addressClean = (body.address || '').trim();
  if (!addressClean) {
    return c.json({ error: 'Thiếu thông tin địa chỉ cần xóa' }, 400);
  }

  const allUsers = await db.findAll<UserDocument>('users');
  const targetUser = allUsers.find((u) => u._id === id);
  if (!targetUser) {
    return c.json({ error: 'Không tìm thấy người dùng' }, 404);
  }

  const targetAddrLower = addressClean.toLowerCase();
  const deleteKey = `${phoneClean}::${targetAddrLower}`;
  const prevList = Array.isArray(targetUser.saved_addresses) ? targetUser.saved_addresses : [];
  const nextSaved = prevList.filter(
    (a) =>
      !(
        a.address.trim().toLowerCase() === targetAddrLower &&
        (!phoneClean || a.phone.trim() === phoneClean)
      )
  );
  const prevDeleted = Array.isArray(targetUser.deleted_addresses)
    ? targetUser.deleted_addresses
    : [];
  const nextDeleted = Array.from(new Set([...prevDeleted, deleteKey]));

  const nextDefault = nextSaved[0];
  const updated = await db.updateById<UserDocument>('users', id, {
    saved_addresses: nextSaved,
    deleted_addresses: nextDeleted,
    default_phone: nextDefault ? nextDefault.phone : '',
    default_address: nextDefault ? nextDefault.address : '',
  });

  if (!updated) {
    return c.json({ error: 'Không thể cập nhật sổ địa chỉ' }, 500);
  }

  const { password_hash, ...safeUser } = updated;
  return c.json({
    message: 'Đã xóa địa chỉ khỏi sổ địa chỉ',
    saved_addresses: nextSaved,
    deleted_addresses: nextDeleted,
    user: safeUser,
  });
});

// ==========================================
// 5. QUẢN LÝ ĐƠN HÀNG, DUYỆT ĐƠN & VẬN CHUYỂN
// ==========================================
const ORDER_STATUS_META: Record<OrderStatus, { label: string; defaultNote: string }> = {
  pending: {
    label: 'Đã đặt hàng - Chờ duyệt đơn',
    defaultNote: 'Đơn hàng đã được ghi nhận, đang chờ Quản trị viên xác nhận.',
  },
  confirmed: {
    label: 'Đã duyệt đơn & Đóng gói',
    defaultNote: 'Quản trị viên đã duyệt đơn hàng và đang tiến hành đóng gói tại kho.',
  },
  shipping: {
    label: 'Đang vận chuyển',
    defaultNote: 'Đơn hàng đã bàn giao cho đơn vị vận chuyển và đang trên đường giao đến bạn.',
  },
  delivered: {
    label: 'Giao hàng thành công',
    defaultNote: 'Đơn hàng đã được giao thành công tới địa chỉ người nhận.',
  },
  cancelled: {
    label: 'Đơn hàng đã hủy',
    defaultNote: 'Đơn hàng đã bị hủy.',
  },
};

app.get('/api/orders', async (c) => {
  const db = c.get('db');
  const phoneFilter = (c.req.query('phone') || '').trim();
  const statusFilter = (c.req.query('status') || '').trim();
  const userIdFilter = (c.req.query('user_id') || '').trim();
  const emailFilter = (c.req.query('email') || '').trim().toLowerCase();

  const allOrders = await db.findAll<OrderDocument>('orders');
  allOrders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  let filtered = allOrders;
  if (userIdFilter || emailFilter) {
    filtered = filtered.filter(
      (o) =>
        (userIdFilter && o.user_id === userIdFilter) ||
        (emailFilter && o.customer_email?.toLowerCase() === emailFilter)
    );
  }
  if (phoneFilter) {
    filtered = filtered.filter(
      (o) =>
        o.customer_phone.includes(phoneFilter) ||
        o.order_code.toLowerCase().includes(phoneFilter.toLowerCase())
    );
  }
  if (statusFilter && statusFilter !== 'all') {
    filtered = filtered.filter((o) => o.status === statusFilter);
  }

  return c.json({
    counts: {
      total: allOrders.length,
      pending: allOrders.filter((o) => o.status === 'pending').length,
      confirmed: allOrders.filter((o) => o.status === 'confirmed').length,
      shipping: allOrders.filter((o) => o.status === 'shipping').length,
      delivered: allOrders.filter((o) => o.status === 'delivered').length,
      cancelled: allOrders.filter((o) => o.status === 'cancelled').length,
    },
    orders: filtered,
  });
});

const DEFAULT_VOUCHERS_SEED: VoucherDocument[] =
  initialVouchersData as unknown as VoucherDocument[];

function isVoucherExpired(v: VoucherDocument): boolean {
  if (!v.end_date) return false;
  const endTs = new Date(`${v.end_date}T23:59:59`).getTime();
  return !Number.isNaN(endTs) && Date.now() > endTs;
}

async function ensureVouchers(db: MongoDataClient): Promise<VoucherDocument[]> {
  const existing = await db.findAll<VoucherDocument>('vouchers');
  if (existing.length > 0) {
    return existing;
  }
  const seeded: VoucherDocument[] = [];
  for (const v of DEFAULT_VOUCHERS_SEED) {
    try {
      await db.insertOne('vouchers', { ...v });
      seeded.push({ ...v });
    } catch {
      seeded.push({ ...v });
    }
  }
  return seeded;
}

const VALID_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

function getDefaultShippingCarrier(method?: ShippingMethod): string {
  if (method === 'store_pickup') return 'Nhận tại Showroom ShopMini';
  if (method === 'standard') return 'Giao Hàng Nhanh (GHN)';
  return 'ShopMini Express 2H';
}

function generateTrackingCode(carrier: string): string {
  const c = carrier.toLowerCase();
  const prefix = c.includes('ghn')
    ? 'GHN'
    : c.includes('viettel')
    ? 'VTP'
    : c.includes('ghtk')
    ? 'GHTK'
    : c.includes('showroom')
    ? 'PICKUP'
    : 'DMM2H';
  return `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
}

app.post('/api/orders', async (c) => {
  const db = c.get('db');
  const body = await c.req.json<{
    user_id?: string;
    customer_email?: string;
    customer_name?: string;
    customer_phone: string;
    customer_address: string;
    items: OrderItem[];
    voucher_code?: string;
    payment_method?: PaymentMethod;
    shipping_method?: ShippingMethod;
    order_note?: string;
  }>();

  if (!body.customer_phone?.trim() || !body.customer_address?.trim()) {
    return c.json({ error: 'Vui lòng nhập đầy đủ Số điện thoại và Địa chỉ nhận hàng!' }, 400);
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return c.json({ error: 'Giỏ hàng đang trống!' }, 400);
  }

  // 1. Kiểm tra tồn kho thực tế trước khi chốt đơn & xác thực đơn giá từ CSDL
  const verifiedItems: OrderItem[] = [];
  const stockUpdates: { product: ProductDocument; qty: number }[] = [];
  for (const item of body.items) {
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const product = await db.findById<ProductDocument>('products', item.product_id);
    if (!product) {
      return c.json({ error: `Sản phẩm "${item.product_name || item.product_id}" không còn tồn tại!` }, 404);
    }
    if ((product.stock || 0) < qty) {
      return c.json(
        {
          error:
            (product.stock || 0) <= 0
              ? `Sản phẩm "${product.name}" hiện đã tạm hết hàng!`
              : `Sản phẩm "${product.name}" chỉ còn ${product.stock} chiếc trong kho (bạn đang đặt ${qty})!`,
        },
        400
      );
    }
    verifiedItems.push({
      product_id: product._id,
      product_name: product.name,
      sku: product.sku,
      price: Number(product.price) || Number(item.price) || 0,
      quantity: qty,
      thumbnail: product.thumbnail || item.thumbnail,
    });
    stockUpdates.push({ product, qty });
  }

  const now = new Date().toISOString();
  const totalQuantity = verifiedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = verifiedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // 2. Tính phí vận chuyển & xác thực mã giảm giá (Voucher) chuẩn trên máy chủ
  const shippingMethod: ShippingMethod =
    body.shipping_method === 'standard' || body.shipping_method === 'store_pickup'
      ? body.shipping_method
      : 'express_2h';

  const shippingFee =
    shippingMethod === 'store_pickup'
      ? 0
      : subtotal >= 500000
      ? 0
      : shippingMethod === 'standard'
      ? 20000
      : 30000;

  let appliedVoucherCode: string | undefined;
  let matchedVoucherDoc: VoucherDocument | undefined;
  let discountAmount = 0;
  const rawCode = body.voucher_code?.trim().toUpperCase();
  if (rawCode) {
    const allVouchers = await ensureVouchers(db);
    const rule = allVouchers.find((v) => v.code.trim().toUpperCase() === rawCode);
    if (
      rule &&
      rule.status === 'active' &&
      !isVoucherExpired(rule) &&
      (rule.usage_limit <= 0 || (rule.used_count || 0) < rule.usage_limit) &&
      subtotal >= (rule.min_order_value || 0)
    ) {
      appliedVoucherCode = rule.code.trim().toUpperCase();
      matchedVoucherDoc = rule;
      discountAmount =
        rule.discount_type === 'fixed'
          ? Number(rule.discount_value) || 0
          : Math.min(
              Math.round((subtotal * (Number(rule.discount_value) || 0)) / 100),
              Number(rule.max_discount) || 500000
            );
      discountAmount = Math.min(discountAmount, subtotal);
    }
  }

  const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);
  const paymentMethod: PaymentMethod =
    body.payment_method === 'bank_qr' || body.payment_method === 'ewallet'
      ? body.payment_method
      : 'cod';
  const shippingCarrier = getDefaultShippingCarrier(shippingMethod);
  const estimatedDelivery =
    shippingMethod === 'store_pickup'
      ? 'Sẵn sàng nhận tại Showroom sau 30 phút'
      : shippingMethod === 'express_2h'
      ? 'Dự kiến giao trong 2 giờ nội thành'
      : 'Dự kiến giao trong 1 – 3 ngày làm việc';

  const newOrder: OrderDocument = {
    _id: `ord_${Date.now()}`,
    order_code: `DH-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    user_id: body.user_id?.trim() || undefined,
    customer_email: body.customer_email?.trim().toLowerCase() || undefined,
    customer_name: body.customer_name?.trim() || 'Khách hàng',
    customer_phone: body.customer_phone.trim(),
    customer_address: body.customer_address.trim(),
    items: verifiedItems,
    total_quantity: totalQuantity,
    subtotal,
    shipping_fee: shippingFee,
    voucher_code: appliedVoucherCode,
    discount_amount: discountAmount,
    total_amount: totalAmount,
    payment_method: paymentMethod,
    shipping_method: shippingMethod,
    shipping_carrier: shippingCarrier,
    estimated_delivery: estimatedDelivery,
    order_note: body.order_note?.trim() || undefined,
    status: 'pending',
    timeline: [
      {
        status: 'pending',
        label: ORDER_STATUS_META.pending.label,
        note: `${ORDER_STATUS_META.pending.defaultNote} (${shippingCarrier})`,
        updated_at: now,
      },
    ],
    created_at: now,
  };

  await db.insertOne('orders', newOrder);

  // Tăng số lượt đã sử dụng của Voucher nếu đơn hàng có áp mã hợp lệ
  if (matchedVoucherDoc) {
    try {
      await db.updateById<VoucherDocument>('vouchers', matchedVoucherDoc._id, {
        used_count: (matchedVoucherDoc.used_count || 0) + 1,
      });
    } catch {
      // Không để lỗi phụ ảnh hưởng tới đơn hàng đã tạo thành công
    }
  }

  // 3. Trừ tồn kho sản phẩm tương ứng sau khi lưu đơn thành công
  for (const { product, qty } of stockUpdates) {
    await db.updateById<ProductDocument>('products', product._id, {
      stock: Math.max(0, (product.stock || 0) - qty),
    });
  }

  // 4. Tự động lưu địa chỉ & SĐT giao hàng gần nhất vào tài khoản khách hàng (MongoDB users)
  let savedAddresses = undefined;
  if (shippingMethod !== 'store_pickup' && (newOrder.user_id || newOrder.customer_email)) {
    try {
      const allUsers = await db.findAll<UserDocument>('users');
      const targetUser = allUsers.find(
        (u) =>
          (newOrder.user_id && u._id === newOrder.user_id) ||
          (newOrder.customer_email && u.email.toLowerCase() === newOrder.customer_email)
      );
      if (targetUser) {
        const entry = {
          recipient_name: newOrder.customer_name,
          phone: newOrder.customer_phone,
          address: newOrder.customer_address,
          updated_at: now,
        };
        const prevList = Array.isArray(targetUser.saved_addresses) ? targetUser.saved_addresses : [];
        const deduped = [
          entry,
          ...prevList.filter(
            (a) =>
              a.address.trim().toLowerCase() !== entry.address.trim().toLowerCase() ||
              a.phone.trim() !== entry.phone.trim()
          ),
        ].slice(0, 3);
        savedAddresses = deduped;
        const entryKey = `${entry.phone.trim()}::${entry.address.trim().toLowerCase()}`;
        const prevDeleted = Array.isArray(targetUser.deleted_addresses)
          ? targetUser.deleted_addresses
          : [];
        const nextDeleted = prevDeleted.filter((k) => k !== entryKey);
        await db.updateById<UserDocument>('users', targetUser._id, {
          default_phone: newOrder.customer_phone,
          default_address: newOrder.customer_address,
          saved_addresses: deduped,
          deleted_addresses: nextDeleted,
        });
      }
    } catch {
      // Không để lỗi phụ ảnh hưởng tới đơn hàng đã đặt thành công
    }
  }

  return c.json(
    {
      message: 'Đặt hàng thành công!',
      order: newOrder,
      saved_addresses: savedAddresses,
    },
    201
  );
});

app.put('/api/orders/:id/status', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const {
    status,
    note,
    cancel_reason,
    cancelled_by,
    shipping_carrier,
    tracking_code,
    estimated_delivery,
  } = await c.req.json<{
    status: OrderStatus;
    note?: string;
    cancel_reason?: string;
    cancelled_by?: 'customer' | 'admin';
    shipping_carrier?: string;
    tracking_code?: string;
    estimated_delivery?: string;
  }>();

  const existing = await db.findById<OrderDocument>('orders', id);
  if (!existing) {
    return c.json({ error: 'Không tìm thấy đơn hàng' }, 404);
  }

  const meta = ORDER_STATUS_META[status];
  if (!meta) {
    return c.json({ error: 'Trạng thái đơn hàng không hợp lệ' }, 400);
  }

  // Khóa chuyển trạng thái hợp lệ theo vòng đời đơn hàng (tránh sửa đơn đã hoàn tất / đã hủy)
  const allowedNext = VALID_STATUS_TRANSITIONS[existing.status] || [];
  if (!allowedNext.includes(status)) {
    if (existing.status === 'delivered') {
      return c.json({ error: 'Đơn hàng đã giao thành công, không thể thay đổi trạng thái!' }, 400);
    }
    if (existing.status === 'cancelled') {
      return c.json({ error: 'Đơn hàng đã bị hủy, không thể chuyển sang trạng thái khác!' }, 400);
    }
    return c.json(
      { error: `Không thể chuyển trạng thái trực tiếp từ "${existing.status}" sang "${status}"!` },
      400
    );
  }

  if (status === 'cancelled' && cancelled_by === 'customer') {
    if (existing.status !== 'pending' && existing.status !== 'confirmed') {
      return c.json(
        { error: 'Đơn hàng đang vận chuyển hoặc đã giao nên không thể hủy!' },
        400
      );
    }
    if (!cancel_reason?.trim()) {
      return c.json({ error: 'Vui lòng chọn lý do hủy đơn hàng!' }, 400);
    }
  }

  const now = new Date().toISOString();
  const cleanReason = cancel_reason?.trim();

  // Tự động cấp thông tin đơn vị vận chuyển & mã vận đơn khi bàn giao vận chuyển
  const finalCarrier =
    status === 'shipping'
      ? shipping_carrier?.trim() ||
        existing.shipping_carrier ||
        getDefaultShippingCarrier(existing.shipping_method)
      : existing.shipping_carrier;
  const finalTracking =
    status === 'shipping'
      ? tracking_code?.trim() || existing.tracking_code || generateTrackingCode(finalCarrier || '')
      : existing.tracking_code;
  const finalEta =
    status === 'shipping'
      ? estimated_delivery?.trim() ||
        existing.estimated_delivery ||
        'Dự kiến giao trong 1 – 2 ngày làm việc'
      : existing.estimated_delivery;

  const eventNote =
    note?.trim() ||
    (status === 'cancelled' && cleanReason
      ? `${cancelled_by === 'customer' ? 'Khách hàng' : 'Quản trị viên'} hủy đơn — Lý do: ${cleanReason}`
      : status === 'shipping'
      ? `Đã bàn giao cho ${finalCarrier} • Mã vận đơn: ${finalTracking} (${finalEta})`
      : meta.defaultNote);

  const newEvent = {
    status,
    label: meta.label,
    note: eventNote,
    updated_at: now,
  };

  // Hoàn lại tồn kho sản phẩm nếu đơn hàng vừa chuyển sang trạng thái hủy
  if (status === 'cancelled' && existing.status !== 'cancelled') {
    const allProducts = await db.findAll<ProductDocument>('products');
    for (const item of existing.items || []) {
      const prod = allProducts.find((p) => p._id === item.product_id);
      if (prod) {
        await db.updateById<ProductDocument>('products', prod._id, {
          stock: (prod.stock || 0) + item.quantity,
        });
      }
    }
  }

  const updatedTimeline = [...(existing.timeline || []), newEvent];
  const updated = await db.updateById<OrderDocument>('orders', id, {
    status,
    ...(status === 'shipping'
      ? {
          shipping_carrier: finalCarrier,
          tracking_code: finalTracking,
          estimated_delivery: finalEta,
        }
      : {}),
    ...(status === 'delivered' ? { delivered_at: now } : {}),
    ...(status === 'cancelled'
      ? {
          cancel_reason: cleanReason || 'Quản trị viên hủy đơn theo quy trình kiểm duyệt',
          cancelled_by: cancelled_by || 'admin',
        }
      : {}),
    timeline: updatedTimeline,
  });

  return c.json({
    message:
      status === 'cancelled' && cancelled_by === 'customer'
        ? `Đã hủy đơn hàng ${existing.order_code} thành công!`
        : status === 'shipping'
        ? `Đã bàn giao đơn ${existing.order_code} cho ${finalCarrier} (Mã vận đơn: ${finalTracking})`
        : `Đã cập nhật trạng thái đơn hàng ${existing.order_code}: ${meta.label}`,
    order: updated,
  });
});

// Khách hàng xác nhận đã nhận đơn hàng sau khi Shop bấm giao hàng thành công
app.put('/api/orders/:id/confirm-received', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');

  const existing = await db.findById<OrderDocument>('orders', id);
  if (!existing) {
    return c.json({ error: 'Không tìm thấy đơn hàng' }, 404);
  }

  if (existing.status !== 'delivered') {
    return c.json(
      { error: 'Đơn hàng chưa ở trạng thái Đã giao thành công nên chưa thể xác nhận nhận hàng!' },
      400
    );
  }

  if (existing.customer_confirmed_received) {
    return c.json({
      message: `Đơn hàng ${existing.order_code} đã được xác nhận nhận hàng trước đó!`,
      order: existing,
    });
  }

  const now = new Date().toISOString();
  const updatedTimeline = [
    ...(existing.timeline || []),
    {
      status: 'delivered' as OrderStatus,
      label: 'Khách hàng xác nhận đã nhận hàng',
      note: 'Khách hàng đã kiểm tra và xác nhận nhận đủ sản phẩm nguyên vẹn.',
      updated_at: now,
    },
  ];

  const updated = await db.updateById<OrderDocument>('orders', id, {
    customer_confirmed_received: true,
    customer_received_at: now,
    timeline: updatedTimeline,
  });

  return c.json({
    message: `Cảm ơn bạn đã xác nhận nhận đơn hàng ${existing.order_code}! Bạn có thể đánh giá sản phẩm ngay bên dưới.`,
    order: updated,
  });
});

// Khách hàng gửi yêu cầu hoàn hàng / đổi trả theo chính sách 6 điều kiện (trong vòng 7 ngày kể từ khi nhận hàng)
const RETURN_POLICY_DAYS = 7;

app.post('/api/orders/:id/return-request', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const body = await c.req.json<{
    reason?: string;
    description?: string;
    refund_method?: 'exchange_new' | 'bank_refund';
    selected_item_ids?: string[];
    has_full_accessories?: boolean;
    has_original_box?: boolean;
    evidence_image?: string;
    evidence_video_url?: string;
  }>();

  const existing = await db.findById<OrderDocument>('orders', id);
  if (!existing) {
    return c.json({ error: 'Không tìm thấy đơn hàng tại hệ thống ShopMini!' }, 404);
  }

  // Điều kiện 6: Đơn hàng phải đã giao thành công
  if (existing.status !== 'delivered') {
    return c.json(
      { error: 'Chỉ hỗ trợ yêu cầu hoàn hàng đối với đơn hàng đã giao thành công!' },
      400
    );
  }

  if (
    existing.return_request &&
    existing.return_request.status !== 'rejected'
  ) {
    return c.json(
      { error: 'Đơn hàng này đã có yêu cầu hoàn hàng đang được xử lý hoặc đã hoàn tất!' },
      400
    );
  }

  // Điều kiện 1: Trong vòng 7 ngày kể từ khi nhận hàng
  const deliveredEvent = [...(existing.timeline || [])]
    .reverse()
    .find((ev) => ev.status === 'delivered');
  const refDateStr =
    existing.customer_received_at ||
    existing.delivered_at ||
    deliveredEvent?.updated_at ||
    existing.created_at;
  const elapsedMs = Date.now() - new Date(refDateStr).getTime();
  if (elapsedMs > RETURN_POLICY_DAYS * 24 * 60 * 60 * 1000) {
    return c.json(
      {
        error: `Đơn hàng đã quá thời hạn hoàn hàng quy định (${RETURN_POLICY_DAYS} ngày kể từ khi nhận hàng)!`,
      },
      400
    );
  }

  // Điều kiện 2: Xác định tình trạng sản phẩm / lý do hoàn hàng
  const cleanReason = body.reason?.trim();
  if (!cleanReason) {
    return c.json({ error: 'Vui lòng chọn tình trạng sản phẩm / lý do yêu cầu hoàn hàng!' }, 400);
  }

  // Điều kiện 3: Cam kết hoàn trả đầy đủ phụ kiện, quà tặng đi kèm nếu có
  if (body.has_full_accessories === false) {
    return c.json(
      { error: 'Vui lòng hoàn trả đầy đủ phụ kiện, quà tặng đi kèm (nếu có) theo điều kiện hoàn hàng!' },
      400
    );
  }

  // Điều kiện 6: Xác định sản phẩm cụ thể cần hoàn trong đơn hàng
  const requestedIds = Array.isArray(body.selected_item_ids) ? body.selected_item_ids : [];
  const matchedItems =
    requestedIds.length > 0
      ? (existing.items || []).filter((it) => requestedIds.includes(it.product_id))
      : existing.items || [];
  if (matchedItems.length === 0) {
    return c.json({ error: 'Vui lòng chọn ít nhất 1 sản phẩm cần hoàn trong đơn hàng!' }, 400);
  }

  const refundMethod =
    body.refund_method === 'bank_refund' ? 'bank_refund' : 'exchange_new';
  const cleanDesc = body.description?.trim() || undefined;
  const cleanEvidence =
    body.evidence_image && body.evidence_image.length <= 600000
      ? body.evidence_image
      : undefined;
  const cleanVideoUrl = body.evidence_video_url?.trim() || undefined;

  const now = new Date().toISOString();
  const returnRequest = {
    status: 'requested' as const,
    reason: cleanReason,
    description: cleanDesc,
    refund_method: refundMethod,
    selected_items: matchedItems.map((it) => ({
      product_id: it.product_id,
      product_name: it.product_name,
      quantity: it.quantity,
    })),
    has_full_accessories: body.has_full_accessories !== false,
    has_original_box: Boolean(body.has_original_box),
    evidence_image: cleanEvidence,
    evidence_video_url: cleanVideoUrl,
    requested_at: now,
  };

  const methodText =
    refundMethod === 'bank_refund'
      ? 'Trả hàng & Hoàn tiền 100%'
      : 'Đổi mới 1 đổi 1 miễn phí';
  const itemNames = matchedItems.map((i) => i.product_name).join(', ');
  const updatedTimeline = [
    ...(existing.timeline || []),
    {
      status: 'delivered' as OrderStatus,
      label: 'Khách yêu cầu hoàn hàng / đổi trả',
      note: `SP cần hoàn: ${itemNames} • Lý do: ${cleanReason} • Hình thức: ${methodText}${cleanDesc ? ` (${cleanDesc})` : ''}`,
      updated_at: now,
    },
  ];

  const updated = await db.updateById<OrderDocument>('orders', id, {
    return_request: returnRequest,
    timeline: updatedTimeline,
  });

  return c.json(
    {
      message: `Đã gửi yêu cầu hoàn hàng cho đơn ${existing.order_code}! ShopMini sẽ kiểm tra theo chính sách 6 điều kiện và phản hồi trong vòng 2 giờ.`,
      order: updated,
    },
    201
  );
});

// Quản trị viên duyệt / từ chối / xác nhận hoàn tất yêu cầu hoàn hàng
app.put('/api/orders/:id/return-request', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const body = await c.req.json<{
    status: 'approved' | 'rejected' | 'refunded';
    admin_note?: string;
  }>();

  const existing = await db.findById<OrderDocument>('orders', id);
  if (!existing) {
    return c.json({ error: 'Không tìm thấy đơn hàng' }, 404);
  }
  if (!existing.return_request) {
    return c.json({ error: 'Đơn hàng này không có yêu cầu hoàn hàng!' }, 400);
  }

  const nextStatus = body.status;
  if (nextStatus !== 'approved' && nextStatus !== 'rejected' && nextStatus !== 'refunded') {
    return c.json({ error: 'Trạng thái xử lý hoàn hàng không hợp lệ!' }, 400);
  }

  const cleanNote = body.admin_note?.trim();
  if (nextStatus === 'rejected' && !cleanNote) {
    return c.json({ error: 'Vui lòng nhập lý do từ chối yêu cầu hoàn hàng!' }, 400);
  }

  const now = new Date().toISOString();
  const nextReturnReq = {
    ...existing.return_request,
    status: nextStatus,
    resolved_at: now,
    admin_note: cleanNote || existing.return_request.admin_note,
  };

  const labelMap = {
    approved: 'Shop đã duyệt yêu cầu hoàn hàng',
    rejected: 'Shop từ chối yêu cầu hoàn hàng',
    refunded:
      existing.return_request.refund_method === 'bank_refund'
        ? 'Đã hoàn tiền 100% cho khách hàng'
        : 'Đã hoàn tất đổi mới sản phẩm 1–1',
  };
  const noteMap = {
    approved:
      cleanNote ||
      'ShopMini đã duyệt yêu cầu đổi trả. Nhân viên giao nhận sẽ liên hệ thu hồi hàng lỗi miễn phí tận nơi.',
    rejected: `Lý do từ chối: ${cleanNote}`,
    refunded:
      cleanNote ||
      (existing.return_request.refund_method === 'bank_refund'
        ? 'Đã thu hồi sản phẩm lỗi và hoàn đủ 100% giá trị đơn hàng cho khách.'
        : 'Đã thu hồi sản phẩm lỗi và bàn giao sản phẩm mới nguyên seal cho khách.'),
  };

  const updatedTimeline = [
    ...(existing.timeline || []),
    {
      status: 'delivered' as OrderStatus,
      label: labelMap[nextStatus],
      note: noteMap[nextStatus],
      updated_at: now,
    },
  ];

  const updated = await db.updateById<OrderDocument>('orders', id, {
    return_request: nextReturnReq,
    timeline: updatedTimeline,
  });

  return c.json({
    message: `${labelMap[nextStatus]} (${existing.order_code})!`,
    order: updated,
  });
});

app.delete('/api/orders/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const deleted = await db.deleteById('orders', id);
  if (!deleted) {
    return c.json({ error: 'Không tìm thấy đơn hàng' }, 404);
  }
  return c.json({ message: 'Đã xóa đơn hàng' });
});

// ==========================================
// 5B. ĐÁNH GIÁ SẢN PHẨM SAU KHI GIAO HÀNG (TRONG VÒNG 30 NGÀY)
// ==========================================
const REVIEW_WINDOW_DAYS = 30;
const REVIEW_WINDOW_MS = REVIEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;

app.get('/api/reviews', async (c) => {
  const db = c.get('db');
  const productId = (c.req.query('product_id') || '').trim();
  const orderId = (c.req.query('order_id') || '').trim();
  const includeHidden = c.req.query('include_hidden') === 'true';

  let reviews = await db.findAll<ReviewDocument>('reviews');
  reviews.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  if (!includeHidden) {
    reviews = reviews.filter((r) => r.status !== 'hidden');
  }
  if (productId) {
    reviews = reviews.filter((r) => r.product_id === productId);
  }
  if (orderId) {
    reviews = reviews.filter((r) => r.order_id === orderId);
  }

  return c.json({ total: reviews.length, reviews });
});

app.post('/api/reviews', async (c) => {
  const db = c.get('db');
  const body = await c.req.json<{
    order_id: string;
    product_id: string;
    rating: number;
    comment: string;
  }>();

  if (!body.order_id || !body.product_id) {
    return c.json({ error: 'Thiếu thông tin đơn hàng hoặc sản phẩm cần đánh giá.' }, 400);
  }

  const ratingNum = Number(body.rating);
  if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    return c.json({ error: 'Số sao đánh giá phải từ 1 đến 5 sao.' }, 400);
  }

  if (!body.comment?.trim()) {
    return c.json({ error: 'Vui lòng nhập nội dung nhận xét sản phẩm.' }, 400);
  }

  const order = await db.findById<OrderDocument>('orders', body.order_id);
  if (!order) {
    return c.json({ error: 'Không tìm thấy đơn hàng.' }, 404);
  }

  if (order.status !== 'delivered') {
    return c.json(
      { error: 'Chỉ được đánh giá sản phẩm sau khi đơn hàng đã giao thành công!' },
      400
    );
  }

  const hasProduct = order.items?.some((item) => item.product_id === body.product_id);
  if (!hasProduct) {
    return c.json({ error: 'Sản phẩm này không nằm trong đơn hàng đã chọn.' }, 400);
  }

  // Kiểm tra thời hạn 1 tháng (30 ngày) kể từ lúc giao hàng thành công (luồng TikTok Shop)
  const deliveredEvent = [...(order.timeline || [])]
    .reverse()
    .find((ev) => ev.status === 'delivered');
  const deliveredTimeStr =
    order.delivered_at || deliveredEvent?.updated_at || order.created_at;
  const deliveredMs = new Date(deliveredTimeStr).getTime();

  if (Date.now() - deliveredMs > REVIEW_WINDOW_MS) {
    return c.json(
      { error: 'Đã quá thời hạn 30 ngày (1 tháng) kể từ khi giao hàng thành công nên không thể đánh giá.' },
      400
    );
  }

  const existingReviews = await db.findAll<ReviewDocument>('reviews');
  const alreadyReviewed = existingReviews.some(
    (r) => r.order_id === order._id && r.product_id === body.product_id
  );
  if (alreadyReviewed) {
    return c.json({ error: 'Bạn đã đánh giá sản phẩm này trong đơn hàng này rồi.' }, 400);
  }

  const newReview: ReviewDocument = {
    _id: `rev_${Date.now()}`,
    order_id: order._id,
    order_code: order.order_code,
    product_id: body.product_id,
    customer_name: order.customer_name || 'Khách mua hàng',
    customer_phone: order.customer_phone,
    rating: ratingNum,
    comment: body.comment.trim(),
    created_at: new Date().toISOString(),
  };

  await db.insertOne('reviews', newReview);
  return c.json({ message: 'Cảm ơn bạn đã gửi đánh giá sản phẩm!', review: newReview }, 201);
});

app.put('/api/reviews/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const body = await c.req.json<{
    status?: 'visible' | 'hidden';
    admin_reply?: string;
  }>();

  const existing = await db.findById<ReviewDocument>('reviews', id);
  if (!existing) {
    return c.json({ error: 'Không tìm thấy đánh giá.' }, 404);
  }

  const patch: Partial<ReviewDocument> = {};
  if (body.status === 'visible' || body.status === 'hidden') {
    patch.status = body.status;
  }
  if (typeof body.admin_reply === 'string') {
    const cleaned = body.admin_reply.trim();
    patch.admin_reply = cleaned;
    patch.admin_reply_at = cleaned ? new Date().toISOString() : '';
  }

  const updated = await db.updateById<ReviewDocument>('reviews', id, patch);
  return c.json({
    message: 'Cập nhật đánh giá thành công!',
    review: updated,
  });
});

app.delete('/api/reviews/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const deleted = await db.deleteById('reviews', id);
  if (!deleted) {
    return c.json({ error: 'Không tìm thấy đánh giá cần xóa.' }, 404);
  }
  return c.json({ message: 'Đã xóa đánh giá sản phẩm.' });
});

// ==========================================
// 5C. QUẢN LÝ MÃ GIẢM GIÁ (VOUCHERS)
// ==========================================
app.get('/api/vouchers', async (c) => {
  const db = c.get('db');
  const activeOnly = c.req.query('active_only') === 'true';

  let vouchers = await ensureVouchers(db);
  vouchers = [...vouchers].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  if (activeOnly) {
    vouchers = vouchers.filter(
      (v) =>
        v.status === 'active' &&
        !isVoucherExpired(v) &&
        (v.usage_limit <= 0 || (v.used_count || 0) < v.usage_limit)
    );
  }

  return c.json({ total: vouchers.length, vouchers });
});

app.post('/api/vouchers', async (c) => {
  const db = c.get('db');
  const body = await c.req.json<Partial<VoucherDocument>>();

  const code = (body.code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  if (!code || code.length < 3) {
    return c.json({ error: 'Mã voucher phải có ít nhất 3 ký tự (chữ in hoa hoặc số).' }, 400);
  }

  const allVouchers = await ensureVouchers(db);
  if (allVouchers.some((v) => v.code.trim().toUpperCase() === code)) {
    return c.json({ error: `Mã giảm giá "${code}" đã tồn tại!` }, 409);
  }

  const discountType: 'fixed' | 'percent' =
    body.discount_type === 'percent' ? 'percent' : 'fixed';
  const discountValue = Number(body.discount_value) || 0;
  if (discountValue <= 0) {
    return c.json({ error: 'Giá trị giảm phải lớn hơn 0.' }, 400);
  }
  if (discountType === 'percent' && discountValue > 90) {
    return c.json({ error: 'Mức giảm theo phần trăm tối đa 90%.' }, 400);
  }

  const minOrderValue = Math.max(0, Number(body.min_order_value) || 0);
  const maxDiscount =
    discountType === 'percent'
      ? Math.max(1000, Number(body.max_discount) || 500000)
      : discountValue;
  const usageLimit = Math.max(0, Math.floor(Number(body.usage_limit) || 100));

  const title =
    body.title?.trim() ||
    (discountType === 'percent'
      ? `Giảm ${discountValue}% (tối đa ${maxDiscount.toLocaleString('vi-VN')}đ)`
      : `Giảm ${discountValue.toLocaleString('vi-VN')}đ đơn từ ${minOrderValue.toLocaleString('vi-VN')}đ`);

  const newVoucher: VoucherDocument = {
    _id: `vch_${Date.now()}`,
    code,
    title,
    description: body.description?.trim() || '',
    discount_type: discountType,
    discount_value: discountValue,
    max_discount: maxDiscount,
    min_order_value: minOrderValue,
    usage_limit: usageLimit,
    used_count: 0,
    start_date: body.start_date?.trim() || new Date().toISOString().slice(0, 10),
    end_date: body.end_date?.trim() || '2026-12-31',
    status: body.status === 'inactive' ? 'inactive' : 'active',
    created_at: new Date().toISOString(),
  };

  await db.insertOne('vouchers', newVoucher);
  return c.json({ message: `Đã tạo mã giảm giá ${code}!`, voucher: newVoucher }, 201);
});

app.put('/api/vouchers/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const body = await c.req.json<Partial<VoucherDocument>>();

  const existing = await db.findById<VoucherDocument>('vouchers', id);
  if (!existing) {
    return c.json({ error: 'Không tìm thấy mã giảm giá.' }, 404);
  }

  const patch: Partial<VoucherDocument> = {};
  if (typeof body.code === 'string' && body.code.trim()) {
    const cleanCode = body.code
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    if (cleanCode.length < 3) {
      return c.json({ error: 'Mã voucher phải có ít nhất 3 ký tự.' }, 400);
    }
    const allVouchers = await ensureVouchers(db);
    if (allVouchers.some((v) => v._id !== id && v.code.trim().toUpperCase() === cleanCode)) {
      return c.json({ error: `Mã giảm giá "${cleanCode}" đã tồn tại!` }, 409);
    }
    patch.code = cleanCode;
  }
  if (typeof body.title === 'string') patch.title = body.title.trim();
  if (typeof body.description === 'string') patch.description = body.description.trim();
  if (body.discount_type === 'fixed' || body.discount_type === 'percent') {
    patch.discount_type = body.discount_type;
  }
  if (body.discount_value !== undefined) {
    const val = Number(body.discount_value) || 0;
    if (val <= 0) return c.json({ error: 'Giá trị giảm phải lớn hơn 0.' }, 400);
    patch.discount_value = val;
  }
  if (body.max_discount !== undefined) {
    patch.max_discount = Math.max(0, Number(body.max_discount) || 0);
  }
  if (body.min_order_value !== undefined) {
    patch.min_order_value = Math.max(0, Number(body.min_order_value) || 0);
  }
  if (body.usage_limit !== undefined) {
    patch.usage_limit = Math.max(0, Math.floor(Number(body.usage_limit) || 0));
  }
  if (typeof body.start_date === 'string') patch.start_date = body.start_date.trim();
  if (typeof body.end_date === 'string') patch.end_date = body.end_date.trim();
  if (body.status === 'active' || body.status === 'inactive') patch.status = body.status;

  const updated = await db.updateById<VoucherDocument>('vouchers', id, patch);
  return c.json({ message: 'Cập nhật mã giảm giá thành công!', voucher: updated });
});

app.delete('/api/vouchers/:id', async (c) => {
  const db = c.get('db');
  const id = c.req.param('id');
  const deleted = await db.deleteById('vouchers', id);
  if (!deleted) {
    return c.json({ error: 'Không tìm thấy mã giảm giá cần xóa.' }, 404);
  }
  return c.json({ message: 'Đã xóa mã giảm giá.' });
});

// ==========================================
// 6. THỐNG KÊ SỐ LƯỢNG SẢN PHẨM, DANH MỤC & ĐƠN HÀNG (DÙNG MONGODB AGGREGATION PIPELINE)
// ==========================================
app.get('/api/stats', async (c) => {
  const db = c.get('db');
  const [categories, products, users, orders, categoryAgg, orderStatusAgg, topRatedAgg] =
    await Promise.all([
      db.findAll<CategoryDocument>('categories'),
      db.findAll<ProductDocument>('products'),
      db.findAll<UserDocument>('users'),
      db.findAll<OrderDocument>('orders'),
      // Aggregation Pipeline 1: $unwind mảng đa danh mục -> $group đếm SP & giá TB -> $lookup categories -> $sort
      db.aggregate<{
        _id: string;
        direct_product_count: number;
        total_stock: number;
        avg_price: number;
        category_info: CategoryDocument[];
      }>('products', [
        { $unwind: '$category_ids' },
        {
          $group: {
            _id: '$category_ids',
            direct_product_count: { $sum: 1 },
            total_stock: { $sum: '$stock' },
            avg_price: { $avg: '$price' },
          },
        },
        {
          $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'category_info',
          },
        },
        { $sort: { direct_product_count: -1 } },
      ]),
      // Aggregation Pipeline 2: $group đơn hàng theo trạng thái để tính tổng đơn & doanh thu
      db.aggregate<{ _id: OrderStatus; count: number; total_revenue: number }>('orders', [
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            total_revenue: { $sum: '$total_amount' },
          },
        },
        { $sort: { count: -1 } },
      ]),
      // Aggregation Pipeline 3: $group đánh giá theo sản phẩm -> $lookup products -> $sort -> $limit 5
      db.aggregate<{
        _id: string;
        avg_rating: number;
        review_count: number;
        product_info: ProductDocument[];
      }>('reviews', [
        {
          $group: {
            _id: '$product_id',
            avg_rating: { $avg: '$rating' },
            review_count: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product_info',
          },
        },
        { $sort: { avg_rating: -1, review_count: -1 } },
        { $limit: 5 },
      ]),
    ]);

  const { flat } = buildCategoryTree(categories, products);

  const directCountMap = new Map<string, { count: number; avg_price: number }>();
  categoryAgg.forEach((row) => {
    directCountMap.set(row._id, { count: row.direct_product_count, avg_price: row.avg_price });
  });

  const rootCategoriesCount = categories.filter((c) => !c.parent_id).length;
  const subCategoriesCount = categories.filter((c) => Boolean(c.parent_id)).length;
  const multiCategoryProductsCount = products.filter((p) => (p.category_ids?.length || 0) >= 2).length;
  const featuredProductsCount = products.filter((p) => p.is_featured).length;
  const totalStock = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + (Number(p.price) || 0) * (Number(p.stock) || 0),
    0
  );
  const pendingOrdersCount =
    orderStatusAgg.find((row) => row._id === 'pending')?.count || 0;
  const deliveredOrdersRow = orderStatusAgg.find((row) => row._id === 'delivered');
  const cancelledOrdersRow = orderStatusAgg.find((row) => row._id === 'cancelled');
  const deliveredRevenue = deliveredOrdersRow?.total_revenue || 0;
  const pendingRevenue = orderStatusAgg
    .filter((row) => row._id === 'pending' || row._id === 'confirmed' || row._id === 'shipping')
    .reduce((sum, row) => sum + (Number(row.total_revenue) || 0), 0);
  const totalRevenue = deliveredRevenue + pendingRevenue;

  return c.json({
    summary: {
      total_products: products.length,
      total_categories: categories.length,
      root_categories: rootCategoriesCount,
      sub_categories: subCategoriesCount,
      multi_category_products: multiCategoryProductsCount,
      featured_products: featuredProductsCount,
      total_users: users.length,
      total_stock: totalStock,
      total_inventory_value: totalInventoryValue,
      total_orders: orders.length,
      pending_orders: pendingOrdersCount,
      delivered_orders: deliveredOrdersRow?.count || 0,
      cancelled_orders: cancelledOrdersRow?.count || 0,
      delivered_revenue: deliveredRevenue,
      pending_revenue: pendingRevenue,
      total_revenue: totalRevenue,
    },
    category_distribution: flat.map((c) => ({
      _id: c._id,
      name: c.name,
      parent_name: c.parent_name,
      level: c.level,
      product_count: c.product_count,
      direct_product_count: directCountMap.get(c._id)?.count || 0,
      avg_price: directCountMap.get(c._id)?.avg_price || 0,
    })),
    aggregation_analytics: {
      orders_by_status: orderStatusAgg,
      top_rated_products: topRatedAgg.map((r) => ({
        product_id: r._id,
        product_name: r.product_info?.[0]?.name || r._id,
        avg_rating: r.avg_rating,
        review_count: r.review_count,
      })),
    },
  });
});

// Endpoint riêng để demo trực tiếp kết quả MongoDB Aggregation Pipeline ($unwind, $group, $lookup, $sort)
app.get('/api/analytics/aggregation', async (c) => {
  const db = c.get('db');

  const [categoryStats, orderRevenueByStatus, topRatedProducts] = await Promise.all([
    db.aggregate('products', [
      { $unwind: '$category_ids' },
      {
        $group: {
          _id: '$category_ids',
          product_count: { $sum: 1 },
          total_stock: { $sum: '$stock' },
          avg_price: { $avg: '$price' },
          max_price: { $max: '$price' },
          min_price: { $min: '$price' },
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $sort: { product_count: -1 } },
    ]),
    db.aggregate('orders', [
      {
        $group: {
          _id: '$status',
          order_count: { $sum: 1 },
          total_quantity: { $sum: '$total_quantity' },
          total_revenue: { $sum: '$total_amount' },
        },
      },
      { $sort: { total_revenue: -1 } },
    ]),
    db.aggregate('reviews', [
      {
        $group: {
          _id: '$product_id',
          avg_rating: { $avg: '$rating' },
          review_count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $sort: { avg_rating: -1, review_count: -1 } },
      { $limit: 5 },
    ]),
  ]);

  return c.json({
    engine: 'MongoDB Aggregation Pipeline ($unwind, $group, $lookup, $sort, $limit)',
    category_stats: categoryStats,
    order_revenue_by_status: orderRevenueByStatus,
    top_rated_products: topRatedProducts,
  });
});

// ==========================================
// 7. TRỢ LÝ AI CHATBOT (RAG: CHUNKING -> BGE-M3 -> VECTOR DB -> LLAMA 3.3)
//    + LƯU LỊCH SỬ HỎI ĐÁP RIÊNG THEO TỪNG NGƯỜI DÙNG (chat_histories)
// ==========================================
function resolveChatHistoryId(params: {
  user_id?: string | null;
  user_email?: string | null;
  session_id?: string | null;
}): { docId: string; ownerKey: string } | null {
  const uid = params.user_id?.trim();
  if (uid) {
    return { docId: `chat_user_${uid}`, ownerKey: `user:${uid}` };
  }
  const email = params.user_email?.trim().toLowerCase();
  if (email) {
    const safeEmail = email.replace(/[^a-z0-9@._-]/g, '_');
    return { docId: `chat_email_${safeEmail}`, ownerKey: `email:${safeEmail}` };
  }
  const sid = params.session_id?.trim();
  if (sid) {
    const safeSid = sid.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
    return { docId: `chat_guest_${safeSid}`, ownerKey: `guest:${safeSid}` };
  }
  return null;
}

app.get('/api/chat/history', async (c) => {
  const db = c.get('db');
  const resolved = resolveChatHistoryId({
    user_id: c.req.query('user_id'),
    user_email: c.req.query('user_email'),
    session_id: c.req.query('session_id'),
  });

  if (!resolved) {
    return c.json({ messages: [], total_turns: 0, owner_key: null });
  }

  const doc = await db.findById<ChatHistoryDocument>('chat_histories', resolved.docId);
  return c.json({
    owner_key: resolved.ownerKey,
    messages: doc?.messages || [],
    total_turns: doc?.total_turns || 0,
    updated_at: doc?.updated_at || null,
  });
});

app.delete('/api/chat/history', async (c) => {
  const db = c.get('db');
  const resolved = resolveChatHistoryId({
    user_id: c.req.query('user_id'),
    user_email: c.req.query('user_email'),
    session_id: c.req.query('session_id'),
  });

  if (!resolved) {
    return c.json({ message: 'Không có phiên lịch sử để xóa', cleared: false });
  }

  try {
    await db.deleteById('chat_histories', resolved.docId);
  } catch {
    // Nếu Atlas đang read-only fallback vẫn trả thành công để frontend làm mới phiên chat
  }
  return c.json({ message: 'Đã xóa lịch sử trò chuyện của bạn!', cleared: true });
});

app.post('/api/chat', async (c) => {
  const db = c.get('db');
  const body = await c.req.json<ChatRequestPayload & { session_id?: string }>();

  if (!body?.message?.trim()) {
    return c.json({ error: 'Vui lòng nhập nội dung câu hỏi!' }, 400);
  }

  const result = await handleTechChat(db, body, c.env);

  // Tự động lưu bền vững lượt hỏi - đáp riêng theo từng người dùng vào MongoDB `chat_histories`
  const resolved = resolveChatHistoryId({
    user_id: body.user_id,
    user_email: body.user_email,
    session_id: body.session_id,
  });

  let historyPersisted = false;
  if (resolved) {
    const now = new Date().toISOString();
    const existing = await db.findById<ChatHistoryDocument>('chat_histories', resolved.docId);
    const prevMessages = Array.isArray(existing?.messages) ? existing.messages : [];
    const userMsg: ChatStoredMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: body.message.trim(),
      createdAt: now,
    };
    const botMsg: ChatStoredMessage = {
      id: `b_${Date.now() + 1}`,
      role: 'assistant',
      content: result.reply,
      intent: result.intent,
      recommendedProducts: result.recommendedProducts,
      matchedOrders: result.matchedOrders,
      suggestions: result.suggestions,
      rag: result.rag,
      createdAt: now,
    };
    // Giữ tối đa 50 tin nhắn gần nhất mỗi người để tối ưu dung lượng & tốc độ tải
    const nextMessages = [...prevMessages, userMsg, botMsg].slice(-50);
    const updatedDoc: ChatHistoryDocument = {
      _id: resolved.docId,
      owner_key: resolved.ownerKey,
      user_id: body.user_id?.trim() || existing?.user_id,
      user_email: body.user_email?.trim().toLowerCase() || existing?.user_email,
      customer_name: body.customer_name?.trim() || existing?.customer_name,
      session_id: body.session_id?.trim() || existing?.session_id,
      messages: nextMessages,
      total_turns: (existing?.total_turns || 0) + 1,
      updated_at: now,
      created_at: existing?.created_at || now,
    };
    historyPersisted = await db.upsertByIdSafe('chat_histories', updatedDoc);
  }

  return c.json({
    ...result,
    history_saved: historyPersisted,
  });
});

app.get('/api/chat/rag-status', async (c) => {
  const db = c.get('db');
  const chunks = await ensureVectorIndexReady(db, c.env);
  const workersAiConnected = Boolean(c.env?.AI);
  const firstChunk = chunks[0];

  return c.json({
    status: 'ok',
    workersAiConnected,
    embeddingModel:
      firstChunk?.embedding_model ||
      (workersAiConnected
        ? c.env?.CF_EMBEDDING_MODEL || DEFAULT_EMBEDDING_MODEL
        : 'local-semantic-hash-64d'),
    llmModel: workersAiConnected
      ? c.env?.CF_LLM_MODEL || DEFAULT_LLM_MODEL
      : c.env?.GEMINI_API_KEY
      ? 'gemini-2.5-flash'
      : 'grounded-rag-synthesizer-v1',
    embeddingDim: firstChunk?.embedding_dim || (workersAiConnected ? 1024 : 64),
    totalChunksIndexed: chunks.length,
    totalFaqPairs: FAQ_200_ITEMS.length,
    staticChunks: chunks.filter((ch) => ch.category !== 'product').length,
    productChunks: chunks.filter((ch) => ch.category === 'product').length,
    vectorBackend: db.isAtlasConnected()
      ? db.isFallbackActive()
        ? 'Edge Fallback Vector Store (rag_chunks)'
        : 'MongoDB Atlas Vector Store (rag_chunks)'
      : 'Local Edge Vector Store (rag_chunks)',
    chunks: chunks.map((ch) => ({
      chunk_key: ch.chunk_key,
      category: ch.category,
      title: ch.title,
      product_slug: ch.product_slug || null,
      embedding_model: ch.embedding_model,
      embedding_dim: ch.embedding_dim,
      updated_at: ch.updated_at,
    })),
  });
});

app.post('/api/chat/rag-index', async (c) => {
  const db = c.get('db');
  const summary = await indexKnowledgeBaseToVectorDB(db, c.env);
  return c.json({
    message: `Đã phân đoạn (Chunking) & nhúng lại thành công ${summary.totalChunksIndexed} Semantic Chunks vào Vector DB!`,
    ...summary,
  });
});

app.onError((err, c) => {
  console.error('API Error:', err);
  if (err instanceof DatabaseUnavailableError) {
    c.header('X-DB-Mode', 'fallback-readonly');
    return c.json(
      {
        error: err.message,
        code: err.code,
        fallback_mode: true,
      },
      503
    );
  }
  return c.json(
    {
      error: err?.message || 'Lỗi máy chủ nội bộ khi truy vấn cơ sở dữ liệu',
    },
    500
  );
});

export default app;

