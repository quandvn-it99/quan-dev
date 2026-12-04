# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-04
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** `ci/p1-github-actions` (task 2 – CI, đưa lên trước Tailwind)
**PR đang mở:** _không_

## Đã xong

- Bộ khung Claude Code: CLAUDE.md, `.claude/` (rules, skills, agent, settings), docs
- Bản thiết kế giao diện trên Claude (hero, kỹ năng, kinh nghiệm, dự án, chứng chỉ, liên hệ, đổi ngôn ngữ VI/EN)
- Task 1: monorepo pnpm + `apps/web` (Vite, React, TS strict, ESLint, Prettier, Vitest) – PR #1

## Đang dở

_Không có_

## Việc tiếp theo

1. Task 2: CI GitHub Actions (nhánh `ci/p1-github-actions`) → mở PR, rồi người dùng bật branch protection cho `main` (bắt buộc check `Web – lint, typecheck, test, build`; repo đang private nên cần chuyển public hoặc GitHub Pro)
2. Task 3: Tailwind + font + design token (nhánh `chore/p1-tailwind-setup`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`)
- Email, số điện thoại, LinkedIn, GitHub
- Tháng/năm vào FPT, chức danh chính xác, thành tích
- Trường, chuyên ngành, năm học; trình độ tiếng Anh
- Ảnh chân dung, ảnh chụp màn hình các dự án
- Nơi deploy (hosting)
