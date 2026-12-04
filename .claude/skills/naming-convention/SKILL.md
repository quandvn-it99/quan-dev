---
name: naming-convention
description: Kiểm tra tên file, thư mục, component, biến, hàm, class, bảng, khoá i18n trong phần code đã thay đổi theo quy tắc của dự án. Dùng khi người dùng gọi /naming-convention hoặc hỏi về quy tắc đặt tên.
argument-hint: "[fix]"
allowed-tools: Bash(git diff *) Bash(git status *) Bash(git ls-files *)
---

# /naming-convention

Tham số: $ARGUMENTS (`fix` = tự sửa sau khi báo cáo; trống = chỉ báo cáo)

## Quy tắc

Đọc `.claude/rules/naming.md`. Đó là nguồn duy nhất, không tự thêm quy tắc khác.

## Phạm vi

Chỉ kiểm tra phần thay đổi, không quét cả dự án:
- `git diff HEAD --name-only` (đã và chưa stage)
- `git ls-files --others --exclude-standard` (file mới chưa track)
- Đọc `git diff HEAD` để xem các tên mới được thêm vào trong file.

## Kiểm tra

1. Tên file và thư mục
2. Tên component, props type, hook, hàm, biến, boolean, handler, hằng số, type
3. C#: class, interface, method async, field private, DTO, controller, test method
4. Entity, bảng, cột, migration, URL API
5. Khoá i18n: đúng camelCase và có đủ ở cả `vi.json` lẫn `en.json`
6. Nhánh hiện tại đúng mẫu `<loại>/p<phase>-<mô-tả>`

## Báo cáo (tiếng Việt)

Bảng: `File:dòng | Tên hiện tại | Đề xuất | Quy tắc vi phạm`. Không có lỗi → "Đặt tên đúng quy tắc ✓".

## Sửa (chỉ khi có `fix`)

- Đổi tên và cập nhật **mọi chỗ tham chiếu** (import, export, test, i18n).
- Đổi tên file bằng `git mv` để giữ lịch sử.
- Sau khi sửa chạy `lint` và `typecheck` của app liên quan.
- Không commit.
