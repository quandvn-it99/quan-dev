# Phase 2 – Luyện tiếng Anh (learn.nhatquan.dev)

## Mục tiêu

Chuyển prototype học tiếng Anh (file HTML của người dùng, `docs/design/prototype/index.html`, chỉ nằm trên máy, không commit) sang `apps/learn`: React + TypeScript strict, Tailwind, i18n VI/EN, chạy hoàn toàn bằng dữ liệu mock và `localStorage`. Chưa có backend; Phase 3 sẽ thay lớp dữ liệu bằng API.

Phạm vi MVP đã chốt với người dùng: **thẻ từ có lặp lại ngắt quãng, ngữ pháp theo unit, trắc nghiệm nhiều dạng, theo dõi tiến độ, chọn trình độ thủ công**. Để sau (Phase 2b, nếu muốn): xếp trình độ CEFR bằng bài kiểm tra, nghe và đọc, thi thử có đồng hồ, huy hiệu.

## Definition of Done

- Chạy tốt từ 375px đến 1440px, đủ VI và EN, không còn chữ cứng trong component.
- Logic thuật toán (lặp lại ngắt quãng, chấm điểm, lưu trữ) là hàm thuần có unit test; Vitest và Testing Library xanh.
- Playwright + axe xanh cho luồng chính (học thẻ, làm trắc nghiệm, xem tiến độ).
- CI có job `Learn – lint, typecheck, test, build` và job e2e; cả hai nằm trong ruleset `protect-main`.
- Deploy Cloudflare Pages project riêng cho `learn.nhatquan.dev`; project web đặt `VITE_LEARN_URL=https://learn.nhatquan.dev` rồi build lại (theo DECISIONS "VITE_LEARN_URL tuỳ chọn").

## Thư viện

| Thư viện | Trạng thái | Lý do |
|---|---|---|
| react-router-dom | **Đã duyệt** (2026-12-12) | Mỗi trang có URL riêng (ví dụ `/grammar/a2`), nút Back hoạt động, dễ chia sẻ liên kết. |
| react-i18next, lucide-react, Tailwind v4 | Dùng lại từ Phase 1 | Đã có quy ước trong `apps/web`. |
| motion | **Đã duyệt** task 6, dùng ở `apps/learn` | `motion@^15` (cùng bản với web) cho chuyển động vào/ra của thẻ flashcard, kiểm tra `useReducedMotion`; lật 3D vẫn bằng CSS. |
| clsx, tailwind-merge | Dùng lại từ Phase 1 (duyệt 2026-12-12, task 3) | `cn()` trong `lib/cn.ts` chép từ `apps/web`, cùng cấu hình `extendTailwindMerge` cho token của `layout.css`. |
| Vitest, Testing Library, Playwright, @axe-core/playwright | Dùng lại từ Phase 1 | Bộ công cụ test đã dùng ở `apps/web`, không phải thư viện mới. |
| zod, TanStack Query | Chưa dùng | Dữ liệu mock nằm trong repo, kiểu TypeScript là đủ; xem lại ở Phase 3 (DECISIONS 2026-12-05). |

## Cấu trúc thư mục sẽ tạo

```
apps/learn/
  index.html
  src/
    app/              App.tsx, router.tsx, providers
    components/       layout/ (Header, AppShell), ui/ (Button, Card, ProgressBar…)
    features/
      cards/          Flashcard, RatingBar, StudySession, CardsPage (task 6); AddWordForm (task 9)
      grammar/        GrammarPage, LevelTabs, UnitList, GrammarUnitPage, StructureSection (task 7)
      practice/       QuizSession, các dạng câu hỏi (mc, fill, order)
      progress/       StatsPanel, bảng điểm
      settings/       chọn trình độ, mục tiêu, sao lưu
    content/          contentTypes.ts, contentApi.ts (như profileApi của Phase 1), data/*.json
    lib/              srs.ts (hàm thuần), storage.ts (localStorage có try/catch), shuffle.ts
    i18n/             index.ts, locales/vi.json, locales/en.json
    styles/           index.css
  e2e/                Playwright (cấu hình và tsconfig như apps/web)
```

Quy ước giữ như Phase 1: props khai báo bằng `type`, không `any`, không hard-code chuỗi hiển thị, nội dung học đi qua `content/` còn chữ giao diện đi qua i18n.

Chia sẻ bố cục: `layout.css` đã chuyển từ `apps/web/src/styles/` sang `packages/ui/` (task 2, PR #48), vì từ đây có hai app dùng chung (DECISIONS 2026-12-06, "Bố cục gọn hơn").

## Task (mỗi task = 1 nhánh = 1 PR, theo thứ tự)

1. `chore/p2-init-learn-app` – tạo `apps/learn` (Vite, React, TS strict, ESLint, Prettier, Vitest, Playwright), thêm vào pnpm workspace. (PR #46, xong; kèm job CI `Learn – lint, typecheck, test, build`, chưa có trong ruleset)
2. `chore/p2-share-layout-tokens` – chuyển `layout.css` sang `packages/ui`, `apps/web` và `apps/learn` cùng import; cập nhật `extendTailwindMerge`. (PR #48, xong; gói `@quandev/ui`, chỉ layout – màu của learn và `extendTailwindMerge` cho learn để task sau, DECISIONS 2026-12-12 "Task 2")
3. `feat/p2-app-shell` – react-router-dom, i18n VI/EN, header có tab, trang chủ tối thiểu. (PR #49, xong; 5 tab Home/Flashcards/Grammar/Practice/Progress, trang chưa làm hiện trang tạm, thêm `cn()` + clsx + tailwind-merge; DECISIONS 2026-12-12 "Task 3")
4. `feat/p2-content-mock` – `content/data/*.json` cho từ vựng (khoảng 50), ngữ pháp theo unit (A1–C1), câu hỏi (khoảng 30); `contentApi.ts` đọc qua `import()` động như `profileApi`. (PR #51, xong; thêm mẫu cấu trúc V-ing/to V/giới từ `structures.json` và test dữ liệu; DECISIONS 2026-12-12 "Task 4")
5. `feat/p2-srs-core` – `lib/srs.ts`: tính ngày ôn kế tiếp từ đánh giá Quên/Khó/Được/Dễ; unit test đầy đủ. (PR #53, xong; chỉ hàm thuần, chưa lưu trữ – `lib/storage.ts` ở task 9; DECISIONS 2026-12-12 "Task 5")
6. `feat/p2-flashcards` – thẻ lật, đánh giá, hàng đợi thẻ đến hạn. (PR #55, xong; phiên 10 từ, màn hình chờ/trống/hoàn thành, phím tắt trong vùng học, Motion cho thẻ vào/ra; "thêm từ của riêng bạn" chuyển sang task 9; DECISIONS 2026-12-12 "Task 6")
   - Thêm ngoài kế hoạch (người dùng yêu cầu): `feat/p2-prototype-ui` – giao diện theo bản mẫu cho các trang đã có: token, header, trang chủ, thẻ từ, confetti, `lib/soundEffects.ts` + `useSoundEffects`. (PR #57, xong; chức năng bản mẫu ngoài MVP liệt kê ở DECISIONS 2026-12-12 "Giao diện learn theo bản mẫu")
   - Thêm ngoài kế hoạch (người dùng yêu cầu): `feat/p2-desktop-visual` – từ 768px blur cho khối nền, header, thẻ, quầng nền 25%; điện thoại giữ bản nhẹ. (PR #59, xong; số đo tương phản và lý do: DECISIONS 2026-12-12 "Blur và quầng sáng 25% từ 768px")
7. `feat/p2-grammar-units` – danh sách trình độ, trang unit `/grammar/:level/:unit`. (PR #61, xong; tab trình độ theo mẫu WAI-ARIA, trình độ lưu ở `?level=`, thêm mục "Cấu trúc đi kèm" có tìm kiếm + lọc theo loại theo yêu cầu người dùng; DECISIONS 2026-12-12 "Task 7")
8. `feat/p2-practice-quiz` – phiên 8 câu, ba dạng (chọn đáp án, điền từ, sắp xếp câu), giải thích sau mỗi câu; dùng `useReducer`; phát âm thanh đúng/sai qua `useSoundEffects`.
9. `feat/p2-progress-settings` – `lib/storage.ts`, thống kê đúng/sai theo kỹ năng, lịch sử điểm, chọn trình độ, mục tiêu mỗi ngày, nút bật/tắt âm thanh, thêm từ của riêng bạn (`AddWordForm`; chuyển từ task 6 vì từ người dùng thêm cần lưu trữ, nếu không sẽ mất khi tải lại trang).
10. `test/p2-e2e-axe` – e2e cho luồng học thẻ, làm trắc nghiệm và trang tiến độ; axe chặn `serious`/`critical`.
11. `chore/p2-deploy` – Cloudflare Pages project cho learn; người dùng đặt biến và gắn tên miền; bổ sung check mới vào ruleset.

## Rủi ro

- **Dữ liệu chỉ nằm trên trình duyệt:** đổi máy là mất tiến độ. Có chức năng sao lưu bằng mã (đã có trong prototype) để giảm rủi ro; đồng bộ thật là việc của Phase 3.
- **Nội dung mẫu:** Claude viết khoảng 50 từ và 30 câu; cần người dùng đọc lại trước khi coi là hoàn chỉnh.
- **Animation:** prototype dùng nhiều hiệu ứng. Giữ nguyên quy ước Phase 1: CSS cho animation lặp, Motion cho animation theo tương tác, tôn trọng reduced-motion. Confetti là canvas tự viết, không render khi giảm chuyển động (PR #57).
- **Phát âm:** chỉ dùng `speechSynthesis` của trình duyệt. Nhận dạng giọng nói để sau.

## Điểm cần học trong phase này

- `useReducer` và trạng thái của một phiên làm bài (giống state machine trong C#).
- Custom hook đọc và ghi `localStorage` (giống một repository có try/catch).
- React Router: route lồng nhau, tham số URL, `useParams`.
- Viết unit test cho hàm thuần (`srs.ts`), tương tự xUnit cho service không phụ thuộc giao diện.
