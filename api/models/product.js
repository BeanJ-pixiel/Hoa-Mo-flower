const mongoose = require("mongoose");
const { CATEGORY_SLUGS } = require("../constants/categories");

// Bỏ dấu tiếng Việt + chữ thường, để tìm "hong" vẫn ra "Hồng".
function normalizeText(text = "") {
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim();
}

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    price: { type: Number, required: true, min: 0, max: 100000000 },
    category: { type: String, required: true, enum: CATEGORY_SLUGS },
    image: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    label: { type: String, trim: true, maxlength: 30, default: "" }, // nhãn nhỏ trên ảnh: "Bán chạy"...
    featured: { type: Boolean, default: false }, // hiện ở mục "nổi bật" trang chủ
    nameSearch: { type: String, select: false, index: true }, // tên đã bỏ dấu, phục vụ tìm kiếm
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  },
  { timestamps: true },
);

productSchema.pre("validate", function () {
  this.nameSearch = normalizeText(this.name);
});

productSchema.index({ category: 1, price: 1 });

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);
Product.normalizeText = normalizeText;

module.exports = Product;
