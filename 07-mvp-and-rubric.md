# 07 — MVP, tiêu chí duyệt, thang điểm & checklist nộp bài

## 1. Phạm vi sản phẩm tối thiểu (MVP)

### 1.1 Bắt buộc phải có

- [x] Đủ **vai trò** và **toàn bộ màn hình** theo bảng kiểm kê: 23 màn hình (3 Khách · 5 Học sinh · 4 Giáo viên · 3 Quản trị + 9 màn hình dùng chung).
- [x] **Navigation xuyên suốt**: từ trang chủ đi được tới mọi màn hình đúng vai trò, có breadcrumb / nút quay lại.
- [x] **Responsive**: 3 breakpoint (mobile ≤ 576, tablet 768, desktop ≥ 1024), không tràn ngang, touch target ≥ 44px.
- [x] **CRUD mô phỏng ý nghĩa**: tạo – sửa – xoá hoạt động thật trên mock API (câu hỏi, giao bài, người dùng).
- [x] **Search / filter / form validation**: ô tìm kiếm có debounce, lọc theo chủ đề/độ khó/vai trò; form báo lỗi từng trường, chặn submit khi sai.
- [x] **Dữ liệu mock API / JSON**: `db.json` chạy được bằng JSON Server, mọi màn hình đọc dữ liệu từ API (không hard-code trong HTML).
- [x] **Tối thiểu 3 cách truyền đạt kiến thức trực quan** (mục 04): đồ thị khảo sát hàm số, phân loại dạng bài & mẹo giải, luyện trắc nghiệm như thi thật có giải thích.
- [ ] **Minh chứng**: Trello + Git (nhánh/PR) + **video OBS giảng giải cho từng màn hình**.
- [ ] **Khả năng "làm lại được" khi bị hỏi**: mỗi thành viên tự giảng lại màn hình của mình.

### 1.2 Nên có

- [x] Biểu đồ / bảng điều khiển (thống kê lớp, tiến độ cá nhân).
- [x] Thông báo nổi (toast), trạng thái rỗng / tải / lỗi cho mọi danh sách.
- [x] Component & token dùng lại (button, card, badge, modal, input).
- [x] Chế độ tối / sáng.

### 1.3 Có thì tốt (không bắt buộc)

- Ý tưởng AI nâng cao (mục 12), LLM API thật.
- [x] Hoạt ảnh vi mô (micro-interaction), PWA (manifest + service worker).
- [x] Cá nhân hoá lộ trình học theo điểm yếu.

## 2. Tiêu chí duyệt đề

Đề tài được coi là hoàn thành khi giảng viên kiểm tra được **chuỗi liên tục**:

```
Ngữ cảnh → Vấn đề → Mục tiêu → Vai trò → Màn hình → Bản mô phỏng → Công việc → Nhánh
```

Nghĩa là: mỗi màn hình phải truy được về một mục tiêu, mỗi mục tiêu truy được về một vấn đề, và mỗi màn hình phải có task Trello + nhánh Git tương ứng. Thiếu một mắt xích = chuỗi đứt = trừ điểm.

## 3. Thang điểm gợi ý

| Trọng số | Nội dung | Cách chấm |
|---|---|---|
| **30%** | Tính đầy đủ nghiệp vụ + chất lượng frontend | Đủ màn hình/vai trò, navigation, responsive, CRUD, validation, code sạch |
| **25%** | Cách truyền đạt kiến thức trực quan (mục 11) | Đủ 3 cách, có tương tác thật, có kiểm chứng |
| **30%** | Video OBS giảng giải + khả năng làm lại khi bảo vệ | Video từng màn hình, giảng rõ, trả lời được câu hỏi code |
| **15%** | Git/GitHub + Trello + AI usage disclosure | Lịch sử commit đúng quy ước, PR có review, board cập nhật thật, khai báo AI trung thực |

*(Thang điểm có thể điều chỉnh theo từng kỳ.)*

## 4. Chuẩn đầu ra mong đợi (mục 25)

Sau BTL, sinh viên chứng minh được:

1. **Phân tích vấn đề** và chia hệ thống thành vai trò / màn hình.
2. **Thiết kế UI/UX** bằng Figma/Canva, có wireframe desktop & mobile.
3. **Hiện thực HTML semantic** + CSS/Bootstrap + responsive.
4. **JavaScript DOM / sự kiện / biểu mẫu**, đặc biệt đồ thị và thi trắc nghiệm.
5. **JSON / mock API** ở mức dùng được.
6. **Sáng tạo cách truyền đạt kiến thức**.
7. **Git/GitHub + teamwork**.
8. **Giảng giải và làm lại được** sản phẩm của mình.

## 5. Checklist nộp bài

### 5.1 Cấu trúc repo

- [ ] `README.md` (giới thiệu, stack, cách chạy, phân công)
- [ ] `docs/project-proposal.md`
- [ ] `docs/screen-list.md`
- [ ] `docs/team-assignment.md`
- [ ] `docs/ai-usage-report.md`
- [ ] `docs/` (các tài liệu bổ sung: visual-knowledge, mvp-rubric, process)
- [ ] `design/figma-link.txt` + `design/mockups/`
- [ ] `pages/` đủ màn hình
- [ ] `assets/`, `css/`, `js/`
- [ ] `db.json`

### 5.2 Kiểm thử trước khi nộp

- [x] Không lỗi console ở cả 23 màn hình
- [x] Không link chết, không nút "không làm gì"
- [x] Mọi trạng thái rỗng/tải/lỗi đều có giao diện
- [x] Đăng nhập sai vai trò → chặn đúng (403)
- [x] Test 3 kích thước: 375px, 768px, 1440px
- [x] Form: bỏ trống, sai định dạng, quá dài → báo lỗi đúng
- [x] `db.json` chạy được theo hướng dẫn trong README

### 5.3 Minh chứng

- [ ] Board Trello có đủ thẻ TASK-01 → TASK-08, gắn link PR
- [ ] Lịch sử commit sạch, không có `update`/`done`/`final`
- [ ] Có ít nhất 1 PR được review bởi người khác
- [ ] Đủ video OBS cho từng màn hình, link dán trong Trello

### 5.4 Bảo vệ

- [ ] Mỗi thành viên giảng được màn hình mình làm trong ≤ 3 phút
- [ ] Chỉ ra được 1 chỗ AI hỗ trợ + cách kiểm chứng
- [ ] Trả lời được: "nếu bỏ màn hình này thì hệ thống mất gì?"

## 6. Cách tự chấm nhanh (thang 10)

| Điểm | Điều kiện tối thiểu |
|---|---|
| 9–10 | Đủ 23 màn hình nghiệp vụ + 3 cách trực quan + video đủ + chuỗi truy vết liền mạch + polish tốt |
| 7–8 | Đủ màn hình, 3 cách trực quan có tương tác, video còn thiếu 1–2 màn hình |
| 5–6 | Thiếu 2–3 màn hình hoặc chỉ có 1–2 cách trực quan, video sơ sài |
| < 5 | Thiếu vai trò, không có mock API, không có minh chứng Git/Trello |
