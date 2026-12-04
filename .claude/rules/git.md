# Git workflow

## Nhánh

- `main` luôn build được, chỉ nhận code qua PR.
- Tên nhánh: `<loại>/p<phase>-<mô-tả-kebab-case>`
  - Ví dụ: `feat/p1-hero-section`, `fix/p1-language-toggle`, `docs/p1-update-roadmap`
- Loại: `feat` (tính năng), `fix` (sửa lỗi), `refactor`, `style` (giao diện, không đổi logic), `test`, `docs`, `chore` (cấu hình, thư viện), `ci`
- Khi bắt đầu việc mới mà đang ở `main`: tạo nhánh mới bằng `git switch -c <tên>` rồi mới sửa code.
- Một nhánh = một việc. Việc khác thì nhánh khác.

## Commit (chỉ khi người dùng gọi `/git-commit`)

- Conventional Commits, **tiếng Anh**, thể mệnh lệnh, chữ thường, không dấu chấm cuối, tối đa 72 ký tự:
  `<type>(<scope>): <làm gì>` hoặc `<type>: <làm gì>`
  - `feat(web): add animated hero section with profile avatar`
  - `fix(web): keep selected language after page reload`
  - `docs: record ci setup and main ruleset`
- `scope` là **tuỳ chọn**: `web`, `learn`, `admin`, `api`, `db`, `e2e`, `claude`, `docs`, `ci`
  - Bỏ scope khi trùng `type`: `docs: ...`, `ci: ...` (không viết `docs(docs): ...`, `ci(ci): ...`)
  - Bỏ scope khi thay đổi không thuộc riêng một phần nào
- Thân commit (tuỳ chọn): gạch đầu dòng tiếng Anh giải thích vì sao.

### Commit squash trên `main` (do `/git-merge` tạo)

- Định dạng: `<type>(<scope>): <tóm tắt tiếng Anh> (#<số PR>)`, cùng quy tắc scope ở trên, cả dòng tối đa 72 ký tự
  - `feat(web): add bilingual experience timeline (#7)`
  - `docs: record ci setup and main ruleset (#3)`
- PR có 1 commit: lấy dòng đầu message của commit đó. PR nhiều commit: viết một dòng tóm tắt cả PR.
- Luôn truyền `--subject` khi merge, không để GitHub tự chọn tiêu đề.
- Commit cũ trên `main` có định dạng khác (`#2 - ...`, `docs(docs): ...`) giữ nguyên, không viết lại lịch sử.

## Pull Request

- Tiêu đề: `#<số PR> - <tóm tắt tiếng Anh>`, ví dụ `#3 - Add bilingual experience timeline`
  - `<số PR>` là số GitHub cấp cho PR, nên khớp với số hiển thị trên GitHub.
  - Tiêu đề PR chỉ hiển thị trên GitHub; commit vào `main` dùng định dạng Conventional Commits ở trên.
- Mô tả theo `.github/pull_request_template.md`.
- Không tự merge. Chỉ merge khi người dùng gọi `/git-merge`.

## CI (GitHub Actions)

- Cấu hình CI chỉ có ở `.github/workflows/ci.yml`; không tạo bản mẫu song song trong `docs/`.
- `main` được bảo vệ bằng ruleset `protect-main` trên GitHub. Check bắt buộc khớp với `name:` của job (hiện tại: `Web – lint, typecheck, test, build`). Đổi tên job hoặc thêm job bắt buộc (e2e, backend) thì nhắc người dùng cập nhật ruleset.
- Nâng version action: lấy bản major mới nhất từ release trên GitHub, đọc release notes các bản major bị nhảy qua trước khi sửa.

## Cấm

- Commit/push/merge khi người dùng chưa gọi skill
- Push thẳng lên `main`, force push, `git reset --hard` trên nhánh đã push
- Commit file `.env`, `appsettings.*.json` có secret, `node_modules`, `bin`, `obj`, `dist`
