import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

import { getManagedJobs } from "../../services/jobService";
import {
  getReceivedApplications,
  type ApplicationStatus,
} from "../../services/applicationService";

import type { Job } from "../../types/job";

import "./RecruiterDashboard.css";


interface DashboardStats {
  totalJobs: number;
  publishedJobs: number;
  draftJobs: number;
  completedJobs: number;
  hiddenJobs: number;

  totalApplications: number;
  submittedApplications: number;
  reviewingApplications: number;
  interviewApplications: number;
  acceptedApplications: number;
  rejectedApplications: number;
  withdrawnApplications: number;
}

const initialStats: DashboardStats = {
  totalJobs: 0,
  publishedJobs: 0,
  draftJobs: 0,
  completedJobs: 0,
  hiddenJobs: 0,

  totalApplications: 0,
  submittedApplications: 0,
  reviewingApplications: 0,
  interviewApplications: 0,
  acceptedApplications: 0,
  rejectedApplications: 0,
  withdrawnApplications: 0,
};

const applicationStatuses: ApplicationStatus[] = [
  "submitted",
  "reviewing",
  "interview",
  "accepted",
  "rejected",
  "withdrawn",
];

// Biểu tượng nhỏ cho các thẻ "Truy cập nhanh" (chỉ để hiển thị)
function ActionIcon({ children }: { children: ReactNode }) {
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

function RecruiterDashboard() {
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        // Lấy toàn bộ tin tuyển dụng theo từng trang
        const jobs: Job[] = [];
        let page = 1;

        while (true) {
          const currentJobs = await getManagedJobs({
            page,
            pageSize: 100,
          });

          jobs.push(...currentJobs);

          if (currentJobs.length < 100) {
            break;
          }

          page++;
        }

        // Lấy tổng số hồ sơ và số lượng theo từng trạng thái
        const [allApplications, ...applicationResults] =
          await Promise.all([
            getReceivedApplications({
              page: 1,
              pageSize: 1,
            }),
            ...applicationStatuses.map((status) =>
              getReceivedApplications({
                applicationStatus: status,
                page: 1,
                pageSize: 1,
              })
            ),
          ]);

        const applicationCounts = Object.fromEntries(
          applicationStatuses.map((status, index) => [
            status,
            applicationResults[index].total,
          ])
        );

        const newStats: DashboardStats = {
          totalJobs: jobs.length,
          publishedJobs: jobs.filter(
            (job) => job.status === "published"
          ).length,
          draftJobs: jobs.filter(
            (job) => job.status === "draft"
          ).length,
          completedJobs: jobs.filter(
            (job) => job.status === "completed"
          ).length,
          hiddenJobs: jobs.filter((job) => job.is_hidden).length,

          totalApplications: allApplications.total,
          submittedApplications: applicationCounts.submitted,
          reviewingApplications: applicationCounts.reviewing,
          interviewApplications: applicationCounts.interview,
          acceptedApplications: applicationCounts.accepted,
          rejectedApplications: applicationCounts.rejected,
          withdrawnApplications: applicationCounts.withdrawn,
        };

        if (!cancelled) {
          setStats(newStats);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Không thể tải dữ liệu thống kê."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  // Khung xương: giữ đúng bố cục trang để không bị giật khi dữ liệu về
  if (loading) {
    return (
      <main className="recruiter-dashboard recruiter-dashboard--loading" aria-busy="true">
        <span className="visually-hidden" role="status">
          Đang tải dữ liệu thống kê...
        </span>

        <div className="dashboard-skeleton dashboard-skeleton--header" />

        <div className="dashboard-skeleton-row dashboard-skeleton-row--3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="dashboard-skeleton dashboard-skeleton--action" />
          ))}
        </div>

        <div className="dashboard-skeleton-row dashboard-skeleton-row--4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="dashboard-skeleton dashboard-skeleton--card" />
          ))}
        </div>

        <div className="dashboard-skeleton-row dashboard-skeleton-row--6">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="dashboard-skeleton dashboard-skeleton--card" />
          ))}
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="recruiter-dashboard">
        <p className="error-message" role="alert">{error}</p>
      </main>
    );
  }

  return (
    <main className="recruiter-dashboard">
      <header className="dashboard-header">
        <div className="dashboard-header-text">
          <p className="dashboard-eyebrow">Trang nhà tuyển dụng</p>
          <h1>Tổng quan tuyển dụng</h1>
          <p className="dashboard-greeting">
            Xin chào{user?.full_name ? `, ${user.full_name}` : ""}! Theo dõi
            tình hình tuyển dụng của bạn.
          </p>
        </div>

        {user?.email && (
          <p className="dashboard-email">Email: {user.email}</p>
        )}
      </header>

      <section className="dashboard-section">
        <h2>Truy cập nhanh</h2>

        <div className="dashboard-actions">
          <Link className="dashboard-action" to="/recruiter/jobs">
            <span className="dashboard-action-icon">
              <ActionIcon>
                <rect x="3" y="7" width="18" height="13" rx="2" />
                <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
                <path d="M3 13h18" />
              </ActionIcon>
            </span>
            <span className="dashboard-action-text">
              <strong>Quản lý tin tuyển dụng</strong>
              <span>Xem, chỉnh sửa và theo dõi các tin đã đăng</span>
            </span>
          </Link>

          <Link
            className="dashboard-action dashboard-action--primary"
            to="/recruiter/jobs/create"
          >
            <span className="dashboard-action-icon">
              <ActionIcon>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v8M8 12h8" />
              </ActionIcon>
            </span>
            <span className="dashboard-action-text">
              <strong>Tạo tin tuyển dụng</strong>
              <span>Đăng tin mới hoặc lưu bản nháp</span>
            </span>
          </Link>

          <Link className="dashboard-action" to="/recruiter/interviews">
            <span className="dashboard-action-icon">
              <ActionIcon>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </ActionIcon>
            </span>
            <span className="dashboard-action-text">
              <strong>Quản lý lịch phỏng vấn</strong>
              <span>Lên lịch và đánh giá ứng viên</span>
            </span>
          </Link>
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Thống kê tin tuyển dụng</h2>

        <div className="dashboard-stats dashboard-stats--jobs">
          <div className="stat-card stat-card--total">
            <h3>Tổng số tin</h3>
            <p>{stats.totalJobs}</p>
          </div>

          <div className="stat-card stat-card--published">
            <h3>Đang tuyển dụng</h3>
            <p>{stats.publishedJobs}</p>
          </div>

          <div className="stat-card stat-card--draft">
            <h3>Bản nháp</h3>
            <p>{stats.draftJobs}</p>
          </div>

          <div className="stat-card stat-card--completed">
            <h3>Đã kết thúc</h3>
            <p>{stats.completedJobs}</p>
          </div>

          <div className="stat-card stat-card--hidden">
            <h3>Đang bị ẩn</h3>
            <p>{stats.hiddenJobs}</p>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Thống kê hồ sơ ứng tuyển</h2>

        <div className="dashboard-stats dashboard-stats--applications">
          <div className="stat-card stat-card--total">
            <h3>Tổng hồ sơ</h3>
            <p>{stats.totalApplications}</p>
          </div>

          <div className="stat-card stat-card--submitted">
            <h3>Đã nộp</h3>
            <p>{stats.submittedApplications}</p>
          </div>

          <div className="stat-card stat-card--reviewing">
            <h3>Đang xem xét</h3>
            <p>{stats.reviewingApplications}</p>
          </div>

          <div className="stat-card stat-card--interview">
            <h3>Phỏng vấn</h3>
            <p>{stats.interviewApplications}</p>
          </div>

          <div className="stat-card stat-card--accepted">
            <h3>Được chấp nhận</h3>
            <p>{stats.acceptedApplications}</p>
          </div>

          <div className="stat-card stat-card--rejected">
            <h3>Bị từ chối</h3>
            <p>{stats.rejectedApplications}</p>
          </div>

          <div className="stat-card stat-card--withdrawn">
            <h3>Đã rút đơn</h3>
            <p>{stats.withdrawnApplications}</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default RecruiterDashboard;