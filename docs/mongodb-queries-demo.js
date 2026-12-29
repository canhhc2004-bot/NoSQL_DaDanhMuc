/**
 * ============================================================================
 * TẬP LỆNH DEMO MONGODB (MONGOSH / MONGODB COMPASS)
 * Đề tài: Hệ thống Quản lý Danh mục Sản phẩm Đa Danh Mục (DANoSQL Mart)
 * Database: ecommerce_multicat_db
 * Collections: users, categories, products, orders, reviews
 * ============================================================================
 */
/*
Tạo thêm 1 file docs/mongodb-queries-demo.js chứa sẵn toàn bộ câu lệnh MongoDB Shell
 (mongosh / Compass) tương ứng với Yêu cầu 1, 2, 4, 5 để bạn copy chạy trực tiếp minh họa
  trong báo cáo Word / PowerPoint!
*/
// Chọn cơ sở dữ liệu
// use ecommerce_multicat_db;

// ============================================================================
// YÊU CẦU 1: THAO TÁC CƠ BẢN (THÊM, SỬA, XÓA, ĐỌC DỮ LIỆU - CRUD)
// ============================================================================

// 1.1. Thêm mới 1 danh mục con (InsertOne)
db.categories.insertOne({
  _id: "cat_cameras",
  name: "Máy ảnh & Quay phim",
  slug: "may-anh-quay-phim",
  description: "Máy ảnh Mirrorless, Action Cam và phụ kiện quay dựng.",
  parent_id: "cat_electronics",
  ancestors: ["cat_electronics"],
  level: 1,
  status: "active",
  created_at: new Date().toISOString()
});

// 1.2. Thêm mới 1 sản phẩm gắn vào NHIỀU danh mục (Multi-Category)
db.products.insertOne({
  _id: "prd_demo_99",
  name: "Sony Alpha A6700 Mirrorless 4K",
  slug: "sony-alpha-a6700",
  sku: "SONY-A6700",
  price: 34990000,
  original_price: 36990000,
  stock: 10,
  category_ids: ["cat_electronics", "cat_cameras", "cat_promotions"],
  is_featured: true,
  status: "active",
  attributes: { brand: "Sony", sensor: "APS-C 26MP", video: "4K 120fps" },
  created_at: new Date().toISOString()
});

// 1.3. Cập nhật giá & gán thêm danh mục vào mảng category_ids (UpdateOne với $set và $addToSet)
db.products.updateOne(
  { _id: "prd_demo_99" },
  {
    $set: { price: 33990000, stock: 8 },
    $addToSet: { category_ids: "cat_office" }
  }
);

// 1.4. Xóa sản phẩm thử nghiệm (DeleteOne)
db.products.deleteOne({ _id: "prd_demo_99" });
db.categories.deleteOne({ _id: "cat_cameras" });


// ============================================================================
// YÊU CẦU 2: KHAI THÁC DỮ LIỆU VỚI CSDL PHI QUAN HỆ (QUERY & FILTER)
// ============================================================================

// 2.1. Lọc sản phẩm theo NHIỀU danh mục — Chế độ GIAO ($all):
// Tìm sản phẩm vừa thuộc "Laptop & Máy tính", vừa thuộc "Gaming Gear", vừa đang "Khuyến mãi"
db.products.find({
  category_ids: { $all: ["cat_laptops", "cat_gaming", "cat_promotions"] }
});

// 2.2. Lọc sản phẩm theo NHIỀU danh mục — Chế độ HỢP ($in):
// Tìm sản phẩm thuộc ít nhất 1 trong các danh mục Màn hình hoặc Âm thanh
db.products.find({
  category_ids: { $in: ["cat_monitors", "cat_audio"] }
}).sort({ price: 1 });

// 2.3. Tìm kiếm sản phẩm theo từ khóa ($regex không phân biệt hoa thường) & khoảng giá ($gte, $lte)
db.products.find({
  name: { $regex: "OLED", $options: "i" },
  price: { $gte: 10000000, $lte: 60000000 }
});

// 2.4. Khai thác cây danh mục phân cấp: Tìm tất cả danh mục con thuộc "Thiết bị điện tử"
db.categories.find({
  ancestors: "cat_electronics"
});

// 2.5. Lọc các sản phẩm nổi bật còn hàng, sắp xếp giá giảm dần, lấy Top 5
db.products
  .find({ is_featured: true, stock: { $gt: 0 } })
  .sort({ price: -1 })
  .limit(5);


// ============================================================================
// YÊU CẦU 4: AGGREGATION CƠ BẢN ($match, $group, $sort, $limit, $project)
// ============================================================================

// 4.1. Thống kê tổng số đơn hàng, tổng số lượng sản phẩm và tổng doanh thu theo từng trạng thái đơn
db.orders.aggregate([
  {
    $group: {
      _id: "$status",
      order_count: { $sum: 1 },
      total_quantity: { $sum: "$total_quantity" },
      total_revenue: { $sum: "$total_amount" }
    }
  },
  { $sort: { total_revenue: -1 } }
]);

// 4.2. Lọc sản phẩm đang giảm giá và tính phần trăm giảm giá bằng $match + $project
db.products.aggregate([
  { $match: { is_featured: true, stock: { $gte: 10 } } },
  {
    $project: {
      _id: 1,
      name: 1,
      price: 1,
      original_price: 1,
      category_count: { $size: "$category_ids" }
    }
  },
  { $sort: { price: -1 } },
  { $limit: 5 }
]);


// ============================================================================
// YÊU CẦU 5: AGGREGATION NÂNG CAO ($unwind, $lookup, $bucket, $facet)
// ============================================================================

// 5.1. $unwind + $group + $lookup:
// Tách mảng đa danh mục category_ids -> Thống kê số SP, tồn kho, giá TB/Max/Min -> Nối sang bảng categories
db.products.aggregate([
  { $unwind: "$category_ids" },
  {
    $group: {
      _id: "$category_ids",
      product_count: { $sum: 1 },
      total_stock: { $sum: "$stock" },
      avg_price: { $avg: "$price" },
      max_price: { $max: "$price" },
      min_price: { $min: "$price" }
    }
  },
  {
    $lookup: {
      from: "categories",
      localField: "_id",
      foreignField: "_id",
      as: "category_info"
    }
  },
  { $unwind: "$category_info" },
  {
    $project: {
      _id: 1,
      category_name: "$category_info.name",
      level: "$category_info.level",
      product_count: 1,
      total_stock: 1,
      avg_price: { $round: ["$avg_price", 0] }
    }
  },
  { $sort: { product_count: -1 } }
]);

// 5.2. $group + $lookup trên collection reviews -> Tìm Top 5 sản phẩm được đánh giá cao nhất
db.reviews.aggregate([
  {
    $group: {
      _id: "$product_id",
      avg_rating: { $avg: "$rating" },
      review_count: { $sum: 1 }
    }
  },
  {
    $lookup: {
      from: "products",
      localField: "_id",
      foreignField: "_id",
      as: "product"
    }
  },
  { $unwind: "$product" },
  {
    $project: {
      product_id: "$_id",
      product_name: "$product.name",
      avg_rating: { $round: ["$avg_rating", 1] },
      review_count: 1
    }
  },
  { $sort: { avg_rating: -1, review_count: -1 } },
  { $limit: 5 }
]);

// 5.3. $bucket: Phân khúc toàn bộ sản phẩm theo 3 khoảng giá (< 5tr, 5tr - 20tr, >= 20tr)
db.products.aggregate([
  {
    $bucket: {
      groupBy: "$price",
      boundaries: [0, 5000000, 20000000, 100000000],
      default: "Trên 100 triệu",
      output: {
        count: { $sum: 1 },
        avg_price: { $avg: "$price" },
        products: { $push: "$name" }
      }
    }
  }
]);

// 5.4. $facet: Chạy đồng thời nhiều luồng thống kê tổng hợp trong 1 truy vấn duy nhất
db.products.aggregate([
  {
    $facet: {
      tong_quan: [
        {
          $group: {
            _id: null,
            total_products: { $sum: 1 },
            total_stock: { $sum: "$stock" },
            avg_price: { $avg: "$price" }
          }
        }
      ],
      top_danh_muc: [
        { $unwind: "$category_ids" },
        { $group: { _id: "$category_ids", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]
    }
  }
]);
