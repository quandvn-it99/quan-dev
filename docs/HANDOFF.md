# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-06
**Phase:** 1 – Trang chính tĩnh (nhatquan.dev)
**Production:** `https://nhatquan.dev` đã lên (HTTP 200, kiểm tra 2026-12-06).
**Nhánh đang làm:** `chore/p1-layout-scale` (bố cục gọn hơn ở 100%: `249714d` đã push; commit sửa sau `/review` chưa push)
**PR đang mở:** #41 – Scale desktop layout to 90% with shared layout tokens

## Đã xong

- Task 1–12 (PR #1–#34): monorepo, CI + ruleset `protect-main`, Tailwind v4 + token + font, i18n VI/EN (mặc định
  `en`), header + footer, `profile.<lang>.json` + `useProfile()`, hero + nền trang, `Section`, kỹ năng + dải tech, kinh
  nghiệm, dự án, chứng chỉ, liên hệ, không render danh sách rỗng, SEO sinh lúc build (12a), hiện dần khi cuộn với chunk
  lazy `RevealMotion` (12b, chunk chính ~111.4 kB gzip).
- Task 14 Playwright e2e + axe (PR #35, `ebccd55`):
  - `@playwright/test@^1.65.2`, `@axe-core/playwright@^4.14.1`; Chromium Headless Shell (`playwright install
    --only-shell chromium`, ~124 MB, máy này lưu ở `D:\DevCache\ms-playwright` qua `PLAYWRIGHT_BROWSERS_PATH`).
  - `apps/web/e2e/` 8 test, chạy trên bản build ở cổng 4174: tải trang, menu cuộn, đổi ngôn ngữ, dải tech (nút + rê
    chuột), axe cả trang EN/VI (giảm chuyển động) + dải tech (có chuyển động). `pnpm --filter web test:e2e` / `pnpm e2e`.
  - Axe tìm ra lỗi thật: nút ngôn ngữ giờ có tên `EN (English)` / `VI (Tiếng Việt)` (WCAG 2.5.3).
  - CI: job `E2E – Playwright + axe` sau job `web` (~1 phút), cache trình duyệt theo phiên bản Playwright.
- Quầng sáng avatar hero (PR #38, `e7144df`): bỏ `blur-[40px]` trên đĩa conic xoay → quầng tĩnh `bg-avatar-glow`
  (radial-gradient, khung **không** `rounded-full`: cắt tròn tạo viền mảnh) + vòng conic xoay bằng `transform`, làm mềm
  bằng `mask-image` tròn (`avatar-ring-mask` trong `index.css`). Lý do: DECISIONS (mục nền trang, "Bổ sung 2026-12-06").

## Đang dở

- Bố cục gọn hơn ở 100% (`chore/p1-layout-scale`, **PR #41**, commit `249714d` + commit sửa sau `/review`): từ `lg` mọi thứ ≈ 0.9 bản đầu
  (container 1152, h1 80, avatar 324, section 88, h2 40, header 74, chữ thân bài 14.4/16.2). Token + utility
  `page-container`/`page-section` trong `apps/web/src/styles/layout.css` (Phase 2 chuyển sang `packages/`). Chi tiết:
  DECISIONS "Bố cục gọn hơn ở 100%". format/lint/typecheck/test và e2e xanh. Tiếp: push commit sửa sau `/review`, chờ CI PR #41, rồi `/git-merge`.
  Padding thẻ, ô icon/icon, chấm timeline, dải tech, `gap` lưới (20 → 18, 28 → 25.2, 40 → 36), banner dự án (220 →
  198px, chữ 56 → 50.4): `*-scaled-*` (`--spacing-scaled`, ×0.9 từ `lg`) + `--text-banner`. Giữ: vùng bấm, nhãn mono, badge.
  Token mới phải thêm vào `extendTailwindMerge` trong `lib/cn.ts` (nếu không `cn()` xoá `text-body-sm` cạnh màu chữ).
  Khung xương: kỹ năng 1 dòng ở `lg`, thanh chi tiết hero theo EN; chỗ còn lệch ghi ở DECISIONS ("Bổ sung 2").
- Task 15 deploy (`chore/p1-deploy`): hosting chốt **Cloudflare Pages** (DECISIONS "Hosting: Cloudflare Pages").
  - Trong repo (xong, PR của nhánh này): `VITE_LEARN_URL` tuỳ chọn (`parseOptionalEnvUrl`), trống thì Header ẩn link
    "Practice English" cả desktop lẫn mobile; tài liệu + comment `ci.yml`.
  - Sau khi PR merge, người dùng: tạo project Pages (preview = None, biến môi trường theo DECISIONS, **không tạo**
    `VITE_LEARN_URL`), gắn `nhatquan.dev`. Xem log build lần đầu: đúng Node 22 và pnpm 12.26.0.
  - Sau deploy, Claude: Lighthouse mobile trên `https://nhatquan.dev` (3 lần, trung vị, so với DECISIONS 12b),
    `robots.txt`/`sitemap.xml`, canonical/`og:url`, `og-image.jpg`, `http` → `https`, link learn không hiện. Người
    dùng: Facebook Sharing Debugger, LinkedIn Post Inspector. Ghi kết quả vào DECISIONS, tick ROADMAP.

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** có `VITE_SITE_URL` (bắt buộc) và `VITE_LEARN_URL` (tuỳ chọn: trống thì ẩn
  link learn, giống production tới Phase 2) (Claude không đọc/ghi `.env*`; cả e2e cũng build bằng file này). Build khi chưa có file: `$env:VITE_LEARN_URL='https://learn.nhatquan.dev';
  $env:VITE_SITE_URL='https://nhatquan.dev'; pnpm --filter web build`. Đo Lighthouse/xem bản build trên `web-preview`
  thì build với `VITE_SITE_URL=http://localhost:4173`.
- **Lighthouse mobile** (DECISIONS, task 12b): mô phỏng trung vị 99, CLS 0. Throttling thật
  (`--throttling-method=devtools`) Performance ~69, LCP ~5.2 s: LCP chờ chunk chính → `profile.en` → hero. Trước deploy cân nhắc `modulepreload` chunk profile ngôn ngữ mặc
  định. Máy bận làm TBT tăng (xem `benchmarkIndex`).
- **Ảnh OG / icon:** đổi tên, chức danh, tech, avatar, tên miền hoặc favicon thì vẽ lại bằng
  `http://localhost:5173/build/og-image/` (README). Gửi ảnh cho người dùng xem trước rồi mới chép vào `public/`.
- **E2E phụ thuộc bố cục:** axe dải tech chọn vùng bằng `#top + div` (dải nằm ngay sau hero trong `<main>`); test menu
  cần trang đủ cao để `certifications` cuộn tới `scroll-padding-top` ở 1280×720; chờ tải bằng tên trong
  `profile.<lang>.json` (`hero.displayName`). Đổi các chỗ này thì chạy lại `pnpm e2e`.
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút, chi tiết rộng như bản EN (712px); kỹ năng 4 nhóm; kinh nghiệm 2 công việc, 4 dòng highlight;
  dự án 3 thẻ; chứng chỉ 4 thẻ; liên hệ: nút email + sao chép + 3 link. Đổi nội dung thì xem lại.
- Header cao 72px + 1px viền (điện thoại) / 74px + 1px viền (từ `lg`), `scroll-padding-top` 88px (từ `lg`) / 96px. Menu mobile chưa đóng khi bấm ra ngoài.
- Chỗ hở đã biết, chưa sửa:
  - ESLint chưa chặn `import('../data/…')` từ thư mục con của `content/` (regex `NO_DYNAMIC_CONTENT_DATA_IMPORT`).
  - `getExperienceDuration` tính cả khoảng nghỉ; thêm công việc cũ đã kết thúc thì gộp các khoảng thời gian.
  - Test 413 của `handleSave` vẫn xanh nếu đóng kết nối ngay.
  - `RevealMotion`: `amount: 0.2` → phần tử cao hơn 5 lần màn hình không bao giờ hiện (chưa có); `as` thêm giá trị mới
    thì sửa `as === 'li' ? m.li : m.div`; `useReducedMotion` chỉ đọc lúc mount.
  - E2E không có (người dùng chọn bỏ, đã có test unit): reveal trên trình duyệt thật (cuộn hết trang, chặn chunk
    `RevealMotion-*.js`, focus khi chunk tới muộn), sao chép email, link "Luyện tiếng Anh", kích thước điện thoại.
- Phase 3 (`getProfile` gọi API): lệch `lang` lúc đổi ngôn ngữ (thêm `language`/`isStale`); `error` chỉ thoát khi đổi
  ngôn ngữ (`retry()`). `techStack` ngắn hơn thì xem lại `COPY_COUNT` của `TechMarquee`. `seoPlugin` đọc
  `profile.en.json` lúc build: nội dung lên API thì xem lại nguồn JSON-LD.
- Kiểm tra trình duyệt bằng tay: cách đo trong `.claude/rules/testing.md` (pane ẩn → Edge headless qua CDP).
- Phase 2 (`apps/learn`): `.prettierrc.json` trỏ `tailwindStylesheet` cứng vào `apps/web` → thêm `overrides`; e2e
  riêng trong `apps/learn/e2e`.

## Việc tiếp theo

1. Task 15: `/git-commit` → merge → người dùng tạo project Cloudflare Pages + gắn tên miền → kiểm tra sau deploy
   (mục "Đang dở")
2. Sau đo: `modulepreload` chunk profile (nhánh riêng) nếu LCP thật cao

## Còn treo / cần người dùng cung cấp

- Bước Cloudflare (tạo project, gắn `nhatquan.dev`) và báo lại khi trang đã lên. Sau deploy: Facebook Sharing
  Debugger / LinkedIn Post Inspector (người dùng thao tác).
- Ghi lại, chưa làm: không có `404.html` (Pages trả `index.html` mã 200 cho đường dẫn lạ); `<project>.pages.dev`
  production có thể bị index (canonical vẫn trỏ `nhatquan.dev`).
- Thử nút "Sao chép email" trên Chrome thật (dán ra kiểm tra đúng email)
- Thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]` / `[THÀNH TÍCH NỔI BẬT]` trong `profile.<lang>.json`)
- File CV PDF (khi có: đặt `public/`, điền `hero.cvUrl`, sửa khung xương hero)
- Ảnh chụp các dự án: **1280×720 WebP**, `apps/web/public/images/projects/<id>.webp`, điền `imageUrl` ở cả hai file
- Link công khai của dự án / link xác minh của 4 chứng chỉ (nếu có): điền `url` / `credentialUrl` ở cả hai file
- **Không đưa số điện thoại lên web/repo** (repo public).
- **E2E chập chờn cục bộ, nghi do thiếu CPU, chưa tái hiện được** (2026-12-06, khi làm PR #38; CI của PR #38 xanh):
  - Từng đỏ **3/8 một lần** (có trace): menu cuộn (`expect.poll` 5 s, đọc được 107 thay vì 96 khi đang cuộn mượt), dải
    tech (`expect.poll` 'running' 5 s), axe dải tech (quá 30 s). Trace: một `evaluate` đơn giản mất 8–11 s, đóng
    context 26 s → renderer bị đói CPU (lúc đó có thêm `vite` dev cổng 5173 ăn >1 nhân). **Chạy lại xanh 8/8**, kể cả
    lần sau khi cổng 5173 đã trống (8/8, 15.3 s).
  - Trước đó đỏ 5/8 một lần, lúc máy rất bận (Lighthouse ngay trước, `benchmarkIndex` ~300), chạy 1.1 phút thay vì
    ~10 s; không có trace (lần chạy lại xoá `test-results/` trước khi đọc).
  - Không tái hiện được: chạy thường 8/8 xanh nhiều lần, `--repeat-each=5` khi đốt 12 rồi 36 luồng CPU đều 40/40 xanh.
  - Không do quầng/vòng sáng của PR #38: trang đứng yên tốn ~120% một nhân CPU trong Headless Shell cả trước lẫn sau
    PR (dựng hình bằng CPU cho mọi animation), main thread ~45 ms/s như nhau. 6 worker ≈ 7 nhân → dễ nghẽn khi
    máy bận.
  - Người dùng chốt: **giữ nguyên test**, không nới timeout, không thêm retries. Lỗi lặp lại thì **đọc
    `apps/web/test-results/` và `playwright-report/` trước khi chạy lại** (lần chạy sau ghi đè), tắt server dev đang
    chạy rồi mới kết luận.
- Nếu CI e2e đỏ: tải artifact `playwright-report` (gồm `playwright-report/` + `test-results/`, giữ 7 ngày) trước khi
  chạy lại job.
