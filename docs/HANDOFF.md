# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Task 1–3 (PR #1, #2, #5): monorepo pnpm + `apps/web`, CI `Web – lint, typecheck, test, build` (job `e2e` để comment),
  repo public + ruleset `protect-main`, Tailwind v4 + design token, font tự host, `cn()`
- Task 4 (PR #8): i18n VI/EN, mặc định `en`, localStorage `quandev.language`, `LanguageSwitcher` có cờ
- Task 5 (PR #10, `767ee8f`): header + footer
  - `components/layout/Header.tsx`: dính, nền mờ; menu hamburger dưới `lg` (1024px) – `useState`, đóng khi bấm
    link/logo hoặc Escape (`useEffect` + cleanup, `useRef` trả focus); link Practice English mở tab mới
  - `components/layout/Footer.tsx`: © năm hiện tại + tên, dòng "Built with" (en/vi)
  - URL learn từ `VITE_LEARN_URL`: `lib/parseLearnUrl.ts` dùng chung cho `vite.config.ts` (build hỏng nếu thiếu/sai)
    và `lib/config.ts` (lỗi khi tải trang); `test.env` trong `vite.config.ts`; CI đặt `env:` ở job `web`
  - `content/navigation.ts`: id section dùng chung; `html` có `scroll-pt-24` + `motion-safe:scroll-smooth`
  - Sửa thanh cuộn thừa: `min-h-dvh` ở lớp bọc ngoài, `main` dùng `flex-1`; thêm `lucide-react`

## Đang dở

_Không có_

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** (`Copy-Item apps/web/.env.example apps/web/.env.local`), thiếu thì dev và
  build báo lỗi `VITE_LEARN_URL`. Claude không đọc/ghi được file `.env*` (kể cả `.env.example`) → biến mới thì đưa nội
  dung để người dùng tự thêm. Kiểm tra bằng `web-preview` khi chưa có `.env.local`:
  `$env:VITE_LEARN_URL='https://learn.xxx.com'; pnpm --filter web build`. Nơi deploy cũng phải đặt biến này lúc build.
- **Khung section tạm** `PLACEHOLDER_SECTIONS` trong `App.tsx`: mỗi task thay khung tương ứng bằng section thật, dùng
  id từ `content/navigation.ts` – task 7 `skills`, 8 `experience`, 9 `projects`, 10 `certifications`, 11 `contact`.
  Xoá `PLACEHOLDER_SECTIONS` khi thay khung cuối.
- Header cao 82px (desktop) / 73px (mobile), `scroll-padding-top` 96px – đổi chiều cao header thì xem lại.
- Menu mobile chưa đóng khi bấm ra ngoài (gợi ý từ `/review`, để sau).
- Task 6 (hero): **xoá `apps/web/src/features/design-preview/`** và `<DesignPreview />` trong `App.tsx`; hero phải có
  `<h1>` (trang hiện chưa có h1). **Không deploy** khi `design-preview` còn tồn tại.
- Text các section lấy từ object `T` của bản thiết kế (`project/Main.dc.html`, xem `docs/phases/phase-1-main-site.md`),
  giữ nguyên placeholder `[...]`
- Kiểm tra trình duyệt: nếu phiên khác đang chạy Vite dev ở 5173, build rồi dùng cấu hình `web-preview`
- Phase 2 (`apps/learn`): `.prettierrc.json` đang trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`

## Việc tiếp theo

1. Task 6: hero section (`feat/p1-hero-section`) – xem lưu ý ở trên
2. Task 7: kỹ năng + dải công nghệ chạy ngang (`feat/p1-skills-and-marquee`)
3. Task 8: kinh nghiệm, học vấn, ngoại ngữ (`feat/p1-experience-timeline`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`)
- Email, số điện thoại, LinkedIn, GitHub
- Tháng/năm vào FPT, chức danh chính xác, thành tích
- Trường, chuyên ngành, năm học; trình độ tiếng Anh
- Ảnh chân dung, ảnh chụp màn hình các dự án
- Nơi deploy (hosting)
