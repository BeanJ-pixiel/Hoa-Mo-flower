import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../api";
import PageShell from "../components/PageShell";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import useCategories from "../hooks/useCategories";
import { COLOR_CLASSES, formatPrice, onImageError } from "../utils/format";

const MAX_QTY = 99;

export default function ProductDetail() {
  const { id } = useParams();
  const location = useLocation();
  const backUrl = location.state?.from || "/products";
  const { addItem } = useCart();
  const { nameOf } = useCategories();

  const [state, setState] = useState({
    loading: true,
    error: "",
    notFound: false,
    product: null,
  });
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState(null); // { ok, text }
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, error: "", notFound: false, product: null });
    setRelated([]);
    setQuantity(1);
    setFeedback(null);
    window.scrollTo({ top: 0 });

    api("/products/" + id)
      .then(({ ok, status, data }) => {
        if (cancelled) return;
        if (ok)
          return setState({
            loading: false,
            error: "",
            notFound: false,
            product: data.product,
          });
        if (status === 404)
          return setState({
            loading: false,
            error: "",
            notFound: true,
            product: null,
          });
        setState({
          loading: false,
          error: data.message || "Không tải được sản phẩm.",
          notFound: false,
          product: null,
        });
      })
      .catch(
        () =>
          !cancelled &&
          setState({
            loading: false,
            error: "Không kết nối được tới server.",
            notFound: false,
            product: null,
          }),
      );
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  const product = state.product;

  // Sản phẩm cùng danh mục
  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    api("/products?limit=5&category=" + product.category)
      .then(({ ok, data }) => {
        if (!cancelled && ok)
          setRelated(
            data.products.filter((p) => p._id !== product._id).slice(0, 4),
          );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [product]);

  const maxQty = product ? Math.min(product.stock, MAX_QTY) : 1;

  function changeQty(value) {
    const n = parseInt(value, 10);
    setQuantity(
      Number.isFinite(n) ? Math.min(Math.max(n, 1), Math.max(maxQty, 1)) : 1,
    );
    setFeedback(null);
  }

  function handleAdd() {
    const result = addItem(product, quantity);
    setFeedback({ ok: result.ok, text: result.message });
  }

  const categoryName = product ? nameOf(product.category) : "";

  return (
    <PageShell
      title={
        product ? product.name + " | Hoa Mơ" : "Chi tiết sản phẩm | Hoa Mơ"
      }
    >
      <section className="detail-page">
        <Link to={backUrl} className="back-link">
          ← Quay lại danh sách sản phẩm
        </Link>

        {state.loading && <p className="state-box">Đang tải sản phẩm...</p>}

        {state.notFound && (
          <div className="state-box">
            <p className="state-icon">✿</p>
            <h3>Không tìm thấy sản phẩm</h3>
            <p>Sản phẩm này không tồn tại hoặc đã được gỡ khỏi cửa hàng.</p>
            <Link to="/products" className="primary-btn">
              Xem các sản phẩm khác
            </Link>
          </div>
        )}

        {state.error && (
          <div className="state-box error">
            <p>{state.error}</p>
            <button
              type="button"
              className="primary-btn"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              Thử lại
            </button>
          </div>
        )}

        {product && (
          <>
            <nav className="breadcrumb" aria-label="Điều hướng">
              <Link to="/">Trang chủ</Link> /{" "}
              <Link to="/products">Sản phẩm</Link>
              {categoryName && (
                <>
                  {" "}
                  /{" "}
                  <Link to={"/products?category=" + product.category}>
                    {categoryName}
                  </Link>
                </>
              )}{" "}
              / <span>{product.name}</span>
            </nav>

            <div className="detail-grid">
              <div className="detail-image pink">
                <img
                  src={product.image}
                  alt={product.name}
                  onError={onImageError}
                />
                {product.label && (
                  <span className="product-label">{product.label}</span>
                )}
              </div>

              <div className="detail-info">
                {categoryName && (
                  <Link
                    to={"/products?category=" + product.category}
                    className="detail-category"
                  >
                    {categoryName.toUpperCase()}
                  </Link>
                )}
                <h1>{product.name}</h1>
                <p className="detail-price">{formatPrice(product.price)}</p>

                <p
                  className={
                    "stock-status " +
                    (product.stock <= 0
                      ? "out"
                      : product.stock <= 5
                        ? "low"
                        : "in")
                  }
                >
                  {product.stock <= 0
                    ? "Hết hàng"
                    : product.stock <= 5
                      ? `Sắp hết hàng – chỉ còn ${product.stock} sản phẩm`
                      : `Còn hàng (${product.stock} sản phẩm)`}
                </p>

                <div className="detail-desc">
                  <h2>Mô tả sản phẩm</h2>
                  <p>
                    {product.description ||
                      "Hoa Mơ đang cập nhật mô tả cho sản phẩm này."}
                  </p>
                </div>

                <ul className="detail-meta">
                  <li>
                    <span>Danh mục</span>
                    <b>{categoryName || "—"}</b>
                  </li>
                  <li>
                    <span>Tình trạng</span>
                    <b>{product.stock > 0 ? "Còn hàng" : "Hết hàng"}</b>
                  </li>
                </ul>

                {product.stock > 0 && (
                  <div className="qty-row">
                    <span>Số lượng</span>
                    <div className="qty-box">
                      <button
                        type="button"
                        onClick={() => changeQty(quantity - 1)}
                        disabled={quantity <= 1}
                        aria-label="Giảm số lượng"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={maxQty}
                        value={quantity}
                        onChange={(e) => changeQty(e.target.value)}
                        aria-label="Số lượng"
                      />
                      <button
                        type="button"
                        onClick={() => changeQty(quantity + 1)}
                        disabled={quantity >= maxQty}
                        aria-label="Tăng số lượng"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="primary-btn add-cart-btn"
                  disabled={product.stock <= 0}
                  onClick={handleAdd}
                >
                  {product.stock <= 0 ? "Hết hàng" : "🛒 Thêm vào giỏ hàng"}
                </button>
                {feedback && (
                  <p
                    className={"form-message " + (feedback.ok ? "ok" : "error")}
                    role="status"
                  >
                    {feedback.text}
                  </p>
                )}
              </div>
            </div>

            {related.length > 0 && (
              <section className="related">
                <h2>
                  Sản phẩm <em>cùng danh mục</em>
                </h2>
                <div className="shop-grid related-grid">
                  {related.map((p, i) => (
                    <ProductCard
                      key={p._id}
                      product={p}
                      categoryName={categoryName}
                      colorClass={COLOR_CLASSES[i % COLOR_CLASSES.length]}
                      from={backUrl}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </section>
    </PageShell>
  );
}
