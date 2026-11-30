// Chạy: npm run seed   (trong thư mục api/)
// Thêm 13 sản phẩm mẫu vào MongoDB. Chỉ thêm sản phẩm CHƯA có (so theo tên) nên chạy lại nhiều lần vẫn an toàn,
// không ghi đè sản phẩm Admin đã sửa.
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/product");

const SAMPLE_PRODUCTS = [
  {
    name: "Bó hồng yêu thương",
    category: "hoa-hong",
    price: 350000,
    stock: 25,
    image: "/images/hoa-hong.jpg",
    label: "Bán chạy",
    featured: true,
    description:
      "Bó hồng hồng pastel được gói tay tỉ mỉ, thích hợp tặng người thương trong những dịp đặc biệt. Kèm giấy gói và thiệp nhỏ.",
  },
  {
    name: "Bó tulip dịu dàng",
    category: "hoa-tulip",
    price: 420000,
    stock: 18,
    image: "/images/hoa-tulip.jpg",
    label: "Được yêu thích",
    featured: true,
    description:
      "Những bông tulip tươi mềm mại, màu sắc nhã nhặn, mang đến cảm giác nhẹ nhàng cho người nhận.",
  },
  {
    name: "Bó hoa mộng mơ",
    category: "thiet-ke",
    price: 390000,
    stock: 12,
    image: "/images/hoa-mong-mo.jpg",
    label: "Gợi ý cho bạn",
    featured: true,
    description:
      "Bó hoa hỗn hợp tông pastel do Hoa Mơ thiết kế, phối nhiều loại hoa theo mùa.",
  },
  {
    name: "Hồng đỏ Valentine",
    category: "tinh-yeu",
    price: 520000,
    stock: 15,
    image: "/images/hoa-tinh-yeu.jpg",
    label: "Mới",
    featured: false,
    description:
      "Bó hồng đỏ rực rỡ, biểu tượng của tình yêu nồng nàn. Phù hợp Valentine, kỷ niệm ngày cưới.",
  },
  {
    name: "Hoa tình yêu ngọt ngào",
    category: "tinh-yeu",
    price: 450000,
    stock: 20,
    image: "/images/hoa-tinh-yeu.jpg",
    label: "",
    featured: false,
    description:
      "Bó hoa tông hồng – đỏ dành tặng người yêu nhân dịp 20/10 và 8/3.",
  },
  {
    name: "Hoa sinh nhật rạng rỡ",
    category: "sinh-nhat",
    price: 380000,
    stock: 22,
    image: "/images/hoa-sinh-nhat.jpg",
    label: "Bán chạy",
    featured: false,
    description:
      "Bó hoa tươi sáng với nhiều màu sắc, gửi lời chúc sinh nhật vui vẻ đến bạn bè và gia đình.",
  },
  {
    name: "Hoa sinh nhật tặng mẹ",
    category: "sinh-nhat",
    price: 320000,
    stock: 14,
    image: "/images/hoa-sinh-nhat.jpg",
    label: "",
    featured: false,
    description:
      "Bó hoa nhẹ nhàng, ấm áp dành riêng cho mẹ trong ngày sinh nhật.",
  },
  {
    name: "Hoa chúc mừng khai trương",
    category: "chuc-mung",
    price: 650000,
    stock: 8,
    image: "/images/hoa-chuc-mung.jpg",
    label: "",
    featured: false,
    description:
      "Lẵng hoa sang trọng chúc mừng khai trương, thăng chức, sự kiện quan trọng.",
  },
  {
    name: "Hoa chúc mừng tốt nghiệp",
    category: "chuc-mung",
    price: 280000,
    stock: 30,
    image: "/images/hoa-chuc-mung.jpg",
    label: "Mới",
    featured: false,
    description:
      "Bó hoa nhỏ xinh chúc mừng ngày tốt nghiệp, lưu giữ khoảnh khắc đáng nhớ.",
  },
  {
    name: "Hoa thiết kế theo yêu cầu",
    category: "thiet-ke",
    price: 750000,
    stock: 5,
    image: "/images/hoa-thiet-ke.jpg",
    label: "",
    featured: false,
    description:
      "Bó hoa được thiết kế riêng theo màu sắc, ngân sách và thông điệp bạn muốn gửi.",
  },
  {
    name: "Hồng pastel ngọt lịm",
    category: "hoa-hong",
    price: 480000,
    stock: 16,
    image: "/images/hoa-hong.jpg",
    label: "",
    featured: false,
    description: "Hồng pastel phối giấy kraft, phong cách nhẹ nhàng, hiện đại.",
  },
  {
    name: "Tulip mùa xuân",
    category: "hoa-tulip",
    price: 550000,
    stock: 10,
    image: "/images/hoa-tulip.jpg",
    label: "",
    featured: false,
    description: "Bó tulip nhiều màu, tươi mới như một sớm xuân.",
  },
  {
    name: "Hộp hoa mộng mơ",
    category: "thiet-ke",
    price: 890000,
    stock: 0,
    image: "/images/hoa-mong-mo.jpg",
    label: "",
    featured: false,
    description:
      "Hộp hoa thiết kế cao cấp, phối hoa theo mùa. Hiện đang tạm hết hàng.",
  },
];

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  let added = 0;
  for (const item of SAMPLE_PRODUCTS) {
    if (await Product.exists({ name: item.name })) continue;
    await Product.create(item); // create() để hook tạo nameSearch chạy
    added++;
  }
  console.log(
    `Đã thêm ${added} sản phẩm mới (tổng mẫu: ${SAMPLE_PRODUCTS.length}). Hiện có ${await Product.countDocuments()} sản phẩm trong DB.`,
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Lỗi seed:", err);
  process.exit(1);
});
