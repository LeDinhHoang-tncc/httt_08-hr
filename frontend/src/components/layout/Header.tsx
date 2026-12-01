import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./Header.css";
import heroImage from "../../assets/hero.png";

function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <img className="logo-img" src={heroImage} alt="" />
          <span className="logo-text">HR Recruitment</span>
        </Link>

        <nav className="nav">
          <Link to="/">Trang chủ</Link>
        </nav>

        <div className="auth-buttons">
          {isAuthenticated && user ? (
            <>
              <span className="user-name">
                Xin chào, <strong>{user.full_name}</strong>
              </span>
              <Link to="/account/change-password" className="btn-password">
                Đổi mật khẩu
              </Link>
              {user.role === "candidate" && (
                <Link to="/candidate/dashboard" className="btn-dashboard">
                  Dashboard ứng viên
                </Link>
              )}
              {user.role === "recruiter" && (
                <Link to="/recruiter/dashboard" className="btn-dashboard">
                  Dashboard nhà tuyển dụng
                </Link>
              )}
              {user.role === "admin" && (
                <Link to="/admin/dashboard" className="btn-dashboard">
                  Dashboard Admin
                </Link>
              )}
              <button
                type="button"
                className="btn-logout"
                onClick={handleLogout}
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-login">
                Đăng nhập
              </Link>
              <Link to="/register" className="btn-register">
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;