# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Bộ khung Claude Code: CLAUDE.md, `.claude/` (rules, skills, agent, settings), docs
- Bản thiết kế giao diện trên Claude (hero, kỹ năng, kinh nghiệm, dự án, chứng chỉ, liên hệ, đổi ngôn ngữ VI/EN)
- Task 1: monorepo pnpm + `apps/web` (Vite, React, TS strict, ESLint, Prettier, Vitest) – PR #1
- Task 2: CI GitHub Actions – PR #2. Job `Web – lint, typecheck, test, build` (`format:check` → lint → typecheck → test → build); job `e2e` để comment, bật ở task 14
- Repo `quan-dev` **public**; ruleset `protect-main` cho `main`: bắt buộc PR (0 approval, chỉ squash), bắt buộc check CI ở trên, cấm xoá/force push
- Task 3: Tailwind v4 + font + design token + `cn()` – PR #5 (đã merge, `af1959c`)
  - `@tailwindcss/vite`; token màu/font trong `@theme` ở `apps/web/src/styles/index.css`
    (`background`, `foreground`, `muted`, `accent-teal/violet/amber/green`, `font-sans`, `font-mono`)
  - Font tự host bằng `@fontsource` (Be Vietnam Pro 400–700, JetBrains Mono Variable) – lý do trong DECISIONS
  - `apps/web/src/lib/cn.ts` (clsx + tailwind-merge) có test
  - `prettier-plugin-tailwindcss` sắp xếp class, kể cả trong `cn(...)`
  - Trang xem thử tạm `features/design-preview` đang là nội dung duy nhất của `App`
- Wrap-up task 3 – PR #6 (đã merge, `10b91de`): cập nhật HANDOFF/ROADMAP; `/git-commit` luôn tạo PR bằng `--body-file`
  (+ `--attach` cho ảnh); rule frontend thêm quy ước design token, tên class Tailwind đầy đủ, import CSS trước `App`

## Đang dở

_Không có_

## Lưu ý cho task sau

- Task 6 (hero, `feat/p1-hero-section`): **xoá thư mục `apps/web/src/features/design-preview/`** và bỏ `<DesignPreview />` khỏi `App.tsx`. Hero phải có `<h1>` (trang preview chưa có).
- **Không deploy** khi `design-preview` còn tồn tại.
- Task 5 (header): thay thẻ `<header>` tạm trong `App.tsx` bằng `<Header />` và đưa `LanguageSwitcher` vào menu.
  Tính lại chiều cao: `<main>` đang `min-h-dvh` cộng header nên trang luôn có thanh cuộn → lớp ngoài `flex min-h-dvh flex-col`, `main` dùng `flex-1`.
- Phase 2 (`apps/learn`): `.prettierrc.json` đang trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides` cho `apps/learn/**`.

## Việc tiếp theo

1. Task 4: i18n VI/EN + `LanguageSwitcher` có cờ, lưu localStorage, **ngôn ngữ mặc định `en`** (`feat/p1-i18n-setup`)
2. Task 5: header dính + menu + link learn.xxx.com (`feat/p1-header-footer`)
3. Task 6: hero section (`feat/p1-hero-section`) – xem lưu ý ở trên

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`)
- Email, số điện thoại, LinkedIn, GitHub
- Tháng/năm vào FPT, chức danh chính xác, thành tích
- Trường, chuyên ngành, năm học; trình độ tiếng Anh
- Ảnh chân dung, ảnh chụp màn hình các dự án
- Nơi deploy (hosting)
