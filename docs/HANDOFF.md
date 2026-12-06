# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-06
**Phase:** 1 – Trang chính tĩnh (nhatquan.dev)
**Nhánh đang làm:** _không_ (bắt đầu task 15 từ `main`)
**PR đang mở:** _không_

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

_Không có._

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** có `VITE_LEARN_URL` và `VITE_SITE_URL` (Claude không đọc/ghi `.env*`; cả e2e
  cũng build bằng file này). Build khi chưa có file: `$env:VITE_LEARN_URL='https://learn.nhatquan.dev';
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
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút; kỹ năng 4 nhóm; kinh nghiệm 2 công việc, 4 dòng highlight;
  dự án 3 thẻ; chứng chỉ 4 thẻ; liên hệ: nút email + sao chép + 3 link. Đổi nội dung thì xem lại.
- Header cao 82px (desktop) / 73px (mobile), `scroll-padding-top` 96px. Menu mobile chưa đóng khi bấm ra ngoài.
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

1. Task 15: deploy (`chore/p1-deploy`) – cần người dùng chốt hosting
2. Trước/sau deploy: `modulepreload` chunk profile nếu LCP thật cao; đo lại Lighthouse trên tên miền thật

## Còn treo / cần người dùng cung cấp

- Nơi deploy (hosting) cho `nhatquan.dev`. Sau deploy: Facebook Sharing Debugger / LinkedIn Post Inspector, đo lại
  Lighthouse trên tên miền thật.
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
