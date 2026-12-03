# HTTT_08 -- Hệ thống quản lý tuyển dụng nhân sự

## 1. Giới thiệu dự án

### 1.1. Tổng quan

HTTT_08 là dự án xây dựng website **Quản lý Tuyển dụng Nhân sự**, hỗ trợ
kết nối ứng viên với nhà tuyển dụng và hỗ trợ quản trị viên quản lý hoạt
động của hệ thống.

Hệ thống được phát triển theo mô hình phân tầng, gồm backend cung cấp
API và frontend cung cấp giao diện tương tác. Người dùng được phân quyền
theo ba vai trò chính: **Ứng viên (Candidate)**, **Nhà tuyển dụng
(Recruiter)** và **Quản trị viên (Admin)**.

> **Lưu ý về phạm vi:** Tên đề tài ban đầu có đề cập đến việc tích hợp
> API trích xuất dữ liệu từ CV và tin tuyển dụng. Do giới hạn thời gian
> thực hiện, chức năng trích xuất tự động này chưa được triển khai trong
> phiên bản hiện tại. Tài liệu này chỉ mô tả các chức năng đã xây dựng
> việc trích xuất tự động được xem là hướng phát triển trong tương lai.

### 1.2. Công nghệ sử dụng

  Thành phần                       Công nghệ
  -------------------------------- -------------------------
  Backend                          Python, FastAPI
  Frontend                         React, TypeScript, Vite
  Cơ sở dữ liệu                    PostgreSQL
  ORM                              SQLAlchemy
  Quản lý thay đổi cơ sở dữ liệu   Alembic
  Giao tiếp frontend -- backend    HTTP API/REST
  Kiểm tra kiểu dữ liệu frontend   TypeScript

### 1.3. Các nhóm chức năng chính

#### Ứng viên (Candidate)

-   Đăng ký, đăng nhập và quản lý tài khoản.
-   Xem và tìm kiếm tin tuyển dụng.
-   Quản lý thông tin hồ sơ cá nhân và CV.
-   Gửi, theo dõi và quản lý đơn ứng tuyển.
-   Theo dõi lịch sử và lịch phỏng vấn.
-   Gửi yêu cầu đăng ký quyền nhà tuyển dụng.

#### Nhà tuyển dụng (Recruiter)

-   Quản lý tin tuyển dụng: tạo, chỉnh sửa, đăng, theo dõi và hoàn tất
    tin.
-   Xem danh sách hồ sơ ứng tuyển vào các công việc do mình đăng.
-   Xem và tải CV của ứng viên.
-   Cập nhật trạng thái xử lý hồ sơ theo quy trình nghiệp vụ.
-   Tạo và quản lý lịch phỏng vấn.
-   Cập nhật kết quả phỏng vấn.

#### Quản trị viên (Admin)

-   Xem thống kê tổng quan hệ thống.
-   Quản lý tài khoản người dùng và trạng thái hoạt động.
-   Xem xét, phê duyệt hoặc từ chối yêu cầu trở thành nhà tuyển dụng.
-   Quản lý tin tuyển dụng.
-   Quản lý hồ sơ ứng tuyển.

### 1.4. Cấu trúc thư mục tổng quát

Dự án được tổ chức thành hai phần chính:

``` text
HTTT_08/
├── backend/       # Mã nguồn API và xử lý nghiệp vụ
│   ├── app/
│   ├── alembic/
│   └── ...
└── frontend/      # Mã nguồn giao diện React
    ├── src/
    ├── public/
    └── ...
```

Cấu trúc chi tiết có thể thay đổi theo phiên bản mã nguồn hiện tại.

------------------------------------------------------------------------

## 2. Yêu cầu môi trường

Trước khi cài đặt, cần chuẩn bị:

-   Windows 10/11 hoặc môi trường tương đương.
-   Python và pip.
-   Node.js và npm.
-   PostgreSQL.
-   Git (nếu tải mã nguồn từ GitHub).

Các phiên bản đã được sử dụng trong quá trình phát triển gồm Node.js
24.21.0 và npm 11.19.0. Phiên bản Python và PostgreSQL cần phù hợp với
cấu hình của mã nguồn dự án.

Kiểm tra các công cụ trong PowerShell:

``` powershell
python --version
pip --version
node --version
npm --version
psql --version
```

------------------------------------------------------------------------

## 3. Cài đặt dự án trên Windows

### 3.1. Lấy mã nguồn

Nếu sử dụng Git:

``` powershell
git clone https://github.com/LeDinhHoang-tncc/httt_08-hr.git
cd httt_08
```

### 3.2. Cấu hình cơ sở dữ liệu PostgreSQL

1.  Khởi động dịch vụ PostgreSQL trên Windows.
2.  Tạo cơ sở dữ liệu có tên `httt08_hr`.
3.  Tạo tài khoản cơ sở dữ liệu nếu dự án chưa có tài khoản phù hợp.
    Trong quá trình phát triển, tài khoản được sử dụng là `hr_app`.
4.  Cấu hình chuỗi kết nối trong tệp cấu hình môi trường hoặc cấu hình
    database mà backend hiện tại đang sử dụng.

Ví dụ minh họa chuỗi kết nối PostgreSQL:

``` text
postgresql://hr_app:<MAT_KHAU>@localhost:5432/httt08_hr
```

Thay `<MAT_KHAU>` bằng mật khẩu thực tế. Tên biến môi trường và vị trí
khai báo chuỗi kết nối phải được đối chiếu với mã nguồn trong
`backend/app/core/` trước khi chạy. Không đưa mật khẩu thật lên GitHub
hoặc tài liệu công khai.

### 3.3. Cài đặt Backend

Mở PowerShell tại thư mục backend:

``` powershell
cd HTTT_08\backend
```

Tạo môi trường ảo Python:

``` powershell
python -m venv .venv
```

Kích hoạt môi trường ảo:

``` powershell
.\.venv\Scripts\Activate.ps1
```

Nếu PowerShell chặn việc kích hoạt script, có thể cho phép trong phiên
hiện tại:

``` powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Cài đặt các thư viện:

``` powershell
pip install -r requirements.txt
```

Nếu dự án không có `requirements.txt`, cần xem tệp quản lý phụ thuộc
hiện có của backend và cài đặt theo tệp đó; không tự tạo danh sách thư
viện thay thế khi chưa kiểm tra mã nguồn.

Chạy migration để tạo/cập nhật cấu trúc cơ sở dữ liệu:

``` powershell
alembic upgrade head
```

Khởi chạy backend:

``` powershell
python -m uvicorn app.main:app --reload
```

Sau khi khởi động thành công:

-   API backend: `http://127.0.0.1:8000`
-   Tài liệu API Swagger: `http://127.0.0.1:8000/docs`

Giữ cửa sổ PowerShell này mở trong thời gian sử dụng hệ thống.

### 3.4. Cài đặt Frontend

Tạo một cửa sổ PowerShell khác:

``` powershell
cd HTTT_08\frontend
```

Cài đặt các gói phụ thuộc:

``` powershell
npm install
```

Khởi chạy giao diện:

``` powershell
npm run dev
```

Vite sẽ hiển thị địa chỉ truy cập trong cửa sổ terminal, thông thường
là:

``` text
http://localhost:5173
```

Mở địa chỉ được Vite cung cấp bằng trình duyệt.

### 3.5. Kiểm tra sau khi cài đặt

-   Đảm bảo dịch vụ PostgreSQL đang hoạt động.
-   Đảm bảo backend khởi chạy thành công và truy cập được `/docs`.
-   Đảm bảo frontend khởi chạy thành công.
-   Thử đăng ký hoặc đăng nhập để kiểm tra kết nối giữa frontend,
    backend và cơ sở dữ liệu.
-   Nếu xảy ra lỗi kết nối, kiểm tra cấu hình database, thông tin tài
    khoản, cổng PostgreSQL và cấu hình CORS của backend.

------------------------------------------------------------------------

## 4. Hướng dẫn sử dụng khái quát

1.  Người dùng truy cập website và đăng ký hoặc đăng nhập.
2.  Ứng viên tìm kiếm công việc phù hợp, gửi hồ sơ và theo dõi trạng
    thái ứng tuyển.
3.  Nhà tuyển dụng đăng tin tuyển dụng, xem hồ sơ ứng viên và tổ chức
    phỏng vấn.
4.  Quản trị viên quản lý tài khoản, xét duyệt yêu cầu quyền nhà tuyển
    dụng và theo dõi dữ liệu hệ thống.

Các thao tác chi tiết và hình ảnh minh họa từng màn hình sẽ được trình
bày trong phần phụ lục hướng dẫn sử dụng của báo cáo tiểu luận.

------------------------------------------------------------------------

## 5. Lưu ý về phạm vi phiên bản

Phiên bản hiện tại tập trung vào quy trình quản lý tuyển dụng cơ bản:
quản lý tài khoản và phân quyền, quản lý tin tuyển dụng, quản lý hồ sơ
ứng tuyển, quản lý CV và quản lý phỏng vấn.

Chức năng tích hợp API để tự động trích xuất thông tin từ CV và tin
tuyển dụng **chưa được thực hiện**. Vì vậy, không sử dụng tài liệu này
để kết luận rằng hệ thống đã có khả năng phân tích hoặc trích xuất dữ
liệu tự động. Chức năng đó có thể được nghiên cứu và bổ sung trong các
phiên bản tiếp theo.
