import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  getAdminUsers,
  updateUserStatus,
  type AdminUser,
} from "../../services/adminService";

import { Link } from "react-router-dom";
import ConfirmDialog from "../../components/common/ConfirmDialog";

import "./AdminUsers.css";

// Nhãn hiển thị cho vai trò
function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    candidate: "Ứng viên",
    recruiter: "Nhà tuyển dụng",
    admin: "Quản trị viên",
  };

  return labels[role] ?? role;
}

// Nhãn hiển thị cho trạng thái duyệt nhà tuyển dụng (giá trị lạ thì hiện nguyên văn)
function getRecruiterStatusLabel(status: string | null | undefined): string {
  if (!status) return "—";

  const labels: Record<string, string> = {
    pending: "Chờ duyệt",
    approved: "Đã duyệt",
    rejected: "Bị từ chối",
  };

  return labels[status] ?? status;
}

function AdminUsers() {
    const { user } = useAuth();

    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Tài khoản đang chờ người dùng xác nhận khóa / mở khóa
    const [pendingToggle, setPendingToggle] = useState<AdminUser | null>(null);

    const [keyword, setKeyword] = useState("");
    const [role, setRole] = useState("");
    const [isActive, setIsActive] = useState("");

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const pageSize = 10;

    const loadUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getAdminUsers({
                keyword: keyword.trim() || undefined,
                role: role
                ? (role as "candidate" | "recruiter" | "admin")
                : undefined,
                isActive:
                isActive === "" ? undefined : isActive === "true",
                page,
                pageSize,
            });

            setUsers(result.items);
            setTotal(result.total);
        } catch (err) {
        setError(
            err instanceof Error
            ? err.message
            : "Không thể tải danh sách tài khoản."
        );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, [page]);

    const handleToggleStatus = async (item: AdminUser) => {
    const newStatus = !item.is_active;

    try {
        setError("");

        const updatedUser = await updateUserStatus(
            item.id,
            newStatus
        );

        setUsers((prevUsers) =>
            prevUsers.map((currentUser) =>
                currentUser.id === item.id
                ? updatedUser
                : currentUser
            )
        );
        } catch (err) {
            setError(
            err instanceof Error
                ? err.message
                : "Không thể cập nhật trạng thái tài khoản."
            );
        }
    };

const handleConfirmToggle = async () => {
        if (!pendingToggle) return;

        const target = pendingToggle;
        setPendingToggle(null);

        await handleToggleStatus(target);
    };

// Chỉ dùng để hiển thị phân trang
const totalPages = Math.max(1, Math.ceil(total / pageSize));
const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
const lastItem = Math.min(page * pageSize, total);

return (
    <main className="admin-users">
        <header className="admin-users-header">
            <Link
                to="/admin/dashboard"
                className="btn-back-dashboard"
                >
                ← Quay về Dashboard Admin
            </Link>
            <h1>Quản lý tài khoản</h1>
            <p>Tìm kiếm, theo dõi và khóa hoặc mở khóa tài khoản người dùng.</p>
        </header>

        {error && (
            <p className="error-message" role="alert">
                {error}
            </p>
        )}

        <form
            className="user-filters"
            onSubmit={(event) => {
                event.preventDefault();
                setPage(1);
                loadUsers();
            }}
        >
            <div className="user-search">
                <input
                    type="search"
                    aria-label="Tìm tài khoản theo tên hoặc email"
                    placeholder="Tìm theo tên hoặc email..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                />
            </div>

            <select
                aria-label="Lọc theo vai trò"
                value={role}
                onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
                }}
            >
                <option value="">Tất cả vai trò</option>
                <option value="candidate">Ứng viên</option>
                <option value="recruiter">Nhà tuyển dụng</option>
                <option value="admin">Admin</option>
            </select>

            <select
                aria-label="Lọc theo trạng thái"
                value={isActive}
                onChange={(e) => {
                setIsActive(e.target.value);
                setPage(1);
                }}
            >
                <option value="">Tất cả trạng thái</option>
                <option value="true">Đang hoạt động</option>
                <option value="false">Đã khóa</option>
            </select>

            <button type="submit">Tìm kiếm</button>
        </form>

        <div className="user-list">
            <h2>Danh sách tài khoản ({total})</h2>

            {loading ? (
                <div className="user-skeleton" aria-busy="true">
                    <span className="visually-hidden" role="status">
                        Đang tải dữ liệu...
                    </span>
                    {[0, 1, 2, 3, 4].map((row) => (
                        <div key={row} className="user-skeleton-row" />
                    ))}
                </div>
            ) : users.length === 0 ? (
                <p className="user-empty">Không tìm thấy tài khoản nào.</p>
            ) : (
                <>
                <div className="user-table-wrap">
                <table>
                <thead>
                    <tr>
                    <th>ID</th>
                    <th>Họ tên</th>
                    <th>Email</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Trạng thái duyệt</th>
                    <th>Thao tác</th>
                    </tr>
                </thead>

                <tbody>
                    {users.map((item) => (
                    <tr key={item.id}>
                        <td>{item.id}</td>
                        <td>
                            <div className="user-name">
                                <span className="user-avatar" aria-hidden="true">
                                    {item.full_name?.trim().charAt(0).toUpperCase() || "?"}
                                </span>
                                <span>
                                    {item.full_name}
                                    {item.id === user?.id && (
                                        <span className="user-self-tag">Bạn</span>
                                    )}
                                </span>
                            </div>
                        </td>
                        <td>{item.email}</td>
                        <td>
                            <span className={`badge badge--role-${item.role}`}>
                                {getRoleLabel(item.role)}
                            </span>
                        </td>
                        <td>
                            <span
                                className={`badge ${
                                    item.is_active
                                        ? "badge--active"
                                        : "badge--locked"
                                }`}
                            >
                                {item.is_active ? "Đang hoạt động" : "Đã khóa"}
                            </span>
                        </td>
                        <td>
                            {item.recruiter_status ? (
                                <span
                                    className={`badge badge--recruiter-${item.recruiter_status}`}
                                >
                                    {getRecruiterStatusLabel(item.recruiter_status)}
                                </span>
                            ) : (
                                <span className="user-muted">—</span>
                            )}
                        </td>
                        <td>
                        {item.role !== "admin" && item.id !== user?.id ? (
                            <button
                                type="button"
                                className={
                                    item.is_active ? "btn-lock" : "btn-unlock"
                                }
                                onClick={() => setPendingToggle(item)}
                                >
                                {item.is_active ? "Khóa" : "Mở khóa"}
                            </button>
                        ) : (
                            <span className="user-muted">—</span>
                        )}
                        </td>
                    </tr>
                    ))}
                </tbody>
            </table>
            </div>

            <div className="user-pagination">
                <p>
                    Hiển thị {firstItem}–{lastItem} trên {total} tài khoản
                </p>

                {totalPages > 1 && (
                    <div className="user-pagination-controls">
                        <button
                            type="button"
                            onClick={() => setPage((current) => current - 1)}
                            disabled={page <= 1 || loading}
                        >
                            ← Trước
                        </button>

                        <span>
                            Trang {page} / {totalPages}
                        </span>

                        <button
                            type="button"
                            onClick={() => setPage((current) => current + 1)}
                            disabled={page >= totalPages || loading}
                        >
                            Sau →
                        </button>
                    </div>
                )}
            </div>
            </>
            )}
        </div>
        <ConfirmDialog
            open={pendingToggle !== null}
            variant={pendingToggle?.is_active ? "danger" : "default"}
            title={
                pendingToggle?.is_active
                    ? "Khóa tài khoản?"
                    : "Mở khóa tài khoản?"
            }
            message={`Bạn có chắc chắn muốn ${
                pendingToggle?.is_active ? "khóa" : "mở khóa"
            } tài khoản ${pendingToggle?.full_name ?? ""}?`}
            confirmText={pendingToggle?.is_active ? "Khóa" : "Mở khóa"}
            onConfirm={handleConfirmToggle}
            onCancel={() => setPendingToggle(null)}
        />
    </main>
  );
}

export default AdminUsers;