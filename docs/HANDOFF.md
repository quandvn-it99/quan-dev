# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-05
**Phase:** 1 – Trang chính tĩnh (xxx.com)
**Nhánh đang làm:** _chưa có_
**PR đang mở:** _không_

## Đã xong

- Task 1–5 (PR #1–#11): monorepo, CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc định `en`),
  header dính + menu dưới `lg` + footer, `VITE_LEARN_URL`. Lớp dữ liệu nội dung (PR #12): `profile.<lang>.json`,
  `getProfile`, `ProfileProvider` + `useProfile()`, ESLint chặn import `content/data/`.
- Task 6 hero + nền trang (PR #14, `95cb422`):
  - `features/hero/`: 3 trạng thái (khung xương cùng kích thước / lỗi qua `t()` / nội dung), `<h1>` duy nhất,
    `id="top"`, vùng `role="status"` cố định; avatar viền xoay + thẻ trôi (`floatingTags` đúng 2 + "Claude Certified ×N")
  - `components/layout/PageBackground.tsx`: 3 đốm `radial-gradient` trôi + lưới chấm (kéo từ task 12 lên)
  - Animation CSS (`--animate-*` trong `@theme`) chỉ sau `motion-safe:`; `SECTION_ID`/`SectionId` trong `navigation.ts`;
    `cvUrl: null`, ảnh `public/images/avatar.webp` 800×800; đã xoá `design-preview`

## Đang dở

_Không có_

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** (`Copy-Item apps/web/.env.example apps/web/.env.local`). Claude không đọc/ghi
  `.env*`. Build khi chưa có file: `$env:VITE_LEARN_URL='https://learn.xxx.com'; pnpm --filter web build`.
- **Section mới (task 7–11):** nội dung qua `useProfile()`, chữ giao diện qua `t()`, xử lý đủ `loading`/`error`/`success`
  (lỗi không in `error.message`). Bọc bằng `components/layout/Section.tsx` (`sectionId`, `title`, `subtitle?`), thay khung
  tương ứng trong `PLACEHOLDER_SECTIONS` (`App.tsx`), xoá khi thay khung cuối.
- **Eyebrow section** (`"01 — Kỹ năng"`): số + nhãn lấy từ thứ tự `NAV_ITEMS` (`getSectionEyebrow` trong `navigation.ts`),
  nên `#contact` (không có trong menu) cố ý không có eyebrow. Task 11: nếu thiết kế Liên hệ có nhãn "05 — …" thì xem lại.
- **Task 14 – Playwright cho dải tech** (jsdom không có CSS nên chưa test được): rê chuột lên chữ đang chạy →
  `getComputedStyle(track).animationPlayState === 'paused'`, rời chuột → `'running'`; bấm Tạm dừng rồi bấm Chạy khi chuột
  vẫn trên nút → `'running'` (bug đã sửa ở task 7: `group-hover`/`group-focus-within` giữ dải đứng).
- **Nhánh `refactor/` nhỏ:** gom chuỗi focus ring (`focus-visible:outline-2 … outline-accent-teal`) về một hằng dùng
  chung; đang lặp ở `Header.tsx`, `HeroSection.tsx`, `TechMarquee.tsx`, `LanguageSwitcher.tsx`.
- **Khung xương hero** giả định `isOpenToWork: true` và 2 nút (`cvUrl: null`): thêm file CV (nút thứ 3) thì sửa
  `HeroSkeleton.tsx` cùng lúc, đo lại ở 375px cả EN và VI.
- **Task 12 – đo LCP bằng Lighthouse:** `<h1>` và avatar bắt đầu ở `opacity: 0` (fade-up có delay), ảnh chỉ bắt đầu tải
  khi chunk profile đã về. Nếu Performance < 90: `<link rel="preload" as="image" href="/images/avatar.webp"
  fetchpriority="high">` trong `apps/web/index.html`, hoặc bỏ fade-up trên khối avatar. Đo trước rồi mới sửa.
- **Nhánh `style/` nhỏ:** nút CTA "Liên hệ" trong `Header.tsx` (`NavLinks`) còn `motion-reduce:…` → đổi sang
  `motion-safe:transition-transform motion-safe:hover:-translate-y-0.5`.
- Header cao 82px (desktop) / 73px (mobile), `scroll-padding-top` 96px. Menu mobile chưa đóng khi bấm ra ngoài.
- Chỗ hở đã biết, chưa sửa:
  - ESLint chưa chặn `import('../data/…')` từ thư mục con của `content/` (regex `NO_DYNAMIC_CONTENT_DATA_IMPORT`).
  - `getExperienceDuration` tính cả khoảng nghỉ; thêm công việc cũ đã kết thúc thì gộp các khoảng thời gian.
- Phase 3 (khi `getProfile` gọi API thật): lệch `lang` lúc đổi ngôn ngữ (thêm `language`/`isStale` vào state); `error`
  chỉ thoát khi đổi ngôn ngữ (`retry()` tăng `reloadKey`).
- Kiểm tra trình duyệt: dùng cấu hình `web-preview` (build trước); cách đo đúng trong `.claude/rules/testing.md`.
  Playwright MCP chưa có Chrome và dự án chưa cài Playwright (task 14) → chưa quét được axe.
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`.

## Việc tiếp theo

1. Task 7: kỹ năng + dải công nghệ chạy ngang (`feat/p1-skills-and-marquee`), tạo component `Section` dùng chung
2. Nhánh nhỏ `style/p1-header-motion-safe`: nút CTA header theo quy tắc `motion-safe:`
3. Task 8: kinh nghiệm, học vấn, ngoại ngữ (`feat/p1-experience-timeline`)
4. Task 9: dự án (`feat/p1-projects-section`)

## Còn treo / cần người dùng cung cấp

- Tên miền thật (đang dùng `xxx.com`), nơi deploy (hosting)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- File CV PDF (khi có: đặt `public/`, điền `hero.cvUrl`, sửa khung xương hero), ảnh chụp màn hình các dự án
- **Không đưa số điện thoại lên web/repo** (repo public).
