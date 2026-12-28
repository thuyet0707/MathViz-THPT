# 03 — Vai trò, trách nhiệm & phân công

## 1. Bảng vai trò & trách nhiệm

| Vai trò | Được làm gì | Bị chặn gì | Màn hình vào |
|---|---|---|---|
| **Khách** | Xem trang chủ, danh sách chủ đề, thư viện bài mẫu, đọc giới thiệu | Không luyện tập, không lưu tiến độ, không vào khu giáo viên/quản trị | G-01, G-02, G-03 |
| **Học sinh** | Xem bài giảng, luyện trắc nghiệm, thi thử, xem tiến độ, sổ tay công thức | Không tạo/sửa nội dung, không xem dữ liệu lớp khác | S-01 → S-05 |
| **Giáo viên** | Tạo/sửa câu hỏi, giao bài, chấm & phản hồi, xem thống kê lớp mình phụ trách | Không quản lý tài khoản, không xoá dữ liệu hệ thống | T-01 → T-04 |
| **Quản trị viên** | Xem bảng điều khiển, quản lý người dùng, kiểm duyệt nội dung | Không sửa điểm đã chốt (chỉ mở lại theo quy trình) | A-01 → A-03 |

## 2. Ai làm gì trong hệ thống (nghiệp vụ)

| Hoạt động | Khách | Học sinh | Giáo viên | Quản trị |
|---|:--:|:--:|:--:|:--:|
| Đăng ký / đăng nhập | ✅ | ✅ | ✅ | ✅ |
| Xem bài giảng mẫu | ✅ | ✅ | ✅ | ✅ |
| Làm bài luyện tập | ❌ | ✅ | ❌ | ❌ |
| Nộp bài thi thử | ❌ | ✅ | ❌ | ❌ |
| Xem tiến độ bản thân | ❌ | ✅ | ❌ | ❌ |
| Tạo câu hỏi | ❌ | ❌ | ✅ | ✅ |
| Giao bài cho lớp | ❌ | ❌ | ✅ | ✅ |
| Chấm điểm & phản hồi | ❌ | ❌ | ✅ | ✅ |
| Xem thống kê lớp | ❌ | ❌ | ✅ (lớp mình) | ✅ |
| Quản lý người dùng | ❌ | ❌ | ❌ | ✅ |
| Duyệt nội dung | ❌ | ❌ | ❌ | ✅ |

## 3. Phân công thành viên

> Điền tên thật + MSSV của nhóm trước khi nộp. Cột "Màn hình phụ trách" phải khớp mã ở `02-screen-list.md`.

| Thành viên | MSSV | Vai trò nhóm | Màn hình phụ trách | Tài liệu phụ trách | Nhánh Git |
|---|---|---|---|---|---|
| Nguyễn Văn A | 2251xxxx | Nhóm trưởng / FE chính | G-01, G-02, G-03, S-01 | `project-proposal.md`, `screen-list.md` | `dev/a-fe` |
| Trần Thị B | 2251xxxx | FE + UI/UX | S-02, S-03, S-04, `responsive.css` | `design/`, `mockups/` | `feat/b-quiz-flow` |
| Lê Văn C | 2251xxxx | FE + JS module | S-05, T-01, `js/modules/chart.js` | `visual-knowledge.md` | `feat/c-chart` |
| Phạm Thị D | 2251xxxx | FE + quản trị | T-02, T-03, T-04 | `mvp-and-rubric.md` | `feat/d-teacher` |
| Hoàng Văn E | 2251xxxx | Data + QA | A-01, A-02, A-03, `db.json` | `ai-usage-report.md`, kịch bản test | `feat/e-admin` |

## 4. Quy ước làm việc nhóm

- Mỗi task trên Trello gắn: mã task, màn hình, người phụ trách, deadline, nhánh Git, link PR.
- Mọi thay đổi đi qua PR → ít nhất **1 người review** → merge vào `dev`; chỉ nhóm trưởng merge `dev` → `main`.
- Họp nhanh 15 phút đầu mỗi buổi: hôm qua làm gì, hôm nay làm gì, đang vướng gì.
- Không ai push trực tiếp lên `main`. Commit phải theo Conventional Commits (xem `05-process-git-trello.md`).

## 5. Trách nhiệm khi bảo vệ

Mỗi thành viên phải:
1. Giảng lại được **màn hình mình làm** trong video OBS (mục 18).
2. Trả lời được "vì sao chọn cách này" (bố cục, dữ liệu, xử lý trạng thái).
3. Chỉ ra được **đoạn code AI hỗ trợ** và cách mình kiểm chứng (mục 21).
