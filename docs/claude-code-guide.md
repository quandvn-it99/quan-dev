# Cách làm việc với Claude Code trong dự án này

## Mỗi thứ trong `.claude/` dùng để làm gì

| Thành phần | Nạp khi nào | Dùng cho |
|---|---|---|
| `CLAUDE.md` | Mọi phiên, tự động | Bức tranh tổng: dự án là gì, phase nào, lệnh, điều cấm |
| `.claude/rules/*.md` | Không có `paths`: mọi phiên. Có `paths`: chỉ khi Claude đụng file khớp | Quy ước chi tiết (đặt tên, git, frontend, backend, test) |
| `.claude/skills/*/SKILL.md` | Khi bạn gõ `/tên-skill` (hoặc Claude thấy liên quan, nếu skill cho phép) | Quy trình nhiều bước lặp lại: commit, merge, start phase… |
| `.claude/agents/*.md` | Khi được gọi | "Trợ lý con" có ngữ cảnh riêng, ví dụ code-reviewer chỉ đọc diff |
| `.claude/settings.json` | Mọi phiên | Quyền: lệnh nào chạy luôn, lệnh nào phải hỏi, lệnh nào cấm |
| `.mcp.json` | Mọi phiên | Công cụ ngoài, ví dụ Playwright MCP để Claude mở trình duyệt xem trang |
| `docs/HANDOFF.md` | Mọi phiên (được import trong CLAUDE.md) | "Sổ bàn giao": đang ở đâu, việc tiếp theo |

Quy tắc ngón tay cái: **luôn đúng → rules/CLAUDE.md; một quy trình → skill; một vai trò → agent.**

## Một vòng làm việc chuẩn

```
(main) "Làm task 5: hero section"
   → Claude tạo nhánh feat/p1-hero-section, code, chạy test
/review              → agent đọc git diff HEAD, báo lỗi
   → sửa theo review
/naming-convention   → kiểm tra đặt tên (thêm "fix" để tự sửa)
/git-commit          → commit tiếng Anh, push, tạo PR "#5 - Add hero section"
   → mở PR trên GitHub xem lại, chờ CI xanh
/git-merge           → merge, về main, xoá nhánh, pull
/wrap-up             → cập nhật HANDOFF, ROADMAP, rules
/clear               → dọn ngữ cảnh, phiên sau đọc HANDOFF là tiếp tục được
```

## Chuyển phase

Gõ `/start-phase 2` (hoặc nói "start phase 2"). Claude sẽ kiểm tra phase 1 còn sót gì, hỏi thông tin thiếu, viết kế hoạch vào `docs/phases/`, cập nhật CLAUDE.md, ROADMAP, HANDOFF, rồi chờ bạn duyệt.

## Mẹo

- Việc lớn: bắt đầu bằng Plan mode (Shift+Tab) để Claude lên kế hoạch trước khi sửa file.
- Bị Claude làm sai một kiểu 2 lần → bảo Claude thêm vào rule (hoặc để `/wrap-up` làm).
- Cấu hình riêng của máy bạn (không chia sẻ): `.claude/settings.local.json`, `CLAUDE.local.md` (đã gitignore).
- Gõ `/memory` để xem Claude đang nạp những file hướng dẫn nào.
