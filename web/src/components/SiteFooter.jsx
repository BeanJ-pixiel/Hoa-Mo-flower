import { Link } from "react-router-dom";

export default function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <Link to="/" className="logo">
        ✿ Hoa Mơ
      </Link>
      <p>Một bó hoa nhỏ, một niềm vui thật to.</p>
      <p>© 2026 Hoa Mơ · Gửi điều dịu dàng qua những đóa hoa.</p>
    </footer>
  );
}
