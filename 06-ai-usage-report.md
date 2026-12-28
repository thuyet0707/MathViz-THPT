# 06 — Khai báo sử dụng AI (AI Usage Disclosure)

> File này là **bản khai bắt buộc** theo mục 21 của đề. Điền trung thực: dùng AI ở đâu, prompt gì, AI sinh ra phần nào, mình sửa gì, kiểm chứng cách nào. Khai báo thiếu = trừ điểm ở mục 15% (Git/Trello/AI disclosure).

## 1. Công cụ đã dùng

| Công cụ | Phiên bản | Dùng cho việc gì | Mức độ |
|---|---|---|---|
| ChatGPT / Claude / Gemini | (ghi rõ) | Giải thích khái niệm, gợi ý bố cục, sinh dữ liệu mẫu | Hỗ trợ |
| GitHub Copilot | (ghi rõ) | Gợi ý đoạn code lặp (event listener, map dữ liệu) | Hỗ trợ |
| Công cụ khác | | | |

## 2. Prompt chính đã dùng (ghi nguyên văn)

**Prompt 1 — dựng học liệu / bài giảng**

```
Tôi là SV môn CSE122 đang làm BTL về môn Toán THPT (MathViz).
Hãy giúp tôi:
+ dựng bài giảng khảo sát hàm số có đồ thị động và bảng biến thiên
+ vai trò người xem: học sinh lớp 12 ôn thi
+ yêu cầu trực quan: đồ thị trên Canvas, phân loại dạng bài kèm mẹo giải nhanh
+ Hãy giải thích logic sau khi sinh để tôi hiểu.
```

**Prompt 2 — tạo mock data `db.json`**

```
Tạo file db.json (JSON Server) cho hệ thống MathViz THPT, gồm các entity:
topics, lessons, questions, users, classes, assignments, submissions, progress.
Mỗi question có options[4], correctIndex, explanation, pitfall, difficulty.
Dữ liệu tiếng Việt, chủ đề lớp 12, tối thiểu 6 topic và 12 câu hỏi.
```

**Prompt 3 — học & kiểm chứng (tránh làm hộ)**

```
Đừng viết toàn bộ. Hãy là mentor hướng dẫn tôi từng bước xây màn hình thi trắc nghiệm:
giải thích luồng dữ liệu, chỉ ra chỗ dễ sai, đặt câu hỏi để tôi tự viết code.
Sau khi tôi viết xong, hãy review và chỉ lỗi.
```

## 3. Phần nào do AI sinh ra, phần nào tự làm

| Hạng mục | AI sinh | Tự viết / sửa | Ghi chú |
|---|---|---|---|
| Cấu trúc thư mục | Gợi ý | Chốt lại | Theo mục 20 của đề |
| `db.json` mẫu | Sinh khung | Sửa nội dung, kiểm tra đáp án | Đáp án đối chiếu với giáo viên |
| Hàm vẽ đồ thị Canvas | Gợi ý công thức `toScreen` | Viết lại toàn bộ, thêm xử lý `devicePixelRatio` | AI ban đầu vẽ lệch khi resize |
| Luồng quiz & timer | Gợi ý kiến trúc | Tự viết, thêm lưu nháp | — |
| CSS responsive | Gợi ý breakpoint | Tự chỉnh theo thiết kế | — |
| Nội dung bài giảng | Sinh nháp | Biên tập lại theo SGK | Kiểm tra công thức |

## 4. Lỗi đã gặp khi dùng AI & cách sửa

| # | Lỗi | Cách phát hiện | Cách sửa |
|---|---|---|---|
| 1 | Đồ thị lệch tỉ lệ, trục không đúng gốc | So với GeoGebra | Tính lại `scale` theo `min/max`, thêm `ctx.setTransform(dpr,0,0,dpr,0,0)` |
| 2 | Timer không dừng khi chuyển trang | Test refresh giữa bài | Dùng `clearInterval` trong `beforeunload`, lưu `deadline` vào `localStorage` |
| 3 | AI viết hàm `map` thay đổi mảng gốc | Review code + console.log | Dùng spread `[...arr]` trước khi `sort` |
| 4 | Công thức trong đề AI sinh sai dấu | Đối chiếu SGK | Sửa và ghi lại trong biên bản kiểm thử |

## 5. Cách kiểm chứng (bắt buộc nêu)

1. **Chạy thử**: mọi đoạn AI gợi ý đều phải chạy được trên trình duyệt, không có lỗi console.
2. **Giảng lại bằng lời của mình**: giải thích được từng dòng trước khi commit — không giải thích được thì không dùng.
3. **Đối chiếu nguồn**: công thức Toán đối chiếu SGK/giáo viên; code đối chiếu MDN.
4. **Test chéo**: bạn khác trong nhóm bấm thử luồng lạ (hết giờ, mất mạng, nhập sai).

## 6. Nguyên tắc nhóm đã thống nhất

- Không nộp kết quả AI mà mình chưa hiểu.
- Mọi phần có AI hỗ trợ phải ghi trong bảng mục 3 + nêu trong video OBS.
- Không dùng AI để sinh toàn bộ màn hình rồi copy nguyên khối.
- Không đưa dữ liệu cá nhân (tên thật, MSSV, mật khẩu) vào prompt.

## 7. Cam kết

Nhóm cam kết bản khai trên là trung thực và chịu trách nhiệm về toàn bộ nội dung đã nộp.

| Thành viên | Chữ ký | Ngày |
|---|---|---|
| | | |
| | | |
| | | |
