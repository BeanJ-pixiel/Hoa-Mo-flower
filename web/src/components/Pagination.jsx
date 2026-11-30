// Phân trang: « 1 … 4 5 6 … 20 »
export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  const nums = new Set([1, pages, page - 1, page, page + 1]);
  const list = [...nums]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  const items = [];
  list.forEach((n, i) => {
    if (i > 0 && n - list[i - 1] > 1) items.push("gap" + n);
    items.push(n);
  });

  return (
    <nav className="pagination" aria-label="Phân trang">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        ‹ Trước
      </button>
      {items.map((it) =>
        typeof it === "string" ? (
          <span key={it} className="page-gap">
            …
          </span>
        ) : (
          <button
            key={it}
            type="button"
            className={it === page ? "active" : ""}
            aria-current={it === page ? "page" : undefined}
            onClick={() => onChange(it)}
          >
            {it}
          </button>
        ),
      )}
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Sau ›
      </button>
    </nav>
  );
}
