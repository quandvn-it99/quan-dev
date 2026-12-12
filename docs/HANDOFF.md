# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-12
**Phase:** 2 – Luyện tiếng Anh (learn.nhatquan.dev) – task 2/11 xong
**Nhánh đang làm:** `main` (chưa bắt đầu task 3)
**PR đang mở:** _không_

## Đã xong

- Phase 1 gần xong: production `https://nhatquan.dev` (Cloudflare Pages), Lighthouse mobile trung vị 96 / 100 / 100 / 100.
- Kế hoạch Phase 2 (MVP) ở `docs/phases/phase-2-learn.md`, đã duyệt: react-router-dom; nội dung mẫu do Claude viết.
- Task 1 (PR #46): `apps/learn` đã có khung chạy được (Vite, React, TS strict, ESLint, Vitest, Playwright cấu hình, Tailwind, i18n VI/EN, 2 test), job CI `Learn – lint, typecheck, test, build`. Chưa có giao diện thật, chưa có router.
- Task 2 (PR #48): `layout.css` chuyển sang gói workspace `@quandev/ui` (`packages/ui/layout.css`); web và learn khai báo `workspace:*` và `@import '@quandev/ui/layout.css'`. CSS build của web giống hệt bản trước (cùng hash). Chi tiết: DECISIONS 2026-12-12 "Task 2".

## Đang dở

- Không có.

## Việc tiếp theo

1. Task 3 `feat/p2-app-shell`: react-router-dom, đổi `lang` và `title` theo ngôn ngữ, header có tab, trang chủ tối thiểu.
2. Task 4 `feat/p2-content-mock`: dữ liệu mẫu từ vựng, ngữ pháp, câu hỏi.
3. Task 5 `feat/p2-srs-core`: `lib/srs.ts` (hàm thuần) + unit test.

## Lưu ý cho task sau

- Phase 1 chưa đóng hẳn, người dùng chọn chuyển sang Phase 2 trước. Còn treo: file CV PDF, thành tích FPT (`[KEY ACHIEVEMENT]`), ảnh dự án 1280×720 WebP, link xác minh chứng chỉ, thử "Sao chép email" trên Chrome thật.
- Prototype học tiếng Anh (file HTML trong phiên Claude) là nguồn tham khảo cho `apps/learn`; logic chính cần chuyển sang hàm thuần có test.
- `apps/web/.env.local`: `VITE_SITE_URL` (bắt buộc), `VITE_LEARN_URL` (tuỳ chọn). Claude không đọc/ghi `.env*`.
- Màu của learn (`--color-background/foreground/muted` trong `apps/learn/src/styles/index.css`) vẫn chép từ web; người dùng chốt chuyển sang `packages/ui` ở một task sau, **chưa gán task** – hỏi khi bắt đầu task 3.
- `extendTailwindMerge` chỉ có ở `apps/web/src/lib/cn.ts`. Task 3 thêm `cn()` cho learn thì cần cùng cấu hình token của `layout.css` (thiếu thì `cn('text-body-sm text-muted')` mất cỡ chữ); chép sang hay đưa vào `packages/ui` (cần `tailwind-merge` làm peer dependency) – hỏi người dùng trước.
- Cổng e2e: web 4174, learn 4175; web-preview 4173. Chỉ một tiến trình `vite preview` mỗi project.
- E2E chập chờn cục bộ khi máy thiếu CPU (CI xanh). Người dùng chốt: giữ test, không nới timeout, không retries.

## Còn treo / cần người dùng cung cấp

- Thêm check `Learn – lint, typecheck, test, build` vào ruleset `protect-main` (Settings → Rules → Rulesets → `protect-main` → Require status checks to pass → Add checks). Claude không tự sửa ruleset.
- Facebook Sharing Debugger / LinkedIn Post Inspector trên `https://nhatquan.dev` (người dùng, chưa báo kết quả).
- Đặt `VITE_LEARN_URL` trên Cloudflare project web khi learn.nhatquan.dev sẵn sàng.
- Không đưa số điện thoại lên web/repo (repo public).
