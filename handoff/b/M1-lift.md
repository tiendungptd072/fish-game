# M1 · B và I1 · Nhấc cá ở Ao làng

- Nền, giao thức và seed theo handoff/a/M1-lift.md. src/client/index.tsx, runtime/{useFishing,coach,sound}.ts, scene/{castMotion,drawTackle,pond,rig,tilapia}.ts. Kiểm thử ở tests/client/{castMotion.test,fishing.spec,reel.spec}.ts và tests/integration/fight.spec.ts.
- Vào /, giữ rồi thả Space, chờ chìm phao, J hoặc chuột phải rồi buông tay. Thử P khi cá bật lên. Chọn 90 bước trình diễn ở 60 Hz, không đổi kết quả Core. Ném lại giữ chỗ. Cả ba tầm 15, 19 và 24 m đều hiện Rô phi 650 g.
- Taste giữ HUD gỗ tre và khoảng trống giữa màn hình. Critique phát hiện dây xiên, thân cá trơn và máy che đuôi trên màn dọc. Chỉnh tư thế, vảy, kích thước và vị trí. Audit kiểm phím, chuột, pause, giảm chuyển động, lỗi shader và bố cục. Cảnh và âm thanh tạo trong mã, không thêm asset. Trước ở runs/live-won.jpg, sau ở runs/landed-15.jpg, runs/lift-24.jpg và runs/won-false-check.png.
- Chrome 159, bun run e2e --workers=3 đạt 21/21. Sau chỉnh màn dọc chạy lại tests/integration/fight.spec.ts ở 1440×900 và 390×844. Log runs/lift-{e2e,portrait}.log. Chưa thử điện thoại thật. Cảnh dự phòng 2D đơn giản. Vite cảnh báo gói JS khoảng 777 kB. Chưa thay phong cảnh.
- Đề nghị chơi thử nhịp nhấc cá trước khi mở rộng đồ họa. Không cần sửa thêm luật bên A nếu giữ nhịp hiện tại.
