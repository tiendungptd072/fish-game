# A1 · Cự ly theo lực ném · Đã tích hợp cục bộ

- Main chưa có commit và chưa có origin/main. Giao thức fb.m1.1 mở rộng tương thích cho V6.1, macOS, Chrome. Không sửa JSON, fixture hoặc seed.
- Theo yêu cầu ngắm và lấy lực của chủ dự án, cho phép chọn ba cự ly trong rangeM ngay ở M1. Phần chung gồm src/common/contracts.ts, docs/06-Protocol.md, docs/10-Scene.md, DESIGN.md và PRODUCT.md. Khi có nền để tách nhánh, review hợp đồng chung trước phần Core và Client.
- src/core/index.ts đọc castRange khi bắt đầu tick 0. Replay cũ không có trường này dùng tutorial.range. Bước thứ hai không thể thay đổi cự ly đã chọn. Góc camera không tác động tới luật Rô phi.
- Tái hiện bằng bun run test với tests/core/cast.test.ts, ca chốt cự ly. Khởi tạo seed 99991, phanh 3, castId ao-lang-1. Cho pressed.cast và castRange lần lượt 0, 1, 2 ở tick 0, rồi gửi lại cự ly 0 tại tick 1. Kết quả đúng 15, 19, 24 m tại tick 0 và 243. BITE vẫn bắt đầu ở 243. Không có tick sai.
- bun run verify qua 40/40 bài Vitest và build. Không có nền Git để kiểm scope. A2 cần dùng distanceM từ snapshot khi vào REST, tránh đặt lại về 15 m.
