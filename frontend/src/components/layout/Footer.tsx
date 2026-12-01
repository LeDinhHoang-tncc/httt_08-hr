import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-brand">HR Recruitment</p>
        <p className="footer-tagline">
          Hệ thống quản lý tuyển dụng nhân sự
        </p>
        <p className="footer-copy">
          © {new Date().getFullYear()} HR Recruitment. Bảo lưu mọi quyền.
        </p>
      </div>
    </footer>
  );
}

export default Footer;