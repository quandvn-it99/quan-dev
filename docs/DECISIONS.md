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

## 2026-12-04 · Squash merge, PR tiêu đề `#<số> - …`

- **Lý do:** mỗi PR là một commit trên `main`, dễ đọc lịch sử; số trong tiêu đề lấy đúng số GitHub cấp nên không lệch.
