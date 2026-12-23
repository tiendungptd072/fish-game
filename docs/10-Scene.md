# 10 · Cảnh, camera và phản hồi

**M1 · fb.m1.2 — Giật cần và nhấc cá.** [Luật và nghiệm thu hiện hành](02-M1.md) thay phần dìu, thu và vợt của fb.m1.1 bên dưới. Các mô tả FIGHT và NET_READY chỉ dùng cho mô phỏng cũ và preview. Các quy ước khác giữ nguyên.

## Hệ tọa độ dùng chung cho B

Quyết định thực thi đề xuất cho M1. Không đưa các tọa độ này ngược về core. Trong cảnh 1 đơn vị bằng 1 m, +Y hướng lên, +X sang phải, camera nhìn về −Z. Tâm ao tại gốc tọa độ, mặt hồ y=0. Camera bắt đầu tại (0,2.1,28.8), FOV dọc ban đầu 48°, nghiêng xuống nhẹ. Giữ phao ban đầu gần giữa. Nếu 15 m làm phao quá nhỏ, tăng kích thước hiển thị tối thiểu theo pixel từ camera. Không rút cự ly vật lý.

- Trong hệ trục hướng ném, điểm chạm nước có z = −distanceM. Đặt điểm giữa tại (0,0,z), project ra NDC lấy y và depth, thay x bằng 2 × x01 − 1, unproject rồi hiệu chỉnh theo mặt nước khi cần. Dùng A/D đi dọc cầu, W/S tiến lùi trong bán kính 27–30 m. Mặc định hướng nhìn về tâm ao. Phím ←/→ hoặc nút xoay đổi hướng ±55° so với hướng này. Xoay vectơ điểm rơi cùng góc rồi cộng vị trí ngang của camera. Khóa chỗ đứng khi lấy lực, khóa hướng khi nhả và giữ vị trí qua Ném lại. Chỉ Client quản lý vị trí, Core nhận cự ly theo lực. Khi cá sát bờ dùng giới hạn hiển thị an toàn và đưa vợt vào tiền cảnh. Gauge vẫn theo số gốc.
- Cần có gripSocket ở tay, tipSocket ở ngọn, miệng cá có mouthSocket. Dây lấy world position của tipSocket sau cập nhật xương, nối phao trước HOOK_SET rồi nối miệng cá. Khi thay rig phải bảo toàn ba điểm này. Không dùng vị trí con trỏ làm vị trí đầu dây.
- Model cá gốc hướng +Z, pivot gần trọng tâm, vây khoảng trung tính. Dùng nhóm transform cha cho hướng bơi, animation cục bộ cho thân, xương đuôi. Xuất GLB đã áp scale và rotation, kiểm normals, UV, chất liệu, clipping khi nhìn gần. Texture màu trong sRGB. Đặt tên file ascii có phiên bản, không tham chiếu đường dẫn máy cá nhân.

## Dựng theo thứ tự rủi ro

| Bước | Đầu ra | Cách kiểm |
|---|---|---|
| 1 | Camera, mặt phẳng nước, phao đỏ kem, thanh cần | Phao luôn nhìn thấy ở ba độ phân giải và nền sáng |
| 2 | Cung ném, chạm nước, phao rỉa và ngậm | Cung kết thúc khi vào PRESENT. Không delay tín hiệu để đủ animation |
| 3 | Cần uốn, dây căng/chùng, ngọn giật | Nối đúng socket khi hạ tay và ép ngang hết biên |
| 4 | Bóng cá, vòng nước, hướng quay, sóng lao | Che HUD và tắt âm vẫn phân biệt hai hướng |
| 5 | Tay, máy, cầu tre, sen, bờ xa, shader | Cụm trang trí không cắt dây hoặc đi qua vùng nhìn |
| 6 | Vợt, kết quả, âm thanh, reset | LANDED xuất hiện một lần, kết quả nhận input ngay, retry không còn vệt cũ |

## Chuyển động tham khảo

Pha ném lấy t = phaseTick/39 khi CAST, uốn quỹ đạo bằng 4h × t × (1−t) theo trục y, đến PRESENT thì đặt chính xác điểm tiếp nước. Từ INSPECT, tạo gợn tại NIBBLE, nhún ngắn rồi nổi lại. BITE chìm giữ chóp và kéo dây ngang, kết thúc ngay khi HOOK_SET hoặc LOST. Vị trí nhập dựa trên tick, không dùng setTimeout cho logic. Khi khung vẽ trễ, ưu tiên đúng pha hiện tại.

Cần dùng đường cong qua tay, thân và ngọn hoặc chuỗi xương. Hướng theo lift và side thực, độ cong tăng theo rodLoad có kẹp hình học. Dây là quadratic Bézier giữa hai socket, điểm giữa hạ khi lineLoad thấp. Không mô phỏng lực lần hai. Khi in vẫn có vệt nước hướng về bờ kể cả người chơi đã thu kịp. Khi dash, ngọn chúi và mặt nước rẽ ra. Âm máy dựa vào tín hiệu trượt khi có. Ở protocol M1 chưa có biến trượt chính xác, dùng mức tải cùng trạng thái lao cho âm minh họa, tuyệt đối không suy ra mức phanh gameplay. Nếu cần khớp trượt chính xác, đề nghị PR chung bổ sung slip vào Snapshot cùng ca test.

Vùng giữa trên canvas dành cho tương tác. Chữ gợi ý ở mép dưới cách vùng tải. Ở 1280 × 720, bỏ nhãn phụ trước khi giảm kích cỡ chữ. Nếu người chơi bật giảm chuyển động, giữ nguyên sóng chỉ hướng và độ cong, bỏ rung, flash và zoom. Với màn quá hẹp có thể hướng dẫn dùng máy tính, không thêm điều khiển cảm ứng.

## Âm thanh và tài nguyên

Tách master, ambience, signal, reel. AudioContext chỉ khởi động sau input thật, lỗi tự phát không chặn game. Tắt âm dừng loop. Dùng event ID cho tín hiệu một lần, không replay lúc tab hiện lại. Hạ ambience trong BITE, tách âm rỉa ngắn khỏi âm giữ và cú đóng lưỡi. Không dùng nhạc căng thẳng lặp lại cho mọi con. M2 có Legendary mới thêm khoảng lặng, cảnh báo dị thường, vảy và nhấn nhạc lúc vợt. Che hạng trước khi LANDED.

Cấu trúc gợi ý dưới public/assets là models, textures, audio, fonts. Mỗi asset ghi ID, tác giả, URL hoặc tệp nguồn, quyền, thay đổi, tối ưu hóa, fallback trong handoff/b/assets.csv theo mẫu qa/assets.csv. Đưa nguồn Blender dung lượng lớn ra khỏi bundle. Kiểm kích thước sau gzip, thời gian tải lại và đường rò GPU khi retry. Không tải asset lạ trong lúc người chơi canh giật.
