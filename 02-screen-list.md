# 02 — Bảng màn hình (Screen List)

Tổng: **23 màn hình** đã hiện thực — 3 Khách · 5 Học sinh · 4 Giáo viên · 3 Quản trị · 9 màn hình dùng chung (index dùng chung cho Khách + C-01…C-09).

Quy ước cột:
- **TỆP**: tên tệp HTML thật trong dự án (khớp đúng bảng kiểm kê của đề BTL-03).
- **CRUD**: `R` đọc · `C` tạo · `U` sửa · `D` xoá/lưu trữ.
- **Trạng thái**: ✅ đã hiện thực + chạy được (không lỗi console trên trình duyệt).

## A. Khách — 3 màn hình

| Mã | Tệp | Giao diện | CRUD | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|---|
| G-01 | `index.html` | Trang chủ giới thiệu | R | Hero + 3 cách trực quan hoá + chuyên đề nổi bật + đề mẫu + bảng vai trò + tài khoản demo | `/topics`, `/exams`, `/questions` | ✅ |
| G-02 | `topics.html` | Danh sách chuyên đề | R | Tìm kiếm, lọc theo khối 10/11/12, sắp xếp, modal chi tiết chuyên đề | `/topics`, `/lessons`, `/questions` | ✅ |
| G-03 | `sample-library.html` | Thư viện đề mẫu | R | Lọc theo loại đề/chuyên đề, xem cấu trúc đề, phân bố độ khó, câu hỏi mẫu có giải thích, đồ thị mẫu | `/exams?status=published` | ✅ |

## B. Học sinh — 5 màn hình

| Mã | Tệp | Giao diện | CRUD | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|---|
| S-01 | `lesson-view.html` | Học bài tương tác | R/U | 5 tab: lý thuyết · ví dụ · **đồ thị kéo tham số (Canvas)** · **hình học 3D (kéo xoay)** · mẹo & bẫy. Đánh dấu đã học, bảng biến thiên tự cập nhật | `/lessons/:id`, `/questions?lessonId=` | ✅ |
| S-02 | `quiz-taking.html` | Làm đề luyện | R/C | Chọn chuyên đề + độ khó + số câu, làm từng câu có lời giải & bẫy ngay lập tức, chấm điểm, liệt kê câu sai, lưu lượt làm | `/questions`, `POST /attempts` | ✅ |
| S-03 | `mock-exam.html` | Thi thử | R/C | Đồng hồ đếm ngược, bảng điều hướng câu, đánh dấu xem lại, nộp bài, tự nộp khi hết giờ, kết quả + xem lại từng câu | `/exams`, `/questions`, `POST /attempts` | ✅ |
| S-04 | `my-progress.html` | Bảng điểm & tiến độ | R | KPI, biểu đồ điểm theo thời gian, tỉ lệ đúng theo dạng bài, **gợi ý lộ trình ôn thi**, lịch sử làm bài có lọc | `/attempts?userId=` | ✅ |
| S-05 | `formula-sheet.html` | Bảng công thức | R/U | Tìm kiếm, lọc chuyên đề, đánh dấu công thức yêu thích, chép công thức | `/formulas` | ✅ |

## C. Giáo viên — 4 màn hình

| Mã | Tệp | Giao diện | CRUD | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|---|
| T-01 | `lesson-editor.html` | Soạn bài giảng | C/R/U/D | Bảng bài giảng, tạo/sửa/xoá, chuyển nháp ↔ phát hành, cấu hình dạng đồ thị, xem trước nội dung + đồ thị | `/lessons` | ✅ |
| T-02 | `question-bank.html` | Ngân hàng câu hỏi | C/R/U/D | Lọc theo chuyên đề/dạng bài/độ khó, thêm–sửa–xoá–lưu trữ câu hỏi, lời giải + bẫy, **gợi ý câu hỏi theo mẫu quy tắc** | `/questions` | ✅ |
| T-03 | `exam-manager.html` | Quản lý đề & chấm | C/R/U | Tạo đề từ ngân hàng câu hỏi, phát hành/gỡ đề, xoá đề; tab **Chấm & phản hồi**: danh sách bài nộp, ghi nhận xét, lọc đã/chưa nhận xét | `/exams`, `/attempts` | ✅ |
| T-04 | `class-stats.html` | Thống kê lớp | R | Chọn lớp, KPI, phổ điểm 4 khoảng, dạng bài yếu nhất của lớp, học sinh cần hỗ trợ, bảng điểm cả lớp, in báo cáo | `/classes/:id`, `/attempts`, `/users` | ✅ |

## D. Quản trị viên — 3 màn hình

| Mã | Tệp | Giao diện | CRUD | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|---|
| A-01 | `admin-dashboard.html` | Bảng điều khiển | R/U | 4 KPI, tài khoản theo vai trò & trạng thái, biểu đồ lượt làm bài 7 ngày, **hàng đợi kiểm duyệt** (duyệt/từ chối), nhật ký hoạt động | `/users`, `/attempts`, `/moderation`, `/logs` | ✅ |
| A-02 | `admin-users.html` | Quản lý tài khoản | C/R/U/D | Tìm kiếm, lọc vai trò/trạng thái, duyệt – từ chối – khoá – mở, đổi vai trò, xoá tài khoản | `/users` | ✅ |
| A-03 | `admin-topics.html` | Quản lý chuyên đề | C/R/U/D | Tạo/sửa/xoá chuyên đề, đổi thứ tự lên–xuống, bật/tạm ẩn, cấu hình màu & biểu tượng | `/topics` | ✅ |

## E. Màn hình dùng chung — 9

| Mã | Tệp | Ghi chú | Trạng thái |
|---|---|---|---|
| C-01 | `index.html` | Trang chủ (đồng thời là G-01) | ✅ |
| C-02 | `login.html` | Đăng nhập, 3 tài khoản demo chọn nhanh, thông báo lỗi theo trạng thái tài khoản | ✅ |
| C-03 | `register.html` | Đăng ký, thanh đo độ mạnh mật khẩu, validate từng ô, trạng thái "chờ duyệt" | ✅ |
| C-04 | `forgot-password.html` | Gửi liên kết đặt lại (mô phỏng, hiện token ngay trên màn hình) | ✅ |
| C-05 | `profile.html` | Hồ sơ: sửa tên/khối/màu đại diện, thống kê học tập, đổi mật khẩu có kiểm tra mật khẩu cũ | ✅ |
| C-06 | `settings.html` | Sáng/tối, giảm chuyển động, âm thanh, 3 tuỳ chọn thông báo, xuất JSON, khôi phục dữ liệu mẫu | ✅ |
| C-07 | `notifications.html` | Lọc tất cả/chưa đọc/đã đọc, đánh dấu đã đọc từng cái & tất cả | ✅ |
| C-08 | `403.html` | Sai vai trò — hiển thị vai trò hiện tại + ma trận phân quyền | ✅ |
| C-09 | `404.html` | Không tìm thấy trang + 3 lối đi nhanh | ✅ |

## F. Bảng kiểm kê màn hình bắt buộc (theo mục 08 của đề)

| Vai trò | Mục tiêu | Nhiệm vụ | Màn hình | Tệp | CRUD |
|---|---|---|---|---|---|
| Khách | Giới thiệu khóa | Xem khóa & bài mẫu công khai | Trang chủ | `index.html` | R |
| Khách | Biết thông tin khóa & đăng ký | Xem chuyên đề luyện thi | Trang chuyên đề | `topics.html` | R/C |
| Khách | Xem học liệu mẫu | Duyệt đề minh họa & đồ thị | Thư viện đề mẫu | `sample-library.html` | R |
| Học sinh | Học chuyên đề trực quan | Xem bài giảng kèm đồ thị | Học bài | `lesson-view.html` | R |
| Học sinh | Luyện trắc nghiệm | Làm đề trắc nghiệm đúng giờ | Làm đề luyện | `quiz-taking.html` | R/C |
| Học sinh | Kiểm tra năng lực | Làm đề thi thử tính điểm | Thi thử | `mock-exam.html` | R/C |
| Học sinh | Theo dõi tiến độ | Xem điểm, tiến độ, gợi ý ôn | Bảng điểm & tiến độ | `my-progress.html` | R |
| Học sinh | Ôn công thức | Xem bảng tổng hợp công thức | Bảng công thức | `formula-sheet.html` | R |
| Giáo viên | Dựng học liệu | Soạn bài giảng chuyên đề | Soạn bài giảng | `lesson-editor.html` | C/R/U/D |
| Giáo viên | Quản lý ngân hàng câu hỏi | Phân loại dạng bài, độ khó | Ngân hàng câu hỏi | `question-bank.html` | C/R/U/D |
| Giáo viên | Ra đề & chấm | Tạo đề, chấm, phản hồi | Quản lý đề & chấm | `exam-manager.html` | C/R/U |
| Giáo viên | Xem thống kê lớp | Xem điểm, độ khó, học sinh yếu | Thống kê lớp | `class-stats.html` | R |
| Quản trị viên | Quản lý tài khoản | Duyệt/hủy tài khoản, gán vai trò | Quản lý tài khoản | `admin-users.html` | C/R/U/D |
| Quản trị viên | Quản lý chuyên đề | Tạo chuyên đề, cấu trúc, thứ tự | Quản lý chuyên đề | `admin-topics.html` | C/R/U/D |
| Quản trị viên | Bảng điều khiển | Báo cáo tổng, số người dùng, tỉ lệ hoàn thành | Bảng điều khiển | `admin-dashboard.html` | R/U |

## F.1. Bổ sung v1.2.0 (không thêm màn hình mới — chỉ làm dày nội dung và tiện ích)

- Nội dung: 24 bài giảng (thêm 5 bài: Hàm số mũ – lôgarit · Ứng dụng thực tế của tích phân · Toạ độ hoá hình học không gian · Góc – khoảng cách trong Oxyz · Thống kê mô tả), 68 câu hỏi, 36 công thức.
- S-02 Làm đề luyện: thêm phím tắt 1–4 / A–D chọn đáp án, ← → chuyển câu, âm thanh đúng/sai, nút **Luyện lại N câu sai** trong bảng kết quả.
- S-04 Tiến độ: chi tiết mỗi lượt có nút **Luyện lại câu sai** (mở S-02 với `?wrong=<id lượt>`).
- Toàn hệ thống: PWA (manifest + service worker) cài được vào màn hình chính và mở offline; skip link, `aria-current` cho mục đang chọn, giảm chuyển động.

## G. Ma trận phân quyền (thực thi bằng `data-require` + `guard()`)

| Màn hình | Khách | Học sinh | Giáo viên | Quản trị |
|---|:--:|:--:|:--:|:--:|
| `index.html` · `topics.html` · `sample-library.html` | ✅ | ✅ | ✅ | ✅ |
| `login` · `register` · `forgot-password` · `403` · `404` | ✅ | ✅ | ✅ | ✅ |
| `lesson-view.html` | chuyển hướng đăng nhập | ✅ | ✅ | ✅ |
| `quiz-taking.html` · `mock-exam.html` · `formula-sheet.html` | ❌ | ✅ | ✅ | ✅ |
| `my-progress.html` | ❌ | ✅ | ❌ (403) | ❌ (403) |
| `lesson-editor.html` · `question-bank.html` · `exam-manager.html` · `class-stats.html` | ❌ | ❌ (403) | ✅ | ✅ |
| `admin-users.html` · `admin-topics.html` · `admin-dashboard.html` | ❌ | ❌ (403) | ❌ (403) | ✅ |
| `profile.html` · `settings.html` · `notifications.html` | cần đăng nhập | ✅ | ✅ | ✅ |

Cách thực thi: mỗi `<body>` khai báo `data-require="student"` (hoặc `teacher,admin`, `admin`, `student,teacher,admin`).
`js/main.js` đọc thuộc tính này trước khi vẽ giao diện:

- chưa đăng nhập → `login.html?next=<trang đang mở>`
- sai vai trò → `403.html?role=<vai trò hiện tại>`
