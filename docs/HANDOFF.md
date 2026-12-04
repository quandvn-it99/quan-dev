# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-04
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Bộ khung Claude Code: CLAUDE.md, `.claude/` (rules, skills, agent, settings), docs
- Bản thiết kế giao diện trên Claude (hero, kỹ năng, kinh nghiệm, dự án, chứng chỉ, liên hệ, đổi ngôn ngữ VI/EN)
- Task 1: monorepo pnpm + `apps/web` (Vite, React, TS strict, ESLint, Prettier, Vitest) – PR #1
- Task 2: CI GitHub Actions – PR #2 (đã merge, `dd9af4d`)
  - `.github/workflows/ci.yml` là nguồn duy nhất (đã xoá `docs/templates/ci.yml`)
  - Job `Web – lint, typecheck, test, build`: `format:check` → lint → typecheck → test → build
  - Job `e2e` đang để dạng comment, bật lại ở task 14 (`test/p1-playwright-e2e`)
  - Action bản chạy Node 24: checkout v7, setup-node v7, pnpm/action-setup v6, upload-artifact v7
  - Task CI được đưa lên trước Tailwind; thứ tự task đã đánh lại trong `docs/phases/phase-1-main-site.md`
- Repo `quan-dev` chuyển sang **public**; ruleset `protect-main` (Active, không ai bypass) cho `main`:
  cấm xoá nhánh, bắt buộc PR (0 approval, chỉ squash merge), bắt buộc check `Web – lint, typecheck, test, build`, cấm force push

## Đang dở

_Không có_

## Lưu ý cho task sau

- Task 6 (hero, `feat/p1-hero-section`): **xoá thư mục `apps/web/src/features/design-preview/`** và bỏ `<DesignPreview />` khỏi `App.tsx` (chỉ là trang xem thử token tạm thời từ task 3).

## Việc tiếp theo

1. Task 3: Tailwind v4 + font + design token, `cn()` (nhánh `chore/p1-tailwind-setup`)
2. Task 4: i18n VI/EN + `LanguageSwitcher` (nhánh `feat/p1-i18n-setup`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`)
- Email, số điện thoại, LinkedIn, GitHub
- Tháng/năm vào FPT, chức danh chính xác, thành tích
- Trường, chuyên ngành, năm học; trình độ tiếng Anh
- Ảnh chân dung, ảnh chụp màn hình các dự án
- Nơi deploy (hosting)
