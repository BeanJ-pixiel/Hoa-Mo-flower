export const formatPrice = (n) =>
  new Intl.NumberFormat("vi-VN").format(Number(n) || 0) + "đ";

export const FALLBACK_IMAGE = "/images/hoa-banner.jpg";

// Gắn vào <img onError={onImageError}>: ảnh lỗi thì thay bằng ảnh mặc định (không lặp vô hạn).
export function onImageError(e) {
  if (e.currentTarget.src.endsWith(FALLBACK_IMAGE)) return;
  e.currentTarget.src = FALLBACK_IMAGE;
}

// Các ảnh có sẵn trong web/public/images (Admin chọn nhanh khi thêm/sửa sản phẩm)
export const LOCAL_IMAGES = [
  "/images/hoa-hong.jpg",
  "/images/hoa-tulip.jpg",
  "/images/hoa-mong-mo.jpg",
  "/images/hoa-tinh-yeu.jpg",
  "/images/hoa-sinh-nhat.jpg",
  "/images/hoa-chuc-mung.jpg",
  "/images/hoa-thiet-ke.jpg",
  "/images/hoa-banner.jpg",
];

// Màu nền xoay vòng cho khung ảnh sản phẩm (class có sẵn trong home.css)
export const COLOR_CLASSES = ["pink", "cream", "lavender"];
