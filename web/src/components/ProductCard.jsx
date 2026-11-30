import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatPrice, onImageError } from "../utils/format";

// Thẻ sản phẩm dùng ở Trang chủ, Danh sách sản phẩm và "Sản phẩm liên quan".
// from: đường dẫn danh sách để nút "Quay lại" ở trang chi tiết quay về đúng bộ lọc/trang.
export default function ProductCard({
  product,
  categoryName = "",
  colorClass = "pink",
  from,
}) {
  const { addItem } = useCart();
  const [notice, setNotice] = useState("");
  const soldOut = product.stock <= 0;
  const detailUrl = "/products/" + product._id;

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 1800);
    return () => clearTimeout(t);
  }, [notice]);

  function quickAdd() {
    const result = addItem(product, 1);
    setNotice(result.ok ? "Đã thêm ✓" : result.message);
  }

  return (
    <article className="product-card">
      <Link to={detailUrl} state={{ from }}>
        <div className={"product-image " + colorClass}>
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={onImageError}
          />
          {product.label && (
            <span className="product-label">{product.label}</span>
          )}
          {soldOut && <span className="sold-out-badge">Hết hàng</span>}
        </div>
      </Link>
      <div className="product-info">
        {categoryName && (
          <p className="product-type">{categoryName.toUpperCase()}</p>
        )}
        <h3>
          <Link to={detailUrl} state={{ from }}>
            {product.name}
          </Link>
        </h3>
        <p className="price">{formatPrice(product.price)}</p>
        <div className="card-actions">
          <Link to={detailUrl} state={{ from }} className="detail-btn">
            Xem sản phẩm
          </Link>
          <button
            type="button"
            className="cart-btn"
            disabled={soldOut}
            onClick={quickAdd}
          >
            {notice || (soldOut ? "Hết hàng" : "Thêm vào giỏ")}
          </button>
        </div>
      </div>
    </article>
  );
}
