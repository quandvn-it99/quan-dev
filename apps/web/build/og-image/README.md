# Công cụ vẽ ảnh OG và icon PNG

Vẽ các file ảnh trong `apps/web/public/` mà không làm được bằng SVG:

| File | Kích thước | Dùng cho |
|---|---|---|
| `og-image.jpg` | 1200×630 (JPEG, có ảnh chụp nên PNG quá nặng) | ảnh xem trước khi chia sẻ link (LinkedIn, Facebook, Zalo, X) |
| `apple-touch-icon.png` | 180×180 | icon khi thêm vào màn hình chính iPhone/iPad |
| `icon-192.png`, `icon-512.png` | 192, 512 | `site.webmanifest` (Android) |

Không nằm trong bundle của trang: `vite build` chỉ lấy `apps/web/index.html` làm entry và `src/` không import gì từ
`build/`.

## Khi nào phải vẽ lại

- Đổi `hero.fullName`, `hero.displayName`, `hero.headline` hoặc `techStack` trong `src/content/data/profile.en.json`
- Thay ảnh đại diện `public/images/avatar.webp` (vuông 720×720 WebP, chất lượng ~0.8, dưới 80 KB)
- Đổi tên miền (`VITE_SITE_URL`, hiện ở góc dưới ảnh OG)
- Sửa `public/favicon.svg` (icon PNG vẽ từ file này)

## Cách chạy

1. `apps/web/.env.local` có `VITE_SITE_URL` (tên miền hiện trên ảnh; đổi tạm được bằng ô nhập trên trang).
2. Chạy dev server:

   ```powershell
   pnpm --filter web dev
   ```

3. Mở `http://localhost:5173/build/og-image/`, chờ dòng trạng thái báo "Done", xem lại từng ảnh.
4. Bấm **"Save all to apps/web/public/"**: dev server ghi đè 4 file vào `apps/web/public/`
   (`build/imageToolPlugin.ts`, chỉ có khi chạy `vite dev`, chỉ nhận đúng 4 tên file ở `imageFiles.ts`).
   Cách khác: bấm từng link "Download" rồi tự chép vào `apps/web/public/` (giữ đúng tên file).
   - Đổi ô tên miền xong thì bấm ra ngoài ô (hoặc Enter) để vẽ lại trước khi lưu.
   - Nút Save từ chối lưu ("Nothing saved: …") nếu lần vẽ cuối bị lỗi (thiếu `VITE_SITE_URL`, avatar không tải được);
     ô nhập và nút bị khoá trong lúc vẽ/lưu. Endpoint chỉ nhận request từ chính trang này (kiểm tra `Origin`).
5. Build lại, kiểm tra `dist/` có ảnh mới. Sau deploy: Facebook Sharing Debugger / LinkedIn Post Inspector để mạng xã
   hội tải lại ảnh (họ giữ cache ảnh cũ).
