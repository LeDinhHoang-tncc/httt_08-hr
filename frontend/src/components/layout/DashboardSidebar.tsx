import { NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./DashboardSidebar.css";

function DashboardSidebar() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <aside className="dash-sidebar">
      {user.role === "candidate" && (
        <nav className="dash-nav" aria-label="Ứng viên">
            <h3 className="dash-nav-title">Ứng viên</h3>
            <NavLink to="/candidate/dashboard" end>
                Tổng quan
            </NavLink>
        </nav>
      )}

      {user.role === "recruiter" && (
        <nav className="dash-nav" aria-label="Nhà tuyển dụng">
            <h3 className="dash-nav-title">Nhà tuyển dụng</h3>
            <NavLink to="/recruiter/dashboard" end>
                Tổng quan
            </NavLink>
            <NavLink to="/recruiter/jobs">
                Quản lý tin tuyển dụng
            </NavLink>
            <NavLink to="/recruiter/interviews">
                Quản lý phỏng vấn
            </NavLink>
        </nav>
      )}

      {user.role === "admin" && (
        <nav className="dash-nav" aria-label="Quản trị viên">
          <h3 className="dash-nav-title">Quản trị viên</h3>
          <NavLink to="/admin/dashboard" end>
            Tổng quan
          </NavLink>
          <NavLink to="/admin/users">
            Quản lý người dùng
          </NavLink>
          <NavLink to="/admin/recruiter-requests">
            Yêu cầu quyền nhà tuyển dụng
          </NavLink>
          <NavLink to="/admin/jobs">
            Quản lý tin tuyển dụng
          </NavLink>
          <NavLink to="/admin/deleted-jobs">
            Tin tuyển dụng đã xóa
          </NavLink>
          <NavLink to="/admin/applications">
            Quản lý hồ sơ ứng tuyển
          </NavLink>
        </nav>
      )}
    </aside>
  );
}

export default DashboardSidebar;