# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-06
**Phase:** 1 – Trang chính tĩnh (nhatquan.dev)
**Nhánh đang làm:** _không_ (bắt đầu task 14 từ `main`)
**PR đang mở:** _không_

## Đã xong

- Task 1–11 + PR #29 (PR #1–#30): monorepo, CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc
  định `en`), header + footer, `profile.<lang>.json` + `useProfile()`, hero + nền trang, `Section` dùng chung, kỹ năng +
  dải tech, kinh nghiệm, dự án, chứng chỉ, liên hệ (sao chép email), không render danh sách rỗng.
- Task 12a SEO (PR #31): meta/Open Graph/JSON-LD sinh lúc build (`build/seoPlugin.ts`), `robots.txt`, `sitemap.xml`,
  `VITE_SITE_URL`, `documentMeta.ts` (lang/title/description theo ngôn ngữ), favicon + icon + `og-image.jpg` vẽ bằng
  `build/og-image/`.
- Task 12b hiện dần khi cuộn (PR #33, `ebc3c13`):
  - `motion@^15.0.1`. `components/ui/Reveal.tsx` (chunk chính, chỉ `useReducedMotion`) + `RevealMotion.tsx` (chunk
    lazy 32.87 kB gzip, `m.*` + `LazyMotion strict` mỗi phần tử). Chunk chính 111.44 kB gzip (main trước đó 111.13).
  - Giảm chuyển động → phần tử thường, không tải chunk. Chunk lỗi hoặc quá 4 s → phần tử thường, cả phiên không
    animation. CSS in hiện mọi `[data-reveal]`.
  - ESLint chặn `motion.*` ở mọi nơi và `m`/`LazyMotion`/`domAnimation`/`domMax` ngoài `RevealMotion.tsx`
    (`restrictedImports()` trong `eslint.config.js`).
  - Test helper: `src/test/reducedMotion.ts`, `src/test/intersectionObserver.ts` (giữ observer suốt file test).

## Đang dở

_Không có._

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** có `VITE_LEARN_URL` và `VITE_SITE_URL` (Claude không đọc/ghi `.env*`). Build
  khi chưa có file: `$env:VITE_LEARN_URL='https://learn.nhatquan.dev'; $env:VITE_SITE_URL='https://nhatquan.dev'; pnpm --filter web build`.
  Đo Lighthouse/xem bản build trên `web-preview` thì build với `VITE_SITE_URL=http://localhost:4173`.
- **Lighthouse mobile** (DECISIONS, task 12b): mô phỏng trung vị 99, CLS 0. Throttling thật (`--throttling-method=devtools`)
  Performance ~69, LCP ~5.2 s, như trước 12b: LCP chờ chunk chính → `profile.en` → hero. Trước deploy cân nhắc
  `modulepreload` chunk profile ngôn ngữ mặc định. Máy bận làm TBT tăng (xem `benchmarkIndex`).
- **Ảnh OG / icon:** đổi tên, chức danh, tech, avatar, tên miền hoặc favicon thì vẽ lại bằng
  `http://localhost:5173/build/og-image/` (README). Gửi ảnh cho người dùng xem trước rồi mới chép vào `public/`.
- **Task 14 – Playwright:**
  - Dải tech: rê chuột lên chữ → `animationPlayState === 'paused'`, rời → `'running'`; bấm Tạm dừng rồi Chạy khi chuột
    vẫn trên nút → `'running'`.
  - Sao chép email: `context.grantPermissions(['clipboard-read', 'clipboard-write'])`, đọc clipboard, status "Email copied".
  - Đổi ngôn ngữ: `document.title` và `<html lang>` đổi theo.
  - Reveal: quét axe với `reducedMotion: 'reduce'` (phần chưa cuộn tới đang `opacity: 0.001` làm sai tương phản). Test
    riêng không giảm chuyển động: cuộn hết trang → mọi `[data-reveal]` opacity 1; chặn `**/RevealMotion-*.js`
    (`page.route` abort) → không còn `[data-reveal]`, nội dung hiện, console không lỗi. Focus bằng Tab khi chunk tới
    muộn: phần tử con mount lại một lần (focus có thể rơi về `body`) – kiểm tra nếu dễ.
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút; kỹ năng 4 nhóm; kinh nghiệm 2 công việc, 4 dòng highlight;
  dự án 3 thẻ; chứng chỉ 4 thẻ; liên hệ: nút email + sao chép + 3 link. Đổi nội dung thì xem lại.
- Header cao 82px (desktop) / 73px (mobile), `scroll-padding-top` 96px. Menu mobile chưa đóng khi bấm ra ngoài.
- Chỗ hở đã biết, chưa sửa:
  - ESLint chưa chặn `import('../data/…')` từ thư mục con của `content/` (regex `NO_DYNAMIC_CONTENT_DATA_IMPORT`).
  - `getExperienceDuration` tính cả khoảng nghỉ; thêm công việc cũ đã kết thúc thì gộp các khoảng thời gian.
  - Test 413 của `handleSave` vẫn xanh nếu đóng kết nối ngay.
  - `RevealMotion`: `amount: 0.2` → phần tử cao hơn 5 lần màn hình không bao giờ hiện (chưa có); `as` thêm giá trị mới
    thì sửa `as === 'li' ? m.li : m.div`; `useReducedMotion` chỉ đọc lúc mount.
- Phase 3 (`getProfile` gọi API): lệch `lang` lúc đổi ngôn ngữ (thêm `language`/`isStale`); `error` chỉ thoát khi đổi
  ngôn ngữ (`retry()`). `techStack` ngắn hơn thì xem lại `COPY_COUNT` của `TechMarquee`. `seoPlugin` đọc
  `profile.en.json` lúc build: nội dung lên API thì xem lại nguồn JSON-LD.
- Kiểm tra trình duyệt: cách đo trong `.claude/rules/testing.md` (pane ẩn → Edge headless qua CDP). Chưa cài Playwright.
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`.

## Việc tiếp theo

1. Task 14: Playwright e2e + axe (`test/p1-playwright-e2e`), bật job e2e trong CI (nhắc cập nhật ruleset)
2. Task 15: deploy (`chore/p1-deploy`) – cần người dùng chốt hosting
3. Trước/sau deploy: `modulepreload` chunk profile nếu LCP thật cao; đo lại Lighthouse trên tên miền thật

## Còn treo / cần người dùng cung cấp

- Nơi deploy (hosting) cho `nhatquan.dev`. Sau deploy: Facebook Sharing Debugger / LinkedIn Post Inspector, đo lại
  Lighthouse trên tên miền thật.
- Thử nút "Sao chép email" trên Chrome thật (dán ra kiểm tra đúng email)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- File CV PDF (khi có: đặt `public/`, điền `hero.cvUrl`, sửa khung xương hero)
- Ảnh chụp các dự án: **1280×720 WebP**, `apps/web/public/images/projects/<id>.webp`, điền `imageUrl` ở cả hai file
- Link công khai của dự án / link xác minh của 4 chứng chỉ (nếu có): điền `url` / `credentialUrl` ở cả hai file
- **Không đưa số điện thoại lên web/repo** (repo public).
