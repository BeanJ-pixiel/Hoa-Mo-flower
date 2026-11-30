import usePageStyle from "../hooks/usePageStyle";
import siteCss from "../styles/site";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

// Khung chung: nạp CSS + Header + Footer, nội dung trang nằm trong <main>.
export default function PageShell({ title, className = "", children }) {
  usePageStyle(siteCss, title);
  return (
    <>
      <SiteHeader />
      <main className={className}>{children}</main>
      <SiteFooter />
    </>
  );
}
