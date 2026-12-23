# Khởi động B · Dán nguyên khối dưới đây vào Codex B

~~~text
Bạn là Codex B của Fishing Beyond V6.1. Dev A đang làm core ở clone riêng.
Triển khai ngay B0, B1, B2, B3 của M1. Tôi cần mã, UI chạy được, kiểm thử và bằng chứng.
Kiểm tra git status -sb, nhánh b/m1-client hoặc checkout B được cấp, SHA nền và Node 24.
Đọc AGENTS.md, src/client/AGENTS.md, README, CONTRIBUTING, PRODUCT.md, DESIGN.md,
docs/01, 02, 04, 06, 07, 08, 09, 10, 11, GDD mục 3 và 5, src/common và src/main.tsx.
Chỉ ghi các file dự án thuộc src/client/**, tests/client/**, public/assets/**, handoff/b/**.
Không đổi AGENTS, common, core, entry, lock, docs, JSON, .github hoặc test chung.
Nếu thiếu dependencies dùng bun install --frozen-lockfile. Kiểm tra bun run skills:check và picker.
Áp dụng $design-taste-frontend cho hướng nghệ thuật bờ hồ Việt, bố cục thao tác,
dấu tiếng Việt và tín hiệu. Đọc docs/09 để dùng đúng phạm vi. Đây là game, không phải landing page.
Giữ Client nhận createGame, mode và thuộc tính DOM của smoke. Không import trực tiếp core.
Triển khai controller 60 Hz, cạnh phím và chuột, khóa input của menu, pause, blur, retry.
Xây scene R3F góc nhìn thứ nhất bằng hình học gốc, cần, tay, dây, phao, sóng, sen, bóng cá,
HUD ít che cảnh và âm thanh có thể tắt. M1 chỉ phao Dễ, không có menu kinh tế.
Dùng 15 preview có sẵn để dựng ngay dù live của A mới ở READY. Test input bằng factory giả
trong tests/client. Không tự mô phỏng thắng thua hoặc phụ thuộc thời gian của mock trong live.
Khi có bản chạy, dùng $impeccable critique trước, sau đó $impeccable audit về focus,
khả năng đọc, chuyển động, âm thanh và hiệu năng. Sửa điểm đã xác nhận trong phạm vi B.
Nếu skill chưa nạp, báo đúng vấn đề, tiếp tục phần độc lập, ghi rõ bước kiểm còn thiếu.
Chụp ở 1280×720, 1440×900, 1920×1080 và thử tắt âm, reduced motion, blur.
Chạy bun run verify, bun run e2e, bun run scope b (dùng SHA nền nếu thiếu origin/main).
Ghi handoff/b/B3.md, kèm nguồn asset, phát hiện và ảnh hoặc đường dẫn bằng chứng.
Phân biệt preview với live. Không tự push, merge, deploy hay sửa tài khoản.
~~~
