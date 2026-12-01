import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getDeletedJobs,
  restoreDeletedJob,
} from "../../services/jobService";
import type { Job } from "../../types/job";
import ConfirmDialog from "../../components/common/ConfirmDialog";

import "./AdminDeletedJobs.css";

// Nhãn hiển thị cho trạng thái tin; giá trị lạ sẽ hiển thị nguyên văn.
const JOB_STATUS_LABEL: Record<string, string> = {
  draft: "Bản nháp",
  published: "Đang tuyển",
  completed: "Đã hoàn thành",
};

const JOB_STATUS_TONE: Record<string, string> = {
  draft: "neutral",
  published: "success",
  completed: "info",
};

function AdminDeletedJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");

  // Tin đang chờ người dùng xác nhận khôi phục
  const [pendingRestore, setPendingRestore] = useState<Job | null>(null);

  const loadJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getDeletedJobs({
        keyword: keyword || undefined,
        page: 1,
        pageSize: 100,
      });

      setJobs(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách tin đã xóa."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (job: Job) => {
  try {
    setError("");

    await restoreDeletedJob(job.id);

    setJobs((prev) =>
      prev.filter((item) => item.id !== job.id)
    );
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Không thể khôi phục tin tuyển dụng."
    );
  }
};

  useEffect(() => {
    loadJobs();
  }, []);

  const handleConfirmRestore = async () => {
    if (!pendingRestore) return;

    const job = pendingRestore;
    setPendingRestore(null);

    await handleRestore(job);
  };

  return (
    <main className="admin-deleted-jobs">
      <Link to="/admin/dashboard" className="btn-back-dashboard">
        ← Quay về Dashboard Admin
      </Link>

      <header className="page-header">
        <h1>Tin tuyển dụng đã xóa</h1>
        <p className="page-subtitle">
          Xem lại các tin đã bị xóa và khôi phục khi cần.
        </p>
      </header>

      {error && (
        <div className="page-alert" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="admin-deleted-job-filters">
        <input
          type="text"
          placeholder="Tìm theo tên công việc..."
          aria-label="Tìm theo tên công việc"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />

        <button type="button" onClick={loadJobs}>
          Tìm kiếm
        </button>
      </div>

      <section
        className="deleted-job-list"
        aria-busy={loading}
        aria-labelledby="deleted-job-list-title"
      >
        <h2 id="deleted-job-list-title">
          Danh sách tin đã xóa
          {!loading && <span className="count-badge">{jobs.length}</span>}
        </h2>

        {loading ? (
          <p className="list-state">Đang tải danh sách tin đã xóa...</p>
        ) : jobs.length === 0 ? (
          <p className="list-state">Không có tin tuyển dụng nào đã xóa.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Vị trí tuyển dụng</th>
                  <th>Công ty</th>
                  <th>Người đăng</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>{job.id}</td>
                    <td className="job-title">{job.title}</td>
                    <td>{job.company_name}</td>
                    <td>{job.created_by}</td>
                    <td>
                      <span
                        className={`badge badge-${
                          JOB_STATUS_TONE[job.status] ?? "neutral"
                        }`}
                      >
                        {JOB_STATUS_LABEL[job.status] ?? job.status}
                      </span>
                    </td>
                    <td className="date-cell">
                      {new Date(job.created_at).toLocaleDateString("vi-VN")}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-restore"
                        aria-label={`Khôi phục tin ${job.title}`}
                        onClick={() => setPendingRestore(job)}
                      >
                        Khôi phục
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={pendingRestore !== null}
        title="Khôi phục tin tuyển dụng?"
        message={`Bạn có chắc muốn khôi phục tin tuyển dụng "${
          pendingRestore?.title ?? ""
        }"?`}
        confirmText="Khôi phục"
        onConfirm={handleConfirmRestore}
        onCancel={() => setPendingRestore(null)}
      />
    </main>
  );
}

export default AdminDeletedJobs;