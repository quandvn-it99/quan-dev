# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Khung Claude Code (CLAUDE.md, `.claude/`, docs); bản thiết kế giao diện trên Claude
- Task 1–3 (PR #1, #2, #5): monorepo pnpm + `apps/web`; CI `Web – lint, typecheck, test, build`
  (job `e2e` để comment, bật ở task 14); repo public + ruleset `protect-main`; Tailwind v4, design token,
  font tự host, `cn()`. Trang tạm `features/design-preview` vẫn là nội dung chính của `App`
- Task 4: i18n VI/EN – PR #8 (đã merge, `88705ff`)
  - `src/i18n/`: i18next + react-i18next, mặc định `en`, tự đọc localStorage (khoá `quandev.language`),
    không dùng languagedetector; đổi ngôn ngữ qua `changeLanguage()` (lưu + cập nhật `<html lang>`)
  - Khoá dịch có kiểu (`i18next.d.ts`, gốc `en.json`); `locales.test.ts` kiểm tra hai file cùng bộ khoá
  - `components/ui/FlagIcon.tsx`, `LanguageSwitcher.tsx` (EN/VI, `aria-pressed`, endonym `aria-label`, `lang` từng nút),
    đặt tạm trong `<header>` của `App.tsx`
  - ESLint bắt `type` thay `interface` (trừ `.d.ts`); Vitest `restoreMocks: true`; thêm `@testing-library/user-event`
  - `.claude/launch.json` có thêm `web-preview` (`vite preview`, cổng 4173)

## Đang dở

_Không có_

## Lưu ý cho task sau

- Task 5 (header, `feat/p1-header-footer`):
  - Thay `<header>` tạm trong `App.tsx` bằng `<Header />`, đưa `LanguageSwitcher` vào menu
  - Tính lại chiều cao: `<main>` đang `min-h-dvh` cộng header nên trang luôn có thanh cuộn
    → lớp ngoài `flex min-h-dvh flex-col`, `main` dùng `flex-1`
  - Link "Luyện tiếng Anh" trỏ `learn.xxx.com` theo CLAUDE.md (bản thiết kế ghi `english.[TÊN-MIỀN]` – bỏ qua)
- Text cho các section có sẵn song ngữ trong bản thiết kế (object `T` của `project/Main.dc.html`, xem
  `docs/phases/phase-1-main-site.md`) – dùng làm nguồn cho `en.json`/`vi.json`, giữ nguyên placeholder `[...]`
- Task 6 (hero, `feat/p1-hero-section`): **xoá `apps/web/src/features/design-preview/`** và bỏ `<DesignPreview />`
  khỏi `App.tsx`. Hero phải có `<h1>`. **Không deploy** khi `design-preview` còn tồn tại.
- Kiểm tra trên trình duyệt: nếu phiên khác đang chạy Vite dev ở 5173, build rồi dùng cấu hình `web-preview`
- Phase 2 (`apps/learn`): `.prettierrc.json` đang trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`

## Việc tiếp theo

1. Task 5: header dính + menu + link learn.xxx.com (`feat/p1-header-footer`) – xem lưu ý ở trên
2. Task 6: hero section (`feat/p1-hero-section`)
3. Task 7: kỹ năng + dải công nghệ chạy ngang (`feat/p1-skills-and-marquee`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`)
- Email, số điện thoại, LinkedIn, GitHub
- Tháng/năm vào FPT, chức danh chính xác, thành tích
- Trường, chuyên ngành, năm học; trình độ tiếng Anh
- Ảnh chân dung, ảnh chụp màn hình các dự án
- Nơi deploy (hosting)
