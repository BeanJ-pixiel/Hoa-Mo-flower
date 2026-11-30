const router = require("express").Router();
const mongoose = require("mongoose");
const Product = require("../models/product");
const requireAuth = require("../middleware/requireAuth");
const requireAdmin = require("../middleware/requireAdmin");
const requireSeller = require("../middleware/requireSeller");
const { CATEGORIES, CATEGORY_SLUGS } = require("../constants/categories");

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
};
const DEFAULT_LIMIT = 9;
const MAX_LIMIT = 50;

const fail = (res, status, message, errors) =>
  res.status(status).json(errors ? { message, errors } : { message });
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const toInt = (value, fallback) => {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
};

// Kiểm tra dữ liệu sản phẩm do Admin gửi lên. Trả về { errors, value }.
function validateProduct(body = {}) {
  const errors = {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const category =
    typeof body.category === "string" ? body.category.trim() : "";
  const label = typeof body.label === "string" ? body.label.trim() : "";
  const price =
    body.price === "" || body.price === null || body.price === undefined
      ? NaN
      : Number(body.price);
  const stock =
    body.stock === "" || body.stock === null || body.stock === undefined
      ? NaN
      : Number(body.stock);

  if (name.length < 2 || name.length > 120)
    errors.name = "Tên sản phẩm phải từ 2 đến 120 ký tự.";
  if (!Number.isInteger(price) || price < 0 || price > 100000000)
    errors.price = "Giá bán phải là số nguyên từ 0 đến 100.000.000đ.";
  if (!CATEGORY_SLUGS.includes(category))
    errors.category = "Vui lòng chọn danh mục hợp lệ.";
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000)
    errors.stock = "Tồn kho phải là số nguyên từ 0 đến 100.000.";
  if (description.length > 2000)
    errors.description = "Mô tả tối đa 2000 ký tự.";
  if (label.length > 30) errors.label = "Nhãn tối đa 30 ký tự.";
  if (!image) errors.image = "Vui lòng nhập đường dẫn hình ảnh.";
  else if (
    !/^(\/images\/[\w\-./]+|https?:\/\/\S+)$/i.test(image) ||
    image.includes("..")
  )
    errors.image =
      "Ảnh phải là đường dẫn dạng /images/ten-anh.jpg hoặc link http(s).";

  return {
    errors,
    value: {
      name,
      description,
      price,
      category,
      image,
      stock,
      label,
      featured: body.featured === true || body.featured === "true",
    },
  };
}

// GET /api/products/categories — 6 danh mục + số sản phẩm của từng danh mục
router.get("/categories", async (req, res) => {
  const counts = await Product.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));
  res.json({
    categories: CATEGORIES.map((c) => ({ ...c, count: countMap[c.slug] || 0 })),
  });
});

// GET /api/products?q=&category=&minPrice=&maxPrice=&sort=&page=&limit=&featured=
router.get("/", async (req, res) => {
  const { q, category, minPrice, maxPrice, sort, featured } = req.query;
  const filter = {};

  if (typeof category === "string" && category) {
    if (!CATEGORY_SLUGS.includes(category))
      return fail(res, 400, "Danh mục không hợp lệ.");
    filter.category = category;
  }

  const keyword = typeof q === "string" ? Product.normalizeText(q) : "";
  if (keyword) filter.nameSearch = { $regex: escapeRegex(keyword) };

  const min =
    minPrice === undefined || minPrice === "" ? null : Number(minPrice);
  const max =
    maxPrice === undefined || maxPrice === "" ? null : Number(maxPrice);
  if (
    (min !== null && (!Number.isFinite(min) || min < 0)) ||
    (max !== null && (!Number.isFinite(max) || max < 0))
  )
    return fail(res, 400, "Khoảng giá không hợp lệ.");
  if (min !== null && max !== null && min > max)
    return fail(res, 400, "Giá thấp nhất không được lớn hơn giá cao nhất.");
  if (min !== null || max !== null) {
    filter.price = {};
    if (min !== null) filter.price.$gte = min;
    if (max !== null) filter.price.$lte = max;
  }

  if (featured === "true") filter.featured = true;

  const limit = Math.min(
    Math.max(toInt(req.query.limit, DEFAULT_LIMIT), 1),
    MAX_LIMIT,
  );
  const total = await Product.countDocuments(filter);
  const pages = Math.max(Math.ceil(total / limit), 1);
  const page = Math.min(Math.max(toInt(req.query.page, 1), 1), pages);

  const products = await Product.find(filter)
    .sort(SORTS[sort] || SORTS.newest)
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ products, total, page, pages, limit });
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return fail(res, 404, "Không tìm thấy sản phẩm.");
  const product = await Product.findById(req.params.id);
  if (!product) return fail(res, 404, "Không tìm thấy sản phẩm.");
  res.json({ product });
});

// ----- Chỉ Admin -----
router.post("/", requireAuth, requireSeller, async (req, res) => {
  const { errors, value } = validateProduct(req.body);
  if (Object.keys(errors).length)
    return fail(res, 400, "Dữ liệu sản phẩm không hợp lệ.", errors);
  const product = await Product.create({ ...value, seller: req.user._id });
  res.status(201).json({ product });
});

router.put("/:id", requireAuth, requireSeller, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return fail(res, 404, "Không tìm thấy sản phẩm.");
  const { errors, value } = validateProduct(req.body);
  if (Object.keys(errors).length)
    return fail(res, 400, "Dữ liệu sản phẩm không hợp lệ.", errors);

  const product = await Product.findById(req.params.id);
  if (!product) return fail(res, 404, "Không tìm thấy sản phẩm.");
  if (!req.isAdmin && String(product.seller) !== String(req.user._id))
  return fail(res, 403, "Bạn chỉ được sửa sản phẩm của mình.");
  product.set(value);
  await product.save(); // save() để hook cập nhật nameSearch chạy
  res.json({ product });
});

router.delete("/:id", requireAuth, requireSeller, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return fail(res, 404, "Không tìm thấy sản phẩm.");
  if (!req.isAdmin && String(product.seller) !== String(req.user._id))
    return fail(res, 403, "Bạn chỉ được xóa sản phẩm của mình.");
  await product.deleteOne();
  res.json({ message: "Đã xóa sản phẩm." });
});

module.exports = router;
