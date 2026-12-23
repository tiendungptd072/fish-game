# 11 · Nghiệm thu và xử lý khi hai nhánh lệch

**M1 · fb.m1.2 — Giật cần và nhấc cá.** [Luật và nghiệm thu hiện hành](02-M1.md) thay phần dìu, thu và vợt của fb.m1.1 bên dưới. Các mô tả FIGHT và NET_READY chỉ dùng cho mô phỏng cũ và preview. Các quy ước khác giữ nguyên.

## Kiểm chứng theo lớp

| Lệnh | Bằng chứng có ở M0 | Cần bổ sung khi triển khai |
|---|---|---|
| bun run data | Đếm danh mục, cấu hình, mốc giật, vợt và số hàng bot | Test cùng step thật ở A, không coi công thức lặp lại trong check là kết quả chơi |
| npm test | READY độc lập, 15 ảnh mẫu đúng shape và không lặp event | A test tick, physical, replay. B test input/controller với clock giả |
| bun run build | TypeScript strict và Vite build | Xem dung lượng GLB, mất WebGL, release không còn preview |
| bun run e2e | DOM live READY và preview BITE, FIGHT, LANDED, LOST | B test blur/keyboard. I1 test người dùng thực ở live |
| bun run scope a hoặc b | So file với merge-base origin/main và file mới chưa track | Không kiểm ý nghĩa thay đổi, không thay review |
| bun run skills:check | So bản cài cục bộ | Xem thực tế trong picker, chạy công cụ và lưu bằng chứng |

## Checklist cho I1

- [ ] Clone sạch commit ghép, bun install --frozen-lockfile, verify, e2e. Đảm bảo URL không có preview. Kiểm cả dist ở Vite preview. Không chấp nhận auto-win bằng phím bí mật.
- [ ] Thử giật ở lần nhấp đầu tiên. Thua EARLY, mẹo đúng, quay lại READY sạch. Không bấm gì đến hết BITE, thua LATE. Không dùng nút retry làm cast.
- [ ] Nhấn J ở BITE, giữ W và phanh 3 xuyên cú lao. Kiểm LINE_BREAK, tải đỉnh và một nguyên nhân duy nhất. Nếu khác, A đối chiếu input tại tick đầu sai với B.
- [ ] Lượt khác thu lúc nghỉ, thu bù khi dây võng, thả W và hạ tay khi báo lao, nhấn Space đúng lúc. Giữ F trước khi đủ vợt. Cá chờ an toàn, chỉ F mới thắng. Thẻ 650 g, một kết quả, ném lại không rò hiệu ứng.
- [ ] Khi BITE đang ở local 24, pause 5 giây thực. Không đổi tick. Đổi tab khi giữ W, trở lại không tự thu. Bấm Escape khi khóa chuột, chỉ hiện một hộp pause. Tắt tiếng và thử lại.
- [ ] Thử chuột phải không bật menu game, menu vẫn hoạt động ngoài canvas. Space không cuộn trang trong trận. Focus nút không ném xuyên. Phím Telex/VNI, Enter và phanh ± được thử trên máy thật.
- [ ] 30/60/120 FPS với cùng replay ở đầu vào clock giả, khớp snapshot và số lần âm. Kiểm 20 lượt liên tiếp, 3 viewport, console sạch. Hình và âm đều đủ đọc riêng.
- [ ] A ghi replay thắng/thua và tick đầu sai nếu có. B lưu ảnh và clip ngắn bằng cùng SHA. Mỗi người ghi phiên bản OS, trình duyệt, GPU, tình trạng mute/giảm chuyển động và khác biệt so với kỳ vọng.

## Phân loại khi lỗi

| Triệu chứng | Xác minh | Chủ xử lý |
|---|---|---|
| Giật nhìn đúng mà trượt | So DOM event → cạnh hook → tick core → phase → H | B nếu mapping sai, A nếu cùng tick khác kết quả |
| Chỉ lỗi ở 30 FPS | So số tick, input và thời điểm gửi event, không nhìn riêng animation | B trước, A nếu replay trần khác |
| Tải cao mà không đứt | Xem tải gốc, bộ đếm liên tục và điều kiện reset | A kiểm luật, B kiểm format |
| Phím F tự thắng | Kiểm held và cạnh, số lần step, trạng thái trước tick | B loại repeat, A bỏ net khi chưa sẵn sàng |
| Âm cắn hai lần | So bộ ba castId/tick/seq trong log và số listener còn sau retry | A nếu event trùng, B nếu phát hai lần |
| Preview tốt, live không chạy | Kiểm SHA nhánh A, URL và createGame được inject đúng | I1, tránh hardcode preview |
| Thẻ mất cá, nhận hai lần | Từ M3a so pendingCatch, revision và ID giao dịch | A sửa commit, B chặn tái gửi |

## Phạm vi báo cáo

P0 gồm mất dữ liệu, không thể hoàn thành lượt, nhân kết quả, crash hoặc quảng cáo sai trạng thái đã test. P1 gồm tín hiệu sai thời điểm, không điều khiển được bằng thiết bị đã hỗ trợ hoặc giao diện che phao. P2 gồm vấn đề trang trí không làm sai thao tác. Đóng M1 sau khi hết P0/P1 của mốc. M2.5 vẫn cần người chơi thật theo docs/05-QA.md.

Khi không cài được Chromium chuẩn, nếu máy có Chrome/Chromium tương thích thì dùng CHROME_PATH là đường dẫn tuyệt đối tới executable. Nếu vẫn lỗi, giữ trace, báo rõ e2e chưa đạt. Kiểm tra bun install --frozen-lockfile dùng Node 24 và cùng lockfile trước khi thay package. Nếu cổng 4191 bận, đóng đúng server thử cũ của mình hoặc dùng máy khác, không dùng nhầm server nhánh kia.
