
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="login-page">
      <Link to="/" className="auth-logo">
        HR Recruitment
      </Link>

      <h1>Quên mật khẩu</h1>
        {submitted ? (
        <div>
            <p>
            Yêu cầu hỗ trợ khôi phục mật khẩu của bạn đã được ghi nhận.
            Vui lòng liên hệ quản trị viên để được hỗ trợ.
            </p>

            <Link to="/login">
            <button type="button">Quay lại đăng nhập</button>
            </Link>
        </div>
        ) : (
        <>
            <p>
            Nhập email tài khoản của bạn để gửi yêu cầu hỗ trợ khôi phục mật khẩu.
            </p>

            <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Nhập email đăng ký"
                required
                />
            </div>

            <button type="submit">Gửi yêu cầu</button>
            </form>
        </>
        )}
      <p>
        <Link to="/login">Quay lại đăng nhập</Link>
      </p>
    </main>
  );
}

export default ForgotPassword;
