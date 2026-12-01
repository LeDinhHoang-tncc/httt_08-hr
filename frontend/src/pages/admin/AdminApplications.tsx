import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getAllApplications,
    unhideApplication,
} from "../../services/applicationService";

import type {
    AdminApplication,
} from "../../services/applicationService";

import ConfirmDialog from "../../components/common/ConfirmDialog";

import "./AdminApplications.css";

// Nhãn và tông màu cho trạng thái hồ sơ; giá trị chưa biết sẽ hiển thị nguyên văn.
const APPLICATION_STATUS_LABEL: Record<string, string> = {
  pending: "Chờ xử lý",
  accepted: "Đã chấp nhận",
  approved: "Đã chấp nhận",
  rejected: "Đã từ chối",
};

const APPLICATION_STATUS_TONE: Record<string, string> = {
  pending: "warning",
  accepted: "success",
  approved: "success",
  rejected: "danger",
};

function AdminApplications() {
    const [applications, setApplications] = useState<AdminApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [keywordInput, setKeywordInput] = useState("");
    const [keyword, setKeyword] = useState("");
    const [hiddenFilter, setHiddenFilter] = useState("all");
    const pageSize = 10;

    // Hồ sơ đang chờ người dùng xác nhận khôi phục
    const [pendingUnhide, setPendingUnhide] = useState<AdminApplication | null>(null);

    const handleUnhide = async (applicationId: number) => {
        try {
            setError("");

            await unhideApplication(applicationId);

            setApplications((previous) =>
            previous.map((application) =>
                application.id === applicationId
                ? { ...application, hidden_by_candidate: false }
                : application
            )
            );
        } catch (err) {
            setError(
            err instanceof Error
                ? err.message
                : "Không thể khôi phục hồ sơ ứng tuyển."
            );
        }
    };
    useEffect(() => {
        const loadApplications = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getAllApplications({
                    page,
                    pageSize,
                    keyword: keyword.trim() || undefined,
                    hiddenByCandidate:
                        hiddenFilter === "all"
                            ? undefined
                            : hiddenFilter === "true",
                });

                setApplications(data.items);
                setTotal(data.total);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Không thể tải danh sách hồ sơ ứng tuyển."
                );
            } finally {
                setLoading(false);
            }
        };
        loadApplications();
    }, [page, keyword, hiddenFilter]);

    const handleConfirmUnhide = async () => {
        if (!pendingUnhide) return;

        const applicationId = pendingUnhide.id;
        setPendingUnhide(null);

        await handleUnhide(applicationId);
    };
        //
    return (
        <main className="admin-applications">
            <Link to="/admin/dashboard" className="btn-back-dashboard">
                ← Quay lại Dashboard Admin
            </Link>

            <header className="page-header">
                <h1>Quản lý hồ sơ ứng tuyển</h1>
                <p className="page-subtitle">
                    Theo dõi hồ sơ ứng tuyển và khôi phục những hồ sơ ứng viên đã ẩn.
                </p>
            </header>

            {error && (
                <div className="page-alert" role="alert">
                    <span>{error}</span>
                </div>
            )}

            <div className="admin-application-filters">
                <form onSubmit={(event) => { event.preventDefault(); setPage(1); setKeyword(keywordInput.trim()); }}>
                    <input type="text" value={keywordInput} onChange={(event) => setKeywordInput(event.target.value)} placeholder="Tìm tên, email ứng viên hoặc tin tuyển dụng..." aria-label="Tìm hồ sơ ứng tuyển"/>
                    <button type="submit"> Tìm kiếm </button>
                </form>

                <select value={hiddenFilter} onChange={(event) => { setPage(1); setHiddenFilter(event.target.value); }} aria-label="Lọc theo trạng thái ẩn">
                    <option value="all">Tất cả hồ sơ</option>
                    <option value="false">Đang hiển thị</option>
                    <option value="true">Đã bị ẩn</option>
                </select>
            </div>

            <section
                className="admin-application-list"
                aria-busy={loading}
                aria-labelledby="application-list-title"
            >
                <h2 id="application-list-title">
                    Danh sách hồ sơ ứng tuyển
                    {!loading && !error && (
                        <span className="count-badge">{total}</span>
                    )}
                </h2>

                {loading && (
                    <p className="list-state">Đang tải danh sách hồ sơ...</p>
                )}

                {!loading && !error && applications.length === 0 && (
                    <p className="list-state">Chưa có hồ sơ ứng tuyển nào.</p>
                )}

                {!loading && !error && applications.length > 0 && (
                    <div className="table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID hồ sơ</th>
                                    <th>Ứng viên</th>
                                    <th>Tin tuyển dụng</th>
                                    <th>Trạng thái</th>
                                    <th>Trạng thái ẩn</th>
                                    <th>Ngày ứng tuyển</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applications.map((application) => (
                                    <tr key={application.id}>
                                        <td>{application.id}</td>

                                        <td>
                                            <span className="cell-main">{application.candidate_name}</span>
                                            <span className="cell-sub">{application.candidate_email}</span>
                                        </td>

                                        <td>
                                            <span className="cell-main">{application.job_title}</span>
                                            <span className="cell-sub">{application.company_name}</span>
                                        </td>

                                        <td>
                                            <span
                                                className={`badge badge-${
                                                    APPLICATION_STATUS_TONE[application.status] ?? "neutral"
                                                }`}
                                            >
                                                {APPLICATION_STATUS_LABEL[application.status] ??
                                                    application.status}
                                            </span>
                                        </td>

                                        <td>
                                            {application.hidden_by_candidate ? (
                                                <div className="cell-actions">
                                                    <span className="badge badge-danger">Đã bị xóa</span>
                                                    <button
                                                        type="button"
                                                        aria-label={`Khôi phục hồ sơ của ${application.candidate_name}`}
                                                        onClick={() => setPendingUnhide(application)}
                                                    >
                                                        Khôi phục
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="badge badge-success">Đang hiển thị</span>
                                            )}
                                        </td>

                                        <td className="date-cell">
                                            {new Date(application.created_at).toLocaleDateString("vi-VN")}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <nav className="admin-pagination" aria-label="Phân trang">
                <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() => setPage((previous) => previous - 1)}
                >
                    Trang trước
                </button>

                <span>
                    Trang {page} / {Math.max(1, Math.ceil(total / pageSize))}
                </span>

                <button
                    type="button"
                    disabled={page >= Math.ceil(total / pageSize) || loading}
                    onClick={() => setPage((previous) => previous + 1)}
                >
                    Trang sau
                </button>
            </nav>

            <ConfirmDialog
                open={pendingUnhide !== null}
                title="Khôi phục hồ sơ ứng tuyển?"
                message={`Bạn có chắc muốn khôi phục hồ sơ ứng tuyển của ${
                    pendingUnhide?.candidate_name ?? "ứng viên này"
                }?`}
                confirmText="Khôi phục"
                onConfirm={handleConfirmUnhide}
                onCancel={() => setPendingUnhide(null)}
            />
        </main>
    );
}

export default AdminApplications;