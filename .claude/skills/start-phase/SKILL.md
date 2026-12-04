---
name: start-phase
description: Chuyển dự án sang một phase mới (1–4) - kiểm tra phase trước, lập kế hoạch chi tiết, cập nhật CLAUDE.md, ROADMAP và HANDOFF. Dùng khi người dùng gọi /start-phase hoặc nói "start phase <số>" / "bắt đầu phase <số>".
argument-hint: "<số phase>"
allowed-tools: Bash(git status *) Bash(git branch *) Bash(git switch -c *) Bash(git fetch *) Bash(git log *)
---

# /start-phase $ARGUMENTS

## 1. Đọc bối cảnh

Đọc `docs/ROADMAP.md`, `docs/HANDOFF.md`, `docs/DECISIONS.md` và file `docs/phases/phase-<số>-*.md` (nếu đã có).

## 2. Kiểm tra phase trước

- Liệt kê các mục chưa tick (`- [ ]`) của phase trước trong ROADMAP.
- Còn mục quan trọng chưa xong → báo danh sách và hỏi: làm nốt hay vẫn chuyển phase. Chờ trả lời.

## 3. Kiểm tra git

- Đang ở `main`, không có thay đổi chưa commit. Nếu không → báo và dừng.
- Tạo nhánh `docs/p<số>-kickoff`.

## 4. Hỏi thông tin còn thiếu

Hỏi người dùng những gì phase cần mà chưa có (ví dụ: tên miền thật, thiết kế, nội dung, tài khoản hosting). Gom vào một lần hỏi.

## 5. Lập kế hoạch

Tạo hoặc cập nhật `docs/phases/phase-<số>-<tên>.md`:
- Mục tiêu và tiêu chí hoàn thành (Definition of Done)
- Công nghệ / thư viện mới cần thêm (kèm lý do) → hỏi duyệt
- Cấu trúc thư mục sẽ tạo
- Danh sách task nhỏ, mỗi task ≈ 1 nhánh/1 PR, theo thứ tự
- Rủi ro và điểm cần học

## 6. Cập nhật tài liệu

- `CLAUDE.md`: dòng "Giai đoạn đang làm" → phase mới
- `docs/ROADMAP.md`: đánh dấu phase mới là "Đang làm"
- `docs/HANDOFF.md`: viết lại theo phase mới (việc tiếp theo = task đầu tiên)
- `.claude/rules/`: thêm hoặc mở rộng rule nếu phase mới có quy ước riêng (ví dụ phase 3 bật `backend.md`)
- `docs/DECISIONS.md`: ghi các quyết định công nghệ vừa chốt

## 7. Báo cáo

Tóm tắt kế hoạch bằng tiếng Việt và **chờ người dùng duyệt** trước khi viết code. Không commit (người dùng sẽ gọi `/git-commit`).
