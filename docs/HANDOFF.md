# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-12
**Phase:** 2 – Luyện tiếng Anh (learn.nhatquan.dev) – task 7/11 xong + giao diện theo bản mẫu (PR #57, #59)
**Nhánh đang làm:** `main` (chưa bắt đầu task 8)
**PR đang mở:** _không_

## Đã xong

- Phase 1 gần xong: production `https://nhatquan.dev` (Cloudflare Pages), Lighthouse mobile trung vị 96 / 100 / 100 / 100.
- Phase 2, kế hoạch `docs/phases/phase-2-learn.md`. Task 1–6 (PR #46, #48, #49, #51, #53, #55): khung `apps/learn` + CI job `Learn`, `@quandev/ui` (`layout.css`), router + 5 tab + `cn()`, nội dung mẫu (`content/`, 50 từ, 15 unit, 25 mẫu cấu trúc, 30 câu hỏi), `lib/srs.ts`, trang `/cards`. Chi tiết từng task: DECISIONS 2026-12-12.
- PR #57 + #59: giao diện learn theo bản mẫu (token riêng trong `apps/learn/src/styles/index.css`, class `CARD_CLASS`, `PRIMARY_BUTTON_CLASS`/`GHOST_BUTTON_CLASS`, `PAGE_TITLE_CLASS`, thương hiệu "✦ EnglishUp", confetti canvas, `lib/soundEffects.ts` + `useSoundEffects` **chưa nối vào trang nào**); blur + quầng 25% chỉ từ 768px. Chi tiết: DECISIONS "Giao diện learn theo bản mẫu", "Blur và quầng sáng 25% từ 768px".
- **PR #61 (phiên này): task 7, trang ngữ pháp** `features/grammar/`:
  - `/grammar`: tab A1–C1 theo mẫu WAI-ARIA (roving tabindex, ←/→/Home/End), trình độ lưu ở `?level=` (không phân biệt hoa thường, giá trị lạ về A1), danh sách unit theo `order`.
  - `/grammar/:level/:unit`: quy tắc + ví dụ có `lang`; thông báo i18n khi unit rỗng, không tìm thấy (id hoặc level sai), lỗi tải.
  - Mục "Cấu trúc đi kèm" (người dùng yêu cầu trong task 7): tìm kiếm bỏ dấu tiếng Việt + lọc 4 loại (`aria-pressed`), lọc trên dữ liệu đã tải; `FORM_LABEL_KEY` `satisfies Record<…>`.
  - 238 test (trước 194); chunk chính 155.85 kB gzip. Chi tiết: DECISIONS "Task 7".

## Đang dở

- Không có.

## Việc tiếp theo

1. Task 8 `feat/p2-practice-quiz`: phiên 8 câu, ba dạng (chọn đáp án, điền từ, sắp xếp câu), giải thích sau mỗi câu, `useReducer`; phát âm thanh đúng/sai qua `useSoundEffects`. Kèm sửa 2 comment cũ: `content/contentTypes.ts` (URL unit "later"), `content/navigation.ts` ("cards, grammar… show a placeholder").
2. Task 9 `feat/p2-progress-settings`: `lib/storage.ts` (SRS + thống kê), chọn trình độ (mở `/grammar` ở trình độ đó khi URL không có `?level=`), mục tiêu mỗi ngày, nút bật/tắt âm thanh (hỏi mặc định bật hay tắt), `AddWordForm`.
3. Task 10 `test/p2-e2e-axe`, task 11 `chore/p2-deploy`.

## Lưu ý cho task sau

- **Bản mẫu** `docs/design/prototype/index.html` chỉ có trên máy này: `.git/info/exclude` bỏ qua `docs/design/` (không bao giờ commit), `.prettierignore` cũng bỏ qua. Máy khác không có file này.
- **Chức năng bản mẫu chưa làm** (ngoài MVP, người dùng quyết định sau): xếp trình độ, Nghe & Đọc, thi thử, XP/chuỗi ngày/huy hiệu, vòng tiến độ + đếm ngược ngày thi, biểu đồ, sáng/tối, sao lưu bằng mã, nút "🔊 Nghe" trên thẻ, footer. Danh sách đủ: DECISIONS "Giao diện learn theo bản mẫu".
- **Blur chỉ từ `md:`** (PR #59): trang/thẻ mới dùng `CARD_CLASS` là có sẵn; không thêm blur ở mặc định. Đổi độ sáng quầng hoặc dời khối nổi thì đo lại tương phản `muted` (biên trên nền trang chỉ 0.02). Chưa kiểm Safari/Firefox và hiệu năng tablet; đo Lighthouse learn ở task 11 (nếu tablet giật thì nâng ngưỡng blur lên `lg`).
- Trang mới: chữ trắng trên gradient dùng `accent-pink-strong`/`accent-violet-strong`; animation chỉ với `motion-safe:`; icon đang là emoji (learn chưa cài lucide-react). Tab chọn nội dung: theo `features/grammar/LevelTabs.tsx` (quy tắc trong `.claude/rules/frontend.md`).
- **Task 9** (`lib/storage.ts` cho SRS): loại `cardId` trùng, cân nhắc `version`, kiểm từng field khi đọc (DECISIONS "Task 5"). Phiên thẻ lấy 10 từ đầu (`SESSION_CARD_LIMIT`); khi có trình độ thì lọc theo trình độ và thẻ đến hạn đã lưu. Màn hình chờ chưa tự cập nhật (không timer).
- **Thẻ từ:** phím tắt chỉ chạy khi focus trong vùng học (WCAG 2.1.4), gợi ý trên trang chưa nói rõ; `aria-live` bọc cả hai mặt thẻ có thể đọc lặp: thử với NVDA.
- `document.title` theo route + focus `<h1>` khi đổi route (WCAG 2.4.2) chưa làm, chưa gán task: làm kèm task 8–9 hoặc nhánh riêng.
- **Người dùng cần đọc lại nội dung mẫu** trong `apps/learn/src/content/data/`; `q-017`, `q-029` có gợi ý trùng đáp án.
- Nội dung học không theo ngôn ngữ giao diện (field `…Vi` trong dữ liệu); chữ giao diện vẫn qua i18n.
- Tab chưa có trang là `PlaceholderPage` trong `app/router.tsx` (còn `/practice`, `/progress`); làm xong trang thì thêm vào `BUILT_PATHS`.
- `cn()` có hai bản giống hệt (web, learn): thêm token vào `layout.css` phải sửa cả hai + `cn.test.ts`.
- Việc "chuyển màu learn sang `packages/ui`" (chưa gán task) cần hỏi lại người dùng: từ PR #57 bảng màu learn khác hẳn web.
- Deploy (task 11): learn là SPA, URL sai trả 200 kèm trang không tìm thấy (soft 404); mở thử deep link `/grammar/a1/a1-unit-1` trên production.
- Phase 1 còn treo: file CV PDF, thành tích FPT (`[KEY ACHIEVEMENT]`), ảnh dự án 1280×720 WebP, link xác minh chứng chỉ, thử "Sao chép email" trên Chrome thật.
- `apps/web/.env.local`: `VITE_SITE_URL` (bắt buộc), `VITE_LEARN_URL` (tuỳ chọn). Claude không đọc/ghi `.env*`.
- Cổng: e2e web 4174, learn 4175; web-preview 4173, learn-preview 4176. Chỉ một `vite preview` mỗi project; nếu 4176 bị tiến trình khác giữ thì mở thẳng `http://localhost:4176/...?v=<số mới>` (nó đọc `dist/` từ đĩa). E2E chập chờn cục bộ khi máy thiếu CPU (CI xanh): giữ test, không nới timeout, không retries.

## Còn treo / cần người dùng cung cấp

- Thêm check `Learn – lint, typecheck, test, build` vào ruleset `protect-main` (Settings → Rules → Rulesets → `protect-main` → Require status checks to pass → Add checks). Claude không tự sửa ruleset.
- Facebook Sharing Debugger / LinkedIn Post Inspector trên `https://nhatquan.dev` (người dùng, chưa báo kết quả).
- Đặt `VITE_LEARN_URL` trên Cloudflare project web khi learn.nhatquan.dev sẵn sàng.
- Không đưa số điện thoại lên web/repo (repo public).
