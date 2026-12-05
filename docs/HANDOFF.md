# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Task 1–8 (PR #1–#20): monorepo, CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc định `en`),
  header + footer, lớp dữ liệu `profile.<lang>.json` + `useProfile()`, hero + nền trang, `Section` dùng chung, kỹ năng +
  dải tech (nút tạm dừng), kinh nghiệm (timeline, học vấn, ngôn ngữ, `DateRange`, `CARD_CLASS`).
- Task 9 dự án (PR #21, `444f7f4`):
  - `features/projects/`: `ProjectCard` (`<li>`: khung gradient tên lớn `aria-hidden` hoặc ảnh chụp; `<h3>` tên + nhãn
    loại, mô tả, `techStack.join(' · ')`, link mở thẻ mới khi có `url`), `ProjectsSkeleton` (gần đúng),
    `projectClasses.ts` (`PROJECT_BANNERS` xoay vòng theo vị trí, `PROJECT_IMAGE_WIDTH/HEIGHT` 1280×720)
  - Lưới 1 → 2 cột từ `lg` (3 dự án: thẻ thứ 3 nằm một mình); token mới `glow-orange/cyan/pink/green`
  - `profileData.test.ts`: `url` phải `https:`, `imageUrl` phải `/images/projects/<id>.webp`
- Refactor a11y (PR #23, `5682c84`): `FOCUS_RING_CLASS` dùng chung ở `components/ui/focusClasses.ts` (5 file);
  `role="list"` cho mọi danh sách không dấu đầu dòng; `App.test.tsx` kiểm tra cả trang (chỉ đọc `className`: danh sách
  đổi dấu đầu dòng theo breakpoint như `list-disc md:list-none` phải tự thêm `role="list"`)

## Đang dở

_Không có_

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** (`Copy-Item apps/web/.env.example apps/web/.env.local`). Claude không đọc/ghi
  `.env*`. Build khi chưa có file: `$env:VITE_LEARN_URL='https://learn.xxx.com'; pnpm --filter web build`.
- **Section mới (task 10–11):** `<Section sectionId title>`, nội dung qua `useProfile()`, chữ qua `t()`, đủ 3 trạng thái
  (lỗi: `<p>` + `t('section.loadError')`, không vùng live). Thẻ dùng `CARD_CLASS` + `CARD_HOVER_CLASS`, khung xương
  `SKELETON_BONE_CLASS` (gần đúng). Ngày dùng `<DateRange>`. Thêm id vào `BUILT_SECTION_IDS` (`App.tsx`). Mẫu gần nhất:
  `features/projects/`. Danh sách không dấu đầu dòng: `role="list"`; link/nút: `FOCUS_RING_CLASS`.
- **Task 10:** chứng chỉ `earnedDate: null` = đang chuẩn bị (nhãn `t()` "In progress" / "Đang chuẩn bị", viền nét đứt
  trong thiết kế); màu mỗi thẻ trong thiết kế (cam, teal, tím, xám) → mảng xoay vòng như `PROJECT_BANNERS`.
- **Task 11:** `#contact` không có trong `NAV_ITEMS` nên cố ý không có eyebrow; nếu thiết kế có "05 — …" thì xem lại.
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút; kỹ năng 4 nhóm (đo từng độ rộng); kinh nghiệm 2 công việc,
  4 dòng highlight; dự án 3 thẻ, 2 dòng mô tả (375px thấp hơn thẻ thật ~30–70px, chấp nhận). Đổi nội dung thì xem lại.
- **Task 12 – LCP:** `<h1>` và avatar bắt đầu ở `opacity: 0`, ảnh tải sau chunk profile. Performance < 90 thì
  `<link rel="preload" as="image" href="/images/avatar.webp" fetchpriority="high">` hoặc bỏ fade-up khối avatar.
- **Task 14 – Playwright cho dải tech** (jsdom không có CSS): rê chuột lên chữ → `animationPlayState === 'paused'`,
  rời → `'running'`; bấm Tạm dừng rồi Chạy khi chuột vẫn trên nút → `'running'`.
- Header cao 82px (desktop) / 73px (mobile), `scroll-padding-top` 96px. Menu mobile chưa đóng khi bấm ra ngoài.
- Chỗ hở đã biết, chưa sửa:
  - ESLint chưa chặn `import('../data/…')` từ thư mục con của `content/` (regex `NO_DYNAMIC_CONTENT_DATA_IMPORT`).
  - `getExperienceDuration` tính cả khoảng nghỉ; thêm công việc cũ đã kết thúc thì gộp các khoảng thời gian.
- Phase 3 (`getProfile` gọi API): lệch `lang` lúc đổi ngôn ngữ (thêm `language`/`isStale`); `error` chỉ thoát khi đổi
  ngôn ngữ (`retry()` tăng `reloadKey`). `techStack` ngắn hơn thì xem lại `COPY_COUNT` của `TechMarquee`. Mảng rỗng:
  không render `<ul>`/`<ol>` rỗng (rule trong `frontend.md`); chứng chỉ đã làm, các section khác làm ở
  `fix/p1-empty-lists` (xem "Việc tiếp theo").
- Kiểm tra trình duyệt: cách đo trong `.claude/rules/testing.md` (kể cả khi cổng 4173/5173 bị tiến trình khác giữ).
  Playwright MCP chưa có Chrome, chưa cài Playwright.
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`.

## Việc tiếp theo

1. Task 10: chứng chỉ (`feat/p1-certifications-section`) – plan trước, chờ người dùng duyệt
2. Task 11: liên hệ (`feat/p1-contact-section`)
3. Sau task 11: `fix/p1-empty-lists` – áp dụng "không render `<ul>` rỗng" cho projects, experience, skills, cùng kiểu
   với certifications (`… && list.length > 0 && <ul>`, không thêm dòng báo trống, test với mảng `[]`: không có list,
   h2 vẫn có)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`), nơi deploy (hosting)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- File CV PDF (khi có: đặt `public/`, điền `hero.cvUrl`, sửa khung xương hero)
- Ảnh chụp màn hình các dự án: **1280×720 (16:9) WebP**, đặt `apps/web/public/images/projects/<id>.webp`, điền
  `imageUrl: "/images/projects/<id>.webp"` ở cả hai file `profile.<lang>.json` (thẻ cắt ảnh theo khung cao 220px)
- Link công khai của dự án (nếu có): điền `url` (`https://…`) ở cả hai file
- **Không đưa số điện thoại lên web/repo** (repo public).
