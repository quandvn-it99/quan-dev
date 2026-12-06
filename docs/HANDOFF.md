# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-06
**Phase:** 1 – Trang chính tĩnh (nhatquan.dev)
**Production:** `https://nhatquan.dev` (Cloudflare Pages tự build từ `main`; cấu hình: DECISIONS "Hosting")
**Nhánh đang làm:** _không_ (đứng ở `main`)
**PR đang mở:** _không_

## Đã xong

- Task 1–14 (PR #1–#38): monorepo, CI + ruleset `protect-main`, mọi section, i18n VI/EN, SEO lúc build, reveal khi
  cuộn, Playwright e2e + axe, quầng sáng avatar. Bố cục 90% từ `lg` (PR #41, token trong `styles/layout.css`).
- Task 15 deploy, xong (PR #40, #44): `VITE_LEARN_URL` tuỳ chọn, production không đặt → link "Practice English" ẩn.
  Kiểm tra trên production đều đạt (`robots.txt`, `sitemap.xml`, canonical/`og:url`, ảnh OG, 301 sang `https`, link
  learn ẩn, responsive 375–1440px EN + VI). Lighthouse mobile trung vị 96 / 100 / 100 / 100 (Lantern, chi tiết và
  lần lệch LCP 3.4 s: DECISIONS "Hosting"). ROADMAP đã tick Deploy, Responsive, Lighthouse ≥ 90.

## Đang dở

_Không có._

## Việc tiếp theo

1. Đo LCP thật trên production: 3 lần `--throttling-method=devtools` trên `https://nhatquan.dev`, so với 12b (~5.2 s
   local), ghi vào DECISIONS "Hosting". Số production hiện có chỉ là **Lantern** (mô phỏng).
2. Dựa trên số đó mới quyết định `modulepreload` chunk profile ngôn ngữ mặc định (nhánh riêng).
3. Nội dung còn thiếu để xong Phase 1 (mục "Còn treo"): file CV PDF, placeholder thành tích FPT, ảnh dự án.
4. Để sau, không bắt buộc: gợi ý `/review` PR #40 (dưới); token chữ bằng `theme.text` của tailwind-merge.

## Lưu ý cho task sau

- **`apps/web/.env.local`**: `VITE_SITE_URL` (bắt buộc), `VITE_LEARN_URL` (tuỳ chọn) – Claude không đọc/ghi `.env*`.
  Chưa có file: `$env:VITE_SITE_URL='https://nhatquan.dev'; pnpm --filter web build`. Đo Lighthouse/xem bản build
  trên `web-preview` thì build với `VITE_SITE_URL=http://localhost:4173`.
- **Lighthouse:** local (12b) mô phỏng trung vị 99, devtools Performance ~69 / LCP ~5.2 s; production xem "Hosting".
  Phần tử LCP đọc từ audit `lcp-breakdown-insight` của JSON (testing.md).
- **Bố cục:** token mới trong `layout.css` phải thêm vào `extendTailwindMerge` (`lib/cn.ts`). Header 72 + 1px
  (điện thoại) / 74 + 1px (từ `lg`), `scroll-padding-top` 96 / 88px.
- **Khung xương:** hero `isOpenToWork: true` + 2 nút, rộng như bản EN; kỹ năng 4 nhóm; kinh nghiệm 2; dự án 3; chứng
  chỉ 4. Đổi nội dung thì đo lại (DECISIONS "Bổ sung 2").
- **Ảnh OG / icon:** đổi tên, chức danh, tech, avatar, tên miền, favicon → vẽ lại bằng `build/og-image/` (dev server),
  gửi người dùng xem trước. Sau khi đổi ảnh trên production: Facebook Sharing Debugger / LinkedIn Post Inspector.
- **E2E phụ thuộc bố cục:** `#top + div`, `certifications` cuộn tới `scroll-padding-top` ở 1280×720, `hero.displayName`.
  Tắt `web-preview` 4173 trước `pnpm e2e`. Trình duyệt Playwright: `D:\DevCache\ms-playwright`.
- Chỗ hở đã biết: menu mobile chưa đóng khi bấm ra ngoài; ESLint chưa chặn `import('../data/…')` từ thư mục con của
  `content/`; `getExperienceDuration` tính cả khoảng nghỉ; test 413 của `handleSave`; `RevealMotion` (`amount: 0.2`,
  `as`, `useReducedMotion` chỉ đọc lúc mount); e2e chưa có reveal, sao chép email, link learn, điện thoại.
  Gợi ý `/review` PR #40: `parseOptionalEnvUrl` báo "is not set" khi giá trị không phải chuỗi; mock `Header.test.tsx`
  dùng `DEFAULT` (nên `defaultValue`), URL test viết 3 lần; `VITE_LEARN_URL` nhận cả `http:` (xem lại ở Phase 2).
- Phase 2/3: bật link learn = đặt `VITE_LEARN_URL` trên Cloudflare; `layout.css` sang `packages/`; `.prettierrc.json`
  trỏ cứng `apps/web`; `getProfile` gọi API thì xem lại `lang`/`retry()`, `COPY_COUNT`, nguồn JSON-LD.

## Còn treo / cần người dùng cung cấp

- Facebook Sharing Debugger / LinkedIn Post Inspector trên `https://nhatquan.dev` (người dùng, chưa báo kết quả).
- Comment `VITE_LEARN_URL` trong `apps/web/.env.example` (Claude không đọc được): nên ghi "tuỳ chọn, trống thì ẩn link".
- Chưa làm: không có `404.html` (Pages trả `index.html` mã 200); `<project>.pages.dev` có thể bị index.
- Nội dung: file CV PDF (`public/`, `hero.cvUrl`, khung xương hero); thành tích FPT (`[KEY ACHIEVEMENT]`); ảnh dự án
  **1280×720 WebP**; link dự án / xác minh chứng chỉ (cả hai file ngôn ngữ); thử "Sao chép email" trên Chrome thật.
- **Không đưa số điện thoại lên web/repo** (repo public).
- **E2E chập chờn cục bộ khi máy thiếu CPU** (CI xanh). Người dùng chốt: giữ nguyên test, không nới timeout, không
  retries. Lặp lại: đọc `apps/web/test-results/` + `playwright-report/` trước khi chạy lại; CI đỏ: tải artifact trước.
