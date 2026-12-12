# QuanDev – Website cá nhân kiêm CV của Đào Văn Nhật Quân

Dự án vừa là CV online, vừa là nơi học React, ASP.NET và cách làm việc với Claude Code.
Chủ dự án là developer .NET, đang học React/TypeScript: **khi làm xong một việc, giải thích ngắn gọn bằng tiếng Việt đã làm gì và vì sao** (2–5 dòng). Ví dụ code minh hoạ ưu tiên C#.

## Trạng thái hiện tại

@docs/HANDOFF.md

- Giai đoạn đang làm: **Phase 2 – Luyện tiếng Anh (learn.nhatquan.dev)** (kế hoạch: `docs/phases/phase-2-learn.md`)
- Kế hoạch chi tiết từng phase: `docs/ROADMAP.md` và `docs/phases/`
- Quyết định kiến trúc đã chốt: `docs/DECISIONS.md` (đọc trước khi đề xuất đổi công nghệ)
- Deploy: Cloudflare Pages tự build từ `main` (cấu hình và biến môi trường: DECISIONS, mục "Hosting")

## 4 giai đoạn

| Phase | Subdomain | Thư mục | Nội dung |
|---|---|---|---|
| 1 | nhatquan.dev | `apps/web` | Trang profile/CV tĩnh, song ngữ VI/EN |
| 2 | learn.nhatquan.dev | `apps/learn` | Trang luyện tiếng Anh (frontend) |
| 3 | learn-api.nhatquan.dev | `backend/` | ASP.NET 10 Web API + SQL Server cho Phase 2 |
| 4 | admin.nhatquan.dev | `apps/admin` + `backend/` | Trang quản trị + Admin API |

Chỉ làm việc trong phạm vi phase hiện tại. Không tạo trước thư mục của phase sau.

## Công nghệ

- Frontend: React + TypeScript (strict) + Vite, Tailwind CSS v4, Motion (animation), lucide-react (icon), react-i18next (VI/EN)
- Monorepo: pnpm workspaces
- Backend (Phase 3+): ASP.NET Core 10 Web API (Controllers), EF Core, SQL Server
- Test: Vitest + React Testing Library, Playwright (e2e + kiểm tra accessibility bằng axe), xUnit cho backend
- Thêm thư viện mới: **đề xuất kèm lý do và hỏi trước**, không tự cài.

## Cấu trúc thư mục

```
apps/web/          Phase 1 – nhatquan.dev (Playwright e2e trong apps/web/e2e/)
apps/learn/        Phase 2 – learn.nhatquan.dev
apps/admin/        Phase 4 – admin.nhatquan.dev
packages/ui/       Gói `@quandev/ui`: `layout.css` dùng chung cho web và learn (gói mới chỉ tạo khi có 2 app cần)
backend/           Phase 3–4 – solution ASP.NET
docs/              ROADMAP, HANDOFF, DECISIONS, phases/
.github/           workflows/ci.yml (CI), pull_request_template.md
.claude/           rules, skills, agents, settings
```

Chi tiết cấu trúc bên trong và quy tắc đặt tên: `.claude/rules/`.

## Lệnh thường dùng

```bash
pnpm install                 # cài toàn bộ
Copy-Item apps/web/.env.example apps/web/.env.local  # lần đầu: biến VITE_* (người dùng tự chạy)
pnpm --filter web dev        # chạy trang chính
pnpm --filter web build      # build
pnpm --filter web preview    # xem bản build ở cổng 4173 (cấu hình `web-preview` trong .claude/launch.json)
pnpm --filter learn preview  # bản build của learn, cổng 4176 (cấu hình `learn-preview`)
pnpm --filter web lint       # ESLint
pnpm --filter web typecheck  # tsc -b
pnpm --filter web test       # Vitest
pnpm format:check            # Prettier (CI chạy bước này trước lint)
pnpm --filter web test:e2e   # Playwright + axe (build + preview cổng 4174); `pnpm e2e` là lối tắt
```

Sau khi sửa code, tự chạy `format:check` và `lint`, `typecheck`, `test` của app liên quan trước khi báo xong (giống CI).

## Git – quy tắc bắt buộc

- **KHÔNG BAO GIỜ tự `git commit`, `git push`, tạo PR hay merge.** Chỉ làm khi người dùng gọi `/git-commit` hoặc `/git-merge`.
- Không làm việc trực tiếp trên `main`. Bắt đầu việc mới thì tạo nhánh theo `.claude/rules/git.md`.
- Không force push, không rewrite history của nhánh đã push.

## Skills và agent

| Lệnh | Việc |
|---|---|
| `/start-phase <số>` | Chuyển sang phase mới, cập nhật tài liệu |
| `/git-commit` | Commit, push nhánh, tạo PR `#<số> - <tiêu đề>` |
| `/git-merge` | Merge PR của nhánh hiện tại, về `main`, xoá nhánh, pull |
| `/review` | Agent code-reviewer review `git diff HEAD` |
| `/naming-convention` | Kiểm tra đặt tên trong phần code đã thay đổi |
| `/wrap-up` | Cuối phiên: cập nhật HANDOFF, ROADMAP, đề xuất sửa CLAUDE.md/rules |

## Điều cấm

- Không dùng `any`, `// @ts-ignore`, `console.log` trong code commit
- Không hard-code chuỗi hiển thị trong component: mọi text đi qua i18n (`vi.json`, `en.json`)
- Không đưa secret, mật khẩu, connection string thật vào repo; không đọc/sửa `.env`
- Không ghép chuỗi SQL; không `.Result` / `.Wait()` / `async void`
- Không sửa migration đã chạy; không xoá file ngoài phạm vi việc đang làm
- Không đánh dấu việc là xong khi test/lint đang lỗi

## Cập nhật tài liệu

CLAUDE.md và `.claude/rules/` được cập nhật liên tục. Khi phát hiện quy ước mới hoặc bị người dùng sửa sai lặp lại, đề xuất thêm vào đúng file rule (qua `/wrap-up`). Giữ CLAUDE.md dưới 150 dòng; chi tiết đưa vào rules hoặc docs.
