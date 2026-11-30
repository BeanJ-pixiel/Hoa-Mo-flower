import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import PageShell from "../components/PageShell";
import ProductCard from "../components/ProductCard";
import useCategories from "../hooks/useCategories";
import { COLOR_CLASSES, onImageError } from "../utils/format";

export default function Home() {
  const {
    categories,
    loading: catLoading,
    error: catError,
    reload: reloadCategories,
    nameOf,
  } = useCategories();
  const [featured, setFeatured] = useState({
    loading: true,
    error: "",
    products: [],
  });
  const [reloadKey, setReloadKey] = useState(0);

  // Sản phẩm nổi bật lấy từ database (GET /api/products?featured=true)
  useEffect(() => {
    let cancelled = false;
    setFeatured((f) => ({ ...f, loading: true, error: "" }));
    api("/products?featured=true&limit=3")
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (ok)
          setFeatured({ loading: false, error: "", products: data.products });
        else
          setFeatured({
            loading: false,
            error: "Không tải được sản phẩm nổi bật.",
            products: [],
          });
      })
      .catch(
        () =>
          !cancelled &&
          setFeatured({
            loading: false,
            error: "Không kết nối được tới server.",
            products: [],
          }),
      );
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <PageShell title="Hoa Mơ | Tiệm hoa dịu dàng">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">A LITTLE FLOWER, A LITTLE JOY</p>
          <h1>
            Mỗi đóa hoa
            <br />
            là một lời <em>yêu thương.</em>
          </h1>
          <p className="hero-description">
            Những bó hoa xinh xắn được gửi gắm bằng cả sự dịu dàng, dành riêng
            cho những khoảnh khắc đáng nhớ của bạn.
          </p>
          <Link to="/products" className="primary-btn">
            Khám phá hoa <span>→</span>
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="/images/hoa-banner.jpg"
            alt="Bó hoa tươi Hoa Mơ"
            className="hero-flower"
          />
          <span className="flower-decoration decoration-one">✿</span>
          <span className="flower-decoration decoration-two">♡</span>
          <p className="image-caption">
            Gửi một chút dịu dàng đến người thương
          </p>
        </div>
      </section>

      <section className="categories">
        <div className="section-heading">
          <p className="eyebrow">CHỌN THEO CẢM XÚC</p>
          <h2>
            Hoa dành cho <em>mọi dịp</em>
          </h2>
        </div>

        {catLoading && <p className="home-message">Đang tải danh mục...</p>}
        {catError && (
          <p className="home-message">
            {catError}{" "}
            <button
              type="button"
              className="link-btn"
              onClick={reloadCategories}
            >
              Thử lại
            </button>
          </p>
        )}

        <div className="category-list">
          {categories.map((c) => (
            <Link
              to={"/products?category=" + c.slug}
              className="category-card"
              key={c.slug}
            >
              <img src={c.image} alt={c.name} onError={onImageError} />
              <h3>{c.name}</h3>
              <p>{c.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="products" id="products">
        <div className="section-heading">
          <p className="eyebrow">ĐƯỢC YÊU THÍCH NHẤT</p>
          <h2>
            Những đóa hoa <em>nổi bật</em>
          </h2>
          <p>Gợi ý nhỏ cho những điều bạn muốn nói.</p>
        </div>

        {featured.loading && (
          <p className="home-message">Đang tải sản phẩm...</p>
        )}
        {featured.error && (
          <p className="home-message">
            {featured.error}{" "}
            <button
              type="button"
              className="link-btn"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              Thử lại
            </button>
          </p>
        )}
        {!featured.loading &&
          !featured.error &&
          featured.products.length === 0 && (
            <p className="home-message">
              Hoa Mơ sẽ sớm cập nhật những đóa hoa nổi bật. Bạn xem thêm trong
              mục Sản phẩm nhé!
            </p>
          )}

        <div className="product-list">
          {featured.products.map((p, i) => (
            <ProductCard
              key={p._id}
              product={p}
              categoryName={nameOf(p.category)}
              colorClass={COLOR_CLASSES[i % COLOR_CLASSES.length]}
              from="/"
            />
          ))}
        </div>

        <p className="see-all">
          <Link to="/products" className="primary-btn">
            Xem tất cả sản phẩm →
          </Link>
        </p>
      </section>

      <section className="about" id="about">
        <img
          src="/images/hoa-banner.jpg"
          alt="Bó hoa tươi Hoa Mơ"
          className="hero-flower"
        />
        <div>
          <p className="eyebrow">ĐÔI ĐIỀU VỀ HOA MƠ</p>
          <h2>
            Trao hoa nhỏ,
            <br />
            <em>gửi yêu thương lớn.</em>
          </h2>
          <p>
            Hoa Mơ mong muốn giúp bạn tìm được món quà phù hợp để gửi lời chúc,
            lời cảm ơn và những tình cảm chân thành đến người mình yêu quý.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
