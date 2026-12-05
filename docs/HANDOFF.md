# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** `feat/p1-profile-content` (lớp dữ liệu nội dung, chưa commit)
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

- `feat/p1-profile-content`: code + test xong, đã sửa theo `/review`; chờ `/git-commit`
  - Dữ liệu CV thật trong `content/data/profile.<lang>.json` (DTO `content/profileTypes.ts`); `content/profileApi.ts`
    (`getProfile`, nơi duy nhất biết nguồn dữ liệu); `app/ProfileProvider.tsx` tải một lần cho cả trang (bọc trong
    `App`), section đọc bằng `useProfile()` (`hooks/useProfile.ts`)
  - `lib/parseYearMonth.ts`, `formatPeriod.ts`, `getExperienceDuration.ts` + `formatExperienceDuration.ts`
    ("4 năm 11 tháng"); ESLint chặn import tĩnh và `import()` tới `content/data/` (trừ `profileApi.ts` và test)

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
- **Nội dung section lấy qua `useProfile()`** từ `content/data/profile.<lang>.json` (không lấy từ object `T` của bản
  thiết kế nữa); chữ giao diện (nhãn, tiêu đề, "Hiện tại", "Đang ôn thi") qua `t()`. Xử lý đủ 3 `status`
  (`loading` / `error` / `success`). Hero: thời gian kinh nghiệm =
  `formatExperienceDuration(getExperienceDuration(profile.experience), t)`. Không hiển thị số điện thoại.
- Hai chỗ hở `/review` ghi lại, chưa sửa:
  - ESLint chưa chặn `import('../data/…')` viết từ một thư mục con của `content/` (regex trong
    `NO_DYNAMIC_CONTENT_DATA_IMPORT`, `apps/web/eslint.config.js`, chỉ bắt `content/data/` và `./data/`). Tạo thư mục con
    trong `content/` thì sửa regex và thử lại bằng file tạm.
  - `getExperienceDuration` tính từ ngày bắt đầu sớm nhất tới hôm nay nên **tính cả khoảng nghỉ** giữa các công việc.
    Đúng với dữ liệu hiện tại (FPT 2022-01 đến nay); thêm công việc cũ đã kết thúc thì xem lại (gộp các khoảng thời gian).
- Bio không còn ghi số chứng chỉ; số chứng chỉ (nếu cần hiển thị) đếm từ `certifications` có `earnedDate`.
- Phase 3 (khi `getProfile` gọi API thật), hai điểm `/review` ghi lại:
  - **Lệch `lang`**: lúc đổi ngôn ngữ, `ProfileProvider` vẫn trả nội dung ngôn ngữ cũ trong khi `<html lang>` đã đổi
    (vài ms với JSON cục bộ, lâu hơn với API → trái WCAG 3.1.2). Cách sửa: thêm `language`/`isStale` vào state để
    section đặt `lang` đúng.
  - **Chưa thử lại được khi lỗi**: trạng thái `error` chỉ thoát khi đổi ngôn ngữ (lỗi tải chunk sau deploy hay gặp).
    Cách sửa: thêm `retry()` vào state `error` (tăng `reloadKey` trong dependency của `useEffect`).
- Kiểm tra trình duyệt: nếu phiên khác đang chạy Vite dev ở 5173, build rồi dùng cấu hình `web-preview`
- Phase 2 (`apps/learn`): `.prettierrc.json` đang trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`

## Việc tiếp theo

1. `/git-commit` nhánh `feat/p1-profile-content`, rồi `/git-merge`
2. Task 6: hero section (`feat/p1-hero-section`) – dùng `useProfile()`, xem lưu ý ở trên
3. Task 7: kỹ năng + dải công nghệ chạy ngang (`feat/p1-skills-and-marquee`)
4. Task 8: kinh nghiệm, học vấn, ngoại ngữ (`feat/p1-experience-timeline`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- Ảnh chân dung, ảnh chụp màn hình các dự án
- Nơi deploy (hosting)
- Đã có (2026-12-05, trong `content/data/profile.<lang>.json`): FPT từ 2022-01 (Software Engineer), freelance từ
  2024-01, DTU 2018–2022, tiếng Anh B2 VSTEP, email, LinkedIn, GitHub, Facebook. **Không đưa số điện thoại lên web/repo.**
