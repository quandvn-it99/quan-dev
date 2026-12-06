---
name: git-commit
description: Commit thay đổi hiện tại, push nhánh và tạo Pull Request vào main với tiêu đề "#<số PR> - <tóm tắt>". Chỉ chạy khi người dùng gọi /git-commit.
argument-hint: "[ghi chú thêm cho commit, tuỳ chọn]"
disable-model-invocation: true
allowed-tools: Bash(git status *) Bash(git diff *) Bash(git log *) Bash(git branch *) Bash(git switch -c *) Bash(git add *) Bash(git commit *) Bash(git push *) Bash(gh pr view *) Bash(gh pr create *) Bash(gh pr edit *) Bash(pnpm --filter *) Bash(dotnet build *) Bash(dotnet test *) Bash(pnpm format:check)
---

# /git-commit

Ghi chú của người dùng (có thể trống): $ARGUMENTS

Làm lần lượt, dừng lại và báo nếu bước nào lỗi. Quy tắc chi tiết: `.claude/rules/git.md`.

**Chạy mỗi lệnh git/gh/pnpm trong một lần gọi riêng**, không ghép bằng `&&`, `;`, `|` hay `$(...)` và không `cd` trước lệnh, để lệnh khớp đúng mẫu quyền trong `allowed-tools` / `.claude/settings.json`. Lệnh ghép không khớp mẫu sẽ bị hỏi lại hoặc bị chặn.

## 1. Kiểm tra nhánh

- `git branch --show-current`
- Nếu đang ở `main`: đặt tên nhánh theo quy tắc (`<loại>/p<phase>-<mô-tả>`) dựa trên nội dung thay đổi, tạo bằng `git switch -c <tên>` và báo tên nhánh cho người dùng.

## 2. Xem thay đổi

- `git status --short` và `git diff HEAD --stat`
- Không có gì thay đổi → báo "Không có gì để commit" và dừng.
- Có file không được commit (`.env`, file chứa mật khẩu/connection string thật, `bin/`, `obj/`, `dist/`, `node_modules/`) → dừng, liệt kê, hỏi người dùng.

## 3. Kiểm tra chất lượng

- `pnpm format:check` (một lần cho cả repo, luôn chạy – đây là bước đầu tiên của CI)

Rồi chạy cho từng phần có thay đổi:
- `apps/<app>`: `pnpm --filter <app> lint`, `typecheck`, `test`
- `backend/`: `dotnet build backend` và `dotnet test backend`

Lỗi → dừng, báo lỗi ngắn gọn bằng tiếng Việt, không commit.

## 4. Commit

- `git add -A`
- Nếu thay đổi gồm nhiều việc không liên quan, tách thành nhiều commit (add theo đường dẫn).
- Message: Conventional Commits tiếng Anh, `<type>(<scope>): <làm gì>` hoặc `<type>: <làm gì>` (scope tuỳ chọn, bỏ khi trùng type – xem `.claude/rules/git.md`), ≤ 72 ký tự, nêu rõ làm gì. Thêm thân commit gạch đầu dòng nếu cần giải thích vì sao.

## 5. Push

- `git push -u origin <nhánh-hiện-tại>`

## 6. Pull Request

- `gh pr view --json number,url,title,state` để xem nhánh đã có PR chưa.
  - **Đã có PR `OPEN`**: chỉ push (bước 5), báo link PR, xong.
  - PR trả về đã `MERGED`/`CLOSED` (tên nhánh dùng lại sau khi PR cũ merge và xoá nhánh): coi như **chưa có PR**,
    tạo PR mới. Kiểm tra lại bằng `gh pr list --head <nhánh> --state open --json number,url`.
- **Chưa có PR**:
  1. Viết mô tả theo `.github/pull_request_template.md` (Tóm tắt, Thay đổi chính, Cách kiểm tra, Ảnh chụp nếu đổi giao diện, Phase) vào một file markdown **ngoài repo** (thư mục scratchpad/temp), rồi tạo PR bằng `--body-file`:
     `gh pr create --base main --head <nhánh> --title "<tóm tắt tiếng Anh>" --body-file <file>`
     - **Luôn dùng `--body-file`, không dùng `--body "..."`**: trên Windows, PowerShell 5.1 làm hỏng dấu ngoặc kép khi truyền chuỗi nhiều dòng cho `gh` (lỗi `unknown arguments`).
     - Ảnh chụp (desktop + mobile khi đổi giao diện): đặt cạnh file mô tả, tham chiếu `![Desktop](./preview-desktop.jpg)` trong mô tả và thêm `--attach ./preview-desktop.jpg` để `gh` tải ảnh lên.
  2. Lấy số PR GitHub vừa cấp: `gh pr view --json number`.
  3. Đổi tiêu đề thành `#<số> - <tóm tắt tiếng Anh>`: `gh pr edit <số> --title "#<số> - <tóm tắt>"`.

## 7. Báo kết quả (tiếng Việt)

- Nhánh, các commit đã tạo, link PR
- Nhắc: **chưa merge**. Gọi `/review` để review, rồi `/git-merge` khi muốn merge.

Tuyệt đối không merge, không push lên `main`, không force push.
