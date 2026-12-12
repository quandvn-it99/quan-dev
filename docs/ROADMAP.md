# Roadmap

Trạng thái: ⬜ Chưa làm · 🟦 Đang làm · ✅ Xong

## Phase 1 – Trang chính tĩnh (nhatquan.dev) 🟦

Chi tiết: `docs/phases/phase-1-main-site.md`

- [x] Khởi tạo monorepo pnpm + `apps/web` (Vite, React, TS strict, ESLint, Prettier)
- [x] GitHub Actions CI chạy trên mọi PR (PR #2; job e2e bật ở PR #35)
- [x] Branch protection cho `main`: bắt buộc CI xanh, không bắt buộc approve (ruleset `protect-main`, repo public)
- [x] Tailwind CSS v4, font Be Vietnam Pro + JetBrains Mono, design token màu (PR #5; font tự host bằng `@fontsource`)
- [x] i18n VI/EN (react-i18next), nút đổi ngôn ngữ có cờ SVG (EN / VI), lưu localStorage, mặc định `en` (PR #8)
- [x] Header dính + menu + link "Luyện tiếng Anh" (learn.nhatquan.dev) (PR #10; URL qua `VITE_LEARN_URL`, hamburger dưới 1024px; task 15: biến trống thì ẩn link, production ẩn tới Phase 2)
- [x] Lớp dữ liệu nội dung CV: `profile.<lang>.json` + `getProfile` + `ProfileProvider`/`useProfile`, dữ liệu thật, không số điện thoại (PR #12)
- [x] Hero: ảnh đại diện viền xoay, giới thiệu, nút CTA (PR #14; nút "Tải CV" ẩn tới khi có file PDF; quầng sáng tĩnh + vòng sáng xoay không dùng blur ở PR #38)
- [x] Nền toàn trang: 3 đốm sáng trôi chậm + lưới chấm (PR #14, kéo từ task 12 lên)
- [x] Dải công nghệ chạy ngang (PR #16; nút tạm dừng WCAG 2.2.2, đứng yên khi giảm chuyển động)
- [x] Kỹ năng (PR #16; component `Section` dùng chung cho các section sau)
- [x] Kinh nghiệm (timeline FPT Software + freelance), học vấn, ngoại ngữ (PR #19; ngày là `<time dateTime>`)
- [x] Dự án (PR #21; khung gradient chờ ảnh chụp 1280×720 WebP, lưới 2 cột từ 1024px)
- [x] Chứng chỉ Claude Certified (PR #25; thẻ chưa đạt: viền nét đứt + nhãn "Đang chuẩn bị", link xác minh khi có)
- [x] Liên hệ + footer (footer PR #10; section Liên hệ PR #27: thẻ gradient, eyebrow "05", sao chép email, không Zalo)
- [x] Không render `<ul>` rỗng cho projects, experience, skills (PR #29; thẻ học vấn/ngoại ngữ rỗng ẩn cả thẻ, dải tech ẩn khi rỗng)
- [x] Animation khi cuộn (Motion), tôn trọng reduced-motion (PR #33, task 12b; `Reveal` + chunk lazy `RevealMotion`, chunk chính giữ ~111 kB gzip, chunk treo/lỗi thì hiện nội dung không animation)
- [x] Bố cục gọn hơn ở 100%: từ `lg` bằng 90% bản đầu, token dùng chung trong `styles/layout.css` (PR #41; Phase 2 chuyển sang `packages/ui/layout.css`, PR #48)
- [x] Responsive (375px → 1440px) (kiểm tra ở 375, 640, 1024, 1280, 1440px, cả EN và VI)
- [x] SEO: title, meta description, Open Graph, favicon, `robots.txt`, `sitemap.xml` (PR #31, task 12a; JSON-LD Person, URL qua `VITE_SITE_URL`, ảnh OG vẽ bằng `build/og-image/`)
- [ ] File CV PDF cho nút "Tải CV"
- [x] Vitest + Testing Library cho component chính (làm cùng từng task: 17 file test component cho mọi section, header, footer, `Section`, `App`; 36 file / 279 test lúc PR #35)
- [x] Playwright e2e + axe accessibility (PR #35, task 14; 8 test Chromium trên bản build, axe chặn `serious`/`critical`, job `E2E – Playwright + axe` trong CI)
- [x] Lighthouse ≥ 90 cả 4 mục (PR #44; mobile trên `https://nhatquan.dev` 2026-12-06, Lantern 3 lần, trung vị 96 / 100 / 100 / 100; chi tiết: DECISIONS "Hosting")
- [x] Deploy nhatquan.dev (task 15: Cloudflare Pages tự build từ `main`, cấu hình trong DECISIONS "Hosting"; phần repo PR #40; production đã lên 2026-12-06; Facebook Sharing Debugger / LinkedIn Post Inspector do người dùng kiểm tra)

## Phase 2 – Luyện tiếng Anh (learn.nhatquan.dev) 🟦

Chi tiết: `docs/phases/phase-2-learn.md` (MVP: thẻ từ lặp lại ngắt quãng, ngữ pháp theo unit, trắc nghiệm, tiến độ)

- [x] `apps/learn` khởi tạo: Vite, React, TS strict, ESLint, Vitest, Playwright (config), Tailwind, i18n VI/EN, job CI `Learn` (task 1, PR #46)
- [x] Chuyển `layout.css` sang `packages/ui` (task 2, PR #48; gói `@quandev/ui`, chỉ layout – màu của learn chuyển sau)
- [x] Router + khung app: react-router-dom, header có 5 tab, trang chủ tối thiểu, trang tạm, `lang`/`title` theo ngôn ngữ, `cn()` (task 3, PR #49)
- [x] Dữ liệu mẫu: 50 từ vựng, 15 unit ngữ pháp A1–C1, 25 mẫu cấu trúc, 30 câu hỏi + `contentApi.ts` + test dữ liệu (task 4, PR #51; nội dung do Claude viết, cần người dùng đọc lại)
- [x] Lõi lặp lại ngắt quãng `lib/srs.ts` + 23 test (task 5, PR #53; bước học 1 phút, 10 phút rồi 1/3/7/14/30 ngày; chưa lưu localStorage, để task 9)
- [x] Thẻ từ: thẻ lật 3D, 4 mức đánh giá, hàng đợi thẻ đến hạn, màn hình chờ/trống/hoàn thành (task 6, PR #55; chưa lưu localStorage, "thêm từ của riêng bạn" chuyển sang task 9)
- [x] Giao diện theo bản mẫu: token màu/bo góc/bóng riêng của learn, header kính + viên tab trượt, thương hiệu EnglishUp, trang chủ hero + mẹo hôm nay + 4 thẻ, confetti canvas khi xong phiên thẻ, âm thanh Web Audio (lib + hook, chưa nối) (PR #57, ngoài danh sách task; chỉ các trang đã có)
- [x] Màn rộng (từ 768px): blur cho khối nền nổi, header, thẻ và mặt trước thẻ từ, quầng nền 25% (điện thoại giữ bản nhẹ: không blur, 18%); tương phản muted ≥ 4.52:1 (PR #59, ngoài danh sách task)
- [x] Ngữ pháp theo unit: tab trình độ A1–C1 (`?level=`), trang unit `/grammar/:level/:unit`, mục "Cấu trúc đi kèm" có tìm kiếm (bỏ dấu tiếng Việt) và lọc theo loại (task 7, PR #61)
- [ ] Trắc nghiệm nhiều dạng (task 8)
- [ ] Tiến độ, cài đặt trình độ, mục tiêu, thêm từ của riêng bạn (task 9)
- [ ] e2e + axe, deploy learn.nhatquan.dev (task 10–11)

## Phase 3 – Backend (learn-api.nhatquan.dev) ⬜

- [ ] Solution ASP.NET 10 theo `.claude/rules/backend.md`
- [ ] EF Core + SQL Server, migration đầu tiên
- [ ] API cho Phase 2, Swagger/OpenAPI
- [ ] xUnit unit + integration test
- [ ] Nối `apps/learn` vào API thật
- [ ] CI cho backend, deploy

## Phase 4 – Admin (admin.nhatquan.dev) ⬜

- [ ] Xác thực + phân quyền admin
- [ ] Admin API
- [ ] `apps/admin`: quản lý nội dung Phase 2 / dữ liệu Phase 3
- [ ] Dự án trên trang chính: khi nhiều dự án (> 4–6) thì thêm `isFeatured` + `sortOrder` vào API Phase 3 (admin
  quản lý); trang chính chỉ hiện dự án nổi bật, hoặc thêm nút "Xem thêm"
- [ ] Deploy
