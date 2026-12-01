import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  getAdminDashboardStatistics,
} from "../../services/adminService";

import type {
  AdminDashboardStatistics,
} from "../../types/admin";

import "./AdminDashboard.css";

// Màu theo từng loại số liệu, đồng bộ với tông xanh lục của giao diện
const USER_COLORS = ["#0e6b5c", "#5b7cfa", "#f2b441"];
const JOB_COLORS = ["#9aa5b1", "#0e6b5c", "#5b7cfa"];
const APPLICATION_COLORS = [
  "#5b7cfa", // Đã nộp
  "#f2b441", // Đang xem xét
  "#8b6cf6", // Phỏng vấn
  "#0e6b5c", // Được chấp nhận
  "#e5645b", // Bị từ chối
  "#9aa5b1", // Đã rút đơn
];

const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: "1px solid #e3e8ee",
  boxShadow: "0 6px 18px rgba(15, 25, 35, 0.1)",
  fontSize: 13,
};

const AXIS_TICK = { fontSize: 12, fill: "#5b6776" };

// Biểu tượng nhỏ cho các ô chức năng (chỉ để hiển thị)
function MenuIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const MENU_ITEMS: {
  to: string;
  title: string;
  description: string;
  icon: ReactNode;
  wide?: boolean;
}[] = [
  {
    to: "/admin/users",
    title: "Quản lý tài khoản",
    description: "Xem và quản lý tài khoản người dùng",
    icon: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
        <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
      </>
    ),
  },
  {
    to: "/admin/recruiter-requests",
    title: "Duyệt yêu cầu nhà tuyển dụng",
    description: "Xét duyệt các yêu cầu đăng ký nhà tuyển dụng",
    icon: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
        <path d="m16 11 2 2 4-4" />
      </>
    ),
  },
  {
    to: "/admin/jobs",
    title: "Quản lý tin tuyển dụng",
    description: "Theo dõi và kiểm duyệt các tin đã đăng",
    icon: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        <path d="M3 13h18" />
      </>
    ),
  },
  {
    to: "/admin/applications",
    title: "Quản lý hồ sơ ứng tuyển",
    description: "Theo dõi các hồ sơ ứng viên đã nộp",
    wide: true,
    icon: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M9 13h6M9 17h6" />
      </>
    ),
  },
  {
    to: "/admin/deleted-jobs",
    title: "Tin tuyển dụng đã xóa",
    description: "Xem lại các tin tuyển dụng đã bị xóa",
    wide: true,
    icon: (
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
    ),
  },
];

function sumValues(items: { value: number }[]): number {
  return items.reduce((sum, item) => sum + item.value, 0);
}

// Chú giải: chấm màu + tên + số lượng + phần trăm
function ChartLegend({
  items,
  colors,
}: {
  items: { name: string; value: number }[];
  colors: string[];
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <ul className="chart-legend">
      {items.map((item, index) => (
        <li key={item.name}>
          <span
            className="chart-legend-dot"
            style={{ background: colors[index % colors.length] }}
          />
          <span className="chart-legend-name">{item.name}</span>
          <span className="chart-legend-value">{item.value}</span>
          <span className="chart-legend-percent">
            {total > 0 ? Math.round((item.value / total) * 100) : 0}%
          </span>
        </li>
      ))}
    </ul>
  );
}

function AdminDashboard() {
  const [statistics, setStatistics] =
    useState<AdminDashboardStatistics | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStatistics = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminDashboardStatistics();
        setStatistics(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải thống kê tổng quan."
        );
      } finally {
        setLoading(false);
      }
    };

    loadStatistics();
  }, []);

  const userChartData = statistics
    ? [
        { name: "Ứng viên", value: statistics.users.candidates },
        { name: "Nhà tuyển dụng", value: statistics.users.recruiters },
        { name: "Quản trị viên", value: statistics.users.admins },
      ]
    : [];

  const jobChartData = statistics
    ? [
        { name: "Bản nháp", soLuong: statistics.jobs.draft },
        { name: "Đang tuyển", soLuong: statistics.jobs.published },
        { name: "Hoàn thành", soLuong: statistics.jobs.completed },
      ]
    : [];

  const applicationChartData = statistics
    ? [
        { name: "Đã nộp", value: statistics.applications.submitted },
        { name: "Đang xem xét", value: statistics.applications.reviewing },
        { name: "Phỏng vấn", value: statistics.applications.interview },
        { name: "Được chấp nhận", value: statistics.applications.accepted },
        { name: "Bị từ chối", value: statistics.applications.rejected },
        { name: "Đã rút đơn", value: statistics.applications.withdrawn },
      ]
    : [];

  return (
    <main className="admin-dashboard">
      <header className="admin-header">
        <p className="admin-eyebrow">Trang quản trị</p>
        <h1>Tổng quan hệ thống</h1>
        <p className="admin-header-subtitle">
          Quản lý và theo dõi hoạt động của hệ thống tuyển dụng.
        </p>
      </header>

      <section className="admin-section">
        <h2>Chức năng quản trị</h2>

        <nav className="admin-menu" aria-label="Chức năng quản trị">
          {MENU_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`admin-menu-link${
                item.wide ? " admin-menu-link--wide" : ""
              }`}
            >
              <span className="admin-menu-icon">
                <MenuIcon>{item.icon}</MenuIcon>
              </span>
              <span className="admin-menu-text">
                <strong>{item.title}</strong>
                <span>{item.description}</span>
              </span>
            </Link>
          ))}
        </nav>
      </section>

      <section className="admin-section admin-dashboard-statistics">
        <h2>Thống kê tổng quan</h2>

        {loading && (
          <div className="admin-skeleton-wrap" aria-busy="true">
            <span className="visually-hidden" role="status">
              Đang tải dữ liệu thống kê...
            </span>

            <div className="admin-skeleton-row admin-skeleton-row--4">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="admin-skeleton admin-skeleton--card" />
              ))}
            </div>

            <div className="admin-skeleton-row admin-skeleton-row--2">
              {[0, 1].map((item) => (
                <div key={item} className="admin-skeleton admin-skeleton--chart" />
              ))}
            </div>
          </div>
        )}

        {error && (
          <p className="admin-dashboard-error" role="alert">
            {error}
          </p>
        )}

        {statistics && !loading && (
          <>
            <div className="admin-statistics-cards">
              <Link to="/admin/users" className="admin-statistics-card">
                <h3>Tổng tài khoản</h3>
                <p>{statistics.users.total}</p>
              </Link>

              <Link to="/admin/jobs" className="admin-statistics-card">
                <h3>Tin tuyển dụng</h3>
                <p>{statistics.jobs.total}</p>
              </Link>

              <Link to="/admin/applications" className="admin-statistics-card">
                <h3>Hồ sơ ứng tuyển</h3>
                <p>{statistics.applications.total}</p>
              </Link>

              <Link
                to="/admin/recruiter-requests"
                className={`admin-statistics-card${
                  statistics.pending_recruiters > 0
                    ? " admin-statistics-card--pending"
                    : ""
                }`}
              >
                <h3>Yêu cầu nhà tuyển dụng chờ duyệt</h3>
                <p>{statistics.pending_recruiters}</p>
              </Link>
            </div>

            <div className="admin-statistics-charts">
              <section className="admin-chart-card">
                <h2>Cơ cấu tài khoản</h2>

                <div className="admin-chart-body">
                  <div
                    className="admin-donut"
                    role="img"
                    aria-label="Biểu đồ cơ cấu tài khoản, số liệu chi tiết ở chú giải bên dưới"
                  >
                    <ResponsiveContainer width="100%" height={230}>
                      <PieChart>
                        <Pie
                          data={userChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius="62%"
                          outerRadius="92%"
                          paddingAngle={3}
                          stroke="none"
                          label={false}
                        >
                          {userChartData.map((_, index) => (
                            <Cell
                              key={`user-${index}`}
                              fill={USER_COLORS[index % USER_COLORS.length]}
                            />
                          ))}
                        </Pie>

                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="admin-donut-center">
                      <strong>{sumValues(userChartData)}</strong>
                      <span>tài khoản</span>
                    </div>
                  </div>

                  <ChartLegend items={userChartData} colors={USER_COLORS} />
                </div>
              </section>

              <section className="admin-chart-card">
                <h2>Tin tuyển dụng theo trạng thái</h2>

                <div className="admin-chart-body">
                  <div
                    role="img"
                    aria-label="Biểu đồ cột tin tuyển dụng theo trạng thái, số liệu chi tiết ở chú giải bên dưới"
                  >
                    <ResponsiveContainer width="100%" height={230}>
                      <BarChart
                        data={jobChartData}
                        margin={{ top: 24, right: 8, left: -12, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#e3e8ee"
                        />
                        <XAxis
                          dataKey="name"
                          tickLine={false}
                          axisLine={false}
                          tick={AXIS_TICK}
                        />
                        <YAxis
                          allowDecimals={false}
                          tickLine={false}
                          axisLine={false}
                          tick={AXIS_TICK}
                        />
                        <Tooltip
                          contentStyle={TOOLTIP_STYLE}
                          cursor={{ fill: "rgba(14, 107, 92, 0.06)" }}
                        />
                        <Bar
                          dataKey="soLuong"
                          name="Số lượng tin"
                          maxBarSize={56}
                          radius={[6, 6, 0, 0]}
                        >
                          {jobChartData.map((_, index) => (
                            <Cell
                              key={`job-${index}`}
                              fill={JOB_COLORS[index % JOB_COLORS.length]}
                            />
                          ))}
                          <LabelList
                            dataKey="soLuong"
                            position="top"
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              fill: "#1f2a37",
                            }}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <ChartLegend
                    items={jobChartData.map((item) => ({
                      name: item.name,
                      value: item.soLuong,
                    }))}
                    colors={JOB_COLORS}
                  />
                </div>
              </section>

              <section className="admin-chart-card admin-chart-wide">
                <h2>Trạng thái hồ sơ ứng tuyển</h2>

                <div className="admin-chart-body">
                  <div
                    className="admin-donut"
                    role="img"
                    aria-label="Biểu đồ trạng thái hồ sơ ứng tuyển, số liệu chi tiết ở chú giải bên cạnh"
                  >
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={applicationChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius="60%"
                          outerRadius="92%"
                          paddingAngle={2}
                          stroke="none"
                          label={false}
                        >
                          {applicationChartData.map((_, index) => (
                            <Cell
                              key={`application-${index}`}
                              fill={
                                APPLICATION_COLORS[
                                  index % APPLICATION_COLORS.length
                                ]
                              }
                            />
                          ))}
                        </Pie>

                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="admin-donut-center">
                      <strong>{sumValues(applicationChartData)}</strong>
                      <span>hồ sơ</span>
                    </div>
                  </div>

                  <ChartLegend
                    items={applicationChartData}
                    colors={APPLICATION_COLORS}
                  />
                </div>
              </section>
            </div>

            <section className="admin-statistics-extra">
              <h2>Chỉ số cần theo dõi</h2>

              <p className="admin-extra--locked">
                <span>Tài khoản bị khóa</span>
                <strong>{statistics.users.locked}</strong>
              </p>

              <p className="admin-extra--hidden">
                <span>Tin tuyển dụng đang bị ẩn</span>
                <strong>{statistics.jobs.hidden}</strong>
              </p>
            </section>
          </>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;