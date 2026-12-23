# 08 · Kế hoạch hai người làm đồng thời

**M1 · fb.m1.2 — Giật cần và nhấc cá.** [Luật và nghiệm thu hiện hành](02-M1.md) thay phần dìu, thu và vợt của fb.m1.1 bên dưới. Các mô tả FIGHT và NET_READY chỉ dùng cho mô phỏng cũ và preview. Các quy ước khác giữ nguyên.

Mỗi hàng là một đơn vị đủ nhỏ để review. Chạy các hàng cùng cột theo thứ tự, hai cột độc lập tới lúc ghép. Mỗi người có thể gom A1–A3 hoặc B1–B3 vào một nhánh M1 với các commit tách rời. Không chờ người kia qua từng hàng. Nếu cần chia PR nhỏ, tách tiếp từ main sau khi phần trước đã merge, giữ prefix a/m1- hoặc b/m1-.

## Mốc đầu

| Lượt làm | A · Luật và dữ liệu | B · Thao tác và hình ảnh | Bằng chứng |
|---|---|---|---|
| Khởi động | A0 kiểm JSON, đọc protocol, chạy test, tạo test đầu tiên | B0 chạy preview, kiểm phiên bản hai công cụ, đọc brief | Cùng SHA gốc, protocol, cài sạch |
| 1 | A1 READY → BITE → HOOK_SET hoặc LOST | B1 Client, input, pause, RAF và HUD tối thiểu | A chạy 7 strike thật, B hiển thị 15 trạng thái, có spy input |
| 2 | A2 RNG, REST, WARN, in, dash, lực, mòn, phanh, bám, nhả | B2 Cảnh hồ, cần, nước, phao, dây, cá, phản hồi vật lý | A kiểm các biên, B có ảnh trước và sau ngậm, lao và quay về |
| 3 | A3 Kết quả, vợt an toàn, replay thắng thua, reset | B3 Audio, hộp pause, lỗi, kết quả, Ném lại, kiểm UX | Test từng nhánh và báo cáo riêng |
| Ghép | I1 A ghép sau khi có cả hai, thêm test xuyên suốt | I1 B kiểm thủ công trên commit ghép, ghi lỗi có bằng chứng | M1 đạt khi thao tác thật qua được. Không ép thắng |

## A · Chi tiết thực hiện

**A0–A1.** A chỉ thay phần ruột createGame và thêm module nội bộ. Đọc dữ liệu gốc thay vì copy bảng. Có lỗi khi fixture sai cấu hình cơ bản. Kiểm tra độc lập 2 instance. Tạo helper advanceTo(t) dùng step thực từ tick 0 đến t−1, sau đó đặt action tại t. Xác nhận tick -1 không trôi, CAST_STARTED, BAIT_LANDED, hai NIBBLE, BITE_STARTED. Thử giật sớm, đúng ranh giới, hụt do hết hạn không bấm, giật đúng đầu BITE và không tự thu. Sau A1 có thể tạm dừng logic ở FIGHT để B test đầu lượt, phải ghi rõ khi bàn giao.

**A2.** Tách hàm tính lực mỗi bước khỏi lập lịch. Test hàm nội bộ bằng dữ liệu dựng để buộc sát biên, không thêm cheat vào public interface. So 12, 40, 75, 100, 140 và số bước tích lũy. Kiểm cooldown 138, ưu tiên Space khi còn giữ W, mất mét một lần, không hồi bám. Giữ cùng seed và policy, thay render rate không ảnh hưởng. Kiểm sự khác nhau giữa WARN và MOVE, dấu x, giới hạn khoảng cách. Không bật pha pass của bot tham chiếu ở M1.

**A3.** Test riêng bốn hàng safeNet, giữ F sẵn, F mới sau khi vào NET_READY, thua và đủ vợt cùng bước. Thử input giữ W với phanh 3, phải đứt ở cú lao đầu theo ca QA. Dựng policy thu khi nghỉ và quay vào, hạ khi sắp lao, nhả đúng lúc, bấm F khi vào tầm. Ghi input đã tiêu thụ và phát lại độc lập, so snapshot/event. Nếu không đúng báo tick, seed, lineLoad, rodLoad và bộ đếm, không đổi tham số. Kết quả chỉ một lần, khởi tạo lại không dùng chung state. Đặt replay có thể chạy bằng npm test dưới tests/core. Không yêu cầu B viết sẵn UI.

## B · Chi tiết thực hiện

**B0–B1.** Thay màn chẩn đoán nhưng giữ ClientProps và ba thuộc tính DOM dùng cho smoke. Viết bộ đọc event.code, con lăn và vị trí chuột tách khỏi RAF. Cài fake createGame cho test nội bộ, ghi lại input, mỗi lần press chỉ một tick, focus vào dialog không xuyên xuống canvas. Dùng seed 99991 ở live, castId mới sau retry. Tạm dừng không làm tick trôi. Bản live khởi đầu của A còn đứng ở READY là bình thường. Kiểm tra giao diện bằng ?preview=bite và các trạng thái còn lại.

**B2.** Tạo cảnh một góc nhìn, ánh sáng và chất liệu nguyên bản, ưu tiên silhouette phao và đầu cần. Projection, socket và event theo docs/10-Scene.md. Mock không đủ để kiểm chuyển động, B có thể viết dãy Frame riêng ở tests/client cho các biến đổi. Không tính lại lực trong animation. Chụp ba kích thước, thử giảm chuyển động và tắt tiếng. Thêm fallback khi mất WebGL.

**B3.** Mỗi event có ID khử trùng. Dừng âm máy khi pause và retry. Hoàn tất nhắc thao tác theo phase/stage, phanh, sức, dây, cần, kết quả và một mẹo khi trượt. Không hiện giá, loài trước khi mắc nếu không phải phần hướng dẫn, tiền, ao hoặc mồi mới. Kiểm cả chuột thường, phím thay thế, blur, hết hiệu lực Space, người dùng bấm nhanh. Audit trên ảnh có đồ họa. Ghi phát hiện đã sửa, còn mở và đường tái hiện. Không đánh dấu M1 đạt chỉ nhờ mock.

## Sau khi có A3 và B3

1. Review chéo diff. Merge PR A trước nếu cả hai sẵn sàng. B cập nhật từ main, chạy lại verify, e2e và đường live. Nếu B sẵn sàng trước, merge B trước cũng được vì stub A và smoke vẫn hoạt động. Người merge sau luôn thử lại cả hai.
2. A tạo shared/i1 từ main đã có cả hai. Thêm test tích hợp trong tests/integration. B kiểm cùng SHA trên máy khác. Phát hiện lỗi thuộc bên nào thì mở nhánh sửa bên đó và cập nhật SHA, không sửa đè file đang làm của nhau.
3. Qua checklist docs/11-Integration.md rồi ghi SHA M1. Đóng mốc sau khi hai dev xác nhận. Chưa được chuyển M2 chỉ vì đã chạy build.

## Kế hoạch sau M1

| Mốc | A | B | Phụ thuộc và đầu ra |
|---|---|---|---|
| M2 | Phân loại mồi, Đáy/Lure, thêm Trê và Chày, vợt sớm, đá/nhảy, dòng thử, Legendary, Perfect, combo | Dấu chì, nhịp mồi, cá nhảy, hướng thoát, ba mức trợ giúp, vòng vợt và khoảnh khắc cá lớn | Trước khi chia, PR chung thêm cấu hình lượt, hành vi và event mới, ba fixture ảnh + replay. QA04–07 |
| M2.5 | Bot thật chạy cùng step, phân tích 5 hạng × 3 tầm × 5 phanh, 3 policy, thêm input trễ | Tổ chức thử 5–8 người, quan sát tín hiệu, ghi lỗi phím, thời điểm Perfect | Theo bảng QA. Trượt ngưỡng thì sửa phần đọc tín hiệu và chơi lại |
| M3a | 15 loài, profile, economy, thiết bị, bán/thả, mốc mở khóa, giao dịch một lần | Hai cảnh miễn phí, chọn đồ, cửa hàng, sổ, lỗi lưu, hồ sơ mới và tiếp tục | Chốt Profile API và mock trước. QA08 và recovery, chưa mở Nuôi |
| M3b | Vé từng vị trí, cám, tăng trưởng offline, sức chứa, ID cá | Hồ Đại Ngư ba góc, ao 2D, đặt tên, khóa, tóm tắt, cảnh báo phí | Test thời gian giả và tải lại trước/sau commit. QA09–10 |
| M4 | Giải 5 lượt và 7 AI, huy hiệu, chống thưởng lặp, gỡ đường thử | Bảng điểm, PNG, cảnh và âm thanh cuối, kiểm tài nguyên | QA01–13. Chơi hồ sơ trống đến đủ 3 mục tiêu |

Bảng điều phối chi tiết là qa/backlog.csv. Trạng thái hiện tại lưu bằng Issue/PR có mã, tránh hai người cùng cập nhật CSV. qa/milestones-legacy.csv chỉ để tra mã cũ. Khi mở mốc mới, cập nhật protocol, snapshot mẫu, scope và AGENTS bằng một PR chung trước khi tách hai nhánh.
