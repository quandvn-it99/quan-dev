---
paths:
  - "apps/**/*.{ts,tsx,css,json}"
  - "packages/**/*.{ts,tsx,css,json}"
---

# Frontend (React + TypeScript)

## Cấu trúc một app (ví dụ `apps/web`)

```
src/
  app/            App.tsx, providers, router (nếu có)
  components/
    ui/           nút, thẻ, badge… dùng lại được, không chứa nội dung cụ thể
    layout/       Header, Footer, Section
  features/       mỗi section/tính năng một thư mục
    hero/         HeroSection.tsx, HeroSection.test.tsx, index.ts
    experience/
    projects/
  i18n/           index.ts, locales/vi.json, locales/en.json
  content/        dữ liệu tĩnh có cấu trúc (dự án, chứng chỉ…) – text hiển thị vẫn qua i18n
  hooks/  lib/  styles/  assets/
```

- `features/*` chỉ import từ `components/`, `hooks/`, `lib/`, `i18n/`, `content/` – không import chéo giữa các feature.
- Mỗi thư mục feature có `index.ts` export ra ngoài.

## Code

- Function component + hooks. Không class component.
- TypeScript `strict`. Không `any`; dữ liệu không rõ kiểu dùng `unknown` rồi thu hẹp.
- Props khai báo bằng `type`, destructure trong tham số. ESLint (`consistent-type-definitions`) bắt lỗi nếu dùng `interface`; `interface` chỉ dùng trong `.d.ts` để bổ sung kiểu cho thư viện (module augmentation).
- `@ts-expect-error` chỉ dùng khi cố ý kiểm tra một lỗi kiểu (ví dụ test khoá dịch sai) và luôn kèm mô tả: `// @ts-expect-error -- <lý do>` (luật `ban-ts-comment`). Không dùng `@ts-ignore`.
- Style bằng Tailwind. Gộp class bằng helper `cn()` (clsx + tailwind-merge) trong `lib/cn.ts`.
- Màu và font lấy từ design token trong `@theme` của `src/styles/index.css` (`bg-background`, `text-accent-teal`, `font-mono`); không viết mã hex hay tên font trong component. Cần màu mới thì thêm token ở đó.
  - Ngoại lệ duy nhất: màu cờ quốc gia trong `components/ui/FlagIcon.tsx` (là hình ảnh, không phải màu giao diện).
- Class Tailwind viết đủ tên (`'bg-accent-teal'`), không ghép chuỗi (`` `bg-${color}` ``) vì Tailwind quét source sẽ không thấy.
- CSS toàn cục (`./styles/index.css`) import trong `main.tsx` **trước** `App`, để CSS riêng của component nằm sau style nền.
- Animation bằng Motion; luôn tôn trọng `prefers-reduced-motion` (dùng `useReducedMotion`).
- Ảnh: có `alt`, `width`/`height`, `loading="lazy"` trừ ảnh đầu trang. Ưu tiên `.webp`.
- Mọi text hiển thị qua `t('...')`. Thêm khoá mới thì thêm **cả** `vi.json` và `en.json`.
  - Ngoại lệ: tên ngôn ngữ viết bằng chính ngôn ngữ đó (endonym: `English`, `Tiếng Việt`) và mã `EN`/`VI` trong `i18n/languages.ts`, `components/ui/LanguageSwitcher.tsx` – không dịch. Phần tử chứa chữ khác ngôn ngữ trang phải có thuộc tính `lang` (WCAG 3.1.2).
  - Ngoại lệ: logo thương hiệu `<quan.dev />` trong `components/layout/Header.tsx` – không dịch.
  - `en.json` là file gốc cho kiểu khoá (`src/i18n/i18next.d.ts`): gõ sai khoá thì typecheck báo lỗi; `locales.test.ts` kiểm tra hai file cùng bộ khoá.
  - Đổi ngôn ngữ qua `changeLanguage()` của `src/i18n` (lưu localStorage + cập nhật `<html lang>`), không gọi thẳng `i18n.changeLanguage`.
- Cấu hình công khai (URL…) lấy từ biến `VITE_*` qua `src/lib/config.ts`, không viết cứng trong component. Mỗi biến được kiểm tra hai lần: lúc build (`vite.config.ts`, build hỏng nếu thiếu) và lúc tải trang (`config.ts`). Biến mới: thêm vào `.env.example`, `src/env.d.ts`, kiểm tra build trong `vite.config.ts`, `test.env` và `env:` của CI. Không bao giờ đặt secret trong `VITE_*` (bị nhúng vào JS gửi cho trình duyệt).
  - Claude không đọc/ghi được mọi file `.env*`, kể cả `.env.example` (quy tắc deny trong `.claude/settings.json`): biến mới thì đưa nội dung dòng cần thêm để người dùng tự sửa, không tìm cách khác để ghi.
  - `vite.config.ts` chạy trong Node: chỉ import file không dùng `import.meta.env`/DOM, và viết đủ đuôi `.ts` (`./src/lib/parseLearnUrl.ts`).
- Ngôn ngữ chọn được lưu localStorage. Thứ tự ưu tiên khi tải trang: **localStorage > mặc định `en`** (không tự nhận theo ngôn ngữ trình duyệt). Tiếng Việt chọn bằng nút cờ. Lý do: `docs/DECISIONS.md`.

## Accessibility và hiệu năng

- Dùng thẻ đúng nghĩa: `<button>`, `<a href>`, `<nav>`, `<section>`, một `<h1>` mỗi trang.
- Nút chỉ có icon phải có `aria-label`. Vùng bấm tối thiểu 44×44px.
- Độ tương phản chữ ≥ 4.5:1.
- Mục tiêu Lighthouse ≥ 90 cho cả 4 mục (Performance, Accessibility, Best Practices, SEO).
- Mobile-first: thiết kế từ 375px trở lên.
