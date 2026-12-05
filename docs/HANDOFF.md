# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** `feat/p1-header-footer` (task 5, chưa commit)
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

- Task 5 (`feat/p1-header-footer`): code + test xong, đã kiểm tra trình duyệt 1440/1024/375px; chờ `/git-commit`
  - `components/layout/Header.tsx` (dính, nền mờ, menu hamburger dưới `lg` = 1024px, Escape đóng + trả focus),
    `Footer.tsx`; `content/navigation.ts` (id section dùng chung); `lib/config.ts` (`LEARN_URL` từ `VITE_LEARN_URL`)
  - Thêm `lucide-react`; `html` có `scroll-pt-24` + `motion-safe:scroll-smooth`; CI đặt `VITE_LEARN_URL` ở job `web`
  - `apps/web/.env.example` do người dùng tạo (quy tắc deny `.env*` chặn Claude đọc/ghi), đã kiểm tra chỉ có `VITE_LEARN_URL`
  - Đã sửa theo `/review`: `vite build` hỏng nếu thiếu `VITE_LEARN_URL` (`lib/parseLearnUrl.ts` dùng chung cho build và trang)

## Lưu ý cho task sau

- **Người dùng cần tự tạo `apps/web/.env.local`** từ `.env.example`:
  `Copy-Item apps/web/.env.example apps/web/.env.local`. Thiếu biến `VITE_LEARN_URL` thì `vite build` dừng với lỗi,
  còn dev báo lỗi khi tải trang (`lib/config.ts`). Test dùng giá trị riêng trong `vite.config.ts` (`test.env`), CI đặt
  trong `ci.yml`; nơi deploy (chưa chọn) cũng phải đặt biến này lúc build.
- Menu mobile chưa đóng khi bấm ra ngoài (review gợi ý, để sau).
- **Khung section tạm trong `App.tsx`** (`PLACEHOLDER_SECTIONS`: skills, experience, projects, certifications, contact)
  chỉ để menu có chỗ cuộn tới. Mỗi task thay khung tương ứng bằng section thật, dùng id từ `content/navigation.ts`:
  task 7 → `skills`, task 8 → `experience`, task 9 → `projects`, task 10 → `certifications`, task 11 → `contact`.
  Xoá `PLACEHOLDER_SECTIONS` khi khung cuối cùng được thay.
- Header cao 82px (desktop) / 73px (mobile); `scroll-padding-top` 96px. Đổi chiều cao header thì xem lại giá trị này.
- Text cho các section có sẵn song ngữ trong bản thiết kế (object `T` của `project/Main.dc.html`, xem
  `docs/phases/phase-1-main-site.md`) – dùng làm nguồn cho `en.json`/`vi.json`, giữ nguyên placeholder `[...]`
- Task 6 (hero, `feat/p1-hero-section`): **xoá `apps/web/src/features/design-preview/`** và bỏ `<DesignPreview />`
  khỏi `App.tsx`. Hero phải có `<h1>`. **Không deploy** khi `design-preview` còn tồn tại.
- Kiểm tra trên trình duyệt: nếu phiên khác đang chạy Vite dev ở 5173, build rồi dùng cấu hình `web-preview`
- Phase 2 (`apps/learn`): `.prettierrc.json` đang trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`

## Việc tiếp theo

1. Task 5: `/git-commit` (`feat/p1-header-footer`)
2. Task 6: hero section (`feat/p1-hero-section`)
3. Task 7: kỹ năng + dải công nghệ chạy ngang (`feat/p1-skills-and-marquee`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`)
- Email, số điện thoại, LinkedIn, GitHub
- Tháng/năm vào FPT, chức danh chính xác, thành tích
- Trường, chuyên ngành, năm học; trình độ tiếng Anh
- Ảnh chân dung, ảnh chụp màn hình các dự án
- Nơi deploy (hosting)
