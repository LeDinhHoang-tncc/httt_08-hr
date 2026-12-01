import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getReceivedApplications,
  downloadApplicationCV,
  updateApplicationStatus,
  type ReceivedApplication,
  type ApplicationStatus,
} from "../../services/applicationService";

import ConfirmDialog from "../../components/common/ConfirmDialog";

import "./RecruiterApplicationDetail.css";

function getStatusLabel(status: ApplicationStatus): string {
  const labels: Record<ApplicationStatus, string> = {
    submitted: "Đã nộp",
    reviewing: "Đang xem xét",
    interview: "Phỏng vấn",
    accepted: "Được chấp nhận",
    rejected: "Từ chối",
    withdrawn: "Đã rút đơn",
  };

  return labels[status];
}

function getAvailableStatuses(
  status: ApplicationStatus
): ApplicationStatus[] {
  const transitions: Record<ApplicationStatus, ApplicationStatus[]> = {
    submitted: ["reviewing"],
    reviewing: ["interview", "rejected"],
    interview: [],
    accepted: [],
    rejected: [],
    withdrawn: [],
  };

  return transitions[status];
}

function RecruiterApplicationDetail() {
  const { jobId, applicationId } = useParams<{
    jobId: string;
    applicationId: string;
  }>();

  const [application, setApplication] =
    useState<ReceivedApplication | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedStatus, setSelectedStatus] =
    useState<ApplicationStatus | "">("");

  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [cvLoading, setCvLoading] = useState(false);
  const [cvError, setCvError] = useState("");

  useEffect(() => {
    const fetchDetail = async () => {
      if (
        !jobId ||
        !applicationId ||
        !Number.isInteger(Number(jobId)) ||
        !Number.isInteger(Number(applicationId)) ||
        Number(jobId) <= 0 ||
        Number(applicationId) <= 0
      ) {
        setError("Mã tin tuyển dụng hoặc mã đơn ứng tuyển không hợp lệ.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getReceivedApplications({
          jobId: Number(jobId),
          page: 1,
          pageSize: 100,
        });

        const foundApplication = data.items.find(
          (item) => item.id === Number(applicationId)
        );

        if (!foundApplication) {
          setError("Không tìm thấy đơn ứng tuyển.");
          return;
        }

        setApplication(foundApplication);
        setSelectedStatus("");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải chi tiết hồ sơ ứng tuyển."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [jobId, applicationId]);

  const handleDownloadCV = async () => {
    if (!application) return;

    try {
      const blob = await downloadApplicationCV(application.id);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = application.original_filename || "CV";
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setAlertMessage(
        err instanceof Error ? err.message : "Không thể tải CV."
      );
    }
  };

  const handleViewCV = async () => {
    if (!application) return;

    try {
      setCvLoading(true);
      setCvError("");

      // Thu hồi URL cũ nếu có
      if (cvUrl) {
        window.URL.revokeObjectURL(cvUrl);
        setCvUrl(null);
      }

      const blob = await downloadApplicationCV(application.id);

      if (blob.type !== "application/pdf") {
        throw new Error("Hiện tại chỉ hỗ trợ xem trực tiếp file PDF.");
      }

      const url = window.URL.createObjectURL(blob);
      setCvUrl(url);
    } catch (err) {
      setCvError(
        err instanceof Error ? err.message : "Không thể hiển thị CV."
      );
    } finally {
      setCvLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!application || !selectedStatus) return;

    try {
      setSaving(true);
      setActionError("");
      setSuccessMessage("");

      const updatedApplication = await updateApplicationStatus(
        application.id,
        selectedStatus as
          | "reviewing"
          | "interview"
          | "accepted"
          | "rejected"
      );

      setApplication({
        ...application,
        ...updatedApplication,
      });

      setSelectedStatus("");
      setSuccessMessage("Cập nhật trạng thái hồ sơ thành công.");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Không thể cập nhật trạng thái hồ sơ."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmStatus = async () => {
    setShowStatusConfirm(false);
    await handleUpdateStatus();
  };

  if (loading) {
    return (
      <div className="recruiter-application-detail">
        Đang tải chi tiết hồ sơ...
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="recruiter-application-detail">
        <p className="error-message">
          {error || "Không tìm thấy đơn ứng tuyển."}
        </p>

        <Link
          to={`/recruiter/jobs/${jobId}/applications`}
          className="application-detail-back"
        >
          Quay lại danh sách đơn ứng tuyển
        </Link>
      </div>
    );
  }

  const availableStatuses = getAvailableStatuses(application.status);

  return (
    <div className="recruiter-application-detail">
      <Link
        to={`/recruiter/jobs/${jobId}/applications`}
        className="application-detail-back"
      >
        Quay lại danh sách đơn ứng tuyển
      </Link>

      <header className="application-detail-header">
        <div>
          <h1>Chi tiết hồ sơ ứng tuyển #{application.id}</h1>
          <p className="application-detail-sub">
            {application.candidate.full_name} · {application.job.title}
          </p>
        </div>

        <span
          className={`application-detail-status application-detail-status--${application.status}`}
        >
          {getStatusLabel(application.status)}
        </span>
      </header>

      <div className="application-detail-layout">
        <div className="application-detail-main">
          <section className="application-card recruiter-application-info">
            <div className="application-group">
              <h2>Thông tin ứng viên</h2>
              <dl className="application-fields">
                <div>
                  <dt>Họ tên</dt>
                  <dd>{application.candidate.full_name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{application.candidate.email}</dd>
                </div>
              </dl>
            </div>

            <div className="application-group">
              <h2>Thông tin công việc</h2>
              <dl className="application-fields">
                <div>
                  <dt>Vị trí</dt>
                  <dd>{application.job.title}</dd>
                </div>
                <div>
                  <dt>Công ty</dt>
                  <dd>{application.job.company_name}</dd>
                </div>
              </dl>
            </div>

            <div className="application-group">
              <h2>Thông tin đơn ứng tuyển</h2>
              <dl className="application-fields">
                <div>
                  <dt>Trạng thái</dt>
                  <dd>{getStatusLabel(application.status)}</dd>
                </div>
                <div>
                  <dt>Ngày ứng tuyển</dt>
                  <dd>
                    {new Date(application.created_at).toLocaleString("vi-VN")}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="application-card application-cv">
            <h2>CV ứng tuyển</h2>

            <p className="application-cv-file">
              {application.original_filename || "Chưa có CV"}
            </p>

            {application.resume_url && (
              <div className="application-cv-buttons">
                <button
                  type="button"
                  className="application-cv-download"
                  onClick={handleDownloadCV}
                >
                  Tải CV
                </button>

                <div className="application-cv-preview">
                  <button
                    type="button"
                    onClick={handleViewCV}
                    disabled={cvLoading}
                  >
                    {cvLoading ? "Đang tải CV..." : "Xem CV trực tiếp"}
                  </button>
                </div>
              </div>
            )}

            {application.resume_url && cvError && (
              <p className="error-message">{cvError}</p>
            )}

            {application.resume_url && cvUrl && (
              <iframe
                src={cvUrl}
                title={`CV của ${application.candidate.full_name}`}
                className="application-cv-frame"
              />
            )}
          </section>

          <section className="application-card application-cover-letter">
            <h2>Thư giới thiệu</h2>

            <p>{application.cover_letter || "Không có thư giới thiệu."}</p>
          </section>
        </div>

        <aside className="application-detail-side">
      <section className="application-process">
        <h2>Xử lý hồ sơ</h2>

        {availableStatuses.length > 0 ? (
          <>
            <label htmlFor="application-status">
              Trạng thái mới
            </label>

            <select
              id="application-status"
              value={selectedStatus}
              onChange={(event) =>
                setSelectedStatus(
                  event.target.value as ApplicationStatus | ""
                )
              }
              disabled={saving}
            >
              <option value="">-- Chọn trạng thái --</option>

              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(status)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowStatusConfirm(true)}
              disabled={!selectedStatus || saving}
            >
              {saving ? "Đang cập nhật..." : "Cập nhật trạng thái"}
            </button>
          </>
        ) : application.status === "interview" ? (
          <p>
            Hồ sơ đang trong quá trình phỏng vấn.
            Vui lòng cập nhật kết quả tại chức năng Quản lý phỏng vấn.
          </p>
        ) : (
          <p>
            Hồ sơ đã kết thúc vòng đời, không thể thay đổi trạng thái.
          </p>
        )}
        {actionError && (
          <p className="error-message">{actionError}</p>
        )}

        {successMessage && (
          <p className="success-message">{successMessage}</p>
        )}
      </section>
        </aside>
      </div>

      <ConfirmDialog
        open={showStatusConfirm}
        variant={selectedStatus === "rejected" ? "danger" : "default"}
        title="Cập nhật trạng thái hồ sơ?"
        message={`Bạn có chắc chắn muốn chuyển trạng thái hồ sơ sang "${
          selectedStatus ? getStatusLabel(selectedStatus) : ""
        }" không?`}
        confirmText="Xác nhận"
        onConfirm={handleConfirmStatus}
        onCancel={() => setShowStatusConfirm(false)}
      />

      <ConfirmDialog
        open={alertMessage !== ""}
        variant="danger"
        title="Có lỗi xảy ra"
        message={alertMessage}
        confirmText="Đóng"
        showCancel={false}
        onConfirm={() => setAlertMessage("")}
        onCancel={() => setAlertMessage("")}
      />
    </div>
  );
}

export default RecruiterApplicationDetail;