// Danh sách 6 danh mục hoa. Đây là nguồn dữ liệu duy nhất:
// - models/product.js dùng slug để kiểm tra trường "category"
// - GET /api/products/categories trả danh sách này (kèm số sản phẩm) cho Frontend
const CATEGORIES = [
  {
    slug: "tinh-yeu",
    name: "Hoa tình yêu",
    description: "20/10, 8/3, kỷ niệm ngày cưới, Valentine",
    image: "/images/hoa-tinh-yeu.jpg",
  },
  {
    slug: "sinh-nhat",
    name: "Hoa sinh nhật",
    description: "Dành tặng mẹ, người yêu và bạn bè",
    image: "/images/hoa-sinh-nhat.jpg",
  },
  {
    slug: "chuc-mung",
    name: "Hoa chúc mừng",
    description: "Lưu giữ những khoảnh khắc đáng nhớ",
    image: "/images/hoa-chuc-mung.jpg",
  },
  {
    slug: "thiet-ke",
    name: "Hoa thiết kế",
    description: "Thiết kế riêng theo mong muốn của bạn",
    image: "/images/hoa-thiet-ke.jpg",
  },
  {
    slug: "hoa-hong",
    name: "Hoa hồng",
    description: "Những đóa hồng ngọt ngào cho mọi dịp",
    image: "/images/hoa-hong.jpg",
  },
  {
    slug: "hoa-tulip",
    name: "Hoa tulip",
    description: "Tulip dịu dàng, tươi mới",
    image: "/images/hoa-tulip.jpg",
  },
];

const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug);

module.exports = { CATEGORIES, CATEGORY_SLUGS };
