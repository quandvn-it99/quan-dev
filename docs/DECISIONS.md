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
- **Luật:** cấm xoá `main`; bắt buộc PR với 0 approval (tác giả không tự approve được) và chỉ cho squash merge (khớp `/git-merge`); bắt buộc check `Web – lint, typecheck, test, build` và `E2E – Playwright + axe` (check e2e thêm ngày 2026-12-06, task 14); cấm force push; không ai được bypass.
- **Đã loại:** giữ private + GitHub Pro (tốn phí cho dự án cá nhân); giữ private không bảo vệ `main` (CI đỏ vẫn merge được).
- **Xem lại khi:** thêm check bắt buộc mới (backend ở Phase 3) → thêm vào ruleset.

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

## 2026-12-05 · URL trang learn qua biến môi trường `VITE_LEARN_URL`, kiểm tra cả lúc build

- **Quyết định:** địa chỉ `learn.nhatquan.dev` không viết trong code. `apps/web/.env.example` (commit) ghi giá trị mẫu; máy local dùng `.env.local` (gitignore); CI đặt `env: VITE_LEARN_URL` ở job `web`; test dùng `test.env` trong `vite.config.ts` (`https://learn.example.test`). `src/lib/parseLearnUrl.ts` (hàm thuần, không dùng `import.meta.env`) kiểm tra URL tuyệt đối `http(s)`, được gọi ở hai nơi: `vite.config.ts` lúc `vite build` (qua `loadEnv`, sai/thiếu thì build dừng) và `src/lib/config.ts` lúc tải trang (bắt cả trường hợp `vite dev`).
- **Lý do:** biến `VITE_*` được Vite chép thẳng vào bundle lúc build, khác `appsettings.json` đọc lúc chạy; nếu chỉ kiểm tra lúc tải trang thì nơi deploy quên đặt biến vẫn build thành công và trang trắng (`/review` phát hiện). Kiểm tra lúc build giống `ValidateOnStart()` bên ASP.NET. URL không phải secret nhưng repo giữ quy tắc chặt cho `.env*` (gitignore, Claude không đọc/ghi), nên không commit `.env.development`/`.env.production`.
- **Kèm theo:** `vite.config.ts` import `./src/lib/parseLearnUrl.ts` có đuôi file (`allowImportingTsExtensions` trong `tsconfig.node.json`) vì cách nạp cấu hình `native` sắp thành mặc định của Vite không hỗ trợ import thiếu đuôi.
- **Đã loại:** commit `.env.development`/`.env.production` như `appsettings.{Env}.json` (phải nới quy tắc `.env*` trong `.gitignore` và CLAUDE.md); hằng số trong code; giá trị dự phòng khi thiếu biến (che lỗi cấu hình).
- **Bổ sung 2026-12-06 (task 15):** `VITE_LEARN_URL` thành **tuỳ chọn** – trống/thiếu thì ẩn link, không còn làm
  build dừng (giá trị có đặt mà sai vẫn làm build dừng). Xem mục "`VITE_LEARN_URL` tuỳ chọn" bên dưới.

## 2026-12-05 · Header: hamburger dưới 1024px, menu mobile render có điều kiện, `scroll-padding` trên `html`

- **Quyết định:**
  - Breakpoint `lg` (1024px) thay vì 768px như yêu cầu ban đầu: menu đầy đủ (logo, 4 link, Practice English, Liên hệ, nút ngôn ngữ) cần ~1000px, tiếng Việt dài hơn; giữa 768–1024px sẽ phải xuống 2 hàng. Đã kiểm tra 1024px tiếng Việt vẫn một hàng.
  - Panel mobile `{isMenuOpen && …}` đặt `absolute top-full` (đè lên trang, không đẩy nội dung nên cuộn tới anchor không lệch), nền đặc `bg-background`; `aria-controls` chỉ gắn khi panel tồn tại. Desktop và mobile dùng chung component nội bộ `NavLinks`.
  - Cuộn: `scroll-padding-top` 96px + `motion-safe:scroll-smooth` trên `html`, áp cho mọi anchor thay vì `scroll-mt` từng section.
  - Icon dùng `lucide-react` (có sẵn trong danh sách công nghệ, tree-shake).
  - Link mở tab mới: `rel="noopener noreferrer"` và chữ `sr-only` "(opens in a new tab)" có dấu cách trước (thiếu dấu cách thì tên truy cập dính thành "Practice English(opens…)").
  - Logo `<quan.dev />` không dịch (ngoại lệ trong `frontend.md`), bọc trong một `<span>` để trình đọc màn hình không tách "quan .dev".
- **Đã loại:** hamburger dưới 768px cho xuống 2 hàng ở tablet; panel ẩn bằng class CSS (jsdom không chạy Tailwind nên khó test, và panel vẫn nằm trong cây accessibility nếu quên `hidden`); đóng menu khi bấm ra ngoài (để sau).

## 2026-12-05 · Khung section tạm trong `App.tsx`; footer "Built with React, TypeScript & Tailwind CSS"

- **Quyết định:** `PLACEHOLDER_SECTIONS` tạo `<section id>` + `<h2>` cho skills, experience, projects, certifications, contact để menu có chỗ cuộn tới và kiểm tra được ngay ở task 5; task 7–11 thay từng khung. Footer ghi công nghệ thật của Phase 1, không ghi "ASP.NET Core + React" như bản thiết kế.
- **Lý do:** yêu cầu "bấm menu cuộn tới section, không bị header che" phải kiểm tra được trên trình duyệt trước khi có section thật. ASP.NET chỉ có từ Phase 3, ghi sớm là sai sự thật trên CV.
- **Đã loại:** link menu trỏ tới id chưa tồn tại (không kiểm tra được cuộn); làm section thật sớm (lấn sang task khác).

## 2026-12-05 · Tách dữ liệu nội dung khỏi chữ giao diện: `profile.<lang>.json` + `getProfile` + `useProfile`

- **Quyết định:**
  - Chữ giao diện (nhãn, nút, tiêu đề section, "Hiện tại") ở i18n. Dữ liệu nội dung CV (hero, tech stack, kỹ năng, kinh nghiệm, học vấn, ngoại ngữ, dự án, chứng chỉ, liên hệ) ở `apps/web/src/content/data/profile.en.json` / `profile.vi.json`, mỗi file là đúng response mà Phase 3 sẽ trả cho `GET /api/profile?lang=<en|vi>`.
  - `content/profileTypes.ts`: kiểu DTO (`ProfileResponse`, `ExperienceItem`…). `content/profileApi.ts`: `async getProfile(language)` – nơi duy nhất biết nguồn dữ liệu; hiện `import()` động từng file (mỗi ngôn ngữ một chunk, bất đồng bộ như gọi mạng), Phase 3 thay thân hàm bằng `fetch`. `Record<Language, () => Promise<ProfileResponse>>` bắt lỗi kiểu nếu file JSON lệch DTO.
  - `app/ProfileProvider.tsx` (đặt trong `App`, bọc cả trang) giữ trạng thái: union `loading | error | success`, tải lại khi đổi ngôn ngữ, bỏ qua response cũ (cờ `isCurrent` trong cleanup), giữ nội dung ngôn ngữ cũ trong lúc tải ngôn ngữ mới để không nháy trạng thái loading. Section đọc bằng `useProfile()` (`hooks/useProfile.ts`, đọc React Context): **một lần tải cho cả trang**, mọi section dùng chung một kết quả. Ban đầu `useProfile` tự tải trong từng component (mỗi section một lần gọi, sau Phase 3 là nhiều request trùng) → đổi sang Context theo `/review`.
  - Ngày lưu dạng dữ liệu (`"YYYY-MM"`, `endDate: null` = hiện tại), định dạng `MM/YYYY` (đúng bản thiết kế; ban đầu bằng `lib/formatPeriod.ts`, từ task 8 bằng `formatContentDate` + `DateRange`, xem mục bên dưới), chữ "Hiện tại" qua `t('period.present')`. Dữ liệu chưa có là placeholder `"[...]"`; không bịa: chỉ điền giá trị người dùng đã cung cấp hoặc xác nhận (ví dụ địa điểm freelance "Đà Nẵng" do người dùng xác nhận ngày 2026-12-05).
  - ESLint chặn đọc thẳng `content/data/*`: `no-restricted-imports` cho import tĩnh (trừ test của `content/`), `no-restricted-syntax` (selector `ImportExpression`) cho `import()` động tới `content/data/` và mọi `import()` dùng template literal (không kiểm tra được đường dẫn) – cả hai chỉ được phép trong `profileApi.ts`.
  - Hàm ngày dùng chung `lib/parseYearMonth.ts` (định dạng `YYYY-MM`) cho `formatContentDate` (trước là `formatPeriod`), `getExperienceDuration` và test dữ liệu.
- **Lý do:** Phase 3 sẽ có API trả nội dung; nếu chữ CV nằm trong i18n hoặc component import JSON trực tiếp thì khi đó phải sửa mọi component. Tách ra từ trước khi làm hero nên mọi section sau (task 6–11) viết theo `useProfile()` ngay từ đầu. Tương tự bên .NET: `profileApi.ts` ≈ repository (`IProfileRepository.GetAsync(lang)`), `profileTypes.ts` ≈ DTO `ProfileResponse`, `ProfileProvider` + `useProfile` ≈ service đăng ký **Scoped** trong DI (một instance cho một "phạm vi" – ở đây là cây component dưới provider, bên ASP.NET là một request – mọi nơi inject đều nhận chung instance đó). i18n chỉ còn chữ giao diện cố định.
- **Đã loại:**
  - Để chữ CV trong `en.json`/`vi.json` (lẫn hai loại dữ liệu, Phase 3 phải chuyển hết);
  - một file JSON chứa cả hai ngôn ngữ (`{ en, vi }`) – khác hình dạng API theo `?lang=`, tải dư một ngôn ngữ;
  - file `.ts` (`projects.ts`, `experience.ts`…) như kế hoạch cũ trong `docs/phases/phase-1-main-site.md` – JSON giống response API hơn và không chứa logic;
  - thư viện fetch/cache (TanStack Query) – chưa cần khi chỉ có một nguồn tĩnh, xem lại ở Phase 2–3;
  - kiểm tra dữ liệu lúc chạy bằng thư viện schema (zod) – dữ liệu hiện nằm trong repo nên test + kiểu là đủ.
- **Xem lại khi:** Phase 3 nối API thật → response từ mạng không được TypeScript đảm bảo, cân nhắc kiểm tra schema lúc chạy và cache (TanStack Query).

## 2026-12-05 · Không đưa số điện thoại lên web và repo; thời gian kinh nghiệm tự tính (năm + tháng)

- **Quyết định:**
  - `ContactInfo` không có field số điện thoại; liên hệ gồm email, LinkedIn, GitHub, Facebook. Bỏ chỗ hiển thị số điện thoại của bản thiết kế. `profileData.test.ts` kiểm tra không có chuỗi giống số điện thoại Việt Nam (`+84…`, `0` + 9 chữ số) trong cả hai file nội dung.
  - Thời gian kinh nghiệm không lưu trong dữ liệu: `lib/getExperienceDuration.ts` trả `{ years, months }` tính theo tháng lịch từ `startDate` sớm nhất của `experience` (hiện là FPT Software, `2022-01`) tới hôm nay; placeholder bị bỏ qua. `lib/formatExperienceDuration.ts` ghép chữ qua i18n (`experienceDuration.years` / `.months`, số nhiều `_one`/`_other`): "4 years 11 months" / "4 năm 11 tháng", bỏ phần bằng 0 ("5 years").
- **Lý do:** repo public và trang là CV công khai, số điện thoại dễ bị thu thập để spam; email đủ cho nhà tuyển dụng liên hệ. Số năm viết cứng sẽ sai dần theo thời gian.
- **Đã loại:** lưu số điện thoại trong `.env` rồi nhúng lúc build (vẫn lộ trong bundle công khai); field `yearsOfExperience` trong JSON; tính theo riêng mục có id `fpt-software` (thêm việc cũ hơn thì số năm sai).

## 2026-12-05 · Dọn mock trước mỗi test: `restoreMocks` + `clearMocks` ghi rõ trong config

- **Quyết định:** `apps/web/vite.config.ts` đặt `restoreMocks: true` và `clearMocks: true` (mục `test`). Test không tự gọi `mockRestore()` / `mockClear()`; giá trị `mock…Once()` phải được chính test đó dùng hết.
- **Lý do:** từ Vitest 3, `restoreMocks` chỉ trả hàm gốc cho `vi.spyOn`, không xoá lịch sử gọi của `vi.fn()` (kể cả `vi.fn` tạo trong `vi.mock`, sống suốt cả file test). `clearMocks` xoá lịch sử gọi để `toHaveBeenCalledTimes` đếm lại từ 0 mỗi test. Vitest 5 đã bật `clearMocks` mặc định, nhưng ghi rõ để không phụ thuộc mặc định và người đọc không phải đoán. Giống C#: xUnit tạo class test mới (và `Mock<T>` mới) cho mỗi test.
- **Đã loại:** `beforeEach(() => vi.mocked(fn).mockClear())` trong từng file (dễ quên); `mockReset: true` (đưa implementation về hàm truyền cho `vi.fn()` – chưa cần vì chưa test nào đổi implementation kéo dài qua nhiều test; xem lại nếu có).

## 2026-12-05 · Animation: CSS + `motion-safe:` cho animation lặp/lúc tải, Motion cho cuộn/tương tác

- **Quyết định:**
  - Animation lặp vô hạn hoặc chạy một lần lúc tải trang (hero: chữ xuất hiện dần, con trỏ nhấp nháy, chấm xanh, viền avatar xoay, thẻ trôi, chữ gradient chạy) viết bằng CSS: `--animate-*` + `@keyframes` trong `@theme` (`apps/web/src/styles/index.css`), Tailwind sinh class `animate-*`. Component chỉ dùng class đó sau tiền tố `motion-safe:`, nên khi người dùng bật giảm chuyển động thì không có animation nào (nội dung hiện ngay ở trạng thái cuối).
  - Animation theo cuộn hoặc theo tương tác cần JS (task 12: xuất hiện khi cuộn) dùng Motion, kiểm tra `useReducedMotion`.
  - Ghi vào `.claude/rules/frontend.md` (trước đây ghi "Animation bằng Motion" cho mọi trường hợp).
- **Lý do:** animation lặp không phụ thuộc state nên CSS là đủ. Trình duyệt chạy ngay khi CSS tới, không chờ JS (hero là phần hiển thị đầu tiên), và không kéo Motion vào chunk đầu trang. `motion-safe:` đặt điều kiện ngay trong class, không cần hook. Motion vẫn hợp với animation phụ thuộc vị trí cuộn hoặc state.
- **Đã loại:** Motion cho mọi animation (hero phải chờ JS + thư viện, thêm code cho việc CSS làm được); tắt animation bằng một luật toàn cục `*{animation:none!important}` như bản thiết kế (che mất lỗi quên `motion-safe:`, và tắt cả animation cần thiết sau này).

## 2026-12-05 · Hero: `cvUrl`, `floatingTags` trong dữ liệu; id section trong `SECTION_ID`

- **Quyết định:**
  - `HeroContent` thêm `cvUrl: string | null` (`null` = chưa có PDF → ẩn nút "Tải CV") và `floatingTags: string[]` (hai thẻ trôi quanh avatar, giống nhau ở mọi ngôn ngữ). Thẻ thứ ba "Claude Certified ×N" đếm `certifications` có `earnedDate`, không lưu.
  - `content/navigation.ts` có `SECTION_ID` (object `as const`: `top`, `skills`, …, `contact`); `NAV_ITEMS` dựng từ đó, bỏ `CONTACT_SECTION_ID`. Hero mang `id="top"` (logo header trỏ tới, trước đây chưa có phần tử nào có id này).
  - Avatar: `/images/avatar.webp` (`public/`), `width`/`height` 720 (ảnh vuông 720×720 WebP chất lượng 0.8, ~62 KB: khung ảnh lớn nhất 348px CSS ở `lg`, 244px ở 375px → đủ cho màn 2× desktop và 3× điện thoại), cắt tròn bằng `object-cover`, không lazy, `fetchPriority="high"`. `avatarUrl: null` → khung tròn chữ cái đầu của `displayName` (`lib/getInitials.ts`). Thẻ trôi `aria-hidden` (trang trí, nội dung có ở section kỹ năng/chứng chỉ).
  - Trạng thái tải: khung xương cùng kích thước nội dung thật (class dùng chung trong `features/hero/heroClasses.ts`); `<h1>` có ngay từ đầu nên trang luôn có đúng một h1. Lỗi: `role="alert"` với chữ từ `t()` + nút tải lại trang.
- **Lý do:** nhãn công nghệ là dữ liệu CV (Phase 3 trả từ API), không phải chữ giao diện; lấy hai mục đầu `techStack` sẽ ra "C#", "ASP.NET Core", khác bản thiết kế. Một object id dùng chung tránh `NAV_ITEMS.find()` trả `undefined`.
- **Đã loại:** viết cứng nhãn thẻ trong component; nút "Tải CV" trỏ `#contact` như bản thiết kế (nhãn nói tải file nhưng không tải gì).

## 2026-12-05 · Nền toàn trang bằng `radial-gradient`; cắt tràn ngang ở mép màn hình

- **Quyết định:**
  - `components/layout/PageBackground.tsx` (kéo từ task 12 lên task 6): 3 đốm sáng (teal trên trái, tím trên phải, cam giữa trang) + lưới chấm 28px. Mỗi đốm là một `div` với `bg-radial-[closest-side] from-glow-* to-transparent`, trôi bằng `motion-safe:animate-drift` (chỉ `transform`). Màu là token mới `--color-glow-teal/violet/amber` (tông đậm của bản thiết kế), lưới chấm là utility `bg-dot-grid` (`foreground` 7%).
  - Nền nằm trong wrapper `relative isolate` của `App.tsx`, `absolute inset-0 -z-10 overflow-hidden`, `aria-hidden`, `pointer-events-none`: ở sau nội dung nhưng trên màu nền của `<html>`, và đốm tràn mép trang không tạo thanh cuộn ngang.
  - Hero: `overflow-x-clip` chuyển từ khung `max-w-7xl` ra `<section>` rộng hết màn hình. Thẻ trôi bên phải lồi ra tối đa 16px (bằng lề nhỏ nhất `px-4`).
- **Lý do:**
  - `filter: blur(110–130px)` trên ba hình lớn đang chuyển động bắt trình duyệt tính lại vùng blur mỗi khung hình, nặng trên điện thoại; gradient chỉ cần dịch chuyển layer có sẵn (GPU). Nhìn gần giống vì blur của một hình tròn cũng là màu đậm ở giữa nhạt dần ra ngoài.
  - Tương phản: chỗ đậm nhất của đốm teal (45% `#0e7c6f` trên `#0b0f14` ≈ `#0c403d`) vẫn cho chữ `muted` ≈ 5.3:1, đốm tím ≈ 6.6:1 (≥ 4.5:1).
  - `overflow-x: clip` cắt theo hộp của chính phần tử: đặt trên khung `max-w` (1280px) thì ở màn 1440px mọi thứ bị cắt ở x≈1352, cách mép màn hình ~73px, thành đường cắt thẳng đứng. `clip` (khác `hidden`) không tạo vùng cuộn nên header `sticky` và phần tràn dọc không bị ảnh hưởng.
- **Đã loại:** `filter: blur` như bản thiết kế; nền `fixed` (đốm đứng yên khi cuộn, khác bản thiết kế); `overflow-x-clip` trên `<main>` (che luôn lỗi tràn ngang ngoài ý muốn của các section sau).
- **Bổ sung 2026-12-06 (quầng avatar hero, PR #38):** cùng lý do, bỏ `blur-[40px]` trên đĩa conic đang xoay (blur phải tính lại mỗi khung hình) → quầng tĩnh `bg-avatar-glow` (radial-gradient, khung không `rounded-full` để khỏi cắt thành viền tròn) + vòng conic xoay chỉ bằng `transform`, làm mềm bằng `mask-image` tròn (`avatar-ring-mask`) thay cho blur.

## 2026-12-05 · Hero sau `/review`: vùng `role="status"` cố định, `floatingTags` đúng 2, tên chuẩn hoá NFC

- **Quyết định:**
  - Thông báo "đang tải" cho trình đọc màn hình: một `<p role="status" className="sr-only">` luôn nằm trong `HeroSection`, chỉ đổi chữ (có chữ lúc `loading`, rỗng khi xong). Bỏ `aria-busy` trên section.
  - `hero.floatingTags` phải có **đúng 2** nhãn (2 chỗ quanh avatar; chỗ thứ 3 là số chứng chỉ). Ghi trong comment của type, `profileData.test.ts` kiểm tra cho cả `en` và `vi`.
  - `getInitials` gọi `.normalize('NFC')` trước khi lấy chữ cái đầu.
  - Nút hero trên điện thoại `px-5` (từ `sm` là `px-7`) để "View projects" + "Contact me" nằm một hàng ở 375px, khớp khung xương.
- **Lý do:**
  - `aria-busy` có thể khiến trình đọc màn hình hoãn đọc mọi thay đổi trong vùng; vùng live xuất hiện cùng lúc với chữ thường không được đọc → vùng phải có sẵn, chỉ đổi nội dung.
  - Nhãn thứ 3 trở đi sẽ bị UI bỏ mà không báo; Phase 3 khi API trả dữ liệu thì test/validation bắt lỗi thay vì mất chữ (giống `[Length(2, 2)]` trên DTO C#).
  - Dạng NFD lưu "Ấ" thành "A" + dấu rời: lấy code point đầu sẽ ra "A".
  - Bản EN ở 375px trước đây xuống 2 hàng (355px > 343px chỗ trống) trong khi khung xương 1 hàng → nhảy 68px khi dữ liệu về.
- **Đã loại:** giữ `aria-busy` + `role="status"` trong khung xương; lấy `techStack[0..1]` làm nhãn trôi; dùng giá trị (`widthClass`) làm `key` cho danh sách có giá trị trùng.

## 2026-12-05 · `Section` dùng chung; eyebrow đánh số theo `NAV_ITEMS`; trạng thái tải/lỗi của section không dùng vùng live

- **Quyết định:**
  - `components/layout/Section.tsx` (`sectionId: SectionId`, `title`, `subtitle?`, `className?`, `children`): `<section id aria-labelledby>` + `<h2 id="<sectionId>-title">`. Chỉ lo bố cục và tiêu đề; mỗi feature tự xử lý `loading`/`error`/`success`, h2 luôn hiện kể cả khi lỗi. Khung tạm trong `App.tsx` cũng dùng `Section` (đã xoá ở task 11).
  - Eyebrow "01 — Skills" lấy từ `getSectionEyebrow(sectionId)` trong `content/navigation.ts`: số = vị trí trong `NAV_ITEMS` + 1 (2 chữ số), nhãn = `labelKey` của mục menu; không có trong menu (`top`, `contact`) → `null`, không eyebrow. Eyebrow là `<p>` đặt **trước** h2, không nằm trong h2.
    **Đã đổi ở task 11:** đánh số theo `NUMBERED_SECTIONS` (`NAV_ITEMS` + contact), contact là "05", chỉ `top` → `null`
    (xem mục "Liên hệ" bên dưới).
  - Lỗi của section: `<p>` thường với `t('section.loadError')`, không `role="alert"`; loading: khung xương `aria-hidden`, không thêm vùng `role="status"`.
- **Lý do:** đổi thứ tự menu thì số tự đúng, không viết cứng "01". Eyebrow ngoài h2 nên tên vùng chỉ là tiêu đề ("Tools I use every day"). Hero đã có vùng `role="status"` và `role="alert"` cho cùng một lần tải profile; thêm ở từng section thì trình đọc màn hình đọc lặp 5 lần.
- **Đã loại:** truyền eyebrow/số qua prop (dễ lệch với menu); `Section` tự đọc `useProfile()` và hiện trạng thái (gộp bố cục với dữ liệu, khó dùng cho section không cần profile).

## 2026-12-05 · Dải tech chạy ngang: 6 bản nối liền, nút tạm dừng, chỉ dừng khi hover chữ

- **Quyết định:**
  - Dải rộng hết màn hình nằm giữa hero và `#skills` (như bản thiết kế), trong `features/skills/TechMarquee.tsx`.
  - Track chứa `COPY_COUNT = 6` bản danh sách giống hệt nhau, dịch đúng `-50%` (`@keyframes marquee`). Số bản **chẵn**; không `gap` giữa các bản, khoảng cách là `px-7` trên từng mục, nên các bản rộng bằng nhau và chỗ nối không nhảy. Nửa track (3 bản ≈ 3600px) phủ màn 2560px.
  - Bản đầu là `<ul aria-label={t('skills.techStackLabel')}>`, 5 bản còn lại `aria-hidden` và `hidden motion-safe:flex`. Dấu ✦ `aria-hidden`.
  - Giảm chuyển động: một danh sách đứng yên, xuống dòng, không có bản sao, không có nút.
  - Nút tạm dừng 44×44 (`aria-pressed`, nhãn cố định, icon Pause/Play), nền `bg-background` + dải mờ dần bên trái để chữ không đè lên. Dừng khi: nút được bấm (`data-paused` trên group → `motion-safe:group-data-paused:`) hoặc chuột nằm trên chính track (`motion-safe:hover:`). Vùng nút là anh em của track.
  - Thẻ kỹ năng: lưới 1 → 2 (`sm`) → 4 cột (`xl`); không `backdrop-blur`; nhấc lên khi hover chỉ dưới `motion-safe:`.
- **Lý do:**
  - WCAG 2.2.2 (mức A): nội dung tự chạy quá 5 giây phải dừng được; chỉ dựa vào giảm chuyển động hay hover là chưa đủ (bàn phím, cảm ứng).
  - `group-hover`/`group-focus-within` làm dải vẫn đứng sau khi bấm "Chạy" vì chuột và focus còn ở nút (bug tìm thấy khi kiểm tra bằng thao tác thật). Track không có phần tử nhận focus nên dừng theo focus không cần.
  - Class `animation-play-state` không có variant bị shorthand `animation:` của `motion-safe:animate-marquee` (sinh sau trong CSS) đặt lại thành `running`; thêm variant để quy tắc dừng đứng sau.
  - 4 bản chỉ phủ ~2200px → hở ~360px ở màn 2560px. Ở 1024px, 4 cột làm thẻ hẹp ~180px, mô tả dài 5 dòng.
- **Đã loại:** `gap` trên track (lệch nửa gap mỗi vòng); toàn bộ dải `aria-hidden` như bản thiết kế (mất thông tin cho trình đọc màn hình); cuộn ngang khi giảm chuyển động (vùng cuộn phải nhận focus bằng bàn phím); hiệu ứng xuất hiện khi cuộn ngay ở task 7 (để task 12, Motion, theo quyết định animation ở trên); CSS `animation-timeline: view()` như bản thiết kế.

## 2026-12-05 · Ngày tháng: `<time dateTime>` qua `DateRange` + `formatContentDate`; bỏ `formatPeriod`

- **Quyết định:**
  - `lib/formatContentDate.ts` trả `{ text, dateTime }`: `"2024-03"` → `03/2024` + `dateTime="2024-03"`; năm `"2018"` →
    `2018` + `dateTime="2018"`; giá trị khác (placeholder `"[YYYY-MM]"`, tháng sai) → hiện nguyên văn, `dateTime: null`.
  - `components/ui/DateRange.tsx` (`start`, `end | null`, `presentLabel`) hiện "01/2022 — Present", mỗi ngày là
    `<time dateTime>`; "Hiện tại" và placeholder là chữ thường. Mọi khoảng thời gian (kinh nghiệm, học vấn, sau này chứng
    chỉ) dùng component này.
  - Xoá `lib/formatPeriod.ts` (chưa nơi nào dùng ngoài test).
- **Lý do:** `formatPeriod('2018', …)` ra "2018" chỉ nhờ nhánh dự phòng "không đọc được thì trả nguyên văn", không phải
  hỗ trợ năm thật (người dùng chỉ ra khi duyệt plan). `<time dateTime>` cho máy (trình đọc màn hình, công cụ tìm kiếm)
  biết đó là ngày tháng; placeholder không phải ngày hợp lệ nên không bọc `<time>`.
- **Đã loại:** giữ `formatPeriod` và chỉ thêm test năm (dựa vào hành vi ngẫu nhiên); hàm riêng `formatYearRange` cho học
  vấn (hai hàm cho cùng một việc); trả chuỗi rồi bọc `<time>` ở từng section (lặp code, dễ quên `dateTime`).

## 2026-12-05 · Kinh nghiệm: timeline `<ol>`, class thẻ dùng chung, khung xương gần đúng dưới màn hình đầu

- **Quyết định:**
  - Timeline là `<ol>` (thứ tự có nghĩa) nằm trong `div` `relative pl-9` chứa đường dọc `aria-hidden` – `<ol>` chỉ được
    chứa `<li>`. Mỗi `<li>` là thẻ `relative`, chấm `absolute -left-9`; tâm chấm và tâm đường trùng ở 9px (đã đo ở
    375/1024/1280/1440px). Màu chấm xoay vòng `TIMELINE_ACCENTS` (class viết đủ tên).
  - Học vấn / Ngôn ngữ: nhãn là `<h3>` (mono, viết hoa bằng CSS), tên trường là `<p>`, ngôn ngữ là `<ul>`.
  - `CARD_CLASS`, `CARD_HOVER_CLASS`, `SKELETON_BONE_CLASS` chuyển vào `components/ui/` (hằng class, không làm
    `Card.tsx`): `<li>` / `<div>` của từng section tự là thẻ, thêm padding/layout/`relative` ở feature.
  - Cỡ chữ theo thang Tailwind khi gần bản thiết kế (22px → `text-xl`, 17px → `text-lg`, 13–14px → `text-sm`).
  - Section dưới màn hình đầu (từ `#experience`) dùng khung xương gần đúng: cùng khung, không đo số dòng từng độ rộng.
- **Lý do:** class dùng chung giữ mọi thẻ trên trang giống nhau mà không thêm component bọc ngoài làm lệch cấu trúc danh
  sách. Giá trị tuỳ ý chỉ đáng giữ khi lệch rõ so với thiết kế. Khi người dùng cuộn tới `#experience` thì profile gần
  như luôn đã tải xong, và xô lệch ngoài viewport hầu như không tính vào CLS; đo từng dòng như hero/skills tốn công mà
  không đổi kết quả.
- **Đã loại:** `Card.tsx` component; thêm `relative` vào `CARD_CLASS` chung; giữ `text-[22px]`, `text-[17px]`; đường dọc
  là phần tử con trực tiếp của `<ol>` (HTML sai); `p-8` ở 375px (chỉ còn ~240px cho chữ).

## 2026-12-05 · Dự án: `<h3>` trong thân thẻ, khung gradient trang trí, ảnh chụp 1280×720 WebP, màu theo vị trí

- **Quyết định:**
  - Tên dự án là `<h3>` trong thân thẻ (cạnh nhãn loại). Khung màu phía trên hiện tên lớn, `aria-hidden`. Khi có
    `imageUrl` thì khung thay bằng `<img>`, cấu trúc thẻ không đổi. Bỏ chữ `[SCREENSHOT]` của thiết kế.
  - Ảnh chụp dự án quy ước **1280×720 (16:9) WebP** tại `/images/projects/<id>.webp`: `width`/`height` lấy từ hằng
    `PROJECT_IMAGE_WIDTH/HEIGHT`, khung cao 220px cắt bằng `object-cover`. Ghi ở comment `ProjectItem.imageUrl`,
    `profileData.test.ts` kiểm tra đường dẫn.
  - Gradient khung (`PROJECT_BANNERS`, 4 màu, token mới `glow-orange/cyan/pink/green`) xoay vòng theo **vị trí** trong
    danh sách, không theo dự án: đổi thứ tự dự án thì màu đổi theo. Prop `bannerClass` có kiểu
    `(typeof PROJECT_BANNERS)[number]`.
  - Lưới 1 cột → 2 cột từ `lg` (thiết kế: `minmax(480px, 1fr)`); 3 dự án thì thẻ thứ 3 nằm nửa hàng, căn trái.
  - Công nghệ là một `<p>` `techStack.join(' · ')`. Link dự án (khi có `url`): "Visit {{name}}" + chữ `sr-only` mở thẻ mới.
- **Lý do:** mỗi thẻ cần một tiêu đề cho trình đọc màn hình; đặt `<h3>` trong khung thì khi có ảnh phải chuyển xuống
  thân thẻ (cấu trúc đổi theo dữ liệu). Kích thước ảnh cố định giúp trình duyệt giữ chỗ trước khi ảnh tải (không xô
  lệch) và mọi thẻ cắt giống nhau. Màu theo vị trí giữ dữ liệu không chứa thông tin giao diện; hiện cho đúng màu từng dự
  án như thiết kế. Thu hẹp kiểu prop để chỉ truyền được gradient đã khai báo (`/review`).
- **Đã loại:** tên lớn trong khung là `<h3>` (giống thiết kế nhất nhưng cấu trúc đổi khi có ảnh); khung chỉ hiện chữ cái
  đầu; 3 cột từ `xl` (thẻ hẹp ~390px); field màu trong `profile.<lang>.json`; `bannerClass: string`.
- **Xem lại khi:** nhiều dự án (> 4–6) → `isFeatured` + `sortOrder` trong API, trang chính chỉ hiện dự án nổi bật hoặc
  nút "Xem thêm" (ROADMAP Phase 4).

## 2026-12-05 · `FOCUS_RING_CLASS` dùng chung; `role="list"` cho danh sách không dấu đầu dòng, test kiểm tra cả trang

- **Quyết định:**
  - `components/ui/focusClasses.ts` chứa `FOCUS_RING_CLASS` (`focus-visible:outline-2 outline-offset-2
    outline-accent-teal`); mọi link/nút import hằng này thay vì tự viết chuỗi (trước đó lặp ở 5 file).
  - Mọi `<ul>`/`<ol>` không có dấu đầu dòng có `role="list"` (header, hero, dải tech, kỹ năng, timeline, học vấn, ngôn
    ngữ, dự án). Không cần: danh sách `list-disc`/`list-decimal`, khung xương `aria-hidden`.
  - `App.test.tsx` render cả trang, chờ section dự án tải xong, kiểm tra mọi danh sách còn lại có `role="list"`; có chặn
    dưới ≥ 8 danh sách để test không xanh giả. Đã thử bỏ `role` ở lưới kỹ năng: test đỏ, chỉ đúng phần tử đó.
- **Lý do:** Tailwind preflight đặt `list-style: none`; Safari + VoiceOver khi đó không đọc phần tử là danh sách (mất
  "danh sách, 4 mục"). Một test toàn trang bắt cả section sau này (task 10–11) quên `role`, thay vì nhớ thêm assert ở
  từng file test. Một hằng focus ring giống một hằng số dùng chung trong C#: đổi kiểu focus chỉ sửa một chỗ.
- **Giới hạn đã biết:** jsdom không có CSS của Tailwind nên test chỉ đọc `className`; danh sách đổi dấu đầu dòng theo
  breakpoint (`list-disc md:list-none`) phải tự thêm `role="list"` (ghi trong comment của test, theo `/review`).
- **Đã loại:** `eslint-plugin-jsx-a11y` (thêm thư viện, và không biết class nào bỏ dấu đầu dòng); thêm assert `role`
  trong test từng section (dễ quên ở section mới); mẹo CSS `li::before { content: "\200B" }` (khó hiểu, không rõ ý định);
  thêm `role` cả cho khung xương `aria-hidden` (vô ích).

## 2026-12-05 · Chứng chỉ: thẻ chưa đạt khác thẻ đã đạt không chỉ bằng màu, `credentialUrl`, lưới `xl:4`, không `<ul>` rỗng

- **Quyết định:**
  - Mỗi chứng chỉ là một `<li>`: icon lucide + mã thi (mono, không dịch), `<h3>` tên, rồi "Earned · 11/2026" /
    "Đạt được · 11/2026" (ngày trong `<time dateTime>` qua `ContentDateText`). Thứ tự theo dữ liệu.
  - `earnedDate: null`: viền nét đứt, icon `Hourglass` thay `BadgeCheck`, nhãn "In progress" / **"Đang chuẩn bị"**
    (người dùng chốt, thay "Đang ôn thi" trong tài liệu cũ), màu xám. Không làm mờ cả thẻ bằng `opacity`.
  - Màu thẻ đã đạt (`CERTIFICATION_ACCENTS`: amber → teal → violet) xoay theo **vị trí**, kể cả vị trí của thẻ chưa đạt;
    thẻ chưa đạt luôn xám. Type `CertificationAccent` cho prop.
  - Thêm `CertificationItem.credentialUrl: string | null` (hiện đều `null`): khi có thì link "Verify <code>" mở thẻ mới;
    `profileData.test.ts` kiểm tra `https:` và giá trị giống nhau ở EN/VI.
  - Lưới 1 → `sm:2` → `xl:4`, giống lưới kỹ năng.
  - `certifications.length > 0` mới render `<ul>`, không thêm dòng báo trống. Các section cũ làm ở `fix/p1-empty-lists` (PR #29, xem mục bên dưới).
  - `ContentDateText` tách khỏi `DateRange` ra `components/ui/`; `fullText` (matcher test) chuyển sang
    `src/test/textMatchers.ts`.
  - Không dùng logo Anthropic/Claude (thương hiệu của người khác), chỉ icon lucide.
- **Lý do:** WCAG 1.4.1 – trạng thái không được chỉ dựa vào màu, nên dùng thêm nét đứt, icon và chữ; `opacity` làm chữ mờ
  dễ dưới 4.5:1. `credentialUrl` thêm từ bây giờ để DTO của API Phase 3 không phải đổi shape, cách làm giống
  `ProjectItem.url`. Ở 1024px thẻ 4 cột chỉ còn ~180–220px (lý do lưới kỹ năng đã chuyển sang `xl`). `<ul>` rỗng bị
  trình đọc màn hình đọc là "danh sách, 0 mục" (`/review`). Hàm dùng chung một chỗ thay vì chép lại ở từng file.
- **Đã loại:** `lg:grid-cols-4`; làm mờ thẻ chưa đạt; dòng "chưa có chứng chỉ" khi mảng rỗng; `<Trans>` cho thứ tự
  "nhãn · ngày" (cả hai ngôn ngữ đang đúng); đặt `<h3>` trước mã thi trong DOM (cùng một `<li>`, chấp nhận); chỉ đếm thẻ
  đã đạt khi xoay màu (comment đã ghi rõ theo vị trí).

## 2026-12-05 · Liên hệ: thẻ gradient nền đặc, eyebrow "05", nút sao chép email, link mạng xã hội, không Zalo

- **Quyết định:**
  - Eyebrow "05 — Contact" / "05 — Liên hệ" như bản thiết kế: `getSectionEyebrow` đánh số theo `NUMBERED_SECTIONS`
    (`[...NAV_ITEMS, contact]`), menu vẫn 4 mục, Liên hệ vẫn là nút riêng trên header.
  - `Section` thêm `panelClassName?` (một khung bọc eyebrow + h2 + nội dung; không truyền thì không có thêm thẻ) và
    `title: ReactNode` (chỉ chứa chữ, để tô gradient "Let’s talk." / "Cùng nói chuyện."; tên vùng vẫn là cả câu).
  - Thẻ `CONTACT_PANEL_CLASS` = `CARD_CLASS` + `rounded-4xl` + **`bg-surface` đặc** dưới gradient `glow-teal/35 →
    glow-violet/35` (`bg-linear-135`). Tương phản đo ở điểm nhạt nhất của thẻ (`#133e3e`): chữ gradient h2 (violet,
    tối nhất) 5.93:1, phần trắng h2 9.63:1, chữ nút email trên teal 12.99:1, eyebrow teal 7.99:1, chữ muted 5.45:1,
    nút link 8.46:1 (hover 7.40:1), thông báo lỗi amber 6.79:1.
  - Email: link `mailto:` hiện địa chỉ (tên link = email, không mở thẻ mới) + nút "Copy email" / "Sao chép email".
    Vùng `<p role="status">` luôn trong DOM, hiện cả cho người nhìn: "Email copied" (icon `Copy` → `Check`) hoặc
    "Couldn’t copy…" (amber) khi bị từ chối. Sau 3 giây xoá chữ về rỗng (không gỡ phần tử), icon về `Copy`; bấm lại
    thì đếm lại 3 giây (`attemptId` mới mỗi lần). Tên nút cố định, không đổi theo trạng thái.
  - Không có Clipboard API (`!('clipboard' in navigator)`: trang http, trình duyệt cũ) → không render nút và vùng status;
    email vẫn là chữ để tự chọn. Không dùng `document.execCommand('copy')`.
  - LinkedIn, GitHub, Facebook (`CONTACT_LINKS` trong `contactLinks.ts`): mở thẻ mới, `rel="noopener noreferrer"`,
    chữ `sr-only` "(mở trong thẻ mới)", icon lucide **chung** (`BriefcaseBusiness`, `FolderGit2`, `UsersRound`). Tên
    thương hiệu không dịch. URL rỗng thì ẩn link; không còn link thì không render `<ul>`.
  - Bỏ nút Zalo của bản thiết kế. Footer giữ nguyên (thiết kế và footer hiện tại đều không có link mạng xã hội, nên
    không trùng lặp).
  - `App.tsx`: xoá `PLACEHOLDER_SECTIONS` / `BUILT_SECTION_IDS`, mọi section đã có component thật.
- **Lý do:** đánh số qua danh sách nên đổi thứ tự menu thì số vẫn đúng. Thẻ trong suốt sẽ để đốm sáng nền lọt qua, làm
  tương phản đổi theo vị trí cuộn; nền đặc cho một số đo cố định. Vùng status có sẵn trong DOM thì trình đọc màn hình mới
  đọc thay đổi; xoá chữ (không gỡ) để lần sao chép sau đọc lại. Đổi tên nút sẽ bị đọc hai lần cùng status. Nút sao chép
  luôn lỗi khi không có API thì vô ích. lucide-react 1.x không còn icon thương hiệu, và trang không dùng logo của công ty
  khác làm trang trí. Zalo gắn với số điện thoại (không công khai, xem mục số điện thoại).
- **Đã loại:** không có eyebrow cho contact; thêm "Liên hệ" vào menu; `title: string` + thêm prop riêng cho phần tô màu;
  thẻ `bg-surface/70` trong suốt như thẻ khác; nút sao chép đổi nhãn thành "Copied"; gỡ vùng status sau 3 giây; luôn hiện
  nút sao chép rồi báo lỗi; fallback `execCommand`; SVG logo thương hiệu tự vẽ; đưa link mạng xã hội xuống footer;
  `rounded-[32px]` (đã có `rounded-4xl`, `/review`).
- **Chấp nhận:** bấm sao chép lần hai trong 3 giây thì chữ status không đổi nên trình đọc màn hình không đọc lại (lần đầu
  đã đọc; không thêm logic xoá rồi đặt lại). Pane trình duyệt của Claude chặn ghi clipboard, nên nhánh thành công chỉ
  được kiểm tra bằng unit test.

## 2026-12-05 · Test fake timers với user-event: `setupFakeTimers()` (stub `jest`), không `shouldAdvanceTime`

- **Quyết định:** test cần đo thời gian chính xác dùng `setupFakeTimers()` trong `src/test/fakeTimers.ts`:
  `vi.useFakeTimers()` + `vi.stubGlobal('jest', { advanceTimersByTime: vi.advanceTimersByTime })` +
  `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`, dọn bằng `onTestFinished` (`unstubAllGlobals`,
  `useRealTimers`). Sau click mà kết quả đến từ promise thì `await act(async () => { await Promise.resolve(); })`, rồi đẩy
  đồng hồ trong `act()`.
- **Lý do:** sau mỗi thao tác user-event, `asyncWrapper` của `@testing-library/react` (`dist/pure.js`, "Drain microtask
  queue") chờ một `setTimeout(0)` và chỉ tự đẩy đồng hồ khi thấy Jest (`typeof jest !== 'undefined'`). Vitest không có
  `jest` nên đồng hồ giả đứng yên và click treo tới hết giờ (đã thử: 5 s timeout). Stub chỉ đẩy 0 ms nên mốc "2999 ms
  vẫn hiện, +1 ms thì rỗng" chính xác; đổi độ trễ trong code thành 2999 hoặc 3001 thì test đỏ. Chạy file 5 lần liên tiếp
  đều xanh.
- **Đã loại:** `vi.useFakeTimers({ shouldAdvanceTime: true })` (hết treo nhưng thời gian thật lọt vào đồng hồ giả, buộc
  phải chừa sai số rộng, người dùng yêu cầu bỏ); `fireEvent` (quy tắc dùng user-event); chép phần thiết lập vào từng test
  (dễ quên stub hoặc quên dọn).

## 2026-12-05 · Không render danh sách rỗng ở projects, experience, skills (cùng kiểu certifications / contact)

- **Quyết định:**
  - Lưới dự án, lưới kỹ năng, timeline `<ol>` (kèm đường dọc trang trí) và `<ul>` highlight của từng công việc chỉ render
    khi có mục. Không thêm dòng báo trống; h2 của section luôn hiện.
  - Thẻ học vấn / ngoại ngữ có danh sách rỗng: ẩn **cả thẻ** (kể cả h3). Cả hai rỗng thì `BackgroundCards` trả `null`.
    Còn một thẻ thì nó chiếm nửa trái của lưới `md:grid-cols-2` (giữ nguyên, như thẻ dự án cuối đứng một mình).
  - Dải tech (`TechMarquee`): `techStack` rỗng → `null` (không dải, không nút tạm dừng).
  - Thẻ dự án: dòng công nghệ (`<p>` ghép `techStack.join(' · ')`) chỉ render khi `techStack` có mục.
  - Mỗi trường hợp một test với `[]`; giả định dữ liệu assert ở đầu test; test ẩn thẻ đếm cả số list còn lại. Cả 9 test
    đỏ khi bỏ phần sửa trong component.
- **Lý do:** trình đọc màn hình đọc `<ul>` rỗng là "danh sách, 0 mục"; API Phase 3 có thể trả mảng rỗng. Tiêu đề "Học
  vấn" trên một thẻ trống không mang thông tin. Dải chạy trống kèm nút tạm dừng là nhiễu (WCAG 2.2.2 chỉ cần nút khi có
  nội dung chuyển động). `<p>` trống tạo khoảng trắng thừa trong thẻ.
- **Đã loại:** dòng "chưa có dữ liệu"; chỉ ẩn `<ul>` mà giữ h3 của thẻ; cho thẻ còn lại rộng hết hàng khi chỉ còn một
  thẻ (người dùng bỏ qua); bỏ luôn `<div>` bọc rỗng của experience khi cả ba danh sách rỗng (không ảnh hưởng hiển thị).

## 2026-12-06 · SEO: thẻ `<head>` sinh lúc build từ i18n + profile, URL tuyệt đối từ `VITE_SITE_URL`

- **Quyết định:**
  - Plugin Vite tự viết `apps/web/build/seoPlugin.ts` (không thư viện): `transformIndexHtml` chèn `<title>`, meta
    description, canonical, Open Graph (`og:image` 1200×630, `og:locale` `en_US` + alternate `vi_VN`),
    `twitter:card=summary_large_image` và JSON-LD `Person` vào `index.html` (chỉ trang chính, không chèn vào trang
    công cụ); `generateBundle` sinh `robots.txt` + `sitemap.xml` vào `dist/`. Hàm thuần trong `build/seoDocuments.ts`
    (có test).
  - Chữ lấy từ nhóm `meta` của `en.json` (title, description, `ogImageAlt`) và `profile.en.json`; crawler/mạng xã hội
    không chạy JS nên luôn thấy bản tiếng Anh. Lúc chạy, `src/i18n/documentMeta.ts` (gọi trong `languageChanged`) đổi
    `<html lang>`, `document.title` và meta description theo ngôn ngữ.
  - JSON-LD `Person`: `name`, `alternateName`, `url`, `image` (avatar), `jobTitle` + `worksFor` từ công việc có
    `endDate: null` đầu tiên, `knowsAbout` = `techStack`, `sameAs` = LinkedIn/GitHub/Facebook khác rỗng. Không email,
    không số điện thoại. Ký tự `<` trong JSON được thay bằng chuỗi escape `\u003c` (`serializeJsonLd` trong
    `seoDocuments.ts`), để dữ liệu không đóng được thẻ `<script>`.
  - `VITE_SITE_URL` (chỉ origin, `parseSiteUrl` trả về có `/` cuối): kiểm tra lúc `vite build` và mỗi khi plugin tạo
    trang (`vite dev`), không vào bundle nên không có trong `config.ts`. `parseLearnUrl` tổng quát thành
    `parseEnvUrl(tên biến, giá trị)` cho cả hai biến. CI đặt `VITE_SITE_URL: https://nhatquan.dev`.
  - `build/` chỉ được đọc thẳng `content/data` (ngoại lệ ESLint); `src/` không import gì từ `build/`.
  - Sitemap một URL, không `lastmod` (ngày build không phải ngày nội dung đổi).
- **Lý do:** một nguồn cho mỗi chữ (i18n, profile) thay vì chép vào `index.html`; URL tuyệt đối chỉ đến từ biến build
  (đổi tên miền hoặc build bản thử cổng 4173 không phải sửa code). Trang chỉ một URL nên plugin sitemap/SEO bên
  ngoài là thừa.
- **Đã loại:** `vite-plugin-sitemap`, `react-helmet` (đổi `<head>` bằng JS – crawler mạng xã hội không thấy); viết
  tay meta trong `index.html` (lặp chữ của `en.json`, URL viết cứng); `twitter:title/description/image` riêng (X đọc
  `og:*`); `favicon.ico` (đã có `<link rel="icon">` SVG).

## 2026-12-06 · Không làm hreflang

- **Quyết định:** không có thẻ `<link rel="alternate" hreflang>`.
- **Lý do:** trang có một URL phục vụ cả hai ngôn ngữ (chọn bằng localStorage, mặc định `en`). hreflang yêu cầu mỗi
  ngôn ngữ một URL riêng; trỏ cả `en` và `vi` về cùng một URL là sai chuẩn và Google bỏ qua. Google index bản tiếng Anh
  (bản có trong HTML lúc tải).
- **Xem lại khi:** có URL theo ngôn ngữ (`/vi/`, `?lang=vi`) – cùng điều kiện với mục "Tự đọc localStorage…".

## 2026-12-06 · Favicon vẽ bằng path; ảnh OG + icon PNG vẽ bằng công cụ canvas trong repo (`build/og-image/`)

- **Quyết định:**
  - `public/favicon.svg`: ô bo góc nền `#0b0f14`, monogram **NQ** (Nhật Quân) dạng nét (nét 5/64) màu teal, chỉ `<path>` (đổi từ
    chữ Q ngày 2026-12-06, xem mục "Tên miền nhatquan.dev"). Đã xem ở 16/32/64px: 32px đọc rõ, 16px vẫn nhận ra.
    Comment trong SVG không được chứa `--` (XML cấm, ảnh không giải mã được).
  - `apps/web/build/og-image/` (commit, theo yêu cầu người dùng): `index.html` + `drawImages.ts` vẽ `og-image.jpg`
    (1200×630, JPEG 0.88 ≈ 90 KB) và `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png` (vẽ từ
    `favicon.svg`, nền đặc). Nội dung lấy từ `profile.en.json` + avatar, tên miền từ `VITE_SITE_URL` (sửa được trên
    trang). Font qua `@fontsource`, chờ `document.fonts.load` trước khi vẽ.
  - Lưu file: nút "Save all to apps/web/public/" gọi endpoint `/__image-tool/save` của `build/imageToolPlugin.ts`
    (`apply: 'serve'`, chỉ có khi `vite dev`, chỉ nhận 4 tên file trong `imageFiles.ts`, tối đa 5 MB); hoặc tải từng
    file bằng link "Download".
  - `site.webmanifest` tối thiểu (`display: browser`, icon 192/512), `theme-color` `#0b0f14`.
- **Cách chạy lại** (đổi tên/chức danh/tech, avatar, tên miền hoặc favicon): `pnpm --filter web dev` → mở
  `http://localhost:5173/build/og-image/` → kiểm tra ảnh → "Save all…" → build lại. Chi tiết: `build/og-image/README.md`.
  Sau deploy: Facebook Sharing Debugger / LinkedIn Post Inspector để xoá cache ảnh cũ.
- **Lý do:** không có công cụ thì lần sau phải làm lại từ đầu. Canvas trong trình duyệt dùng đúng font và màu của trang,
  không cần thêm thư viện (sharp, ImageMagick, Playwright). Ảnh OG có ảnh chụp nên PNG ~900 KB, JPEG nhẹ hơn 10 lần.
  `image.decode()` không trả kết quả với ảnh đã cache trong pane của Claude → chờ sự kiện `load`.
- **Đã loại:** script vẽ để ngoài repo; ảnh OG PNG; ảnh OG không có ảnh đại diện; `<text>` trong favicon (font khác
  nhau trên mỗi máy); xuất base64 qua console rồi giải mã bằng shell (nút lưu đơn giản hơn).

## 2026-12-06 · Lighthouse mobile trước/sau task 12a: không cần sửa LCP

- **Cách đo:** `pnpm dlx lighthouse` (không thêm vào `package.json`) với Edge headless (`CHROME_PATH`, `--port` cố định,
  `--user-data-dir` riêng – để mặc định thì lỗi "waiting for dynamic debugging port"), `--form-factor=mobile`, bản build
  qua `vite preview` cổng 4173, 3 lần lấy trung vị.
- **Kết quả** (Performance / Accessibility / Best Practices / SEO):
  - Trước (`main`): 99 / 100 / 100 / 83 – SEO thiếu meta description, `robots.txt` (trả `index.html`).
  - Sau: 96 / 100 / 100 / 100 (Performance 82 / 99 / 96; lần 82 do TBT 730 ms khi máy bận, LCP vẫn 0.8 s).
  - LCP 0.8 s cả trước lẫn sau; phần tử LCP Lighthouse chọn là logo header, vì `<h1>` và avatar bắt đầu ở
    `opacity: 0` (fade-up).
  - Sau khi nén avatar 800×800 (134 KB) xuống 720×720 (62 KB): LCP vẫn 0.8 s (6 lần đo). Performance 80–82 vì TBT
    740–950 ms, nhưng `benchmarkIndex` của máy lúc đó chỉ 932 (lần đo "sau" ở trên: 1791), mọi nhóm việc trên main
    thread tăng gấp đôi như nhau → do máy bận, bundle JS không đổi.
- **Quyết định:** Performance ≥ 90 nên chưa preload avatar, chưa bỏ fade-up.
- **Xem lại khi:** đo trên tên miền thật (mạng, CDN) hoặc task 12b thêm animation khi cuộn; LCP thật của người dùng có
  thể muộn hơn 0.8 s vì h1/avatar hiện sau fade-up. → Đã đo trên tên miền thật 2026-12-06 (Lantern), xem mục
  "Hosting"; số devtools trên production chưa đo.

## 2026-12-06 · Tên miền nhatquan.dev, thương hiệu `<nhatquan.dev />`, icon NQ

- **Quyết định:**
  - Tên miền chốt: trang chính `nhatquan.dev`, trang luyện tiếng Anh `learn.nhatquan.dev` (Phase 3–4 theo cùng mẫu:
    `learn-api.`, `admin.`). Thay mọi chỗ `xxx.com` trong CLAUDE.md, docs, rules và CI (`VITE_SITE_URL`,
    `VITE_LEARN_URL`). Code vẫn không viết cứng tên miền: URL chỉ đến từ biến build (`.env.example` do người dùng sửa).
  - Thương hiệu hiển thị đổi từ `quan.dev` sang `nhatquan.dev`, giữ dạng logo `<… />`: header, `og:site_name`,
    `site.webmanifest`, logo trên ảnh OG. 4 chỗ này ghi chú chéo trong comment của `SITE_NAME` (`build/seoDocuments.ts`).
  - Favicon và icon PNG: monogram **NQ** (xem mục favicon ở trên), ảnh OG vẽ lại với avatar mới và tên miền thật.
- **Lý do:** tên miền đã mua/chốt nên ảnh OG, CI và tài liệu phải in đúng; giữ dạng `<… />` cho đồng bộ với thiết kế.
  NQ ở 32px vẫn đọc rõ nên không cần bản đậm hơn.
- **Đã loại:** logo chữ thay cho `<nhatquan.dev />` trên header (người dùng chọn giữ dạng cũ); monogram QD (người dùng đổi sang NQ – viết tắt của Nhật Quân, thống nhất với tên); subdomain
  `learning.` (người dùng chốt `learn.`).

## 2026-12-06 · Công cụ vẽ ảnh: chỉ lưu khi vẽ xong không lỗi, endpoint lưu kiểm tra `Origin` (sau `/review`)

- **Quyết định:**
  - Logic trang tách ra `build/og-image/imageToolPage.ts` (`mountImageTool`), có test jsdom. Nút Save từ chối lưu
    ("Nothing saved: <lỗi>") khi lần vẽ cuối lỗi (thiếu `VITE_SITE_URL`, avatar không tải được) hoặc chưa vẽ; ô URL và
    nút Save bị `disabled` trong lúc vẽ hoặc lưu.
  - `build/imageToolPlugin.ts`: header `Origin` phải cùng host với dev server, khác thì 403 (`isSameOrigin`, có test);
    body vượt 5 MB thì dừng đọc ngay (`request.destroy()`, 413), có `request.on('error')`.
  - Sau `/review` lần 2: thêm `isLocalRequest` – địa chỉ socket phải là loopback và Host phải là `localhost` /
    `127.0.0.1` / `[::1]`, sai thì 403. Middleware chạy trước kiểm tra host của Vite, nên `vite --host` (máy khác trong
    mạng) hoặc DNS rebinding (`evil.com` trỏ về 127.0.0.1, Origin và Host khớp nhau) đều lọt qua nếu chỉ so Origin.
    Body rỗng → 400; byte đầu không khớp đuôi file (JPEG `FF D8 FF`, PNG `89 50 4E 47`) → 415; 413 gửi xong mới đóng
    kết nối (`response.once('finish', …)`), để trang thấy thông báo thay vì "Failed to fetch". `handleSave` có test
    với server `node:http` thật (200, 403, 400, 413, 415).
  - `parseSiteUrl` trả `${url.origin}/` thay vì `href`: bỏ `?`/`#` rỗng và `user:pass@`.
- **Lý do:** trước đó lỗi vẽ bị nuốt trong `catch` nên Save vẫn ghi 4 khung trống 300×150 đè ảnh thật. Endpoint ghi
  file không kiểm tra nguồn thì mọi trang web đang mở có thể POST tới (Blob không có Content-Type không cần CORS
  preflight), giống form POST thiếu `[ValidateAntiForgeryToken]` bên ASP.NET.
- **Đã loại:** token chống giả mạo riêng (Origin là đủ cho endpoint chỉ chạy lúc dev); khoá cả nút Save khi vẽ lỗi
  (người dùng muốn bấm vẫn được báo lý do).

## 2026-12-06 · Hiện dần khi cuộn (task 12b): `Reveal` + chunk lazy `RevealMotion` (`LazyMotion strict`), đo Lighthouse trước/sau

- **Quyết định:**
  - Cài `motion@^15.0.1` (bản `latest` trên npm ngày 2026-12-06, peer `react`/`react-dom` `^18 || ^19`).
  - Hiệu ứng: mờ dần + trồi lên 24px khi 20% phần tử vào màn hình, chạy một lần (`once`), 0.6 s, cùng đường cong với
    fade-up của hero; `order` trễ 80 ms mỗi bước, tối đa 3 bước. Chỉ animate `opacity` và `transform` (không đổi bố
    cục → CLS 0).
  - Phạm vi: khối tiêu đề trong `Section` (cả 5 section) + thẻ Skills, timeline + 2 thẻ học vấn/ngoại ngữ, thẻ Projects,
    thẻ Certifications, khối nội dung Contact. Không áp dụng cho hero, dải tech, header, footer, nền, khung xương.
  - Tách hai nửa để Motion không nằm trong chunk JS đầu trang:
    - `components/ui/Reveal.tsx` (chunk chính): chỉ import `useReducedMotion` (vài trăm byte). Giảm chuyển động → `div`/
      `li` thường, không style Motion. Không giảm chuyển động → `<Suspense>` với phần tử tạm cùng class, `data-reveal`,
      style ẩn (`opacity: 0; transform: translateY(24px)`), rồi `React.lazy` nạp nửa động.
    - `components/ui/RevealMotion.tsx` (chunk `RevealMotion`, 32.87 kB gzip, tải sau lần render đầu): `m.div`/`m.li`
      bọc trong `<LazyMotion features={domAnimation} strict>` – **mỗi `Reveal` một LazyMotion** (chỉ là context, không
      thêm DOM). Khi nửa động tới, React thay phần tử tạm bằng phần tử của Motion: con bên trong mount lại một lần,
      ngay sau khi tải trang.
  - `strict` ném lỗi khi có `motion.*` bên trong (kể cả con của `Reveal`), **nhưng chỉ ngoài production** (`invariant`
    của Motion là no-op khi `NODE_ENV === 'production'`), nên ESLint `no-restricted-imports` chặn thêm `motion` từ
    `motion/react`, `motion/react-client` và `framer-motion` → lỗi ngay ở `pnpm lint`/CI. ESLint cũng chặn import
    `m`, `LazyMotion`, `domAnimation`, `domMax` ở mọi file trừ `RevealMotion.tsx` (block riêng; hàm
    `restrictedImports()` dựng lại đủ options vì block theo file thay **toàn bộ** options, kể cả pattern
    `content/data`): import tĩnh các tên đó ở file khác đưa ~13 kB gzip trở lại chunk đầu trang.
  - In CV: `@media print { [data-reveal] { opacity: 1 !important; transform: none !important } }` – phần chưa cuộn tới
    vẫn giữ style ẩn inline.
  - Chunk `RevealMotion` tải lỗi (mạng chập chờn, deploy mới đổi tên file): hàm nạp của `React.lazy` bắt lỗi và trả về
    `StillElement` (phần tử thường, không style) → nội dung hiện ngay, không animation. **Không ném lại**: ném lại thì
    `React.lazy` đẩy lỗi lên cây React (không có error boundary → hỏng trang) và để lại Promise bị reject.
  - Chunk treo (request không lỗi cũng không xong, mạng di động chập chờn): `Promise.race` giữa `import()` và hẹn giờ
    `REVEAL_CHUNK_TIMEOUT_MS` = **4000 ms** (tính từ lần render `Reveal` đầu tiên) → quá hạn thì cũng trả
    `StillElement`. Không có hẹn giờ thì mọi nội dung dưới hero nằm ở `opacity: 0` tới khi trình duyệt bỏ request,
    và phần tử tạm vẫn nhận focus khi bấm Tab (focus vào link không nhìn thấy). `Promise.race` đã gắn handler cho
    `import()` nên chunk lỗi sau khi quá hạn không thành unhandled rejection.
  - **Sau khi lỗi hoặc quá hạn, cả phiên (tới khi tải lại trang) không có animation**: `React.lazy` giữ kết quả đầu
    tiên cho mọi `Reveal`, kể cả khi chunk tới muộn sau đó. Chấp nhận: nội dung hiện đủ là điều quan trọng, animation
    chỉ là trang trí.
- **Lịch sử (sau `/review` và yêu cầu giảm chunk chính):**
  - Bản đầu: `app/MotionProvider.tsx` bọc cả app trong `<LazyMotion features={loadMotionFeatures} strict>`, `domAnimation`
    ở chunk `motionFeatures` riêng. `Reveal` import tĩnh `m` → chunk chính 111.13 → 124.81 kB gzip (+13.7 kB).
  - Phân tích bằng sourcemap (build tạm `--sourcemap`, quy byte về file nguồn, không cài plugin): Motion trong chunk chính
    ≈ 35.5 kB raw / ~13 kB gzip – `motion-dom` (`VisualElement`, `MotionValue`, `MotionNode`, frameloop) + lõi
    `framer-motion/motion`. Nguồn: `Reveal` import tĩnh `m`. Tách `m` ra chunk lazy còn 119.38 kB: ~7 kB còn lại do
    chính `LazyMotion` ở gốc app (`loadFeatures` kéo cả module `VisualElement`). LazyMotion phải là tổ tiên của `m.*`,
    và đổi cấu trúc gốc app sau khi tải sẽ mount lại cả trang → chuyển LazyMotion vào chunk `RevealMotion`.
  - Sau `/review` bản đầu có `loadMotionFeatures` bắt lỗi chunk `motionFeatures`, đặt `data-motion-failed` lên `<html>`
    và trả Promise không bao giờ kết thúc (không trả được "bundle rỗng" vì `FeatureBundle` cần `renderer` nằm trong chunk
    lỗi), kèm luật CSS `[data-motion-failed] [data-reveal]`. Bản hiện tại không còn chunk `motionFeatures` (features nạp
    đồng bộ trong `RevealMotion`) nên bỏ cả hàm, cờ và luật CSS đó; lỗi tải chỉ còn ở một chỗ (`React.lazy`).
- **Test:**
  - `src/test/setup.ts` cài `matchMedia` giả và mặc định **giảm chuyển động** trước mỗi test, nên test component thấy
    nội dung ngay, không tải chunk lazy, không cần `IntersectionObserver` (jsdom không có, Motion tạo ngay khi mount).
  - `Reveal.test.tsx`: tắt giảm chuyển động, `stubIntersectionObserver()`, `MotionGlobalConfig.skipAnimations`; kiểm tra
    phần tử tạm (ẩn, `data-reveal`) → phần tử Motion (node mới, tìm lại) → cuộn tới thì `opacity 1`, `transform none`.
    `strict` kiểm tra trực tiếp trên `RevealMotion` (render đồng bộ, `toThrow(/LazyMotion/)`).
  - Chunk lỗi: `vi.resetModules()` + `vi.doMock('./RevealMotion', () => { throw … })` + import lại `Reveal` (React.lazy
    lưu kết quả theo module). Đã thử cho hàm nạp ném lại lỗi: test đỏ **và** Vitest báo "Unhandled Errors" – khác bản
    đầu, nơi LazyMotion 15.0.1 tự gắn `noop` cho nhánh lỗi nên test render không bắt được việc ném lại.
  - Chunk treo: `setupFakeTimers()` + `vi.doMock('./RevealMotion', () => new Promise(() => undefined))`; ở 3999 ms vẫn
    là phần tử tạm (ẩn), +1 ms thì thành phần tử thường. Đã thử bỏ `Promise.race` (chỉ chờ `import()`): test đỏ.
  - `stubIntersectionObserver()` **giữ danh sách observer suốt file test**: Motion tạo một IntersectionObserver cho mỗi
    bộ options và giữ nó theo `document` (`WeakMap` trong `viewport/observers` của framer-motion, không bao giờ
    `disconnect`), jsdom giữ một `document` cho cả file → từ test thứ hai Motion dùng lại observer cũ. Bản đầu xoá
    danh sách sau mỗi test: test thứ hai gọi `scrollIntoView` báo "No IntersectionObserver is watching this element
    yet" (đã kiểm tra bằng test `li`, nay cũng cuộn tới và kiểm tra `opacity 1`).
  - jsdom không nạp `src/styles/index.css`, nên luật in chỉ kiểm tra được trên trình duyệt.
- **Đo Lighthouse mobile – chunk JS chính (gzip):** main 111.13 kB → bản đầu 124.81 → tách `m` 119.38 → hiện tại
  **111.36 kB** (+0.23 kB so với main: `useReducedMotion` + `React.lazy`/`Suspense` + chunk `rolldown-runtime` 0.35 kB).
  Sau khi thêm hẹn giờ 4 s (review lần 2): **111.44 kB** (+0.08 kB). Lighthouse dưới đây đo trước khi thêm hẹn giờ.
- **Lighthouse mô phỏng (Lantern, mặc định)** – bản đầu, cách đo như mục 12a, `VITE_SITE_URL=http://localhost:4173`:
  - Trước (`c777378`, 3 lần): 100 / 100 / 100 / 100, LCP 0.8 s, CLS 0, TBT trung vị 70 ms, `benchmarkIndex` 1443–1641.
  - Sau (6 lần): Performance trung vị 99 (93–100); CLS 0; TBT trung vị 85 ms. LCP/FCP mô phỏng 0.8 s ở 4/6 lần,
    **1.6 s ở 2/6 lần**.
  - 2 lần 1.6 s **không do máy bận**: `benchmarkIndex` 1777 và 1432 (các lần 0.8 s: 1313–1616); cùng danh sách request
    bắt đầu trước FCP với các lần 0.8 s; FCP thật 372 và 273 ms (các lần khác 288–410 ms); tổng task main thread trước
    FCP 274 và 192 ms (khác: 179–313 ms). **Không do reveal**: phần tử LCP là chữ trong hero (không dùng `Reveal`).
    Lantern không ghi đồ thị phụ thuộc vào JSON nên không chỉ ra được nút nào làm FCP mô phỏng nhân đôi; vì số mô phỏng
    dao động hai mức như vậy, đo lại bằng throttling thật ở dưới.
- **Lighthouse throttling thật** (`--throttling-method=devtools`: DevTools áp RTT 150 ms, 1.6 Mbps, CPU chậm 4×, số đo
  là đo thật, không mô phỏng; Lighthouse 13.7.0, Edge headless, mobile, 3 lần mỗi bản; build `c777378` từ git worktree
  tạm, bản sau là bản hiện tại):

  | | Performance | LCP | FCP | CLS | TBT | chunk chính gzip |
  |---|---|---|---|---|---|---|
  | Trước (`c777378`) | 66 / 68 / 69 | 5.4 / 5.3 / 5.2 s | 2.8 / 2.6 / 2.5 s | 0 | 380 / 320 / 310 ms | 111.13 kB |
  | Sau | 66 / 69 / 70 | 5.5 / 5.2 / 5.2 s | 2.8 / 2.5 / 2.6 s | 0 | 330 / 330 / 270 ms | 111.36 kB |

  - Trung vị trước → sau: Performance 68 → 69, LCP 5.3 → 5.2 s, CLS 0 → 0, TBT 320 → 330 ms – không khác biệt đo được.
  - Phần tử LCP cả hai bản: `p.font-mono` "Software Engineer @ FPT Software" trong hero; ~4.7 s là "element render
    delay": chờ chunk chính (xong ~1.9 s) → `profile.en` (import động, xong ~3.9–4.2 s) → render + fade-up 0.35 s.
    Chunk `RevealMotion` tải ~2.1–3.0 s, song song, không làm `profile.en` xong muộn hơn.
- **Kiểm tra trình duyệt** (bản hiện tại, build `vite preview`; Edge headless qua CDP vì pane của Claude bị ẩn nên
  không render frame – `--disable-renderer-backgrounding` + `Page.startScreencast` để render đều ~60 frame/giây):
  - 375/1024/1280/1440 × EN/VI: không có thanh cuộn ngang, không phần tử reveal nào ở màn hình đầu, cuộn hết trang thì
    21/21 phần tử hiện (`opacity 1`, `transform none`), console sạch; chunk `RevealMotion` tải xong ~100 ms sau khi
    trang bắt đầu tải (máy local).
  - Độ trễ: cuộn từng phần tử ra giữa màn hình (tìm lại node mỗi frame vì phần tử được thay), ở 1440/1024/375px:
    opacity bắt đầu tăng sau tối đa 20 / 20 / 133 ms, xong sau tối đa 484 / 484 / 583 ms (0.6 s + trễ `order`).
    Lần quét cuộn từng bước 400px có vài phần tử vẫn `0.001` lúc đo sau 900 ms (vd thẻ certifications ở 1440px) nhưng
    đều hiện khi cuộn tiếp; đo riêng từng phần tử như trên thì không phần tử nào chậm hơn 583 ms.
  - Giảm chuyển động (`Emulation.setEmulatedMedia`): 0 phần tử `data-reveal` và **không tải** chunk `RevealMotion`.
  - Media print: 21/21 phần tử in được.
  - Hover cùng lúc với reveal (chuột thật qua `Input.dispatchMouseEvent`): `translate` của hover và `transform` của
    Motion là hai thuộc tính riêng nên cộng dồn (24 + 8 = 32px); giữ chuột: bước lớn nhất 2.44 px/frame, không đổi
    chiều, cuối cùng ở −32 px; rời chuột giữa chừng: bước lớn nhất 3.04 px/frame, vị trí cuối đúng.
  - Chặn chunk `RevealMotion` (`Network.setBlockedURLs`): hàm nạp trả `StillElement` → 0 phần tử `data-reveal`, mọi
    nội dung hiện như phần tử thường, console không có lỗi nào (không "Uncaught (in promise)").
- **Lý do:** cuộn cần biết vị trí phần tử → JS (Motion, theo quyết định animation 2026-12-05). Đưa toàn bộ Motion (trừ
  `useReducedMotion`) vào chunk lazy giữ chunk đầu trang như trước task. Hero không dùng `Reveal` để không có gì ở màn
  hình đầu chờ JS hoặc chờ cuộn.
- **Đã loại:** `motion.*` thường (cả bộ tính năng vào chunk đầu); `m` + `LazyMotion` ở gốc app (+13.7 kB chunk đầu, xem
  lịch sử); chỉ tách `m` (+8.25 kB còn lại do LazyMotion ở gốc); `MotionConfig reducedMotion="user"` (vẫn chạy opacity
  khi giảm chuyển động); stagger theo cha (`staggerChildren`) – lưới dài trên điện thoại sẽ chạy cả thẻ còn ở ngoài
  màn hình; CSS `animation-timeline: view()` (đã loại ở task 7).
- **Xem lại khi:**
  - LCP thật 5.2 s dưới throttling devtools là **chuyện có từ trước task này**: chuỗi chunk chính → `profile.en` →
    render hero. Trước khi deploy/đo tên miền thật: cân nhắc `modulepreload` cho chunk profile của ngôn ngữ mặc định
    hoặc đưa nội dung hero vào chunk chính.
  - `useReducedMotion()` của Motion chỉ đọc lúc phần tử mount (`useState`, có `TODO` trong mã Motion), không cập nhật
    khi người dùng đổi cài đặt lúc trang đang mở: phần chưa cuộn tới vẫn trồi lên 24px. Nếu cần theo thời gian thực
    thì viết hook riêng bằng `useSyncExternalStore` + `matchMedia('(prefers-reduced-motion: reduce)')`.

## 2026-12-06 · Playwright e2e + axe (task 14, PR #35): Chromium headless shell, 8 test trên bản build, axe chặn `serious`/`critical`

- **Quyết định:**
  - Cài `@playwright/test@^1.65.2` (bộ chạy e2e, `expect` tự chờ, `webServer`, trace) và `@axe-core/playwright@^4.14.1`
    (chạy `axe-core` 4.14.1 trên trang Playwright) – bản `latest` trên npm ngày 2026-12-06, devDependency của `apps/web`.
  - Trình duyệt: Chromium Headless Shell của Playwright (`playwright install --only-shell chromium`, Chromium 159),
    cùng bản trên máy và CI. Tải ~124 MB (Windows) / ~126 MB (Linux); bản Chrome đầy đủ ~207 MB không cần vì chỉ chạy
    headless.
  - Test đặt trong `apps/web/e2e/` (không ở gốc repo như kế hoạch ban đầu), cấu hình `apps/web/playwright.config.ts`,
    `tsconfig.e2e.json` trong references của `tsconfig.json`. Lệnh `pnpm --filter web test:e2e`; `pnpm e2e` ở gốc là
    lối tắt.
  - Server: `pnpm exec vite build && pnpm exec vite preview --port 4174 --strictPort` (`pnpm exec` để chạy được cả khi
    PATH không có `node_modules/.bin`, vd extension VS Code), `reuseExistingServer: false`. Biến `VITE_*` lấy từ
    `.env.local` (máy) hoặc `env:` cấp workflow (CI, dùng chung cho job `web` và `e2e`).
  - 8 test, 1 project Chromium desktop (1280×720): tải trang (1 h1, thứ tự section, không lỗi console), menu header
    cuộn tới section (đỉnh section = `scroll-padding-top`, header không che), đổi ngôn ngữ (lang/title/description),
    dải tech: nút tạm dừng + rê chuột lên chữ thì dừng, rời thì chạy (`animationPlayState`), axe cả trang EN và VI
    (mỗi ngôn ngữ một test), axe riêng dải tech khi **không** giảm chuyển động. `retries: 0`, không screenshot, trace
    khi lỗi. Kế hoạch đầu là tối đa 5 test; tăng lên sau `/review` (dừng khi rê chuột, tách axe theo ngôn ngữ, quét nút
    Tạm dừng).
  - **Axe:** tag WCAG 2.1 A + AA. Lỗi `serious`/`critical` làm test đỏ; `minor`/`moderate` ghi thành annotation
    `warning` trong HTML report, kết quả đầy đủ đính kèm `axe-<tên lần quét>.json`.
  - Dừng khi rê chuột chỉ có trong CSS (`motion-safe:hover:` trên track): jsdom không áp class Tailwind nên test unit
    không kiểm tra được, chỉ e2e làm được. `locator.hover()` chờ phần tử đứng yên (track không bao giờ đứng yên) → test
    dùng `page.mouse.move` tới phần bên trái dải (nút Tạm dừng che đầu bên phải), ngang hàng nút.
  - Quét riêng dải tech không giảm chuyển động: khi giảm chuyển động nút Tạm dừng bị ẩn, lần quét cả trang không thấy
    nó. Selector `#top + div` (dải không có id/landmark) – test kiểm tra nút nằm trong vùng đó trước khi quét.
  - CI: job `E2E – Playwright + axe` chạy sau job `web` (`needs`), cache `~/.cache/ms-playwright` theo phiên bản
    Playwright (`actions/cache@v6`, v6.1.0 là bản Latest trên Marketplace ngày 2026-12-06), cache trúng thì chỉ chạy
    `install-deps` (gói apt không cache được); lỗi thì tải lên `playwright-report/` + `test-results/` (7 ngày,
    `upload-artifact@v7`, Latest v7.0.2).
  - Sửa nhãn nút ngôn ngữ do axe tìm ra (`label-content-name-mismatch`, mức `serious`, WCAG 2.5.3 Label in Name): tên
    đọc là `English`/`Tiếng Việt` trong khi chữ hiển thị là `EN`/`VI` → đổi thành `EN (English)` / `VI (Tiếng Việt)`
    (bắt đầu bằng chữ hiển thị, người dùng điều khiển bằng giọng nói nói "click EN" vẫn bấm được).
  - Kết quả cục bộ: 8/8 xanh, chạy lặp `--repeat-each=3` 24/24 xanh; axe (cả trang EN, VI và dải tech có chuyển
    động) không còn vi phạm nào ở cả 4 mức.
- **Lý do:**
  - Axe chặn `serious`/`critical`: đó là lỗi làm người dùng công nghệ hỗ trợ không dùng được trang (tương phản, tên
    nút, nhãn). `minor`/`moderate` có nhiều mục mang tính khuyến nghị hoặc dễ báo nhầm theo bối cảnh; làm đỏ CI vì
    chúng dễ khiến phải tắt rule hoặc sửa vội. Vẫn hiện trong report để xem và sửa có chủ đích.
  - E2E trong `apps/web`: thư viện và tsconfig/ESLint của app áp dụng luôn; Phase 2 có `apps/learn/e2e` riêng.
  - Cổng 4174: 4173 là `web-preview` (`.claude/launch.json`), có thể còn tiến trình preview cũ giữ cổng → test nhầm
    bản build cũ. `--strictPort` + không dùng lại server để lỗi rõ ràng.
  - Bản build thay vì dev server: giống trang thật (chunk lazy, meta sinh lúc build).
- **Đã loại:** Edge có sẵn trên máy (`channel: 'msedge'`, không phải tải) – khác phiên bản với Chromium trên CI;
  chặn mọi mức axe – xem lý do trên; test điện thoại + nhiều trình duyệt – giữ CI nhanh, giao diện hẹp đã đo tay
  (testing.md); kiểm tra reveal và sao chép email ở e2e – đã có test unit; link "Luyện tiếng Anh" mở đúng địa chỉ –
  `Header.test.tsx` đã kiểm tra `href` (lấy từ `VITE_LEARN_URL` qua `test.env`), `target="_blank"` và `rel`; e2e chỉ
  thêm được việc mở tab mới tới tên miền ngoài (learn.nhatquan.dev chưa có, test sẽ phụ thuộc mạng).
- **Xem lại khi:**
  - Check `E2E – Playwright + axe` đã thêm vào ruleset `protect-main` ngày 2026-12-06 (sau lần chạy xanh đầu tiên
    trên PR #35).
  - Thêm trang/route hoặc app thứ hai có e2e → cân nhắc nhiều project hoặc kích thước điện thoại.
  - E2E chập chờn cục bộ (2026-12-06, PR #38, khi máy bận: đỏ 5/8 không có trace, rồi 3/8 có trace cho thấy renderer
    đói CPU; mỗi lần chạy lại 8/8): người dùng chốt **giữ nguyên test**, không nới timeout, không thêm `retries`.
    Lặp lại → đọc `test-results/` trước khi chạy lại (chi tiết: HANDOFF "Còn treo"). Nếu xảy ra cả trên CI → cân
    nhắc giảm `workers`.

## 2026-12-06 · `VITE_LEARN_URL` tuỳ chọn: trống thì ẩn link "Practice English" (task 15)

- **Quyết định:** `learn.nhatquan.dev` chưa có bản ghi DNS tới Phase 2, nên bản production để `VITE_LEARN_URL`
  **trống** và Header không render mục `<li>` của link (cả menu desktop lẫn mobile).
  - `parseOptionalEnvUrl` (`src/lib/parseEnvUrl.ts`): thiếu hoặc chỉ có khoảng trắng → `null`; có giá trị thì kiểm tra
    như `parseEnvUrl` (URL tuyệt đối `http(s)`, sai thì báo lỗi). Dùng ở `vite.config.ts` (lúc build) và
    `src/lib/config.ts` (`LEARN_URL: string | null`).
  - Test: `Header.test.tsx` đổi `LEARN_URL` qua `vi.mock` có getter (giá trị đọc mỗi lần render); `config.test.ts`
    kiểm tra biến trống → `null` bằng `vi.stubEnv` + `vi.resetModules()`.
  - CI vẫn đặt `VITE_LEARN_URL` để test unit/e2e chạy cả trường hợp có link. Chỉ Cloudflare Pages để trống.
  - Phase 2: đặt `VITE_LEARN_URL=https://learn.nhatquan.dev` trên Cloudflare rồi build lại, không sửa code.
- **Lý do:** không có DNS thì người bấm gặp lỗi "không tìm thấy trang web", tệ hơn trang 404. Ẩn bằng biến môi
  trường thay vì cờ trong code: bật lại chỉ cần đổi cấu hình hosting. Vẫn kiểm tra giá trị đã đặt để lỗi gõ sai không
  âm thầm ẩn link.
- **Đã loại:** giữ link và chấp nhận lỗi tới Phase 2; hằng số bật/tắt trong code (phải sửa code + PR để bật lại);
  trỏ tạm link về trang khác (người dùng chọn ẩn).

## 2026-12-06 · Hosting: Cloudflare Pages, tự build từ `main` (task 15)

- **Quyết định:**
  - Cloudflare Pages nối Git, nhánh production `main`. **Branch control: preview = None** (không build nhánh khác/PR).
  - Build command: `pnpm install --frozen-lockfile && pnpm --filter web build`. Output: `apps/web/dist`. Root
    directory: gốc repo. Framework preset: None.
  - Biến môi trường (Production): `VITE_SITE_URL=https://nhatquan.dev`, **không tạo** `VITE_LEARN_URL` (mục trên; trên Pages không có `.env.local` nên thiếu biến = ẩn link),
    `NODE_VERSION=22`, `PNPM_VERSION=12.26.0` (khớp `packageManager`), `SKIP_DEPENDENCY_INSTALL=1`.
    - Đã kiểm chứng trên trang Build image của Cloudflare (sửa ngày 2026-11-28): build image v3 mặc định Node 22.x
      nhưng **pnpm 10.11.1**; v3 không đọc phiên bản pnpm từ `pnpm-lock.yaml` hay `engines`, trang không nói gì về
      `packageManager` → phải đặt `PNPM_VERSION`. `SKIP_DEPENDENCY_INSTALL=1` tắt bước cài tự động để chỉ chạy
      `pnpm install --frozen-lockfile` của build command (lockfile lệch thì build dừng, giống CI).
  - Tên miền: `nhatquan.dev` gắn qua Custom domains của project (DNS cùng tài khoản Cloudflare, Cloudflare tự tạo bản
    ghi). Không đụng `learn.` hay subdomain khác. Không bật Web Analytics/tracking.
  - CI (GitHub Actions) vẫn là cổng chặn: `main` chỉ nhận PR đã xanh (ruleset `protect-main`), Cloudflare build độc lập
    sau khi merge.
- **Lý do:** trang tĩnh (Vite build), DNS đã ở Cloudflare (free) nên gắn tên miền + HTTPS không cần cấu hình thêm; CDN
  sẵn; build từ `main` khớp quy trình PR. Preview = None: repo public, PR đã có CI, không cần URL preview công khai.
- **Đã loại:** GitHub Actions tự deploy bằng `wrangler` (thêm secret API token, thêm job); Workers static assets
  (người dùng chọn Pages); build preview cho mọi nhánh.
- **Chưa xử lý (ghi lại, ngoài phạm vi task 15):** không có `404.html` nên Pages trả `index.html` mã 200 cho mọi đường
  dẫn lạ; `<project>.pages.dev` (production) có thể không có `noindex` – canonical trỏ về `nhatquan.dev`.
- **Trạng thái (2026-12-06):** phần repo merge ở PR #40; người dùng đã tạo project Pages và gắn tên miền,
  `https://nhatquan.dev` trả HTTP 200.
- **Kiểm tra sau deploy (production, 2026-12-06), đều đạt:**
  - `robots.txt` 200, có dòng `Sitemap:`; `sitemap.xml` 200, `<loc>` đúng `https://nhatquan.dev/`.
  - `canonical` và `og:url` đúng tên miền; `og-image.jpg` 200, 1200×630.
  - `http://` → `https://` bằng 301.
  - Link "Practice English" ẩn ở menu desktop và mobile (không đặt `VITE_LEARN_URL`).
  - Bố cục 90% (PR #41) đã lên production; responsive 375/640/1024/1280/1440px EN + VI kiểm tra trên production.
  - Facebook Sharing Debugger / LinkedIn Post Inspector: người dùng kiểm tra.
- **Lighthouse mobile trên `https://nhatquan.dev`** (2026-12-06, 3 lần, cách đo như mục 12a, Performance /
  Accessibility / Best Practices / SEO):
  - Lần 1: 96 / 100 / 100 / 100, LCP 1.1 s. Lần 2: 97 / 100 / 100 / 100, LCP 1.0 s. Lần 3: 83 / 100 / 100 / 100,
    LCP 3.4 s.
  - **Trung vị 96 / 100 / 100 / 100** – đạt mục tiêu ≥ 90 cả 4 mục. CLS 0 cả 3 lần.
  - Lần 3 lệch (LCP mô phỏng 3.4 s so với 1.0–1.1 s), **nguyên nhân chưa rõ**: máy không bận (`benchmarkIndex`
    1796–1839 cả 3 lần), FCP 1.0 s như hai lần kia.
  - Phần tử LCP (audit `lcp-breakdown-insight` trong JSON) **khác nhau mỗi lần**: lần 1 `h1#hero-title` chỉ có
    "Hi, I'm"; lần 2 logo header `<nhatquan.dev />`; lần 3 (lệch) `h1#hero-title` đủ cả tên "Hi, I'm Nhật Quân",
    tức vẽ sau khi profile tải xong. Thời gian thật (không giả lập) lần 3: TTFB 268 ms, render delay 831 ms (lần 1–2:
    TTFB 207–262 ms, render delay 457–468 ms). Chưa xác định vì sao lần 3 Lighthouse chọn h1 đủ tên; cần số devtools
    trước khi kết luận (HANDOFF "Việc tiếp theo").
- **Xem lại khi:** Phase 2 (`VITE_LEARN_URL`, project/tên miền `learn.` riêng); đổi `packageManager` thì đổi
  `PNPM_VERSION`; LCP production lại lệch như lần 3 thì tìm nguyên nhân trước khi làm `modulepreload`.

## 2026-12-06 · Bố cục gọn hơn ở 100%: desktop bằng 90% bản đầu, token dùng chung trong `styles/layout.css`

- **Quyết định:** từ `lg` (≥1024px) mọi kích thước bố cục và chữ thân bài bằng khoảng 0.9 bản đầu, vì trang trông vừa
  mắt khi người dùng xem ở zoom 90%. Điện thoại và tablet giữ nguyên.
  - Đo trước khi sửa (1440px): production 100% và localhost (viewport 1600 = cửa sổ 1440 zoom 90%) có **cùng mọi giá
    trị CSS** (container chặn ở 1280px, h1 chạm trần 88px), nên bản 90% chỉ là mọi thứ ×0.9 trên màn hình.
  - Giá trị mới (cũ → mới, từ `lg` trừ khi ghi khác): container 1280 → **1152** (`72rem`); padding ngang `xl` 32 →
    **28**; nội dung ở 1440px 1216 → **1096**; header 82 → **74** (`lg:py-2.5`, nút vẫn 44px); `scroll-padding-top`
    96 → **88**; h1 hero 88 → **80** (`clamp(2.5rem, 6.5vw, 5rem)`, dưới ~1230px không đổi); avatar 360 → **324**;
    hero `gap` 64 → 56, padding trên/dưới 64/112 → 56/100; bio max 600 → 540px; padding section 96 → **88**; h2
    44 → **40**; tiêu đề → nội dung 44 → 40.
  - Chữ thân bài ×0.9 (người dùng chọn): `--text-body-sm` 15 → 13.5, `--text-base` 16 → 14.4, `--text-lg` 18 → 16.2,
    `--text-xl` 20 → 18 (đổi biến của Tailwind trong media query; `body` dùng `--text-base`). **Không** co:
    `text-sm`/`text-xs` (12.6/10.8px quá nhỏ), chữ `px` của header/logo/nút ngôn ngữ, `rem` (vùng bấm 44px, spacing).
  - Token trong `packages/ui/layout.css` (import trong `index.css`): `--container-page` (`max-w-page`),
    `--spacing-page-gutter`, `--spacing-section`, `--text-display`, `--text-section-title`, `--text-body-sm`; giá trị
    theo breakpoint đặt trong `@layer base` bằng `@variant sm|lg|xl` trên `:root`. Utility `page-container` (header,
    menu mobile, footer, hero, mọi `Section`) và `page-section`.
  - Đo lại sau khi sửa: số dòng mô tả kỹ năng lớn nhất 2/3/2/3/3 ở 375/640/1024/1280/1440 (EN và VI), bio 5/3/3, h1 2
    dòng → khung xương giữ số dòng cũ; dòng headline của khung xương hero đổi sang `h-[1lh]` cùng class chữ. Không có
    thanh cuộn ngang. Trang ở 1440px cao 5043 → 4767px (padding thẻ, ô icon, dải tech `py-5.5` không co).
- **Lý do:** gom chiều rộng/lề/khoảng cách section vào token thay vì viết lại `max-w-7xl px-4 sm:px-6 xl:px-8` ở 5
  chỗ; app learn (Phase 2) import cùng file là có cùng bố cục. File nằm trong `apps/web` vì CLAUDE.md chỉ cho tạo
  `packages/` khi đã có 2 app cần – **khi bắt đầu `apps/learn` chuyển nguyên file sang `packages/`** (đã làm
  2026-12-12, PR #48: `packages/ui/layout.css`).
- **Đã loại:** `html { font-size: 90% }` (một dòng nhưng không co giá trị `px`, vùng bấm còn 40px, không có token rõ
  ràng cho app khác); co cả điện thoại (đã gọn, cần chữ ≥16px và vùng bấm 44px); giữ chữ thân bài 16/18px (người
  dùng chọn co).
- **Bổ sung (cùng nhánh):** padding thẻ, ô icon, dải tech cũng co ×0.9 từ `lg` bằng đơn vị `--spacing-scaled`
  (`layout.css`: bằng `--spacing` dưới `lg`, `× 0.9` từ `lg`) và utility `p-scaled-*`, `px-scaled-*`, `py-scaled-*`,
  `top-scaled-*`, `size-scaled-*` (cùng thang số với Tailwind: `p-scaled-7.5` = 30px dưới `lg`, 27px từ `lg`).
  - Áp dụng: padding thẻ kỹ năng, chứng chỉ, timeline, học vấn/ngoại ngữ, thân thẻ dự án, panel liên hệ (64/48 →
    57.6/43.2); ô icon 48 → 43.2 và icon 24 → 21.6 (kỹ năng, chứng chỉ); chấm timeline `top-scaled-*` theo padding
    (lệch tiêu đề < 1px); dải tech `py-scaled-5.5` (22 → 19.8) và khoảng chữ `px-scaled-7`.
  - Giữ nguyên: vùng bấm (`min-h-11`, `min-h-12`, `size-11`), nhãn mono, badge, bo góc `rounded-[14px]`/`[20px]`,
    khoảng cách giữa thẻ (`gap-*` của lưới), chiều cao banner dự án `h-55` (220px).
  - Đo lại: khung xương kỹ năng vẫn đúng (VI lớn nhất 2/3/3 ở 1024/1280/1440), 375px không đổi, không cuộn ngang.
    Trang ở 1440px 4767 → 4689px; phần còn chênh so với bản 90% chủ yếu do banner dự án và `gap` lưới.
  - Đã loại: đổi `--spacing` từ `lg` (co cả vùng bấm 44px và mọi khoảng cách); thêm biến riêng cho từng thẻ (nhiều
    tên, cùng một tỉ lệ).
- **Bổ sung 2 (cùng nhánh):** `gap` lưới và banner dự án cũng co ×0.9 từ `lg`.
  - `gap-scaled-*`: lưới kỹ năng, chứng chỉ, học vấn/ngoại ngữ 20 → **18**; lưới dự án và timeline 28 → **25.2**;
    timeline ↔ thẻ học vấn 40 → **36**.
  - Banner dự án `h-scaled-55`: 220 → **198px**; chữ trong banner token `--text-banner` 36 / 48 (sm) / 56 → **50.4px**
    (lg). Ở 1440px khung 533×198 (tỉ lệ 2.69, trước 594×220 = 2.70). Ảnh chụp dự án vẫn `object-cover` trong khung.
  - **tailwind-merge** (`lib/cn.ts`) phải biết token mới: chữ `text-*` lạ bị coi là MÀU, `cn("text-body-sm text-muted")`
    xoá mất cỡ chữ → khung xương kỹ năng/chứng chỉ mất 13.5px (cao hơn bản thật 5px ở 1440). `extendTailwindMerge`:
    nhóm `font-size` thêm `display`, `section-title`, `body-sm`, `banner`; nhóm `p`, `px`, `py`, `gap`, `h`, `top`, `size`
    thêm `*-scaled-<số>`. Test trong `cn.test.ts`. Thêm token/utility mới vào `layout.css` thì thêm vào đây.
    Chunk chính 111.44 → **112.03 kB** gzip (+0.6 kB, phần `extendTailwindMerge`), chấp nhận.
  - Khung xương đo lại bằng độ trễ tạm 4 s trong `getProfile` (đã hoàn tác), cao khung xương = cao bản thật:
    - 1440px EN/VI: hero 724, dải tech 66/67, kỹ năng 514, liên hệ 602/628 khớp; kinh nghiệm lệch 1–2px; dự án +30
      (EN) / +6 (VI) và chứng chỉ +34/+36 là khung xương **gần đúng** dưới màn hình đầu (chứng chỉ: tên 1 dòng, thật
      2 dòng – có từ trước).
    - Kỹ năng ở `lg` (1024–1279px, 2 cột): chữ 13.5px nên mô tả còn **1 dòng** → khung xương 1 dòng ở `lg` (trước
      2). Ngoại lệ: thẻ EN "AI & Agents" 2 dòng dưới ~1100px (VI dưới ~1060px) → ở 1024px bản thật cao hơn 23px
      (section nằm dưới màn hình đầu ở kích thước này).
    - Hero: dòng chi tiết (địa điểm, kinh nghiệm, email) xuống hàng ở cột 712px (EN) / 678px (VI); thanh khung
      xương đổi theo EN (`w-40 w-72 w-52` = 712px, ngôn ngữ mặc định) → EN khớp ở 1024/1120/1150/1440; VI lệch 44px
      trong dải cột 678–712px (màn ~1100–1140px và ~730–760px).
- **Bổ sung 3 (sau `/review`, PR #41 merge `0abc103`):**
  - Quy tắc `.claude/rules/frontend.md` thu hẹp cho khớp code: chiều rộng trang, lề, khoảng cách section và cỡ chữ
    token đổi theo breakpoint thì sửa biến trong `layout.css`; kích thước riêng của một component (hero: gap,
    padding, avatar, bio; header: padding) được dùng `lg:` tại chỗ. Bản cũ cấm mọi `lg:` ở component, code không
    theo được.
  - Chiều cao header ghi một cách: **72px + 1px viền** (điện thoại), **74px + 1px viền** (từ `lg`). Pane của Claude
    có DPR 1.5 nên viền đo ra ~0.67px; tổng thật ở DPR 1 là 73 / 75px.
  - Để sau (không bắt buộc, người dùng chọn chưa làm): khai báo token chữ bằng `theme.text` của tailwind-merge thay
    cho `classGroups['font-size']`.
- **Xem lại khi:** thêm app/trang mới (dùng `page-container`, phần bên trong thẻ dùng `*-scaled-*`); đổi nội dung
  hero/kỹ năng thì đo lại khung xương như trên; ~~bắt đầu `apps/learn` thì chuyển `layout.css` sang `packages/`~~
  (xong 2026-12-12, PR #48).

## 2026-12-12 · Khởi tạo `apps/learn` (Phase 2, task 1, PR #46)

- **Quyết định:** `apps/learn` lấy cấu hình từ `apps/web` nhưng chỉ giữ phần đang dùng: Vite, React 19, TS strict, ESLint, Vitest + Testing Library, Playwright + axe (chỉ cấu hình, chưa có spec), Tailwind v4, react-i18next. `App` chỉ có một `<h1>` qua `t('app.title')`. Cổng e2e của learn là **4175** (4173 = web-preview, 4174 = e2e của web).
- **Lý do:** mỗi task một việc; font, Motion, SEO, `VITE_*` và luật chặn import JSON chỉ thêm khi task sau cần. Bộ công cụ test là dùng lại từ Phase 1 nên không phải thư viện mới.
- **CI:** thêm job `Learn – lint, typecheck, test, build` (có `pnpm format:check` riêng, không dựa vào job `web`). E2E của learn thêm ở task 10.
- **Phương án đã loại:** sao chép nguyên `apps/web` (kéo theo code SEO, ảnh OG, profile không liên quan); `passWithNoTests` trong `playwright.config.ts` (không phải option của config, chỉ là cờ CLI).
- **Xem lại khi:** task 2 chuyển `layout.css` sang `packages/ui` (xong 2026-12-12, PR #48; task 2 chỉ chuyển layout; màu của learn vẫn khai báo riêng trong `index.css`, chuyển sang `packages/ui` ở task sau); ~~task 3 thêm `document.documentElement.lang` và `document.title` theo ngôn ngữ~~ (xong 2026-12-12, PR #49; `index.html` vẫn khởi đầu bằng `en`); task 10 thêm job e2e và nhớ tắt `no-restricted-imports` cho `e2e/` nếu đọc JSON nội dung.
- **Việc của người dùng (còn treo):** thêm check `Learn – lint, typecheck, test, build` vào ruleset `protect-main` (Settings → Rules → Rulesets → `protect-main` → Require status checks to pass → Add checks; check đã chạy xanh nên chọn được).

## 2026-12-12 · Task 2: `layout.css` dùng chung qua gói workspace `@quandev/ui` (Phase 2, PR #48)

- **Quyết định:** tạo `packages/ui` (gói `@quandev/ui`, `private`, `exports` chỉ liệt kê `./layout.css`), chuyển
  `apps/web/src/styles/layout.css` sang `packages/ui/layout.css` bằng `git mv` (giữ lịch sử). `pnpm-workspace.yaml`
  thêm `packages/*`; web và learn khai báo `"@quandev/ui": "workspace:*"` trong `dependencies` và
  `@import '@quandev/ui/layout.css'` ngay sau `@import 'tailwindcss'`.
  - Phạm vi (người dùng chốt): **chỉ layout**. Màu của learn (`--color-background/foreground/muted`) vẫn chép trong
    `apps/learn/src/styles/index.css`, chuyển sang `packages/ui` ở một task sau (chưa gán task). Từ PR #57 learn có
    bảng màu riêng theo bản mẫu, khác web (xem mục "Giao diện learn theo bản mẫu").
  - `extendTailwindMerge` (người dùng chốt): **giữ ở `apps/web/src/lib/cn.ts`**, chỉ sửa đường dẫn trong comment.
    Learn chưa có `cn()`; khi có thì cần cùng cấu hình (chép hoặc đưa vào `packages/ui`, hỏi trước).
  - Kiểm chứng giao diện web không đổi: build vẫn ra `assets/index-SQY2Ffdh.css` (tên theo hash nội dung, trùng bản
    trước) → CSS giống từng byte, không cần chụp ảnh.
- **Lý do:** import theo tên gói thay vì đường dẫn tương đối ra ngoài app (`../../../packages/...`); giống hai project
  .NET cùng tham chiếu một class library. Cloudflare Pages build từ gốc repo (`pnpm install --frozen-lockfile`) nên
  gói workspace có sẵn, CI cũng vậy. Không thêm thư viện ngoài.
- **Phương án đã loại:** đường dẫn tương đối tới `packages/ui` (dễ gãy khi đổi chỗ, không rõ phụ thuộc); dùng chung luôn
  màu và cấu hình tailwind-merge trong task này (ngoài phạm vi kế hoạch task 2, cần `tailwind-merge` làm peer
  dependency của gói).
- **Lưu ý:** Tailwind tự tìm class trong thư mục của app (gốc Vite), nên không dựa vào việc nó quét `packages/ui`
  (chưa kiểm chứng riêng; CSS build của web không đổi). `layout.css` chỉ khai báo token và
  `@utility` nên không ảnh hưởng; nếu sau này `packages/ui` có component `.tsx` dùng class thì cần thêm `@source` trỏ
  tới gói trong `index.css` của mỗi app.
- **Xem lại khi:** chuyển màu sang `packages/ui`; ~~learn thêm `cn()` (task 3)~~ (xong 2026-12-12, PR #49: chép từ web, hai bản giống nhau); `packages/ui` có file TS/TSX (khi đó cần
  tsconfig, lint, test cho gói và bước tương ứng trong CI).

## 2026-12-12 · Task 3: khung app của learn – router, tab, `lang`/`title`, `cn()` (Phase 2, PR #49)

- **Quyết định:**
  - **Router:** `react-router-dom` 7.18.7. Bảng route nằm riêng trong `app/router.tsx` (`APP_ROUTES: RouteObject[]`);
    `App.tsx` chạy bằng `createBrowserRouter` (tạo một lần ở cấp module), test chạy cùng bảng đó bằng
    `createMemoryRouter` qua `src/test/renderRoute.tsx`. Route không path `AppShell` (header + `<main>` + `<Outlet />`
    + `<ScrollRestoration />`) bọc mọi trang; `path: '*'` là `NotFoundPage` nằm trong cùng khung.
  - **Tab:** `content/navigation.ts` có `ROUTE_PATH` và `NAV_ITEMS` (Home, Flashcards, Grammar, Practice, Progress →
    `/`, `/cards`, `/grammar`, `/practice`, `/progress`). `NavLink` tự gắn `aria-current="page"`, tab Home có `end` (không
    thì sáng ở mọi trang). Trang chưa làm: `PlaceholderPage` ("sắp ra mắt") + nút "Về trang chủ", sinh từ `NAV_ITEMS`
    nên không có link chết; mỗi task sau thay đúng một route. Điện thoại 375px: hàng tab `overflow-x-auto` (cuộn ngang
    trong hàng, trang không cuộn ngang), không dùng hamburger.
  - **Ngôn ngữ:** chép từ `apps/web` (`languages.ts`, `i18n/index.ts`, `changeLanguage()`): khoá `quandev.language`,
    ưu tiên localStorage > `en`, chỉ lưu khi người dùng chọn. `documentMeta.ts` của learn chỉ đổi `<html lang>` và
    `document.title` (chưa có meta description). `LanguageSwitcher` không có cờ (không thêm `lucide-react`/`FlagIcon`).
  - **`cn()`:** chép `apps/web/src/lib/cn.ts` (cùng `extendTailwindMerge`) + `cn.test.ts`; thêm `clsx ^2.1.1`,
    `tailwind-merge ^3.7.3` (người dùng duyệt, ghi vào bảng thư viện của phase-2-learn.md). Không chuyển sang
    `packages/ui`; màu của learn giữ nguyên. `FOCUS_RING_CLASS` của learn dùng `outline-foreground` (chưa có màu nhấn;
    từ PR #57 là `outline-accent-cyan`).
  - **Test:** `it.each` cho mọi route + `/no-such-page` kiểm tra đúng một `<h1>` (sau `/review`: bản đầu chỉ thử
    `/grammar`). jsdom không có `scrollTo` mà `ScrollRestoration` gọi nó → `window.scrollTo = vi.fn()` đầu
    `src/test/setup.ts`. Đã xem trên trình duyệt ở 1024px và 375px, EN và VI, không cuộn ngang.
- **Lý do:** tách bảng route khỏi `createBrowserRouter` giống tách bảng endpoint khỏi host trong ASP.NET: test dựng lại
  được ở mọi URL mà không đụng `window.location`. Trang tạm sinh từ cùng `NAV_ITEMS` với header nên tab và route không
  thể lệch nhau. Chép `cn()` (thay vì đưa vào `packages/ui`) vì đã chốt giữ phạm vi task 3 nhỏ; hai bản phải sửa cùng
  lúc khi `layout.css` thêm token (đã ghi trong `.claude/rules/frontend.md`).
- **Phương án đã loại:** hamburger cho 5 tab (thừa ở trang còn rất ít việc); đưa `cn()`/`tailwind-merge` vào
  `packages/ui` ngay (cần peer dependency, chưa gán task); bỏ `cn()` khỏi task 3; đặt `title` và chuyển focus vào `<h1>`
  theo từng route (người dùng chốt làm khi có trang thật, không làm ở task này).
- **Xem lại khi:**
  - Làm trang thật (task 6–9; task 6 chưa làm, xem DECISIONS "Task 6"): `document.title` theo route (`<tên trang> – Learn English`, WCAG 2.4.2) và chuyển focus
    vào `<h1 tabIndex={-1}>` khi đổi route.
  - Deploy (task 11): Cloudflare Pages không có `404.html` nên coi learn là SPA, trả `index.html` cho mọi URL → deep
    link `/grammar` chạy, URL sai trả HTTP 200 kèm `NotFoundPage` (soft 404, chấp nhận). Mở thử cả hai trên production.
  - Chuyển màu sang `packages/ui` (chưa gán task): cân nhắc đưa luôn `cn()` + `extendTailwindMerge` để hết hai bản giống
    hệt nhau. (PR #57: learn có bảng màu riêng theo bản mẫu, hỏi người dùng còn chuyển không.)
  - Task 1 ("task 3 thêm `lang` và `title` theo ngôn ngữ") và task 2 ("learn thêm `cn()` (task 3)") đã xong ở đây
    (2026-12-12, PR #49).


## 2026-12-12 · Task 4: nội dung học mẫu của learn – kiểu, JSON, `contentApi.ts`, test dữ liệu (Phase 2, PR #51)

- **Quyết định:**
  - `apps/learn/src/content/`: `contentTypes.ts` (kiểu, chỉ `type`), `contentApi.ts` (`getVocabulary`, `getGrammarUnits`, `getStructurePatterns`, `getQuestions`, mỗi hàm `import()` động một file JSON như `getProfile` của web), `data/{vocabulary,grammar,structures,questions}.json`, `contentData.test.ts`.
  - Số lượng: 50 từ (10/level), 15 unit (3/level A1–C1, mỗi unit 2 điểm × 2 ví dụ), 25 mẫu cấu trúc (V-ing, to V, V nguyên mẫu, giới từ), 30 câu hỏi (12 chọn đáp án, 10 điền từ, 8 sắp xếp câu; 6/level). `structures.json` là phần thêm so với kế hoạch task 4 (người dùng yêu cầu mẫu V-ing/to V/giới từ).
  - Nội dung **không phụ thuộc ngôn ngữ giao diện**: từ/ví dụ tiếng Anh, giải thích tiếng Việt nằm ngay trong dữ liệu, field có hậu tố `Vi` (`meaningVi`, `explanationVi`). Khác profile của web (mỗi ngôn ngữ một file) vì người học là người Việt; chữ giao diện vẫn qua i18n, task này không thêm khoá i18n.
  - Câu hỏi là union phân biệt theo `kind` (`multiple-choice` | `fill-in` | `sentence-order`) + `skill` (`grammar` | `vocabulary` | `structure`, để thống kê task 9). Điền từ: đúng một `___`, nhiều đáp án chấp nhận được; sắp xếp câu lưu `correctWords` theo thứ tự đúng, màn hình tự xáo.
  - **Lệch quy tắc "không union chuỗi trong dữ liệu JSON"** (`frontend.md`): kiểu dùng union nên `contentApi.ts` ép bằng `as`; `contentData.test.ts` bù bằng kiểm giá trị thật (level, kind, `answerIndex`, số chỗ trống…) và kiểu runtime của `options`, `acceptedAnswers`, `trigger`, `example.en`. Rule đã thêm ngoại lệ.
  - Không có phiên âm IPA (tránh sai; phát âm dùng `speechSynthesis`).
  - Sau `/review`: tách `bare-letmake` thành `bare-let` và `bare-make` (mỗi mẫu một trigger, ví dụ chứa trigger, có test); gợi ý fill-in `q-017`, `q-029` đổi sang động từ gốc tiếng Anh (`experience`, `mitigate`) cho giống các câu khác; test ví dụ-chứa-từ có comment về từ chia thể.
- **Lý do:** tách nội dung khỏi giao diện từ đầu để Phase 3 chỉ đổi thân `getX()` thành `fetch`. Test dữ liệu giống kiểm tra seed data bên .NET: nội dung tăng lên mà id trùng, thiếu unit hay đáp án sai sẽ báo ngay.
- **Phương án đã loại:** `zod` kiểm dữ liệu lúc chạy (chưa dùng thêm thư viện, dữ liệu nằm trong repo); chép luật ESLint chặn import `content/data/` từ web (ngoài phạm vi task 4); mỗi ngôn ngữ một file nội dung (nhân đôi công viết, không cần cho người học Việt).
- **Xem lại khi:**
  - Phase 3 nối API: response từ mạng không được TypeScript đảm bảo, cân nhắc kiểm schema lúc chạy (bỏ `as`) và thêm test cho hành vi `getX()`.
  - Hai gợi ý fill-in `q-017`, `q-029` trùng đúng đáp án nên gần như không phải suy nghĩ; cân nhắc gợi ý khác (chữ cái đầu) khi người dùng đọc lại nội dung.
  - ~~Thêm luật ESLint chặn import `content/data/` cho learn (chỉ `contentApi.ts` được `import()`, test trong `content/` được import tĩnh) khi có component đầu tiên dùng nội dung (task 6).~~ (xong 2026-12-12, PR #55)

## 2026-12-12 · Task 5: lõi lặp lại ngắt quãng `lib/srs.ts` – bước học, khoảng cách ôn, chưa lưu trữ (Phase 2, PR #53)

- **Quyết định:**
  - `apps/learn/src/lib/srs.ts` chỉ có hàm thuần và kiểu (`type`): `createSrsCard(cardId, now)`, `rateSrsCard(card, rating, now)` (trả thẻ mới, `dueAt` là lần ôn kế tiếp, không sửa thẻ đầu vào), `getDueCards(cards, now)` (thẻ `dueAt <= now`, quá hạn lâu nhất trước, cùng giờ giữ thứ tự đầu vào). `now` là mili-giây truyền vào, trong hàm không gọi `Date.now()`.
  - Lịch (người dùng chốt): thẻ mới qua **bước học 1 phút, 10 phút**, sau bước cuối vào **khoảng cách ôn 1, 3, 7, 14, 30 ngày** (`LEARNING_STEPS_MINUTES`, `REVIEW_INTERVALS_DAYS`). Trạng thái thẻ: `phase` (`learning` | `review`), `stepIndex`, `dueAt`, `lapses`.
  - Đánh giá: **Được** tiến một bước (bước cuối thì thành 1 ngày; khoảng ôn tối đa 30 ngày). **Dễ** thẻ đang học nhảy thẳng 3 ngày, thẻ đang ôn tiến hai mức (tối đa 30). **Khó** giữ nguyên bước/mức. **Quên** về bước 1 phút; nếu thẻ đang ôn thì tăng `lapses`, và phải qua lại các bước học trước khi về 1 ngày.
  - `toLearningStep` và `toReviewInterval` đều clamp `stepIndex` về khoảng hợp lệ, để `stepIndex` và `dueAt` luôn khớp nhau (sau `/review`).
  - **Lệch kế hoạch (người dùng chọn):** ban đầu làm thêm `lib/srsStorage.ts` (localStorage, try/catch) nhưng **gỡ trước khi merge**: kế hoạch xếp `lib/storage.ts` ở task 9, task 5 chỉ có `srs.ts` + test.
  - Các bước học 1 phút, 10 phút là lựa chọn của người dùng khi bản mẫu HTML không có trong repo để đối chiếu; khoảng cách [1, 3, 7, 14, 30] đúng theo bản mẫu.
- **Lý do:** hàm thuần với thời gian là tham số giống service nhận clock bên C#: test cố định giờ, không cần fake timer. Giữ task 5 đúng phạm vi để lớp lưu trữ thiết kế một lần ở task 9 cho cả SRS lẫn thống kê.
- **Phương án đã loại:** `Date.now()` trong hàm; lịch chỉ gồm khoảng ngày không có bước phút (thẻ quên phải chờ cả ngày); lưu trạng thái ngay ở task 5 bằng lớp riêng.
- **Xem lại khi:**
  - Task 9 làm `lib/storage.ts` lưu thẻ SRS: loại `cardId` trùng (giữ bản ghi cuối), cân nhắc lưu kèm `version` (đổi lịch ôn thì `stepIndex` cũ đổi nghĩa), kiểm từng field khi đọc (`stepIndex` nằm trong độ dài bước của `phase`, `dueAt` là số hữu hạn), mọi đọc/ghi có try/catch như `languages.ts`.
  - ~~Task 6 dùng `getDueCards`: sau Quên thẻ chỉ đến hạn sau 1 phút nên hàng đợi có thể rỗng dù phiên chưa xong; quyết định cho học trước thẻ `learning` sắp đến hạn hay hiện thông báo chờ (qua i18n).~~ (xong 2026-12-12, PR #55: cả hai, xem "Task 6")

## 2026-12-12 · Task 6: thẻ từ `/cards` – reducer thuần, màn hình chờ, phím tắt trong vùng học, Motion cho thẻ (Phase 2, PR #55)

- **Quyết định:**
  - **Phiên học:** `features/cards/flashcardSession.ts` là reducer thuần (action `flip` / `rate` / `studyEarly`, `now` nằm trong action như `srs.ts`), `getSessionView` suy ra `studying` | `waiting` | `complete` từ trạng thái. Phiên lấy **10 từ đầu** của `getVocabulary()` (`SESSION_CARD_LIMIT`; chưa có chọn trình độ, để task 9), mọi thẻ mới và đến hạn ngay. Chỉ chấm được khi thẻ đã lật. Học lại = remount `StudySession` bằng `key` (tạo thẻ mới).
  - **Thẻ `learning` chưa đến hạn (người dùng yêu cầu xử lý):** hết thẻ đến hạn mà còn thẻ `learning` thì hiện "Nghỉ một chút" + nút "Học ngay" (`studyEarly` học trước thẻ sắp đến hạn nhất); không có đồng hồ tự chạy. Câu chữ không hứa thời gian ("Bạn có thể học ngay hoặc quay lại sau"): bản đầu ghi "sẵn sàng sau khoảng N phút" nhưng màn hình không tự cập nhật, nên `waitMinutes` bị bỏ sau `/review`. Hoàn thành = mọi thẻ đã sang `review` và không còn thẻ đến hạn. Màn hình trống, lỗi tải (`role="alert"`), hoàn thành đều qua i18n.
  - **Lật 3D bằng CSS:** hai mặt chung một ô lưới (thẻ cao bằng mặt cao hơn, chữ dài không bị cắt ở 375px), `backface-hidden`, `rotate-y-180`, `motion-safe:transition-transform`; mặt đang úp `aria-hidden`. Phần tử chứa chữ Anh/Việt có `lang`.
  - **Motion (người dùng duyệt, `motion@^15.0.1` cùng bản web):** chỉ `CardTransition` (thẻ trượt vào/ra bằng `AnimatePresence mode="wait"`, chỉ `opacity`/`x`); giảm chuyển động thì chỉ là `<div>`. `domAnimation` nạp động qua `motionFeatures.ts` (chunk riêng ~21 kB gzip); `m`/`AnimatePresence`/`LazyMotion` import tĩnh nên nằm trong chunk chính (148.6 kB gzip, chưa đo bản trước). **Không** chép luật ESLint chặn import Motion của web (`Reveal`/`RevealMotion` là thiết kế riêng của web).
  - **Phím tắt:** Space/Enter lật, 1–4 chấm, qua `onKeyDown` của `<div role="group" aria-label tabIndex={-1}>` bọc thẻ + nút lật + nút đánh giá. Nút đang focus giữ Space/Enter của chính nó; phím lặp (`event.repeat`) và phím có Ctrl/Meta/Alt bị bỏ qua; ngoài vùng không `preventDefault`. Sau khi chấm focus về nút lật; khi đổi sang màn hình chờ/hoàn thành focus vào `<h2>` (`tabIndex={-1}`). Vùng thẻ có `aria-live="polite"`.
  - **ESLint (learn):** chặn `import … from '…/content/data/*'` (`no-restricted-imports`) và `import('./data/…')` (selector `ImportExpression`, regex dùng `\x2f` vì esquery không cho dấu `/`); ngoại lệ `contentApi.ts` và test trong `content/`. Kiểm bằng file thử: `./data/x.json`, `../content/data/x.json` bị chặn, `contentXdataY`, `./notdata` thì không.
  - **Test:** 158 test tổng (task này thêm 49: reducer + `CardsPage`). `src/test/reducedMotion.ts` (chép từ web) + mặc định giảm chuyển động trong `setup.ts`. `CardsPage.test.tsx` mock `contentApi` và bọc `rateSrsCard` bằng `vi.fn(original)` để kiểm đúng lời gọi; phím kiểm bằng `dispatchEvent(new KeyboardEvent(…))` khi cần biết `preventDefault`. Các test Space-trên-nút và `repeat` đã thử phá code: đỏ như mong muốn (test Space ban đầu vẫn xanh khi bỏ đoạn xử lý nút nên đổi sang kiểu nhấn giữ `[Space>]`).
  - **Đổi kế hoạch (người dùng chọn):** "thêm từ của riêng bạn" (`AddWordForm`) chuyển từ task 6 sang task 9 vì cần lưu trữ. Bảng thư viện của phase-2-learn.md ghi `motion` một dòng "Đã duyệt task 6, dùng ở `apps/learn`".
  - Thêm cấu hình `learn-preview` (cổng 4176) vào `.claude/launch.json` để xem bản build của learn.
- **Lý do:** reducer thuần giống state machine/service không có clock bên C#: logic hàng đợi, chờ, hoàn thành test không cần render. Gắn phím tắt vào vùng học thay vì `document` (người dùng chốt sau `/review`) để Space ngoài vùng vẫn cuộn trang và phím đơn không bắt nhầm (WCAG 2.1.4: phím chỉ hoạt động khi component có focus). CSS lo phần lật vì không phụ thuộc state phức tạp; Motion chỉ cho phần cần `AnimatePresence` (animation thoát).
- **Phương án đã loại:** `document.addEventListener('keydown')` (Space không cuộn, bắt nhầm khi focus ở nơi khác, giữ phím lật liên tục); đồng hồ tự chuyển màn hình chờ sang thẻ khi đến hạn (thêm timer + action `tick`, chưa cần); chép `Reveal`/`RevealMotion` và luật ESLint Motion của web cho learn; `React.lazy` cho cả route `/cards` (`router.test` kiểm h1 đồng bộ ở mọi route); làm `document.title` + focus `<h1>` theo route ngay (đụng mọi trang và `documentMeta.ts`, ngoài phạm vi task).
- **Xem lại khi:**
  - Làm `document.title` theo route và chuyển focus vào `<h1>` (WCAG 2.4.2) ở task 8–9 hoặc nhánh riêng (task 7 chưa làm); `/cards`, `/grammar` hiện vẫn title chung của app.
  - Task 9 có `lib/storage.ts`: phiên lấy thẻ đến hạn từ dữ liệu đã lưu thay vì tạo mới; cân nhắc chọn trình độ để lọc từ; thêm `AddWordForm`.
  - Gợi ý bàn phím trên trang nên nói rõ cần click vào thẻ hoặc Tab tới nút lật trước; `aria-live` bọc cả hai mặt thẻ có thể đọc lặp: thử với NVDA (chưa thử).
  - Màn hình chờ không tự cập nhật: thêm timer nếu người dùng thấy bất tiện.
  - Khi trang khác của learn cũng dùng Motion: quyết định có cần luật ESLint kiểu web hay chấp nhận import tĩnh; đo gzip chunk chính trước/sau.

## 2026-12-12 · Giao diện learn theo bản mẫu: token riêng, thương hiệu EnglishUp, confetti canvas, âm thanh Web Audio (Phase 2, PR #57)

- **Quyết định:**
  - **Nguồn:** bản mẫu `docs/design/prototype/index.html` (file của người dùng) **chỉ nằm trên máy**: `.git/info/exclude` bỏ qua `docs/design/` (không commit), `.prettierignore` cũng có `docs/design/` để `format:check` không quét file đó. Chuyển sang React/TS/Tailwind, không chép HTML.
  - **Phạm vi (người dùng chốt):** chỉ đổi giao diện các trang đã có (header, trang chủ, `/cards`, trang tạm, trang không tìm thấy); logic và test cũ giữ nguyên. Trang grammar/practice/progress dùng token và class mới khi làm ở task 7–9.
  - **Token riêng của learn** trong `@theme static` của `apps/learn/src/styles/index.css` (`static` để canvas đọc được `--color-*` qua `getComputedStyle`): nền `#0b0d1f`, chữ `#eef0ff`, `muted` `#9aa3d1`, mặt kính `surface` `rgb(22 24 52 / .75)` + `surface-border`, màu nhấn `accent-pink/violet/cyan`, `success/danger/warning`, cặp gradient cho 4 nút đánh giá (`rating-*-start/end`), `rounded-header/card/panel`, `shadow-glow/button`, `p-card`/`p-panel` (theo `--spacing-scaled`), keyframes `float`/`shine`/`rise`/`blink`, utility `text-gradient`, `text-gradient-logo`, `bg-page-glow`, `card-spotlight`. `packages/ui` và `apps/web` không đổi. Font: stack hệ thống (`Segoe UI`, `system-ui`…), không tải font.
  - **Class dùng chung** (learn): `components/ui/cardClasses.ts` (`CARD_CLASS`, `CARD_HOVER_CLASS`), `buttonClasses.ts` (`PRIMARY_BUTTON_CLASS`, `GHOST_BUTTON_CLASS`), `components/layout/pageClasses.ts` (`PAGE_TITLE_CLASS`, `PAGE_DESCRIPTION_CLASS`); `FOCUS_RING_CLASS` dùng `outline-accent-cyan`.
  - **Thương hiệu (người dùng chọn):** "✦ EnglishUp" chữ gradient, không dịch (`lang="en"`), vẫn 5 tab, không có huy hiệu trình độ. `meta.title`: "EnglishUp · Learn English" / "EnglishUp · Luyện tiếng Anh".
  - **Header:** thanh kính nổi (`sticky`), viên gradient trượt dưới tab đang chọn: `useLayoutEffect` đo `a[aria-current="page"]` rồi ghi thẳng `style` (không `setState`), `ResizeObserver` nếu có (jsdom không có), `data-placed` đặt sau rAF đầu nên lúc tải không trượt. Viên nằm trong `div` cuộn ngang, ngoài `<ul>`. **Không có bóng:** `overflow-x-auto` kéo theo `overflow-y: auto`, bóng 26px bị cắt thành ô vuông mờ (sửa trong cùng PR); thêm padding cho bóng thì header cao hơn nhiều.
  - **Trang chủ (người dùng chọn "hero + lưới thẻ"):** tiêu đề gradient bằng **hai khoá i18n** (`home.title.highlight`, `home.title.rest`) thay `<Trans>` (`<Trans>` làm chunk chính tăng thêm ~4.4 kB gzip); dòng chữ gõ dần (`typingSteps.ts` hàm thuần `nextTypingState`, mỗi bước một `setTimeout`) có **nút tạm dừng** (`aria-pressed`, nhãn cố định – WCAG 2.2.2), trình đọc màn hình đọc cả 3 câu trong `sr-only`, giảm chuyển động thì đứng ở câu đầu và không có nút; mẹo hôm nay (một mẹo mỗi ngày, `getDailyTipKey(now)`); 4 thẻ kính tới 4 tab (emoji như bản mẫu vì learn chưa cài lucide-react), hover nhấc + spotlight theo chuột.
  - **Thẻ từ:** mặt trước kính, mặt sau gradient tím→hồng, lật 3D vẫn CSS; nút đánh giá gradient chữ tối; thanh tiến độ (`aria-hidden`, chữ "Đã học x/10" vẫn đọc được).
  - **Confetti (không thư viện):** `lib/confetti.ts` hàm thuần (`createConfettiBurst` nhận `random`, `stepConfetti`, `drawConfetti`, `runConfetti` nhận `FrameScheduler`) + `components/ui/ConfettiBurst.tsx` (canvas `fixed` `aria-hidden`, scale theo `devicePixelRatio`, tự gỡ canvas khi hết hạt, dừng frame khi unmount). Chạy khi phiên thẻ hoàn thành; giảm chuyển động thì không render gì.
  - **Âm thanh (người dùng chọn "chỉ lib + test"):** `lib/soundEffects.ts` (`createSoundPlayer(createContext)`: sine 880 Hz đúng / 220 Hz sai, 0.25 s, gain giảm dần; tạo `AudioContext` lúc phát lần đầu, `resume()` khi `suspended`, lỗi thì im lặng) + `hooks/useSoundEffects(isEnabled)`. **Chưa nối vào trang nào:** task 8 (trắc nghiệm) là nơi phát đầu tiên, nút bật/tắt ở cài đặt task 9. Giảm chuyển động **không** tắt âm thanh (không phải chuyển động).
  - **Tương phản (đo lại, nền `#0b0d1f`):** chữ trắng trên hồng bản mẫu `#ff5ec4` chỉ 2.75:1, trên `#7c5cff` 4.35:1 → nút/mặt sau thẻ dùng `accent-pink-strong` `#cc2f98` (4.74:1) và `accent-violet-strong` `#7652ff` (4.75:1). Nút đánh giá: chữ trắng chỉ 1.67–3.68:1 → chữ màu nền, điểm thấp nhất 5.23:1 (`#3b82f6`). `muted` trên nền 7.82:1, chữ chính 16.99:1. Quầng sáng 18%, mặt kính là màu tối trong suốt (bản mẫu: trắng 6%) để số đo không đổi theo vị trí.
  - **Khác bản mẫu:** không xoay màu nền liên tục (quy tắc quầng bằng radial-gradient, DECISIONS 2026-12-06); không `filter: blur` (ở PR #57; từ PR #59 có blur từ 768px, xem cuối mục này); logo nhỏ dùng gradient hồng→cyan cho đủ tương phản.
  - **Kích thước:** chunk chính 148.6 → 152.4 kB gzip (đo bằng build có sourcemap so với `main`). Test 158 → 194.
  - **Chức năng của bản mẫu chưa làm (ngoài kế hoạch MVP, người dùng quyết định sau):** bài xếp trình độ + huy hiệu trình độ trên header; tab Nghe & Đọc (nghe, đọc hiểu, nói theo mẫu); thi thử 15 câu có đồng hồ; ~~mục "Cấu trúc đi kèm" có tìm kiếm và bộ lọc~~ (đã làm ở task 7, PR #61); XP/cấp, chuỗi ngày, huy hiệu, toast; 4 vòng tiến độ + mục tiêu thi + đếm ngược ở trang chủ; biểu đồ điểm và thanh kỹ năng (một phần thuộc task 9); giao diện sáng/tối; sao lưu/khôi phục bằng mã + xoá dữ liệu; thẻ từ: nút "🔊 Nghe" (`speechSynthesis`), "Ôn thêm", chữ cái hiện dần; footer.
- **Lý do:** gom màu, bo góc, bóng, animation vào token như gom hằng cấu hình bên C#, component chỉ gọi tên class. Confetti và âm thanh tách hàm thuần nhận phụ thuộc tiêm vào (giống service nhận clock/factory) nên test bằng canvas giả, `AudioContext` giả, frame chạy tay; component/hook chỉ nối vào React. Bản mẫu làm cho màn hình lớn và không đo tương phản, nên đổi màu ở chỗ chữ nằm trên màu.
- **Phương án đã loại:** thư viện confetti/âm thanh (không cần, hỏi trước khi cài); `<Trans>` cho tiêu đề; gắn âm thanh vào thẻ từ ngay (chưa có nút tắt); làm luôn các trang task 7–9 theo bản mẫu; chép HTML bản mẫu vào repo.
- **Xem lại khi:**
  - Task 8: phát `correct`/`wrong` qua `useSoundEffects`; task 9: nút bật/tắt âm thanh lưu localStorage, mặc định bật hay tắt thì hỏi người dùng.
  - Task 7–9: dùng `CARD_CLASS`, `PRIMARY_BUTTON_CLASS`, `PAGE_TITLE_CLASS` thay vì viết class mới; chữ trên gradient dùng stop `*-strong`.
  - Muốn có icon lucide thay emoji: hỏi cài `lucide-react` cho learn.
  - Việc "chuyển màu learn sang `packages/ui`" (Task 2, chưa gán task): bảng màu learn giờ khác hẳn web, chỉ còn
    phần chung là bố cục; hỏi người dùng còn làm không trước khi gán task.
  - Thử pause dòng chữ gõ và confetti với NVDA/Edge thật (mới kiểm bằng test và preview).
  - **Cập nhật 2026-12-12 (PR #59):** "Quầng sáng 18%" và "không `filter: blur`" ở trên chỉ còn đúng trên điện thoại (dưới 768px); từ 768px xem mục "Blur và quầng sáng 25% từ 768px".

## 2026-12-12 · Blur và quầng sáng 25% từ 768px trở lên (learn, PR #59)

- **Quyết định (người dùng yêu cầu: màn rộng gần bản mẫu hơn, điện thoại giữ bản nhẹ):**
  - Từ `md` (768px): `filter: blur(60px)` cho ba khối nổi của `PageBackground` (`md:blur-[60px]`), `backdrop-filter` cho header (`md:backdrop-blur-[14px]`), `CARD_CLASS` (`md:backdrop-blur-[12px]`) và mặt trước thẻ từ (`md:backdrop-blur-[14px]`), đúng cỡ blur của bản mẫu. Dưới 768px không có blur nào (header trước PR này có `backdrop-blur-md` ở mọi cỡ, giờ chỉ từ `md`).
  - Từ `md`: ba quầng của `bg-page-glow` sáng 25% (bản mẫu 25–30%); dưới `md` vẫn 18%. Làm bằng biến `--page-glow-alpha` trong utility (đổi trong `@media (min-width: 48rem)`), gradient chỉ khai báo một lần.
  - Màu chữ, nút, nhãn đánh giá không đổi; không thêm thư viện.
- **Tương phản (script tính từng điểm ảnh, 768×1024, 1024×768, 1280×720, 1440×900, 1920×1080; quầng + khối nổi 18% ở mọi vị trí trôi, bỏ qua blur nên là cận xấu nhất):** chữ `muted` `#9aa3d1` trên nền trang thấp nhất **4.52:1** ở 25% (4.96:1 ở 18%); trên thẻ kính (surface 75%) thấp nhất **6.46:1** (6.57:1). Cả hai ≥ 4.5:1 nên không phải giảm vệt nào; biên trên nền trang mỏng (0.02), đo lại trước khi tăng thêm hoặc dời khối nổi. Số đo ghi trong comment của `bg-page-glow`.
- **Lý do:** blur tính lại mỗi khung hình trên khối đang trôi là chỗ tốn nhất trên điện thoại (lý do của mục 2026-12-05); máy bàn chịu được nên lấy lại độ mềm và độ sáng của bản mẫu ở đó. `md:` là ngưỡng người dùng chọn.
- **Phương án đã loại:** giữ nguyên không blur ở mọi cỡ (kết quả nhạt hơn bản mẫu); blur cả trên điện thoại; đổi màu chữ để bù tương phản (người dùng cấm đổi màu chữ).
- **Chưa đo:** hiệu năng thật (fps, CPU/GPU) với blur trên máy yếu cỡ tablet 768px; Lighthouse của learn (chưa deploy). Kiểm bằng preview 1024px (blur bật, lật thẻ không lộ mặt sau) và ảnh chụp 1280/375; chưa kiểm Safari/Firefox (`backdrop-filter` trên mặt có `backface-hidden` của thẻ lật có thể hiển thị khác Chromium).
- **Xem lại khi:** deploy learn (task 11): đo Lighthouse/Performance ở mobile và desktop; nếu tablet giật thì nâng ngưỡng blur lên `lg`. Safari: thử lật thẻ từ, nếu thấy mặt sau lộ thì bỏ `backdrop-blur` khỏi mặt trước.

## 2026-12-12 · Task 7: trang ngữ pháp – tab trình độ, trang unit, tìm và lọc cấu trúc (Phase 2, PR #61)

- **Quyết định:**
  - **Trang `/grammar`** (`features/grammar/`): h1 + mô tả, tab A1–C1, danh sách unit của trình độ đang chọn (thẻ
    `Link`, sắp theo `order`), rồi mục "Cấu trúc đi kèm". `useGrammarContent` tải unit và mẫu cấu trúc một lần bằng
    `Promise.all` (cờ `isCancelled` bỏ kết quả về muộn), trạng thái `loading` / `error` / `success` như `useProfile`.
  - **Trình độ nằm trong URL** `?level=b1` (`grammarPaths.ts`): đổi tab bằng `setSearchParams(…, { replace: true,
    preventScrollReset: true })` nên nút Back không đi qua từng tab và trang không nhảy lên đầu. `parseCefrLevel` không
    phân biệt hoa thường (`?level=B1` chạy, sửa sau `/review`); giá trị lạ thì về A1.
  - **Tab theo mẫu WAI-ARIA** (`LevelTabs.tsx`): `role="tablist"` / `tab` / `tabpanel`, id nối nhau bằng `useId`;
    roving tabindex (chỉ tab đang chọn có `tabIndex=0`); ←/→ vòng quanh, Home/End tới đầu/cuối, chọn ngay khi đổi
    focus; bỏ qua phím có Alt/Ctrl/Meta. Mỗi trình độ một tabpanel, panel ẩn có `hidden`. Panel chỉ có `tabIndex=0`
    khi trình độ chưa có unit (không có link nào để Tab tới; sửa sau `/review`). Tên tab đọc được là "A1 Beginner"
    (khoảng trắng `{' '}` giữa hai `<span>`, không thì trình đọc màn hình ghép thành "A1Beginner").
  - **Trang unit `/grammar/:level/:unit`** (`GrammarUnitPage.tsx`): unit phải khớp **cả** `id` và `level` trong URL,
    sai một trong hai là "không tìm thấy". Quy tắc là `<ol>` thẻ, mỗi thẻ có h2 "Quy tắc N" và ví dụ (`lang="en"` /
    `lang="vi"`). Unit có `points` rỗng hiện thông báo i18n "chưa có nội dung"; link "Quay lại danh sách unit" về đúng tab
    trình độ.
  - **"Cấu trúc đi kèm" có tìm kiếm và lọc (người dùng yêu cầu trong task 7):** mục này trước đó nằm trong danh sách
    "chức năng bản mẫu chưa làm" (mục "Giao diện learn theo bản mẫu"). Lọc chạy trên dữ liệu đã tải, không gọi API.
    `structureFilter.ts` là hàm thuần: tìm trong trigger, mẫu, ví dụ EN/VI và ghi chú, **bỏ dấu tiếng Việt** (NFD, bỏ
    `\p{Diacritic}`, đ→d) nên "gioi tu" tìm ra "giới từ". Bộ lọc có **4 loại** + "Tất cả" (dữ liệu có `bare-verb`, kế
    hoạch chỉ nói 3), nút dùng `aria-pressed`. Dòng `role="status"` luôn có trong DOM, chỉ đổi chữ (số kết quả hoặc
    "không có kết quả").
  - **Khoá i18n camelCase dù giá trị dữ liệu là kebab-case** (sửa sau `/review`): `FORM_LABEL_KEY` ánh xạ `verb-ing` →
    `grammar.structures.forms.verbIng`, khai báo `as const satisfies Record<StructureFormFilter, string>`: thêm loại
    mẫu mới mà quên nhãn thì typecheck báo lỗi (đã thử xoá một dòng).
  - Router: `BUILT_PATHS` thêm `/grammar`, thêm route con `/grammar/:level/:unit`; còn `/practice`, `/progress` là trang
    tạm.
  - **Số đo:** test 194 → 238 (thêm `GrammarPage`, `GrammarUnitPage`, `structureFilter`, router); chunk chính 155.85 kB
    gzip (PR #57 là 152.4; trang ngữ pháp không lazy). Kiểm trên bản build: tab cao 44px, không cuộn ngang ở 375 và
    1024px, phím mũi tên đổi URL, "gioi tu" ra 2 mẫu.
- **Lý do:** trình độ trong URL thì chia sẻ link và F5 vẫn đúng tab, giống query string của một action ASP.NET. Lọc
  bằng hàm thuần trên dữ liệu đã có nên test không cần render, và Phase 3 có thể chuyển sang query API mà component không
  đổi. `satisfies Record<…>` giống `switch` trên enum C# có kiểm đủ nhánh.
- **Phương án đã loại:** dùng thẳng giá trị dữ liệu làm khoá i18n (`forms.verb-ing`, sai quy tắc camelCase); lưu trình
  độ trong state (mất khi F5, không chia sẻ được); route riêng `/grammar/:level` (thêm một trang chỉ để chọn tab); tab
  chọn khi nhấn Enter thay vì khi đổi focus (mẫu "manual activation", cần thêm một bước mà danh sách unit hiện ngay
  không đắt); lọc cấu trúc theo trình độ (dữ liệu mẫu ít, chưa cần); `document.title` + focus `<h1>` theo route (vẫn
  ngoài phạm vi task).
- **Xem lại khi:**
  - Task 9 có chọn trình độ: mở `/grammar` ở trình độ của người dùng thay vì A1 khi URL không có `?level=`.
  - Phase 3: `filterStructurePatterns` thành tham số query của API nếu số mẫu lớn.
  - `document.title` + focus `<h1>` theo route (WCAG 2.4.2) vẫn chưa làm: task 8–9 hoặc nhánh riêng.
  - Hai comment cũ (review chỉ ra, chưa sửa vì ngoài phạm vi): `content/contentTypes.ts` ghi URL `/grammar/:level/:unit`
    "later", `content/navigation.ts` ghi "cards, grammar… show a placeholder"; sửa kèm task 8.
