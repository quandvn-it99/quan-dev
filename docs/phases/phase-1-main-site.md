# Phase 1 – Trang chính tĩnh (nhatquan.dev)

## Mục tiêu

Trang profile song ngữ VI/EN dùng làm CV online, nhìn chuyên nghiệp, nhanh, đạt chuẩn accessibility. Chưa có backend.

## Definition of Done

- Tất cả section trong ROADMAP Phase 1 hoàn thành, nội dung thật (không còn placeholder `[...]`)
- Chạy tốt từ 375px đến 1440px
- Lighthouse ≥ 90 ở cả 4 mục; Playwright + axe xanh
- CI xanh trên `main`; đã deploy lên nhatquan.dev

## Thiết kế tham chiếu

Bản thiết kế trên Claude: https://claude.ai/artifact/VqtXpjJprBxczYy3TcFBAb

- Đọc mã nguồn: công cụ claude-artifacts `read_file`, slug `e993573f-6da3-4aa6-9028-81b3c4ff14b4`,
  path `project/Main.dc.html` (HTML + CSS của mọi section; text VI/EN trong object `T` ở cuối file)
- Khác biệt đã chốt so với bản thiết kế: nút ngôn ngữ ghi `VI` (thiết kế ghi `VN`), vùng bấm 44px (thiết kế 40px),
  link luyện tiếng Anh là `learn.nhatquan.dev` (thiết kế ghi `english.[TÊN-MIỀN]`)
- Khác biệt về nội dung (2026-12-05):
  - **Không hiển thị số điện thoại** (hero `{{t.phone}}` và mọi chỗ khác): web và repo đều public
  - Bỏ dự án Chùa Online, mọi chỗ nhắc Unity/game (tech strip, kỹ năng "Khác", kinh nghiệm freelance);
    dự án chỉ gồm web, app desktop, app mobile
  - Thời gian kinh nghiệm (`// [X] năm kinh nghiệm`) hiển thị năm + tháng ("4 năm 11 tháng"), tính từ ngày bắt đầu
    sớm nhất trong kinh nghiệm (`getExperienceDuration` + `formatExperienceDuration`), không lưu cứng
  - Chức danh FPT là Software Engineer (thiết kế ghi Developer)
  - Nội dung lấy từ `apps/web/src/content/data/profile.<lang>.json`, không lấy từ object `T` nữa

- Nền tối `#0B0F14`, chữ `#E6E8EB`, phụ `#A9B1BA`
- Màu nhấn: teal `#5EEAD4`, tím `#A5B4FC`, cam `#F5B971`, xanh lá `#86EFAC`
- Font: Be Vietnam Pro (chữ), JetBrains Mono (nhãn, code)
- Hiệu ứng: đốm sáng trôi nền, viền ảnh đại diện xoay, chữ tên gradient chạy, dải công nghệ chạy ngang, thẻ nổi khi hover, xuất hiện khi cuộn

## Thư viện

| Thư viện | Dùng cho |
|---|---|
| vite, react, react-dom, typescript | nền tảng |
| tailwindcss v4 + @tailwindcss/vite | giao diện |
| @fontsource/be-vietnam-pro, @fontsource-variable/jetbrains-mono | font tự host |
| motion | animation |
| lucide-react | icon |
| i18next, react-i18next | VI/EN (tự đọc localStorage, không dùng languagedetector – xem DECISIONS) |
| clsx, tailwind-merge | gộp class (`cn()`) |
| eslint, prettier, prettier-plugin-tailwindcss | chất lượng code |
| vitest, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event, jsdom | unit test |
| @playwright/test, @axe-core/playwright | e2e + accessibility |

## Cấu trúc

```
apps/web/
  index.html
  build/             seoPlugin.ts, seoDocuments.ts, imageToolPlugin.ts, og-image/ (công cụ vẽ ảnh, ngoài bundle)
  public/            favicon.svg, og-image.jpg, icon PNG, site.webmanifest, cv.pdf (robots.txt, sitemap.xml sinh lúc build)
  src/
    app/                 App.tsx, ProfileProvider.tsx
    components/layout/   Header.tsx, Footer.tsx, Section.tsx
    components/ui/       Button.tsx, Badge.tsx, LanguageSwitcher.tsx, FlagIcon.tsx, DateRange.tsx,
                         cardClasses.ts, skeletonClasses.ts, focusClasses.ts (thẻ là hằng class, không có Card.tsx)
    features/            hero/, skills/ (gồm TechMarquee), experience/, projects/, certifications/, contact/
    i18n/                index.ts, locales/vi.json, locales/en.json
    content/             profileTypes.ts, profileApi.ts, navigation.ts, data/profile.en.json, data/profile.vi.json
    hooks/               useProfile.ts
    lib/                 cn.ts, parseYearMonth.ts, formatContentDate.ts, getExperienceDuration.ts, formatExperienceDuration.ts
    styles/index.css
  e2e/               homePage.ts (openHomePage), home.spec.ts, language-switch.spec.ts, tech-marquee.spec.ts,
                     accessibility.spec.ts (Playwright, playwright.config.ts + tsconfig.e2e.json cạnh package.json)
```

## Task (mỗi task = 1 nhánh = 1 PR)

1. `chore/p1-init-web-app` – pnpm workspace, Vite React TS, ESLint, Prettier, script chuẩn
2. `ci/p1-github-actions` – `.github/workflows/ci.yml` (nguồn duy nhất của CI; job `e2e` tạm comment), bật branch protection cho `main`
3. `chore/p1-tailwind-setup` – Tailwind v4, font, màu, `cn()`
4. `feat/p1-i18n-setup` – i18next, `LanguageSwitcher` có cờ, lưu localStorage
5. `feat/p1-header-footer` – header dính, menu, link learn.nhatquan.dev
   - Thêm trước task 6: `feat/p1-profile-content` (PR #12, xong) – lớp dữ liệu nội dung (`profile.<lang>.json`,
     `getProfile`, `ProfileProvider` + `useProfile`); các section từ task 6 lấy nội dung qua `useProfile()`
6. `feat/p1-hero-section` (PR #14, xong)
   - Thêm sau: `chore/p1-avatar-glow` (PR #38, xong) – quầng sáng avatar tĩnh bằng radial-gradient + vòng conic xoay
     làm mềm bằng `mask-image`, bỏ `filter: blur`
7. `feat/p1-skills-and-marquee` (PR #16, xong)
8. `feat/p1-experience-timeline` (PR #19, xong)
9. `feat/p1-projects-section` (PR #21, xong)
   - Khác thiết kế: tên dự án là `<h3>` trong thân thẻ (thiết kế chỉ có tên trong khung màu), bỏ chữ `[SCREENSHOT]`
10. `feat/p1-certifications-section`
11. `feat/p1-contact-section` (PR #27, xong)
    - Khác thiết kế: bỏ nút Zalo (gắn số điện thoại); thêm nút sao chép email + lời mời ngắn; icon lucide chung cho
      LinkedIn/GitHub/Facebook; cỡ h2 giữ như các section khác (thiết kế 36–64px)
12. Tách 2 PR, làm tuần tự (12a merge xong mới plan 12b):
    - 12a. `feat/p1-seo-meta` (PR #31, xong; gộp task 13 cũ): title/description/Open Graph/JSON-LD sinh lúc build
      (`build/seoPlugin.ts`, URL từ `VITE_SITE_URL`), title + description đổi theo ngôn ngữ, favicon bằng path,
      `site.webmanifest`, `robots.txt` + `sitemap.xml`, ảnh OG + icon PNG vẽ bằng `build/og-image/`, đo Lighthouse
      mobile trước/sau (không cần sửa LCP, xem DECISIONS)
    - 12b. `feat/p1-scroll-reveal` (PR #33, xong): chỉ animation khi cuộn (Motion, `Reveal` + chunk lazy `RevealMotion`). Nền đốm sáng + lưới chấm đã làm ở task 6
      (`PageBackground.tsx`)
13. _(gộp vào 12a)_
14. `test/p1-playwright-e2e` (PR #35, xong)
    - Bỏ comment job `e2e` trong `.github/workflows/ci.yml`
    - Thêm check `E2E – Playwright + axe` vào ruleset `protect-main` của `main` (đã làm 2026-12-06)
15. `chore/p1-deploy` – Cloudflare Pages (cấu hình: DECISIONS "Hosting: Cloudflare Pages"; phần repo PR #40, xong;
    production đã lên 2026-12-06, xong; Facebook/LinkedIn do người dùng kiểm tra)
    - Lighthouse mobile trên `https://nhatquan.dev` (2026-12-06, 3 lần): trung vị 96 / 100 / 100 / 100 (Performance /
      Accessibility / Best Practices / SEO); Performance 96 / 97 / 83, lần 83 có LCP mô phỏng 3.4 s (hai lần kia
      1.0–1.1 s), CLS 0, `benchmarkIndex` 1796–1839
    - Responsive: đã kiểm tra 375, 640, 1024, 1280, 1440px, cả EN và VI
    - Trong repo: `VITE_LEARN_URL` tuỳ chọn, trống thì Header ẩn link "Practice English" (production ẩn tới Phase 2);
      ghi DECISIONS, comment `ci.yml`, ROADMAP, HANDOFF, CLAUDE.md
    - Người dùng (sau khi PR merge): tạo project Pages nối repo, preview = None, biến môi trường, gắn `nhatquan.dev`
    - Sau deploy: Lighthouse mobile trên `https://nhatquan.dev` (3 lần, trung vị), kiểm tra `robots.txt`,
      `sitemap.xml`, canonical/`og:url`, `og-image.jpg`, chuyển `http` → `https`; người dùng chạy Facebook Sharing
      Debugger + LinkedIn Post Inspector
    - Ngoài phạm vi: DNS/cấu hình `learn.`, tracking/analytics, `_headers`/`_redirects`, trang 404
16. `chore/p1-layout-scale` (PR #41, xong): bố cục từ `lg` bằng 90% bản đầu, token + utility trong
    `src/styles/layout.css` (DECISIONS "Bố cục gọn hơn ở 100%")

## Điểm cần học trong phase này

- Component, props, state, hooks (`useState`, `useEffect`) – so sánh với WebForms/Razor
- TypeScript type cho props và dữ liệu
- Tailwind utility class
- i18n và context
- Viết test với Testing Library và Playwright
- Quy trình nhánh → PR → review → merge
