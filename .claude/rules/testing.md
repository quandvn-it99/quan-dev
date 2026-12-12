# Testing

- Tính năng mới có test đi kèm trong cùng nhánh.
- Frontend unit/component: Vitest + React Testing Library, file đặt cạnh component (`X.test.tsx`).
  - Test hành vi người dùng thấy (`getByRole`, `getByText`), không test chi tiết cài đặt.
  - Tương tác (click, gõ phím) dùng `@testing-library/user-event` (`const user = userEvent.setup()`), không dùng `fireEvent`.
  - Mock tự được dọn trước mỗi test (`vite.config.ts`), không cần gọi `mockRestore()` / `mockClear()`:
    - `restoreMocks: true`: trả lại hàm gốc cho mọi `vi.spyOn` (ví dụ `console.error`). Không áp dụng cho `vi.fn()`
      (từ Vitest 3), kể cả `vi.fn` tạo trong `vi.mock` – các mock đó sống suốt cả file test.
    - `clearMocks: true` (mặc định của Vitest 5, ghi rõ trong config): xoá lịch sử gọi (`toHaveBeenCalledTimes` đếm lại
      từ 0) của mọi mock, nhưng **giữ** implementation, kể cả `mockResolvedValueOnce`/`mockRejectedValueOnce` chưa dùng
      → mỗi giá trị `…Once` phải được test đó dùng hết.
  - Test "sau khi tải xong" phải `await findBy…` phần **chỉ có sau khi tải** (vd thẻ `<h3>`), không chờ phần có cả lúc
    `loading` (h2 của `Section`, region) – nếu không test chỉ xanh nhờ test trước đã tải sẵn dữ liệu. Chạy riêng file
    (`pnpm exec vitest run <file>`) để chắc nó xanh khi đứng một mình.
  - Chữ bị phần tử con tách ra (`01/2022 — Present` có `<time>` bên trong): `getByText('…')` mặc định chỉ đọc text node
    trực tiếp của phần tử nên không tìm thấy → dùng hàm matcher so `element.textContent` (`fullText` dùng chung
    trong `src/test/textMatchers.ts`). Test có giả định về dữ liệu thật thì assert luôn giả định đó ở đầu test (vd
    `[id, endDate]`), để khi dữ liệu đổi test báo đúng nguyên nhân. Kể cả test chỉ sửa một mục (`withFirstProject`)
    rồi tìm theo tên: assert `profile.projects[0]?.id` trước.
  - Phần trang trí `aria-hidden` vẫn bị `getByText` tìm thấy (chỉ `ByRole` bỏ qua) → kiểm tra nó biến mất bằng số lần
    xuất hiện của chữ (`getAllByText(name)` có độ dài 1).
  - Hẹn giờ (thông báo tự xoá sau 3 s…): `const user = setupFakeTimers()` từ `src/test/fakeTimers.ts` thay cho
    `userEvent.setup()` – gồm `vi.useFakeTimers()`, stub global `jest` (Testing Library chỉ tự đẩy đồng hồ khi thấy Jest;
    thiếu stub thì mọi click treo tới hết giờ) và `advanceTimers`, tự dọn khi test kết thúc. **Không** dùng
    `shouldAdvanceTime` (thời gian thật lọt vào đồng hồ giả, mốc ms chập chờn). Kết quả đến sau promise (clipboard):
    `await act(async () => { await Promise.resolve(); })` sau click; đẩy đồng hồ trong `act(() => vi.advanceTimersByTime(ms))`.
    Kiểm tra sát mốc (`2999` vẫn hiện, `+1` thì hết) và chạy file vài lần liên tiếp.
  - Clipboard: `userEvent.setup()` gắn clipboard giả vào `navigator` (jsdom không có) → `vi.spyOn(navigator.clipboard,
    'writeText')`. Giả lập trình duyệt không có API: `Reflect.deleteProperty(navigator, 'clipboard')` và assert
    `'clipboard' in navigator` là `false` trước khi render.
  - Test có router (`apps/learn`): `renderRoute(path)` trong `src/test/renderRoute.tsx` dựng `APP_ROUTES` bằng
    `createMemoryRouter` (mỗi test một lịch sử, không dùng `window.location`); chỉ `App.test.tsx` render `<App />` với
    router trình duyệt. `setup.ts` gán `window.scrollTo = vi.fn()` vì jsdom không có và `ScrollRestoration` gọi nó.
  - `src/test/setup.ts` xoá localStorage và đưa ngôn ngữ về `en` trước mỗi test; test cần tiếng Việt thì tự đổi trong test.
  - `setup.ts` cũng cài `matchMedia` giả và đặt **giảm chuyển động** trước mỗi test: `Reveal` render phần tử thường, test
    component không tải chunk `RevealMotion`. Test animation thật: `setPrefersReducedMotion(false)`
    (`src/test/reducedMotion.ts`) + `stubIntersectionObserver()` (`src/test/intersectionObserver.ts`, jsdom không có
    IO) + `MotionGlobalConfig.skipAnimations`. Phần tử tạm của `Suspense` được thay bằng phần tử Motion (node mới):
    tìm lại phần tử và gọi `scrollIntoView` trong `waitFor`. Motion để `opacity: 0.001` lúc ẩn nên `toBeVisible()`
    không phân biệt được – đọc `element.style.opacity`. Chunk lazy lỗi: `vi.resetModules()` + `vi.doMock('./X', () =>
    { throw … })` rồi `await import` lại component (`React.lazy` nhớ kết quả theo module); chunk treo: `vi.doMock`
    trả `new Promise(() => undefined)` + `setupFakeTimers()`. Mẫu: `Reveal.test.tsx`.
  - Motion giữ **một IntersectionObserver cho cả file test** (theo `document`, không `disconnect`):
    `stubIntersectionObserver` giữ danh sách observer suốt file, chỉ gỡ global sau mỗi test. Từ test thứ hai chunk lazy
    đã nạp nên phần tử Motion có thể render ngay (không qua phần tử tạm) – đừng assert phải có bước thay phần tử.
  - Canvas và Web Audio (`apps/learn`): test hàm thuần bằng phụ thuộc giả (`FrameScheduler` chạy frame bằng tay, context
    canvas giả ghi lời gọi, `AudioContext` giả có `createOscillator`/`createGain` là `vi.fn`), kiểm đúng hàm được gọi
    với đúng tham số. Component `ConfettiBurst`: `vi.spyOn(HTMLCanvasElement.prototype, 'getContext')` + stub
    `requestAnimationFrame`/`cancelAnimationFrame`, `setPrefersReducedMotion(false)`; kiểm cả khi giảm chuyển động
    (không có canvas, không gọi `getContext`). Mẫu: `lib/confetti.test.ts`, `lib/soundEffects.test.ts`,
    `components/ui/ConfettiBurst.test.tsx`. Learn có `src/test/fakeTimers.ts` chép từ web.
  - Test trang có phím tắt (`apps/learn`, `features/cards/CardsPage.test.tsx`): mock `content/contentApi` bằng `vi.mock` + `mockResolvedValue`; bọc hàm thuần cần kiểm lời gọi bằng `vi.fn(original)` trong `vi.mock(..., importOriginal)` (logic thật vẫn chạy). Phím chỉ chạy khi focus trong vùng học: `focusStudyArea()`; cần biết handler có `preventDefault` không thì `dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true }))` rồi đọc `event.defaultPrevented`. Space trên nút đang focus: nhấn giữ `user.keyboard('[Space>]')` – thẻ chưa lật lúc nhấn, chỉ lật khi nhả; test `{Enter}`/`' '` một lần không phân biệt được lật một hay hai lần. Test bảo vệ một guard thì thử phá guard (mutation) để chắc test đỏ. `setup.ts` của learn đặt giảm chuyển động mặc định (như web): animation Motion không chạy trong test trừ khi `setPrefersReducedMotion(false)`.
  - Trang đọc nhiều loại nội dung (`apps/learn`, `features/grammar/`): dữ liệu giả đặt trong `<feature>TestData.ts`
    cạnh test, cố ý lộn thứ tự và có trường hợp biên (trình độ không có unit, unit `points: []`) để test sắp xếp và
    trạng thái trống; test router (`router.test.tsx`) dùng dữ liệu thật nên assert giả định (`getGrammarUnits()` có
    `a1-unit-1`…) trước khi render. Giá trị URL có thể khác hoa thường thì `it.each(['b1', 'B1'])`.
  - Code Node trong `build/` (plugin Vite, middleware): **không** đặt `// @vitest-environment node` (setup.ts cần
    `document` nên cả file lỗi); jsdom vẫn dùng được `node:http`. Middleware test bằng server thật
    `createServer(...).listen(0, '127.0.0.1')` + thư mục tạm `mkdtemp`, không mock request/response. Hook của plugin
    gọi thẳng (`plugin.transformIndexHtml`, `generateBundle.call(fakeContext, …)`), xem `build/seoPlugin.test.ts`.
  - Test dữ liệu nội dung (`apps/learn/src/content/contentData.test.ts`): đọc qua `getX()` của `contentApi.ts`, kiểm id không trùng, giá trị union (`CEFR_LEVELS`…), đáp án hợp lệ từng loại câu hỏi và kiểu runtime của field chính (`as` trong `contentApi.ts` không được compiler kiểm). Thêm loại nội dung hoặc từ chia thể (go/went) thì sửa test tương ứng.
- E2E: Playwright trong `apps/<app>/e2e/` (cấu hình `apps/<app>/playwright.config.ts`, tsconfig riêng
  `tsconfig.e2e.json`), chạy `pnpm --filter web test:e2e` (hoặc `pnpm e2e`). Chi tiết và lý do: DECISIONS (task 14).
  - Luồng chính: tải trang, menu cuộn tới section, đổi VI/EN, dải tech (nút Tạm dừng + rê chuột), axe – trên
    Chromium desktop 1280×720 (1 project). **Chưa có** (lý do: DECISIONS task 14, mục "Đã loại"): kích thước điện
    thoại, link "Luyện tiếng Anh" mở đúng địa chỉ; reveal và sao chép email chỉ có test unit.
  - E2E dành cho thứ jsdom không làm được: CSS thật (hover, `animation-play-state`), cuộn, axe. Không screenshot trong
    test, `retries: 0` (test chập chờn phải lộ ra).
  - Test chạy trên bản build (`pnpm exec vite build && pnpm exec vite preview`, cổng **4174**, `--strictPort`, không
    dùng lại server có sẵn). Vitest bỏ qua `e2e/**` (`exclude` trong `vite.config.ts`) vì trùng đuôi `.spec.ts`.
  - Trước `pnpm e2e` tắt `web-preview` (4173) do Claude mở: Vite chỉ cho một tiến trình `vite preview` mỗi project
    (`vite:command-lock`), e2e dừng ngay khi đang có preview khác.
  - Phần tử đang chạy animation (dải tech): `locator.hover()`/`click()` chờ phần tử đứng yên nên treo → dùng
    `page.mouse.move(x, y)` với toạ độ lấy từ phần tử đứng yên bên cạnh (nút Tạm dừng).
  - Nhiều ngôn ngữ/biến thể: mỗi giá trị một `test(...)` trong vòng `for` (như `[Theory]` xUnit), không gộp bằng
    `test.step` – một bước lỗi sẽ che các bước sau.
  - Chữ mong đợi đọc từ `src/i18n/locales/*.json`, `src/i18n/languages.ts` (`LANGUAGE_NAMES`) và
    `src/content/navigation.ts`, không viết cứng. Chờ profile tải
    xong bằng `openHomePage()` (`e2e/homePage.ts`: h1 có tên trong `profile.<lang>.json`, khung xương cũng có h1).
    ESLint tắt `no-restricted-imports` cho `e2e/` để đọc JSON nội dung.
  - Đặt ngôn ngữ trước khi tải: `page.addInitScript` ghi `localStorage`; mỗi ngôn ngữ một page mới.
  - Axe: tag `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `reducedMotion: 'reduce'` (phần chưa cuộn tới `opacity:
    0.001` làm sai tương phản). Lỗi `serious`/`critical` làm test đỏ; `minor`/`moderate` thành annotation `warning`
    (xem trong HTML report) + file `axe-<tên lần quét>.json` đính kèm. Phần chỉ có khi **không** giảm chuyển động
    (nút Tạm dừng dải tech) quét riêng bằng `AxeBuilder.include(selector)` ở chế độ chuyển động mặc định.
  - Cuộn mượt (`scroll-smooth`): chờ bằng `expect.poll` tới khi đỉnh section bằng `scroll-padding-top`, không đo ngay.
  - Test không ổn định sau 2 lần sửa: dừng, `test.fixme` + lý do, ghi HANDOFF mục "Còn treo", báo người dùng.
- Kiểm tra trên trình duyệt (pane của Claude, cấu hình `web-preview` sau khi build; learn dùng `learn-preview`, cổng 4176, cùng cách):
  - Pane bị ẩn hoặc cửa sổ app không trong tầm nhìn: rAF chạy ~1 frame/giây hoặc dừng hẳn, IntersectionObserver không
    báo → animation/reveal trông như "kẹt". Đo trước số frame/giây (rAF trong 1 s). Không đủ thì dùng Edge headless qua
    CDP (WebSocket của Node, `--remote-debugging-port`, cờ `--disable-renderer-backgrounding`, và
    `Page.startScreencast` để render đều frame); chuột thật bằng `Input.dispatchMouseEvent`, giảm chuyển động/in bằng
    `Emulation.setEmulatedMedia`. Không sửa code vì lỗi chỉ thấy trong công cụ đo.
  - Kích thước: 375, 1024, 1280, 1440px; đổi giao diện chữ thì xem **cả EN và VI**. Kiểm tra không có thanh cuộn ngang
    (`scrollWidth > clientWidth`).
  - Pane có thể chạy chậm animation: ảnh chụp ngay sau khi tải có thể trống hoặc chữ còn mờ → chụp lại vài lần.
    Khi đo bằng `getBoundingClientRect`, chờ `document.getAnimations()` xong hoặc đo phần tử không có animation
    (fade-up còn lệch 32px làm sai số đo).
  - `html` có `scroll-smooth`: `scrollTo` chưa tới đích ngay → tạm đặt `style.scrollBehavior = 'auto'` khi đo.
  - Xem trạng thái đang tải: tạm thêm độ trễ vào `getProfile`, build, đo, rồi hoàn tác và kiểm tra `git diff` sạch.
  - Giảm chuyển động: kiểm tra trong CSS đã build mọi `animation:` nằm trong `@media (prefers-reduced-motion:no-preference)`.
    Xem giao diện khi giảm chuyển động: pane không giả lập được → tạm xoá các `CSSMediaRule` `no-preference` bằng JS
    (dev server, `<style>` sửa được), rồi tải lại trang.
  - Tương tác (hover, bấm nút, Tab + Enter): dùng thao tác thật của `computer` (`ref` hoặc toạ độ), không gọi
    `element.click()` bằng script – script không tạo hover/focus nên không bắt được lỗi kiểu "dừng mãi khi chuột ở nút".
    Toạ độ `computer` tính theo khung ảnh chụp, không phải pixel CSS khi viewport bị thu nhỏ: ưu tiên `ref`, hoặc đo hệ
    số bằng một lần hover rồi đọc `clientX`.
  - Đo animation đang chạy bằng `el.getAnimations()[0].currentTime` (theo thời gian), không bằng `transform` (pane cập
    nhật chậm).
  - `web-preview` báo "Found another Vite preview process" (tiến trình khác giữ cổng 4173, có thể còn sau khi phiên kia
    đóng) → không tắt tiến trình đó. Nó đọc `dist/` từ đĩa nên vẫn phục vụ bản vừa build: mở thẳng
    `http://localhost:4173/?v=<số mới>#…` bằng `preview_start { url }` (query mới để trình duyệt không dùng `index.html`
    cũ trong cache; kiểm tra `document.scripts` khớp tên chunk vừa build). Cấu hình `web` (dev server) có thể cũng bị
    khoá cổng 5173 tương tự.
- Ảnh chụp cho mô tả PR (desktop 1280×720 + mobile 375×812): pane có thể bị thu nhỏ, Playwright MCP cần Chrome (máy
  này không có) → script Node tạm trong scratchpad dùng `@playwright/test` của `apps/web` (`createRequire`),
  `PLAYWRIGHT_BROWSERS_PATH=D:\DevCache\ms-playwright`, `reducedMotion: 'reduce'`, chờ h1 rồi chụp JPEG từ
  `web-preview` (4173; learn: `learn-preview` 4176). Xem lại ảnh trước khi `--attach`.
- Lighthouse: cách đo (Edge headless, `--port`, `--user-data-dir` riêng, 3 lần lấy trung vị) ở mục Lighthouse của
  `docs/DECISIONS.md`. Build với `VITE_SITE_URL=http://localhost:4173`. Điểm Performance tụt mà LCP không đổi: so
  `environment.benchmarkIndex` trong JSON với lần đo trước – máy bận thì TBT tăng theo, không phải lỗi code. Số mô
  phỏng (Lantern) nhảy hai mức (vd LCP 0.8 / 1.6 s) mà không do máy bận: đo thêm `--throttling-method=devtools` (số đo
  thật, chậm hơn nhiều nên chỉ so trước/sau cùng cách đo) và xem phần tử LCP trước khi đổ cho thay đổi mới.
  Phần tử LCP: audit `lcp-breakdown-insight` trong JSON (`nodeLabel`, `selector`, `subpart` theo thời gian thật); bản
  Lighthouse hiện tại không còn audit `largest-contentful-paint-element`. Ghi rõ số là Lantern hay devtools.
  Production (`https://nhatquan.dev`): đo thẳng URL, không cần build; giữ JSON trong scratchpad tới khi ghi xong DECISIONS.
  Thêm thư viện/import vào component: so gzip chunk chính (`index-*.js`) với `main`; tăng thì tìm nguồn bằng build
  tạm `--sourcemap` + `source-map-js` (có sẵn trong node_modules), không cài plugin phân tích.
- Backend (Phase 3+): xUnit. Unit test cho service; integration test cho API với SQL Server thật (Testcontainers nếu có Docker, nếu không thì LocalDB).
- Trước khi báo xong việc: `format:check`, lint, typecheck, test đều phải xanh (giống CI). Test lỗi thì sửa code, không sửa test cho qua trừ khi test sai.
