import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import mammoth from "mammoth";
import DOMPurify from "dompurify";

import {
  getReceivedApplications,
  downloadApplicationCV,
  updateApplicationStatus,
  downloadReceivedCVs,
  type ReceivedApplication,
  type ApplicationStatus,
} from "../../services/applicationService";

import "./RecruiterApplications.css";

function getStatusLabel(status: ApplicationStatus): string {
  const labels: Record<ApplicationStatus, string> = {
    submitted: "Đã nộp",
    reviewing: "Đang xem xét",
    interview: "Phỏng vấn",
    accepted: "Được chấp nhận",
    rejected: "Bị từ chối",
    withdrawn: "Đã rút đơn",
  };

  return labels[status];
}

function getNextStatuses(
    status: ApplicationStatus
  ): {
    value: "reviewing" | "interview" | "accepted" | "rejected";
    label: string;
  }[] {
    const nextStatuses: Record<
      ApplicationStatus,
      {
        value: "reviewing" | "interview" | "accepted" | "rejected";
        label: string;
      }[]
    > = {
      submitted: [
        { value: "reviewing", label: "Đang xem xét" },
      ],
      reviewing: [
        { value: "interview", label: "Phỏng vấn" },
        { value: "rejected", label: "Bị từ chối" },
      ],
      interview: [],
      accepted: [],
      rejected: [],
      withdrawn: [],
    };

    return nextStatuses[status];
}

function RecruiterApplications() {
  const { jobId } = useParams<{ jobId: string }>();

  const [applications, setApplications] = useState<ReceivedApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "" >("");
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [cvHtml, setCvHtml] = useState<string | null>(null);
  const [cvLoading, setCvLoading] = useState(false);
  const [cvError, setCvError] = useState("");
  const [selectedApplication, setSelectedApplication] = useState<ReceivedApplication | null>(null);
  const [updatingApplicationId, setUpdatingApplicationId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApplicationIds, setSelectedApplicationIds] = useState<number[]>([]);
  const [downloadingCVs, setDownloadingCVs] = useState(false);
  const filteredApplications = applications.filter((application) => {
    const keyword = searchTerm.trim().toLowerCase();

    if (!keyword) return true;

    return (
      application.candidate.full_name.toLowerCase().includes(keyword) ||
      application.candidate.email.toLowerCase().includes(keyword) ||
      application.job.title.toLowerCase().includes(keyword) ||
      application.job.company_name.toLowerCase().includes(keyword)
    );
  });


  const handleViewCV = async (application: ReceivedApplication) => {
    if (!application.resume_url) {
      setCvError("Ứng viên chưa tải CV lên.");
      return;
    }

    try {
      setCvLoading(true);
      setCvError("");
      setCvHtml(null);
      setSelectedApplication(application);

      if (cvUrl) {
        window.URL.revokeObjectURL(cvUrl);
        setCvUrl(null);
      }

      const blob = await downloadApplicationCV(application.id);

      const filename = application.original_filename?.toLowerCase() || "";

      // Xem trực tiếp PDF
      if (filename.endsWith(".pdf") || blob.type === "application/pdf") {
        const url = window.URL.createObjectURL(blob);
        setCvUrl(url);
      }
      // Xem trực tiếp DOCX
      else if (
        filename.endsWith(".docx") ||
        blob.type ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        const arrayBuffer = await blob.arrayBuffer();

        const result = await mammoth.convertToHtml({ arrayBuffer });

        const safeHtml = DOMPurify.sanitize(result.value);

        setCvHtml(safeHtml);
      } else {
        throw new Error("Định dạng CV chưa được hỗ trợ xem trực tiếp.");
      }
    } catch (err) {
      setCvError(
        err instanceof Error ? err.message : "Không thể hiển thị CV."
      );
    } finally {
      setCvLoading(false);
    }
  };

  // Chọn hoặc bỏ chọn một hồ sơ
  const handleToggleApplication = (applicationId: number) => {
    setSelectedApplicationIds((prev) =>
      prev.includes(applicationId)
        ? prev.filter((id) => id !== applicationId)
        : [...prev, applicationId]
    );
  };

  // Chọn tất cả CV đang hiển thị
  const handleToggleAllApplications = () => {
    const visibleIds = applications
      .filter((application) => application.resume_url)
      .map((application) => application.id);

    const allSelected = visibleIds.every((id) =>
      selectedApplicationIds.includes(id)
    );

    setSelectedApplicationIds((prev) =>
      allSelected
        ? prev.filter((id) => !visibleIds.includes(id))
        : [...new Set([...prev, ...visibleIds])]
    );
  };

  // Tải CV theo trạng thái hoặc theo danh sách đã chọn
  const handleDownloadCVs = async (selectedOnly: boolean) => {
    if (!jobId) return;

    if (selectedOnly && selectedApplicationIds.length === 0) {
      setActionError("Vui lòng chọn ít nhất một hồ sơ có CV.");
      return;
    }

    try {
      setDownloadingCVs(true);
      setActionError("");
      setSuccessMessage("");

      const blob = await downloadReceivedCVs({
        jobId: Number(jobId),
        ...(selectedOnly
          ? { applicationIds: selectedApplicationIds }
          : { applicationStatus: statusFilter || undefined }),
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `CV_tin_tuyen_dung_${jobId}.zip`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

      setSuccessMessage("Đã tạo yêu cầu tải file ZIP chứa CV thành công.");

      if (selectedOnly) {
        setSelectedApplicationIds([]);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Không thể tải các CV."
      );
    } finally {
      setDownloadingCVs(false);
    }
  };

  const handleUpdateStatus = async (
    application: ReceivedApplication,
    newStatus: "reviewing" | "interview" | "accepted" | "rejected"
  ) => {
    try {
      setUpdatingApplicationId(application.id);
      setActionError("");
      setSuccessMessage("");

      const updatedApplication = await updateApplicationStatus(
        application.id,
        newStatus
      );

      setApplications((prev) =>
        prev.map((item) =>
          item.id === application.id
            ? { ...item, status: updatedApplication.status }
            : item
        )
      );

      setSuccessMessage(
        `Đã cập nhật trạng thái hồ sơ của ${application.candidate.full_name}.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Không thể cập nhật trạng thái hồ sơ."
      );
    } finally {
      setUpdatingApplicationId(null);
    }
  };

  useEffect(() => {
    const fetchApplications = async () => {
      if (!jobId || !Number.isInteger(Number(jobId)) || Number(jobId) <= 0) {
        setError("ID tin tuyển dụng không hợp lệ.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getReceivedApplications({
          jobId: Number(jobId),
          applicationStatus: statusFilter || undefined,
        });

        setApplications(data.items);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách đơn ứng tuyển."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [jobId, statusFilter]);

  return (
    <div className="recruiter-applications">
      <header className="recruiter-applications-header">
        <Link to="/recruiter/jobs">
          Quay lại trang quản lý tin tuyển dụng
        </Link>

        <h1>Danh sách đơn ứng tuyển</h1>
      </header>

      <div className="recruiter-applications-toolbar">
      <section className="recruiter-applications-search">
        <input
          type="text"
          placeholder="Tìm theo tên ứng viên, email, công việc hoặc công ty..."
          aria-label="Tìm hồ sơ ứng tuyển"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </section>

      <section className="recruiter-applications-filter">
        <label htmlFor="application-status-filter">
          Lọc theo trạng thái:
        </label>

        <select
          id="application-status-filter"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as ApplicationStatus | "")
          }
        >
          <option value="">Tất cả trạng thái</option>
          <option value="submitted">Đã nộp</option>
          <option value="reviewing">Đang xem xét</option>
          <option value="interview">Phỏng vấn</option>
          <option value="accepted">Được chấp nhận</option>
          <option value="rejected">Bị từ chối</option>
          <option value="withdrawn">Đã rút đơn</option>
        </select>
      </section>
      </div>

      {!loading && !error && applications.length > 0 && (
        <section className="recruiter-cv-download-controls">
          <label>
            <input
              type="checkbox"
              checked={
                applications.filter((app) => app.resume_url).length > 0 &&
                applications
                  .filter((app) => app.resume_url)
                  .every((app) => selectedApplicationIds.includes(app.id))
              }
              onChange={handleToggleAllApplications}
            />
            Chọn tất cả CV đang hiển thị
          </label>

          <p>Đã chọn {selectedApplicationIds.length} hồ sơ</p>

          <button
            type="button"
            className="btn-download-all"
            onClick={() => handleDownloadCVs(false)}
            disabled={downloadingCVs}
          >
            {downloadingCVs
              ? "Đang tải..."
              : statusFilter
                ? `Tải tất cả CV - ${getStatusLabel(statusFilter)}`
                : "Tải tất cả CV"}
          </button>

          <button
            type="button"
            className="btn-download-selected"
            onClick={() => handleDownloadCVs(true)}
            disabled={downloadingCVs || selectedApplicationIds.length === 0}
          >
            Tải CV đã chọn ({selectedApplicationIds.length})
          </button>
        </section>
      )}


      {loading && <p>Đang tải danh sách đơn ứng tuyển...</p>}

      {error && <p className="error-message">{error}</p>}

      {actionError && (
        <p className="error-message">{actionError}</p>
      )}

      {successMessage && (
        <p className="success-message">{successMessage}</p>
      )}

      {!loading && !error && applications.length === 0 && (
          <p>
            {searchTerm.trim()
              ? "Không tìm thấy hồ sơ ứng tuyển phù hợp."
              : "Chưa có đơn ứng tuyển phù hợp."}
          </p>
      )}

      {!loading && !error && applications.length > 0 && (
        <section className="recruiter-application-list">
          <p>Tổng số đơn: {applications.length}</p>

          {filteredApplications.length === 0 && (
            <p>Không tìm thấy hồ sơ ứng tuyển phù hợp.</p>
          )}

          {filteredApplications.map((application: ReceivedApplication) => (
            <article
              className="recruiter-application-item"
              key={application.id}
            >
              <label>
                <input
                  type="checkbox"
                  checked={selectedApplicationIds.includes(application.id)}
                  disabled={!application.resume_url || downloadingCVs}
                  onChange={() => handleToggleApplication(application.id)}
                />
                Chọn CV này
              </label>

              <h2>{application.candidate.full_name}</h2>

              <p>Email: {application.candidate.email}</p>

              <p>
                Vị trí: {application.job.title}
              </p>

              <p>
                Công ty: {application.job.company_name}
              </p>

              <p>
                Ngày ứng tuyển:{" "}
                {new Date(application.created_at).toLocaleDateString("vi-VN")}
              </p>
              <div className="application-status-control">
                <label htmlFor={`status-${application.id}`}>
                  Trạng thái:
                </label>

                {getNextStatuses(application.status).length > 0 ? (
                  <select
                    id={`status-${application.id}`}
                    value={application.status}
                    disabled={updatingApplicationId === application.id}
                    onChange={(event) =>
                      handleUpdateStatus(
                        application,
                        event.target.value as
                          | "reviewing"
                          | "interview"
                          | "accepted"
                          | "rejected"
                      )
                    }
                  >
                    <option value={application.status}>
                      {getStatusLabel(application.status)}
                    </option>

                    {getNextStatuses(application.status).map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className={`application-status-badge status-${application.status}`}>
                    {getStatusLabel(application.status)}
                  </span>
                )}

                {updatingApplicationId === application.id && (
                  <span className="application-updating">Đang cập nhật...</span>
                )}
              </div>
              <div className="recruiter-application-actions">
                {application.resume_url && (
                  <button
                    type="button"
                    onClick={() => handleViewCV(application)}
                    disabled={cvLoading}
                  >
                    Xem CV
                  </button>
                )}

                <Link
                  to={`/recruiter/jobs/${jobId}/applications/${application.id}`}
                >
                  Xem chi tiết hồ sơ
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}

      {selectedApplication && (
        <div className="cv-modal-overlay">
          <section
            className="cv-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-modal-title"
          >
            <header className="cv-modal-header">
              <div>
                <h2 id="cv-modal-title">CV ứng viên</h2>
                <p>{selectedApplication.candidate.full_name}</p>
                <p>{selectedApplication.original_filename}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (cvUrl) {
                    window.URL.revokeObjectURL(cvUrl);
                  }

                  setCvUrl(null);
                  setCvHtml(null);
                  setSelectedApplication(null);
                  setCvError("");
                }}
              >
                Đóng
              </button>
            </header>

            <div className="cv-modal-content">
              {cvLoading && <p>Đang tải CV...</p>}

              {cvError && (
                <p className="error-message">{cvError}</p>
              )}

              {cvUrl && (
                <iframe
                  src={cvUrl}
                  title={`CV của ${selectedApplication.candidate.full_name}`}
                  className="cv-modal-frame"
                />
              )}
              {cvHtml && (
                <div
                  className="cv-modal-docx"
                  dangerouslySetInnerHTML={{ __html: cvHtml }}
                />
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default RecruiterApplications;