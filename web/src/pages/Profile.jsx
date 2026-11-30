import { useState } from "react";
import { Navigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import PageShell from "../components/PageShell";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ fullname: user?.fullname || "", phone: user?.phone || "" });
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [saving, setSaving] = useState(false);

  if (!user) return <Navigate to="/login" replace />;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const show = (text, type = "error") => setMsg({ text, type });

  async function handleSubmit(e) {
    e.preventDefault();
    const body = { fullname: form.fullname.trim(), phone: form.phone.trim() };
    if (body.fullname.length < 2) return show("Họ và tên phải từ 2 ký tự trở lên.");
    if (!/^[0-9]{9,11}$/.test(body.phone)) return show("Số điện thoại cần có từ 9 đến 11 chữ số.");

    setSaving(true);
    try {
      const { ok, data } = await api("/auth/me", {
        method: "PUT",
        body,
        token: localStorage.getItem("token"),
      });
      if (!ok) return show(data.message || "Cập nhật thất bại.");
      updateUser(data.user);
      show("Đã cập nhật thông tin.", "ok");
    } catch {
      show("Không kết nối được tới server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageShell title="Cập nhật thông tin | Hoa Mơ">
      <section className="admin-page">
        <div className="admin-head">
          <h1>Cập nhật thông tin</h1>
        </div>
        <form className="product-form" onSubmit={handleSubmit} style={{ maxWidth: 520 }} noValidate>
          <div className="form-group">
            <label htmlFor="pr-email">Email (không thể thay đổi)</label>
            <input id="pr-email" value={user.email} disabled readOnly />
          </div>
          <div className="form-group">
            <label htmlFor="pr-fullname">Họ và tên</label>
            <input id="pr-fullname" value={form.fullname} onChange={set("fullname")} maxLength={60} />
          </div>
          <div className="form-group">
            <label htmlFor="pr-phone">Số điện thoại</label>
            <input id="pr-phone" value={form.phone} onChange={set("phone")} inputMode="numeric" maxLength={11} />
          </div>
          {msg.text && <p className={"form-message " + msg.type}>{msg.text}</p>}
          <div className="form-actions">
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </section>
    </PageShell>
  );
}