# Fishing Beyond · Hệ thống hình ảnh

**Ao làng là màn tham chiếu cho M1.** Xem bản chơi tại `/` sau khi chạy `bun run dev`. Dùng `/?preview=nibble`, `/?preview=bite`, `/?preview=danger` và `/?preview=lost` để đối chiếu từng trạng thái. Kiểm chuyển động với lượt thật.

Giữ góc nhìn từ cầu tre, ánh nắng sớm, mặt nước xanh ngọc và cảm giác làng quê Việt. Dành khoảng trống giữa mặt ao cho chóp phao và dây. Cụm tên địa điểm ở góc trái, tạm dừng ở góc phải. Tay cầm vươn từ góc phải dưới. Phong cách hoạt hình 3D dùng khối tròn, tán cây xanh và hồng, nước lam ngọc, mái ngói cam. HUD có nút nổi, viền vàng, phím màu kem và biểu tượng cá tự vẽ. Giữ khoảng giữa để ngắm.

## Cảnh 3D và thao tác ném

Dựng Ao làng bằng Three.js với camera phối cảnh. Bờ ao, sen, cầu tre và máy câu là hình khối 3D. Dùng chung hệ tọa độ cho hướng nhìn, vòng ngắm, phao và tâm sóng. Khi WebGL 2 không khả dụng mới dùng tranh dự phòng. Không gắn tốc độ gợn nước với số lần render.

Ở READY, hiển thị bản đồ và tên khu vực trên trái. Góc quay ←/→ ở giữa mép trên, tạm dừng P ở góc trên phải. Cụm phím di chuyển bên dưới trái cho phép đi vòng quanh ao bằng A/D và tiến lùi bằng W/S. Góc dưới phải là nút hành động Ném, Giật cá hoặc Ném lại. Đặt gợi ý phím ngay trên từng nút.

Khi bắt đầu lấy lực, khóa vị trí, giữ thao tác ngắm. Thanh lực ở giữa mép dưới cho biết cự ly đang chọn, hai vạch chia và phần trăm lực đang giữ. Giữ 1,4 giây để đầy lực. Thả mới ném. Esc hoặc mất focus hủy thao tác. Sau khi thả, đổi sang số đo từ Core. Kiểm cả hai biên xoay và ba khoảng cách khi thay đổi bố cục hoặc camera.

## Phân cấp

1. Nhìn mặt nước để biết **khi nào**. Phao có mảng đỏ son, khoanh kem và viền tối, thấy trên cả mặt nước sáng và bóng râm. Tránh phản chiếu mạnh sát phao.
2. Nhìn phím cạnh từng thao tác để biết **làm gì**. Một gợi ý ngắn và một cụm phím. Sức, phanh và tải là thông tin hỗ trợ. Không dựng bảng điều khiển trùm mặt hồ.
3. Khi kết thúc mới dồn sự chú ý vào cá và cân. Khi thất bại hiện nguyên nhân và cách sửa trên hai dòng. Nút chính nằm cùng vị trí ở cả hai kết quả.

## Màu và chữ

[theme.css](src/client/theme.css) là nguồn giá trị cho giao diện. Dùng lại biến theo vai trò và thành phần sẵn có trong [start.css](src/client/start.css). Khi thay đổi phong cách chung, cập nhật bộ biến và quy ước trong cùng PR shared để các màn hình dùng nhất quán.

| Biến | Cách dùng |
|---|---|
| `--panel`, `--ink` | Nền xanh đậm cho HUD và hộp thoại, chữ tối trên nút vàng |
| `--foam`, `--muted` | Chữ kem chính và phụ trên nền đậm |
| `--tide` | Chỉ báo bình thường, viền focus |
| `--sun` | Hành động chính, thời điểm giật và thành tích |
| `--alert` | Lỗi và quá tải, kèm chữ hoặc giá trị cụ thể |
| `--heading`, `--body` | Baloo 2 tự lưu trữ, đậm 800 cho tiêu đề và phím, 700 cho gợi ý và số liệu |
| `--padding`, `--control-radius`, `--panel-radius` | Khoảng cách với mép màn hình và độ bo của nút, bảng |

Dùng số tabular, định dạng vi-VN. Kiểm dấu với “Đứt dây”, “Giật hoàn hảo!” và “Ao làng”. Mục tiêu tương phản chữ thân ≥4,5:1 và chữ lớn ≥3:1. Vùng nhấn tối thiểu 44 × 44 px, có phản hồi hover và dấu focus khi dùng bàn phím.

## Vật liệu và chuyển động

Gỗ tre sáng và kim loại xước ở tay cầm, sóng mảnh xanh ngọc gần người, mặt hồ xa ít tương phản. Sen lệch hai mép, bờ có ít nhất hai lớp gần xa. Hồng ấm ở mang Rô phi, ánh viền nhẹ phía sáng. Nhận diện hạng bằng nhãn và hình, tránh nhấp nháy liên tục. Hạn chế khung trang trí, bóng đổ nặng, icon nhiều phong cách. Không khóa thao tác để đợi animation.

Gợi ý theo trạng thái đổi ngay ở bước nhận event. Trang trí kết quả có thể vào trong 160–240 ms, giảm chuyển động thì hiện thẳng. Rung mặc định tắt. Không làm chậm đồng hồ để diễn cú cắn. Âm máy lặp theo tải, âm vệt nước phát theo sự kiện. Không thay thế phản hồi vật lý bằng chữ.

## Thành phần

- FishingView giữ canvas, HUD và lớp menu. Dùng chung một đầu vào, bỏ sự kiện xuyên menu.
- LoadMeter có nhãn Dây hoặc Cần, vạch mốc, số thật kể cả trên 100, cảnh báo mòn/gãy khác nhau. Thanh có thể kẹp chiều rộng, số không bị kẹp.
- ActionHint có tối đa một ý. Không nhắc Space đang hồi như thể có thể dùng ngay. Đến NET_READY, gợi ý F được ưu tiên.
- PauseDialog nhận focus, trả focus đúng vùng sau khi đóng. ResultSheet có nút Ném lại, không gán cùng lần nhấn cho ném mới.
- Bảng kiểm tại docs/09-Design-workflow.md. Duyệt theo khả năng đọc phao, nhận đúng hướng, không bị che và muốn thử lại.

## Chuyển động và nghiệm thu

- Cú ném bắt đầu từ tay cầm, ngọn cần uốn trễ theo cổ tay rồi hồi lại. Dây chạy từ máy qua khoen tới phao. Phao đi theo cung, chạm nước tại thời điểm Core chuyển sang PRESENT, nhún và ổn định. Vòng nước lan ra từ đúng điểm rơi.
- Đọc pha, tick và tải từ Core. Tạm dừng phải giữ nguyên tư thế, dây, phao và sóng. Giảm chuyển động thu nhỏ biên độ vung và bỏ bọt trang trí, giữ rõ nhịp rỉa và ngậm. Dùng [giao thức M1](docs/06-Protocol.md) khi kiểm thời điểm.
- Với PR thay đổi giao diện, đính kèm ảnh trước/sau cùng seed. Với chuyển động, thêm clip hoặc chuỗi ảnh lấy đà, vung tới và chạm nước. Ghi độ phân giải, chế độ giảm chuyển động và cách tái hiện. Kiểm tại 1280×720, 1440×900 và 1920×1080. Thử thêm cửa sổ hẹp khoảng 640 px để phát hiện cắt mất phao hoặc nút.
- Chạy `bun run verify` và `bun run e2e`. Người review đối chiếu ảnh và chơi thử theo [ma trận HUD](docs/09-Design-workflow.md).
