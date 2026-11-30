import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

// Header dùng chung cho các trang: menu, giỏ hàng (số lượng), tài khoản.
export default function SiteHeader() {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();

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
        <span className="cart-indicator" title="Giỏ hàng">
          🛒 <b>{totalCount}</b>
        </span>
        {user ? (
          <>
            <span className="user-greeting">Xin chào, {user.fullname}</span>
            <button type="button" className="logout-btn" onClick={logout}>
              Đăng xuất
            </button>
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
