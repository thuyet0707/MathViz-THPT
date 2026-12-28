# MathViz THPT — Nền tảng học Toán THPT trực quan

> Đồ án môn CSE122 — BTL-03. Repo: `cse122-mathviz-thpt-teamXX`
> Stack: HTML5 semantic + CSS (Bootstrap tuỳ chọn) + JavaScript thuần (DOM, sự kiện, biểu mẫu) + mock API `db.json` (JSON Server).

## 1. Bài toán

Học sinh THPT học Toán chủ yếu qua công thức và lời giải mẫu, thiếu trực quan nên khó hình dung bản chất (đồ thị hàm số, dạng bài, phân bố đáp án). Giáo viên thiếu công cụ nhìn nhanh mức độ nắm bài của cả lớp. MathViz THPT giải quyết bằng cách biến kiến thức thành **hình ảnh tương tác + luyện tập có phản hồi tức thì + thống kê cho giáo viên**.

## 2. Bốn vai trò

| Vai trò | Quyền chính |
|---|---|
| Khách (chưa đăng nhập) | Xem trang chủ, danh sách chủ đề, thư viện bài mẫu; bị chặn ở các màn hình nghiệp vụ |
| Học sinh | Xem bài giảng + đồ thị tương tác, luyện trắc nghiệm, thi thử, xem tiến độ, sổ tay công thức |
| Giáo viên | Ngân hàng câu hỏi, giao bài, chấm & phản hồi, thống kê lớp |
| Quản trị viên | Bảng điều khiển, quản lý người dùng, kiểm duyệt nội dung |

Chi tiết: `docs/03-roles-and-assignment.md`.

## 3. Cấu trúc repo

```
project-root/
├── README.md
├── docs/            (project-proposal, screen-list, team-assignment, ai-usage-report, ...)
├── design/          (figma-link.txt, mockups/)
├── pages/           (22 màn hình: 15 nghiệp vụ + 7 dùng chung; index.html ở gốc)
├── assets/          (images, icons, data/)
├── css/             (style.css, responsive.css)
├── js/              (main.js, api.js, modules/)
├── manifest.webmanifest  (cài như app trên điện thoại)
├── sw.js            (service worker — mở lại trang khi không có mạng)
└── db.json          (mock API — JSON Server)
```

## 4. Chạy thử

Cách nhanh nhất (không cần cài gì thêm):

```bash
python3 -m http.server 8080
# mở http://localhost:8080/index.html
```

Nếu muốn dùng JSON Server thật thay cho lớp mock API trong `js/api.js`:

```bash
npx json-server --watch db.json --port 3000
```

> Lưu ý: phiên bản nộp bài chạy hoàn toàn tĩnh — `js/api.js` nạp `db.json` vào `localStorage`
> ở lần đầu và mô phỏng đầy đủ `GET/POST/PUT/DELETE` + độ trễ mạng, nên mở bằng `file://`
> hoặc bất kỳ static hosting nào cũng chạy được.

### Cài như ứng dụng (PWA) và dùng offline

Trang có `manifest.webmanifest` + service worker: lần đầu mở khi có mạng, trình duyệt sẽ lưu
toàn bộ giao diện, bài giảng và `db.json` vào bộ nhớ đệm. Sau đó có thể **thêm vào màn hình chính**
(Chrome/Edge: menu ⋮ → “Cài đặt ứng dụng”; Safari iOS: Chia sẻ → “Thêm vào MH chính”) để mở như app,
và vẫn làm bài được khi mất mạng.

### Tài khoản demo (mật khẩu `123456`)

| Vai trò | Email |
|---|---|
| Học sinh | `student@mathviz.vn` |
| Giáo viên | `teacher@mathviz.vn` |
| Quản trị viên | `admin@mathviz.vn` |

## 5. Tài liệu trong `docs/`

| File | Nội dung |
|---|---|
| `01-project-proposal.md` | Ngữ cảnh, vấn đề, mục tiêu, phạm vi, chức năng, công nghệ, kế hoạch |
| `02-screen-list.md` | Bảng 23 màn hình: mã, tệp, vai trò, chức năng, dữ liệu, trạng thái + ma trận phân quyền |
| `03-roles-and-assignment.md` | Vai trò & trách nhiệm + phân công thành viên |
| `04-visual-knowledge.md` | Ba cách truyền đạt kiến thức trực quan (mục 11) |
| `05-process-git-trello.md` | Quy trình Git, quy ước commit, board Trello, video OBS |
| `06-ai-usage-report.md` | Khai báo sử dụng AI (mục 21) |
| `07-mvp-and-rubric.md` | MVP bắt buộc / nên có / có thì tốt, tiêu chí duyệt, thang điểm, checklist nộp |

## 6. Trạng thái

- [x] Đặc tả & bảng màn hình (23 màn hình)
- [x] Mock API `db.json` (6 chuyên đề · **24 bài giảng** · **68 câu hỏi** · 5 đề · 12 tài khoản · **36 công thức**)
- [x] 23 màn hình HTML/CSS/JS (chạy thật, không lỗi console)
- [x] Đồ thị Canvas + bảng biến thiên + mô phỏng hình học 3D
- [x] Luyện trắc nghiệm + thi thử có đồng hồ, chấm điểm, lưu lượt làm
- [x] CRUD đầy đủ cho Giáo viên / Quản trị viên
- [x] Responsive mobile 390px (không tràn ngang)
- [x] **Luyện lại câu sai** ngay từ kết quả bài làm hoặc từ lịch sử tiến độ
- [x] **Phím tắt làm bài** (1–4 / A–D chọn đáp án, ← → chuyển câu) + âm thanh phản hồi
- [x] **PWA**: cài vào màn hình chính, mở lại được khi không có mạng
- [x] Trợ năng: bỏ qua menu (skip link), tiêu đề mục đang chọn, tôn trọng chế độ giảm chuyển động
- [ ] Video OBS giảng giải từng màn hình (phần sinh viên tự quay khi bảo vệ)

## 6.1. Cập nhật gần nhất (v1.2.1)

- Bổ sung 5 bài giảng mới: Hàm số mũ – lôgarit · Ứng dụng thực tế của tích phân · Toạ độ hoá hình học không gian · Góc – khoảng cách trong Oxyz · Thống kê mô tả.
- Bổ sung 25 câu hỏi (tổng 68) và 10 công thức (tổng 36), phủ đủ 6 chuyên đề.
- Luyện lại câu sai: lưu danh sách câu sai của mỗi lượt, luyện lại từ kết quả hoặc từ lịch sử.
- Phím tắt làm bài, âm thanh phản hồi khi đúng/sai, PWA + chế độ offline, cải thiện trợ năng.

**v1.2.1 — vá lỗi sau kiểm tra:** đồng bộ danh sách dạng bài ở Ngân hàng câu hỏi / Tiến độ / Thống kê lớp; thêm kiểu đồ thị `area` cho màn hình Bài giảng; Soạn bài giảng giữ nguyên block nội dung và hệ số đồ thị; sửa cộng dồn sự kiện kéo xoay 3D; biểu đồ 7 ngày ở Bảng điều khiển theo ngày dữ liệu; tự chuyển trang khi đã đăng nhập; `?lesson=` lọc đúng câu của bài; seed sẵn `wrongIds`.

## 7. Cấu trúc mã nguồn

```
index.html              Trang chủ (Khách) — đồng thời là G-01
pages/                  22 màn hình còn lại
css/style.css           Design system: token màu, layout, component
css/responsive.css      Breakpoint 1180 / 980 / 900 / 640 / 420
js/api.js               Mock API (nạp db.json → localStorage, async + delay)
js/main.js              Icon SVG, helper, khung sidebar/topbar, theme, guard vai trò
js/modules/charts.js    Đồ thị hàm số (Canvas), biểu đồ cột/đường, vòng điểm
js/modules/geometry.js  Mô phỏng khối 3D (lập phương, tứ diện, chóp, nón, trụ, cầu)
js/modules/quiz.js      Bộ máy làm bài: timer, chọn đáp án, chấm điểm theo dạng bài
js/pages/*.js           Logic từng màn hình (1 tệp / nhóm màn hình)
manifest.webmanifest    Khai báo PWA (tên, icon, lối tắt, màu)
sw.js                   Service worker: cache giao diện + dữ liệu để mở offline
db.json                 Dữ liệu giả lập (JSON Server format)
assets/                 favicon, ảnh, dữ liệu dự phòng
docs/                   Tài liệu nộp kèm
design/                 Figma link + mockup
```

