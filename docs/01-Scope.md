# 01 • Phạm vi phát hành và quyết định dừng

## Lời hứa với người chơi

Tại cầu tre, một con cá nhỏ dạy bạn chờ phao chìm. Sau này, ở cùng chỗ đó, một cá thể lớn có thể khiến bạn đổi cách giữ cần. Tiền giúp mua thêm lựa chọn. Đọc đúng tín hiệu vẫn quyết định thắng thua.

Ba quyết định làm nên phiên chơi là chọn **nơi và mồi**, xử lý **thu hoặc nhường dây**, rồi chọn **bán, thả hay nuôi**. Mỗi bản đồ có 10 loài. Hồ tự nhiên và hồ trả phí cùng có cơ hội gặp Legendary. Ao nhà là nơi giữ cá đã bắt, không tính là bản đồ thứ tư.

## Lộ trình cố định

| Mốc | Bàn giao | Điều kiện qua mốc |
|---|---|---|
| M1 | Một lượt câu phao ở Ao làng, Rô phi 650 g, ném lại | Có thắng và thua bằng thao tác thật. Mất tiêu điểm không làm tuột cá. Hình và tiếng có thể dùng riêng để nhận ra cú cắn |
| M2 | Thêm Trê và Chày, Đáy và Lure, đủ ba mức trợ giúp, vợt sớm, nhảy, bám, Perfect, combo, Rô phi Legendary 3.000 g | Phát lại cùng seed và đầu vào cho cùng kết quả ở ba mức. Dùng bài thử riêng cho dòng chảy, không dựng thêm bản đồ ở mốc này |
| M2.5 | So bot với mô phỏng thật, thử 5–8 người | Đạt ba ngưỡng ở tài liệu QA. Nếu trượt, sửa tín hiệu hoặc thao tác và thử lại trước khi thêm hệ thống |
| M3a | Hai vùng miễn phí, toàn bộ danh mục cá, trang bị, sổ, bán/thả, IndexedDB | Từ 0 vàng mở suối bằng đồ miễn phí. Không nhân vàng khi tải lại. Chưa hiện nút nuôi cho tới M3b |
| M3b | Ao nhà, tăng trưởng, vé ba vị trí | Không mất lượt sau tải lại. Cân nuôi không thay kỷ lục câu. Hết vàng luôn có cách tiếp tục |
| M4 | Giải Chép Vàng, chín huy hiệu, thẻ PNG, cảnh và âm thanh cuối | Đạt cả ba mục tiêu trên hồ sơ mới. Xác nhận bản đóng gói không có lệnh ép cá, lỗi giao dịch hoặc lỗi nghiêm trọng |

**Giới hạn bản đầu** — M1 là bài tập chơi lặp lại, không có bản đồ chọn vùng, cửa hàng, lưu tiến trình, cá hiếm hay kinh tế. M2.5 dùng hồ sơ thử cách ly. Khi sang M3a, lượt hướng dẫn được nhận như lượt câu thật đúng một lần. Chỉ bắt đầu tính phí và thưởng khi hệ thống lưu đã kiểm chứng.

## Quyết định đã chốt

- Chuột và bàn phím trên máy tính. Mỗi lần chơi một người, một hồ sơ local. Chế độ Dễ dạy bằng tín hiệu, không tự phanh. Không cộng sức mạnh hoặc nhân giá khi đổi độ khó.
- Ao làng mở từ đầu. Ba loài mở Suối Đại Ngàn. Năm loài mở Hồ Đại Ngư và Giải Chép Vàng. Giải tổ chức tại Ao làng, miễn phí, xếp tổng gram năm lượt. Hồ vé là một hệ riêng.
- Legendary do gram lúc bắt. Không sinh loài thứ 16. Ao giữ chỗ theo cân tối đa, có thức ăn tăng tốc, không nuôi thành kỷ lục câu.
- Bỏ qua mọi đề xuất mở rộng sang multiplayer, backend, nạp, XP, nhiệm vụ ngày, thế giới mở, thuyền, thời tiết, mobile, tính cách cá và cường hóa trong đợt này.

## Các giả thuyết cần đo

| Rủi ro | Dấu hiệu cần xem | Quyết định trước mắt |
|---|---|---|
| Phanh 4 quá dễ | Bot cơ bản phản hồi tức thì thắng mọi hạng ở nấc 4 | Giữ mặc định 3. Thử trễ 150 và 300 ms, ghi thêm hành vi người thật |
| Lượt xa kéo quá lâu | 84/720 trận Legendary vượt 180 giây trong bài phanh 3 | Ghi lượng dây thu ròng và trạng thái. 180 giây chỉ là giới hạn chạy bot |
| Vé đắt nhất lấn át | Thu nhập ròng/phút và tỷ lệ vợt theo từng hạng | Giữ mốc 30/80/150 vàng. So cùng mồi, thời gian và trang bị |
| Cần mới ít giá trị | Đỉnh tải cần, độ mòn và số lần phải nhả | So cùng cá, cùng dây, cùng thao tác trên L và M trước khi đổi giá |

Chỉ thay một tham số trong một lần so sánh. Ghi seed, phiên bản cấu hình, mẫu, kết quả và lý do chấp nhận. Không đổi mục tiêu phát hành chỉ vì bot thắng nhanh.
