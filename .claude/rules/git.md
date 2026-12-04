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
  `<type>(<scope>): <làm gì>`
  - `feat(web): add animated hero section with profile avatar`
  - `fix(web): keep selected language after page reload`
- `scope`: `web`, `learn`, `admin`, `api`, `db`, `e2e`, `claude`, `docs`, `ci`
- Thân commit (tuỳ chọn): gạch đầu dòng tiếng Anh giải thích vì sao.

## Pull Request

- Tiêu đề: `#<số PR> - <tóm tắt tiếng Anh>`, ví dụ `#3 - Add bilingual experience timeline`
  - `<số PR>` là số GitHub cấp cho PR, nên khớp với số hiển thị trên GitHub.
- Mô tả theo `.github/pull_request_template.md`.
- Không tự merge. Chỉ merge khi người dùng gọi `/git-merge`.

## Cấm

- Commit/push/merge khi người dùng chưa gọi skill
- Push thẳng lên `main`, force push, `git reset --hard` trên nhánh đã push
- Commit file `.env`, `appsettings.*.json` có secret, `node_modules`, `bin`, `obj`, `dist`
