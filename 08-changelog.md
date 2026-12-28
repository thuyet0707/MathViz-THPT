# 08 — Nhật ký thay đổi (Changelog)

## v1.2.1 — 28/12/2026

### Sửa lỗi
- **Ngân hàng câu hỏi**: bổ sung 9 dạng bài mới của v1.2.0 (`gtln_gtnn`, `logarit`, `nhi_thuc`, `goc_khoang_cach`, `pt_mu_logarit`, `ham_so_mu_log`, `ung_dung_tich_phan`, `toa_do_hoa`, `thong_ke`) vào danh sách chọn — trước đây mở "Sửa" một câu hỏi mới sẽ ngầm đổi dạng bài về "Tìm cực trị". Nút "Gợi ý câu hỏi" cũng không còn gán mẫu cực trị cho dạng bài không có mẫu.
- **Tiến độ của tôi**: bổ sung nhãn cho 5 dạng bài còn thiếu (`GTLN – GTNN`, `Biểu thức lôgarit`, `Phương trình mũ – lôgarit`, `Nhị thức Newton`, `Góc – khoảng cách Oxyz`) — không còn hiện khoá thô.
- **Thống kê lớp**: bổ sung nhãn cho 9 dạng bài mới thay vì hiện khoá thô.
- **Đồ thị "area"**: thêm kiểu "Diện tích dưới parabol" vào bộ chọn của màn hình Bài giảng; công thức và bảng biến thiên hiển thị đúng `y = ax²` thay vì công thức bậc ba. Bỏ kiểu `poly` (không được engine hỗ trợ) khỏi trình soạn bài, thêm `area`.
- **Soạn bài giảng**: lưu bài không còn làm mất các khối nội dung phong phú (bảng, công thức, ghi chú) và không ghi đè hệ số `c`, `d` của đồ thị (trước đây sửa một bài mũ/lôgarit/phân thức là đồ thị bị đổi).
- **Hình học 3D**: gỡ bộ nghe sự kiện kéo xoay trước khi gắn lại — đổi khối hoặc chuyển tab nhiều lần không còn cộng dồn tốc độ kéo.
- **Bảng điều khiển**: biểu đồ "7 ngày gần nhất" neo theo ngày của lượt nộp mới nhất trong dữ liệu thay vì ghim cứng 27/12/2026 (mở sang tháng sau vẫn có số, không ra toàn số 0).
- **Đăng nhập**: đã đăng nhập mà bấm "Làm bài" từ Thư viện đề mẫu (`login.html?next=…`) thì tự chuyển thẳng tới đề thay vì dừng ở trang đăng nhập.
- **Luyện trắc nghiệm**: nút "Luyện tập" ở bài giảng (`?lesson=<id>`) đã lọc đúng câu hỏi của bài đó (trước đây tham số bị bỏ qua).
- **Dữ liệu mẫu**: 8 lượt làm bài seed sẵn có thêm `wrongIds` nên nút "Luyện lại câu sai" trong Tiến độ hiện ngay khi demo.
- **Trang chủ**: đổi nền sáng/tối thì đồ thị ở khối hero vẽ lại theo bảng màu mới.

## v1.2.0 — 28/12/2026

### Nội dung học
- Thêm 5 bài giảng (tổng **24 bài**), mỗi bài đủ 5 tab: lý thuyết · ví dụ · đồ thị tương tác · hình học 3D · mẹo & bẫy.
  - `lesson 20` — Hàm số mũ và hàm số lôgarit: đồ thị, đạo hàm (chuyên đề 2).
  - `lesson 21` — Ứng dụng thực tế của tích phân: quãng đường, giá trị trung bình (chuyên đề 3).
  - `lesson 22` — Toạ độ hoá bài toán hình học không gian (chuyên đề 4).
  - `lesson 23` — Góc và khoảng cách trong hệ toạ độ Oxyz (chuyên đề 5).
  - `lesson 24` — Thống kê mô tả: trung bình, trung vị, tứ phân vị, phương sai (chuyên đề 6).
- Thêm 25 câu hỏi (tổng **68**) rải đều 5 chuyên đề trên, mỗi câu có lời giải + bẫy thường gặp.
- Thêm 10 công thức (tổng **36**) cho các bài mới.

### Tính năng
- **Luyện lại câu sai**: mỗi lượt làm bài lưu `wrongIds`; nút "Luyện lại N câu sai" ở bảng kết quả, và ở chi tiết lượt trong trang Tiến độ (`?wrong=<id>`).
- **Phím tắt làm bài**: `1–4` / `A–D` chọn đáp án, `←` `→` chuyển câu.
- **Âm thanh phản hồi** khi đúng/sai ở chế độ luyện (bật/tắt trong Cài đặt).
- **PWA**: `manifest.webmanifest` + `sw.js` — cài vào màn hình chính, mở lại khi không có mạng; HTML/`db.json` ưu tiên mạng, tài nguyên tĩnh ưu tiên bộ nhớ đệm.
- Trợ năng: skip link "Bỏ qua thanh menu", `aria-current` cho mục đang chọn, `data-motion="reduce"` khi bật giảm chuyển động, in ấn gọn hơn.

### Sửa lỗi
- Trang chủ: thẻ chuyên đề hiển thị đúng số bài giảng (trước đây luôn ra 0 bài vì lấy trường `lessonCount` không có).
- Danh sách chuyên đề: sắp xếp theo số bài giảng dùng số liệu tính thật thay vì trường trống.
- Trang chủ: chỉ số hero (bài giảng / câu hỏi) tự đếm từ dữ liệu, không lệch với `db.json`.
- Cài đặt: bỏ mục "English (đang phát triển)" gây cảm giác dở dang.
- Service worker: khớp đúng trang đã lưu khi URL có tham số (`?lesson=…`) để mở offline không bị rơi về trang chủ.

## v1.1.0 — 27/12/2026
- Bản đầu tiên: 23 màn hình, 6 chuyên đề, 19 bài giảng, 43 câu hỏi, 5 đề, 26 công thức, mock API `db.json`.
