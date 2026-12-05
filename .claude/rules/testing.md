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
  - `src/test/setup.ts` xoá localStorage và đưa ngôn ngữ về `en` trước mỗi test; test cần tiếng Việt thì tự đổi trong test.
- E2E: Playwright trong `e2e/`, mỗi luồng chính một file `.spec.ts`:
  - trang tải được, menu cuộn tới đúng section, đổi ngôn ngữ VI/EN, link "Luyện tiếng Anh" mở đúng địa chỉ
  - quét accessibility bằng `@axe-core/playwright`, không cho phép lỗi mức `serious`/`critical`
  - chạy trên Chromium desktop và một kích thước điện thoại
- Kiểm tra trên trình duyệt (pane của Claude, cấu hình `web-preview` sau khi build):
  - Kích thước: 375, 1024, 1280, 1440px; đổi giao diện chữ thì xem **cả EN và VI**. Kiểm tra không có thanh cuộn ngang
    (`scrollWidth > clientWidth`).
  - Pane có thể chạy chậm animation: ảnh chụp ngay sau khi tải có thể trống hoặc chữ còn mờ → chụp lại vài lần.
    Khi đo bằng `getBoundingClientRect`, chờ `document.getAnimations()` xong hoặc đo phần tử không có animation
    (fade-up còn lệch 32px làm sai số đo).
  - `html` có `scroll-smooth`: `scrollTo` chưa tới đích ngay → tạm đặt `style.scrollBehavior = 'auto'` khi đo.
  - Xem trạng thái đang tải: tạm thêm độ trễ vào `getProfile`, build, đo, rồi hoàn tác và kiểm tra `git diff` sạch.
  - Giảm chuyển động: kiểm tra trong CSS đã build mọi `animation:` nằm trong `@media (prefers-reduced-motion:no-preference)`.
- Backend (Phase 3+): xUnit. Unit test cho service; integration test cho API với SQL Server thật (Testcontainers nếu có Docker, nếu không thì LocalDB).
- Trước khi báo xong việc: `format:check`, lint, typecheck, test đều phải xanh (giống CI). Test lỗi thì sửa code, không sửa test cho qua trừ khi test sai.
