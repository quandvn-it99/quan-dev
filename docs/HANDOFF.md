# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** `feat/p1-hero-section` (chưa commit)
**PR đang mở:** _không_

## Đã xong

- Task 1–5 (PR #1–#11): monorepo + CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc định `en`),
  header dính + menu hamburger dưới `lg` + footer, URL learn qua `VITE_LEARN_URL` (kiểm tra cả lúc build)
- Lớp dữ liệu nội dung (PR #12, `fcac9ce`):
  - Dữ liệu CV thật trong `content/data/profile.<lang>.json` (DTO `content/profileTypes.ts`), `content/profileApi.ts`
    (`getProfile`, nơi duy nhất biết nguồn dữ liệu, `import()` mỗi ngôn ngữ một chunk)
  - `app/ProfileProvider.tsx` bọc cả trang trong `App`, tải một lần mỗi ngôn ngữ; section đọc bằng `useProfile()`
  - `lib/parseYearMonth.ts`, `formatPeriod.ts`, `getExperienceDuration.ts` + `formatExperienceDuration.ts`
  - ESLint chặn import tĩnh, `import()` và `import()` template literal tới `content/data/` (trừ `profileApi.ts`)
  - `clearMocks: true` ghi rõ trong `vite.config.ts` (mặc định Vitest 5), quy tắc mock trong `.claude/rules/testing.md`

## Đang dở

- Task 6 hero (`feat/p1-hero-section`), code xong, chờ `/git-commit`: `features/hero/` (3 trạng thái, avatar viền xoay,
  thẻ trôi), `SECTION_ID` trong `content/navigation.ts`, `cvUrl`/`floatingTags` trong dữ liệu, đã xoá `design-preview`.
- Kéo từ task 12 lên, làm trong cùng nhánh: nền toàn trang `components/layout/PageBackground.tsx` (3 đốm sáng
  `radial-gradient` trôi chậm + lưới chấm, token `--color-glow-*`, `motion-safe:animate-drift`).

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** (`Copy-Item apps/web/.env.example apps/web/.env.local`). Claude không đọc/ghi
  được `.env*` → biến mới thì đưa dòng cần thêm để người dùng tự sửa. Build kiểm tra khi chưa có `.env.local`:
  `$env:VITE_LEARN_URL='https://learn.xxx.com'; pnpm --filter web build`. Nơi deploy cũng phải đặt biến này lúc build.
- **Animation:** lặp/lúc tải trang dùng CSS (`--animate-*` trong `@theme`) và chỉ gắn sau `motion-safe:`; theo cuộn dùng
  Motion (task 12 chỉ còn animation khi cuộn, nền đốm sáng đã làm ở task 6). Phần tử cố ý tràn ngang (quầng sáng,
  thẻ trôi) thì `overflow-x-clip` đặt trên phần tử rộng hết màn hình, không đặt trên khung `max-w`.
- **Task 12 – đo LCP bằng Lighthouse:** `<h1>` và avatar bắt đầu ở `opacity: 0` (fade-up có delay), và ảnh chỉ bắt đầu
  tải khi chunk `profile.<lang>.json` đã về (vì `avatarUrl` nằm trong dữ liệu). Nếu Performance < 90: thêm
  `<link rel="preload" as="image" href="/images/avatar.webp" fetchpriority="high">` vào `apps/web/index.html`, hoặc bỏ
  fade-up trên khối avatar. Đo trước rồi mới sửa.
- **Nhánh `style/` sau:** `Header.tsx` (nút CTA "Liên hệ" trong `NavLinks`) còn dùng kiểu cũ
  `transition-transform hover:-translate-y-0.5 motion-reduce:…` → đổi sang
  `motion-safe:transition-transform motion-safe:hover:-translate-y-0.5` theo quy tắc animation trong `frontend.md`.
- **`SectionId`** (`content/navigation.ts`) chưa dùng: để task 7 dùng cho prop `id` của component `Section` dùng chung.
- **Nội dung section qua `useProfile()`** (không lấy từ object `T` của bản thiết kế); chữ giao diện qua `t()`. Xử lý đủ
  `loading` / `error` / `success`; trạng thái `error` hiện chữ từ `t()`, không in `error.message`. Không hiển thị số
  điện thoại. Bio không ghi số chứng chỉ; cần thì đếm `certifications` có `earnedDate`.
- **Khung section tạm** `PLACEHOLDER_SECTIONS` trong `App.tsx`: task 7 `skills`, 8 `experience`, 9 `projects`,
  10 `certifications`, 11 `contact` thay khung tương ứng (id từ `content/navigation.ts`); xoá khi thay khung cuối.
- Header cao 82px (desktop) / 73px (mobile), `scroll-padding-top` 96px. Menu mobile chưa đóng khi bấm ra ngoài.
- Chỗ hở đã biết, chưa sửa:
  - ESLint chưa chặn `import('../data/…')` từ thư mục con của `content/` (regex `NO_DYNAMIC_CONTENT_DATA_IMPORT` trong
    `apps/web/eslint.config.js`). Tạo thư mục con trong `content/` thì sửa regex, thử lại bằng file tạm.
  - `getExperienceDuration` tính từ ngày bắt đầu sớm nhất tới nay nên **tính cả khoảng nghỉ**. Đúng với dữ liệu hiện
    tại (FPT 2022-01 đến nay); thêm công việc cũ đã kết thúc thì xem lại (gộp các khoảng thời gian).
- Phase 3 (khi `getProfile` gọi API thật):
  - **Lệch `lang`**: lúc đổi ngôn ngữ, provider vẫn trả nội dung cũ trong khi `<html lang>` đã đổi (trái WCAG 3.1.2).
    Cách sửa: thêm `language`/`isStale` vào state để section đặt `lang` đúng.
  - **Chưa thử lại được khi lỗi**: `error` chỉ thoát khi đổi ngôn ngữ. Cách sửa: `retry()` tăng `reloadKey` trong
    dependency của `useEffect`.
- Kiểm tra trình duyệt: nếu phiên khác đang chạy Vite dev ở 5173, build rồi dùng cấu hình `web-preview`.
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`.

## Việc tiếp theo

1. `/git-commit` task 6 (hero + nền trang)
2. Task 7: kỹ năng + dải công nghệ chạy ngang (`feat/p1-skills-and-marquee`)
3. Task 8: kinh nghiệm, học vấn, ngoại ngữ (`feat/p1-experience-timeline`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`), nơi deploy (hosting)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- Ảnh chân dung, ảnh chụp màn hình các dự án
- **Không đưa số điện thoại lên web/repo** (repo public).
