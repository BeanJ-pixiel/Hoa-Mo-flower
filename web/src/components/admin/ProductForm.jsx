import { useState } from "react";
import { LOCAL_IMAGES, onImageError } from "../../utils/format";
import { API_URL } from "../../api";

const EMPTY = { name: "", category: "", price: "", stock: "0", image: "", label: "", featured: false, description: "" };
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// Kiểm tra dữ liệu ở Frontend (Backend kiểm tra lại độc lập).
export function validateProductForm(f) {
  const errors = {};
  const image = f.image.trim();
  const len = (s) => s.trim().length;
  const isInt = (v, max) => /^\d+$/.test(String(v).trim()) && Number(v) <= max;

  if (len(f.name) < 2 || len(f.name) > 120) errors.name = "Tên sản phẩm phải từ 2 đến 120 ký tự.";
  if (!f.category) errors.category = "Vui lòng chọn danh mục.";
  if (!isInt(f.price, 100000000)) errors.price = "Giá bán phải là số nguyên từ 0 đến 100.000.000đ.";
  if (!isInt(f.stock, 100000)) errors.stock = "Tồn kho phải là số nguyên từ 0 đến 100.000.";
  if (!image) errors.image = "Vui lòng nhập hoặc chọn hình ảnh.";
  else if (!/^(\/images\/[\w\-./]+|https?:\/\/\S+)$/i.test(image) || image.includes(".."))
    errors.image = "Ảnh phải có dạng /images/ten-anh.jpg hoặc link http(s).";
  if (len(f.label) > 30) errors.label = "Nhãn tối đa 30 ký tự.";
  if (len(f.description) > 2000) errors.description = "Mô tả tối đa 2000 ký tự.";
  return errors;
}

// Biến sản phẩm từ server thành dữ liệu form (số chuyển thành chuỗi để gõ trong ô input).
const toForm = (p) =>
  p
    ? {
        ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, p[k] ?? EMPTY[k]])),
        price: String(p.price),
        stock: String(p.stock),
      }
    : EMPTY;

// Một nhóm "nhãn + ô nhập + lỗi"
const Group = ({ id, label, error, children }) => (
  <div className="form-group">
    <label htmlFor={id}>{label}</label>
    {children}
    {error && <p className="form-error">{error}</p>}
  </div>
);

// Form thêm / sửa sản phẩm. product = null => thêm mới.
export default function ProductForm({ product, categories, saving, serverErrors = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => toForm(product));
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const shown = { ...serverErrors, ...errors };

  const update = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };
  const set = (key) => (e) => update(key, e.target.type === "checkbox" ? e.target.checked : e.target.value);
  const bind = (key, id = key) => ({ id: "pf-" + id, value: form[key], onChange: set(key) });

  async function handleFile(e) {
    const file = e.target.files[0];
    e.target.value = ""; // cho phép chọn lại cùng một file
    if (!file) return;
    const fail = (msg) => setErrors((er) => ({ ...er, image: msg }));
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return fail("Chỉ nhận ảnh JPG, PNG hoặc WebP.");
    if (file.size > MAX_IMAGE_SIZE) return fail("Ảnh tối đa 5MB.");

    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch(API_URL + "/upload", {
        method: "POST",
        headers: { Authorization: "Bearer " + localStorage.getItem("token") }, // không tự đặt Content-Type
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) update("image", data.url);
      else fail(data.message || "Tải ảnh thất bại.");
    } catch {
      fail("Không kết nối được tới server.");
    } finally {
      setUploading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validateProductForm(form);
    if (Object.keys(found).length) return setErrors(found);
    onSubmit({
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image.trim(),
      label: form.label.trim(),
      description: form.description.trim(),
    });
  }

  return (
    <form className="product-form" onSubmit={handleSubmit} noValidate>
      <Group id="pf-name" label="Tên sản phẩm *" error={shown.name}>
        <input {...bind("name")} maxLength={120} placeholder="Ví dụ: Bó hồng yêu thương" />
      </Group>

      <div className="form-row">
        <Group id="pf-category" label="Danh mục *" error={shown.category}>
          <select {...bind("category")}>
            <option value="">— Chọn danh mục —</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </Group>
        {[
          ["price", "Giá bán (đ) *", "350000"],
          ["stock", "Tồn kho *"],
        ].map(([key, label, placeholder]) => (
          <Group key={key} id={"pf-" + key} label={label} error={shown[key]}>
            <input {...bind(key)} type="number" min="0" step="1" inputMode="numeric" placeholder={placeholder} />
          </Group>
        ))}
      </div>

      <div className="form-group">
        <label htmlFor="pf-image">Hình ảnh *</label>
        <input {...bind("image")} placeholder="/images/hoa-hong.jpg hoặc https://..." />
        <label className="outline-btn" style={{ display: "inline-block", cursor: "pointer", marginTop: 8 }}>
          {uploading ? "Đang tải ảnh..." : "📁 Chọn ảnh từ máy"}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} disabled={uploading} hidden />
        </label>
        {shown.image && <p className="form-error">{shown.image}</p>}
        <div className="image-picker">
          {LOCAL_IMAGES.map((src) => (
            <button
              type="button"
              key={src}
              className={form.image === src ? "active" : ""}
              title={src}
              onClick={() => update("image", src)}
            >
              <img src={src} alt={src} />
            </button>
          ))}
        </div>
        {form.image.trim() && !shown.image && (
          <div className="image-preview">
            <img src={form.image.trim()} alt="Xem trước" onError={onImageError} />
            <span>Xem trước</span>
          </div>
        )}
      </div>

      <div className="form-row">
        <Group id="pf-label" label="Nhãn (tuỳ chọn)" error={shown.label}>
          <input {...bind("label")} maxLength={30} placeholder="Bán chạy, Mới..." />
        </Group>
        <label className="check-row" htmlFor="pf-featured">
          <input id="pf-featured" type="checkbox" checked={form.featured} onChange={set("featured")} />
          Hiển thị ở mục “nổi bật” trang chủ
        </label>
      </div>

      <Group id="pf-desc" label="Mô tả" error={shown.description}>
        <textarea {...bind("description", "desc")} rows={4} maxLength={2000} placeholder="Giới thiệu ngắn về bó hoa..." />
      </Group>

      <div className="form-actions">
        <button type="button" className="outline-btn" onClick={onCancel} disabled={saving}>
          Hủy
        </button>
        <button type="submit" className="primary-btn" disabled={saving || uploading}>
          {saving ? "Đang lưu..." : product ? "Lưu thay đổi" : "Thêm sản phẩm"}
        </button>
      </div>
    </form>
  );
}