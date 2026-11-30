import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import PageShell from "./PageShell";

// Chặn truy cập trang quản trị ở Frontend: hỏi lại server (/auth/me) để biết vai trò thật,
// không tin dữ liệu "user" trong LocalStorage. (Backend vẫn tự kiểm tra quyền ở mọi API quản trị.)
export default function RequireAdmin({ children }) {
  const { user, logout } = useAuth();
  const [status, setStatus] = useState("checking"); // checking | ok | forbidden | login | error

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return setStatus("login");

    let cancelled = false;
    setStatus("checking");
    api("/auth/me", { token })
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          logout();
          return setStatus("login");
        }
        setStatus(["admin", "seller"].includes(data.user?.role) ? "ok" : "forbidden");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (status === "ok") return children;
  if (status === "login") return <Navigate to="/login" replace />;

  return (
    <PageShell title="Quản trị | Hoa Mơ">
      <section className="detail-page">
        {status === "checking" && (
          <p className="state-box">Đang kiểm tra quyền truy cập...</p>
        )}
        {status === "forbidden" && (
          <div className="state-box error">
            <h3>Bạn không có quyền truy cập</h3>
            <p>Khu vực này chỉ dành cho quản trị viên của Hoa Mơ.</p>
            <Link to="/" className="primary-btn">
              Về trang chủ
            </Link>
          </div>
        )}
        {status === "error" && (
          <div className="state-box error">
            <p>Không kết nối được tới server để kiểm tra quyền.</p>
            <button
              type="button"
              className="primary-btn"
              onClick={() => window.location.reload()}
            >
              Thử lại
            </button>
          </div>
        )}
      </section>
    </PageShell>
  );
}
