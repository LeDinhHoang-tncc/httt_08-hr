import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="forgot-page">
      <Link to="/" className="forgot-logo" title="Về trang chủ">
        HR Recruitment
      </Link>

      <h1>Quên mật khẩu</h1>

      {submitted ? (
        <div className="forgot-result">
          <p role="status">
            Yêu cầu hỗ trợ khôi phục mật khẩu của bạn đã được ghi nhận.
            Vui lòng liên hệ quản trị viên để được hỗ trợ.
          </p>

          <Link to="/login" className="forgot-button">
            Quay lại đăng nhập
          </Link>
        </div>
      ) : (
        <>
          <p className="forgot-intro">
            Nhập email tài khoản của bạn để gửi yêu cầu hỗ trợ khôi phục mật
            khẩu.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Nhập email đăng ký"
                required
              />
            </div>

            <button type="submit">Gửi yêu cầu</button>
          </form>

          <p className="forgot-back">
            <Link to="/login">Quay lại đăng nhập</Link>
          </p>
        </>
      )}
    </div>
  );
}

export default ForgotPassword;