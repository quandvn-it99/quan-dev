# Handoff – trạng thái hiện tại

> File này được nạp tự động vào mọi phiên Claude Code (qua `@docs/HANDOFF.md` trong CLAUDE.md).
> Cập nhật bằng `/wrap-up` cuối mỗi phiên. Giữ ngắn, chỉ ghi trạng thái hiện tại.

**Cập nhật:** 2026-12-12
**Phase:** 2 – Luyện tiếng Anh (learn.nhatquan.dev) – task 6/11 xong
**Nhánh đang làm:** `main` (chưa bắt đầu task 7)
**PR đang mở:** _không_

## Đã xong

- Phase 1 gần xong: production `https://nhatquan.dev` (Cloudflare Pages), Lighthouse mobile trung vị 96 / 100 / 100 / 100.
- Kế hoạch Phase 2 (MVP) ở `docs/phases/phase-2-learn.md`, đã duyệt: react-router-dom; nội dung mẫu do Claude viết.
- Task 1 (PR #46): `apps/learn` có khung chạy được (Vite, React, TS strict, ESLint, Vitest, Playwright cấu hình, Tailwind, i18n VI/EN), job CI `Learn – lint, typecheck, test, build`.
- Task 2 (PR #48): `layout.css` chuyển sang gói workspace `@quandev/ui` (`packages/ui/layout.css`), web và learn cùng import.
- Task 3 (PR #49): `apps/learn` có react-router-dom (`app/router.tsx`, `APP_ROUTES`), `AppShell` (header + `<Outlet />` + `ScrollRestoration`), 5 tab (Home, Flashcards, Grammar, Practice, Progress ở `content/navigation.ts`), trang chủ tối thiểu, trang tạm cho tab chưa làm, trang không tìm thấy; ngôn ngữ chép từ web (`quandev.language`, mặc định `en`) và `<html lang>` + `document.title` đổi theo ngôn ngữ; `lib/cn.ts` chép từ web (thêm clsx, tailwind-merge). 66 test. Chi tiết: DECISIONS 2026-12-12 "Task 3".
- Task 4 (PR #51): `apps/learn/src/content/` có `contentTypes.ts`, `contentApi.ts` (`getVocabulary`, `getGrammarUnits`, `getStructurePatterns`, `getQuestions`, `import()` động), `data/*.json` (50 từ, 15 unit A1–C1, 25 mẫu cấu trúc V-ing/to V/V nguyên mẫu/giới từ, 30 câu hỏi: chọn đáp án, điền từ, sắp xếp câu) và `contentData.test.ts`; 86 test. Kiểu dùng union chuỗi + `as` trong `contentApi.ts` (ngoại lệ có ghi trong `frontend.md`). Chi tiết: DECISIONS 2026-12-12 "Task 4".
- Task 5 (PR #53): `apps/learn/src/lib/srs.ts` (hàm thuần, thời gian là tham số `now`): `createSrsCard`, `rateSrsCard`, `getDueCards` + `srs.test.ts` (23 test; tổng 109). Bước học 1 phút, 10 phút rồi khoảng ôn 1/3/7/14/30 ngày; Quên về bước đầu. **Chưa lưu localStorage** (để task 9). Chi tiết: DECISIONS 2026-12-12 "Task 5".
- Task 6 (PR #55): `/cards` là trang thật (`features/cards/`): phiên 10 từ đầu của `getVocabulary()`, reducer thuần `flashcardSession.ts` (gọi `createSrsCard`/`rateSrsCard`/`getDueCards`), thẻ lật 3D bằng CSS, 4 nút Quên/Khó/Được/Dễ, phím Space/Enter lật và 1–4 chấm (chỉ khi focus trong vùng học), Motion cho thẻ vào/ra (`motion@^15.0.1`). Hết thẻ đến hạn mà còn thẻ `learning`: màn hình "Nghỉ một chút" + nút "Học ngay" (học trước thẻ sắp đến hạn nhất, không có đồng hồ tự chạy). Có màn hình trống, lỗi tải, hoàn thành (+ "Học lại"). ESLint chặn import `content/data/` cho learn. 158 test. **Chưa lưu localStorage** (task 9). Chi tiết: DECISIONS 2026-12-12 "Task 6".

## Đang dở

- Không có.

## Việc tiếp theo

1. Task 7 `feat/p2-grammar-units`: danh sách trình độ, trang `/grammar/:level/:unit` (dùng `getGrammarUnits()`, `getStructurePatterns()`).
2. Task 8 `feat/p2-practice-quiz`: phiên 8 câu, ba dạng, giải thích sau mỗi câu, `useReducer` (dùng `getQuestions()`).
3. Task 9 `feat/p2-progress-settings`: `lib/storage.ts` (SRS + thống kê), chọn trình độ, mục tiêu mỗi ngày, **thêm từ của riêng bạn** (`AddWordForm`, chuyển từ task 6 vì cần lưu trữ).

## Lưu ý cho task sau

- **Task 9** (`lib/storage.ts` cho SRS): loại `cardId` trùng, cân nhắc `version`, kiểm từng field khi đọc (xem DECISIONS "Task 5"). Phiên thẻ hiện lấy 10 từ đầu của danh sách (`SESSION_CARD_LIMIT`); khi có chọn trình độ thì lọc theo trình độ và theo thẻ đến hạn đã lưu. Màn hình chờ chưa tự cập nhật khi thẻ đến hạn (không có timer): cân nhắc nếu thấy bất tiện.
- **Thẻ từ (task 6):** phím tắt chỉ chạy khi focus trong vùng học (`role="group"`, click vào thẻ hoặc Tab tới nút lật) vì gắn `document` làm Space không cuộn được và vi phạm WCAG 2.1.4; gợi ý trên trang chưa nói rõ điều này. `aria-live="polite"` bọc cả hai mặt thẻ nên có thể đọc lặp nghĩa khi lật: thử với NVDA. Chưa đo kích thước chunk chính trước/sau khi thêm Motion (chunk chính 148.6 kB gzip, `motionFeatures` ~21 kB gzip tách riêng).
- **Người dùng cần đọc lại nội dung mẫu** trong `apps/learn/src/content/data/` (do Claude viết). `q-017` và `q-029` có gợi ý trùng đúng đáp án (`experience`, `mitigate`) nên gần như không phải nghĩ; cân nhắc gợi ý khác.
- Nội dung học không theo ngôn ngữ giao diện: từ/ví dụ tiếng Anh, giải thích tiếng Việt nằm trong dữ liệu (field `…Vi`); chữ giao diện vẫn qua i18n. Câu hỏi có `skill` để thống kê ở task 9; sắp xếp câu lưu `correctWords` đúng thứ tự, màn hình tự xáo.
- Phase 1 chưa đóng hẳn, người dùng chọn chuyển sang Phase 2 trước. Còn treo: file CV PDF, thành tích FPT (`[KEY ACHIEVEMENT]`), ảnh dự án 1280×720 WebP, link xác minh chứng chỉ, thử "Sao chép email" trên Chrome thật.
- Prototype học tiếng Anh (file HTML trong phiên Claude) là nguồn tham khảo cho `apps/learn`; logic chính cần chuyển sang hàm thuần có test. Giao diện trang thật làm ở các task sau, giống bản mẫu.
- Mỗi tab chưa có trang là một `PlaceholderPage` trong `app/router.tsx`: task làm trang thật thay đúng route đó (còn `/grammar`, `/practice`, `/progress`; `/cards` đã xong). Task 7 cần thêm route con `/grammar/:level/:unit`.
- Làm trang thật thì thêm `document.title` theo route và chuyển focus vào `<h1>` khi đổi route (WCAG 2.4.2; hiện mọi trang cùng title "Learn English"). Task 6 chưa làm (đụng mọi trang và `documentMeta.ts`); chưa gán task cụ thể, làm kèm task 7–9 hoặc một nhánh riêng.
- `cn()` có hai bản giống hệt (`apps/web/src/lib/cn.ts`, `apps/learn/src/lib/cn.ts`): thêm token vào `layout.css` phải sửa cả hai + `cn.test.ts`.
- Màu của learn (`--color-background/foreground/muted` trong `apps/learn/src/styles/index.css`) vẫn chép từ web; người dùng chốt chuyển sang `packages/ui` ở một task sau, **chưa gán task**. Khi làm có thể đưa luôn `cn()` (cần `tailwind-merge` làm peer dependency) – hỏi người dùng trước.
- Deploy (task 11): learn là SPA, URL sai trả 200 kèm trang không tìm thấy (soft 404, chấp nhận); mở thử deep link `/grammar` trên production.
- `apps/web/.env.local`: `VITE_SITE_URL` (bắt buộc), `VITE_LEARN_URL` (tuỳ chọn). Claude không đọc/ghi `.env*`.
- Cổng e2e: web 4174, learn 4175; web-preview 4173, learn-preview 4176 (`.claude/launch.json`). Chỉ một tiến trình `vite preview` mỗi project.
- E2E chập chờn cục bộ khi máy thiếu CPU (CI xanh). Người dùng chốt: giữ test, không nới timeout, không retries.

## Còn treo / cần người dùng cung cấp

- Thêm check `Learn – lint, typecheck, test, build` vào ruleset `protect-main` (Settings → Rules → Rulesets → `protect-main` → Require status checks to pass → Add checks). Claude không tự sửa ruleset.
- Facebook Sharing Debugger / LinkedIn Post Inspector trên `https://nhatquan.dev` (người dùng, chưa báo kết quả).
- Đặt `VITE_LEARN_URL` trên Cloudflare project web khi learn.nhatquan.dev sẵn sàng.
- Không đưa số điện thoại lên web/repo (repo public).
