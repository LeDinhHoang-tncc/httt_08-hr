import { useEffect, useState } from "react";
import {
  getRecruiterRequests,
  reviewRecruiterRequest,
  type AdminUser,
} from "../../services/adminService";

import { Link } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog";

import "./AdminRecruiterRequests.css";

// Nhãn hiển thị cho trạng thái yêu cầu; giá trị lạ sẽ hiển thị nguyên văn.
const REQUEST_STATUS_LABEL: Record<string, string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Đã từ chối",
};

function getInitials(name: string) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const last = parts[parts.length - 1][0];
  const first = parts.length > 1 ? parts[0][0] : "";
  return (first + last).toUpperCase();
}

function AdminRecruiterRequests() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Yêu cầu đang chờ người dùng xác nhận phê duyệt / từ chối
    const [pendingReview, setPendingReview] = useState<{
        user: AdminUser;
        approved: boolean;
    } | null>(null);

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [keyword, setKeyword] = useState("");
    const pageSize = 10;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    const loadRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getRecruiterRequests({
            keyword,
            page,
            pageSize,
            });

            setUsers(result.items);
            setTotal(result.total);
        } catch (err) {
            setError(
            err instanceof Error
            ? err.message
            : "Không thể tải danh sách yêu cầu Recruiter."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleReview = async (user: AdminUser, approved: boolean) => {
        try {
        setError("");

        await reviewRecruiterRequest(user.id, approved);

        setUsers((prev) => prev.filter((item) => item.id !== user.id));

        setTotal((prev) => Math.max(0, prev - 1));

        // Nếu trang hiện tại chỉ còn một yêu cầu,
        // chuyển về trang trước để tránh trang trống.
        if (users.length === 1 && page > 1) {
            setPage((prev) => prev - 1);
        }
        } catch (err) {
        setError(
            err instanceof Error
            ? err.message
            : "Không thể xử lý yêu cầu Recruiter."
        );
        }
    };

    useEffect(() => {
        loadRequests();
    }, [page, keyword]);

    const handleConfirmReview = async () => {
        if (!pendingReview) return;

        const { user: reviewedUser, approved } = pendingReview;
        setPendingReview(null);

        await handleReview(reviewedUser, approved);
    };

    const reviewVerb = pendingReview?.approved ? "phê duyệt" : "từ chối";

    return (
        <main className="admin-recruiter-requests">
            <Link to="/admin/dashboard" className="btn-back-dashboard">
                ← Quay về Dashboard Admin
            </Link>

            <header className="page-header">
                <h1>Duyệt yêu cầu nhà tuyển dụng</h1>
                <p className="page-subtitle">
                Xem xét các tài khoản đang đề nghị nâng cấp lên vai trò Recruiter.
                </p>
            </header>

            {error && (
                <div className="page-alert" role="alert">
                <span>{error}</span>
                </div>
            )}

            <section
                className="recruiter-request-list"
                aria-busy={loading}
                aria-labelledby="request-list-title"
            >
                <h2 id="request-list-title">
                Danh sách chờ duyệt
                <span className="count-badge">{total}</span>
                </h2>
                <div className="request-search">
                    <input
                        type="search"
                        placeholder="Tìm theo tên hoặc email..."
                        value={keyword}
                        onChange={(event) => {
                        setKeyword(event.target.value);
                        setPage(1);
                        }}
                        aria-label="Tìm yêu cầu nhà tuyển dụng theo tên hoặc email"
                    />
                </div>
                {loading ? (
                <p className="list-state">Đang tải danh sách yêu cầu...</p>
                ) : users.length === 0 ? (
                <p className="list-state">
                    {keyword.trim()
                    ? "Không tìm thấy yêu cầu phù hợp."
                    : "Hiện không có yêu cầu nào đang chờ duyệt."}
                </p>
                ) : (
                <div className="table-scroll">
                    <table>
                    <thead>
                        <tr>
                        <th>ID</th>
                        <th>Người dùng</th>
                        <th>Vai trò hiện tại</th>
                        <th>Trạng thái yêu cầu</th>
                        <th>Tài khoản</th>
                        <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.map((item) => (
                        <tr key={item.id}>
                            <td>{item.id}</td>
                            <td>
                            <div className="user-cell">
                                <span className="avatar" aria-hidden="true">
                                {getInitials(item.full_name)}
                                </span>
                                <span className="user-info">
                                <span className="user-name">{item.full_name}</span>
                                <span className="user-email">{item.email}</span>
                                </span>
                            </div>
                            </td>
                            <td>
                            <span className="badge badge-neutral">{item.role}</span>
                            </td>
                            <td>
                            <span
                                className={`badge badge-${
                                item.recruiter_status === "approved"
                                    ? "success"
                                    : item.recruiter_status === "rejected"
                                    ? "danger"
                                    : "warning"
                                }`}
                            >
                                {REQUEST_STATUS_LABEL[item.recruiter_status] ??
                                item.recruiter_status}
                            </span>
                            </td>
                            <td>
                            <span
                                className={`badge badge-${
                                item.is_active ? "success" : "danger"
                                }`}
                            >
                                {item.is_active ? "Đang hoạt động" : "Đã khóa"}
                            </span>
                            </td>
                            <td>
                            <div className="row-actions">
                                <button
                                type="button"
                                className="btn-approve"
                                aria-label={`Phê duyệt yêu cầu của ${item.full_name}`}
                                onClick={() =>
                                    setPendingReview({ user: item, approved: true })
                                }
                                >
                                Phê duyệt
                                </button>

                                <button
                                type="button"
                                className="btn-reject"
                                aria-label={`Từ chối yêu cầu của ${item.full_name}`}
                                onClick={() =>
                                    setPendingReview({ user: item, approved: false })
                                }
                                >
                                Từ chối
                                </button>
                            </div>
                            </td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
                )}
            </section>

            <nav className="pagination" aria-label="Phân trang">
                <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((prev) => prev - 1)}
                >
                Trang trước
                </button>

                <span>
                Trang {page} / {totalPages}
                </span>

                <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((prev) => prev + 1)}
                >
                Trang sau
                </button>
            </nav>

            <ConfirmDialog
                open={pendingReview !== null}
                variant={pendingReview?.approved ? "default" : "danger"}
                title={
                pendingReview?.approved ? "Phê duyệt yêu cầu?" : "Từ chối yêu cầu?"
                }
                message={`Bạn có chắc muốn ${reviewVerb} yêu cầu của ${
                pendingReview?.user.full_name ?? ""
                }?`}
                confirmText={pendingReview?.approved ? "Phê duyệt" : "Từ chối"}
                onConfirm={handleConfirmReview}
                onCancel={() => setPendingReview(null)}
            />
        </main>
    );
}

export default AdminRecruiterRequests;