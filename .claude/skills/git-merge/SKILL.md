---
name: git-merge
description: Merge Pull Request của nhánh hiện tại vào main, sau đó checkout main, xoá nhánh đã merge và pull code mới nhất. Chỉ chạy khi người dùng gọi /git-merge.
disable-model-invocation: true
allowed-tools: Bash(git status *) Bash(git branch *) Bash(git switch main) Bash(git checkout main) Bash(git pull *) Bash(git fetch *) Bash(git push origin --delete *) Bash(gh pr view *) Bash(gh pr checks *) Bash(gh pr review *) Bash(gh pr merge *) Bash(git log *)
---

# /git-merge

Làm lần lượt, dừng lại và báo nếu bước nào lỗi.

**Chạy mỗi lệnh git/gh/pnpm trong một lần gọi riêng**, không ghép bằng `&&`, `;`, `|` hay `$(...)` và không `cd` trước lệnh, để lệnh khớp đúng mẫu quyền trong `allowed-tools` / `.claude/settings.json`. Lệnh ghép không khớp mẫu sẽ bị hỏi lại hoặc bị chặn.

## 1. Kiểm tra

- `git branch --show-current` → lưu tên nhánh. Nếu là `main` → báo "Hãy đứng ở nhánh cần merge" và dừng.
- `git status --short` có thay đổi chưa commit → báo "Còn thay đổi chưa commit, hãy gọi /git-commit trước" và dừng.
- `gh pr view --json number,title,url,state,isDraft,mergeable,reviewDecision`
  - Không có PR → dừng, gợi ý `/git-commit`.
  - `state` khác `OPEN` hoặc `isDraft` = true → dừng, báo lý do.
  - `mergeable` = `CONFLICTING` → dừng, giải thích conflict và hỏi người dùng muốn xử lý thế nào.

## 2. Approve

GitHub **không cho tác giả tự approve PR của chính mình**.
- Thử `gh pr review <số> --approve`. Nếu lỗi vì là tác giả: bỏ qua bước này, không coi là lỗi.
- Nếu `reviewDecision` = `REVIEW_REQUIRED` và không approve được → dừng, nhắc người dùng tắt "Require approvals" trong branch protection của `main` (giữ lại "Require status checks").

## 3. Chờ CI

- `gh pr checks <số> --watch`
- Có check lỗi → dừng, liệt kê check lỗi, không merge.

## 4. Merge

Squash: mỗi PR thành 1 commit trên `main`, lịch sử gọn. Luôn tự đặt tiêu đề commit squash, không để GitHub tự chọn (GitHub lấy commit message nếu PR có 1 commit, lấy tiêu đề PR nếu nhiều commit → lịch sử không đồng đều).

1. Lấy danh sách commit: `gh pr view <số> --json commits --jq '.commits[].messageHeadline'`
2. Đặt tiêu đề theo định dạng commit squash trong `.claude/rules/git.md`: `<type>(<scope>): <tóm tắt tiếng Anh> (#<số>)`
   - **1 commit**: dùng nguyên dòng đầu message của commit đó, thêm ` (#<số>)`.
   - **Nhiều commit**: tự viết một dòng tóm tắt cả PR đúng Conventional Commits; `type` mặc định theo loại nhánh (`ci/...` → `ci`, `feat/...` → `feat`), scope theo quy tắc trong rule.
   - Cả dòng (kể cả ` (#<số>)`) tối đa 72 ký tự; quá dài thì rút gọn phần tóm tắt.
3. `gh pr merge <số> --squash --delete-branch --subject "<tiêu đề>"`

## 5. Dọn dẹp

- `git switch main`
- `git pull --ff-only origin main`
- `git fetch --prune`
- Nếu nhánh local vẫn còn: xác nhận PR đã `MERGED` bằng `gh pr view <số> --json state`, rồi `git branch -D <nhánh>` (squash merge nên `-d` sẽ báo chưa merge, đây là bình thường).
- Nếu nhánh remote vẫn còn: `git push origin --delete <nhánh>`.

## 6. Báo kết quả (tiếng Việt)

- PR `#<số> - <tiêu đề>` đã merge, link
- Commit squash trên `main`: `<hash> <tiêu đề>`
- Đang ở `main`, đã pull mới nhất, nhánh `<nhánh>` đã xoá local và remote
- Gợi ý bước tiếp theo theo `docs/HANDOFF.md`
