# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-06
**Phase:** 1 – Trang chính tĩnh (nhatquan.dev)
**Production:** `https://nhatquan.dev` đã lên (Cloudflare Pages build từ `main`, HTTP 200, kiểm tra 2026-12-06).
**Nhánh đang làm:** _không_ (đứng ở `main`)
**PR đang mở:** _không_

## Đã xong

- Task 1–12, 14 (PR #1–#35): monorepo, CI + ruleset `protect-main`, Tailwind v4, i18n VI/EN (mặc định `en`), mọi
  section, SEO sinh lúc build, hiện dần khi cuộn (chunk lazy `RevealMotion`), Playwright e2e + axe (8 test, job CI
  `E2E – Playwright + axe`). Quầng sáng avatar không blur (PR #38).
- Task 15, phần trong repo (PR #40, `ba87a25`): `VITE_LEARN_URL` tuỳ chọn, trống thì ẩn link "Practice English".
- Bố cục gọn hơn ở 100% (PR #41, `0abc103`): từ `lg` mọi thứ ≈ 0.9 bản đầu (container 1152, h1 80, avatar 324,
  section 88, h2 40, chữ thân bài 14.4/16.2, padding thẻ/icon/`gap`/banner dự án 198px). Token + utility
  `page-container`, `page-section`, `*-scaled-*` trong `apps/web/src/styles/layout.css`. Chi tiết: DECISIONS "Bố cục
  gọn hơn ở 100%"; quy tắc dùng: `.claude/rules/frontend.md`.

## Đang dở

- Task 15, kiểm tra sau deploy trên `https://nhatquan.dev`: phần Claude xong. ROADMAP đã tick Deploy, Responsive
  (375/640/1024/1280/1440px, EN + VI) và Lighthouse ≥ 90.
  - Xong: Lighthouse mobile 3 lần (2026-12-06), trung vị 96 / 100 / 100 / 100 (Performance / Accessibility / Best
    Practices / SEO); Performance 96 / 97 / 83, lần 83 có LCP mô phỏng 3.4 s (hai lần kia 1.0–1.1 s), CLS 0.
  - Xong: `robots.txt`, `sitemap.xml`, canonical/`og:url`, `og-image.jpg`, `http` → `https` (301), link learn ẩn;
    kết quả + số Lighthouse đã ghi trong DECISIONS ("Hosting").
  - **Người dùng:** Facebook Sharing Debugger, LinkedIn Post Inspector (chưa báo kết quả).

## Việc tiếp theo

1. Chờ người dùng báo kết quả Facebook Sharing Debugger / LinkedIn Post Inspector (mục "Đang dở")
2. `modulepreload` chunk profile ngôn ngữ mặc định (nhánh riêng): số production hiện có chỉ là **Lantern (mô phỏng)**
   – LCP 1.0–1.1 s ở 2/3 lần, 3.4 s ở 1 lần – **chưa có số `--throttling-method=devtools` trên production**. Trước khi
   quyết định: đo 3 lần devtools trên `https://nhatquan.dev`, so với 12b (~5.2 s local), ghi vào DECISIONS "Hosting".
3. Để sau, không bắt buộc: khai báo token chữ bằng `theme.text` của tailwind-merge thay cho `classGroups`

## Lưu ý cho task sau

- **Máy local cần `apps/web/.env.local`** có `VITE_SITE_URL` (bắt buộc) và `VITE_LEARN_URL` (tuỳ chọn) – Claude không
  đọc/ghi `.env*`, e2e cũng build bằng file này. Chưa có file: `$env:VITE_SITE_URL='https://nhatquan.dev'; pnpm
  --filter web build`. Đo Lighthouse/xem bản build trên `web-preview` thì build với `VITE_SITE_URL=http://localhost:4173`.
- **Lighthouse mobile** (DECISIONS 12b): mô phỏng trung vị 99, CLS 0; throttling thật Performance ~69, LCP ~5.2 s
  (LCP chờ chunk chính → `profile.en` → hero). Máy bận làm TBT tăng (xem `benchmarkIndex`).
- **Bố cục:** token mới trong `layout.css` phải thêm vào `extendTailwindMerge` (`lib/cn.ts`), nếu không `cn()` coi
  `text-<token>` là màu và xoá nó. Header cao 72px + 1px viền (điện thoại) / 74px + 1px viền (từ `lg`),
  `scroll-padding-top` 96 / 88px. Pane của Claude có DPR 1.5 nên viền đo ra ~0.67px.
- **Khung xương:** hero giả định `isOpenToWork: true` + 2 nút, chi tiết rộng như bản EN (712px); kỹ năng 4 nhóm, mô tả
  1 dòng ở `lg`; kinh nghiệm 2 công việc; dự án 3 thẻ; chứng chỉ 4 thẻ. Đổi nội dung thì đo lại (DECISIONS "Bổ sung 2").
- **Ảnh OG / icon:** đổi tên, chức danh, tech, avatar, tên miền hoặc favicon thì vẽ lại bằng
  `http://localhost:5173/build/og-image/`, gửi người dùng xem trước rồi mới chép vào `public/`.
- **E2E phụ thuộc bố cục:** axe dải tech chọn `#top + div`; test menu cần `certifications` cuộn tới
  `scroll-padding-top` ở 1280×720; chờ tải bằng `hero.displayName`. Đổi các chỗ này thì chạy lại `pnpm e2e` (tắt
  `web-preview` 4173 trước: Vite chỉ cho một tiến trình preview). Trình duyệt Playwright máy này ở
  `D:\DevCache\ms-playwright` (`PLAYWRIGHT_BROWSERS_PATH`).
- Chỗ hở đã biết, chưa sửa: menu mobile chưa đóng khi bấm ra ngoài; ESLint chưa chặn `import('../data/…')` từ thư mục
  con của `content/`; `getExperienceDuration` tính cả khoảng nghỉ; test 413 của `handleSave` vẫn xanh nếu đóng
  kết nối ngay; `RevealMotion` (`amount: 0.2`, `as`,
  `useReducedMotion` chỉ đọc lúc mount); e2e chưa có reveal, sao chép email, link learn, kích thước điện thoại.
  Gợi ý `/review` PR #40 chưa làm: `parseOptionalEnvUrl` báo "is not set" khi giá trị không phải chuỗi; mock
  `Header.test.tsx` dùng thuộc tính `DEFAULT` (nên `defaultValue`) và viết URL test 3 lần; `VITE_LEARN_URL` nhận cả
  `http:` (xem lại khi bật link ở Phase 2).
- Phase 2/3: `layout.css` chuyển sang `packages/` khi bắt đầu `apps/learn`; `.prettierrc.json` trỏ `tailwindStylesheet`
  cứng vào `apps/web`; `getProfile` gọi API thì xem lại `lang`/`retry()`, `COPY_COUNT` của `TechMarquee`, nguồn JSON-LD.

## Còn treo / cần người dùng cung cấp

- Ghi lại, chưa làm: không có `404.html` (Pages trả `index.html` mã 200); `<project>.pages.dev` có thể bị index.
- Người dùng tự xem comment `VITE_LEARN_URL` trong `apps/web/.env.example` (Claude không đọc được): nên ghi "tuỳ
  chọn, để trống thì ẩn link Practice English".
- Thử nút "Sao chép email" trên Chrome thật; thành tích nổi bật ở FPT (placeholder `[KEY ACHIEVEMENT]`); file CV PDF
  (`public/`, `hero.cvUrl`, sửa khung xương hero); ảnh dự án **1280×720 WebP** (`public/images/projects/<id>.webp`,
  `imageUrl`); link dự án / link xác minh chứng chỉ (`url` / `credentialUrl`, cả hai file ngôn ngữ).
- **Không đưa số điện thoại lên web/repo** (repo public).
- **E2E chập chờn cục bộ khi máy thiếu CPU** (từng đỏ 3/8 và 5/8, chạy lại xanh, không tái hiện được; CI xanh). Người
  dùng chốt: giữ nguyên test, không nới timeout, không retries. Lỗi lặp lại: đọc `apps/web/test-results/` và
  `playwright-report/` trước khi chạy lại, tắt server dev đang chạy rồi mới kết luận. CI e2e đỏ: tải artifact
  `playwright-report` (giữ 7 ngày) trước khi chạy lại job.
