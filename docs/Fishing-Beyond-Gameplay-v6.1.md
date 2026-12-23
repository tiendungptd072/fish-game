# Fishing Beyond V6.1 • Thiết kế gameplay hoàn chỉnh

**M1 · fb.m1.2 — Giật cần và nhấc cá.** [Luật và nghiệm thu hiện hành](02-M1.md) thay phần dìu, thu và vợt của fb.m1.1 bên dưới. Các mô tả FIGHT và NET_READY chỉ dùng cho mô phỏng cũ và preview. Các quy ước khác giữ nguyên.

**Quyết định sản phẩm** — Web một người, chơi trên máy tính, góc nhìn thứ nhất, cảnh 3D fantasy tươi sáng, mỗi phiên khoảng 10–20 phút. Người chơi đọc tín hiệu mặt nước, dìu cá bằng chuột, rồi chọn bán ngay hay giữ chỗ trong ao để nuôi. Vàng kiếm được dùng để đổi đồ, mở rộng ao hoặc mua năm cơ hội săn cá lớn.

**Đích đầu tiên** là vợt một con Rô phi ở Ao làng. **Đích hoàn thành** là ghi nhận 15 loài, bắt ít nhất một cá thể Legendary ngoài ao nuôi và đứng nhất giải Chép Vàng một lần. Hiện ba dấu tích độc lập, hoàn thành vẫn chơi tiếp được. Không yêu cầu bắt đủ 15 Legendary.

**Bản dùng để lập trình** · Đọc cùng `Fishing-Beyond-V6.1.json`. V6.1 thay thế luật chơi V6 và tích hợp kế hoạch thử nghiệm. Cấu hình và các mốc cảm giác là giả thuyết thiết kế cần đo khi có bản chơi được. Dữ liệu cá phục vụ thế giới game. JSON là nguồn cho các giá trị số khi lập trình. Các công thức và thứ tự sự kiện được mô tả trong tài liệu này.

**Một lượt đáng nhớ** — Cũng ở cầu tre hôm trước, bạn ném Giun ra gần bờ. Gợn nước lần này lan rộng, tiếng ve lắng xuống. Phao khẽ nhấp hai nhịp. Bạn đợi chóp đỏ biến mất mới giật. Con cá lao ra, máy rít lên. Bạn nhả một đoạn rồi từ từ kéo nó vào. Khi cá đã thấm mệt, cần bỗng bật thẳng. Bạn thôi nhả, quay máy thu chùng và kịp đưa vợt xuống. Thẻ cá hiện “Rô phi · 3.100 g · Huyền thoại · kỷ lục cũ 2.450 g · tăng 650 g”. Bây giờ bạn có thể bán, thả hoặc mang về ao đặt tên.

**Tra cứu** — Mục 1–3 quy định vòng chơi và điều khiển. Mục 4–5 mô tả dữ liệu cá, tín hiệu, lực giằng, Perfect, combo và Legendary. Mục 6–9 chốt kinh tế, vé, ao và giải. Mục 10–12 dành cho lập trình, kiểm thử và buổi chơi thử.

## 1. Phạm vi cố định

| Có trong bản phát hành | Giới hạn |
|---|---|
| Ao làng và Suối Đại Ngàn | Miễn phí, mỗi nơi một góc đứng với ba tầm ném |
| Hồ Đại Ngư | Ba vị trí A, B, C dùng chung cảnh, đổi camera và phân bố kích cỡ. Mỗi vị trí có đủ ba tầm ném |
| 15 loài, mỗi nơi 10 loài | Dùng lại loài giữa các bản đồ. Năm hạng kích cỡ cho mỗi loài |
| Ba cách câu | Phao, Đáy, Lure. Chín mồi mua vĩnh viễn |
| Một ao cá nhân | Ba cấp, minh họa 2D, cá bơi nhẹ, đặt tên, khóa yêu thích, tăng trưởng cả khi đóng game |
| Một cửa hàng | Ba cần, hai máy, ba dây, chín mồi. Một tiền tệ là vàng |
| Một giải | Chép Vàng, tổng cân 5 lượt đối đầu 7 AI, chơi lại được |
| Lưu cục bộ | Một hồ sơ IndexedDB trên mỗi trình duyệt. Không cần đăng nhập |

**Để sau phát hành** — 10 bản đồ, multiplayer, máy chủ, mùa giải, nhiệm vụ ngày, XP, đồ thời trang, nhân vật đi lại, thuyền, thời tiết, mô phỏng chất lượng nước, sinh sản, trang trí ao, cảm ứng và thanh toán tiền thật. Cũng hoãn phanh tự động, tính cách cá làm thay đổi cửa sổ giật, Giả mệt, Lao kép và phân hạng giải.

### Không khí và quy mô cảnh

| Nơi | Cảnh quan và âm thanh | Vai trò |
|---|---|---|
| Ao làng | Cầu tre, sen, bóng chuối, tiếng ve, nhạc nền thưa | Học nhìn phao và phân biệt rỉa với ngậm |
| Suối Đại Ngàn | Đá cuội, thác nhỏ, vệt bọt và tiếng dòng chảy | Học mở góc kéo và mượn dòng |
| Hồ Đại Ngư | Bờ cỏ, bè cho ăn và hố sâu trong một cảnh | Chọn vị trí theo số vàng và khả năng giữ cá lớn |
| Ao nhà | Cầu gỗ, lá bèo và cá bơi chậm trên nền 2D | Xem cá lớn, cân nhắc bán hay giữ |

Dùng màu sáng, hình khối rõ, chi tiết Việt Nam. Nhạc nền sáo trúc hoặc đàn tranh nhẹ, giảm âm lượng khi có tín hiệu. Giữ vùng phao và dây sạch hiệu ứng. Có thanh âm lượng riêng cho nhạc và âm thanh câu. Rung camera mặc định tắt. Không đổi camera khỏi góc nhìn thứ nhất khi người chơi còn phải thao tác.

## 2. Lần chơi đầu và màn hình

Khởi đầu với 0 vàng, cần L, máy Basic, dây 1,00, Giun, Trùn, Thìa và ao cấp 1. Mặc định Dễ. Mở ngay Ao làng. Lượt hướng dẫn có thể bỏ qua. Nếu nhận hướng dẫn, dùng Giun ở tầm gần, cố định Rô phi 650 g và cho thử lại miễn phí đến khi vợt thành công hoặc bỏ qua. Sau đó dùng luật bình thường. Lần đầu chỉ hiện thao tác sắp cần. Bài hướng dẫn thành công tính như lượt câu thường, chỉ được nhận lần đầu. Khi bỏ qua, chuyển thẳng sang câu tự do.

| Khi đạt | Mở vĩnh viễn |
|---|---|
| Vợt thành công 1 con | Kết quả, thử bán hoặc nuôi, giới thiệu sổ cá |
| 3 loài khác nhau | Suối Đại Ngàn |
| 5 loài khác nhau | Hồ Đại Ngư và giải Chép Vàng |

Năm điểm vào từ màn hình chính gồm Đi câu, Ao nhà, Cửa hàng, Sổ cá và Giải đấu. Cài đặt là cửa sổ nhỏ. Bảng tiến trình ở trang chủ hiển thị 3 mục tiêu hoàn thành. Mua vé tại bản đồ hồ dịch vụ, mua thức ăn và nâng cấp ngay trong ao. Trang bị lắp ngay ở màn chuẩn bị.

- **Chuẩn bị** — Chọn nơi, vị trí nếu có vé, cần, máy, dây, mồi và tầm. Mồi tự đặt kỹ thuật. Cho xem giá, số lượt và cảnh báo quá tải. Mồi không có loài phù hợp ở cả bản đồ bị vô hiệu hóa kèm lý do.
- **Đang câu** — Giữa màn hình dành cho phao, đầu cần, dây và nước. Cụm dưới trái hiện cự ly, phanh, bền và lượt vé. Mép dưới là hai thanh tải riêng. Chỉ hiện phím có thể dùng ở giai đoạn hiện tại. Mức Khó vẫn xem được phím tĩnh trong trợ giúp.
- **Kết quả** — Hiện loài, hạng, cân nặng lúc bắt, kỷ lục, tải đỉnh, Perfect và giá bán. Khi chọn nuôi, hiện giá trưởng thành, thời gian và sức chứa còn lại. Ao đầy vẫn có thể bán hoặc thả. Hụt cá thì ghi đúng nguyên nhân và một cách thử lại.
- **Sổ cá** — Mỗi loài có một mục dùng chung cho các hồ. Trước lần bắt đầu tiên chỉ gợi ý vùng và kỹ thuật. Sau đó lưu số lần bắt, trọng lượng cao nhất cùng nơi, mồi, cần, mức khó và thời gian của lần lập kỷ lục. Ghi cả cá bán, nuôi và thả. Giải đấu có bảng riêng.

### Thẻ cá và chín huy hiệu

Dùng chung một bố cục cho màn kết quả và PNG 1.200 × 1.500 px. Hiện hình cá, loài, hạng, cân lúc vợt chính xác đến gram, địa điểm, kỹ thuật, cần, mồi, thời gian dìu, số Perfect và combo, kỷ lục mới nếu có. Thời gian dìu tính từ lúc mắc đến khi vợt, trừ thời gian tạm dừng. “Lưu ảnh” tạo PNG ở trình duyệt từ tài nguyên đóng gói cùng game. Cho tải trước khi chọn bán, thả, nuôi và từ kỷ lục từng loài trong sổ. Lưu ảnh không làm mất quyền chọn. Lỗi xuất ảnh chỉ hiện thông báo và nút thử lại.

| Mã | Huy hiệu | Điều kiện mở |
|---|---|---|
| first | Tay câu mới | Bất kỳ cá đầu tiên |
| lightEpic | Nhẹ tựa lông hồng | Dùng cần L bắt Epic hoặc Legendary |
| lowLoad | Bàn tay thép | Tải cần đỉnh dưới 75% trong cả trận |
| threePerfect | Phản xạ hoàn hảo | Ba loại Perfect khác nhau trong cùng lượt |
| current | Người đọc dòng nước | Đã thực hiện Mượn dòng trong lượt |
| hard | Giác quan thứ sáu | Bắt cá ở Khó |
| legendary | Kẻ săn huyền thoại | Bắt Legendary |
| release | Người giữ hồ | Thả 10 con cộng dồn hoặc thả 1 Legendary |
| pond | Mát tay | Một con nuôi lần đầu đạt trần tăng trưởng |

Hai hàng cuối xét sau quyết định xử lý cá và cập nhật ao. Ghi `releasedCount` theo loài và tổng, chỉ tăng khi xác nhận Thả thành công. Không trả thêm vàng. Ghi thưởng và cờ đã mở trong cùng giao dịch để chống nhận trùng.

Một lần bắt có thể mở nhiều huy hiệu. Mỗi huy hiệu chỉ mở một lần, mang tính sưu tầm. Giải và hồ sơ thử không cập nhật sổ chính. Cân bằng kỷ lục cũ chỉ tăng số lần bắt, không ghi đè cấu hình lần đầu đạt kỷ lục.

## 3. Một lượt ném

`READY → CAST → PRESENT → INSPECT → BITE → FIGHT → LANDED → READY`. Thất bại đi qua `LOST` rồi quay lại `READY`. Tạm dừng là trạng thái bao ngoài, không đẩy thời gian mô phỏng. Khóa đổi trang bị và mức khó từ CAST. Câu thường và hồ vé dùng cùng luật.

| Trạng thái | Điều kiện chuyển | Nếu hủy |
|---|---|---|
| READY | Đủ đồ, cần còn bền, còn vé nếu cần → CAST | Về bản đồ |
| CAST, PRESENT | Mồi xuống và dẫn đúng, hết thời gian đợi → INSPECT | Thu về miễn phí |
| INSPECT | Chốt cá, ghi lượt, hiện nhịp rỉa → BITE | LOST, không hoàn vé |
| BITE | Giật đúng → FIGHT. Sớm, muộn hoặc chưa thu chùng → LOST | LOST |
| FIGHT | Vợt trúng → LANDED. Tuột, đứt, gãy, kẹt hoặc hết dây → LOST | Xác nhận cắt dây, giữ hao mòn |
| LANDED | Lưu kết quả, chờ một trong ba lựa chọn → READY | Đóng game giữ nguyên cá chờ |
| LOST | Lưu hao mòn, giải thích và cho thử lại hoặc đổi điểm | Về bản đồ |

Trong giải, LANDED và LOST sau INSPECT chốt điểm vòng thay cho xử lý cá cá nhân. Khi chưa vào INSPECT, J chỉ thu mồi về kèm gợi ý. Phím giật ngoài pha cắn không tạo thêm lực lúc đang dìu.

| Thao tác | Hành động |
|---|---|
| 1 / 2 / 3 rồi chuột trái | Chọn gần 15 m, trung 19 m, xa 24 m và ném. Bay 0,65 giây |
| Chuột trái hoặc W sau khi ném | Thu mồi, thu chùng hoặc quay máy |
| Chuột phải hoặc J | Giật một lần khi cá đã ngậm |
| Chuột ngang hoặc Q/E | Ép trái/phải. Tâm màn hình là trung tính |
| Chuột dọc hoặc R/S | Nâng/hạ cần. Khi mắc, lấy tâm làm mốc cho đến lần di chuột mới |
| Space | Nhả ngắn một lần, hồi 2,3 giây. Giữ không lặp |
| Con lăn hoặc −/+ | Phanh 1–5 trong trận, khởi đầu ở 3 |
| F | Vợt sớm hoặc vợt an toàn |
| P hoặc mất tiêu điểm | Tạm dừng, xóa phím đang giữ. Trong menu cho bỏ lượt có xác nhận |

### Chuột và bàn phím trên web

- Giữ điều khiển chuột tuyệt đối mặc định. Tùy chọn khóa con trỏ chỉ bật theo thao tác người chơi trên canvas. Tích lũy độ lệch khi khóa thành vị trí ảo, áp cùng vùng chết và giới hạn. Nếu bị từ chối, giữ chuột thường. Esc thoát khóa trong trận thì xóa lệnh giữ và tạm dừng đúng một lần. Tiếp tục bằng thao tác chủ động. Khi vào menu, chủ động mở khóa để dùng con trỏ.
- Đọc `event.code`. Chỉ chặn menu chuột phải trên vùng câu đang hoạt động, chỉ chặn Space cuộn trang khi game nhận điều khiển. Xóa lệnh khi mất tiêu điểm. Không nhận phím game lúc nhập tên, trong input, textarea, contenteditable hoặc khi bộ gõ đang tổ hợp. Không chặn thao tác trình duyệt toàn trang.
- Bảng phím phía trên là các lựa chọn thay thế. Dùng thêm Enter để ném trong READY, dấu trừ và cộng chỉnh phanh. Chưa làm giao diện gán lại phím.

### Ba kỹ thuật

- **Phao** — Đợi phao trôi và nhấp. Chỉ giật khi chìm, kéo ngang liên tục hoặc nổi nằm ngang. Với Diếc và Cá niên, sau khi phao nổi ngang cần thu bù đủ 14 bước trước khi giật. Xem bảng thời gian bên dưới.

- **Đáy** — Chờ chì chìm 0,8 giây. Giữ Thu để lấy chùng, ngọn bắt đầu cong sau 0,65 giây thu. Thả nút trong khoảng 0,65–1,8 giây để đặt mồi. Thả sớm được thu tiếp, tính tổng thời gian đang giữ, quá lâu kéo mồi khỏi ổ. Chờ lực giữ sau cú gõ.
- **Lure** — Thìa cần thu đều 1–2,5 giây rồi thả. Cá giả cần thu 0,6–2,5 giây và hất lên một lần bằng R hoặc đưa tay qua ngưỡng 0,75 khi đang thu, rồi thả. Ếch cần rê 0,6–2,5 giây, dừng 1,5 giây, chờ qua cú táp hụt. Cho thử lại hai lần nếu sai nhịp rồi thu mồi về. Bắt đầu INSPECT khi dẫn đúng. Chỉ giật khi dây rẽ và ngọn giữ tải.

Khi kết thúc một lần dẫn Lure sai, đặt lại thời gian thu và cờ hất. Lần sai thứ ba tự thu mồi. Trước INSPECT không trừ vé. Sau khi trình bày mồi đúng, đợi ngẫu nhiên 1–3 giây, chọn một cá thể và ghi nhận tiếp cận. Trong INSPECT, `fish[id].nibbles` là số nguyên cố định hoặc null. Nếu null, rút một lần trong `cast.nibbles` (1–3) bằng seed. Lưu con số đó suốt 72–144 bước INSPECT. Rô phi và Lăng có hai cú, Bống suối một cú. Tiếng chì của Trê chạm bùn thuộc PRESENT, không cộng vào số cú rỉa. Cú ghì cuối mới là BITE.

### Mốc tính từ BITE

Bước đầu tiên là 0. Với cá nâng phao, cộng dồn số bước thu hoàn tất từ BITE. Phím giật chỉ xét sau các bước đã hoàn tất, không tính đồng thời phím thu mới nhấn trong cùng bước. Cửa sổ không dịch theo thời điểm bắt đầu thu.

| Nhóm | Thu bắt buộc | Perfect, bám 100 | Giật thường, bám 74 | Quá hạn |
|---|---:|---|---|---|
| Loài khác | 0 | 0–26 | 27–98 | Từ 99 |
| Diếc và Cá niên | 14 bước | 14–40 nếu đủ thu | 41–112 nếu đủ thu | Từ 113 |

Dùng `cast.biteTicks` = 99, `cast.perfectHookTicks` = 27, cộng `cast.slackReelTicks` = 14 chỉ cho `cast.slackFish`. Đủ 14 bước sau khoảng 0,233 giây. Giật thiếu thu bù hoặc giật ngay trong INSPECT đều mất cá.

### Ba mức trợ giúp

Dễ thấy cá dưới nước, sức cá, luồng thuận, hướng ép, gợi ý giật và vòng canh vợt. Tiêu chuẩn chỉ thoáng bóng và ba trạng thái sức cá (khỏe trên 60, chậm trên 20 đến 60, đuối từ 20 trở xuống), không có vòng canh nhịp. Khó ẩn cá chìm, sức, hướng dẫn và vòng vợt. Khi vợt sớm, đầu cá nổi trong tầm ở bước 60–101. Lúc đủ điều kiện an toàn, cá nằm nghiêng trong tầm và không bứt đi nữa. Cả ba đều thấy cá khi trồi, phao, dây, đầu cần, tải, phanh và vệt nước. Cùng đầu vào và seed phải cho cùng kết quả. Không nhân tiền hay thay lực theo độ khó. Phanh ở nấc 3 khi bắt đầu mỗi trận. Không tự đổi phanh. Dễ chỉ gợi ý khi cần, Tiêu chuẩn báo tải, Khó để người chơi tự điều chỉnh. Không khóa cơ hội chiến thắng theo việc đã nhấn Space hay chưa.

### Ngôn ngữ hình ảnh và âm thanh

| Sự kiện | Hình | Âm | Giới hạn |
|---|---|---|---|
| Rỉa | Phao nhấp rồi về vị trí cũ, ngọn rung nhẹ | Tiếng chạm ngắn | Không dùng cùng hiệu ứng với mắc câu |
| Ngậm | Phao chìm hoặc dây dịch có hướng, ngọn giữ tải | Tiếng kéo nối sau cú chạm | Tín hiệu đầu tiên xuất hiện đúng bước mở cửa sổ giật |
| Giật trúng | Cần nảy và dây căng trong một chuyển động ngắn | Một tiếng đóng lưỡi rõ | Không dừng đồng hồ, không chặn thao tác kế tiếp |
| Lao xa | Dây thẳng, ngọn gập, vệt sóng hướng ra | Máy rít khi dây thực sự trượt | Âm căng dây theo lineLoad, âm máy theo tốc độ trượt |
| Quay về | Dây võng, ngọn bật, vệt sóng chữ V về bờ | Tiếng máy trượt tắt | Hiện cả khi tắt gợi ý |
| Vợt thành công | Cá phá mặt nước, thẻ kết quả, so với kỷ lục cũ | Tiếng nước và nhạc nhấn | Chỉ trình diễn sau khi lưu LANDED thành công. Cho bỏ qua ngay |

Góc nâng theo lift, độ cong theo rodLoad. Có tùy chọn giảm chuyển động. Khi bật, bỏ rung và cảnh quay chậm. Khi xác nhận kỷ lục, giữ số cân kỷ lục trước lượt để tính chênh lệch. Ví dụ người chơi có thể đọc “Rô phi · 3.100 g · kỷ lục cũ 2.450 g · tăng 650 g”. Lần đầu hiện “Loài mới”. Khi tải lại kết quả chờ, không cộng thưởng hoặc tự phát lại cảnh mừng.

## 4. Bảng cá, mồi và tầm ưu tiên

G, T, X lần lượt là gần, trung, xa. Dấu gạch biểu thị loài vắng mặt. Đơn vị ngưỡng Legendary là gram.

| Loài | Ao làng | Đại Ngàn | Đại Ngư | Legendary từ (g) | Dấu cắn |
|---|---|---|---|---:|---|
| Rô phi | Giun · G | — | Giun · G | 3000 | nhấp đôi rồi chìm |
| Chép | Ngô · T | Ngô · X | Cám · T | 12000 | kéo ngang chậm |
| Lóc | Ếch giả · X | Ếch giả · G | Ếch giả · G | 7000 | táp hụt rồi siết |
| Rô đồng | Giun · X | — | Giun · X | 900 | rung rồi chìm |
| Trê | Trùn · T | Tôm · G | Trùn · T | 5000 | ghì lâu |
| Trắm cỏ | Cám · X | — | Ngô · X | 20000 | kéo tăng dần |
| Diếc | Bột gạo · G | — | — | 1200 | nâng phao |
| Mè vinh | Bột gạo · T | — | Bột gạo · G | 2200 | rê chéo |
| Chày | Thìa · X | Thìa · G | Thìa · G | 2700 | khựng rồi giật ngang |
| Lăng | Tôm · G | Tôm · X | Tôm · X | 25000 | gõ đôi rồi ghì |
| Bống suối | — | Trùn · G | — | 350 | gõ đơn rồi giữ |
| Mương | — | Giun · T | — | 250 | chìm chéo |
| Chạch | — | Trùn · X | — | 450 | rung mảnh rồi rê |
| Cá niên | — | Bột gạo · T | — | 1600 | nâng phao |
| Hồi cầu vồng | — | Cá giả · T | Cá giả · T | 5000 | kéo dứt khoát |

Lọc các hàng đúng hồ và mồi. Gán trọng số 8 nếu trùng tầm, 2 nếu cách một tầm và 1 nếu cách hai tầm. Chuẩn hóa rồi lấy mẫu một lần. Ví dụ Giun gần ở Ao làng cho Rô phi và Rô đồng trọng số 8 và 1. Nếu chỉ có một ứng viên thì tầm ném vẫn ảnh hưởng quãng đường dìu. Cả ba vị trí trả phí dùng cùng danh sách 10 loài.

Chọn hạng theo bảng vé, rồi lấy số gram nguyên phân bố đều trong khoảng của loài. Sáu mốc `boundsG` tạo năm khoảng đóng trái, mở phải, riêng khoảng cuối gồm cả mốc tối đa. Chép có mốc 500, 2.000, 4.000, 7.000, 12.000, 20.000 g. Con 11.999 g là Epic, 12.000 g là Legendary. Chỉ làm tròn khi hiển thị. Lưu cá thể ngay lúc tiếp cận. Không chọn lại lúc giật hoặc vợt.

**Legendary thuộc cùng loài, chỉ do cân nặng lúc câu.** Dùng chung model, tăng kích thước theo khối lượng và hiện huy hiệu sau khi vợt. Mọi loài đều có thể đạt hạng này ngay từ lượt câu tự do đầu tiên. Chỉ cân nặng khi vợt mới được ghi vào kỷ lục câu.

### Dữ liệu 15 loài và câu gợi ý trong sổ

Thứ tự năm khoảng là Common (thường), Uncommon (khá lớn), Rare (hiếm), Epic (khổng lồ), Legendary (huyền thoại). Màu trắng, xanh lá, xanh dương, tím, vàng cam đi kèm nhãn chữ. Cột giá là hệ số cơ sở trước khi nhân theo hạng. Câu gợi ý mở cùng tên loài sau lần vợt đầu tiên.

| Loài | Sáu mốc gram | Vàng | Hai hành vi | Ghi chép |
|---|---|---:|---|---|
| Rô phi | 300 · 1000 · 1600 · 2200 · 3000 · 4500 | 19 | in → dash | Đếm hai nhịp khẽ bên cầu tre rồi nhìn đầu phao. Khi vệt đỏ khuất hẳn mới giật. |
| Chép | 500 · 2000 · 4000 · 7000 · 12000 · 20000 | 24 | dash → rock | Phao kéo ngang thì nhìn theo vệt nước. Gặp cá ghì ở đáy, đừng cố quay máy khi nó đã tì đá. |
| Lóc | 500 · 2000 · 3000 · 4000 · 7000 · 10000 | 26 | jump → rock | Mồi ếch vừa bật khỏi nước, cứ để yên. Cú kéo sau tiếng táp mới đáng chờ. |
| Rô đồng | 100 · 300 · 450 · 600 · 900 · 1300 | 17 | rock → in | Đám bèo lay theo gió, còn chóp phao rung ngược nhịp. Chờ nó chìm rồi hãy ra tay. |
| Trê | 400 · 1200 · 1900 · 3000 · 5000 · 8000 | 21 | rock → dash | Chì chạm bùn chỉ gõ một cái. Lúc đầu cần trĩu mãi, cá mới giữ mồi. |
| Trắm cỏ | 1000 · 4000 · 7000 · 12000 · 20000 · 30000 | 28 | dash → in | Bên bãi cỏ ngập, đường dây nặng dần. Chừa một khoảng cho cú lao đầu tiên. |
| Diếc | 100 · 300 · 500 · 800 · 1200 · 1800 | 18 | in → dash | Chiếc phao nhô cao rồi nằm ngang. Thu phần dây võng trước khi giật. |
| Mè vinh | 200 · 600 · 950 · 1500 · 2200 · 3500 | 20 | in → jump | Nhìn đường phao cắt chéo qua đám lá. Sẵn tay thu khi cá quay vào. |
| Chày | 300 · 800 · 1200 · 1800 · 2700 · 4000 | 23 | dash → in | Thìa vừa khựng đã giằng ngang. Đừng quay máy đuổi theo cú lao. |
| Lăng | 1000 · 4000 · 7000 · 12000 · 25000 · 35000 | 30 | rock → dash | Hai tiếng gõ dưới chân bè. Đợi đầu cần cúi hẳn rồi đưa cá ra xa đá. |
| Bống suối | 40 · 100 · 160 · 230 · 350 · 500 | 17 | rock → in | Giữa bãi sỏi, cú gõ ngắn chưa nói lên nhiều. Để ý xem ngọn cần có còn bị ghì xuống. |
| Mương | 30 · 90 · 130 · 180 · 250 · 400 | 16 | in → dash | Bọt trôi xuôi mà phao chìm chéo. Đón cá về bằng vài vòng thu. |
| Chạch | 50 · 150 · 230 · 320 · 450 · 700 | 19 | rock → dash | Qua rãnh sỏi sâu, ngọn rung mảnh rồi kéo dài. Hãy tìm khoảng trống để ép ngang. |
| Cá niên | 150 · 450 · 750 · 1100 · 1600 · 2500 | 22 | dash → in | Mép xoáy đội phao lên cao. Thu chùng trước, giật sau. |
| Hồi cầu vồng | 400 · 1300 · 2200 · 3500 · 5000 · 8000 | 27 | jump → dash | Bọt trắng vừa rẽ đôi, cá kéo dứt khoát. Nhớ hạ tay khi nó bật khỏi mặt nước. |

## 5. Dìu cá và kỹ năng

Tách mô phỏng khỏi Canvas, âm thanh và React. Bước cố định 1/60 giây. Mọi đại lượng bên dưới là quy ước game.

| Hành vi | Người chơi nhận biết | Phản ứng |
|---|---|---|
| dash • Lao xa | Ngọn nén xuống, sóng kéo ra, máy rít | Ngừng thu, hạ tay. Space trong 0,65 giây đầu để Đỡ sốc |
| in • Quay về | Cần bật thẳng, dây võng, sóng chữ V tiến về bờ | Thu trong 0,7 giây đầu để Thu bù |
| rock • Bám vật cản | Điểm dây đứng lại, bọt dồn về một bên | Ngừng thu, ép ngang ra phía trống đủ 0,6 giây. Trong 3,2 giây đầu được Gỡ đá, quá 6,5 giây mất cá |
| jump • Nhảy | Bọt dồn, thân cá rời mặt nước | Hạ tay dưới 0,30 trong 0,7 giây đầu để Hạ cần |
| Nghỉ | Sóng nhỏ, tải dịu | Nâng trên 0,72 khi ngừng thu rồi hạ dưới 0,43 và thu trong 1,45 giây để Nâng và thu |

Mỗi loài có hai hành vi trong `moves`. Lặp lần lượt, bắt đầu sau 3 giây. Báo trước 1,08 giây, nghỉ 2,9–4,6 giây giữa hai pha. Lao 1,57 giây, quay 1,55 giây, nhảy 1,35 giây. Với Epic và Legendary thêm cú lao sau hai hành vi. Lặp lại chu kỳ này. Không chồng hai pha. Khi có hai cú lao trong chu kỳ, vẫn báo trước và cho nghỉ riêng từng cú.

**Tên biến dùng trong mô phỏng** — `lineStr = linePower[lineIndex]`, `rodStr = rodPower[rodIndex] × (0,55 + 0,0045 × độ bền)`. `reelSpeed[reelIndex]` bằng 1 hoặc 1,25, khi ngừng thu dùng 0. `lineLoad`, `rodLoad`, `fishForce`, `lift` là trạng thái tính trong từng bước. Không lưu thành hằng số cấu hình. L trong tên Mầm tre (L) là cấp cần. A/B/C chỉ là mã vị trí, G/T/X chỉ là nhãn tầm ném.

**Độ bám** — Không hồi trong trận (`fight.gripRegenPerSec = 0`). Khi lineLoad dưới `fight.slackBelow` = 12, mất 26 điểm/giây theo gripLossPerSec hoặc 55 khi cá quay về theo gripLossInPerSec, kể cả trong lúc nhả. Ở đúng 12 ngừng mất. Cá có thể hồi sức riêng. Thử 93 bước quay về không thu với tải ban đầu 57 và độ bám 100. Sau bước cập nhật thứ 18 bắt đầu mất bám, kết thúc còn khoảng 30,33. Giữ 60 bước ở tải 50 không phục hồi.

**Mốc triển khai lực.** Đặt q từ 0 đến 4 theo hạng. Sức ban đầu 100. Hệ số kéo cơ sở = (0,65 + 0,11 × q + 0,055 × căn bậc hai của (caughtG / 1000)), tối đa 1,55. Dùng cân đã chọn ở INSPECT. Khi nghỉ, fishForce bằng hệ số kéo nhân (0,425 + 0,175 × sin(2,15 × giây + góc ban đầu theo seed)). Trong lúc báo trước, nội suy tuyến tính từ lực nghỉ đến 0,42 lần hệ số kéo nếu sắp quay về hoặc 0,73 lần cho các pha khác. Khi lao nhân 1,39, bám đá 0,82, nhảy 1,03 giảm còn 0,57 nếu hạ đúng, quay về dùng fishForce = 0,03. handLift là độ nâng tay trong [0,1], lift là độ nâng thực, rodStr là sức cần hiệu dụng, lineStr là sức dây.

~~~text
rodStr = sức cần mới × (0,55 + 0,45 × độ bền / 100)
đích nâng = clamp(handLift − 0,42 × (fishForce − 0,40) / rodStr, 0, 1)
gia tốc = 60 × (đích nâng − lift) − 12 × vận tốc
vận tốc += gia tốc × dt
lift = clamp(lift + vận tốc × dt, 0, 1)
nhu cầu = (59 × fishForce + 31 × lift + 20 × tốc độ máy khi thu + 10 × max(0, vận tốc)) / lineStr
trượt = max(0, nhu cầu − ngưỡng phanh)
tải dây mục tiêu = nhu cầu − 0,76 × trượt + sốc
tải dây lineLoad tiến về mục tiêu mỗi bước với hệ số min(1, 6 × dt)
tải cần rodLoad = lineLoad × lineStr / rodStr × (0,78 + 0,62 × lift)
~~~

Ngưỡng phanh lần lượt 27, 42, 57, 72, 87. Sốc chỉ xảy ra khi vẫn quay máy. Bám đá cộng 63, lao hoặc nhảy chưa hạ cộng 47, còn lại 0. Cá quay về mà không thu thì nhu cầu bằng 3. Nhả bằng Space ngắt thu, đặt nhu cầu 11 và sốc 0 trong 0,48 giây, mất 1,1 m hoặc 0,35 m khi Đỡ sốc. Tốc độ máy khi không thu bằng 0.

Với trục ngang, dùng cùng lò xo với đích bằng hướng tay + 0,12 × sin(1,4 × giây) / rodStr, giới hạn −1 đến 1. Vị trí ngang x chuẩn hóa 0–1, bắt đầu ở 0,5. Vận tốc ngang bằng 0,25 × hướng cần thực + 0,07 × sin(1,4 × giây), chặn x tại 0,15 và 0,85. Bám đá cố định x, lối thoát hướng về tâm. Suối có dòng thuận khi x cách tâm dải bọt 0,40 + 0,10 × sin(0,64 × giây) dưới 0,077.

- Tốc độ kéo về tính bằng m/s = 1,4 × tốc độ máy khi thu + 0,39 nếu trong dòng thuận + 1,4 khi cá quay về − 1,35 khi cá lao − min(2,65, 0,047 × trượt). Dừng dịch chuyển khi bám đá. Không để cự ly âm.
- Khi 12 ≤ lineLoad < 100, cá mất (5,35 nếu thu, 1,7 nếu nghỉ) điểm sức mỗi giây chia cho (1 + 0,35 × q). Ngoài vùng 40–75 giảm một nửa tốc độ mất sức. Trong dòng thuận nhân 1,32. Khi bám đá cá không mất sức. Khi lineLoad < 12 cá hồi 1,25 điểm/giây và độ bám mất 26 điểm/giây, hoặc 55 khi cá quay đầu về bờ.
- rodLoad > 75 gây mòn (rodLoad − 75) × 0,13 điểm bền/giây. rodLoad ≥ 140 liên tục 0,5 giây hoặc hết bền thì gãy. lineLoad > 100 liên tục 0,45 giây thì đứt. Rời ngưỡng đặt lại đồng hồ tương ứng. Độ bám về 0, hết 65 m dây hoặc bám quá lâu đều mất cá. Xử lý hỏng thiết bị trước khi xét vợt.
- **Vợt an toàn** khi cá còn tối đa 20 sức, cách bờ tối đa 3 m. Giữ trạng thái chờ phím F. **Vợt sớm** tối đa một lần, lúc nghỉ, còn trên 20 đến 45 sức và cách bờ tối đa 5,85 m. Cá lướt vào rồi ra trong 2,7 giây. Bấm F từ giây 1,0 đến trước 1,7 thì thắng. Bấm trượt trong pha này mất 3 m so với trước pha và cá hồi 12 sức. Bỏ qua không phạt. Ngoài hai trạng thái này phím F không có tác dụng.
- **Hai combo** — Mượn dòng khi thu trong dòng thuận ở suối trong 3,7 giây sau Đỡ sốc hoặc Gỡ đá. Ba nhịp nâng khi thực hiện ba lần Nâng và thu trong một lượt, đặt lại chuỗi khi lineLoad > 100. Mỗi lần Nâng và thu thành công lấy thêm 0,64 m. Perfect và combo ghi nhận kỹ năng, không nhân vàng.

### Quy tắc đồng hồ và xử lý biên

`fight.hz` bằng 60. Các mốc giây trong lời văn được làm tròn để đọc. Dùng số bước nguyên trong JSON khi code. Quy đổi thời lượng tối thiểu bằng cách làm tròn lên. Ví dụ 1,08 giây báo trước là 65 bước, 0,22 giây thu chùng là 14 bước. Đếm từ 0, cửa sổ mở ở đầu và đóng trước mốc cuối. Khoảng lấy mẫu thời lượng nguyên bao gồm cả hai biên. Không dùng FPS hiển thị để đếm thời gian.

- Giật hợp lệ đặt lineLoad = 44, sức = 100, lift = handLift = 0,5, hướng ngang và vận tốc ban đầu bằng 0. Cự ly ban đầu lấy theo tầm đã ném. Pha dẫn mồi chỉ quyết định thời điểm tiếp cận. Mỗi bước cập nhật điều khiển, trạng thái cá, lực, tải, hao mòn, độ bám, khoảng cách, sức rồi xét các kết quả. Kẹp sức và độ bám trong 0–100. Tải được vượt 100.
- Chuột điều khiển tư thế mong muốn trong vùng chơi, tâm ngang có khoảng chết ±5% chiều rộng. Q/E đặt hướng −1/+1, R/S đặt độ nâng 1/0. Hai phím đối nhau về trung tính. Ưu tiên phím khi giữ. Chặn vận tốc ra ngoài ở biên. Khi bám đá, hướng tay về tâm phải vượt 0,36 liên tục 36 bước, ngừng thu. Nếu cá ở đúng giữa, cho phép ép sang một trong hai bên. Vệt bọt đánh dấu phía kẹt. Khi gỡ được, trở về nghỉ.
- Khi có đầu vào đồng thời, Space ưu tiên hơn thao tác thu. Để nhận Đỡ sốc, nút thu phải được thả lúc bấm Space. Khoảng cách cộng do nhả chỉ áp dụng một lần. Đang nhả thì bỏ qua lực thu và sốc. Hết nhả, đọc lại các nút đang giữ. Khi lineLoad ≥ 100, cá không mất thêm sức. Lực làm cá mệt chỉ tính ở đoạn dây còn tiếp xúc. Vệt nước báo cá quay đầu xuất hiện cả khi người chơi thu bù nhanh.
- Trong pha vợt sớm, lưu cự ly gốc, khóa lịch hành vi và mô phỏng tải trong 162 bước. Cho cá lướt sát bờ nhất ở giữa pha. Dùng phím F ở bước 60–101 để thắng. Bỏ qua thì khôi phục cự ly gốc. Trượt thì tính phạt từ cự ly gốc và trở về nghỉ. Khi đủ điều kiện vợt an toàn, giữ trạng thái chờ, không cho cá gây sốc tiếp. Chỉ nhận phím F vừa nhấn, không nhận giữ sẵn.

### Ghi nhận kỹ năng

| Perfect | Điều kiện bổ sung |
|---|---|
| Đóng lưỡi | Trước bước 27 từ BITE, hoặc trước bước 41 sau khi đã thu đủ chùng với cá nâng phao |
| Đỡ sốc | Trong 39 bước đầu của cú lao, nhả đúng như trên |
| Thu bù | Có thu thực trong 42 bước đầu khi cá quay về |
| Hạ cần | Độ nâng tay dưới 0,30 trong 42 bước đầu cú nhảy |
| Gỡ đá | Hoàn tất ép ngang trong 192 bước đầu bám đá |
| Nâng và thu | Nâng rồi hạ kết hợp thu khi nghỉ, trong 87 bước, lineLoad dưới 76 lúc hoàn tất |
| Vợt sớm | Bấm trúng cửa sổ lướt ngang |

Một chu kỳ nâng bắt đầu khi lift vượt từ ≤0,72 lên >0,72 trong lúc nghỉ, không thu. Hoàn tất khi lift <0,43 và đang thu trong 87 bước của cùng pha nghỉ. Chỉ tính lần hạ đầu tiên. Hết hạn, đổi pha hoặc quá tải dây >100 thì hủy chu kỳ. Khi hoàn tất ở lineLoad ≤100, thu thêm 0,64 m và cộng một nhịp. Nếu lineLoad <76 còn đạt Perfect. Mỗi chu kỳ là một sự kiện riêng, có thể đạt Perfect nhiều lần nhưng chỉ đóng góp một loại cho huy hiệu.

Ba nhịp nâng không đòi ba Perfect. Đặt lại bộ đếm khi đủ ba hoặc khi lineLoad >100. Dãy tải 70, 80, 75 trong ba nhịp đúng hạn cho 1 combo, 2 Perfect, 1 loại. Mượn dòng tiêu thụ một cơ hội trong 222 bước sau Đỡ sốc hoặc Gỡ đá. Hai combo tách biệt với bảy Perfect. Khó chỉ hiện tổng kết sau trận. Tra `fight.pumpHigh`, `pumpLow`, `pumpTicks`, `pumpGainM`, `pumpPerfectBelow`, `pumpMaxLoad`, `currentComboTicks`.

### Legendary • Cú quay đầu cuối trận

- Chỉ báo hiệu sau khi vào INSPECT. Dùng sóng rộng và hạ tiếng nền trong khoảng nửa giây cho cả Epic lẫn Legendary. Không hiện hạng, cân hoặc lời nhắc giật trong INSPECT. Đến BITE, Dễ vẫn nhắc giật sau khi đã đủ tiếp xúc. Chỉ Dễ thấy rõ thân cá dưới nước, Khó vẫn giấu bóng cá.
- Khi sức cá lần đầu xuống dưới 35, đánh dấu chờ. Khi pha đang chạy kết thúc, nếu chưa vợt được và chưa đủ điều kiện vợt an toàn, báo trước 1,08 giây rồi quay về 1,55 giây. Chỉ diễn một lần, đánh dấu đã dùng khi bắt đầu, lưu cả trạng thái chờ và đã dùng.
- Ưu tiên theo thứ tự hỏng thiết bị hoặc mất cá, vợt an toàn, hoàn tất pha đã bắt đầu, quay về đang chờ, mở cơ hội vợt sớm mới, hành vi thường. Một pha vợt sớm hợp lệ có thể kết thúc trước mốc 35. Không hủy cú vợt tốt để ép diễn hoạt cảnh. Nếu một pha quay về tự nhiên đã xảy ra đúng lúc qua mốc, tính luôn pha đó.
- Sau khi vợt Legendary, cho cảnh nhấn tối đa 0,8 giây, có thể bỏ qua. Kết quả hiện đúng gram lúc câu. Không dùng cân sau nuôi. Giữ nguyên độ hiếm và luật hỏng đồ.
- Kiểm tra riêng ca vợt sớm trúng trước 35, bỏ qua vợt sớm, đã chờ quay về khi pha bám đá kết thúc, tải lại lúc chờ, vợt an toàn ngay khi hết pha khác. Không bắt người chơi tạo đủ các ca kỹ thuật này.

Lưu `turnState` với bốn giá trị `off`, `armed`, `pending`, `used`. Các hạng dưới Legendary luôn dùng off. Legendary bắt đầu armed, chuyển pending đúng lần đầu sức từ ≥35 xuống <35, trừ trường hợp đang quay về thì chuyển thẳng used. Đánh dấu used ngay khi bắt đầu báo trước cho pha đặc biệt. Nếu pha quay về thường đã được báo trước và sắp diễn ra, dùng chính pha đó. Hồi sức sau vợt hụt không tái kích hoạt.

### Mục tiêu dìu cá theo tầm

Khoảng mục tiêu tính bằng giây từ mắc đến vợt, phục vụ theo dõi phân bố (`playtest.fightSecondsByRange`). Đây là dải thử đề xuất, không đặt thời lượng tối thiểu. Tách vợt sớm khỏi vợt an toàn khi báo cáo.

| Hạng | Gần 15 m | Trung 19 m | Xa 24 m |
|---|---:|---:|---:|
| Common | 8–22 | 12–25 | 15–32 |
| Uncommon | 15–30 | 18–32 | 20–36 |
| Rare | 20–40 | 22–42 | 25–45 |
| Epic | 30–60 | 32–65 | 35–70 |
| Legendary | 45–90 | 45–95 | 45–100 |

## 6. Trang bị và tiền

Chỉ dùng vàng nguyên. Mua đứt, không tiêu hao mồi, không mua lại dây sau khi đứt. Cho phép mua thẳng nếu đủ vàng. Chỉ cần câu hao độ bền. Cần L tự sửa miễn phí cuối lượt. ML và M sửa về 100 với giá làm tròn lên của (100 − độ bền) / 5. Gãy thì về 0, phải sửa hoặc đổi về L. Cảnh báo nếu sức dây `lineStr` vượt sức cần hiệu dụng `rodStr`. Độ bền báo rủi ro và làm yếu cần. Giữ giá sửa tối đa 20 vàng cho ML và M để người chơi dễ quay lại câu.

| Nhóm | Mặt hàng theo thứ tự trong JSON | Giá vàng |
|---|---|---|
| Cần | Mầm tre (L) ×1,00 · Bờ lau ML ×1,20 · Thác bạc M ×1,45 | 0 / 150 / 450 |
| Máy (reelSpeed) | Basic ×1,00 · Swift ×1,25 thu nhanh và tăng tải lúc thu | 0 / 200 |
| Dây | Basic ×1,00 · Strong ×1,20 · Pro ×1,50 | 0 / 100 / 250 |
| Phao | Giun · Ngô · Bột gạo | 0 / 30 / 50 |
| Đáy | Trùn · Cám · Tôm | 0 / 30 / 60 |
| Lure | Thìa · Cá giả · Ếch giả | 0 / 100 / 150 |

**Giá bán** — Với q là hạng lúc tiếp cận, u là tỷ lệ vị trí của trọng lượng bắt được trong khoảng hạng, từ 0 đến 1. Dùng mốc dưới và mốc trên của khoảng để tính u. Hệ số giá theo hạng lần lượt là 1 / 1,5 / 2,5 / 4 / 7. Lưu giá gốc khi vợt.

~~~text
giá gốc = round(baseGold × priceFactors[q] × (0,9 + 0,2 × u))
giá cá nuôi = round(giá gốc × trọng lượng hiện tại / trọng lượng lúc bắt)
~~~

Cá nhỏ vẫn có giá trị theo loài. Không thưởng thêm vàng cho việc qua ngưỡng hạng trong ao. Bán trả giá gốc, thả đóng kết quả và giữ thành tích, nuôi chuyển đúng cá thể vào ao. Chỉ chọn một lần. Thưởng một lần 15 vàng cho loài mới kể cả thả, 50 vàng khi lần đầu có một hồ đã vợt đủ ba kỹ thuật cộng dồn, cho phép khác loài, chỉ nhận một lần trên toàn hồ sơ, 100 vàng khi đủ 15 loài. Giải đấu là nguồn tiền riêng.

**Ví dụ tiến trình không cần vốn** — Tại Ao làng, dùng lần lượt Giun gần, Trùn trung và Thìa xa. Nếu vợt được Rô phi, Trê và Chày thì nhận 45 vàng loài mới và 50 vàng đủ ba kỹ thuật. Ngay cả khi thả cả ba, 95 vàng vẫn đủ mua Ngô và Bột gạo để thử Chép và Diếc, đồng thời Suối Đại Ngàn đã mở. Không phát lại 50 vàng khi đủ kỹ thuật ở hồ thứ hai.

**Quy ước tính tiền** — Làm tròn đến số nguyên gần nhất, phần lẻ đúng 0,5 làm tròn lên. Dùng số nguyên gram và tính hệ số tăng trưởng dưới dạng phần trăm nguyên để tránh sai số tại biên. Không bán tự động. Giá và kỷ lục không phụ thuộc mức trợ giúp.

## 7. Vé hồ Đại Ngư

| Vị trí | Giá 5 lượt | Common | Uncommon | Rare | Epic | Legendary |
|---|---:|---:|---:|---:|---:|---:|
| Hai hồ miễn phí | 0 | 55% | 27% | 13% | 4,5% | 0,5% |
| A • Bờ cỏ | 30 | 45% | 30% | 18% | 6% | 1% |
| B • Bè cho ăn | 80 | 25% | 30% | 25% | 17% | 3% |
| C • Hố sâu | 150 | 8% | 17% | 30% | 37% | 8% |

Ba vị trí là ba lựa chọn khi mua vé. Ba tầm ném bên trong một vị trí giúp nhắm loài. Tỷ lệ áp dụng cho mỗi cá tiếp cận. Dù chọn C, xác suất gặp ít nhất một Legendary trong năm lần độc lập chỉ khoảng 34,1%. Vẫn phải tự vợt cá.

- Mỗi vị trí có một bộ đếm riêng. Chỉ mua khi bộ đếm đó bằng 0. Trừ vàng và cấp đủ 5 lượt trong cùng giao dịch. Rời hồ, chuyển vị trí hay đóng game đều giữ lượt chưa dùng. Giá vé là số vàng cho cả năm lượt.
- Trừ đúng một lượt khi vào INSPECT, cùng giao dịch tạo mã lượt và cá thể. Không trừ thêm khi chuyển BITE, FIGHT, LOST hay LANDED. Bỏ trước INSPECT miễn phí. Sau INSPECT, giật hụt, cắt dây hoặc bỏ trận đều mất lượt. Lượt cuối vẫn được chơi đến hết.
- Trước khi mua hiện tỷ lệ, giá, số dư sau mua và khuyến nghị Bờ cỏ dùng Mầm tre (L), Bè cho ăn dùng ML, Hố sâu dùng M. Không khóa cần yếu. Không cho vay vàng.
- Hết vé hiển thị tổng phí, giá đã bán, giá gốc cá mang về và phí sửa dự kiến riêng. Cá chưa bán không tính vào vàng đã thu. Đổi về hồ miễn phí luôn được phép.

## 8. Ao cá nhân

| Cấp | Số con | Tổng cân tối đa | Giá lên cấp này |
|---|---:|---:|---:|
| Ao nhỏ | 5 | 30 kg | 0 |
| Ao vườn | 10 | 80 kg | 500 |
| Hồ nhà | 15 | 180 kg | 1.500 |

Lưu hai số nguyên `caughtG` bất biến và `currentG` hiện tại. Khi đưa vào ao, tính trước `maxG = round(caughtG × (1 + growthGain[q]))`. Để tránh phải chia lại sức chứa khi offline, **giữ chỗ theo maxG ngay khi thả nuôi**. Chỉ cho thêm khi còn cả chỗ lẫn tải dự trữ. Hiện rõ “Đang nuôi 12 kg • Đã giữ chỗ 18/30 kg”. Nếu không đủ, giữ màn kết quả để người chơi bán bớt cá cũ, nâng ao, bán ngay hoặc thả cá mới.

| Hạng lúc bắt | Tăng tối đa | Số giờ tự nhiên |
|---|---:|---:|
| Common | 65% | 2 |
| Uncommon | 55% | 3 |
| Rare | 45% | 4 |
| Epic | 35% | 6 |
| Legendary | 20% | 8 |

Tăng tuyến tính đến trần. Không chết, không tự sinh vàng. Cá nhỏ cho tỷ lệ tăng cao, cá lớn bán ngay cũng hấp dẫn. Một gói cám giá 10 vàng nhân đôi tốc độ toàn ao trong 60 phút, không cộng dồn. Chặn mua khi đang có hiệu lực hoặc không có cá còn lớn. Hiện giờ trưởng thành dự kiến và nhắc người chơi cám chỉ rút ngắn thời gian.

1. Trước khi đọc ao, mua cám, thêm hoặc bán cá, tính từ lần cập nhật trước đến hiện tại. Lấy thời điểm cuối bằng max(thời điểm đã lưu, giờ thiết bị). Thời gian tăng trưởng hiệu dụng bằng thời gian trôi qua cộng phần giao với khoảng hiệu lực cám. Cá mới chỉ hưởng phần còn lại kể từ khi vào ao.
2. Cộng vào `grownMs` của từng cá, chặn tại thời gian trưởng thành. Tính lại `currentG = caughtG + floor((maxG − caughtG) × grownMs / durationMs)`. Lưu mốc mới. Không cộng dồn số gram đã làm tròn từng khung hình.
3. Khi bán, xóa cá và cộng tiền cùng giao dịch. Không cập nhật lại kỷ lục. Đồng hồ máy đủ cho trò chơi offline, chưa chống được việc người chơi cố ý chỉnh giờ.

**Ví dụ kiểm tra** — Chép 3.000 g nằm giữa khoảng Uncommon 2.000–4.000 g. Giá gốc 36 vàng, maxG 4.650 g, trưởng thành sau 3 giờ, bán được 56 vàng. Dùng cám ngay từ đầu thì sau 2 giờ thực đã trưởng thành. Nếu ao chỉ có con này thì thu ròng 46 vàng sau phí cám. Chép 10.000 g nuôi lên 13.500 g vẫn ghi kỷ lục 10.000 g hạng Epic.

**Vai trò của ao** — Sưu tầm và tăng giá bán trong lúc nghỉ. Lưu `pondRecordG` cao nhất từng đạt theo loài, kể cả khi bán. Cập nhật sau mỗi lần tính tăng trưởng và trước khi bán. Thẻ ảnh cá trong ao có nhãn “Cá nuôi”, hiện cả cân lúc bắt lẫn cân hiện tại. Chỉ cân khi vợt dùng cho hạng và kỷ lục câu. Đạt trần lần đầu mở huy hiệu Mát tay. Gói cám áp dụng cả ao. Chi phí cám chỉ đổi thời gian, không làm tăng giá trần.

### Quay lại ao, đặt tên và khóa cá

- Khi mở game, đối chiếu ao trước và sau cập nhật offline. Nếu đang có kết quả chờ hoặc trận đang dở, giữ bảng thông báo đến lần đầu về trang chủ. Nếu có cá vừa trưởng thành, hiện một bảng “Trong lúc bạn vắng mặt”. Ghi biệt danh hoặc tên loài, cân trước → sau và giá hiện tại. Liệt kê riêng cá còn tối đa 30 phút và thời gian tới con trưởng thành tiếp theo nếu có. Không có cá mới trưởng thành thì chỉ hiện tiến độ trong ao.
- Dùng ID cá làm khóa. Cập nhật tăng trưởng và danh sách thông báo chờ trong cùng giao dịch. Sau khi người chơi đóng bảng, đánh dấu đã xem. Không tạo lại thông báo khi mở ao hoặc tải lại. Loại khỏi bảng những cá đã bán. Không cộng tiền khi chỉ xem.
- Đặt tên tối đa 20 ký tự hiển thị sau khi bỏ khoảng trắng thừa. Tên trống khôi phục tên loài. Cho phép trùng biệt danh, luôn hiện loài. Lưu tên dạng văn bản thuần. Nút sao bật khóa yêu thích. Phải bỏ khóa mới bán được, kể cả qua màn giải phóng chỗ. Khóa không ảnh hưởng tăng trưởng.
- Nền 2D cố định. Tái sử dụng hình cá, tạo quỹ đạo bơi chậm, hiển thị kích thước tương đối theo căn bậc ba của cân hiện tại với giới hạn để cá nhỏ vẫn nhìn rõ. Khi giảm chuyển động, dùng hình tĩnh. Tương tác qua danh sách. Không mô phỏng va chạm trong ao.

## 9. Giải Chép Vàng • Tổng cân năm lượt

Chọn Giải đấu từ trang chủ để thi tại Ao làng. Hồ dịch vụ Đại Ngư là điểm câu độc lập có thu vé. Vào miễn phí, chơi offline. Mỗi trận gồm người chơi và bảy đối thủ giả lập. Mục tiêu là đạt tổng cân cá Chép cao nhất sau năm lượt. Mọi người dùng cùng cấu hình M, Basic, dây 1,20, mồi Ngô, tầm 19 m và mức Tiêu chuẩn. Trang bị giải được cấp tạm, phục hồi 100% trước mỗi vòng và tự khôi phục đồ cá nhân khi thoát. Trong giải bỏ qua yêu cầu sở hữu mồi Ngô. Không dùng vàng, vé hay độ bền cá nhân. Không bán, nuôi hoặc cập nhật sổ cá thường từ giải.

- Tạo trước năm cá thể Chép từ seed giải, dùng chung cho cả tám người. Mỗi vòng khóa tầm và mồi, bỏ qua chọn loài và bảng tỷ lệ theo hồ. Trộn thứ tự ba Uncommon, một Rare, một Epic. Mỗi vòng mọi người có cùng trọng lượng mục tiêu. Lượt tính từ INSPECT. Bỏ cả giải tính thua, không trả thưởng.
- Với mỗi AI i từ 0 đến 6, xác suất mô phỏng vợt thành công mỗi vòng là 0,40 + 0,05 × i, trừ 0,10 cho Rare hoặc 0,25 cho Epic. Dùng chuỗi ngẫu nhiên riêng. Chỉ mô phỏng kết quả AI. Người chơi phải tự câu.
- Trượt tính 0 g. Xếp giảm dần theo tổng gram của cả năm lượt, rồi cá lớn nhất, rồi số cá vợt thành công. Nếu vẫn bằng, đồng hạng theo số người đứng trên cộng 1. Không bắt được cá nào thì không đạt hạng thưởng hoặc dấu hoàn thành, kể cả hòa 0 g. Bảng kết quả sau từng lượt hiện tên, cân vòng này, tổng gram, chênh lệch với người dẫn đầu và lượt còn lại. Không tiết lộ trước cá vòng sau. Dùng xác suất độc lập cho mỗi AI ở mỗi lượt. Lưu kết quả AI theo mã giải và số vòng để tải lại không quay số lại.
- Lần đầu đạt mỗi mốc nhận thưởng riêng một lần trên hồ sơ. Hoàn thành có cá được 30 vàng, vào top 3 thêm 50, đứng đầu thêm 100. Có thể nhận cả ba cùng lúc. Chơi lại để cải thiện kỷ lục. Không cần lịch ngày hay máy chủ.

### Ví dụ đối chiếu bảng điểm

| Cần thủ | Lượt 1 | Lượt 2 | Lượt 3 | Lượt 4 | Lượt 5 | Tổng |
|---|---:|---:|---:|---:|---:|---:|
| Người chơi | 2.400 | 3.200 | 3.800 | 5.200 | 0 | 14.600 g |
| Một AI | 0 | 0 | 0 | 5.200 | 8.500 | 13.700 g |

Người chơi xếp trên AI này 900 g. Cách tính tổng cân giữ giá trị của cả bốn lượt trước khi gặp Epic. Mỗi mốc thưởng có cờ độc lập. Nếu đứng nhất ngay lần đầu có cá, nhận 180 vàng. Đã nhận cả ba mốc thì chơi lại không phát thêm vàng. Đồng hạng nhất được tính hoàn thành.

## 10. Cấu trúc mã và lưu game

Dùng React + TypeScript + Vite, R3F/Drei cho cảnh, Zustand cho trạng thái màn hình, IndexedDB cho dữ liệu bền vững. Mô phỏng bằng TypeScript thuần, đầu vào theo bước, tách bộ tạo số ngẫu nhiên gameplay khỏi hiệu ứng. Dùng đường cong cho dây, độ võng theo tải, cần cong theo góc và lực. Chưa cần Rapier hay mô phỏng từng đoạn dây. Có thể dùng hình khối tạm cho đến khi thử xong thao tác.

| Module | Trách nhiệm |
|---|---|
| content | Nạp JSON, kiểm tra ID, mốc cân, tỷ lệ, giá và liên kết mồi |
| fishing | Chuyển trạng thái, seed, cá, cần, tải, combo, điều kiện thắng thua |
| economy | Mua, sửa, tính giá, vé, thưởng lần đầu |
| pond | Tải dự trữ, thời gian trưởng thành, cám, bán |
| tournament | Vòng thi, AI, đồng hạng và mốc thưởng |
| save | Giao dịch IndexedDB, schemaVersion = 1, khôi phục |
| scene và ui | Chỉ đọc trạng thái và gửi lệnh. Không tự cộng vàng hay quyết định trúng cá |

**Lưu tối thiểu** — Phiên bản, vàng, trang bị sở hữu và đang lắp, độ bền từng cần, độ khó, bộ đếm vé từng vị trí, danh sách thành tích đã trả, sổ cá theo ID loài, ao và mốc thời gian, giải đang chơi, lượt đang câu và kết quả chờ xử lý. Mỗi cá có ID riêng. Cấu hình `version = 6.1` và dữ liệu lưu `schemaVersion = 1` độc lập. Khóa `fishing-beyond-v6` vẫn giữ nguyên. Đọc thử phiên bản trước khi ghi. Nếu thiếu schemaVersion hoặc chưa hỗ trợ bản lưu, giữ nguyên bản gốc và báo cần chuyển đổi. Chỉ tạo hồ sơ mới ở khóa trống. Bản phát triển chạy kịch bản thử trên hồ sơ tạm độc lập. Không chuyển tự động dữ liệu phiên bản cũ.

**Khôi phục** — Lưu ngay khi mua, tiếp cận, vợt, thất bại, chọn xử lý cá, thay đổi ao hoặc kết thúc vòng giải. Lưu thêm trạng thái trận mỗi giây và khi mất tiêu điểm. Sau tải lại, ưu tiên mở kết quả chưa xử lý, kế đến khôi phục lượt ở trạng thái tạm dừng với cùng seed, cá và thời gian. Không phát lại giao dịch trừ lượt. Tại LANDED của lượt câu ngoài giải, cập nhật sổ, thưởng mốc và tạo kết quả chờ cùng giao dịch. Bán, thả hoặc nuôi chỉ hợp lệ nếu ID còn chờ. Xóa kết quả chờ trong cùng giao dịch xử lý. Khóa nút khi đang ghi.

### Dữ liệu và công nghệ

React + TypeScript + Vite, Three.js qua React Three Fiber và Drei. Tailwind CSS cho giao diện, Motion cho chuyển cảnh, Blender và GLB cho cần và cá. Chỉ cần shader nước, vệt sóng, dây cong và chuyển động cần theo mô phỏng. Không phụ thuộc máy chủ hay mô phỏng vật lý toàn cảnh.

| Khối trong JSON | Quy ước đọc |
|---|---|
| fish, maps, bait | Dùng khóa ổn định. `white` là Chày, `minnow` là Mương, `minnowLure` là mồi Cá giả. `range` là chỉ số 0–2 trong rangeM |
| grades, tiers | Chỉ số hạng 0–4 dùng chung với giá, tăng trưởng và hành vi. Trọng số trong mỗi hàng tiers là phần trăm. Trong giải dùng gradesBeforeShuffle |
| progression, tutorial, badges | Khởi tạo, mở khóa, thưởng một lần, tên huy hiệu. Điều kiện tra mục 2 |
| cast, fight, fx | Đơn vị theo hậu tố Ticks, Ms, M. Biên cuối cửa sổ thao tác loại trừ, trừ các khoảng lấy mẫu và thời lượng giữ mồi cho phép đúng cận trên |
| pond, pondRules | Chỉ số cấp trong mảng bắt đầu từ 0. maxG của ao là sức chứa, maxG của cá là trần tăng trưởng riêng |
| tournament | Chỉ số đồ bắt đầu từ 0. Các xác suất AI tính theo điểm phần trăm, trừ mức phạt trước khi so với lượt rút ngẫu nhiên |
| devOnly | Chỉ biên dịch vào bản thử. Mặc định tắt, không có nút ép Legendary trong bản phát hành |

**Bản ghi tối thiểu cho mỗi lượt** — Lưu `castId`, chế độ, seed và trạng thái bộ sinh số, mã cá thể, loài, gram, hạng, bản đồ, vị trí vé, tầm, đồ, độ khó, phase, số bước, trạng thái tay/cần, tải, vận tốc, sức, độ bám, thời gian quá tải, phanh, hành vi, turnState, cửa sổ vợt, Perfect và combo. Bản ghi đang chờ phải giữ kỷ lục trước lượt, giá gốc và dữ liệu thẻ. Sau tải lại bỏ trạng thái giữ phím, chờ người chơi tiếp tục.

**Nhịp cập nhật** — Giữ vòng bước cố định riêng khỏi React. Chỉ phát sự kiện hình và tiếng khi trạng thái đổi. Tách nguồn ngẫu nhiên của cá, hiệu ứng và AI giải. Gắn mã thao tác duy nhất cho mua, dùng vé, giải quyết cá và nhận thưởng giải. Nếu ghi dữ liệu lỗi, giữ kết quả đang xử lý và cho thử ghi lại trước khi sang lượt mới.

## 11. Thứ tự thực hiện và tiêu chí bàn giao

| Mốc | Phạm vi phải chơi được | Điều kiện chuyển bước |
|---|---|---|
| 1 • Cảm giác câu | Một góc Ao làng, Rô phi 650 g, Giun, bộ cơ bản, ngọn cần, tiếng, nước, kết quả và ném lại | Thấy rỉa, cắn, mắc, lao, thu bù, mất cá và vợt. Không cần cửa hàng |
| 2 • Chiều sâu | Thêm Trê và Chày, ba cách câu, ba mức trợ giúp, tải, Perfect, combo, Rô phi Legendary, thẻ kết quả | Chạy kiểm thử lực ban đầu rồi sang 2.5. Thử riêng Mượn dòng bằng dải bọt thử trong môi trường phát triển |
| 2.5 • Đo cân bằng | Ba bot, 5 hạng × 3 tầm × 5 phanh, thêm thử Rô phi 650 g | Chạy trước khi chốt mốc 2, xuất thời gian, tải, hao mòn, lý do mất cá, rồi thử với người thật ở mục 12 |
| 3a • Nội dung và lưu | Đủ 15 loài, hai hồ tự nhiên, danh mục hồ vé, cửa hàng, IndexedDB, sổ | Mở suối bằng đồ miễn phí, mua và sửa, không mất cá hoặc cộng tiền hai lần khi tải lại |
| 3b • Ao và vé | Ao, thông báo, Bờ cỏ, Bè cho ăn, Hố sâu | Cập nhật offline nhất quán, giữ đúng chỗ và lượt, đo vàng ròng mỗi phút và tỷ lệ vợt theo hạng |
| 4 • Phát hành | Giải tổng cân, chín huy hiệu, xuất thẻ, cảnh ao, nhạc, hiệu ứng và cân bằng | Hoàn thành ba mục tiêu trên hồ sơ mới. Thử lại toàn bộ trên bản web phát hành |

Dừng mở rộng sau mốc 2.5 để quan sát người thật. Nếu khó nhận biết cá cắn, sửa tín hiệu trước khi thêm nội dung. Các mốc 3a, 3b và 4 vẫn thuộc phạm vi phát hành V6.1.

### Kiểm thử bắt buộc

- Vitest kiểm tra 15 loài duy nhất, mỗi hồ 10 loài khác nhau, đủ mồi, năm khoảng cân không chồng nhau, phân bố mỗi hàng bằng 100%. Thử ngay dưới và ngay tại mốc Legendary của từng loài.
- Chạy lại cùng seed và cùng thao tác ở 30, 60 và 120 FPS hiển thị. So sánh kết quả, đỉnh tải và số bước. Giữ lineLoad trên 100 trong 26 bước chưa đứt, đủ 27 bước thì đứt. Giữ rodLoad từ 140 trong 30 bước thì gãy nếu chưa có điều kiện thua khác.
- Playwright kiểm tra mua vé bằng số vàng vừa đủ, trừ lần đầu, giật hụt, tải lại ở lượt cuối và nhấp đúp Bán. Thử hết vàng, gãy cần M, đổi về L và tiếp tục câu miễn phí.
- Kiểm tra bán khi ao đầy, đồng hồ lùi, tải lại sau khi cám hết hạn, hai cá cùng loài khác ID, đóng tab ở bảng thưởng và vào lại giải.
- Trước khi mở rộng nội dung, cho người mới chơi thử một phiên. Ghi thời gian bắt con đầu, nguyên nhân mất cá, tỷ lệ vợt và lãi ròng theo vị trí. Nếu C luôn lời hơn cả với cần L hoặc A hầu như luôn lỗ với người mới, chỉnh giá vé trước khi thay độ khó vật lý.

- Kiểm tra Rô phi 2.999 g và 3.000 g, Chép 11.999 g và 12.000 g. Hình báo hiệu Epic hoặc Legendary không làm lộ bóng dưới nước ở Khó. Vợt sớm hợp lệ kết thúc ngay. Không kích hoạt quay về đặc biệt hai lần khi sức hồi hoặc tải lại.
- Kiểm tra tải PNG khi đang chờ xử lý cá, bán xong vẫn xuất lại ảnh của kỷ lục. Thử cá trùng tên, khóa bán và thông báo trưởng thành chỉ hiện một lần. Thử mở ba kỹ thuật ở ba hồ khác nhau chưa nhận thưởng, đủ ba trong cùng một hồ mới nhận.
- Giải thử tổng 14.600 g thắng 13.700 g, hòa tổng xét con lớn nhất, hòa tiếp xét số cá. Kiểm tra không cá, đồng hạng, bỏ dở, chơi lại và nhấp đúp nhận thưởng. Hồ sơ thử không cấp vàng hoặc mở khóa chính.

**Điểm dừng** — Khi có thể tự đi từ hồ miễn phí tới mua vé, bán hoặc nuôi cá, lập kỷ lục và chơi trọn giải mà không kẹt tiến trình, hãy đóng phạm vi tính năng. Các lần chỉnh tiếp theo ưu tiên cảm giác điều khiển, tín hiệu dễ đọc và cân bằng giá.

## 12. Buổi thử cảm giác câu với 5–8 người

Mục tiêu là xem người chơi có đọc được hành vi của cá, biết sửa sai và muốn ném thêm một lần hay không. Dùng một góc nhìn tại Ao làng, đồ cơ bản và ba mồi miễn phí. Có thể chọn sẵn tầm trong bản thử. Vẫn cho người chơi tự giật, dìu và vợt. Ở mốc 2 chỉ cần màn kết quả và nút ném lại sau mỗi trận. Các lượt kiểm thử cố định dùng hồ sơ tạm, không ghi vàng, vé, sổ cá hoặc thành tích vào hồ sơ chính.

| Lượt | Kịch bản cố định cho người làm game | Điều cần quan sát |
|---|---|---|
| 1 | Rô phi 650 g, Giun, gần, Dễ. Cá nhấp hai lần rồi kéo chìm | Người chơi giật theo nhịp rỉa hay chờ phao chìm? Có hiểu khi nào thu bù? |
| 2 | Trê, Trùn, trung. Chì chạm đáy rồi mới có cú ghì kéo dài | Có tự thả nút thu khi ngọn cong? Khi cá bám đá, có đổi hướng thay vì cứ quay máy? |
| 3 | Chày, Thìa, xa. Thu đều rồi dừng. Cá lao xa rồi quay về | Có nhận ra cùng một nút thu có thể cứu hoặc làm mất cá tùy thời điểm? |
| 4 | Thử lại Chày ở Tiêu chuẩn với âm thanh tắt. Đổi thời điểm rỉa và thứ tự hai pha trong kịch bản thử | Có đọc được cả hai hướng bằng mắt? Nếu hụt, hỏi người chơi đã thấy gì |
| 5 | Trở lại Giun gần. Cùng loài Rô phi, lần này chọn đúng mốc Legendary từ cấu hình của loài | Người chơi nhận ra dấu hiệu khác thường lúc nào? Có thay đổi thao tác? Có nhớ pha đổi hướng cuối trận? |

Không giới thiệu trước lượt 5 là cá hiếm. Cho thử lại sau khi hụt. Ghi riêng lần đầu và lần có hướng dẫn. Chế độ chọn kịch bản chỉ tồn tại trong bản phát triển. Để kiểm tra kỹ thuật, phát lại riêng cùng seed và cùng đầu vào ở cả ba mức trợ giúp, so sánh thời điểm cắn, tải đỉnh và kết quả. Lượt 4 thay cả âm thanh lẫn kịch bản nên chỉ đánh giá khả năng đọc tín hiệu, không dùng để kết luận nguyên nhân khác biệt giữa hai mức.

### Nhật ký thử cục bộ

Đo từ khi vào hướng dẫn hoặc bắt đầu chơi tự do đến LANDED đầu tiên, gồm hướng dẫn, trừ tạm dừng. Mục tiêu ≤90 giây (`playtest.firstCatchSecondsMax`). Nếu chưa bắt được, ghi rõ. Báo cáo tỷ lệ đạt riêng và giữ cổng 4/4/3 cho nhóm năm người.

Lưu theo lượt trong hồ sơ thử, không ghi văn bản nhập tên. Ghi mã lượt, seed, loài, hạng, nơi, tầm, phanh, đồ, mốc bắt đầu sự kiện, bước có lệnh đầu tiên và bước đủ điều kiện. Với nút đã giữ, ghi thời điểm bắt đầu giữ và thời điểm thu thực. Lưu cửa sổ, đạt hoặc hụt, kể cả không phản ứng. Với cú giật lấy gốc BITE, Đỡ sốc lấy gốc dash (39), Thu bù lấy gốc in (42), Hạ cần lấy gốc jump (42). Tính tỷ lệ trên cơ hội hợp lệ. Ghi lý do thua và thời gian cảnh báo.

Mốc 3b bổ sung số lần tiếp cận, vợt, doanh thu, tiền vé, hao mòn và thời gian theo từng hạng, mồi, vị trí và trang bị. So vàng ròng mỗi phút, tách giá trị cá chưa bán. Theo dõi nấc phanh 4 có lấn át các nấc khác không. Hỏi thời điểm người chơi cảm thấy kết quả giải đã ngã ngũ.

### Phiếu quan sát

Mỗi người chơi riêng. Giới thiệu mục tiêu “Hãy thử đưa cá lên bờ”. Chỉ hỗ trợ nếu họ yêu cầu hoặc mắc kẹt. Ghi loại hỗ trợ. Không yêu cầu người chơi diễn cảm xúc. Sau lượt cuối, đưa lựa chọn ngang nhau “Ném tiếp” và “Dừng ở đây”, không thưởng cho việc ném tiếp.

| Mã | Giây tới cá đầu (≤90) | Tự vợt trong 3 lần đầu | Phím quên | Đọc đúng lao / về khi tắt tiếng | Điều họ nhớ, ghi nguyên lời | Tự ném tiếp |
|---|---:|---|---|---|---|---|
| 01 | | | | | | |
| 02 | | | | | | |
| 03 | | | | | | |
| 04 | | | | | | |
| 05 | | | | | | |
| 06 | | | | | | |
| 07 | | | | | | |
| 08 | | | | | | |

Sau một lần hụt, hỏi “Bạn nghĩ chuyện gì vừa xảy ra?” và “Lần sau bạn sẽ làm gì khác?”. Cuối phiên hỏi “Bạn nhớ nhất đoạn nào?”. Tránh gợi sẵn từ Legendary hoặc Perfect.

**Ngưỡng nội bộ để quyết định vòng tiếp theo** — Ít nhất 70% tự vợt được trong ba lần thử đầu, ít nhất 70% phân biệt đúng cả lao và quay về khi tắt tiếng, hơn một nửa tự chọn ném tiếp. Với năm người, các mốc lần lượt là 4, 4 và 3. Người không đến được bài thử ghi rõ lý do, không tính là đạt. Đây là ngưỡng thực dụng cho nhóm nhỏ, không dự báo tỷ lệ giữ chân.

- Nếu nhầm rỉa với ngậm, sửa độ dài và hướng giữ lực trước khi nới cửa sổ giật.
- Nếu phản ứng đúng nhưng vẫn thua, xem lại tải theo từng bước và thời điểm người chơi bắt đầu thao tác.
- Nếu vợt thành công nhưng không muốn ném tiếp, thử rút ngắn thời gian chờ và chuyển màn trước khi thêm phần thưởng.
- Nếu chỉ nhớ màu huy hiệu, không nhớ tình huống, xem lại tín hiệu đổi hướng. Không ép người chơi phải nhắc tới cá hiếm mới tính là thành công.


## 13. Tra cứu cấu hình

| Luật | Trường dữ liệu |
|---|---|
| Đóng lưỡi | cast.nibbles, fish[id].nibbles, cast.biteTicks, perfectHookTicks, slackReelTicks, gripGood, gripLate |
| Lịch hành vi | fight.firstRestTicks, restTicks, warnTicks, moveTicks, extraDashMinGrade, legendaryTurnBelow |
| Tải và hỏng | fight.brakeThresholds, controlBand, slackBelow, wearStart, breakLineLoad, breakLineTicks, breakRodLoad, breakRodTicks, lineLengthM |
| Kỹ năng | fight.giveTicks, giveCooldownTicks, dashPerfectTicks, inPerfectTicks, jumpPerfectTicks, rockHoldTicks, rockPerfectTicks, pumpTicks |
| Vợt | fight.passWindowTicks, passTicks, earlyHpMax, earlyDistMaxM, safeHpMax, safeDistMaxM, missM, missHeal |
| Tiền | rodGold, reelGold, lineGold, bait[id].gold, fish[id].baseGold, priceFactors, progression, ticketUses, tiers, repairPointsPerGold |
| Ao và sổ cá | pond, pondRules, growthHours, growthGain, badgeRules, badges |
| Giải | tournament.name, gradesBeforeShuffle, aiBasePct, aiPenaltyPct, rankDesc, rewardsOnceGold |

Trong cùng một hàng, các tên ngắn dùng chung tiền tố nhóm gần nhất. Công thức lực và thứ tự xử lý vẫn nằm ở mục 5. JSON phân biệt giá trị cấu hình và trường tính lúc chạy.
