---
paths:
  - "backend/**/*.cs"
  - "backend/**/*.csproj"
  - "backend/**/appsettings*.json"
---

# Backend (ASP.NET Core 10 + SQL Server) – áp dụng từ Phase 3

## Cấu trúc solution

```
backend/
  QuanDev.slnx
  src/
    QuanDev.Domain/          Entity, enum, quy tắc nghiệp vụ thuần (không phụ thuộc gì)
    QuanDev.Application/     Service, DTO, interface, validation
    QuanDev.Infrastructure/  EF Core DbContext, migration, repository, dịch vụ ngoài
    QuanDev.LearnApi/        Host cho learn-api.nhatquan.dev (Phase 3)
    QuanDev.AdminApi/        Host cho admin API (Phase 4)
  tests/
    QuanDev.UnitTests/
    QuanDev.IntegrationTests/
```

Chiều phụ thuộc: `Api → Application → Domain`, `Infrastructure → Application`. Domain không tham chiếu project nào.

## Code

- Controller mỏng: nhận request, gọi service, trả response. Không viết logic hay truy vấn DB trong controller.
- Không trả entity ra ngoài API; luôn map sang `XxxResponse`.
- Validate input (FluentValidation hoặc DataAnnotations) trước khi xử lý.
- Lỗi trả về theo chuẩn `ProblemDetails`.
- `async`/`await` từ đầu đến cuối, truyền `CancellationToken`. Cấm `.Result`, `.Wait()`, `async void`.
- `IDisposable` dùng `using`. Không tự `new DbContext`, lấy qua DI.
- Bật nullable reference types; xử lý `null` rõ ràng, không dùng `!` để lờ cảnh báo.
- Truy vấn chỉ đọc dùng `AsNoTracking()`. Phân trang mọi danh sách.

## Bảo mật

- Chỉ dùng EF Core / tham số hoá. Cấm ghép chuỗi SQL, cấm `FromSqlRaw` với dữ liệu người dùng.
- Secret để trong User Secrets (dev) hoặc biến môi trường (server), không để trong `appsettings.json`.
- CORS chỉ cho phép đúng các subdomain của dự án.
- Admin API bắt buộc xác thực và phân quyền.

## Database

- Thay đổi schema chỉ qua EF Core migration. Không sửa migration đã áp dụng; tạo migration mới.
- Chạy `dotnet ef database update` phải hỏi người dùng trước.
