# 03 • Kiến trúc và dữ liệu

## Khung đã có trong repo

Chạy bun install --frozen-lockfile tại gốc. Các phiên bản nằm trong package.json và bun.lock. Không chạy create-vite thêm. Xem docs/07-Technology.md. A sở hữu src/core gồm content, mô phỏng và về sau lớp giao dịch riêng. B sở hữu src/client gồm input, runtime, scene, ui, audio. Mục bên dưới ghi tên nhóm logic, không tạo thêm src thứ hai.

## Ranh giới giữa các phần

| Nhóm logic | Sở hữu | Không được làm |
|---|---|---|
| content | Kiểm tra JSON, tra cứu theo ID, đổi chỉ số tầm sang mét | Đổi id cá theo tên hiển thị |
| core | State machine, seed, lực, lịch cá, kết quả, luật vợt | Đọc DOM, Date.now, React hoặc dùng Math.random cho AI |
| input | Chuột, bàn phím, vùng chết, thứ tự nhấn/thả | Tự thay đổi sức cá |
| runtime | Bộ tích lũy thời gian, phát sự kiện, tạm dừng | Tính phần thưởng từ số khung hình |
| scene | Camera, R3F, nước, cần, phao, cá | Viết ngược biến vật lý khi nội suy |
| ui và audio | HUD, tiếng phanh, nhạc, bảng kết quả | Tự rút cá, sửa tải, nhân tiền |
| profile | Tiền, ao, mở khóa, giao dịch IndexedDB | Ghi vàng sau từng lần React render |
| tournament | Seed giải, bảng điểm và giải thưởng | Mượn lượt vé hoặc độ bền cá nhân |

M1 chỉ cần content, core, input, runtime, scene, ui và audio. Khi chơi thử, profile ở RAM. Giữ các đối tượng Three.js trong scene. Dùng Zustand cho lựa chọn và dữ liệu màn hình, không yêu cầu React render lại toàn cây ở mỗi bước 60 Hz.

## Hợp đồng giữa mã game và bot

Xem src/common/contracts.ts và docs/06-Protocol.md. Cùng chuỗi input tiêu thụ qua createGame(start).step(input). Lớp bên ngoài có state riêng nhưng chỉ giao Snapshot ra client.

Một lệnh nhấn là cạnh xuống, tiêu thụ một lần. `held.lift` thuộc [0,1], `held.side` thuộc [−1,1]. Chỉ chặn phím khi đang điều khiển. Tách pause, blur và lệnh menu khỏi đồng hồ mô phỏng để tiếp tục được khi đồng hồ dừng. Nếu có nhiều bước trong một lần vẽ, không phát lại các cạnh xuống. Lưu thứ tự khi có nhiều sự kiện cùng bước.

1. Từ đồng hồ đơn điệu, tích lũy thời gian hiển thị, chạy mỗi lần đủ 1/60 giây. Mất tiêu điểm hoặc gián đoạn dài thì dừng và yêu cầu tiếp tục, xóa thời gian dư. Không chạy bù khoảng ẩn tab.
2. Đọc lệnh theo bước. Chốt trạng thái trước khi phát sự kiện. Cập nhật lực theo mục 5 của đặc tả. Xét mất cá, vợt an toàn, pha đang diễn ra, cú quay đầu cuối trận, vợt sớm rồi pha thường.
3. Nội suy vị trí và góc giữa hai ảnh trạng thái. Âm thanh lặp nhận tham số tải, âm thanh một lần gắn khóa castId/tick/seq. Không đợi Web Audio mở mới cho chơi.
4. Bot và game sau M2 dùng chung step. Đối chiếu theo seed, trạng thái ban đầu, dãy input, cùng trang bị và chính sách vợt. Mã trong reference là bằng chứng so sánh, không có đủ logic trước khi giật.

## Sơ đồ lưu từ M3a

Dùng một hồ sơ cục bộ, khóa fishing-beyond-v6, schemaVersion 1. Các trường sau là hợp đồng gợi ý cho code. Không cần dựng trước M1.

| Nhóm | Trường cần lưu |
|---|---|
| Hồ sơ | schemaVersion, contentVersion, revision, gold, tutorialDone, settings, unlocked, rewardFlags, badges |
| Túi đồ | Sở hữu cần/máy/dây/mồi, bộ đang lắp, bền theo từng cần |
| Sổ cá | Theo speciesId có count, bestCaughtG, bestCatchSnapshot, pondRecordG, releasedCount. Ghi tập kỹ thuật theo hồ |
| Lượt | castId, phase, phaseTick, mode, seed, RNG state, individualId, fishId, caughtG, grade, swim, rangeIndex, gear, fight snapshot, đã trừ vé |
| Chờ quyết định | pendingCatch gồm ID, ảnh chụp số liệu lúc vợt, giá, kỷ lục trước đó, danh sách thưởng đã ghi |
| Dịch vụ | ticketsBySwim, nhật ký phí vé và số lượt. Số dư tại vị trí A, B, C độc lập |
| Ao | level, lastUpdateMs, feedStartMs, feedEndMs, notice, từng cá có individualId, caughtG, currentG, maxG, grownMs, basePrice, nickname, favorite |
| Giải | tournamentId, danh sách 5 cá, roundIndex, kết quả từng vòng, seed AI, mốc thưởng, bộ đồ cá nhân cần khôi phục |

**Quy tắc ghi** — Dùng giao dịch readwrite, đọc lại revision trước khi ghi. Nếu hồ sơ đã đổi ở tab khác, tạm dừng và nạp lại. Không tự ghi trắng khi dữ liệu lỗi. Hệ số hiển thị làm tròn không được dùng lại cho logic.

| Sự kiện | Những thay đổi phải cùng thành công |
|---|---|
| Mua vé | Kiểm tra đủ tiền và chưa còn vé vị trí đó, trừ đúng một phí và cấp 5 lượt |
| INSPECT | Chốt cá + seed + castId + trừ vé nếu cần. Phát tín hiệu cá sau khi ghi xong |
| LANDED cá nhân | Ghi sổ, mở khóa, cờ thưởng và tiền thưởng, tạo pendingCatch. Chưa cộng giá bán |
| SELL / RELEASE / KEEP | Kiểm tra id chờ, thực hiện một hành động hợp lệ và xóa chờ. Ao quá tải giữ nguyên cá chờ |
| Bán cá ao | Tính tăng trưởng, kiểm tra khóa, cập nhật kỷ lục nuôi, xóa cá, cộng vàng đúng một lần |
| Hết vòng giải | Ghi điểm từng người một lần theo tournamentId và roundIndex. Kết thúc giải mới chốt thưởng theo cờ |

Ghi thêm ảnh chụp mỗi giây và lúc trang mất tiêu điểm. Phục hồi pendingCatch trước, rồi trận dở đang tạm dừng, rồi trang chủ. Thời gian thực chỉ phục vụ ao. Không lấy thời gian đóng tab để tính quá tải hay cửa sổ giật.
