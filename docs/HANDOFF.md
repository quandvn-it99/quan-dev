# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Task 1–7 (PR #1–#18): monorepo, CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc định `en`),
  header + footer, lớp dữ liệu `profile.<lang>.json` + `useProfile()`, hero + nền trang, `Section` dùng chung, kỹ năng +
  dải tech (nút tạm dừng).
- Task 8 kinh nghiệm (PR #19, `d298a31`):
  - `features/experience/`: `ExperienceTimeline` (`<ol>` trong `div` chứa đường dọc, chấm teal/tím xoay vòng),
    `BackgroundCards` (Học vấn + Ngôn ngữ, nhãn `<h3>`, 1 → 2 cột từ `md`), `ExperienceSkeleton` (gần đúng)
  - `components/ui/`: `cardClasses.ts` (`CARD_CLASS`, `CARD_HOVER_CLASS`), `skeletonClasses.ts`, `DateRange.tsx`
    (mỗi ngày là `<time dateTime>`); `lib/formatContentDate.ts` thay `formatPeriod` (xử lý cả `"YYYY"` thật)
  - Thẻ timeline `p-6 sm:p-8` (375px quá chật với `p-8`), chấm `top-7 sm:top-9` theo padding

## Đang dở

_Không có_

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** (`Copy-Item apps/web/.env.example apps/web/.env.local`). Claude không đọc/ghi
  `.env*`. Build khi chưa có file: `$env:VITE_LEARN_URL='https://learn.xxx.com'; pnpm --filter web build`.
- **Section mới (task 9–11):** `<Section sectionId title>`, nội dung qua `useProfile()`, chữ qua `t()`, đủ 3 trạng thái
  (lỗi: `<p>` + `t('section.loadError')`, không vùng live). Thẻ dùng `CARD_CLASS` + `CARD_HOVER_CLASS`, khung xương
  `SKELETON_BONE_CLASS` (gần đúng được vì dưới màn hình đầu). Ngày dùng `<DateRange>`. Thêm id vào
  `BUILT_SECTION_IDS` (`App.tsx`) để bỏ khung tạm.
- **Task 11:** `#contact` không có trong `NAV_ITEMS` nên cố ý không có eyebrow; nếu thiết kế có "05 — …" thì xem lại.
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút; kỹ năng giả định 4 nhóm (đo từng độ rộng); kinh nghiệm
  giả định 2 công việc, 4 dòng highlight mỗi thẻ. Đổi nội dung thì xem lại.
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
  API trả mảng rỗng (`projects`, `experience`, `skills`…) thì section không render `<ul>`/`<ol>` rỗng: ẩn lưới hoặc
  hiện một dòng thông báo qua `t()`.
- Kiểm tra trình duyệt: cách đo trong `.claude/rules/testing.md`. Playwright MCP chưa có Chrome, chưa cài Playwright.
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`.

## Việc tiếp theo

1. Task 9: dự án (`feat/p1-projects-section`) từ `main` mới – plan trước, chờ người dùng duyệt
2. Sau task 9, nhánh nhỏ `refactor/p1-shared-a11y`:
   - gom chuỗi `focus-visible:outline-2 … outline-accent-teal` (đang lặp ở `Header.tsx`, `HeroSection.tsx`,
     `TechMarquee.tsx`, `LanguageSwitcher.tsx`, `ProjectCard.tsx`) về một hằng dùng chung
   - thêm `role="list"` cho các `<ul>`/`<ol>` đã bỏ dấu đầu dòng (preflight Tailwind đặt `list-style: none`, Safari +
     VoiceOver khi đó bỏ vai trò danh sách): lưới kỹ năng, timeline kinh nghiệm, học vấn/ngôn ngữ, dự án…
3. Task 10: chứng chỉ (`feat/p1-certifications-section`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`), nơi deploy (hosting)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- File CV PDF (khi có: đặt `public/`, điền `hero.cvUrl`, sửa khung xương hero)
- Ảnh chụp màn hình các dự án: **1280×720 (16:9) WebP**, đặt `apps/web/public/images/projects/<id>.webp`, điền
  `imageUrl: "/images/projects/<id>.webp"` ở cả hai file `profile.<lang>.json` (thẻ cắt ảnh theo khung cao 220px)
- **Không đưa số điện thoại lên web/repo** (repo public).
