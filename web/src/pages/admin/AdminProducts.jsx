import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import PageShell from "../../components/PageShell";
import Pagination from "../../components/Pagination";
import ProductForm from "../../components/admin/ProductForm";
import { useAuth } from "../../context/AuthContext";
import useCategories from "../../hooks/useCategories";
import { formatPrice, onImageError } from "../../utils/format";

const PAGE_SIZE = 10;

// Trang quản lý sản phẩm của Admin (Create / Read / Update / Delete).
// Trang này được bọc bởi <RequireAdmin>; mọi API ghi dữ liệu vẫn được Backend kiểm tra quyền lại.
export default function AdminProducts() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { categories, nameOf, reload: reloadCategories } = useCategories();

  const [q, setQ] = useState("");
  const [qInput, setQInput] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ loading: true, error: "", data: null });

  const [modal, setModal] = useState(null); // null | { product } (product = null: thêm mới)
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState(null); // { ok, text }

  const refresh = () => setReloadKey((k) => k + 1);

  // Gọi API kèm token; phiên hết hạn thì đăng xuất, thiếu quyền thì báo lỗi.
  const request = useCallback(
    async (path, options = {}) => {
      const res = await api(path, {
        ...options,
        token: localStorage.getItem("token"),
      });
      if (res.status === 401) {
        logout();
        navigate("/login", { replace: true });
      }
      return res;
    },
    [logout, navigate],
  );

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({ limit: PAGE_SIZE, page, sort: "newest" });
    if (q) qs.set("q", q);
    if (category) qs.set("category", category);

    setState((s) => ({ ...s, loading: true, error: "" }));
    api("/products?" + qs.toString())
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok)
          return setState({
            loading: false,
            error: data.message || "Không tải được danh sách.",
            data: null,
          });
        if (data.page !== page) setPage(data.page); // vừa xóa hết sản phẩm ở trang cuối
        setState({ loading: false, error: "", data });
      })
      .catch(
        () =>
          !cancelled &&
          setState({
            loading: false,
            error: "Không kết nối được tới server.",
            data: null,
          }),
      );
    return () => {
      cancelled = true;
    };
  }, [q, category, page, reloadKey]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(t);
  }, [notice]);

  // Esc đóng hộp thoại
  useEffect(() => {
    if (!modal && !toDelete) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (!saving && !deleting) {
        setModal(null);
        setToDelete(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal, toDelete, saving, deleting]);

  const forbiddenMessage = "Bạn không có quyền thực hiện thao tác này.";

  async function handleSave(payload) {
    setSaving(true);
    setServerErrors({});
    const editing = modal.product;
    try {
      const { ok, status, data } = await request(
        editing ? "/products/" + editing._id : "/products",
        {
          method: editing ? "PUT" : "POST",
          body: payload,
        },
      );
      if (ok) {
        setModal(null);
        setNotice({
          ok: true,
          text: editing ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm mới.",
        });
        if (!editing) {
          setQ("");
          setQInput("");
          setCategory("");
          setPage(1);
        }
        refresh();
        reloadCategories();
      } else if (status === 400 && data.errors) {
        setServerErrors(data.errors);
      } else if (status === 403) {
        setModal(null);
        setNotice({ ok: false, text: forbiddenMessage });
      } else if (status === 404) {
        setModal(null);
        setNotice({ ok: false, text: "Sản phẩm không còn tồn tại." });
        refresh();
      } else if (status !== 401) {
        setServerErrors({ _form: data.message || "Không lưu được sản phẩm." });
      }
    } catch {
      setServerErrors({ _form: "Không kết nối được tới server." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const { ok, status, data } = await request("/products/" + toDelete._id, {
        method: "DELETE",
      });
      if (ok) {
        setNotice({ ok: true, text: `Đã xóa sản phẩm “${toDelete.name}”.` });
        refresh();
        reloadCategories();
      } else if (status === 403) {
        setNotice({ ok: false, text: forbiddenMessage });
      } else if (status === 404) {
        setNotice({ ok: false, text: "Sản phẩm không còn tồn tại." });
        refresh();
      } else if (status !== 401) {
        setNotice({
          ok: false,
          text: data.message || "Không xóa được sản phẩm.",
        });
      }
    } catch {
      setNotice({ ok: false, text: "Không kết nối được tới server." });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  function submitSearch(e) {
    e.preventDefault();
    setPage(1);
    setQ(qInput.trim());
  }

  const { loading, error, data } = state;
  const products = data?.products || [];

  return (
    <PageShell title="Quản lý sản phẩm | Hoa Mơ">
      <section className="admin-page">
        <div className="admin-head">
          <div>
            <p className="eyebrow">KHU VỰC QUẢN TRỊ</p>
            <h1>
              Quản lý <em>sản phẩm</em>
            </h1>
          </div>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              setServerErrors({});
              setModal({ product: null });
            }}
          >
            ＋ Thêm sản phẩm
          </button>
        </div>

        {notice && (
          <p
            className={"form-message " + (notice.ok ? "ok" : "error")}
            role="status"
          >
            {notice.text}
          </p>
        )}

        <div className="admin-toolbar">
          <form className="search-form" onSubmit={submitSearch} role="search">
            <input
              type="search"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Tìm theo tên sản phẩm..."
              aria-label="Tìm sản phẩm"
            />
            <button type="submit" className="outline-btn">
              Tìm
            </button>
          </form>
          <select
            value={category}
            onChange={(e) => {
              setPage(1);
              setCategory(e.target.value);
            }}
            aria-label="Lọc theo danh mục"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="state-box error">
            <p>{error}</p>
            <button type="button" className="primary-btn" onClick={refresh}>
              Thử lại
            </button>
          </div>
        )}

        {!error && loading && !data && (
          <p className="state-box">Đang tải danh sách...</p>
        )}

        {!error && data && products.length === 0 && (
          <div className="state-box">
            <p>
              {q || category
                ? "Không có sản phẩm nào khớp bộ lọc."
                : "Chưa có sản phẩm nào. Hãy thêm sản phẩm đầu tiên!"}
            </p>
          </div>
        )}

        {!error && products.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ảnh</th>
                  <th>Tên sản phẩm</th>
                  <th>Danh mục</th>
                  <th>Giá bán</th>
                  <th>Tồn kho</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <img
                        className="thumb"
                        src={p.image}
                        alt={p.name}
                        onError={onImageError}
                      />
                    </td>
                    <td className="name-cell">
                      <b>{p.name}</b>
                      {p.featured && <span className="badge">Nổi bật</span>}
                    </td>
                    <td>{nameOf(p.category) || p.category}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td
                      className={
                        p.stock <= 0
                          ? "stock-out"
                          : p.stock <= 5
                            ? "stock-low"
                            : ""
                      }
                    >
                      {p.stock <= 0 ? "Hết hàng" : p.stock}
                    </td>
                    <td className="actions-cell">
                      <button
                        type="button"
                        className="outline-btn small"
                        onClick={() => {
                          setServerErrors({});
                          setModal({ product: p });
                        }}
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        className="danger-btn small"
                        onClick={() => setToDelete(p)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && (
          <p className="result-info">
            Tổng cộng <b>{data.total}</b> sản phẩm
          </p>
        )}
        {data && (
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        )}
      </section>

      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) =>
            e.target === e.currentTarget && !saving && setModal(null)
          }
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={modal.product ? "Sửa sản phẩm" : "Thêm sản phẩm"}
          >
            <h2>{modal.product ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}</h2>
            {serverErrors._form && (
              <p className="form-error">{serverErrors._form}</p>
            )}
            <ProductForm
              product={modal.product}
              categories={categories}
              saving={saving}
              serverErrors={serverErrors}
              onSubmit={handleSave}
              onCancel={() => setModal(null)}
            />
          </div>
        </div>
      )}

      {toDelete && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) =>
            e.target === e.currentTarget && !deleting && setToDelete(null)
          }
        >
          <div
            className="modal confirm"
            role="alertdialog"
            aria-modal="true"
            aria-label="Xác nhận xóa"
          >
            <h2>Xóa sản phẩm?</h2>
            <p>
              Bạn có chắc muốn xóa <b>“{toDelete.name}”</b>? Hành động này không
              thể hoàn tác.
            </p>
            <div className="form-actions">
              <button
                type="button"
                className="outline-btn"
                onClick={() => setToDelete(null)}
                disabled={deleting}
              >
                Hủy
              </button>
              <button
                type="button"
                className="danger-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Đang xóa..." : "Xóa sản phẩm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
