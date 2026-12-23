# 07 · Lựa chọn công nghệ và cách triển khai

## Các quyết định kỹ thuật

Ứng dụng web tĩnh, TypeScript strict, một package ở gốc. Máy người chơi chạy mô phỏng. Không cần API hoặc đăng nhập. Build xuất dist, chỉ đưa dist lên máy chủ tĩnh. Kiểm thử ở đường dẫn thật nếu phát hành trong thư mục con. M1 chưa có lưu. Mục đích của khung M0 là xác nhận điểm nối giữa hai nhánh.

| Thành phần | Đã chọn | Trách nhiệm và lý do |
|---|---|---|
| Môi trường | Node 24, Bun, Git | Cùng bản chính để chạy scripts và bot TS tham chiếu. bun install --frozen-lockfile đọc lockfile đã phát hành |
| Build | Vite 7, TypeScript 5.9 | Nạp module nhanh khi làm cảnh. Chạy tsc riêng trước build để bắt sai protocol |
| Màn hình | React 19, Zustand 5 | React dựng HUD và menu. Zustand giữ trạng thái UI ít thay đổi. Chỉ subscribe phần cần, đừng đưa 60 snapshot/giây vào toàn bộ cây |
| 3D | Three 0.180, R3F 9, Drei 10 | Một renderer, một camera chơi chính, refs cho mesh và vật liệu. Chỉ import helper cần dùng |
| Styling | Tailwind 4 qua plugin Vite, CSS | `src/client/utilities.css` quét thư mục B. CSS cho token, custom properties, gauge. Không nối chuỗi class động khó quét |
| Animation UI | Motion 12 qua motion/react | Mở kết quả, chuyển panel, giảm chuyển động. Không dùng animation làm đồng hồ giật |
| Trận đấu | TypeScript thuần, FSM, 60 Hz | Test không phụ thuộc trình duyệt. A định nghĩa luật qua createGame. B đưa vào lệnh theo bước |
| Dây và cần | Đường cong + uốn cần procedural | Dây nối hai điểm, độ võng theo tải. Nếu cần Verlet để tăng vẻ mềm thì chỉ đổi hình sau khi đo. Không dùng Rapier ở M1 |
| Mặt nước | Shader đơn giản rồi custom shader | Vòng sóng do event, phản xạ và nhiễu không che mồi. Chuẩn bị material dự phòng khi shader lỗi |
| Hình và tiếng | Hình học tạm, Blender/GLB sau, Web Audio | Giữ tọa độ socket khi thay model. Có thể tổng hợp âm tạm để thử nhịp, tôn trọng trạng thái mute |
| Lưu | IndexedDB từ M3a | Giao dịch local theo revision, ghi nguyên tử, không có cloud save. Xóa dữ liệu trang có thể mất hồ sơ |
| Kiểm thử | Vitest 4, Playwright, Chromium | Luật, dữ liệu, replay dùng Vitest. Focus, chuột, HUD, chạy lại, tải trang dùng Playwright |
| Hỗ trợ thiết kế | Taste Skill, Impeccable | Công cụ lúc làm UI và review, không import vào bundle. Cùng brief và bản cài ở hai máy |

Phiên bản chính xác ghi trong package.json, phiên bản bắc cầu theo bun.lock. ESLint và kiểm ranh giới module chạy trong `bun run verify`. Prettier áp dụng theo file được sửa. Bật Git hooks theo hướng dẫn onboarding.

## Cấu trúc mục tiêu

| Đường dẫn | Chủ ghi | Phạm vi |
|---|---|---|
| src/common, src/main.tsx | Chung | Hợp đồng, snapshot ban đầu, preview chỉ ở dev, điểm ghép |
| src/core/index.ts | A | Export createGame. File nội bộ đề xuất simulation, fish, physics, rng, content |
| src/core/profile, economy, pond, tournament | A khi đến mốc | Domain và adapter lưu. Tách IndexedDB khỏi simulation, cho phép thay bộ nhớ khi test |
| src/client/index.tsx | B | Client props, vòng đời một instance và bộ điều khiển |
| src/client/input, runtime | B | DOM, các cạnh phím, đồng hồ, reset focus, phát event |
| src/client/scene, ui, audio | B | Cảnh 3D, shader, trang bị, HUD, màn hình, Web Audio |
| public/assets | B | Chỉ tài nguyên có nguồn rõ. Ghi nguồn và quyền trong handoff/b/assets.csv trong nhánh B |
| tests/core và tests/client | A và B theo tên | *.test.ts cho Vitest, *.spec.ts cho Playwright |
| tests/integration, tools, qa, reference, docs, prompts, .github, file gốc | Chung | Đổi trong PR shared hoặc ghép mốc. Không tự sửa để hợp thức hóa lỗi |
| handoff/a, handoff/b | Theo vai trò | Báo cáo từng task và đề nghị đổi interface. Không chứa secret hoặc file test khổng lồ |

Dependency hợp lệ là main → core và client, core → common, client → common. main truyền factory. A đọc cấu hình JSON, B nhận snapshot. Giữa các nhánh không import hàm riêng. Snapshot readonly ở TS cần được bảo toàn khi chạy. Đừng dùng Date.now hoặc truy vấn DOM trong simulation. Không đưa Three.Vector3, audio node, Promise hay React state vào dữ liệu save.

## Một khung hình ở B

1. Sau khi mount, tạo đúng một controller dùng createGame. Strict Mode, reset hoặc hot reload không được nhân handler. Hủy RAF, listeners, Web Audio loop, tài nguyên GPU thuộc instance khi unmount. Một chủ đồng hồ duy nhất. Có thể đặt trong useFrame hoặc requestAnimationFrame, không dùng cả hai để gọi step.
2. Dùng thời gian đơn điệu. Khi pause, blur hoặc document.hidden thì đặt accumulator về 0 và xóa lệnh. Đề xuất tạm dừng khi khoảng cách giữa hai lần vẽ vượt 250 ms để tránh nhảy qua pha. Đây là bảo vệ runtime, không phải thay dt. Gọi lại resume bằng thao tác người dùng, bỏ thời gian ẩn.
3. Tích lũy deltaMs × 60. Khi đủ 1000 thì trừ 1000, lấy TickInput, gọi step. Một frame 30 FPS thường tiêu thụ hai bước, 120 FPS có khung chưa đủ một. Lưu hai snapshot. Với bài replay dùng tick thực, không lấy Date.now để so.
4. Khi nhiều bước cùng frame, xả events một lần theo thứ tự, không mất NIBBLE hoặc âm hụt. UI nhận phase mới ngay. Nội suy x, góc và đồ họa liên tục bằng accumulator/1000. Không nội suy trạng thái, chỉ báo giật, cảnh báo tải hay lệnh vợt.
5. Đồng hồ, pause, các lớp overlay, cập nhật React chỉ do B. Nếu mode preview vẫn gọi read khi khởi tạo, có thể gọi step một lần để xem event mẫu. Fixture giữ nguyên khi bấm. Cần test input bằng factory giả cục bộ do B tạo trong tests/client, không dựa vào preview để xác nhận physics.

## Dữ liệu và build

- JSON gốc là nguồn số. M1 A nên parse phần dùng gồm tutorial, cast, fight, fish.tilapia, rodPower, reelSpeed, linePower, rangeM. Không ship toàn qa, fixture replay hoặc bộ ép cá. Khi tham chiếu dữ liệu mẫu cho tutorial, chỉ lấy giá trị cần và đối chiếu trong test. Cấu hình thiếu khóa báo lỗi có tên trường, không im lặng thay bằng 0.
- Bọc kiểm tra khởi tạo quanh màn chơi để báo lỗi dữ liệu/tải tài nguyên. Nếu WebGL không khả dụng hoặc mất context, dừng trận và cho thử lại. Khi âm thanh bị chặn, hiển thị trạng thái và cho chơi tiếp.
- Gate dev dùng import.meta.env.DEV trong main. Không import tĩnh preview từ client. Trước M4, shared PR tách devOnly khỏi dữ liệu phát hành và rà cả static assets. Nếu thêm GLB, kiểm tra đường dẫn có base và xử lý 404 bằng model tạm.
- Vite dev chỉ chạy loopback cho công việc thường. Không đặt token trong VITE_*, log, prompt, PR hoặc client. Mỗi dev cài tool bằng tài khoản riêng. CI chạy không cần hai công cụ thiết kế.

## Quy ước chung

Đặt tên API tiếng Anh, UI tiếng Việt, mã loài theo khóa JSON. ID dạng string, không dùng tên hiển thị làm khóa. Hậu tố G là gram, M là mét, Ms là mili giây, Ticks là bước. Tính theo số gốc, format vi-VN ở rìa. Giá nguyên theo GDD mục 6. Dùng union cho trạng thái và switch exhaustive. Cấm dùng any hoặc cast hai lần để né sai type. Logic dùng chung cần kèm ca kiểm tra cả hai phía biên. Đừng đổi API chỉ vì màn hình muốn đổi tên nhãn.

## Chỉ tiêu thử, chưa là cam kết

Máy mục tiêu ghi rõ CPU, GPU, độ phân giải, DPR và trình duyệt. Đo 30 giây có sóng và cá lao trên 1280×720, 1440×900, 1920×1080. Ghi p50/p95 frame time, số draw call, đỉnh texture, lỗi console và xu hướng bộ nhớ sau 20 lượt. Thử mục tiêu 60 FPS ở 1440×900 trên máy nhóm chọn, chế độ nhẹ duy trì đọc được ở 30 FPS. Hạ DPR, phản chiếu, bóng và số hạt theo thứ tự đo. Không bỏ tick hoặc giảm thời lượng báo trước.
