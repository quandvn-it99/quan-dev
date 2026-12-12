# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-12
**Phase:** 2 – Luyện tiếng Anh (learn.nhatquan.dev) – đang lập kế hoạch, chờ duyệt
**Nhánh đang làm:** `docs/p2-kickoff` (chỉ có tài liệu, chưa commit)
**PR đang mở:** _không_

## Đã xong

- Phase 1 gần xong: production `https://nhatquan.dev` (Cloudflare Pages), Lighthouse mobile trung vị 96 / 100 / 100 / 100.
- Kế hoạch Phase 2 (MVP) viết ở `docs/phases/phase-2-learn.md`. Đã duyệt: react-router-dom; nội dung mẫu do Claude viết.

## Đang dở

- Kế hoạch Phase 2 đang chờ bạn duyệt. Chưa có code `apps/learn`.
- Các thay đổi tài liệu (ROADMAP, CLAUDE.md, HANDOFF, `phases/phase-2-learn.md`) nằm trên nhánh `docs/p2-kickoff`, chưa commit.

## Việc tiếp theo

1. Bạn duyệt `docs/phases/phase-2-learn.md`.
2. `/git-commit` trên nhánh `docs/p2-kickoff` để đưa tài liệu lên PR.
3. Task 1 của Phase 2: `chore/p2-init-learn-app`.

## Lưu ý cho task sau

- Phase 1 chưa đóng hẳn, người dùng chọn chuyển sang Phase 2 trước. Còn treo: file CV PDF, thành tích FPT (`[KEY ACHIEVEMENT]`), ảnh dự án 1280×720 WebP, link xác minh chứng chỉ, thử "Sao chép email" trên Chrome thật.
- Prototype học tiếng Anh (file HTML trong phiên Claude) là nguồn tham khảo cho `apps/learn`; logic chính cần chuyển sang hàm thuần có test.
- `apps/web/.env.local`: `VITE_SITE_URL` (bắt buộc), `VITE_LEARN_URL` (tuỳ chọn). Claude không đọc/ghi `.env*`.
- Layout dùng chung: khi chuyển `layout.css` sang `packages/ui`, thêm token mới vào `extendTailwindMerge` (`lib/cn.ts`).
- E2E chập chờn cục bộ khi máy thiếu CPU (CI xanh). Người dùng chốt: giữ test, không nới timeout, không retries.

## Còn treo / cần người dùng cung cấp

- Facebook Sharing Debugger / LinkedIn Post Inspector trên `https://nhatquan.dev` (người dùng, chưa báo kết quả).
- Đặt `VITE_LEARN_URL` trên Cloudflare project web khi learn.nhatquan.dev sẵn sàng.
- Không đưa số điện thoại lên web/repo (repo public).
