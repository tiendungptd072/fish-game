# Bắt đầu với Fishing Beyond

Dùng Node 24 và Bun 1.3.14. Trong clone của bạn, chạy:

```sh
nvm use
bun install --frozen-lockfile
bunx playwright install chromium
bun run verify
bun run e2e
bun run dev
```

Bật Git hooks cho clone bằng `bun run hooks:setup`. Dev Client cài skill bằng `bun run skills:install`, chạy `bun run skills:check` và mở phiên Codex mới.

1. Nhận Issue có người phụ trách, tiêu chí nghiệm thu, SHA nền và phạm vi.
2. Dùng clone hoặc worktree riêng. Theo [CONTRIBUTING](CONTRIBUTING.md) để chọn nhánh A, B hoặc shared.
3. Giao Issue cho Codex cùng [AGENTS.md](AGENTS.md). Dùng [kế hoạch M1](docs/08-Delivery.md) để chọn hạng mục.
4. Kiểm tra diff, chạy verify, kiểm tra scope theo vai và ghi [handoff](handoff/TEMPLATE.md).
5. Mở PR kèm replay cho Core hoặc ảnh và ca thao tác cho Client. Dev khác review trước khi merge. Nghiệm thu M1 theo [checklist tích hợp](docs/11-Integration.md).
