# M1 · A và Shared · Giật trúng nhận cá

- shared/i1 chưa có commit nền, SHA hoặc origin/main để chạy scope. macOS 26.5.1, Node 24, Chrome 159, cấu hình 6.1. fb.m1.2 đổi hành vi sau cú giật theo quyết định của chủ dự án. Cần tách phần chung khi có nền Git.
- src/core/index.ts, tests/core/{cast,fight}.test.ts. Shared cập nhật src/common/contracts.ts, qa/m1-cases.json, docs/{02,06,08,10,11} và GDD, tests/integration/fight.spec.ts. Giữ bài kiểm mô phỏng cũ riêng, không gọi từ game thật.
- /, tutorial-1, seed 99991, phanh 3, ném bước 0. J bước 243 từng vào FIGHT, nay phát BITE_STARTED, HOOK_SET và LANDED đúng một lần. 269 hoàn hảo, 270–341 thường, 342 muộn. Cân lấy từ tutorial, fixture chỉ dùng để thử.
- Chạy bun run vitest run tests/core để phát lại cả ba tầm. Không thấy lệch. bun run verify đạt 55/55, lint, kiểm kiến trúc, kiểu và build. Log runs/lift-verify.log. Không trượt hoặc bỏ qua. Không phát lại logic vợt của fb.m1.1 bằng luật mới.
- B kiểm tra bằng thao tác thật trước khi chốt cảm giác nhấc cần. Xem handoff/b/M1-lift.md.
