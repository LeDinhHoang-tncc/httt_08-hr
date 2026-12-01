import { Outlet } from "react-router-dom";
import DashboardHeader from "../components/layout/DashboardHeader";
import DashboardSidebar from "../components/layout/DashboardSidebar";
import "./DashboardLayout.css";

function DashboardLayout() {
  return (
    <div className="dash-layout">
      <DashboardHeader />

      <div className="dash-body">
        <DashboardSidebar />

        <main className="dash-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;