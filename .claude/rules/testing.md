# Testing

- Tính năng mới có test đi kèm trong cùng nhánh.
- Frontend unit/component: Vitest + React Testing Library, file đặt cạnh component (`X.test.tsx`).
  - Test hành vi người dùng thấy (`getByRole`, `getByText`), không test chi tiết cài đặt.
- E2E: Playwright trong `e2e/`, mỗi luồng chính một file `.spec.ts`:
  - trang tải được, menu cuộn tới đúng section, đổi ngôn ngữ VI/EN, link "Luyện tiếng Anh" mở đúng địa chỉ
  - quét accessibility bằng `@axe-core/playwright`, không cho phép lỗi mức `serious`/`critical`
  - chạy trên Chromium desktop và một kích thước điện thoại
- Backend (Phase 3+): xUnit. Unit test cho service; integration test cho API với SQL Server thật (Testcontainers nếu có Docker, nếu không thì LocalDB).
- Trước khi báo xong việc: `format:check`, lint, typecheck, test đều phải xanh (giống CI). Test lỗi thì sửa code, không sửa test cho qua trừ khi test sai.
