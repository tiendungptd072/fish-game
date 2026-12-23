# Fishing Beyond V6.1 • Kiểm tra trước khi làm bản chơi thử

Bộ này gồm bản thiết kế, cấu hình, mã TypeScript và kết quả ở thư mục out61. Đây là mô hình độc lập dựng từ luật V6. Chưa có người thật thử và chưa đối chiếu từng bước với game chạy trên trình duyệt.

## Chạy lại

Dùng Node.js 24, đứng tại thư mục vừa giải nén. Không cần cài thư viện ngoài.

~~~sh
node reference/Fishing-Beyond-Balance.ts Fishing-Beyond-V6.1.json 16 runs/baseline
~~~

Có thể thay đường dẫn cấu hình bằng JSON V6 cũ. Với cùng tham số, hai bản cho bảng matrix.csv giống hệt nhau vì phần thay đổi 6.1 không đổi các hệ số đang đo. Các công thức không có khóa riêng vẫn theo mục 5, nên khi sửa công thức cần sửa cả bộ mô phỏng. Một số kiểm tra hồi quy như chi phí 3.570 và 128 lần đứt dây ở phanh 3 sẽ báo lỗi nếu đổi luật. Khi lập trình game nên dùng chung hàm mô phỏng mỗi bước cho game và bot.

## Thiết kế phép thử

- 5 hạng × 3 tầm × 5 phanh × 15 loài × 16 mẫu × 3 bot = 54.000 trận mô phỏng. Ở mỗi cặp loài và hạng, dùng lại 16 cặp cân và seed giữa các bot, tầm và phanh. Các loài và hạng có trọng số ngang nhau để tìm lỗi. Đây không phải phân bố gặp cá thật.
- Bắt đầu khi đã giật Perfect, bám 100. Cần Mầm tre mới, máy Basic và dây 1,00. Trận nước tĩnh, không dùng nhịp nâng, không vợt sớm, không đổi phanh. Bot gỡ đá được giả định ép đúng ngay theo hướng yêu cầu. Không mô phỏng trục ngang vì ở nước tĩnh nó chỉ ảnh hưởng nút gỡ đá trong các bài này. Khi vợt sớm bị bỏ qua, đóng băng tải và lịch trong 162 bước rồi nghỉ lại. Hết 180 giây đánh dấu timeout chỉ phục vụ phép đo.
- ideal đọc trực tiếp trạng thái, dừng thu và hạ tay khi báo hiệu nguy hiểm, thu bù khi quay về, nhả ngắn đầu cú lao, hạ khi nhảy, ép gỡ đá, chỉ vợt an toàn. Đây là một chiến thuật phản hồi tức thì, chưa chứng minh tối ưu.
- hold chỉ giữ Thu. idle không thao tác. Hai bot này không bấm F. Cột net_ready_only_pct đo tỷ lệ đã đưa được cá tới trạng thái chờ vợt. Cột landed_pct của chúng đương nhiên bằng 0. Không dùng nó để chứng minh giữ Thu luôn thua.
- Trong matrix.csv, bộ lọc không có chữ all cho đúng 225 hàng gốc, mỗi hàng 240 lượt. Các hàng có all là tổng hợp, không cộng lại. end_s gồm mọi kết thúc, kể cả timeout. landed_s chỉ trên trận vợt thành công. p10, p50, p90, p95 là các phân vị theo thứ hạng làm tròn lên. Tải đỉnh và mòn đo trên tất cả lượt của nhóm, trước khi tự sửa cần. Các cột đuôi _n là số lần mất cá theo nguyên nhân hoặc chưa xong sau 180 giây.

## Kết quả đấu cá

Đơn vị thời gian là giây. Bot phản hồi tức thì, phanh 3, mỗi hàng gồm 720 trận.

| Hạng | Tỷ lệ vợt | P10 | Trung vị | P90 | Chưa xong sau 180 giây |
|---|---:|---:|---:|---:|---:|
| Common | 100% | 19,72 | 21,80 | 29,27 | 0 |
| Uncommon | 100% | 24,95 | 27,02 | 31,78 | 0 |
| Rare | 100% | 32,17 | 32,58 | 39,18 | 0 |
| Epic | 99,31% | 39,20 | 41,85 | 80,70 | 5 |
| Legendary | 88,33% | 44,40 | 46,52 | 52,10 | 84 |

Thời gian trong bảng chỉ tính trận thắng. Ở Legendary phanh 4 và 5 đều vợt 720/720. Trung vị lần lượt 46,95 và 48,25 giây. Hao mòn trung bình tương ứng 0 và 0,437 điểm. Với phanh 4, bot này còn vợt trọn các hạng khác. Ưu tiên thử phản xạ trễ và thiết bị khác trước khi giảm hiệu quả phanh 4. Ở phanh 3 cần ghi thêm tốc độ thu ròng trong các trận kéo dài để phân biệt trượt phanh và lỗi trạng thái. Không bỏ các trận quá hạn khỏi mẫu tính tỷ lệ.

tutorial.json kiểm tra thêm 1.920 trận Rô phi 650 g ở 15 m. Phanh 3 thắng 128/128 với bot chủ động, trung vị 19,73 giây. Giữ Thu làm đứt ở cú lao đầu 128/128, đỉnh tải trung vị 110,10%. Phanh 2 không đứt ở cú lao đầu, đỉnh trung vị 99,32%. Không biến “đứt ở mọi nấc phanh” thành điều kiện bắt buộc.

Với lực mục tiêu 3 khi cá quay về, tải sau n bước = 3 + (tải đầu − 3) × 0,9^n. Xuất phát 57 thì tải xuống dưới 12 tại lần cập nhật thứ 18, mất 69,67 điểm bám sau cả pha. Từ 75 mất 67,83. Từ 44 mất 72,42. V6.1 không hồi bám. Nên cho người thử thấy lý do tuột trước khi tăng mức tha lỗi.

## Giá vé và nguồn thu

economy.json duyệt mọi số gram nguyên trong từng hạng, làm tròn tiền bán từng cá. Quy ước chọn đều 10 loài của hồ. Khi chơi, mồi và tầm quyết định phân bố loài, nên đây chỉ là mốc so sánh. Giả định bán ngay, bỏ qua phí sửa, cám, thưởng một lần và thời gian câu. Giá trị cơ sở trung bình lần lượt 22,6 ở Ao làng, 22,5 ở suối và 23,5 tại hồ vé.

| Nơi | Ròng khi vợt 100% | Ròng khi vợt 80% | Tỷ lệ bù tiền vé | Tỷ lệ để bằng Ao làng vợt 80% |
|---|---:|---:|---:|---:|
| Ao làng | 168,91 | 135,13 | — | 80,00% |
| Suối | 168,12 | 134,50 | — | 80,38% |
| Bờ cỏ | 165,03 | 126,02 | 15,38% | 84,67% |
| Bè cho ăn | 180,24 | 128,19 | 30,74% | 82,67% |
| Hố sâu | 217,16 | 143,73 | 40,85% | 77,66% |

Các cột tỷ lệ giả định xác suất thành công độc lập với giá cá. Tỷ lệ bù vốn bằng phí vé chia tổng bán kỳ vọng của năm cá khi vợt hết. Muốn đạt ngang hồ miễn phí, cộng 135,13 vàng vào tử số. Nếu cả ba vị trí có cùng xác suất vợt và không phụ thuộc hạng, C chỉ vượt B khi tỷ lệ cao hơn khoảng 65,47%. So sánh này chưa tính thời gian hoặc phí sửa.

sensitivity.json dùng thêm một tình huống giả định, tỷ lệ vợt từ Common đến Legendary lần lượt 95%, 90%, 80%, 50%, 25%. Kết quả ròng năm lượt là Ao làng 140,75, A 126,26, B 100,34, C 59,78 vàng. Đây là kịch bản thử độ nhạy, không phải tỷ lệ do bot đo được. Giữ giá 30/80/150 để làm mốc. Nếu thử giảm A từ 30 xuống 20, trong kịch bản đồng đều 80% sẽ nhận 136,02 vàng so với 135,13 ở Ao làng. Nên so thêm vàng mỗi phút, tần suất gặp Epic và ý định quay lại.

Mua hết cần 600, máy 200, dây 350, mồi 420 và ao 2.000, tổng 3.570 vàng. Với tốc độ ròng giả định 25–55 vàng/phút, thời gian là 65–143 phút, chưa khấu trừ thưởng. Số giờ thật cần đo trên cả phiên.

## Giải Chép Vàng

Theo khoảng gram của Chép, kỳ vọng ba Uncommon cộng một Rare là 14.498 g. AI mạnh nhất kỳ vọng 13.873,425 g và xác suất vợt cả năm bằng 0,7³ × 0,6 × 0,45 = 9,261%. Người chơi cần vượt cả bảy AI. Với 100.000 giải dùng cùng năm con cho cả tám người, buộc người chơi luôn vợt bốn con đầu theo hạng và trượt Epic, có 17.102 lần đứng nhất tính cả 7.832 lần đồng hạng nhất. Vợt đủ năm chắc chắn đứng nhất hoặc đồng hạng. Giữ luật hiện tại để quan sát sức ép trên người chơi thật.
