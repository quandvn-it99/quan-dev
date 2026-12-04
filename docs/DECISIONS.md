# Quyết định kiến trúc

Mỗi mục: ngày · quyết định · lý do · phương án đã loại. Muốn đổi thì thêm mục mới, không xoá mục cũ.

## 2026-12-04 · Vite + React thay vì Next.js

- **Lý do:** Phase 1 là trang tĩnh, Phase 2 và 4 là ứng dụng chạy trên trình duyệt gọi API ASP.NET. Backend đã là ASP.NET nên không cần phần server của Next.js. Vite build ra file tĩnh, deploy được lên mọi hosting (kể cả IIS/Plesk Windows), dễ học hơn.
- **Đã loại:** Next.js (thêm khái niệm Server Components, routing riêng, cần Node server nếu dùng SSR).
- **Xem lại khi:** trang learn cần SEO mạnh cho từng bài học → cân nhắc Next.js static export hoặc prerender.

## 2026-12-04 · Monorepo pnpm workspaces

- **Lý do:** 3 frontend (web, learn, admin) dùng chung component, cấu hình Tailwind, i18n; một repo dễ quản lý cho một người, một CI.
- **Đã loại:** mỗi app một repo (lặp cấu hình), npm workspaces (chậm hơn, kém chặt chẽ hơn với dependency).

## 2026-12-04 · Tailwind CSS v4 + Motion

- **Lý do:** Tailwind cho tốc độ làm giao diện và đồng bộ design token; Motion (Framer Motion) cho animation khi cuộn và hiệu ứng hover mượt, có hỗ trợ reduced-motion.
- **Bổ sung từ Phase 4:** shadcn/ui cho form, bảng, dialog của trang admin.

## 2026-12-04 · TypeScript 6.0 thay vì 7.0

- **Lý do:** `typescript-eslint` 8.74 (bản mới nhất) khai báo peer `typescript >=4.8.4 <6.1.0`, chưa hỗ trợ TypeScript 7. Lint có kiểm tra kiểu (`strictTypeChecked`) cần typescript-eslint chạy ổn định, nên ghim `typescript@~6.0.3` (bản mới nhất trong khoảng hỗ trợ). ESLint 10 thì mọi plugin (typescript-eslint, react-hooks, react-refresh, eslint-config-prettier) đều hỗ trợ nên giữ bản mới nhất.
- **Đã loại:** TypeScript 7 + bỏ qua cảnh báo peer (lint có thể lỗi ngầm khó đoán); bỏ lint có kiểm tra kiểu (mất nhiều luật hữu ích).
- **Xem lại khi:** typescript-eslint phát hành bản có peer `typescript` bao gồm 7.x.

## 2026-12-04 · Squash merge, PR tiêu đề `#<số> - …`

- **Lý do:** mỗi PR là một commit trên `main`, dễ đọc lịch sử; số trong tiêu đề lấy đúng số GitHub cấp nên không lệch.

## 2026-12-04 · CI làm ngay sau khởi tạo (task 2), không để cuối phase

- **Lý do:** mọi PR sau (Tailwind, i18n, các section) đều được lint/typecheck/test/build tự động; branch protection chặn merge khi CI đỏ. Job e2e tạm comment vì chưa có Playwright, bật lại ở task `test/p1-playwright-e2e`.
- **Đã loại:** giữ CI là task 14 như kế hoạch ban đầu (13 PR đầu không có kiểm tra tự động).

## 2026-12-04 · `.github/workflows/ci.yml` là nguồn duy nhất của CI

- **Lý do:** giữ thêm bản mẫu `docs/templates/ci.yml` khiến mỗi lần sửa phải sửa 2 nơi. Job e2e để dạng comment ngay trong workflow, nên không cần bản mẫu.
- **Cấu hình:** `permissions: contents: read`; `timeout-minutes: 10`; chỉ huỷ run cũ với PR (`cancel-in-progress` theo `pull_request`) để mỗi commit trên `main` luôn có trạng thái rõ; chạy `pnpm format:check` trước lint.
- **Đã loại:** giữ template song song.

## 2026-12-04 · Action dùng tag major chạy Node 24, chưa ghim SHA

- **Lý do:** GitHub đã ngừng hỗ trợ Node 20 cho action; nâng lên checkout v7, setup-node v7, pnpm/action-setup v6, upload-artifact v7 (đã đọc release notes, không có breaking change ảnh hưởng). Dự án cá nhân nên tag major là đủ.
- **Đã loại (tạm):** ghim action theo commit SHA (an toàn chuỗi cung ứng hơn nhưng khó cập nhật bằng tay).
- **Xem lại khi:** bật Dependabot cho GitHub Actions → có thể chuyển sang ghim SHA.

## 2026-12-04 · Repo public + ruleset `protect-main` cho `main`

- **Lý do:** GitHub Free chỉ cho bật branch protection/ruleset với repo public. Đây là CV online nên code public cũng là một phần portfolio; repo không chứa secret (quy tắc cấm commit `.env`, connection string thật vẫn giữ nguyên). Dùng ruleset (cách GitHub khuyên dùng) thay cho branch protection kiểu cũ.
- **Luật:** cấm xoá `main`; bắt buộc PR với 0 approval (tác giả không tự approve được) và chỉ cho squash merge (khớp `/git-merge`); bắt buộc check `Web – lint, typecheck, test, build`; cấm force push; không ai được bypass.
- **Đã loại:** giữ private + GitHub Pro (tốn phí cho dự án cá nhân); giữ private không bảo vệ `main` (CI đỏ vẫn merge được).
- **Xem lại khi:** thêm check bắt buộc mới (e2e ở task 14, backend ở Phase 3) → thêm vào ruleset.

## 2026-12-04 · Commit squash trên `main` dùng Conventional Commits + `(#số)`

Bổ sung cho mục "Squash merge, PR tiêu đề `#<số> - …`" ở trên.

- **Quyết định:** commit squash trên `main` có dạng `<type>(<scope>): <tóm tắt tiếng Anh> (#<số PR>)`, scope tuỳ chọn và bỏ khi trùng type (`docs: …`, không `docs(docs): …`). `/git-merge` luôn truyền `--subject`. Tiêu đề PR `#<số> - …` giữ nguyên nhưng chỉ để hiển thị trên GitHub.
- **Lý do:** khi không truyền `--subject`, GitHub lấy commit message nếu PR có 1 commit, lấy tiêu đề PR nếu có nhiều commit, nên `main` có lẫn `#2 - …` và `docs(docs): …`. Định dạng thống nhất giúp `git log --oneline` dễ đọc và sau này tạo changelog tự động được; `(#số)` vẫn giữ liên kết tới PR.
- **Commit cũ:** `dd9af4d` (`#2 - …`) và `dedea10` (`docs(docs): …`) giữ nguyên; không viết lại lịch sử `main` (ruleset cấm force push).
- **Đã loại:** để GitHub tự chọn tiêu đề; đặt "Default commit message: Pull request title" trong Settings (commit trên `main` sẽ là `#<số> - …`, không theo Conventional Commits).

## 2026-12-04 · Tự host font bằng `@fontsource` thay vì Google Fonts

- **Quyết định:** `@fontsource/be-vietnam-pro` (weight 400/500/600/700) và `@fontsource-variable/jetbrains-mono`, import trong `apps/web/src/styles/index.css`.
- **Lý do:**
  - Tốc độ: file `.woff2` được Vite build ra cùng domain với trang, tên có hash nên cache lâu dài; không thêm DNS + TLS tới 2 domain của Google. Trình duyệt đã chia cache theo site từ 2020 nên Google Fonts không còn lợi thế "font có sẵn trong cache".
  - Lighthouse: không có CSS bên thứ ba chặn render; muốn tối ưu thêm có thể `preload` font chính.
  - Quyền riêng tư: không gửi IP người xem cho Google (đã có án GDPR ở Đức năm 2022 vì nhúng Google Fonts).
  - Vẫn có subset `vietnamese`/`latin`/`latin-ext` với `unicode-range`, trình duyệt chỉ tải phần cần; `font-display: swap` sẵn.
  - Version ghim trong `pnpm-lock.yaml`, chạy được offline khi dev.
- **Đã loại:** Google Fonts qua `<link>` (thêm kết nối bên thứ ba, lộ IP người xem, render-blocking).
- **Xem lại khi:** cần weight/font mới → thêm `@import` tương ứng; Lighthouse báo font làm chậm LCP → thêm `<link rel="preload">` cho file font chính (task SEO/deploy).

## 2026-12-04 · Chấp nhận `tsc -b` chạy 2 lần trong CI

- **Lý do:** `typecheck` và `build` (`tsc -b && vite build`) đều chạy `tsc -b`; nhờ cache `.tsbuildinfo` nên tốn thêm rất ít, và giữ `build` tự kiểm tra kiểu khi chạy riêng.
- **Đã loại (tạm):** đổi `build` thành chỉ `vite build`.

## 2026-12-05 · Ngôn ngữ mặc định là tiếng Anh (`en`)

- **Quyết định:** trang tải lần đầu hiển thị tiếng Anh; tiếng Việt chọn bằng nút cờ. Thứ tự ưu tiên: ngôn ngữ đã lưu trong localStorage > mặc định `en`.
- **Lý do:** trang là CV online, người đọc chính là nhà tuyển dụng nên tiếng Anh phù hợp nhất ở lần xem đầu tiên. Người đã chọn tiếng Việt thì lần sau vẫn giữ nhờ localStorage.
- **Thay cho:** quy ước cũ "mặc định `vi`" trong `.claude/rules/frontend.md` (đã sửa). `apps/web/index.html` (`lang="vi"`) sửa ở task 4 (`feat/p1-i18n-setup`).
- **Đã loại:** mặc định `vi`; tự nhận theo ngôn ngữ trình duyệt (cùng một nhà tuyển dụng có thể thấy ngôn ngữ khác nhau tuỳ máy, khó đoán).

## 2026-12-05 · Tự đọc localStorage thay vì `i18next-browser-languagedetector`

- **Quyết định:** `apps/web/src/i18n/languages.ts` tự đọc ngôn ngữ đã lưu (khoá `quandev.language`), kiểm tra bằng `isLanguage()`, không có thì dùng `en`. Chỉ lưu khi người dùng tự bấm chọn (`changeLanguage()` trong `src/i18n`), không lưu giá trị mặc định.
- **Lý do:** quy ước chỉ có một nguồn (localStorage > `en`, xem mục "Ngôn ngữ mặc định là tiếng Anh"). Detector mặc định đọc thêm query, cookie, sessionStorage, ngôn ngữ trình duyệt, nên phải cấu hình tắt bớt; tự viết khoảng 15 dòng dễ đọc, dễ test, loại được giá trị rác (`fr`, `en-US`) và chịu được trình duyệt chặn storage (`try/catch`). Không lưu mặc định để người chưa từng chọn vẫn theo mặc định nếu sau này đổi.
- **Kèm theo:** khoá dịch có kiểu (`CustomTypeOptions`, file gốc `en.json`); `<html lang>` cập nhật qua sự kiện `languageChanged` của i18next (đăng ký trước `init`), không dùng `useEffect` trong component.
- **Đã loại:** `i18next-browser-languagedetector` với `order: ['localStorage']` (thêm một dependency cho một dòng `getItem`).
- **Xem lại khi:** cần nhận ngôn ngữ từ URL (`?lang=vi`, `/vi/...`) cho SEO.

## 2026-12-05 · ESLint bắt `type` thay cho `interface`

- **Quyết định:** `@typescript-eslint/consistent-type-definitions: ['error', 'type']` trong `apps/web/eslint.config.js`; tắt luật này cho `**/*.d.ts`.
- **Lý do:** bộ `stylisticTypeChecked` mặc định đòi `interface`, ngược với rule dự án "Props khai báo bằng `type`" (lộ ra khi `FlagIcon` là component đầu tiên có props). Để lint bắt đúng quy ước thay vì mỗi người tự nhớ. `.d.ts` được miễn vì bổ sung kiểu cho thư viện (`declare module 'i18next'`) chỉ làm được bằng `interface`.
- **Đã loại:** đổi rule dự án sang `interface`; dùng `// eslint-disable` từng chỗ.

## 2026-12-05 · Nút đổi ngôn ngữ: mã `VI`, tên ngôn ngữ không dịch, `lang` từng nút

- **Quyết định:** chữ hiển thị `EN` / `VI` (bản thiết kế ghi `VN`); `aria-label` là tên ngôn ngữ viết bằng chính ngôn ngữ đó (`English`, `Tiếng Việt`), không đi qua i18n; mỗi nút có `lang` theo ngôn ngữ của nó; cờ là SVG inline, màu cờ viết hex trong `FlagIcon.tsx`.
- **Lý do:** `VI` là mã ngôn ngữ, khớp `lang="vi"`; quốc gia đã thể hiện bằng cờ. Tên ngôn ngữ giữ nguyên để người không đọc được ngôn ngữ hiện tại vẫn tìm ra ngôn ngữ của mình. `lang` giúp trình đọc màn hình đọc đúng giọng (WCAG 3.1.2). Màu cờ là hình ảnh, không phải design token. Emoji cờ không hiển thị trên Windows.
- **Đã loại:** `VN` theo bản thiết kế; dịch tên ngôn ngữ ("Vietnamese" khi trang tiếng Anh); emoji cờ; thêm token màu cờ vào `@theme`.

## 2026-12-05 · `@testing-library/user-event` cho test tương tác, Vitest `restoreMocks`

- **Quyết định:** test tương tác dùng `user-event` (`const user = userEvent.setup()`); bật `restoreMocks: true` trong `test` của `apps/web/vite.config.ts`.
- **Lý do:** `user-event` mô phỏng chuỗi sự kiện thật (pointer, focus, keyboard) như người dùng, đúng cách Testing Library khuyên; `fireEvent` chỉ bắn một sự kiện. `restoreMocks: true` khôi phục `vi.spyOn` sau mỗi test kể cả khi `expect` lỗi giữa chừng, tránh mock rò sang test khác.
- **Đã loại:** `fireEvent`; gọi `mockRestore()` thủ công cuối test.

## 2026-12-05 · Bỏ "ask" cho các lệnh git/gh mà `/git-commit` và `/git-merge` dùng

- **Quyết định:** trong `.claude/settings.json`, bỏ khỏi `"ask"`: `git add`, `git commit`, `git push`, `git checkout main`, `gh pr create`, `gh pr edit`, `gh pr merge`. Giữ `"ask"` cho `git merge`, `git rebase`, `git reset`, `dotnet ef database update` (hai skill không dùng). `allowed-tools` của hai skill phủ đủ mọi lệnh chúng chạy (thêm `pnpm format:check` cho `/git-commit`, `git log *` cho `/git-merge`). Hai skill yêu cầu chạy từng lệnh riêng, không ghép `&&`, `;`, `|`, `$(...)`, để lệnh khớp đúng mẫu quyền. Người dùng tự sửa `settings.json` và `allowed-tools` (Claude không tự nới quyền của chính mình).
- **Lý do:** việc gọi `/git-commit` hay `/git-merge` đã là lời đồng ý của người dùng; hỏi lại từng lệnh bên trong (5–10 lần mỗi skill) chỉ làm chậm mà không thêm an toàn.
- **Lớp bảo vệ còn lại:**
  - `"deny"` (mỗi mẫu có cả dạng trần lẫn dạng có đuôi ` *`):
    - force push mọi dạng: `git push --force *`, `git push --force-with-lease *`, `git push -f *`, và cờ đặt ở cuối `git push * --force`, `git push * --force *`, `git push * -f`
    - push lên `main`: `git push origin main`, `git push -u origin main`, `git push origin HEAD:main` (mỗi lệnh kèm biến thể ` *`)
    - đọc `.env`, `.env.*` ở mọi thư mục
  - `"allow"` toàn cục chỉ còn `git branch --show-current`; `git branch -D` chỉ chạy được trong `/git-merge` (qua `allowed-tools`), không thể xoá nhánh tuỳ ý ngoài skill
  - Ruleset `protect-main` trên GitHub: `main` chỉ nhận PR squash, CI bắt buộc xanh, cấm force push và xoá – chặn cả những cách push mà mẫu deny không bắt được
  - Hai skill có `disable-model-invocation: true`: Claude không tự gọi được, chỉ chạy khi người dùng gõ lệnh
  - CLAUDE.md và `.claude/rules/git.md`: không commit/push/merge khi người dùng chưa gọi skill; không force push, không rewrite history
  - Ngoài lúc chạy skill, `git add/commit/push` và `gh pr *` không nằm trong `"allow"` nên vẫn phải hỏi theo mặc định
- **Đã loại:** giữ `"ask"` (hỏi lặp lại dù người dùng đã gọi skill); chuyển các lệnh này vào `"allow"` toàn cục (Claude chạy được cả ngoài skill).
