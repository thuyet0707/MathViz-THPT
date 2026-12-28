# 04 — Ba cách truyền đạt kiến thức trực quan (mục 11)

Yêu cầu tối thiểu của đề: **03 cách** truyền đạt kiến thức trực quan. Mỗi cách phải chứng minh được "học sinh nhìn thấy gì và thao tác được gì", không chỉ là ảnh minh hoạ.

---

## Cách 1 — Đồ thị khảo sát hàm số tương tác (Canvas)

**Ý tưởng:** thay ảnh đồ thị tĩnh bằng Canvas cho phép kéo tham số và thấy đường cong đổi ngay.

| Hạng mục | Nội dung |
|---|---|
| Hàm hỗ trợ | Bậc 3: `y = ax³ + bx² + cx + d`; phân thức: `y = (ax+b)/(cx+d)`; trùng phương: `y = ax⁴ + bx² + c` |
| Điều khiển | 4 slider (a, b, c, d), nút "về mặc định", checkbox hiện/ẩn tiệm cận & điểm cực trị |
| Hiển thị | Trục Ox/Oy có nhãn, lưới toạ độ, đường cong, điểm cực trị (chấm tròn + toạ độ), đường tiệm cận (nét đứt) |
| Phản hồi | Bảng biến thiên cập nhật đồng thời; dòng "nhận xét tự động": *"a > 0 nên nhánh phải đi lên"*, *"Δ' < 0 nên không có cực trị"* |
| Kỹ thuật | `canvas.getContext('2d')`, hàm `toScreen(x,y)`, `requestAnimationFrame` khi kéo slider, `ResizeObserver` để vẽ lại theo kích thước |
| Kiểm chứng | So đồ thị với GeoGebra ở 5 bộ tham số; kiểm tra hệ số góc tiếp tuyến tại điểm uốn |

**Giá trị sư phạm:** học sinh tự tay đổi `a` từ dương sang âm và thấy nhánh đồ thị lật — hiểu ngay "hệ số a quyết định chiều đi của hai nhánh".

---

## Cách 2 — Phân loại dạng bài & mẹo giải (bản đồ quyết định)

**Ý tưởng:** biến "kho dạng bài" thành **cây quyết định** để học sinh tự tìm ra hướng giải thay vì học vẹt lời giải.

| Hạng mục | Nội dung |
|---|---|
| Cấu trúc | Cây 3 tầng: Chủ đề → Dấu hiệu nhận dạng → Cách giải + mẹo + bẫy thường gặp |
| Ví dụ | "Đề cho hàm bậc 3 và hỏi số điểm cực trị" → *Dấu hiệu:* hệ số a, Δ của y' → *Cách giải:* tính y', xét dấu → *Mẹo:* Δ' ≤ 0 ⇒ 0 cực trị → *Bẫy:* quên xét a = 0 |
| Tương tác | Click node để mở; mỗi node có nút "ví dụ mẫu" mở modal có lời giải từng bước (không hiện sẵn) |
| Trực quan | Màu theo độ khó (xanh/vàng/đỏ), icon cho "mẹo" và "bẫy", thanh tiến độ "đã nắm bao nhiêu dạng" |
| Dữ liệu | `/topics`, `/lessons` có trường `pattern` mô tả dấu hiệu + `tip` + `pitfall` |
| Kiểm chứng | Đưa 10 đề thật cho 2 bạn cùng lớp dùng thử, đo thời gian tìm ra hướng giải |

**Giá trị sư phạm:** hình thành phản xạ "nhìn dấu hiệu → chọn chiến lược", đúng cách tư duy khi thi.

---

## Cách 3 — Luyện trắc nghiệm như thi thật, có giải thích tức thì

**Ý tưởng:** mô phỏng áp lực thi (đồng hồ, không xem lại ngay) nhưng vẫn dạy được — chế độ luyện giải thích sau mỗi câu, chế độ thi thử giải thích sau khi nộp.

| Hạng mục | Nội dung |
|---|---|
| Chế độ luyện | Trả lời 1 câu → hiện đúng/sai + giải thích + "bẫy" của câu đó + nút câu tiếp |
| Chế độ thi thử | 40 câu / 90 phút, đồng hồ đếm ngược, palette đánh dấu câu, nộp bài → bảng điểm + xem lại từng câu + phân tích theo chủ đề |
| Trực quan hoá kết quả | Biểu đồ cột % đúng theo chủ đề; highlight chủ đề yếu nhất; gợi ý 3 bài giảng nên xem lại |
| Phản hồi tức thì | Màu nền đáp án (xanh/đỏ), animation nhẹ, thông báo toast, lưu nháp tự động vào `localStorage` |
| Dữ liệu | `/questions` có `options[]`, `correctIndex`, `explanation`, `pitfall`, `difficulty` |
| Kiểm chứng | Đối chiếu 20 câu với đáp án của giáo viên; test trường hợp hết giờ, mất mạng, refresh giữa bài |

**Giá trị sư phạm:** biến mỗi lần sai thành một bài học ngay tại chỗ, thay vì biết điểm rồi bỏ.

---

## Bảng đối chiếu với yêu cầu đề

| Yêu cầu (mục 11) | Cách đáp ứng | Màn hình |
|---|---|---|
| Vẽ đồ thị khảo sát hàm số | Cách 1 | S-01 |
| Phân loại dạng bài & mẹo giải | Cách 2 | S-01, G-02 |
| Luyện trắc nghiệm như thi thật có giải thích | Cách 3 | S-02, S-03 |
| Có yếu tố tương tác (không phải ảnh tĩnh) | Canvas + slider + quiz flow | S-01 → S-03 |
| Có kiểm chứng | Mục "Kiểm chứng" của từng cách | — |
