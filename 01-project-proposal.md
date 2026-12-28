# 01 — Project Proposal: MathViz THPT

## 1. Ngữ cảnh

Học sinh lớp 12 ôn thi THPT Quốc gia phải xử lý lượng lớn dạng bài (khảo sát hàm số, mũ – logarit, nguyên hàm – tích phân, số phức, hình học Oxyz, xác suất). Phần lớn tài liệu hiện có là **file PDF công thức + lời giải mẫu**, không có phản hồi tức thì, không cho học sinh "nhìn thấy" điều gì xảy ra khi thay đổi tham số.

## 2. Vấn đề

| # | Vấn đề | Hệ quả |
|---|---|---|
| P1 | Kiến thức trình bày dạng văn bản/công thức khô | Học sinh học thuộc, không hiểu bản chất |
| P2 | Đồ thị hàm số chỉ là ảnh tĩnh | Không thấy quan hệ giữa hệ số a, b, c và hình dạng đồ thị |
| P3 | Luyện trắc nghiệm không có giải thích | Sai vẫn không biết sai ở đâu |
| P4 | Giáo viên không thấy mức độ nắm bài của lớp | Không kịp điều chỉnh nội dung dạy |
| P5 | Học sinh không có dữ liệu về tiến độ của chính mình | Không biết phần nào còn yếu |

## 3. Mục tiêu

1. Trực quan hoá tối thiểu **03 nhóm kiến thức** bằng hình ảnh tương tác (mục 11 của đề).
2. Cho học sinh luyện tập **có giải thích ngay sau mỗi câu**, và thi thử theo cấu trúc đề thật (có đồng hồ, có bảng kết quả).
3. Cho giáo viên công cụ giao bài – chấm – phản hồi – xem thống kê lớp.
4. Cho quản trị viên kiểm soát người dùng và nội dung.

## 4. Đối tượng người dùng

- **Khách**: học sinh/sinh viên/phụ huynh chưa có tài khoản, chỉ xem để đánh giá.
- **Học sinh**: người dùng chính, học và luyện hằng ngày.
- **Giáo viên**: người tạo nội dung và theo dõi lớp.
- **Quản trị viên**: người vận hành hệ thống.

## 5. Phạm vi

**Trong phạm vi:** 23 màn hình (15 nghiệp vụ + 8 dùng chung) (mục 02), dữ liệu mô phỏng bằng `db.json`, phân quyền ở mức giao diện (route-guard theo `role` lưu trong `localStorage`), CRUD mô phỏng qua mock API, responsive, form validation.

**Ngoài phạm vi (không bắt buộc):** backend thật, thanh toán, chat trực tuyến, ứng dụng mobile native, AI chấm tự luận.

## 6. Chức năng chính

| Mã | Chức năng | Vai trò |
|---|---|---|
| F1 | Xem chủ đề & bài giảng có đồ thị tương tác | Khách (xem trước), Học sinh |
| F2 | Luyện trắc nghiệm có giải thích từng câu | Học sinh |
| F3 | Thi thử có đồng hồ + chấm điểm + xem lại | Học sinh |
| F4 | Sổ tay công thức (tìm kiếm, lọc) | Học sinh |
| F5 | Tiến độ học tập (biểu đồ theo chủ đề) | Học sinh |
| F6 | Ngân hàng câu hỏi (CRUD) | Giáo viên |
| F7 | Giao bài cho lớp + đặt hạn | Giáo viên |
| F8 | Chấm bài & phản hồi từng học sinh | Giáo viên |
| F9 | Thống kê lớp (phổ điểm, câu sai nhiều) | Giáo viên |
| F10 | Quản lý người dùng (khoá/mở, đổi vai trò) | Quản trị viên |
| F11 | Kiểm duyệt nội dung do giáo viên gửi | Quản trị viên |

## 7. Công nghệ

- **HTML5 semantic**: `header/nav/main/section/article/footer`, heading đúng cấp.
- **CSS**: Flexbox + Grid, biến CSS cho token màu/khoảng cách, `responsive.css` với breakpoint 576/768/1024, chế độ tối/sáng.
- **JavaScript thuần**: DOM API, event delegation, `fetch` tới JSON Server, validate biểu mẫu, module hoá bằng ES module.
- **Đồ thị**: Canvas 2D tự vẽ (trục toạ độ, đường cong, điểm, vùng tô) — không phụ thuộc thư viện nặng; cho phép kéo tham số bằng `input range`.
- **Mock API**: `db.json` chạy bằng JSON Server, endpooint: `/topics`, `/lessons`, `/questions`, `/users`, `/classes`, `/assignments`, `/submissions`, `/progress`.

## 8. Kiến trúc thư mục

Xem `README.md` mục 3. Nguyên tắc: `pages/` chỉ chứa markup, `js/modules/` chứa logic (api, auth, chart, quiz, dom-utils), `css/` chứa style dùng chung.

## 9. Kế hoạch thực hiện (3 tuần)

| Tuần | Công việc | Kết quả |
|---|---|---|
| 1 | Proposal, screen-list, wireframe desktop/mobile, dựng repo + db.json | docs + design + skeleton |
| 2 | 8 màn hình Khách + Học sinh, đồ thị Canvas, quiz flow | luồng học tập chạy được |
| 3 | 7 màn hình Giáo viên + Quản trị, responsive, kiểm thử chéo, video OBS, README | bản hoàn chỉnh |

## 10. Rủi ro & cách xử lý

| Rủi ro | Cách xử lý |
|---|---|
| Vẽ đồ thị Canvas sai tỉ lệ khi resize | Viết lại hàm `scale()` theo `devicePixelRatio`, test 3 kích thước |
| Mock API không chạy khi demo | Có `assets/data/*.json` dự phòng, `api.js` fallback đọc file tĩnh |
| Thành viên lệch tiến độ | Board Trello chia task ≤ 1 ngày, review chéo trước khi merge `dev` |
