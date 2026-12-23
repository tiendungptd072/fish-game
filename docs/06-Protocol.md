# 06 · Hợp đồng giữa hai nhánh M1

**M1 · fb.m1.2 — Giật cần và nhấc cá.** [Luật và nghiệm thu hiện hành](02-M1.md) thay phần dìu, thu và vợt của fb.m1.1 bên dưới. Các mô tả FIGHT và NET_READY chỉ dùng cho mô phỏng cũ và preview. Các quy ước khác giữ nguyên.

Ví dụ seed 99991, ném bước 0 và giật bước 243. Trước đây HOOK_SET chuyển sang FIGHT. Nay Core phát BITE_STARTED, HOOK_SET, LANDED theo thứ tự 0, 1, 2 trong cùng bước. Ở bước 244–341 chỉ có HOOK_SET và LANDED. Snapshot khóa tại LANDED, stage null, catch lấy cân nặng từ tutorial. Các bước tiếp theo không phát event. Client đếm riêng 90 bước hiển thị trên cùng đồng hồ 60 Hz, dừng khi pause. Replay fb.m1.1 sau cú giật không tương thích với kết quả mới.

**Tên giao thức fb.m1.1**. Bản dùng để biên dịch ở `src/common/contracts.ts`. Cấu hình số lấy từ JSON gốc, ca Rô phi lấy thông số thử từ `qa/m1-cases.json`. GDD mục 3 và 5 quy định luật. Những lựa chọn kỹ thuật bổ sung dưới đây khóa cho M1 để cả hai viết test giống nhau. Đổi phải có một PR chung kèm ví dụ trước và sau.

## Điểm nối duy nhất

`src/main.tsx` tạo React root và truyền hàm khởi tạo vào `Client`. A export hàm `createGame: CreateGame` ở `src/core/index.ts`. B export component `Client` nhận `ClientProps` ở `src/client/index.tsx`. B không import trực tiếp core. Core không import client. Kiểu dùng chung không tham chiếu React hay Three.

~~~ts
const game = createGame({ castId: 'tutorial-1', seed: 99991 })
const before = game.read()         // READY, tick = -1
const input = neutral()
const first = game.step({ ...input, pressed: {...input.pressed, cast:true} })
// Khi A1 hoàn thành, first.view.tick === 0 và có CAST_STARTED
~~~

read chỉ xem snapshot mới nhất, không lấy mất event. Mỗi lần step tiêu thụ đúng một TickInput và trả Frame chứa trạng thái sau xử lý và dãy event vừa phát. Không phát qua một event bus thứ hai. A có thể giữ dữ liệu vật lý riêng nhưng không sửa lại object snapshot đã giao. B không ghi vào snapshot. Frame không phải save game, còn thiếu RNG, vận tốc và bộ đếm ẩn.

## Đời một lượt

- B cấp ID mới trong phiên, ví dụ tutorial-1, tutorial-2. Seed bài chuẩn luôn là 99991. Tạo object một lần khi vào lượt, giữ qua render. Khi thua hoặc thắng, bấm Ném lại tạo instance mới ở READY. Cần một lần nhấn mới để CAST. Một phím không làm hai việc.
- Khi READY không có cạnh cast, hoặc đang ở LANDED/LOST, read và step trả nguyên view, không tăng tick, event rỗng. READY bỏ các cạnh khác. Mọi tick sau khi đã ném tăng 1 kể cả lúc đợi F. B ngừng gọi step trong pause. Không gửi lệnh pause vào core. Bỏ lượt trong M1 sau xác nhận hủy instance và trở về READY sạch, không ghi thua vật lý.
- Tick là số bước toàn cục đã xử lý gần nhất. phaseTick bắt đầu 0 khi đổi phase. Trong FIGHT, stageTick bắt đầu 0 khi vào mỗi stage. Ngay tick giật đúng khởi tạo nghỉ, fightTicks=0, phaseTick=0, REST_STARTED đầu trận được biểu thị bằng HOOK_SET duy nhất. Bước kế tiếp chạy vật lý nghỉ thứ nhất. fightTicks đếm số lần tính vật lý, kể cả bước làm mất cá hoặc đủ vợt. Đóng băng chỉ số này trong NET_READY và kết quả. M1 hiện thời gian dìu bằng fightTicks/60, tách thời gian người chơi chờ bấm F.
- Từ đầu bước t, xác định pha theo t trước khi xét input. Ví dụ tại t=243, view trước là INSPECT nhưng hook của t=243 hợp lệ. Ghi mọi cạnh ở tick sẽ tiêu thụ, không gắn lệnh vào tick đã vẽ.

| Tick M1 | Pha khi xét input | Tín hiệu | Xử lý |
|---|---|---|---|
| 0–38 | CAST | CAST_STARTED tại 0 | Bỏ hook |
| 39–134 | PRESENT | BAIT_LANDED tại 39 | Khóa bổ sung M1, bỏ hook trước INSPECT |
| 135–242 | INSPECT | INSPECT_STARTED tại 135, NIBBLE 1 tại 159, 2 tại 204 | hook gây LOST EARLY ở bất kỳ bước nào trong pha |
| 243–269 | BITE | BITE_STARTED tại 243 | hook có bám 100, PERFECT |
| 270–341 | BITE | Không lặp tín hiệu | hook có bám 74, NORMAL |
| 342 nếu còn chưa mắc | Quá hạn | LOST LATE | Dù có bấm cũng thua |
| H là tick giật đúng | FIGHT | HOOK_SET | Hạ về neutral, bỏ reel, give, net, brakeDelta cùng tick |
| H+1 đến H+180 | REST | Đã vào nghỉ từ H | 180 bước vật lý nếu chưa kết thúc |
| H+181 đến H+245 | WARN in | WARN_STARTED | 65 bước, từ 0 đến 64 |
| H+246 đến H+338 | MOVE in | MOVE_STARTED | 93 bước, từ 0 đến 92 |
| Kế tiếp | REST, WARN dash, MOVE dash | REST_STARTED rồi sự kiện vào từng pha | Rút nghỉ 174–276, báo 65, lao 95. Lặp in, dash |

Quy ước stageTick cho nghỉ đầu tiên là 0 ở H, 1–180 ở các bước tính lực tiếp theo. Các REST về sau bắt đầu ở bước tính lực đầu tiên (0 đến độ dài trừ 1). Đừng dùng stageTick làm đồng hồ bộ đếm của mọi trường hợp. Preview là ảnh dàn dựng, không khẳng định tính đạt được tại một seed.

## Input từ B sang A

| Khóa | Giá trị và cách lấy |
|---|---|
| held.reel | Giữ W hoặc trái. Nút đã dùng để ném không thu đến khi thả và nhấn lại. Lấy mẫu trạng thái cuối trước bước |
| held.side | Chuột tính theo canvas CSS, u từ 0 trái đến 1 phải. Trong vùng 0,45–0,55 dùng 0. Ngoài dùng sign(u−0,5) × (abs(u−0,5)−0,05)/0,45, kẹp ±1. Q/E là −1/+1 |
| held.lift | 1 trừ vị trí y tương đối trong canvas, kẹp 0–1. R/S là 1/0. Trung tính 0,5. Khi HOOK_SET xóa mốc chuột cũ đến lần di chuyển tiếp theo |
| castRange | Tùy chọn 0, 1 hoặc 2. Core chỉ đọc ở cạnh cast tại READY, tra rangeM trong JSON. Thiếu trường này dùng tutorial.range như replay cũ. Góc nhìn chỉ thuộc Client |
| pressed | cast = nhả Space hoặc chuột trái sau khi bắt đầu giữ tại READY. hook = J/phải, give = Space, net = F khi nhấn. true đúng một bước. Không nhận key repeat. Hai cạnh cùng loại dồn một bước thành một |
| brakeDelta | Số nấc có dấu, chỉ FIGHT chủ động. + hoặc cuộn lên tăng, − hoặc cuộn xuống giảm. Tổng các nấc trước bước, chặn mức cuối 1–5. B gom wheel trackpad theo đơn vị CSS px, đề xuất 100 px/nấc, đổi deltaMode dòng ×16, trang × chiều cao canvas. Xóa dư khi pause |

Hai phím đối nhau trả trung tính, phím đang giữ ưu tiên chuột theo từng trục. Nếu render trễ có nhiều bước, mỗi cạnh chỉ đặt ở bước đầu còn mở, các bước sau chỉ lấy held. Quick tap giữa hai bước vẫn ghi cạnh với phím dạng pressed. Bỏ repeat khi blur, xóa cả pointer capture, hướng tay, tích lũy wheel và hàng đợi. Cho phép giữ W và trái đồng thời, thả một cái vẫn còn thu nếu cái kia đang giữ. Gõ vào ô văn bản hoặc menu không tạo TickInput.

## Snapshot từ A sang B

| Trường | Miền | B sử dụng |
|---|---|---|
| castId / tick / phaseTick | ID, số nguyên | Ghép event, trace, không nội suy qua hai ID |
| phase / stage | stage chỉ tồn tại khi FIGHT | stage.kind là REST, WARN, MOVE, NET_READY. Chỉ WARN và MOVE có move in hoặc dash |
| stageTick / fightTicks | số bước | stageTick ngoài FIGHT bằng 0, thời gian dìu giữ ở kết quả |
| distanceM / x01 | mét ≥0, tọa độ ngang 0,15–0,85 | READY mặc định 15 m. Khi giữ nút, HUD và vòng ngắm xem trước 15, 19 hoặc 24 m tại ngưỡng 0%, 35%, 70%. Core chốt distanceM ở tick 0. Khi ném vẽ cung đến mục tiêu. x01 là tỷ lệ màn hình, không phải mét |
| lift / side | góc thực đã tính, 0–1 và −1 đến 1 | B vẽ tư thế, không tự tính tải. handLift là đầu vào khác lift |
| reeling | boolean | Máy quay thực sau khi áp dụng nhả, false ngoài đấu chủ động |
| lineLoad / rodLoad / peakLineLoad | % ≥0, không chặn ở 100 | Dây và Cần có mốc riêng. 75 nghĩa là 75%. peak tính cả lúc mắc và bước thua |
| brake / durability | 1–5 / 0–100 | Đầu lượt 3 và 100. M1 hao mòn chỉ trong lượt |
| fishHp / grip | 0–100 | Bám 0 trước khi mắc không làm thua. Sức CÁ khác độ bền CẦN |
| giveTicksLeft / cooldownTicksLeft | số bước còn lại | Sau bước nhả đầu còn 28 bước hiệu lực, 137 bước chặn tiếp. Tại t+138 có thể nhả lại. Giữ Space không lặp |
| hook | null, PERFECT hoặc NORMAL | Bảo toàn kết quả giật đến hết lượt |
| failure / catch | chỉ một có dữ liệu khi kết thúc | LOST có failure. LANDED mới có catch gồm tilapia và 650 g. Không suy đoán cân trước đó |

Các số thể hiện trên HUD được định dạng vi-VN. Dùng dữ liệu nguyên gốc cho điều kiện. 3,01 m không được vợt dù nhãn làm tròn trông như 3,0. Khi sát biên có thể tăng lên hai chữ số thập phân. Không hiện nhắc F chỉ do số hiển thị.

## Vật lý và thứ tự ưu tiên

1. Khi bước trước đã NET_READY, chỉ cạnh net mới gây LANDED. Hết sức hoặc gần bờ riêng lẻ chưa đủ. Nếu bước trước đang đấu, bỏ net của bước này kể cả vừa đạt ngưỡng cuối bước.
2. Xác định hành vi đến hạn, nấc phanh, nhả hợp lệ rồi tính thu thực. Space khi đang hồi là no-op. Nếu đã thả thu và nhấn nhả trong 39 bước đầu dash thì chỉ mất 0,35 m thay vì 1,1. Cộng cự ly một lần. Thời gian ngắn 29 bước và hồi 138 bước tính cả bước đầu.
3. Dùng công thức GDD mục 5, dt=1/60. Lượt đầu q=0. Góc sin dùng giây đã đấu trước bước hiện tại. Tải dây đúng 100 không tăng bộ đếm đứt, không làm cá mệt. Mòn khi rodLoad >75. Tính số thực đến khi xuất màn hình.
4. Chốt sau cập nhật theo thứ tự bổ sung nếu cùng bước có nhiều lý do: ROD_BREAK (hết bền hoặc ≥140 đủ 30 bước), LINE_BREAK (>100 đủ 27), SLIP (bám ≤0), SPOOL_EMPTY (≥65 m), sau đó mới xét NET_READY (hp ≤20 VÀ distanceM ≤3). Chỉ một kết quả. Rời từng ngưỡng đặt lại bộ đếm tương ứng.
5. Nếu NET_READY thì giữ tải cuối, giữ sức, dừng thu, không gây hao mòn hay đứt nữa. Stage tách khỏi phase, không thêm phase thứ chín. Kết quả chỉ phát một lần.

## Event và phát lại

| kind | Dữ liệu bổ sung | Chính sách |
|---|---|---|
| CAST_STARTED, BAIT_LANDED, INSPECT_STARTED, BITE_STARTED | Không | Phát khi vào pha, không phát lại khi resume |
| NIBBLE | index 1 hoặc 2 | Một tiếng khẽ cùng vòng sóng |
| HOOK_SET | quality | Sau giật trúng. Không phát REST_STARTED tại H |
| REST_STARTED | Không | Các lần vào nghỉ sau MOVE |
| WARN_STARTED, MOVE_STARTED | move | Tách rõ báo trước với lúc hành vi thật bắt đầu |
| GAVE_LINE | perfect boolean | Chỉ khi thực hiện thành công lần nhả |
| NET_READY | Không | Chỉ tại lần đầu đủ điều kiện |
| LANDED, LOST | fish + caughtG hoặc reason | Đồng nhất với snapshot cuối, terminal là event cuối |

Mỗi event có castId, tick, seq từ 0 tăng trong bước. Thứ tự trong bước là chuyển pha theo lịch, tín hiệu rỉa, phản ứng input, kết quả sau tính lực. Ví dụ tick 243 có thể gồm BITE_STARTED seq 0 rồi HOOK_SET seq 1. B ưu tiên âm cuối nếu chồng, không hiện nhắc giật sau khi đã mắc. Phát sự kiện từng bước kể cả khi chỉ vẽ snapshot cuối. Không coi số lần React render là số lần xảy ra sự kiện.

RNG trận M1 dùng đúng LCG của reference. Bắt đầu x = seed >>> 0. Mỗi lần lấy đặt x = (Math.imul(1664525,x)+1013904223) >>> 0, trả x/4294967296. Lấy đầu cho góc ×2π, mỗi lần vào nghỉ sau MOVE lấy một lần cho thời lượng nguyên đều cả hai đầu. Bài chuẩn không rút lại cá hoặc thời gian chờ. FX dùng nguồn khác. M2 tách stream chọn cá, giao tranh, giải khỏi FX, ghi rõ thứ tự nếu đổi.

Bản ghi test gồm protocol, configVersion, git SHA, castId, seed, kịch bản và ReplayFrame liên tục từ 0, không lưu bước pause. Khi phát lại tạo instance mới, cấp input từng bước, so event và trạng thái cuối. So chính xác trong cùng engine, khác máy so phần nguyên và event chính xác, số thực theo sai số 1e−6. Nếu lệch, báo tick đầu tiên cùng 3 frame trước/sau và phiên bản. Không tự sửa expected để qua test.
