---
paths:
  - "apps/**/*.{ts,tsx,css,json}"
  - "packages/**/*.{ts,tsx,css,json}"
---

# Frontend (React + TypeScript)

## Cấu trúc một app (ví dụ `apps/web`)

```
src/
  app/            App.tsx, ProfileProvider.tsx (tải profile một lần), router (nếu có)
  components/
    ui/           nút, thẻ, badge… dùng lại được, không chứa nội dung cụ thể
    layout/       Header, Footer, Section
  features/       mỗi section/tính năng một thư mục
    hero/         HeroSection.tsx, HeroSection.test.tsx, index.ts
    experience/
    projects/
  i18n/           index.ts, locales/vi.json, locales/en.json – CHỮ GIAO DIỆN
  content/        profileTypes.ts (DTO), profileApi.ts (getProfile), navigation.ts
    data/         profile.en.json, profile.vi.json – DỮ LIỆU NỘI DUNG (giống response API Phase 3)
  hooks/          useProfile.ts (ProfileContext + useProfile) …
  lib/  styles/  assets/
```

- `features/*` chỉ import từ `components/`, `hooks/`, `lib/`, `i18n/`, `content/` – không import chéo giữa các feature.
- Gói dùng chung trong `packages/<tên>`: tên `@quandev/<tên>`, `private`, `exports` liệt kê từng file được dùng; app
  khai báo `"@quandev/<tên>": "workspace:*"` và import theo tên gói, không dùng đường dẫn tương đối ra ngoài app. Hiện
  có `@quandev/ui` (chỉ `layout.css`; màu vẫn riêng từng app). Lý do: DECISIONS 2026-12-12 "Task 2".
- Mỗi thư mục feature có `index.ts` export ra ngoài.
- Router (`apps/learn`): bảng route `APP_ROUTES` ở `app/router.tsx`, đường dẫn và tab ở `content/navigation.ts`
  (`ROUTE_PATH`, `NAV_ITEMS`). Tab chưa có trang hiện `PlaceholderPage`, không để link chết; làm xong trang thì thêm
  đường dẫn vào `BUILT_PATHS` và thêm route thật (route con như `/grammar/:level/:unit` khai báo cạnh đó). Lý do: DECISIONS 2026-12-12 "Task 3".

## Chữ giao diện và dữ liệu nội dung

- **Chữ giao diện** (nhãn, nút, tiêu đề section, "Hiện tại", "Đang chuẩn bị", chữ thay ảnh): `i18n/locales/*.json`, đọc bằng `t()`.
- **Dữ liệu nội dung** (hero, tech stack, kỹ năng, kinh nghiệm, học vấn, ngoại ngữ, dự án, chứng chỉ, liên hệ): `content/data/profile.<lang>.json`, hình dạng = response `GET /api/profile?lang=` của Phase 3, kiểu trong `content/profileTypes.ts`.
- Section nội dung (skills, experience, projects, certifications, contact) bọc bằng `components/layout/Section.tsx`
  (`sectionId`, `title` đã dịch, `subtitle?`, `panelClassName?`): h2 đặt tên vùng, eyebrow "01 — …" tự lấy từ
  `getSectionEyebrow` (`NUMBERED_SECTIONS` = `NAV_ITEMS` + contact "05"; section mới có eyebrow thì thêm vào đó).
  `title` thường là chuỗi; `ReactNode` **chỉ chứa chữ** khi cần tô một phần (contact). `panelClassName`: khung bọc cả
  eyebrow, h2 và nội dung (thẻ gradient của contact). Lỗi của section
  là `<p>` với `t('section.loadError')` (không `role="alert"`), loading không thêm vùng `role="status"` – hero đã thông
  báo cho cả trang.
- Component lấy nội dung **chỉ qua `useProfile()`** (xử lý `status`: `loading` / `error` / `success`). `useProfile()` đọc Context do `app/ProfileProvider.tsx` cung cấp (bọc toàn trang trong `App.tsx`): cả trang tải profile **một lần** mỗi ngôn ngữ, mọi section dùng chung; gọi ngoài provider thì báo lỗi. Không gọi `getProfile` trong section.
- Không import JSON trong `content/data/`: ESLint chặn cả import tĩnh (`no-restricted-imports`) lẫn `import()` động (`no-restricted-syntax`); chỉ `content/profileApi.ts` được `import()` và test trong `content/` được import tĩnh. Chỉ `profileApi.ts` biết dữ liệu đến từ đâu. `apps/learn` có luật tương tự cho `content/data/` (chỉ `contentApi.ts`, qua `getVocabulary()`…).
- Quy ước dữ liệu:
  - Ngày là dữ liệu: `"YYYY-MM"` (học vấn `"YYYY"`), hiển thị bằng `components/ui/DateRange.tsx` (mỗi ngày là
    `<time dateTime>`, định dạng qua `lib/formatContentDate.ts`); chữ như "Hiện tại" truyền từ `t('period.present')`.
    Một ngày đơn (ngày đạt chứng chỉ): `components/ui/ContentDateText.tsx`.
  - `null` chỉ mang nghĩa nghiệp vụ, ghi trong comment của field (`endDate: null` = hiện tại, `earnedDate: null` = đang chuẩn bị, `imageUrl: null` = không có ảnh).
  - Chưa có dữ liệu → chuỗi placeholder `"[...]"` (ngày: `"[YYYY-MM]"`), hiển thị nguyên văn; hết placeholder trước khi deploy.
  - Không bịa dữ liệu CV (ngày, địa điểm, thành tích): không biết thì dùng placeholder hoặc hỏi.
  - Chỉ dùng string/number/boolean/null/mảng/object; không dùng union chuỗi (`'a' | 'b'`) vì import JSON suy ra `string`.
    Ngoại lệ có chủ ý: nội dung học của `apps/learn` (`content/contentTypes.ts`) dùng union (`CefrLevel`, `kind`…), `contentApi.ts` ép kiểu bằng `as` và `contentData.test.ts` kiểm giá trị thật. Lý do: DECISIONS 2026-12-12 "Task 4".
- Thêm/đổi field: sửa `profileTypes.ts` và **cả hai** file JSON cùng lúc; `profileData.test.ts` kiểm tra cùng cấu trúc, giá trị không phụ thuộc ngôn ngữ (id, ngày, link, tech) giống nhau, ngày đúng định dạng.

## Code

- Function component + hooks. Không class component.
- TypeScript `strict`. Không `any`; dữ liệu không rõ kiểu dùng `unknown` rồi thu hẹp.
- Props khai báo bằng `type`, destructure trong tham số. ESLint (`consistent-type-definitions`) bắt lỗi nếu dùng `interface`; `interface` chỉ dùng trong `.d.ts` để bổ sung kiểu cho thư viện (module augmentation).
- `@ts-expect-error` chỉ dùng khi cố ý kiểm tra một lỗi kiểu (ví dụ test khoá dịch sai) và luôn kèm mô tả: `// @ts-expect-error -- <lý do>` (luật `ban-ts-comment`). Không dùng `@ts-ignore`.
- Style bằng Tailwind. Gộp class bằng helper `cn()` (clsx + tailwind-merge) trong `lib/cn.ts`.
- Màu và font lấy từ design token trong `@theme` của `src/styles/index.css` (`bg-background`, `text-accent-teal`, `font-mono`); không viết mã hex hay tên font trong component. Cần màu mới thì thêm token ở đó.
  - Ngoại lệ duy nhất: màu cờ quốc gia trong `components/ui/FlagIcon.tsx` (là hình ảnh, không phải màu giao diện).
- Class Tailwind viết đủ tên (`'bg-accent-teal'`), không ghép chuỗi (`` `bg-${color}` ``) vì Tailwind quét source sẽ không thấy.
  - Danh sách class xoay vòng (`TIMELINE_ACCENTS`, `PROJECT_BANNERS`, `CERTIFICATION_ACCENTS`): mảng `as const`, comment
    ghi rõ màu theo **vị trí** trong danh sách hay theo mục; prop nhận một phần tử có kiểu `(typeof X)[number]` (phần tử
    là object thì export type có tên, vd `CertificationAccent`), không phải `string`.
- Bố cục trang (lý do: DECISIONS "Bố cục gọn hơn ở 100%"): khung rộng hết trang dùng `page-container` (chiều rộng
  `max-w-page` + lề `--spacing-page-gutter`), khoảng cách dọc section dùng `page-section`; không viết lại
  `mx-auto max-w-7xl px-4 sm:px-6 xl:px-8`. h1 trang dùng `text-display`, h2 section `text-section-title`, chữ phụ
  15px `text-body-sm`. Token nằm ở `packages/ui/layout.css` (import `@quandev/ui/layout.css`, dùng chung cho
  `apps/web` và `apps/learn`): đổi chiều rộng trang,
  lề, khoảng cách section và cỡ chữ token theo breakpoint thì sửa biến trong file đó, không thêm `lg:` ở từng
  component. Kích thước riêng của một component (hero: gap, padding, avatar, bio; header: padding) được dùng `lg:`
  tại chỗ.
  - Bên trong thẻ (padding, ô icon, icon, vị trí phụ thuộc padding) và dải tech dùng `p-scaled-*`/`px-scaled-*`/
    `py-scaled-*`/`top-scaled-*`/`size-scaled-*` (cùng thang số Tailwind, ×0.9 từ `lg`). Vùng bấm (`min-h-11`, `size-11`)
    giữ utility thường. Khoảng cách giữa thẻ (`gap-scaled-*`) và banner (`h-scaled-*`) cũng co.
  - Thêm token chữ (`--text-*`) hoặc utility `*-scaled-*` mới vào `layout.css` thì thêm vào `extendTailwindMerge` của
    `lib/cn.ts` **ở mọi app có `cn()`** (hiện `apps/web` và `apps/learn`, hai bản chép giống nhau) + test: tailwind-merge coi `text-<lạ>` là màu và xoá nó khi gặp `text-muted`.
  - Từ `lg` chữ `text-base`/`text-lg`/`text-xl`/`text-body-sm` nhỏ hơn 10% (biến đổi trong media query): đo chiều cao
    dòng trên trình duyệt hoặc dùng `em`/`lh`, không viết cứng `h-6`/`h-7` theo cỡ chữ cũ.
- Lưới thẻ: 4 cột bắt đầu từ `xl`, không từ `lg` (ở 1024px thẻ chỉ còn ~180–220px): `grid sm:grid-cols-2 xl:grid-cols-4`.
- Cỡ chữ / khoảng cách: dùng thang có sẵn khi gần bản thiết kế (22px → `text-xl`, 17px → `text-lg`); giá trị tuỳ ý
  (`text-[22px]`) chỉ khi lệch rõ. Kiểm tra lại padding ở 375px – thẻ lồng trong vùng có lề trái (timeline) cần padding
  nhỏ hơn trên điện thoại (`p-6 sm:p-8`).
- HTML đúng cấu trúc: `<ul>`/`<ol>` chỉ chứa `<li>`; phần trang trí (đường dọc timeline) đặt ở phần tử bọc ngoài.
  - `<ul>`/`<ol>` không có dấu đầu dòng (mặc định sau preflight Tailwind, trừ `list-disc`/`list-decimal`) phải có
    `role="list"`: Safari + VoiceOver bỏ vai trò danh sách khi `list-style: none`. Khung xương `aria-hidden` thì không
    cần. `App.test.tsx` kiểm tra mọi danh sách trên trang.
- CSS toàn cục (`./styles/index.css`) import trong `main.tsx` **trước** `App`, để CSS riêng của component nằm sau style nền.
- Animation (lý do: `docs/DECISIONS.md`), luôn tôn trọng `prefers-reduced-motion`:
  - Lặp vô hạn hoặc chạy một lần lúc tải trang (chữ xuất hiện, con trỏ nhấp nháy, viền xoay, thẻ trôi): CSS. Khai báo
    `--animate-*` + `@keyframes` trong `@theme` của `src/styles/index.css`, dùng trong component **chỉ** với tiền tố
    `motion-safe:` (`motion-safe:animate-fade-up`); hover dịch chuyển cũng vậy (`motion-safe:hover:-translate-y-0.5`).
  - Theo cuộn hoặc theo tương tác cần JS (xuất hiện khi cuộn, kéo, chuyển trạng thái): Motion, kiểm tra `useReducedMotion`.
    - Xuất hiện khi cuộn: dùng `components/ui/Reveal.tsx` (`as="li"` cho thẻ trong `<ul>`/`<ol>`, `order={index}` cho
      thẻ cùng hàng), không viết `whileInView` riêng. Chỉ cho nội dung dưới hero, không cho khung xương.
    - `m.*` và `LazyMotion` chỉ nằm trong `components/ui/RevealMotion.tsx` (chunk lazy, `LazyMotion strict` mỗi phần
      tử); không import tĩnh `m`/`LazyMotion`/`domAnimation` ở file khác (kéo ~13 kB gzip vào chunk đầu trang, kiểm tra
      gzip chunk chính khi build); ESLint chặn các import đó ngoài `RevealMotion.tsx` và chặn `motion.*` ở mọi nơi.
      Đổi luật `no-restricted-imports` thì sửa trong `restrictedImports()` của `eslint.config.js` (block theo file
      thay toàn bộ options). Chỉ animate `opacity`/`transform` (không CLS). Thẻ có hover nhấc lên vẫn dùng `translate` của Tailwind – cộng dồn với
      `transform` của Motion, không giành nhau.
  - `apps/learn` (task 6): Motion chỉ dùng cho thẻ vào/ra ở `features/cards/CardTransition.tsx` (kiểm tra `useReducedMotion`, `domAnimation` nạp động qua `motionFeatures.ts`); **không** có luật ESLint chặn import Motion như web. Lý do: DECISIONS 2026-12-12 "Task 6".
  - `apps/learn` hiệu ứng canvas/âm thanh: logic là hàm thuần nhận phụ thuộc tiêm vào (`lib/confetti.ts` nhận `random` và
    `FrameScheduler`, `lib/soundEffects.ts` nhận `AudioContextFactory`), component/hook chỉ nối vào React
    (`components/ui/ConfettiBurst.tsx`, `hooks/useSoundEffects.ts`). Confetti không render khi giảm chuyển động; âm thanh
    **không** tắt theo giảm chuyển động (chỉ theo nút trong cài đặt). Không thêm thư viện hiệu ứng. Lý do: DECISIONS
    2026-12-12 "Giao diện learn theo bản mẫu".
  - Nội dung tự chạy quá 5 giây (dải chạy ngang…): có nút tạm dừng (`aria-pressed`, nhãn cố định) – WCAG 2.2.2.
    Dừng bằng `animation-play-state` luôn kèm variant (`motion-safe:hover:`, `motion-safe:group-data-paused:`) để quy
    tắc đứng sau `motion-safe:animate-*` trong CSS (shorthand `animation:` đặt lại `running`). Không dừng theo
    `group-hover`/`group-focus-within` của vùng chứa nút: bấm "Chạy" xong chuột và focus còn ở nút nên dải vẫn đứng.
  - Tailwind quét cả comment: không viết tên class dạng `[prop:value]` trong comment (sinh CSS thừa).
- Hiệu ứng nền / quầng sáng lớn: dùng `radial-gradient` (`bg-radial-[closest-side] from-<token> to-transparent`), không
  dùng `filter: blur` lớn (nặng trên điện thoại khi đang chuyển động).
  - Ngoại lệ `apps/learn`: blur chỉ từ `md` (768px), luôn viết dạng `md:blur-[…]` / `md:backdrop-blur-[…]`, không có
    blur ở mặc định (điện thoại). `bg-page-glow` sáng 18%, từ `md` là 25% (`--page-glow-alpha`). Đổi độ sáng quầng hoặc
    dời khối nổi thì đo lại tương phản chữ `muted` (≥ 4.5:1 trên nền trang và trên thẻ, ở 768–1920px). Lý do và số đo:
    DECISIONS 2026-12-12 "Blur và quầng sáng 25% từ 768px". `apps/web` vẫn không blur.
  - Lớp quầng bằng radial-gradient **không** thêm `rounded-full`: gradient đã tròn sẵn, cắt khung thành hình tròn sẽ
    cắt ngang chỗ màu còn nhạt và để lại viền tròn mảnh. Viền/vòng sáng cần mềm khi đang xoay: `mask-image:
    radial-gradient(...)` tròn (vd `avatar-ring-mask`), chỉ animate `transform` – không blur.
- Phần tử cố ý tràn ra ngoài (quầng sáng, thẻ trôi): `overflow-x-clip` đặt trên phần tử **rộng hết màn hình**, không đặt
  trên khung `max-w` (sẽ cắt giữa màn hình). Phần chứa chữ chỉ lồi ra tối đa 16px (bằng lề nhỏ nhất, `--spacing-page-gutter` ở điện thoại).
- `key` trong danh sách phải duy nhất và ổn định: không dùng giá trị có thể trùng (class, nhãn); danh sách tĩnh không
  đổi thứ tự thì dùng `index`.
- Khung xương (loading): cùng class kích thước với nội dung thật (hằng số dùng chung), đo ở 375px và 1440px với **cả EN
  và VI**; giả định nào về dữ liệu (số nút, có huy hiệu…) thì ghi comment trong file khung xương.
  - Ngoại lệ: section bắt đầu dưới màn hình đầu (từ `#experience` trở xuống) dùng khung xương **gần đúng** – cùng khung
    (class thẻ, padding, gap) nhưng số dòng không đo từng độ rộng. Lúc người dùng cuộn tới thì dữ liệu gần như luôn đã
    có, và xô lệch ngoài viewport hầu như không tính vào CLS. Ghi rõ "gần đúng" trong comment của file khung xương.
- Thẻ và khối khung xương dùng chung từ `components/ui/` (`CARD_CLASS`, `CARD_HOVER_CLASS`, `SKELETON_BONE_CLASS`);
  class riêng của thẻ (padding, layout, `relative`) thêm ở feature, không sửa hằng dùng chung.
  - `apps/learn` còn có `PRIMARY_BUTTON_CLASS`/`GHOST_BUTTON_CLASS` (`components/ui/buttonClasses.ts`) và
    `PAGE_TITLE_CLASS`/`PAGE_DESCRIPTION_CLASS` (`components/layout/pageClasses.ts`); trang mới dùng các hằng này. Chữ
    trắng trên gradient dùng stop `accent-pink-strong`/`accent-violet-strong` (màu nhấn thường không đủ 4.5:1).
- Phần tử nằm trong vùng `overflow-x-auto` (hàng tab cuộn ngang) không dùng `box-shadow` lớn: `overflow-y` cũng thành
  `auto` nên bóng bị cắt thành ô vuông mờ.
- Ảnh: có `alt`, `width`/`height`, `loading="lazy"` trừ ảnh đầu trang (ảnh đầu trang: không lazy, `fetchPriority="high"`). Ưu tiên `.webp`.
  - Ảnh nội dung có kích thước quy ước, ghi trong comment của field và kiểm tra đường dẫn trong `profileData.test.ts`
    (ảnh dự án: 1280×720 WebP, `/images/projects/<id>.webp`); `width`/`height` lấy từ hằng theo quy ước đó.
  - Avatar: vuông 720×720 WebP chất lượng ~0.8, dưới 80 KB (ảnh hiển thị lớn nhất 312px CSS ở `lg` → đủ màn 2×/3×). Kích thước ảnh
    chọn theo kích thước hiển thị đo trên trình duyệt × mật độ điểm ảnh, không theo file gốc.
- Danh sách nội dung có thể rỗng (Phase 3, API): không render `<ul>`/`<ol>` rỗng. Mặc định ẩn lưới
  (`… && list.length > 0 && <ul>`), không thêm dòng báo trống; test với mảng `[]`: không có list, h2 vẫn có. Mẫu:
  `CertificationsSection`, `ProjectsSection`, `BackgroundCards`.
  - Thẻ có tiêu đề + danh sách (học vấn, ngoại ngữ): danh sách rỗng thì ẩn **cả thẻ**, không để tiêu đề trên thẻ trống.
  - Phần chỉ tồn tại vì danh sách (dải tech, dòng `join(' · ')` trong `<p>`): mảng rỗng thì không render, kể cả nút
    điều khiển đi kèm.
- Mọi chữ giao diện qua `t('...')`, dữ liệu nội dung qua `useProfile()` (xem mục trên); không viết cứng chữ trong component. Thêm khoá mới thì thêm **cả** `vi.json` và `en.json`.
  - Ngoại lệ: tên ngôn ngữ viết bằng chính ngôn ngữ đó (endonym: `English`, `Tiếng Việt`) và mã `EN`/`VI` trong `i18n/languages.ts`, `components/ui/LanguageSwitcher.tsx` – không dịch. Phần tử chứa chữ khác ngôn ngữ trang phải có thuộc tính `lang` (WCAG 3.1.2).
  - Ngoại lệ: logo thương hiệu `<nhatquan.dev />` trong `components/layout/Header.tsx` – không dịch. Learn:
    `BRAND_NAME = 'EnglishUp'` trong `apps/learn/src/components/layout/Header.tsx` (`lang="en"`), cũng không dịch.
  - Ngoại lệ: tên thương hiệu của link mạng xã hội (`LinkedIn`, `GitHub`, `Facebook`) trong
    `features/contact/contactLinks.ts` – không dịch.
  - Ngoại lệ: `hero.fallbackName` (tên hiển thị trong i18n) chỉ dùng cho `<h1>` của hero ở trạng thái `error` – lúc đó
    không có profile để đọc `displayName`. Mọi trạng thái khác lấy tên qua `useProfile()`.
  - `en.json` là file gốc cho kiểu khoá (`src/i18n/i18next.d.ts`): gõ sai khoá thì typecheck báo lỗi; `locales.test.ts` kiểm tra hai file cùng bộ khoá.
  - Nhãn cho giá trị union của dữ liệu (`'verb-ing' | 'to-verb' …`): không dùng giá trị dữ liệu làm khoá i18n (khoá
    luôn camelCase); ánh xạ qua bảng `as const satisfies Record<Union, string>` rồi `t(TABLE[value])`, để thiếu nhãn
    là lỗi typecheck. Mẫu: `FORM_LABEL_KEY` trong `apps/learn/src/features/grammar/StructureSection.tsx`.
  - Đổi ngôn ngữ qua `changeLanguage()` của `src/i18n` (lưu localStorage; handler `languageChanged` gọi
    `applyDocumentMeta()` trong `documentMeta.ts` để đổi `<html lang>`, `document.title` và meta description), không
    gọi thẳng `i18n.changeLanguage`.
- Cấu hình công khai (URL…) lấy từ biến `VITE_*` qua `src/lib/config.ts`, không viết cứng trong component. Mỗi biến được kiểm tra hai lần: lúc build (`vite.config.ts`, build hỏng nếu thiếu (biến bắt buộc) hoặc sai) và lúc tải trang (`config.ts`). Biến bật/tắt tính năng (`VITE_LEARN_URL`) dùng `parseOptionalEnvUrl`: trống → `null`, component không render phần đó; có giá trị mà sai vẫn làm build hỏng. Biến mới: thêm vào `.env.example`, `src/env.d.ts`, kiểm tra build trong `vite.config.ts`, `test.env` và `env:` của CI. Không bao giờ đặt secret trong `VITE_*` (bị nhúng vào JS gửi cho trình duyệt).
  - Claude không đọc/ghi được mọi file `.env*`, kể cả `.env.example` (quy tắc deny trong `.claude/settings.json`): biến mới thì đưa nội dung dòng cần thêm để người dùng tự sửa, không tìm cách khác để ghi.
  - `vite.config.ts` và `build/*.ts` chạy trong Node: chỉ import file không dùng `import.meta.env`/DOM, và viết đủ
    đuôi `.ts` (`./src/lib/parseEnvUrl.ts`). URL kiểm tra bằng `parseEnvUrl('<TÊN_BIẾN>', …)` (thêm tên vào
    `UrlVariableName`).
  - Biến chỉ dùng lúc build (`VITE_SITE_URL`: canonical, Open Graph, sitemap) không đi qua `config.ts`: kiểm tra trong
    `vite.config.ts` + trong plugin dùng nó; vẫn thêm vào `.env.example`, `env.d.ts` (comment "không đọc trong app"), CI.
- SEO / `<head>`: thẻ meta sinh lúc build bằng `build/seoPlugin.ts` (hàm thuần ở `build/seoDocuments.ts`), không viết
  tay trong `index.html`. Chữ ở nhóm `meta` của i18n; `src/i18n/documentMeta.ts` đổi `lang`, title, description khi
  đổi ngôn ngữ. Ảnh xem trước là `public/og-image.jpg` (1200×630, JPEG vì có ảnh chụp;
  tên file ở `build/og-image/imageFiles.ts`). Đổi tên/chức danh/avatar/tên miền/favicon thì vẽ lại ảnh OG và icon PNG
  bằng `build/og-image/` (README trong đó). Ảnh vẽ lại: gửi người dùng xem trước (bản trong scratchpad) rồi mới ghi đè
  vào `public/`.
  - Comment trong file SVG/XML không được chứa `--` (ảnh không giải mã được).
- Ngôn ngữ chọn được lưu localStorage. Thứ tự ưu tiên khi tải trang: **localStorage > mặc định `en`** (không tự nhận theo ngôn ngữ trình duyệt). Tiếng Việt chọn bằng nút cờ. Lý do: `docs/DECISIONS.md`.

## Accessibility và hiệu năng

- Dùng thẻ đúng nghĩa: `<button>`, `<a href>`, `<nav>`, `<section>`, một `<h1>` mỗi trang.
- Nút chỉ có icon phải có `aria-label`. Vùng bấm tối thiểu 44×44px.
- Nút/link có chữ hiển thị mà vẫn đặt `aria-label`: tên phải **bắt đầu bằng** chữ hiển thị (WCAG 2.5.3 Label in Name,
  axe `label-content-name-mismatch`), vd nút ngôn ngữ `EN` → `EN (English)`.
- Mọi link/nút dùng `FOCUS_RING_CLASS` từ `components/ui/focusClasses.ts`; không viết lại chuỗi `focus-visible:outline-…`.
- Phím tắt một phím (Space, Enter, 1–4…): gắn `onKeyDown` trên vùng bọc (`role="group"` có tên, `tabIndex={-1}`), **không** gắn `document`; bỏ qua `event.repeat` và phím có Ctrl/Meta/Alt; phần tử `button` đang focus giữ Space/Enter của nó; ngoài vùng không `preventDefault` (Space vẫn cuộn trang, WCAG 2.1.4). Khi một màn hình thay thế phần đang focus (nút bị gỡ), chuyển focus vào tiêu đề của màn hình mới (`tabIndex={-1}` + `ref`). Mẫu: `features/cards/StudySession.tsx`.
- Tab chọn nội dung (`role="tablist"`): theo mẫu WAI-ARIA – roving tabindex, ←/→ vòng quanh, Home/End, bỏ qua phím
  có Alt/Ctrl/Meta, mỗi tab một `tabpanel` (`aria-controls`/`aria-labelledby` từ `useId`, panel ẩn có `hidden`); panel
  chỉ `tabIndex={0}` khi bên trong không có phần tử focus được. Tab đổi nội dung theo URL thì lưu ở query
  (`setSearchParams(…, { replace: true, preventScrollReset: true })`). Header điều hướng là `<nav>` + link, không phải
  tablist. Mẫu: `apps/learn/src/features/grammar/LevelTabs.tsx`.
- Thông báo trạng thái (đang tải…): vùng `role="status"` (hoặc `aria-live`) **luôn có trong DOM**, chỉ đổi chữ bên trong;
  không thêm vùng cùng lúc với chữ, không kèm `aria-busy` trên vùng cha. Lỗi chặn nội dung dùng `role="alert"`.
  - Thông báo tạm (vd "Đã sao chép email"): hết thời gian thì **xoá chữ về rỗng, không gỡ phần tử**, để lần sau vẫn được
    đọc. Nút giữ tên cố định (chỉ đổi icon), không đổi nhãn theo kết quả (bị đọc hai lần cùng status).
  - Tính năng phụ thuộc API trình duyệt có thể thiếu (Clipboard API ngoài https): không có API thì không render nút,
    vẫn để cách làm tay (vd email hiện thành chữ); API báo lỗi thì báo trong vùng status.
- Độ tương phản chữ ≥ 4.5:1.
  - Chữ trên nền gradient/trong suốt (thẻ gradient, chữ gradient): đo ở điểm **nhạt nhất** của nền và màu **tối nhất**
    của chữ (chữ lớn ≥ 3:1). Thẻ có chữ đặt trên gradient dùng nền đặc (`bg-surface` dưới gradient), để đốm sáng nền
    trang không lọt qua làm số đo đổi theo vị trí. Ghi số đo vào DECISIONS. Thẻ "mờ" (trạng thái phụ) dùng màu `text-muted`/viền, không dùng `opacity` cho cả thẻ.
- Trạng thái không chỉ dựa vào màu (WCAG 1.4.1): kèm chữ (nhãn qua `t()`) và một dấu hiệu khác (icon, viền nét đứt),
  như thẻ chứng chỉ "Đang chuẩn bị".
- Icon: lucide-react (`apps/learn` chưa cài: trang chủ dùng emoji `aria-hidden` như bản mẫu; cần icon thì hỏi cài). Không dùng logo/thương hiệu của người khác (vd Anthropic/Claude) làm hình trang trí.
- Mục tiêu Lighthouse ≥ 90 cho cả 4 mục (Performance, Accessibility, Best Practices, SEO).
- Mobile-first: thiết kế từ 375px trở lên.
