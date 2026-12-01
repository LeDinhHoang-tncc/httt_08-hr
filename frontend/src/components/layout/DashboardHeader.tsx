import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./DashboardHeader.css";

function DashboardHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="dash-header">
      <div className="dash-header-inner">
        <Link to="/" className="dash-logo">
          HR Recruitment
        </Link>

        {user && (
          <div className="dash-user">
            <span className="dash-avatar" aria-hidden="true">
              {user.full_name?.trim().charAt(0).toUpperCase()}
            </span>
            <span className="dash-user-name">
              Xin chào, <strong>{user.full_name}</strong>
            </span>

            <Link to="/account/change-password" className="dash-link">
              Đổi mật khẩu
            </Link>

            <button
              type="button"
              className="dash-logout"
              onClick={handleLogout}
            >
              Đăng xuất
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default DashboardHeader;