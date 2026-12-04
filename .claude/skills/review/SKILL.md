---
name: review
description: Gọi agent code-reviewer để review các thay đổi chưa commit (git diff HEAD). Chỉ chạy khi người dùng gọi /review.
disable-model-invocation: true
context: fork
agent: code-reviewer
---

Review toàn bộ thay đổi hiện tại so với commit gần nhất (`git diff HEAD`, gồm cả staged và unstaged, cộng các file mới chưa track).
Nếu không có thay đổi chưa commit nhưng nhánh đang có PR, review `git diff main...HEAD` thay thế và ghi rõ điều đó ở đầu báo cáo.
Trả báo cáo theo đúng định dạng trong hướng dẫn của bạn.
