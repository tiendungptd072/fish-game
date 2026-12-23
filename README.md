# Fishing Beyond V6.1 · Hai người, một repository

Dev mới làm theo [hướng dẫn onboarding](ONBOARDING.md).

## Chạy nhanh trên máy cá nhân

Mở terminal ở thư mục chứa `package.json`. Cần Bun 1.3.14 để cài thư viện và Node 24 để chạy công cụ. Với nvm, chạy các lệnh sau.

```sh
nvm install
bun install --frozen-lockfile
bun run dev
```

Từ lần sau chỉ cần `nvm use` và `bun run dev`. Mở địa chỉ Local do Vite in ra. Chọn **Cắn** hoặc **Quá tải** để kiểm tra dữ liệu mẫu. Các trạng thái này đứng yên ở M0.

Chạy `bun run verify` để kiểm tra dữ liệu, unit test, kiểu và build. Trên macOS có sẵn Chrome, chạy kiểm thử trình duyệt bằng lệnh sau.

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" bun run e2e
```

**Bắt đầu ở đây.** Đây là bộ tài liệu và khung M0. Khung chạy được để xem dữ liệu mẫu. Một trận câu thật là sản phẩm của hai nhánh M1. Gói này chưa có cảnh hồ hoàn chỉnh, vật lý chơi được, model thành phẩm, lưu hoặc kinh tế.

| Phần việc | Người A | Người B |
|---|---|---|
| Tài khoản | Dev A đăng nhập Codex và Git của A | Dev B đăng nhập Codex và Git của B |
| Nhánh | a/m1-core | b/m1-client |
| Sửa trực tiếp | src/core, tests/core, handoff/a | src/client, tests/client, public/assets, handoff/b |
| Lệnh giao việc | [Prompt A](prompts/A.md) | [Prompt B](prompts/B.md) |
| Chạy độc lập | Mô phỏng headless, test tick | Preview và test input với factory giả |
| Giao kết quả | Luật chạy được + replay | Client nhận createGame + ảnh và clip |

## 1. Một người tạo điểm xuất phát duy nhất

Khuyến nghị tạo **một repo GitHub private trống**, đặt main làm nhánh chính, mời tài khoản Git của người kia có quyền tạo nhánh và PR. Người A giải nén, mở thư mục có package.json và .github. Dùng Git thay cho kéo thả từng file để giữ file ẩn. Điền URL thật của repo vào lệnh. Thực hiện một lần tại thư mục mới, chưa có .git.

~~~sh
git init -b main
git add .
git status --short
git commit -m "chore: bootstrap Fishing Beyond V6.1 for two developers"
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
git rev-parse HEAD
~~~

Nếu dùng repo đã có lịch sử, không init lại, không đẩy đè main. Tạo branch shared/bootstrap từ main mới nhất, so file trùng, đưa gói vào gốc sau khi giải quyết xung đột và merge một PR nền. Với dự án đã có app, thống nhất cấu trúc trong PR nền trước. Mỗi dev bắt đầu từ cùng SHA đã merge. Không tạo hai repo riêng từ ZIP.

## 2. Mỗi người dùng một bản clone

Cả hai dùng máy riêng hoặc thư mục riêng, Node 24 và Bun. A có thể dùng luôn thư mục vừa push sau git fetch origin. Nếu cả hai clone thì mỗi người chạy khối này tại máy mình.

~~~sh
git clone https://github.com/OWNER/REPO.git fishing-beyond
cd fishing-beyond
git fetch origin
git rev-parse origin/main
node -v
bun install --frozen-lockfile
bun run verify
~~~

So SHA với người còn lại. Sau đó chỉ chạy dòng nhánh của mình, một lần.

~~~sh
# A
git switch -c a/m1-core origin/main
~~~

~~~sh
# B
git switch -c b/m1-client origin/main
~~~

Nếu đã có branch remote, dùng git switch --track origin/a/m1-core hoặc tương ứng nhánh B. Nếu môi trường Codex tự cấp nhánh, kiểm tra git status -sb và SHA trước. Không đổi nhánh đang chứa thay đổi của người khác. Xem CONTRIBUTING.md khi chạy trong workspace tạm.

## 3. Kiểm tra môi trường và hai công cụ thiết kế

Mỗi người chuẩn bị riêng. B dùng ngay cho giao diện. A dùng khi review chéo, có thể bắt đầu viết core trước khi cài thiết kế. Bản cài skill được khóa theo commit, tải một lần cho mỗi clone. Cần curl, tar và kết nối đến GitHub. Chi tiết ở [Quy trình thiết kế](docs/09-Design-workflow.md).

~~~sh
bun run skills:install
bun run skills:check
bunx playwright install chromium
bun run e2e
bun run dev --host 127.0.0.1 --port 5173 --strictPort
~~~

Lệnh cuối giữ terminal. Mở địa chỉ Vite in ra. Trang / hiển thị bàn thử READY. Thử /?preview=bite, /?preview=danger và /?preview=won. Đây là trạng thái tĩnh, nút chưa điều khiển cá. Mở phiên Codex mới sau cài skill. Hai dev dùng chung máy cần hai clone, hai phiên đăng nhập tách biệt, cổng dev khác nhau và không chạy đồng thời e2e trên cùng cổng 4191.

## 4. Gửi đúng một prompt cho mỗi phiên

Dán nguyên khối văn bản trong prompts/A.md cho A và prompts/B.md cho B. Cả hai có thể phát lệnh cùng lúc sau khi có cùng nền. Phiên A không biết hội thoại B. Mọi quyết định dùng chung phải xuất hiện trong Git. Tạo PR riêng, xem xét chéo, chạy [Prompt tích hợp](prompts/Integration.md) sau khi ghép.

## 5. Đọc theo mục đích

| Muốn biết | Nguồn |
|---|---|
| Ý tưởng, người chơi, đích | [Sản phẩm](PRODUCT.md), [Scope](docs/01-Scope.md) |
| Thao tác, 15 loài, hồ, hạng, combo, thiết bị, vàng, vé, ao, giải | [Toàn bộ GDD](docs/Fishing-Beyond-Gameplay-v6.1.md), [JSON](Fishing-Beyond-V6.1.json) |
| Cần code gì ngay | [M1](docs/02-M1.md), [Chia việc](docs/08-Delivery.md), [Backlog](qa/backlog.csv) |
| Quy tắc chung | [AGENTS](AGENTS.md), [Git và PR](CONTRIBUTING.md), [Hợp đồng](docs/06-Protocol.md), [TypeScript](src/common/contracts.ts) |
| Chọn công nghệ, lưu game | [Stack](docs/07-Technology.md), [Giao dịch](docs/03-Engineering.md) |
| Thiết kế và 3D | [Thị giác](DESIGN.md), [Màn hình](docs/04-UX-Art.md), [Scene](docs/10-Scene.md) |
| Kiểm thử | [QA](docs/05-QA.md), [Nghiệm thu](docs/11-Integration.md), [Fixture](qa/m1-cases.json) |
| Giả thuyết cân bằng | [Mô phỏng](reference/Ket-qua.md), [Bot](reference/Fishing-Beyond-Balance.ts) |

Đừng dùng bản HTML tĩnh làm nguồn cập nhật sau khi bắt đầu code. Chỉnh Markdown và TypeScript trong repo qua PR. Mục tiêu M1 là tự câu được Rô phi và có thể thua có lý do. Bản phát hành đầy đủ còn qua M2, M2.5, M3a, M3b, M4.
