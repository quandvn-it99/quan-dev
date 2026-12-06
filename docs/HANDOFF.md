# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-06
**Phase:** 1 – Trang chính tĩnh (nhatquan.dev)
**Nhánh đang làm:** `feat/p1-scroll-reveal`
**PR đang mở:** _không_

## Đã xong

- Task 1–11 + PR #29 (PR #1–#30): monorepo, CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc
  định `en`), header + footer, `profile.<lang>.json` + `useProfile()`, hero + nền trang, `Section` dùng chung, kỹ năng +
  dải tech, kinh nghiệm, dự án, chứng chỉ, liên hệ (sao chép email), không render danh sách rỗng.
- Task 12a SEO (PR #31, `d729a51`):
  - `build/seoPlugin.ts` + `build/seoDocuments.ts`: title, description, canonical, Open Graph, `twitter:card`, JSON-LD
    `Person` (không email/số điện thoại) chèn lúc build; `robots.txt`, `sitemap.xml` sinh vào `dist/`. Không hreflang.
  - Biến build `VITE_SITE_URL` (`parseSiteUrl`, chỉ origin); `parseLearnUrl` → `parseEnvUrl`. CI đặt cả hai biến.
  - `src/i18n/documentMeta.ts`: `lang`, title, description đổi theo ngôn ngữ (nhóm `meta` trong i18n).
  - Favicon monogram NQ (chỉ path), `apple-touch-icon.png`, `icon-192/512.png`, `site.webmanifest`, `og-image.jpg`.
  - Công cụ vẽ ảnh `build/og-image/` (README) + endpoint lưu chỉ chạy lúc dev (`imageToolPlugin.ts`: chỉ localhost +
    cùng Origin, 400/413/415).
  - Thương hiệu `<nhatquan.dev />`; logo `lg:text-sm` để menu tiếng Việt một hàng ở 1024px. Avatar 720×720 WebP 62 KB.

## Đang dở

- Task 12b `feat/p1-scroll-reveal`: code + test + tài liệu xong, format/lint/typecheck/test xanh, **chưa commit**.
  `motion@^15.0.1`, `components/ui/Reveal.tsx` (chunk chính, chỉ `useReducedMotion`) + `RevealMotion.tsx` (chunk lazy,
  `LazyMotion strict`), ESLint chặn `motion.*`, CSS in. Chunk chính 111.36 kB gzip (main 111.13). Số đo Lighthouse +
  kiểm tra trình duyệt: DECISIONS mục "Hiện dần khi cuộn (task 12b)".

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** có `VITE_LEARN_URL` và `VITE_SITE_URL` (Claude không đọc/ghi `.env*`). Build
  khi chưa có file: `$env:VITE_LEARN_URL='https://learn.nhatquan.dev'; $env:VITE_SITE_URL='https://nhatquan.dev'; pnpm --filter web build`.
  Đo Lighthouse/xem bản build trên `web-preview` thì build với `VITE_SITE_URL=http://localhost:4173`.
- **Lighthouse mobile sau 12b** (DECISIONS): mô phỏng (Lantern) trung vị 99, CLS 0, LCP 0.8 s (2/6 lần 1.6 s, không do
  máy bận hay reveal). Throttling thật (`--throttling-method=devtools`) trước/sau như nhau: Performance 68 → 69, LCP
  5.3 → 5.2 s – LCP chờ chuỗi chunk chính → `profile.en` (có từ trước); trước deploy cân nhắc `modulepreload` chunk
  profile. Máy bận làm TBT tăng (xem `benchmarkIndex` trong JSON trước khi kết luận).
- **Ảnh OG / icon:** đổi tên, chức danh, tech, avatar, tên miền hoặc favicon thì vẽ lại bằng
  `http://localhost:5173/build/og-image/` (README trong thư mục). Gửi ảnh cho người dùng xem trước rồi mới chép vào
  `public/`.
- **Task 14 – Playwright:**
  - Dải tech (jsdom không có CSS): rê chuột lên chữ → `animationPlayState === 'paused'`, rời → `'running'`; bấm Tạm
    dừng rồi Chạy khi chuột vẫn trên nút → `'running'`.
  - Sao chép email: `context.grantPermissions(['clipboard-read', 'clipboard-write'])`, bấm nút, đọc clipboard, status
    "Email copied".
  - Đổi ngôn ngữ: kiểm tra `document.title` và `<html lang>` đổi theo.
  - Quét axe với `reducedMotion: 'reduce'` (context/`emulateMedia`): phần chưa cuộn tới đang `opacity: 0.001` (Reveal) có
    thể làm sai kết quả tương phản. Một test riêng không giảm chuyển động: cuộn hết trang → mọi `[data-reveal]` có
    opacity 1.
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút; kỹ năng 4 nhóm; kinh nghiệm 2 công việc, 4 dòng highlight;
  dự án 3 thẻ; chứng chỉ 4 thẻ; liên hệ: nút email + sao chép + 3 link. Đổi nội dung thì xem lại.
- Header cao 82px (desktop) / 73px (mobile), `scroll-padding-top` 96px. Menu mobile chưa đóng khi bấm ra ngoài.
- Chỗ hở đã biết, chưa sửa:
  - ESLint chưa chặn `import('../data/…')` từ thư mục con của `content/` (regex `NO_DYNAMIC_CONTENT_DATA_IMPORT`).
  - `getExperienceDuration` tính cả khoảng nghỉ; thêm công việc cũ đã kết thúc thì gộp các khoảng thời gian.
  - Test 413 của `handleSave` vẫn xanh nếu đóng kết nối ngay (không phân biệt được với cách gửi 413 rồi mới đóng).
- Phase 3 (`getProfile` gọi API): lệch `lang` lúc đổi ngôn ngữ (thêm `language`/`isStale`); `error` chỉ thoát khi đổi
  ngôn ngữ (`retry()` tăng `reloadKey`). `techStack` ngắn hơn thì xem lại `COPY_COUNT` của `TechMarquee`. `seoPlugin`
  đọc `profile.en.json` lúc build: khi nội dung lên API thì xem lại nguồn của JSON-LD.
- Kiểm tra trình duyệt: cách đo trong `.claude/rules/testing.md`. Playwright MCP chưa có Chrome, chưa cài Playwright.
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`.

## Việc tiếp theo

1. Task 12b: animation khi cuộn (`feat/p1-scroll-reveal`) – xong code, chờ người dùng xem và `/git-commit`
2. Task 14: Playwright e2e + axe (`test/p1-playwright-e2e`)
3. Task 15: deploy (`chore/p1-deploy`) – cần người dùng chốt hosting

## Còn treo / cần người dùng cung cấp

- Nơi deploy (hosting) cho `nhatquan.dev`. Sau deploy: kiểm tra ảnh xem trước bằng Facebook Sharing Debugger / LinkedIn
  Post Inspector, đo lại Lighthouse trên tên miền thật.
- Thử nút "Sao chép email" trên Chrome thật (dán ra kiểm tra đúng email)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- File CV PDF (khi có: đặt `public/`, điền `hero.cvUrl`, sửa khung xương hero)
- Ảnh chụp các dự án: **1280×720 WebP**, `apps/web/public/images/projects/<id>.webp`, điền `imageUrl` ở cả hai file
  `profile.<lang>.json`
- Link công khai của dự án / link xác minh của 4 chứng chỉ (nếu có): điền `url` / `credentialUrl` ở cả hai file
- **Không đưa số điện thoại lên web/repo** (repo public).
