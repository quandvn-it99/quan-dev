---
name: wrap-up
description: Kết thúc phiên làm việc - cập nhật docs/HANDOFF.md, tick ROADMAP, ghi DECISIONS và cập nhật CLAUDE.md / .claude/rules nếu có quy ước mới. Dùng khi người dùng gọi /wrap-up hoặc nói "kết thúc phiên", "lưu tiến độ".
allowed-tools: Bash(git status *) Bash(git diff *) Bash(git log *) Bash(git branch *)
---

# /wrap-up

Mục tiêu: phiên sau (kể cả sau `/clear` hoặc trên máy khác) Claude đọc tài liệu là biết ngay đang ở đâu.

## 1. Thu thập

- `git branch --show-current`, `git status --short`, `git log --oneline -15`
- Nhìn lại cuộc trò chuyện: đã làm gì, quyết định gì, người dùng đã sửa Claude ở điểm nào.

## 2. Cập nhật `docs/HANDOFF.md`

Viết lại toàn bộ theo mẫu sẵn trong file (giữ ngắn, tối đa ~60 dòng):
- Ngày cập nhật, phase, nhánh đang làm, PR đang mở
- Đã xong trong phiên này
- Đang dở (file nào, đến bước nào)
- Việc tiếp theo (3–5 việc, theo thứ tự)
- Vấn đề / câu hỏi còn treo

**Viết theo trạng thái SAU KHI PR chứa chính các thay đổi wrap-up này được merge** (người đọc HANDOFF là phiên sau, đọc trên `main`):
- Không ghi nhánh docs/wrap-up đang dùng để lưu tài liệu vào "Nhánh đang làm"; không ghi PR của nó vào "PR đang mở".
- Không đặt việc commit/merge nhánh đó vào "Đang dở" hay "Việc tiếp theo".
- Nếu wrap-up nằm chung nhánh với một tính năng còn dở (chưa xong, chưa merge), vẫn ghi tính năng đó như bình thường.

## 3. Cập nhật `docs/ROADMAP.md`

Tick `- [x]` các task đã xong (đã merge hoặc đã code xong trên nhánh, ghi rõ). Tick cả trong
`docs/phases/phase-<n>-*.md` (danh sách task: thêm `(PR #…, xong)`).

## 4. Cập nhật `docs/DECISIONS.md`

Thêm mục cho mỗi quyết định mới: ngày, quyết định, lý do, phương án đã loại.

## 5. Cập nhật CLAUDE.md và rules

- Quy ước mới, hoặc điều người dùng phải nhắc lại từ 2 lần → thêm vào đúng file trong `.claude/rules/` (không nhồi vào CLAUDE.md).
- Lệnh mới, thư mục mới → cập nhật CLAUDE.md.
- Thông tin cũ không còn đúng → sửa hoặc xoá.
- Giữ CLAUDE.md dưới 150 dòng.

## 5b. Đồng bộ trạng thái giữa các file

Một việc đổi trạng thái (task xong, check đã thêm vào ruleset, quyết định "chờ người dùng" đã được làm) thường còn
ghi ở nhiều nơi. Tìm cụm cũ bằng Grep trong `docs/`, `.claude/rules/`, `CLAUDE.md` (ví dụ tên task, tên check, "chờ",
"chưa làm", "tạm comment") và sửa **mọi** chỗ cùng lúc:
- ROADMAP + phase doc + HANDOFF ("Việc tiếp theo", "Còn treo").
- DECISIONS: phần "Luật"/"Quyết định" của mục gốc và "Xem lại khi" của mục mới (việc đã làm thì ghi là đã xong, có ngày).
- Rules: chỉ ghi quy tắc và trạng thái lâu dài (vd danh sách check hiện tại), không ghi việc đang chờ.
- Rule mâu thuẫn với DECISIONS (vd rule đòi test mà DECISIONS đã loại) → sửa rule, trỏ tới mục DECISIONS.

## 6. Báo cáo (tiếng Việt)

Liệt kê file đã sửa và nội dung thay đổi chính trong từng file. Không commit; nhắc người dùng gọi `/git-commit` nếu muốn lưu.
