import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice, onImageError } from "../utils/format";


// Header dùng chung cho các trang: menu, giỏ hàng (số lượng), tài khoản.
export default function SiteHeader() {
  const { user, logout } = useAuth();
  const { items, totalCount, totalPrice, removeItem } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const cartRef = useRef(null);
  const showCart = !user || user.role === "customer";
  const navigate = useNavigate();

  function handleCheckout() {
    setCartOpen(false);
    navigate(user ? "/checkout" : "/login"); // chưa đăng nhập thì yêu cầu đăng nhập trước
  }


  // Bấm ra ngoài hoặc nhấn Esc thì đóng cửa sổ giỏ hàng
  useEffect(() => {
    if (!cartOpen) return;
    const onClick = (e) => !cartRef.current?.contains(e.target) && setCartOpen(false);
    const onKey = (e) => e.key === "Escape" && setCartOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [cartOpen]);

  return (
    <header className="site-header">
      <Link to="/" className="logo">
        ✿ Hoa Mơ
      </Link>

      <nav className="main-nav">
        <NavLink to="/" end>
          Trang chủ
        </NavLink>
        <NavLink to="/products">Sản phẩm</NavLink>
        <a href="/#about">Về Hoa Mơ</a>
        <a href="/#contact">Liên hệ</a>
        {(user?.role === "admin" || user?.role === "seller") && (
        <NavLink to="/admin/products" className="admin-link">
          {user.role === "admin" ? "Quản lý sản phẩm" : "Sản phẩm của tôi"}
        </NavLink>
        )}
      </nav>

      <div className="header-actions" id="headerActions">
        {showCart && (
          <div className="cart-menu" ref={cartRef}>
            <button type="button" className="cart-indicator" title="Giỏ hàng" onClick={() => setCartOpen((o) => !o)}>
              🛒 <b>{totalCount}</b>
            </button>
            {cartOpen && (
              <div className="cart-popup">
                <h4>Giỏ hàng của bạn</h4>
                {items.length === 0 ? (
                  <p className="cart-empty">Chưa có sản phẩm nào.</p>
                ) : (
                  <>
                    <ul className="cart-list">
                      {items.map((i) => (
                        <li key={i.id}>
                          <img src={i.image} alt={i.name} onError={onImageError} />
                          <div>
                            <Link to={`/products/${i.id}`} onClick={() => setCartOpen(false)}>
                              {i.name}
                            </Link>
                            <span>
                              {i.quantity} × {formatPrice(i.price)}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="cart-remove"
                            title="Xóa khỏi giỏ"
                            aria-label={`Xóa ${i.name} khỏi giỏ hàng`}
                            onClick={() => removeItem(i.id)}
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="cart-total">
                      <span>Tổng ({totalCount} sản phẩm)</span>
                      <b>{formatPrice(totalPrice)}</b>
                    </div>
                    <button type="button" className="primary-btn cart-checkout" onClick={handleCheckout}>
                      Thanh toán
                    </button>
                    <div className="cart-total">
                      <span>Tổng ({totalCount} sản phẩm)</span>
                      <b>{formatPrice(totalPrice)}</b>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
        
        {user ? (
          <>
            <div className="user-menu">
              <button type="button" className="user-trigger">
                Xin chào, {user.fullname} ▾
              </button>
              <div className="user-dropdown">
                {user.role !== "admin" && <Link to="/profile">Cập nhật thông tin</Link>}
                <button type="button" onClick={logout}>Đăng xuất</button>
              </div>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="login-link">
              Đăng nhập
            </Link>
            <Link to="/register" className="register-link">
              Đăng ký
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
