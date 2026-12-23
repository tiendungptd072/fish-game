# Ao làng · Đi quanh ao và HUD hoạt hình 3D

- Main chưa có commit nền hay origin/main nên chưa có SHA để kiểm scope. Bản cục bộ macOS, Chrome, V6.1, giao thức fb.m1.1. Không sửa luật câu, JSON hoặc lockfile.
- runtime/shore.ts và runtime/useCast.ts quản lý điểm đứng, góc quay và hủy thao tác. scene/pond.ts, rig.ts, village.ts và water.ts dùng tọa độ thế giới cho cầu, người câu, cối xay, sen, phản chiếu và phao. Camera nhìn vào tâm ao, cho phép xoay thêm 55° mỗi bên.
- Controls.tsx, index.tsx, theme.css và start.css phân bố phím quanh màn hình. Bản đồ đánh dấu vị trí, hướng và vùng. Mô hình, bản đồ, biểu tượng cá và HUD nguyên bản. Xem assets.csv và public/assets/baloo/OFL.txt. Baloo 2 lưu cục bộ với hai tập ký tự Latin và tiếng Việt. Quy ước liên quan ở DESIGN.md, docs/04 và docs/10.
- Tái hiện trên trang chính, seed 99991, tutorial-1, phanh 3. Giữ E khoảng 3 giây từ Cầu tre sang Bãi sen, Q đi ngược lại. W/S tiến lùi trên cầu trong bán kính 27–30 m. A/D ngắm và giữ Enter 1,1 giây để ném 24 m. Chỗ đứng khóa khi lấy lực, giữ qua Ném lại. Esc hủy trước khi ném. Sau khi ném P tạm dừng. Phao chạm nước tick 39, cắn tick 243. Các vùng là tên định hướng trên cùng một ao, cùng cá và lịch cắn.
- Đã kiểm thủ công trên Chrome. Ảnh trước runs/pond3d.png và sau runs/shore.png tại 1280×720. Hai biên ở shore-left.png và shore-right.png. Chuỗi shore-full.png, shore-pull.png, shore-swing.png và shore-land.png. Nhìn chéo sát cầu ở shore-impact.png. Đã dời cụm sen khỏi tâm khung hình, giảm che điểm rơi và chỉnh nhãn Enter ở 390×844. Xem thêm shore-narrow.png tại 640×720. Kiểm HUD giảm chuyển động ở 1280×720, 1440×900, 1920×1080.
- bun run verify qua 43/43 Vitest, kiểm import, lint, typecheck và build. Vite báo tệp JS chính khoảng 762 kB, 213 kB sau gzip. Kiểm đi hết vòng, giữ vị trí, biên và cự ly trong tests/client/shore.test.ts và tests/client/fishing.spec.ts.
- Chưa đo trên điện thoại thật. Đồ họa di chuyển trong thế giới cần WebGL 2, ảnh dự phòng 2D có góc nhìn cố định. Khi có A2, cần kiểm vị trí miệng cá và dây với gốc tọa độ của điểm câu hiện tại.
- CHROME_PATH trỏ Chrome, bun run e2e qua 17/17 ca, không bỏ qua. Log cục bộ runs/shore.log và runs/e2e-shore.log. Thử giả lập cảm ứng 390×844, chạm E tiến 0,27 m, chạm Ném vào PRESENT. Khai báo biểu tượng cá trong index.html để trình duyệt nhận ngay khi mở trang.

## Điều khiển cập nhật

W/A/S/D di chuyển, ←/→ chỉnh hướng và giữ rồi thả Space để ném. Thanh lực và cự ly nằm giữa mép dưới. Trên màn hình hẹp, bộ chỉnh hướng nằm ngay dưới bảng tên để tránh chồng nút.
