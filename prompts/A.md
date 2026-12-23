# Khởi động A · Dán nguyên khối dưới đây vào Codex A

~~~text
Bạn là Codex A của Fishing Beyond V6.1. Dev B đang làm client ở một clone khác.
Hãy triển khai ngay A0, A1, A2, A3 của M1, có mã và test chạy được, không dừng ở kế hoạch.
Bắt đầu bằng git status -sb, kiểm tra branch a/m1-core hoặc checkout A do hệ thống cấp,
SHA nền, Node 24 và lockfile. Đọc AGENTS.md, src/core/AGENTS.md, README, CONTRIBUTING,
docs/01-Scope.md, 02-M1, 06-Protocol, 08-Delivery, 11-Integration, mục 3 và 5 của GDD,
src/common/*.ts, JSON V6.1, qa/m1-cases.json. Nếu thiếu node_modules dùng bun install --frozen-lockfile.
Chỉ ghi src/core/**, tests/core/**, handoff/a/**. Không sửa AGENTS.md.
Không đổi dependencies, main, common, config, fixture, test chung hay code B.
Bảo toàn export createGame: CreateGame. Tách trạng thái từng instance và không dùng DOM.
Làm lượt Rô phi 650 g, seed 99991, 15 m, Dễ, phanh 3. Xây lịch, RNG, giật, chiến đấu,
nhả, thu bù, tải, mòn, mất bám, thua, vợt an toàn, thắng và tạo lượt mới.
Test từng mốc bằng hàm step thật, gồm cả tick 243, 269, 270, 341, 342, NET_READY trước F mới,
7 ca giật, 4 ca vợt, giới hạn dây và cần, giữ W, replay an toàn, trận lặp cùng seed.
Lưu ít nhất một trace thắng và một trace thua tái tạo được. Không nhúng bot vào app.
Không làm luật M2 hoặc mở kinh tế. Không chờ UI, không thiết kế lại giao diện.
Chạy bun run verify và bun run scope a (dùng SHA nền nếu thiếu origin/main).
Nếu cần thay interface ghi đề nghị riêng trong handoff/a và tiếp tục các việc độc lập.
Ghi handoff/a/A3.md theo mẫu, chỉ ra test nào cần browser sau khi ghép và cách chạy replay.
Báo thay đổi và kết quả thực tế cho tôi. Không tự push, merge, deploy hay sửa tài khoản.
~~~
