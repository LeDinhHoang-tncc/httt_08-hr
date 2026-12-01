import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import "./ChangePassword.css";

function ChangePassword() {
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Mật khẩu mới phải có ít nhất 8 ký tự.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    const token = localStorage.getItem("access_token");

    if (!token) {
      setError("Phiên đăng nhập không hợp lệ.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://127.0.0.1:8000/api/auth/change-password",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Không thể đổi mật khẩu."
        );
      }

      setSuccess("Đổi mật khẩu thành công.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-page">
      <section className="change-password-card">
        <h1>Đổi mật khẩu</h1>
        <p className="change-password-intro">
          Nhập mật khẩu hiện tại và mật khẩu mới của bạn.
        </p>

        <form className="change-password-form" onSubmit={handleSubmit}>
          <div className="cp-field">
            <label htmlFor="current-password">Mật khẩu hiện tại</label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) =>
                setCurrentPassword(event.target.value)
              }
              required
              maxLength={128}
            />
          </div>

          <div className="cp-field">
            <label htmlFor="new-password">Mật khẩu mới</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) =>
                setNewPassword(event.target.value)
              }
              required
              minLength={8}
              maxLength={128}
            />
            <small>Tối thiểu 8 ký tự.</small>
          </div>

          <div className="cp-field">
            <label htmlFor="confirm-password">Xác nhận mật khẩu mới</label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              required
              maxLength={128}
            />
          </div>

          {error && (
            <p className="cp-message cp-message-error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="cp-message cp-message-success" role="status">
              {success}
            </p>
          )}

          <div className="cp-actions">
            <button
              type="submit"
              className="cp-btn-primary"
              disabled={loading}
            >
              {loading ? "Đang xử lý..." : "Xác nhận đổi mật khẩu"}
            </button>

            <button
              type="button"
              className="cp-btn-secondary"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Quay lại
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ChangePassword;