# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-12
**Phase:** 2 – Luyện tiếng Anh (learn.nhatquan.dev) – task 3/11 xong
**Nhánh đang làm:** `main` (chưa bắt đầu task 4)
**PR đang mở:** _không_

## Đã xong

- Phase 1 gần xong: production `https://nhatquan.dev` (Cloudflare Pages), Lighthouse mobile trung vị 96 / 100 / 100 / 100.
- Kế hoạch Phase 2 (MVP) ở `docs/phases/phase-2-learn.md`, đã duyệt: react-router-dom; nội dung mẫu do Claude viết.
- Task 1 (PR #46): `apps/learn` có khung chạy được (Vite, React, TS strict, ESLint, Vitest, Playwright cấu hình, Tailwind, i18n VI/EN), job CI `Learn – lint, typecheck, test, build`.
- Task 2 (PR #48): `layout.css` chuyển sang gói workspace `@quandev/ui` (`packages/ui/layout.css`), web và learn cùng import.
- Task 3 (PR #49): `apps/learn` có react-router-dom (`app/router.tsx`, `APP_ROUTES`), `AppShell` (header + `<Outlet />` + `ScrollRestoration`), 5 tab (Home, Flashcards, Grammar, Practice, Progress ở `content/navigation.ts`), trang chủ tối thiểu, trang tạm cho tab chưa làm, trang không tìm thấy; ngôn ngữ chép từ web (`quandev.language`, mặc định `en`) và `<html lang>` + `document.title` đổi theo ngôn ngữ; `lib/cn.ts` chép từ web (thêm clsx, tailwind-merge). 66 test. Chi tiết: DECISIONS 2026-12-12 "Task 3".

## Đang dở

- Không có.

## Việc tiếp theo

1. Task 4 `feat/p2-content-mock`: `content/data/*.json` (~50 từ vựng, ngữ pháp A1–C1 theo unit, ~30 câu hỏi) + `contentApi.ts` đọc qua `import()` động như `profileApi` của web; nội dung do Claude viết, cần người dùng đọc lại.
2. Task 5 `feat/p2-srs-core`: `lib/srs.ts` (hàm thuần) + unit test.
3. Task 6 `feat/p2-flashcards`: thay `PlaceholderPage` của `/cards` bằng thẻ lật, đánh giá, hàng đợi thẻ đến hạn.

## Lưu ý cho task sau

- Phase 1 chưa đóng hẳn, người dùng chọn chuyển sang Phase 2 trước. Còn treo: file CV PDF, thành tích FPT (`[KEY ACHIEVEMENT]`), ảnh dự án 1280×720 WebP, link xác minh chứng chỉ, thử "Sao chép email" trên Chrome thật.
- Prototype học tiếng Anh (file HTML trong phiên Claude) là nguồn tham khảo cho `apps/learn`; logic chính cần chuyển sang hàm thuần có test. Giao diện trang thật làm ở các task sau, giống bản mẫu.
- Mỗi tab chưa có trang là một `PlaceholderPage` trong `app/router.tsx`: task làm trang thật thay đúng route đó (`/cards`, `/grammar`, `/practice`, `/progress`). Task 7 cần thêm route con `/grammar/:level/:unit`.
- Làm trang thật thì thêm `document.title` theo route và chuyển focus vào `<h1>` khi đổi route (WCAG 2.4.2; hiện mọi trang cùng title "Learn English"). Chưa gán task cụ thể, làm kèm task 6–9.
- `cn()` có hai bản giống hệt (`apps/web/src/lib/cn.ts`, `apps/learn/src/lib/cn.ts`): thêm token vào `layout.css` phải sửa cả hai + `cn.test.ts`.
- Màu của learn (`--color-background/foreground/muted` trong `apps/learn/src/styles/index.css`) vẫn chép từ web; người dùng chốt chuyển sang `packages/ui` ở một task sau, **chưa gán task**. Khi làm có thể đưa luôn `cn()` (cần `tailwind-merge` làm peer dependency) – hỏi người dùng trước.
- Deploy (task 11): learn là SPA, URL sai trả 200 kèm trang không tìm thấy (soft 404, chấp nhận); mở thử deep link `/grammar` trên production.
- `apps/web/.env.local`: `VITE_SITE_URL` (bắt buộc), `VITE_LEARN_URL` (tuỳ chọn). Claude không đọc/ghi `.env*`.
- Cổng e2e: web 4174, learn 4175; web-preview 4173. Chỉ một tiến trình `vite preview` mỗi project.
- E2E chập chờn cục bộ khi máy thiếu CPU (CI xanh). Người dùng chốt: giữ test, không nới timeout, không retries.

## Còn treo / cần người dùng cung cấp

- Thêm check `Learn – lint, typecheck, test, build` vào ruleset `protect-main` (Settings → Rules → Rulesets → `protect-main` → Require status checks to pass → Add checks). Claude không tự sửa ruleset.
- Facebook Sharing Debugger / LinkedIn Post Inspector trên `https://nhatquan.dev` (người dùng, chưa báo kết quả).
- Đặt `VITE_LEARN_URL` trên Cloudflare project web khi learn.nhatquan.dev sẵn sàng.
- Không đưa số điện thoại lên web/repo (repo public).
