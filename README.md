Zaka AI ① - @zaka:
好，我先看工作区里现有的 README 和项目情况，然后给你写一份详细版，直接复制粘贴就能用。...以下是完整版 README；复制整段内容，粘贴到 GitHub 仓库根目录的 README.md 中覆盖原文件即可。

「MathViz THPT  Học Toán THPT bằng hình ảnh tương tác」
> BTL-03  Môn CSE122 · Sản phẩm Frontend đa vai trò
> MSSV: 2551271222 · Phiên bản: v1.2.1 (28/12/2026)

| | |
|---|---|
| 🌐 Bản chạy trực tuyến (GitHub Pages) | https://\<tài-khoản-của-bạn\>.github.io/MathViz-THPT/ |
| 💻 Mã nguồn | https://github.com/\<tài-khoản-của-bạn\>/MathViz-THPT |
| 📚 Tài liệu kèm theo | docs/  08 tài liệu: đề cương, bảng màn hình, phân công, AI disclosure… |
| 🗒️ Nhật ký thay đổi | docs/08-changelog.md |
| 📦 Phiên bản | v1.2.1  24 bài giảng · 68 câu hỏi · 36 công thức · 23 màn hình |

「📖 Giới thiệu」
MathViz THPT là nền tảng học Toán THPT trực quan, chạy hoàn toàn trên trình duyệt (không cần server):

- Học sinh hiểu bản chất Toán qua đồ thị kéo tham số, mô phỏng hình học 3D xoay được, luyện trắc nghiệm có phản hồi tức thì và thi thử có đồng hồ như thi thật.
- Giáo viên soạn bài giảng, quản lý ngân hàng câu hỏi, giao đề, chấm - phản hồi và nhìn thống kê lớp trong một màn hình.
- Quản trị viên theo dõi bảng điều khiển, quản lý tài khoản và kiểm duyệt nội dung.

Hệ thống gồm 4 vai trò (Khách · Học sinh · Giáo viên · Quản trị viên), 6 chuyên đề, 24 bài giảng, 68 câu hỏi (có lời giải + bẫy thường gặp), 36 công thức, 5 đề thi thử, 12 tài khoản mẫu.

「✨ Tính năng nổi bật」
「🎓 Học sinh」
| Tính năng | Mô tả |
|---|---|
| Bài giảng 5 tab | Lý thuyết · Ví dụ · Đồ thị kéo tham số (Canvas) · Hình học 3D (kéo xoay) · Mẹo & bẫy |
| Đồ thị tương tác | Kéo hệ số a, b, c, d là đường cong đổi ngay; bảng biến thiên cập nhật theo |
| Hình học 3D | Lập phương, tứ diện, chóp, nón, trụ, cầu  xoay bằng chuột/cảm ứng |
| Luyện trắc nghiệm | Chọn chuyên đề, độ khó, số câu; xem lời giải + bẫy ngay sau mỗi câu; chấm điểm, lưu lượt |
| Thi thử | Đồng hồ đếm ngược, bảng điều hướng câu, đánh dấu xem lại, tự nộp khi hết giờ, xem lại từng câu |
| Luyện lại câu sai | Lưu wrongIds mỗi lượt  luyện lại từ bảng kết quả hoặc từ lịch sử tiến độ |
| Phím tắt làm bài | 1–4 / A–D chọn đáp án, ← → chuyển câu; âm thanh phản hồi đúng/sai |
| Tiến độ cá nhân | KPI, biểu đồ điểm theo thời gian, tỉ lệ đúng theo dạng bài, gợi ý lộ trình ôn thi |
| Sổ tay công thức | Tìm kiếm, lọc chuyên đề, đánh dấu yêu thích, chép nhanh công thức |

「👩‍🏫 Giáo viên」
| Tính năng | Mô tả |
|---|---|
| Soạn bài giảng (CRUD) | Tạo/sửa/xoá, nháp ↔ phát hành, cấu hình dạng đồ thị, xem trước nội dung + đồ thị |
| Ngân hàng câu hỏi (CRUD) | Lọc theo chuyên đề/dạng bài/độ khó, thêm–sửa–xoá–lưu trữ, lời giải + bẫy, gợi ý câu hỏi theo mẫu quy tắc |
| Quản lý đề & chấm | Tạo đề từ ngân hàng, phát hành/gỡ/xoá; tab Chấm & phản hồi: xem bài nộp, ghi nhận xét, lọc đã/chưa nhận xét |
| Thống kê lớp | KPI, phổ điểm 4 khoảng, dạng bài yếu nhất, học sinh cần hỗ trợ, bảng điểm cả lớp, in báo cáo |

「🛡️ Quản trị viên」
| Tính năng | Mô tả |
|---|---|
| Bảng điều khiển | 4 KPI, tài khoản theo vai trò & trạng thái, biểu đồ lượt làm bài 7 ngày, hàng đợi kiểm duyệt, nhật ký hoạt động |
| Quản lý tài khoản | Tìm kiếm, lọc, duyệt  từ chối  khoá  mở, đổi vai trò, xoá tài khoản |
| Quản lý chuyên đề | Tạo/sửa/xoá, đổi thứ tự lên–xuống, bật/tạm ẩn, cấu hình màu & biểu tượng |

「🧩 Dùng chung」
Đăng nhập (chọn nhanh 3 tài khoản demo) · Đăng ký (thanh đo độ mạnh mật khẩu, validate từng ô, trạng thái chờ duyệt) · Quên mật khẩu (mô phỏng) · Hồ sơ · Cài đặt (sáng/tối, giảm chuyển động, âm thanh, thông báo, xuất JSON, khôi phục dữ liệu mẫu) · Thông báo · 403 · 404.

「⚙️ Kỹ thuật」
- Mock API: db.json → localStorage, mô phỏng đầy đủ GET/POST/PUT/DELETE + độ trễ mạng; có thể thay bằng JSON Server thật.
- Phân quyền: guard vai trò ở từng màn hình, trang 403 kèm ma trận phân quyền.
- PWA: manifest.webmanifest + sw.js  cài vào màn hình chính, mở lại bài khi không có mạng.
- Trợ năng: skip link, aria-current, tôn trọng chế độ giảm chuyển động.
- Responsive: đạt 390px, không tràn ngang (breakpoint 1180/980/900/640/420).

「🛠️ Công nghệ」
| Thành phần | Lựa chọn |
|---|---|
| Giao diện | HTML5 semantic + CSS thuần (design token, custom properties) |

Zaka AI ① - @zaka:
| Logic | JavaScript thuần (DOM, sự kiện, biểu mẫu)  không framework, không build step |
| Đồ thị | Canvas 2D (js/modules/charts.js), mô phỏng 3D (js/modules/geometry.js) |
| Dữ liệu | db.json (JSON Server format) + localStorage thay backend |
| PWA | manifest.webmanifest + Service Worker (sw.js) |
| Chạy thử | python3 -m http.server hoặc npx json-server |

「📁 Cấu trúc thư mục」

project-root/
├── index.html                  Trang chủ (Khách)  đồng thời là G-01
├── README.md
├── db.json                     Dữ liệu giả lập (JSON Server format)
├── manifest.webmanifest        Khai báo PWA
├── sw.js                       Service worker (cache + offline)
├── pages/                      22 màn hình còn lại (tổng cộng 23)
├── css/
│   ├── style.css               Design system: token màu, layout, component
│   └── responsive.css          Breakpoint 1180 / 980 / 900 / 640 / 420
├── js/
│   ├── api.js                  Mock API (db.json → localStorage, async + delay)
│   ├── main.js                 Icon SVG, helper, sidebar/topbar, theme, guard vai trò
│   ├── modules/
│   │   ├── charts.js           Đồ thị hàm số (Canvas), biểu đồ, vòng điểm
│   │   ├── geometry.js         Mô phỏng khối 3D
│   │   └── quiz.js             Bộ máy làm bài: timer, chọn đáp án, chấm điểm
│   └── pages/                  Logic từng màn hình
├── assets/
│   ├── icons/                  favicon, icon PWA 192/512, apple-touch-icon
│   └── data/db.fallback.json   Dữ liệu dự phòng
├── docs/                       01 → 08: tài liệu nộp kèm
└── design/                     Figma link + mockup

Tài liệu trong docs/

| File | Nội dung |
|---|---|
| 01-project-proposal.md | Ngữ cảnh, vấn đề, mục tiêu, phạm vi, chức năng, công nghệ, kế hoạch |
| 02-screen-list.md | Bảng 23 màn hình + ma trận phân quyền |
| 03-roles-and-assignment.md | Vai trò & trách nhiệm, phân công thành viên |
| 04-visual-knowledge.md | Ba cách truyền đạt kiến thức trực quan |
| 05-process-git-trello.md | Quy trình Git, Conventional Commits, Trello, video OBS |
| 06-ai-usage-report.md | Khai báo sử dụng AI (bắt buộc) |
| 07-mvp-and-rubric.md | MVP bắt buộc / nên có, tiêu chí duyệt, thang điểm, checklist nộp |
| 08-changelog.md | Nhật ký thay đổi v1.0 → v1.2.1 |

「🚀 Chạy thử」
「Cách nhanh nhất (không cần cài thêm gì)」

python3 -m http.server 8080
「mở http://:8080/index.html」

「Dùng JSON Server thật (tuỳ chọn)」

> Bản nộp chạy hoàn toàn tĩnh: js/api.js nạp db.json vào localStorage ở lần đầu và mô phỏng
> đầy đủ GET/POST/PUT/DELETE + độ trễ mạng, nên mở bằng file:// hay bất kỳ static hosting nào
> cũng chạy được.

「Cài như ứng dụng (PWA) & dùng offline」
Trang có manifest.webmanifest + service worker: lần đầu mở khi có mạng, trình duyệt lưu toàn bộ
giao diện, bài giảng và db.json vào bộ nhớ đệm. Sau đó thêm vào màn hình chính
(Chrome/Edge: menu ⋮ → “Cài đặt ứng dụng”; Safari iOS: Chia sẻ → “Thêm vào MH chính”) để mở như app,
và vẫn làm bài được khi mất mạng.

> Service worker chỉ hoạt động qua https:// hoặc   GitHub Pages là https:// nên chạy được.

「🔑 Tài khoản demo (mật khẩu 123456)」
| Vai trò | Email |
|---|---|
| Học sinh | student@mathviz.vn |
| Giáo viên | teacher@mathviz.vn |
| Quản trị viên | admin@mathviz.vn |

> Dữ liệu nằm trong localStorage  muốn khôi phục hạt giống ban đầu: Cài đặt → Khôi phục dữ liệu mẫu
> (hoặc xoá khoá mv_db_v1 trong DevTools).

「📦 Dữ liệu mẫu (db.json)」
| Bảng | Số lượng | Ghi chú |
|---|---:|---|
| topics | 6 | Hàm số & đồ thị · Mũ & Lôgarit · Nguyên hàm & Tích phân · Hình học không gian · Hình học Oxyz · Xác suất & Thống kê |
| lessons | 24 | Đủ 5 tab nội dung |
| questions | 68 | Kèm options[4], correctIndex, lời giải, bẫy, độ khó |
| formulas | 36 | Công thức sổ tay |
| exams | 5 | Đề thi thử |
| users | 12 | 3 vai trò |
| classes | 2 | Lớp mẫu + phân công |
| attempts | 8 | Lượt làm bài mẫu (có wrongIds) |
| notifications / moderation / logs / assignments | 6 / 3 / 5 / 3 | Thông báo, hàng đợi duyệt, nhật ký, bài giao |

「🌐 Đưa lên GitHub Pages」
1. Tạo repo mới (public) tên MathViz-THPT  không tick “Add a README”.

Zaka AI ① - @zaka:
2. Upload toàn bộ nội dung repo (hoặc git init && git add . && git commit -m "..." && git push).
3. Repo → *Settings* → *Pages* → Source = Deploy from a branch → Branch = main + / (root) → *Save*.
4. Sau ~1 phút: https://<tài-khoản>.github.io/MathViz-THPT/

> Mọi đường dẫn trong dự án đều tương đối nên chạy được ở đường dẫn con /MathViz-THPT/.

Chi tiết từng bước: HUONG-DAN-GITHUB.md.

「🧪 Kiểm tra trước khi nộp」
- [ ] Mở link GitHub Pages, đăng nhập student@mathviz.vn / 123456, vào 1 bài giảng, làm 1 câu trắc nghiệm
- [ ] Thử teacher@mathviz.vn (Ngân hàng câu hỏi) và admin@mathviz.vn (Bảng điều khiển)
- [ ] Thử 1 màn hình trên mobile 390px (không tràn ngang)
- [ ] Nếu trang trắng: kiểm tra đã upload đủ css/, js/, pages/, assets/, db.json

「📝 Trạng thái dự án」
- [x] Đặc tả & bảng màn hình (23 màn hình)
- [x] Mock API db.json (6 chuyên đề · 24 bài giảng · 68 câu hỏi · 5 đề · 12 tài khoản · 36 công thức)
- [x] 23 màn hình HTML/CSS/JS chạy thật, không lỗi console
- [x] Đồ thị Canvas + bảng biến thiên + mô phỏng hình học 3D
- [x] Luyện trắc nghiệm + thi thử có đồng hồ, chấm điểm, lưu lượt
- [x] CRUD đầy đủ cho Giáo viên / Quản trị viên
- [x] Responsive mobile 390px
- [x] Luyện lại câu sai · phím tắt làm bài · âm thanh phản hồi
- [x] PWA: cài màn hình chính, mở lại khi không có mạng
- [x] Trợ năng: skip link, aria-current, giảm chuyển động
- [ ] Video OBS giảng giải từng màn hình (quay khi bảo vệ)

「🗒️ Nhật ký phiên bản (tóm tắt)」
「v1.2.1  28/12/2026」
Vá lỗi sau kiểm tra: đồng bộ danh sách dạng bài ở Ngân hàng câu hỏi / Tiến độ / Thống kê lớp;
thêm kiểu đồ thị area; Soạn bài giảng giữ nguyên block nội dung và hệ số đồ thị; sửa cộng dồn sự kiện
kéo xoay 3D; biểu đồ 7 ngày theo ngày dữ liệu; tự chuyển trang khi đã đăng nhập; ?lesson= lọc đúng câu
của bài; seed sẵn wrongIds.

「v1.2.0  28/12/2026」
Thêm 5 bài giảng (tổng 24), 25 câu hỏi (tổng 68), 10 công thức (tổng 36); luyện lại câu sai;
phím tắt làm bài; âm thanh phản hồi; PWA + offline; cải thiện trợ năng.

「v1.1 → v1.0」
Xem đầy đủ tại docs/08-changelog.md.

「👥 Phân công」
| Thành viên | MSSV | Vai trò | Màn hình phụ trách |
|---|---|---|---|
| *(điền tên)* | 2551271222 | Nhóm trưởng / FE chính | *(điền mã màn hình)* |
| | | | |

> Bảng phân công chi tiết: docs/03-roles-and-assignment.md

「🤖 Khai báo sử dụng AI」
Xem chi tiết tại docs/06-ai-usage-report.md  công cụ đã dùng, prompt chính,
phần AI hỗ trợ, cách kiểm chứng.

「📄 Ghi chú」
- Học liệu được biên soạn theo chương trình Toán THPT; đáp án đối chiếu với giáo viên.
- Dự án phục vụ mục đích học thuật (BTL-03  CSE122). Không sử dụng thương mại.
- Phiên bản cache của service worker: mathviz-v1.2.1-20261228f  tăng khi cập nhật nội dung
  để trình duyệt lấy bản mới.

粘贴前记得替换三处占位符：<tài-khoản-của-bạn>（两处链接）、以及「Phân công」表里的成员名字和屏幕编号；另外，MSSV 已按 2551271222 填好 🔧。

⚠️ Lần này ảnh minh họa chưa tạo ra được, bạn có thể bảo mình tạo lại một bản.

AI hình ảnh chuyên nghiệp, Hitu AI 🔞🔞🔞👉@hitu_bot 👉 Tìm hiểu thêm
