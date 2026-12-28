# 05 — Quy trình Git, Trello & Video OBS

## 1. Git

### 1.1 Nhánh

| Nhánh | Mục đích | Ai merge |
|---|---|---|
| `main` | Bản nộp / bản demo ổn định | Nhóm trưởng (từ `dev`) |
| `dev` | Tích hợp hằng ngày | Nhóm trưởng (từ PR) |
| `feature/<màn-hình>` | Một màn hình / một module | Người làm (từ `dev`) |
| `fix/<lỗi>` | Sửa lỗi | Người làm |
| `docs/<nội-dung>` | Tài liệu, README | Người làm |

### 1.2 Quy trình chuẩn (mục 16)

```
task (Trello) → tạo branch → code → commit → push → mở PR → review
→ merge vào dev → test trên dev → merge vào main
```

Không ai push trực tiếp lên `main` / `dev`. Mỗi PR phải có: mô tả thay đổi, ảnh chụp màn hình, link task Trello, cách kiểm thử.

### 1.3 Conventional Commits — bắt buộc

```
<type>(<scope>): <mô tả ngắn, thì hiện tại>

feat(quiz): thêm đếm ngược và tự nộp khi hết giờ
fix(chart): sửa đồ thị lệch khi resize màn hình
style(topics): căn lại grid card trên mobile
refactor(api): tách hàm fetch về js/modules/api.js
docs(readme): bổ sung hướng dẫn chạy json-server
test(exam): thêm kịch bản hết giờ và refresh giữa bài
```

**Bị từ chối (không được merge):** commit `update`, `done`, `final`, `fix code`, `abc`, `...`, hoặc PR gộp 5 màn hình một lúc; spam nhiều commit rỗng để tăng số commit.

### 1.4 .gitignore tối thiểu

```
node_modules/
dist/
.DS_Store
*.log
.vscode/
```

## 2. Trello (mục 17)

### 2.1 Cột

`TỒN ĐỌNG` → `CẦN LÀM` → `ĐANG LÀM` → `CHỜ DUYỆT` → `HOÀN THÀNH`

Giới hạn **WIP**: cột "ĐANG LÀM" tối đa 2 thẻ/người.

### 2.2 Mẫu thẻ

```
TASK-04 · S-03 Thi thử
- Màn hình: mock-exam.html
- Người phụ trách: Trần Thị B
- Deadline: 20/12
- Nhánh: feat/b-mock-exam
- Checklist: [ ] timer  [ ] palette  [ ] nộp bài  [ ] bảng kết quả  [ ] responsive
- Link PR: ...
- Link video OBS: ...
```

### 2.3 Danh sách task mẫu

| Mã | Task | Màn hình/Phạm vi |
|---|---|---|
| TASK-01 | Mockup desktop + mobile | `design/mockups/` |
| TASK-02 | HTML role Khách | G-01 → G-03 |
| TASK-03 | CSS responsive + token | `css/` |
| TASK-04 | JS tương tác (đồ thị, quiz) | `js/modules/` |
| TASK-05 | Mock API `db.json` | `db.json` |
| TASK-06 | Ôn tập / kiểm thử AI (tuỳ chọn) | — |
| TASK-07 | Kiểm thử đã trình duyệt | checklist QA |
| TASK-08 | Video OBS + README | `docs/`, video |

## 3. Video OBS (mục 18)

**Yêu cầu:** mỗi màn hình giao diện thực tế đã duyệt = **01 video OBS giảng giải**.

### 3.1 Cấu trúc một video (2–4 phút/màn hình)

| Thời lượng | Nội dung |
|---|---|
| 0:00–0:20 | Mở màn hình, nói rõ: đây là màn hình nào, vai trò nào dùng |
| 0:20–1:00 | Đi qua bố cục: vùng nào làm gì, vì sao đặt ở đó |
| 1:00–2:20 | Thao tác thật: nhập liệu, lọc, submit, trạng thái lỗi/rỗng/tải |
| 2:20–3:00 | Chỉ vào code: file nào, hàm nào xử lý hành vi vừa thao tác |
| 3:00–3:20 | Nói rõ đoạn nào có AI hỗ trợ + cách đã kiểm chứng |

### 3.2 Quy ước kỹ thuật

- Quay 1920×1080, 30fps, quay **cả màn hình + micro**, bật webcam nhỏ ở góc.
- Không cắt ghép che giấu lỗi: nếu thao tác sai thì nói rõ "chỗ này em làm sai, sửa như sau".
- Đặt tên: `OBS-S03-thi-thu.mp4`; để trong Drive/YouTube unlisted, dán link vào thẻ Trello tương ứng.
- Bắt buộc có giọng nói; video không lời = không tính điểm phần giảng giải.

### 3.3 Checklist trước khi nộp video

- [ ] Đúng màn hình, đúng vai trò
- [ ] Có thao tác thật, không chỉ lia chuột
- [ ] Có mở code giải thích
- [ ] Có nêu phần AI hỗ trợ + kiểm chứng
- [ ] Nghe rõ tiếng, không có tiếng ồn

## 4. Nhịp làm việc

| Thời điểm | Việc |
|---|---|
| Đầu buổi | Cập nhật Trello, kéo thẻ sang "ĐANG LÀM" |
| Giữa buổi | Push nhánh riêng, mở PR nháp nếu cần review sớm |
| Cuối buổi | PR thật, ghi rõ đã test gì; cập nhật README nếu có thay đổi cách chạy |
