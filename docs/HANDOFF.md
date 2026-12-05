# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Task 1–9 (PR #1–#24): monorepo, CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc định `en`),
  header + footer, lớp dữ liệu `profile.<lang>.json` + `useProfile()`, hero + nền trang, `Section` dùng chung, kỹ năng +
  dải tech (nút tạm dừng), kinh nghiệm (timeline, `DateRange`, `CARD_CLASS`), dự án (khung gradient, ảnh 1280×720 WebP),
  `FOCUS_RING_CLASS` dùng chung + `role="list"` (`App.test.tsx` kiểm tra cả trang).
- Task 10 chứng chỉ (PR #25, `c8f3326`):
  - `features/certifications/`: `CertificationCard` (`<li>`: icon lucide + mã thi mono, `<h3>` tên, "Earned · 11/2026" /
    "Đạt được · 11/2026" với `<time>`; chưa đạt: viền nét đứt + icon `Hourglass` + nhãn "In progress" / "Đang chuẩn
    bị", màu xám), `CertificationsSkeleton` (gần đúng), `certificationClasses.ts` (`CERTIFICATION_ACCENTS` amber → teal
    → violet theo vị trí, type `CertificationAccent`)
  - Lưới 1 → `sm:2` → `xl:4` (như kỹ năng); không render `<ul>` khi mảng rỗng (test `certifications: []`)
  - `CertificationItem.credentialUrl: string | null` (đang `null`): link "Verify <code>" mở thẻ mới; test `https:`
  - `components/ui/ContentDateText.tsx` (một ngày trong `<time>`, `DateRange` dùng lại); `src/test/textMatchers.ts`
    (`fullText` dùng chung cho test)

## Đang dở

_Không có_

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** (`Copy-Item apps/web/.env.example apps/web/.env.local`). Claude không đọc/ghi
  `.env*`. Build khi chưa có file: `$env:VITE_LEARN_URL='https://learn.xxx.com'; pnpm --filter web build`.
- **Task 11 – liên hệ:** `<Section sectionId title>`, nội dung qua `useProfile()` (`contact`), chữ qua `t()`, đủ 3 trạng
  thái (lỗi: `<p>` + `t('section.loadError')`, không vùng live). Thẻ `CARD_CLASS` + `CARD_HOVER_CLASS`, khung xương
  `SKELETON_BONE_CLASS`, link `FOCUS_RING_CLASS` (mở thẻ mới: chữ `sr-only` `t('nav.opensInNewTab')`), danh sách
  `role="list"`. Mẫu gần nhất: `features/certifications/`. Xoá `PLACEHOLDER_SECTIONS` trong `App.tsx` (chỉ còn contact).
  `#contact` không có trong `NAV_ITEMS` nên cố ý không có eyebrow; nếu thiết kế có "05 — …" thì xem lại.
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút; kỹ năng 4 nhóm (đo từng độ rộng); kinh nghiệm 2 công việc,
  4 dòng highlight; dự án 3 thẻ, 2 dòng mô tả; chứng chỉ 4 thẻ, tên 1 dòng, không link (chưa xem trên trình duyệt).
  Đổi nội dung thì xem lại.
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
- Kiểm tra trình duyệt: cách đo trong `.claude/rules/testing.md` (kể cả khi cổng 4173/5173 bị tiến trình khác giữ).
  Playwright MCP chưa có Chrome, chưa cài Playwright.
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`.

## Việc tiếp theo

1. Task 11: liên hệ (`feat/p1-contact-section`) – plan trước, chờ người dùng duyệt
2. `fix/p1-empty-lists`: áp dụng "không render `<ul>` rỗng" cho projects, experience, skills, cùng kiểu với
   certifications (`… && list.length > 0 && <ul>`, không thêm dòng báo trống; test mảng `[]`: không có list, h2 vẫn có)
3. Task 12: animation khi cuộn (`feat/p1-scroll-animations`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`), nơi deploy (hosting)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- File CV PDF (khi có: đặt `public/`, điền `hero.cvUrl`, sửa khung xương hero)
- Ảnh chụp màn hình các dự án: **1280×720 (16:9) WebP**, đặt `apps/web/public/images/projects/<id>.webp`, điền
  `imageUrl: "/images/projects/<id>.webp"` ở cả hai file `profile.<lang>.json` (thẻ cắt ảnh theo khung cao 220px)
- Link công khai của dự án (nếu có): điền `url` (`https://…`) ở cả hai file
- Link xác minh của 4 chứng chỉ (nếu có): điền `credentialUrl` (`https://…`) ở cả hai file
- **Không đưa số điện thoại lên web/repo** (repo public).
