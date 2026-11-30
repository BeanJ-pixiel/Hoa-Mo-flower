import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

// Lấy 6 danh mục (kèm số sản phẩm) từ GET /api/products/categories
export default function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { ok, data } = await api("/products/categories");
      if (!ok) throw new Error(data.message);
      setCategories(data.categories || []);
    } catch {
      setError("Không tải được danh mục.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const nameOf = (slug) => categories.find((c) => c.slug === slug)?.name || "";

  return { categories, loading, error, reload: load, nameOf };
}
