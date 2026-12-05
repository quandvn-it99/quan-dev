# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Task 1–6 (PR #1–#15): monorepo, CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc định `en`),
  header + footer, lớp dữ liệu `profile.<lang>.json` + `useProfile()`, hero + nền trang (`PageBackground.tsx`).
- Task 7 kỹ năng + dải tech (PR #16, `1291764`):
  - `components/layout/Section.tsx`: khung section dùng chung (`sectionId`, `title`, `subtitle?`); h2 đặt tên vùng;
    eyebrow "01 — Skills" lấy từ `getSectionEyebrow` (thứ tự `NAV_ITEMS`), là `<p>` trước h2
  - `features/skills/`: `SkillsSection` (thẻ theo `profile.skills`, icon theo id qua `Map`, id lạ → `Layers`),
    `SkillsSkeleton`, `TechMarquee` (6 bản, -50%, nút tạm dừng `aria-pressed`, dừng khi hover chữ), `skillClasses.ts`
  - Lưới thẻ 1 → 2 (`sm`) → 4 cột (`xl`); khoá i18n `section.*`, `skills.*`

## Đang dở

_Không có_

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** (`Copy-Item apps/web/.env.example apps/web/.env.local`). Claude không đọc/ghi
  `.env*`. Build khi chưa có file: `$env:VITE_LEARN_URL='https://learn.xxx.com'; pnpm --filter web build`.
- **Section mới (task 8–11):** bọc bằng `<Section sectionId title>`, nội dung qua `useProfile()`, chữ qua `t()`, đủ
  `loading`/`error`/`success`. Lỗi: `<p>` với `t('section.loadError')`, không `role="alert"`; loading không thêm vùng
  `role="status"` (hero đã thông báo cho cả trang). Thay khung trong `PLACEHOLDER_SECTIONS` (`App.tsx`), xoá khi hết.
- **Task 11:** `#contact` không có trong `NAV_ITEMS` nên cố ý không có eyebrow; nếu thiết kế có "05 — …" thì xem lại.
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút (`cvUrl: null`); thẻ kỹ năng giả định 4 nhóm và số dòng
  mô tả đo ở 375/640/1024/1280/1440px. Đổi nội dung thì đo lại cả EN và VI. Dải tech khi giảm chuyển động cao hơn khung
  xương (danh sách xuống dòng) – đã chấp nhận.
- **Task 12 – LCP:** `<h1>` và avatar bắt đầu ở `opacity: 0`, ảnh tải sau chunk profile. Performance < 90 thì
  `<link rel="preload" as="image" href="/images/avatar.webp" fetchpriority="high">` hoặc bỏ fade-up khối avatar.
- **Task 14 – Playwright cho dải tech** (jsdom không có CSS): rê chuột lên chữ → `animationPlayState === 'paused'`,
  rời → `'running'`; bấm Tạm dừng rồi Chạy khi chuột vẫn trên nút → `'running'`.
- Header cao 82px (desktop) / 73px (mobile), `scroll-padding-top` 96px. Menu mobile chưa đóng khi bấm ra ngoài.
- Chỗ hở đã biết, chưa sửa:
  - ESLint chưa chặn `import('../data/…')` từ thư mục con của `content/` (regex `NO_DYNAMIC_CONTENT_DATA_IMPORT`).
  - `getExperienceDuration` tính cả khoảng nghỉ; thêm công việc cũ đã kết thúc thì gộp các khoảng thời gian.
- Phase 3 (`getProfile` gọi API): lệch `lang` lúc đổi ngôn ngữ (thêm `language`/`isStale`); `error` chỉ thoát khi đổi
  ngôn ngữ (`retry()` tăng `reloadKey`). `techStack` ngắn hơn thì xem lại `COPY_COUNT` của `TechMarquee`.
- Kiểm tra trình duyệt: cách đo trong `.claude/rules/testing.md`. Playwright MCP chưa có Chrome, chưa cài Playwright.
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`.

## Việc tiếp theo

1. Task 8: kinh nghiệm, học vấn, ngoại ngữ (`feat/p1-experience-timeline`), dùng `Section`
2. Task 9: dự án (`feat/p1-projects-section`)
3. Sau task 9, nhánh nhỏ `refactor/p1-shared-a11y`:
   - gom chuỗi `focus-visible:outline-2 … outline-accent-teal` (đang lặp ở `Header.tsx`, `HeroSection.tsx`,
     `TechMarquee.tsx`, `LanguageSwitcher.tsx`) về một hằng dùng chung
   - thêm `role="list"` cho các `<ul>`/`<ol>` đã bỏ dấu đầu dòng (preflight Tailwind đặt `list-style: none`, Safari +
     VoiceOver khi đó bỏ vai trò danh sách): lưới kỹ năng, timeline kinh nghiệm, danh sách học vấn/ngôn ngữ, dự án…

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`), nơi deploy (hosting)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- File CV PDF (khi có: đặt `public/`, điền `hero.cvUrl`, sửa khung xương hero), ảnh chụp màn hình các dự án
- **Không đưa số điện thoại lên web/repo** (repo public).
