# M1 · B và I1 · Giằng dây và nhấc rô phi

- Nhánh shared/i1 chưa có commit nền, SHA hay origin/main. Kiểm tra với Node 24, Chrome 159, macOS và giao thức fb.m1.2.
- Sửa src/client/index.tsx, runtime/{input,useFishing}.ts, scene/{liftMotion,castMotion,tilapia,rig,pond}.ts. Kiểm thử trong tests/client/fishing.spec.ts và tests/integration/fight.spec.ts. Mô hình và hoạt ảnh tạo bằng mã, không nhập tài sản ngoài.
- Vào trang /, seed 99991, tutorial-1, ném bằng Space từ tick 0. Ở tick 243–341 bấm Space hoặc chuột phải để giật. J vẫn dùng được. Giữ Space làm nhanh đoạn ghì, buông để game tiếp tục với nhịp mặc định. Core vẫn ghi nhận đúng một lần ở cú giật hợp lệ. Cảnh tự nhấc tối đa 144 bước.
- Phản lực đổi hướng và đồng bộ dây, cần, mặt nước. Cá có đầu liền với thân, mắt nhỏ, mang và vây rõ, thân uốn dần về đuôi. Ảnh trước runs/landed-15.jpg, ảnh kiểm tra mới runs/tug-{pull,rise,catch}.jpg ở 1280×720. Cảnh 2D dự phòng tiếp tục dùng hình cá đơn giản.
- Taste giữ nhắc Space trong HUD bên dưới. Critique và audit thủ công đối chiếu ảnh, kiểm thao tác ném rồi giật cùng phím, pause, giảm chuyển động và lỗi shader. Impeccable detect không chạy được vì engine chưa cài. Đã xem ảnh live và xác nhận Rô phi 650 g.
- Log chạy bun run verify và bun run e2e ở runs/tug-verify.log và runs/tug-e2e.log. Không chạy scope vì chưa có origin/main. Không yêu cầu sửa Core cho cách chơi hiện tại. Nếu muốn cá có thể tuột trong lúc ghì, cần thống nhất luật trước khi sửa Core.
