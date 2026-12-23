# 04 • Giao diện, hình ảnh và âm thanh

## Hình ảnh chủ đạo

Hồ nước Việt Nam trong buổi sớm. Gỗ cầu ấm, rìa sen xanh, bờ xa sáng mờ. Cần và bàn tay phải chiếm tiền cảnh. Phần thưởng lớn có ánh vàng trên vảy và thẻ kết quả. Tập trung tạo hình nguyên bản với đường nét tròn, màu tươi và khối nổi. Cá thường giữ hình dáng đủ khác nhau để nhìn bóng mà nhận ra nhóm loài.

**Cảnh M1** — Một mặt nước, một bờ xa, các cụm sen ở rìa, cầu đi vòng quanh ao, một cần và máy, một phao có chóp đỏ, một bóng Rô phi và vòng sóng. Dùng hình học đơn giản trước. Không cần đợi Blender. Chỉ mở rộng khi phao dễ nhìn trên nền sáng và tối.

## Bố cục HUD ở 1440 × 900

Các tỷ lệ là điểm khởi đầu để thử ở 1280 × 720 và 1920 × 1080. Mục tiêu ưu tiên là không che phao và ngọn cần.

| Vùng | Vị trí dự kiến | Nội dung |
|---|---|---|
| Địa điểm | Trên trái, cách mép 24 px | Bản đồ, hướng người chơi, tên ao và khu vực hiện tại |
| Thiết lập | Trên phải | Âm thanh, phím, tạm dừng. Chuyển sang menu thì dừng mô phỏng |
| Mặt nước | X 25–75%, Y 24–65% | Vùng dành cho phao, ngọn, dây, bóng và hướng sóng. Không đặt màn thông báo lớn ở đây |
| Cần và tay | Từ phải dưới vươn vào gần giữa | Độ cong theo tải cần, góc theo lift, tay quay theo thu thực |
| Di chuyển | Dưới trái | W/S tiến lùi, A/D dọc bờ, chỉ trước khi lấy lực |
| Hướng ném | Giữa trên | Xoay bằng ←/→ hoặc kéo trên mặt ao |
| Hành động | Dưới phải | Ném, giật, ném lại theo pha |
| Dữ liệu | Dưới bản đồ | Cự ly, phanh và tải sau khi ném |
| Gợi ý | Dưới giữa | Một hành động theo tình huống. Không ghi đè tín hiệu vật lý |
| Đồng hồ | Dưới bản đồ | Dây và Cần tách riêng, số %, vạch giới hạn và icon. Dây nguy hiểm trên 100%, cần mòn trên 75%, ngưỡng gãy 140% |

Dùng bảng màu, kiểu chữ và cách nghiệm thu trong [DESIGN.md](../DESIGN.md). Các giá trị CSS nằm ở [theme.css](../src/client/theme.css).

## Luồng màn hình

| Màn | Việc chính | Tình huống cần xử lý |
|---|---|---|
| Trang chủ | Đi câu, Ao nhà, Cửa hàng, Sổ cá, Giải đấu | Nếu có lượt dở, ưu tiên tiếp tục. Từ M1 tới M2 có thể mở thẳng bờ câu |
| Chọn vùng | Xem số loài và điều kiện mở | Vùng khóa cho biết còn thiếu mấy loài. Hồ vé hiện số dư mỗi vị trí |
| Chuẩn bị | Lắp đồ, chọn mồi, tầm và trợ giúp | Đồ hỏng có lối về bộ miễn phí. Mồi không hợp hồ giải thích ngay |
| Đang câu | Từ ném tới vợt | Ưu tiên hình và tiếng. Vẫn đọc được khi tắt âm, không lộ hạng trước khi thắng |
| Tạm dừng | Tiếp tục, trợ giúp, bỏ lượt | Nêu hậu quả mất lượt và mòn. Không thao tác xuyên menu |
| Kết quả | Xem cá và kỷ lục, Bán / Nuôi / Thả | M1 chỉ Ném lại. Bản đầy đủ có Lưu ảnh. Vô hiệu hóa bấm lặp khi đang ghi |
| Ao | Xem cân lúc bắt và hiện tại, giá, thời gian, khóa yêu thích | Thiếu chỗ hiện cả số con lẫn kg giữ trước, không làm mất cá chờ |
| Cửa hàng | Xem món và giá, so với đồ đang dùng | Hiển thị số dư sau mua, phân biệt đã sở hữu, đang lắp, cần sửa |
| Sổ | Xem cá, kỷ lục, huy hiệu và xuất thẻ | Loài chưa bắt chỉ hiện vùng và gợi ý kỹ thuật |
| Chép Vàng | Xem tổng gram, khoảng cách và số lượt còn | Mỗi lượt hiện kết quả đã chốt, không tiết lộ cá tiếp theo |

## Phản hồi trong một lượt

| Biến cố | Nhìn thấy | Nghe thấy | Gợi ý Dễ |
|---|---|---|---|
| Mồi rơi | Vòng nước lan và phao ổn định | Một tiếng tõm | Chờ cá ghé |
| Rỉa | Chóp phao khẽ hụp rồi trở về | Chạm khẽ, ngắt | Chờ phao chìm |
| Ngậm | Chóp biến mất, dây cắt ngang | Kéo dài, khác tiếng rỉa | Giật ngay · Chuột phải |
| Quay về | Dây võng, cần bật lên, sóng tiến vào | Tiếng máy trượt ngừng | Thu bù · Giữ W |
| Lao | Dây thẳng, ngọn bị kéo chúi | Máy rít khi trượt | Ngừng thu · Nhấn Space |
| Bám đá | Điểm dây đứng yên, bọt dồn một bên | Tiếng cọ | Ngừng thu và ép về phía trống |
| Nhảy | Bọt dồn rồi cá bật lên | Tiếng quẫy | Hạ ngọn · S |
| Vợt an toàn | Cá nằm nghiêng trong tầm | Nhấn nhạc ngắn | Vợt · F |

Khi hụt, dùng đúng nguyên nhân. Ví dụ “Dây đứt lúc cá lao. Lần tới, thả nút thu khi đầu cần chúi xuống.” Nếu hụt do bấm muộn, nhắc dấu cắn của chính mồi vừa dùng. Cho phép ném lại ngay.

## Tài nguyên và hiệu năng

- Tệp qa/assets.csv là danh sách sản xuất, chưa có model hay audio thành phẩm. Mỗi tài nguyên cần người phụ trách, đường dẫn, nguồn, quyền sử dụng và trạng thái. Chỉ đưa vào bản phát hành sau khi kiểm tra quyền.
- Quy ước đề xuất cho GLB là mét, trục Y hướng lên, đầu cá hướng +Z ở tư thế nghỉ, gốc gần trọng tâm. Dùng cùng rig cho các hạng, thay kích thước theo cân. Điểm nối dây đặt tại miệng. Cần có điểm cầm và đầu cần rõ ràng.
- Giữ vật lý ở 60 bước/giây. Khi máy yếu, hạ độ phân giải phản chiếu, bóng và hạt nước trước. Không giảm độ rõ của dây, không bỏ khung báo trước và không dùng FPS để rút ngắn hạn giật.
- Audio bắt đầu sau thao tác đầu. Không lặp âm một lần khi phục hồi. Thử tiếng nhỏ, tắt tiếng, giảm chuyển động và thu hẹp cửa sổ.
