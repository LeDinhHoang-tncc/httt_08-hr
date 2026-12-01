import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getManagedJobs,
    hideJob,
    unhideJob,
} from "../../services/jobService";
import type { Job } from "../../types/job";
import ConfirmDialog from "../../components/common/ConfirmDialog";

import "./AdminJobs.css";  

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

function AdminJobs() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [keyword, setKeyword] = useState("");
    const [jobStatus, setJobStatus] = useState("");
    const [isHidden, setIsHidden] = useState("");

    // Tin đang chờ người dùng xác nhận ẩn / hiện
    const [pendingToggle, setPendingToggle] = useState<Job | null>(null);

    const loadJobs = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getManagedJobs({
                keyword: keyword || undefined,
                jobStatus: jobStatus
                    ? (jobStatus as "draft" | "published" | "completed")
                    : undefined,
                isHidden: isHidden === ""
                    ? undefined
                    : isHidden === "true",
                page: 1,    
                pageSize: 100,
            });

            setJobs(result);    
        } catch (err) {
            setError(
                err instanceof Error
                ? err.message
                : "Không thể tải danh sách tin tuyển dụng."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleToggleVisibility = async (job: Job) => {
        try {
            setError("");

            if (job.is_hidden) {
            await unhideJob(job.id);
            } else {
            await hideJob(job.id);
            }

            await loadJobs();
        } catch (err) {
            setError(
            err instanceof Error
                ? err.message
                : "Không thể thay đổi trạng thái tin tuyển dụng."
            );
        }
    };

    useEffect(() => {
        loadJobs();
    }, []);

    const handleConfirmToggle = async () => {
        if (!pendingToggle) return;

        const job = pendingToggle;
        setPendingToggle(null);

        await handleToggleVisibility(job);
    };

  return (
    <main className="admin-jobs">
      <Link to="/admin/dashboard" className="btn-back-dashboard">
        ← Quay về Dashboard Admin
      </Link>

      <header className="page-header">
        <h1>Quản lý tin tuyển dụng</h1>
        <p className="page-subtitle">
          Tìm, lọc và ẩn hoặc hiện các tin tuyển dụng trên hệ thống.
        </p>
      </header>

      {error && (
        <div className="page-alert" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="admin-job-filters">
        <input
          type="text"
          placeholder="Tìm theo tên công việc..."
          aria-label="Tìm theo tên công việc"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />

        <select
          aria-label="Lọc theo trạng thái tin"
          value={jobStatus}
          onChange={(e) => setJobStatus(e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="draft">Bản nháp</option>
          <option value="published">Đang tuyển</option>
          <option value="completed">Đã hoàn thành</option>
        </select>

        <select
          aria-label="Lọc theo trạng thái hiển thị"
          value={isHidden}
          onChange={(e) => setIsHidden(e.target.value)}
        >
          <option value="">Ẩn và hiện</option>
          <option value="false">Đang hiển thị</option>
          <option value="true">Đang bị ẩn</option>
        </select>

        <button type="button" onClick={loadJobs}>
          Tìm kiếm
        </button>
      </div>

      <section
        className="job-list"
        aria-busy={loading}
        aria-labelledby="job-list-title"
      >
        <h2 id="job-list-title">
          Danh sách tin tuyển dụng
          {!loading && <span className="count-badge">{jobs.length}</span>}
        </h2>

        {loading ? (
          <p className="list-state">Đang tải danh sách tin tuyển dụng...</p>
        ) : jobs.length === 0 ? (
          <p className="list-state">Không tìm thấy tin tuyển dụng nào.</p>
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
                  <th>Hiển thị</th>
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
                    <td>
                      <span
                        className={`badge badge-${
                          job.is_hidden ? "warning" : "success"
                        }`}
                      >
                        {job.is_hidden ? "Đang bị ẩn" : "Đang hiển thị"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={job.is_hidden ? "btn-show" : "btn-hide"}
                        aria-label={`${
                          job.is_hidden ? "Hiện" : "Ẩn"
                        } tin ${job.title}`}
                        onClick={() => setPendingToggle(job)}
                      >
                        {job.is_hidden ? "Hiện tin" : "Ẩn tin"}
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
        open={pendingToggle !== null}
        title={
          pendingToggle?.is_hidden
            ? "Hiện tin tuyển dụng?"
            : "Ẩn tin tuyển dụng?"
        }
        message={`Bạn có chắc muốn ${
          pendingToggle?.is_hidden ? "hiện" : "ẩn"
        } tin tuyển dụng "${pendingToggle?.title ?? ""}"?`}
        confirmText={pendingToggle?.is_hidden ? "Hiện tin" : "Ẩn tin"}
        onConfirm={handleConfirmToggle}
        onCancel={() => setPendingToggle(null)}
      />
    </main>
  );
}

export default AdminJobs;