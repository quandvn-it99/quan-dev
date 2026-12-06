# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (nhatquan.dev)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Task 1–10 (PR #1–#26): monorepo, CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc định `en`),
  header + footer, `profile.<lang>.json` + `useProfile()`, hero + nền trang, `Section` dùng chung, kỹ năng + dải tech,
  kinh nghiệm (timeline), dự án (khung gradient), chứng chỉ (thẻ chưa đạt nét đứt), `FOCUS_RING_CLASS`, `role="list"`.
- Task 11 liên hệ (PR #27, `333f12a`):
  - `features/contact/`: thẻ gradient nền đặc (`CONTACT_PANEL_CLASS`), eyebrow "05 — Contact", h2 có phần tô gradient,
    link `mailto:` + `CopyEmailButton` (vùng `role="status"` xoá chữ sau 3 s, ẩn nút khi không có Clipboard API),
    `<ul role="list">` LinkedIn/GitHub/Facebook (`contactLinks.ts`, icon lucide chung), `ContactSkeleton` (gần đúng).
    Không Zalo, không số điện thoại.
  - `Section`: `panelClassName?`, `title: ReactNode`; `navigation.ts`: `NUMBERED_SECTIONS` (menu + contact).
  - `App.tsx` không còn khung tạm. `src/test/fakeTimers.ts`: `setupFakeTimers()` (xem `testing.md`).
- Không render danh sách rỗng (PR #29, `0d0a04b`): lưới dự án, lưới kỹ năng, timeline, `<ul>` highlight chỉ khi có mục;
  thẻ học vấn / ngoại ngữ rỗng thì ẩn cả thẻ (kể cả h3); dải tech `null` khi `techStack` rỗng; dòng công nghệ của thẻ
  dự án ẩn khi rỗng. 9 test với `[]`. Mọi section giờ cùng một kiểu.

## Đang dở

_Không có_

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** (`Copy-Item apps/web/.env.example apps/web/.env.local`). Claude không đọc/ghi
  `.env*`. Build khi chưa có file: `$env:VITE_LEARN_URL='https://learn.nhatquan.dev'; $env:VITE_SITE_URL='https://nhatquan.dev'; pnpm --filter web build`.
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút; kỹ năng 4 nhóm (đo từng độ rộng); kinh nghiệm 2 công việc,
  4 dòng highlight; dự án 3 thẻ, 2 dòng mô tả; chứng chỉ 4 thẻ; liên hệ: nút email + sao chép + 3 link. Chứng chỉ và
  liên hệ chưa xem trên trình duyệt. Đổi nội dung thì xem lại.
- **Task 12 – LCP:** `<h1>` và avatar bắt đầu ở `opacity: 0`, ảnh tải sau chunk profile. Performance < 90 thì
  `<link rel="preload" as="image" href="/images/avatar.webp" fetchpriority="high">` hoặc bỏ fade-up khối avatar.
- **Task 14 – Playwright:**
  - Dải tech (jsdom không có CSS): rê chuột lên chữ → `animationPlayState === 'paused'`, rời → `'running'`; bấm Tạm
    dừng rồi Chạy khi chuột vẫn trên nút → `'running'`.
  - Sao chép email: `context.grantPermissions(['clipboard-read', 'clipboard-write'])`, bấm nút, đọc clipboard, status
    "Email copied". Pane của Claude chặn ghi clipboard nên nhánh thành công mới chỉ có unit test.
- Header cao 82px (desktop) / 73px (mobile), `scroll-padding-top` 96px; `#contact` cuối trang nên ở màn lớn không cuộn
  sát header được (không bị che). Menu mobile chưa đóng khi bấm ra ngoài.
- Chỗ hở đã biết, chưa sửa:
  - ESLint chưa chặn `import('../data/…')` từ thư mục con của `content/` (regex `NO_DYNAMIC_CONTENT_DATA_IMPORT`).
  - `getExperienceDuration` tính cả khoảng nghỉ; thêm công việc cũ đã kết thúc thì gộp các khoảng thời gian.
- Phase 3 (`getProfile` gọi API): lệch `lang` lúc đổi ngôn ngữ (thêm `language`/`isStale`); `error` chỉ thoát khi đổi
  ngôn ngữ (`retry()` tăng `reloadKey`). `techStack` ngắn hơn thì xem lại `COPY_COUNT` của `TechMarquee`.
- Kiểm tra trình duyệt: cách đo trong `.claude/rules/testing.md` (kể cả khi cổng 4173/5173 bị tiến trình khác giữ).
  Playwright MCP chưa có Chrome, chưa cài Playwright.
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`.

## Việc tiếp theo

1. Task 12: animation khi cuộn (`feat/p1-scroll-animations`) – plan trước, chờ người dùng duyệt
2. Task 13: SEO meta (`feat/p1-seo-meta`)
3. Task 14: Playwright e2e + axe (`test/p1-playwright-e2e`)

## Còn treo / cần người dùng cung cấp

- Thử nút "Sao chép email" trên Chrome thật (dán ra kiểm tra đúng email)
- Nơi deploy (hosting) cho `nhatquan.dev` (tên miền đã chốt 2026-12-06)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- File CV PDF (khi có: đặt `public/`, điền `hero.cvUrl`, sửa khung xương hero)
- Ảnh chụp màn hình các dự án: **1280×720 (16:9) WebP**, đặt `apps/web/public/images/projects/<id>.webp`, điền
  `imageUrl: "/images/projects/<id>.webp"` ở cả hai file `profile.<lang>.json` (thẻ cắt ảnh theo khung cao 220px)
- Link công khai của dự án / link xác minh của 4 chứng chỉ (nếu có): điền `url` / `credentialUrl` (`https://…`) ở cả
  hai file
- **Không đưa số điện thoại lên web/repo** (repo public).
