from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.schemas.user import UserRegister


def register_user(db: Session, data: UserRegister) -> User:
    """Đăng ký tài khoản Candidate hoặc yêu cầu quyền Recruiter."""

    email = str(data.email).strip().lower()

    existing_user = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_user:
        raise ValueError("Email đã được sử dụng.")

    # Tất cả tài khoản đăng ký mới đều bắt đầu với role candidate.
    # Nếu yêu cầu Recruiter thì chuyển trạng thái sang pending.
    recruiter_status = (
        "pending"
        if data.requested_role == "recruiter"
        else "not_requested"
    )

    user = User(
        email=email,
        full_name=data.full_name.strip(),
        hashed_password=hash_password(data.password),
        role="candidate",
        recruiter_status=recruiter_status,
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise

    return user


def login_user(
    db: Session,
    email: str,
    password: str,
) -> tuple[User, str]:
    """Xác thực tài khoản và tạo access token."""

    normalized_email = email.strip().lower()

    user = db.scalar(
        select(User).where(User.email == normalized_email)
    )

    if (
        user is None
        or not verify_password(password, user.hashed_password)
    ):
        raise ValueError("Email hoặc mật khẩu không chính xác.")

    if not user.is_active:
        raise ValueError("Tài khoản đã bị vô hiệu hóa.")

    token = create_access_token(user.id)

    return user, token

def request_recruiter_access(db: Session, user: User) -> User:
    """Gửi hoặc gửi lại yêu cầu trở thành Recruiter."""

    if user.role != "candidate":
        raise ValueError("Chỉ tài khoản Candidate mới được gửi yêu cầu.")

    if user.recruiter_status not in {"not_requested", "rejected"}:
        raise ValueError("Yêu cầu Recruiter đã được gửi hoặc đã được duyệt.")

    user.recruiter_status = "pending"

    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise

    return user

def change_user_password(
    db: Session,
    user: User,
    current_password: str,
    new_password: str,
) -> User:
    """Đổi mật khẩu cho tài khoản đang đăng nhập."""

    if not verify_password(current_password, user.hashed_password):
        raise ValueError("Mật khẩu hiện tại không chính xác.")

    if current_password == new_password:
        raise ValueError("Mật khẩu mới phải khác mật khẩu hiện tại.")

    user.hashed_password = hash_password(new_password)

    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise

    return user