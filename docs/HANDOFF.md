# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-12
**Phase:** 2 – Luyện tiếng Anh (learn.nhatquan.dev) – task 6/11 xong + giao diện theo bản mẫu (PR #57, #59)
**Nhánh đang làm:** `main` (chưa bắt đầu task 7)
**PR đang mở:** _không_

## Đã xong

- Phase 1 gần xong: production `https://nhatquan.dev` (Cloudflare Pages), Lighthouse mobile trung vị 96 / 100 / 100 / 100.
- Phase 2, kế hoạch `docs/phases/phase-2-learn.md`. Task 1–6 (PR #46, #48, #49, #51, #53, #55): khung `apps/learn` + CI job `Learn`, `@quandev/ui` (`layout.css`), router + 5 tab + `cn()`, nội dung mẫu (`content/`, 50 từ, 15 unit, 25 mẫu cấu trúc, 30 câu hỏi), `lib/srs.ts`, trang `/cards` (reducer thuần, lật 3D CSS, phím tắt trong vùng học, Motion cho thẻ vào/ra). Chi tiết từng task: DECISIONS 2026-12-12.
- **PR #59 (phiên này): màn rộng gần bản mẫu hơn.** Từ 768px (`md:`): blur 60px cho 3 khối nền nổi, `backdrop-blur` cho header, `CARD_CLASS` và mặt trước thẻ từ; quầng `bg-page-glow` 25% (biến `--page-glow-alpha`). Điện thoại giữ bản nhẹ: không blur, 18%. Chữ `muted` thấp nhất 4.52:1 trên nền trang, 6.46:1 trên thẻ (script tính từng điểm ảnh, 5 cỡ màn hình). Chi tiết: DECISIONS "Blur và quầng sáng 25% từ 768px".
- **PR #57: giao diện learn theo bản mẫu**, chỉ các trang đã có:
  - Token riêng của learn trong `apps/learn/src/styles/index.css` (`@theme static`): nền tối `#0b0d1f`, mặt kính `surface`, màu nhấn hồng/tím/cyan + stop `*-strong` cho chữ trắng, `rounded-card/panel/header`, `shadow-glow`, `p-card`/`p-panel`, keyframes, `text-gradient`, `bg-page-glow`.
  - Class dùng chung: `CARD_CLASS`/`CARD_HOVER_CLASS`, `PRIMARY_BUTTON_CLASS`/`GHOST_BUTTON_CLASS`, `PAGE_TITLE_CLASS`/`PAGE_DESCRIPTION_CLASS`.
  - Thương hiệu "✦ EnglishUp" (không dịch), header kính + viên gradient trượt dưới tab (không bóng: bị khung cuộn cắt).
  - Trang chủ: tiêu đề gradient, dòng chữ gõ dần có nút tạm dừng, mẹo hôm nay, 4 thẻ tới 4 tab.
  - Thẻ từ: mặt kính / mặt sau gradient, nút đánh giá chữ tối, thanh tiến độ, **confetti canvas tự viết** khi xong phiên.
  - **Âm thanh** `lib/soundEffects.ts` + `hooks/useSoundEffects.ts`: chỉ lib + test, **chưa nối vào trang nào**.
  - 194 test; chunk chính 152.4 kB gzip (trước 148.6). Chi tiết + số đo tương phản: DECISIONS "Giao diện learn theo bản mẫu".

## Đang dở

- Không có.

## Việc tiếp theo

1. Task 7 `feat/p2-grammar-units`: danh sách trình độ, trang `/grammar/:level/:unit` (`getGrammarUnits()`, `getStructurePatterns()`), dùng class/token của PR #57.
2. Task 8 `feat/p2-practice-quiz`: phiên 8 câu, ba dạng, giải thích sau mỗi câu, `useReducer`; phát âm thanh đúng/sai qua `useSoundEffects`.
3. Task 9 `feat/p2-progress-settings`: `lib/storage.ts` (SRS + thống kê), chọn trình độ, mục tiêu mỗi ngày, nút bật/tắt âm thanh (hỏi mặc định bật hay tắt), thêm từ của riêng bạn (`AddWordForm`).

## Lưu ý cho task sau

- **Bản mẫu** `docs/design/prototype/index.html` chỉ có trên máy này: `.git/info/exclude` bỏ qua `docs/design/` (không bao giờ commit), `.prettierignore` cũng bỏ qua. Máy khác không có file này.
- **Chức năng bản mẫu chưa làm** (ngoài MVP, người dùng quyết định sau): xếp trình độ, Nghe & Đọc, thi thử, mục cấu trúc có lọc, XP/chuỗi ngày/huy hiệu, vòng tiến độ + đếm ngược ngày thi, biểu đồ, sáng/tối, sao lưu bằng mã, nút "🔊 Nghe" trên thẻ, footer. Danh sách đủ: DECISIONS "Giao diện learn theo bản mẫu".
- **Blur chỉ từ `md:`** (PR #59): trang/thẻ mới dùng `CARD_CLASS` là có sẵn; không thêm blur ở mặc định. Đổi độ sáng quầng hoặc dời khối nổi thì đo lại tương phản `muted` (biên trên nền trang chỉ 0.02). Chưa kiểm Safari/Firefox và hiệu năng tablet; đo Lighthouse learn ở task 11 (nếu tablet giật thì nâng ngưỡng blur lên `lg`).
- Trang mới: chữ trắng trên gradient dùng `accent-pink-strong`/`accent-violet-strong`; animation chỉ với `motion-safe:`; icon đang là emoji (learn chưa cài lucide-react).
- **Task 9** (`lib/storage.ts` cho SRS): loại `cardId` trùng, cân nhắc `version`, kiểm từng field khi đọc (DECISIONS "Task 5"). Phiên thẻ lấy 10 từ đầu (`SESSION_CARD_LIMIT`); khi có trình độ thì lọc theo trình độ và thẻ đến hạn đã lưu. Màn hình chờ chưa tự cập nhật (không timer).
- **Thẻ từ:** phím tắt chỉ chạy khi focus trong vùng học (WCAG 2.1.4), gợi ý trên trang chưa nói rõ; `aria-live` bọc cả hai mặt thẻ có thể đọc lặp: thử với NVDA.
- `document.title` theo route + focus `<h1>` khi đổi route (WCAG 2.4.2) chưa làm, chưa gán task: làm kèm task 7–9 hoặc nhánh riêng.
- **Người dùng cần đọc lại nội dung mẫu** trong `apps/learn/src/content/data/`; `q-017`, `q-029` có gợi ý trùng đáp án.
- Nội dung học không theo ngôn ngữ giao diện (field `…Vi` trong dữ liệu); chữ giao diện vẫn qua i18n.
- Tab chưa có trang là `PlaceholderPage` trong `app/router.tsx` (còn `/grammar`, `/practice`, `/progress`); task 7 thêm route con `/grammar/:level/:unit`.
- `cn()` có hai bản giống hệt (web, learn): thêm token vào `layout.css` phải sửa cả hai + `cn.test.ts`.
- Việc "chuyển màu learn sang `packages/ui`" (chưa gán task) cần hỏi lại người dùng: từ PR #57 bảng màu learn khác hẳn web.
- Deploy (task 11): learn là SPA, URL sai trả 200 kèm trang không tìm thấy (soft 404); mở thử deep link `/grammar` trên production.
- Phase 1 còn treo: file CV PDF, thành tích FPT (`[KEY ACHIEVEMENT]`), ảnh dự án 1280×720 WebP, link xác minh chứng chỉ, thử "Sao chép email" trên Chrome thật.
- `apps/web/.env.local`: `VITE_SITE_URL` (bắt buộc), `VITE_LEARN_URL` (tuỳ chọn). Claude không đọc/ghi `.env*`.
- Cổng: e2e web 4174, learn 4175; web-preview 4173, learn-preview 4176. Chỉ một `vite preview` mỗi project. E2E chập chờn cục bộ khi máy thiếu CPU (CI xanh): giữ test, không nới timeout, không retries.

## Còn treo / cần người dùng cung cấp

- Thêm check `Learn – lint, typecheck, test, build` vào ruleset `protect-main` (Settings → Rules → Rulesets → `protect-main` → Require status checks to pass → Add checks). Claude không tự sửa ruleset.
- Facebook Sharing Debugger / LinkedIn Post Inspector trên `https://nhatquan.dev` (người dùng, chưa báo kết quả).
- Đặt `VITE_LEARN_URL` trên Cloudflare project web khi learn.nhatquan.dev sẵn sàng.
- Không đưa số điện thoại lên web/repo (repo public).
