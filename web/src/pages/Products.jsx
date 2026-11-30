import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import PageShell from "../components/PageShell";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import useCategories from "../hooks/useCategories";
import { COLOR_CLASSES, onImageError } from "../utils/format";

const PAGE_SIZE = 9;
const SORT_OPTIONS = [
  { value: "newest", label: "Mới nhất" },
  { value: "price_asc", label: "Giá tăng dần" },
  { value: "price_desc", label: "Giá giảm dần" },
];
const PRICE_PRESETS = [
  { label: "Dưới 300.000đ", min: "", max: "300000" },
  { label: "300.000đ – 500.000đ", min: "300000", max: "500000" },
  { label: "Trên 500.000đ", min: "500000", max: "" },
];

// Trang danh sách sản phẩm. Toàn bộ bộ lọc nằm trên URL (?q=&category=&min=&max=&sort=&page=)
// nên có thể chia sẻ link, nút Back của trình duyệt hoạt động đúng.
export default function Products() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const min = params.get("min") || "";
  const max = params.get("max") || "";
  const sort = SORT_OPTIONS.some((s) => s.value === params.get("sort"))
    ? params.get("sort")
    : "newest";
  const page = Math.max(parseInt(params.get("page"), 10) || 1, 1);

  const { categories, nameOf } = useCategories();
  const [qInput, setQInput] = useState(q);
  const [minInput, setMinInput] = useState(min);
  const [maxInput, setMaxInput] = useState(max);
  const [priceError, setPriceError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ loading: true, error: "", data: null });

  // Đồng bộ ô nhập với URL (khi bấm Back, "Xóa bộ lọc"...)
  useEffect(() => {
    setQInput(q);
    setMinInput(min);
    setMaxInput(max);
    setPriceError("");
  }, [q, min, max]);

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({ limit: PAGE_SIZE, page, sort });
    if (q) qs.set("q", q);
    if (category) qs.set("category", category);
    if (min) qs.set("minPrice", min);
    if (max) qs.set("maxPrice", max);

    setState((s) => ({ ...s, loading: true, error: "" }));
    api("/products?" + qs.toString())
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok)
          setState({
            loading: false,
            error: data.message || "Không tải được sản phẩm.",
            data: null,
          });
        else setState({ loading: false, error: "", data });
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
  }, [q, category, min, max, sort, page, reloadKey]);

  function update(patch, keepPage = false) {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      const isDefault =
        value === "" ||
        value == null ||
        (key === "sort" && value === "newest") ||
        (key === "page" && value === 1);
      if (isDefault) next.delete(key);
      else next.set(key, String(value));
    });
    if (!keepPage) next.delete("page");
    setParams(next);
  }

  function submitSearch(e) {
    e.preventDefault();
    update({ q: qInput.trim() });
  }

  function applyPrice(e) {
    e?.preventDefault();
    const lo = minInput.trim();
    const hi = maxInput.trim();
    const valid = (v) =>
      v === "" || (/^\d+$/.test(v) && Number(v) <= 100000000);
    if (!valid(lo) || !valid(hi))
      return setPriceError("Giá phải là số nguyên không âm.");
    if (lo !== "" && hi !== "" && Number(lo) > Number(hi))
      return setPriceError("Giá thấp nhất không được lớn hơn giá cao nhất.");
    setPriceError("");
    update({ min: lo, max: hi });
  }

  function goToPage(n) {
    update({ page: n }, true);
    document
      .getElementById("shop-results")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const hasFilter = !!(q || category || min || max);
  const totalAll = categories.reduce((sum, c) => sum + c.count, 0);
  const qsNow = params.toString();
  const listUrl = "/products" + (qsNow ? "?" + qsNow : "");
  const { loading, error, data } = state;
  const { user } = useAuth();
  const products = data?.products || [];

  return (
    <PageShell title="Sản phẩm | Hoa Mơ">
      <section className="shop-hero">
        <p className="eyebrow">BỘ SƯU TẬP HOA MƠ</p>
        <h1>
          Chọn <em>đóa hoa</em> dành cho bạn
        </h1>
        {user?.role === "seller" && (
        <Link to="/admin/products" className="primary-btn">+ Thêm sản phẩm</Link>
        )}
        <form className="search-form" onSubmit={submitSearch} role="search">
          <input
            type="search"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="Tìm hoa theo tên, ví dụ: hồng, tulip..."
            aria-label="Tìm kiếm sản phẩm"
            maxLength={100}
          />
          <button type="submit" className="primary-btn">
            Tìm kiếm
          </button>
        </form>
      </section>

      <section className="shop-section">
        <div
          className="shop-categories"
          role="tablist"
          aria-label="Danh mục hoa"
        >
          <button
            type="button"
            className={"shop-cat" + (!category ? " active" : "")}
            onClick={() => update({ category: "" })}
          >
            <span className="cat-thumb cat-all">✿</span>
            <span className="cat-name">Tất cả</span>
            <span className="cat-count">{totalAll}</span>
          </button>
          {categories.map((c) => (
            <button
              type="button"
              key={c.slug}
              className={"shop-cat" + (category === c.slug ? " active" : "")}
              onClick={() => update({ category: c.slug })}
            >
              <img
                className="cat-thumb"
                src={c.image}
                alt=""
                onError={onImageError}
              />
              <span className="cat-name">{c.name}</span>
              <span className="cat-count">{c.count}</span>
            </button>
          ))}
        </div>

        <div className="shop-toolbar">
          <form className="price-filter" onSubmit={applyPrice}>
            <label>
              Giá từ
              <input
                type="number"
                min="0"
                inputMode="numeric"
                placeholder="0"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
              />
            </label>
            <label>
              đến
              <input
                type="number"
                min="0"
                inputMode="numeric"
                placeholder="Không giới hạn"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
              />
            </label>
            <button type="submit" className="outline-btn">
              Áp dụng
            </button>
          </form>

          <label className="sort-box">
            Sắp xếp
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value })}
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="price-presets">
          {PRICE_PRESETS.map((p) => (
            <button
              type="button"
              key={p.label}
              className={
                "chip" + (min === p.min && max === p.max ? " active" : "")
              }
              onClick={() => update({ min: p.min, max: p.max })}
            >
              {p.label}
            </button>
          ))}
          {hasFilter && (
            <button
              type="button"
              className="chip clear"
              onClick={() => setParams(new URLSearchParams())}
            >
              ✕ Xóa bộ lọc
            </button>
          )}
        </div>
        {priceError && <p className="form-error">{priceError}</p>}

        <p className="result-info" id="shop-results" aria-live="polite">
          {loading && !data
            ? "Đang tải sản phẩm..."
            : data && (
                <>
                  Tìm thấy <b>{data.total}</b> sản phẩm
                  {category && nameOf(category) && (
                    <>
                      {" "}
                      trong <b>{nameOf(category)}</b>
                    </>
                  )}
                  {q && (
                    <>
                      {" "}
                      cho từ khóa “<b>{q}</b>”
                    </>
                  )}
                </>
              )}
        </p>

        {error && (
          <div className="state-box error">
            <p>{error}</p>
            <button
              type="button"
              className="primary-btn"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              Thử lại
            </button>
          </div>
        )}

        {!error && data && products.length === 0 && (
          <div className="state-box">
            <p className="state-icon">✿</p>
            {hasFilter ? (
              <>
                <h3>Không tìm thấy sản phẩm phù hợp</h3>
                <p>Hãy thử đổi từ khóa, danh mục hoặc khoảng giá khác nhé.</p>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => setParams(new URLSearchParams())}
                >
                  Xem tất cả sản phẩm
                </button>
              </>
            ) : (
              <>
                <h3>Cửa hàng chưa có sản phẩm nào</h3>
                <p>
                  Hoa Mơ sẽ sớm cập nhật những đóa hoa mới. Bạn quay lại sau
                  nhé!
                </p>
              </>
            )}
          </div>
        )}

        {!error && products.length > 0 && (
          <div className={"shop-grid" + (loading ? " loading" : "")}>
            {products.map((p, i) => (
              <ProductCard
                key={p._id}
                product={p}
                categoryName={nameOf(p.category)}
                colorClass={COLOR_CLASSES[i % COLOR_CLASSES.length]}
                from={listUrl}
              />
            ))}
          </div>
        )}

        {!error && data && (
          <Pagination page={data.page} pages={data.pages} onChange={goToPage} />
        )}
      </section>
    </PageShell>
  );
}
