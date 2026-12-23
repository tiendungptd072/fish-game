# Làm chung repo bằng hai tài khoản

## Quản lý công việc

Mỗi dev dùng Git identity và credential cá nhân. Cùng một remote và lịch sử main. Mỗi phiên chat chỉ có ngữ cảnh của máy hoặc checkout được cung cấp. Ghi quyết định ở issue và file trong PR, không dựa vào lời hứa nhắn cho Codex kia. Không gửi token, khóa SSH, cookie, database thật hay thư mục tài khoản cho người còn lại.

Khuyến nghị bật bảo vệ main nếu dịch vụ hỗ trợ, yêu cầu một review của dev còn lại, CI check thành công và cập nhật main trước merge. Tên nhánh a/m1-core và b/m1-client bật kiểm phạm vi trên PR GitHub. CI có trong .github/workflows/verify.yml. Các nhánh shared/* cần review bằng tay về phạm vi. Công cụ kiểm đường dẫn hỗ trợ tránh va chạm, không phải cơ chế phân quyền tài khoản. Nếu dùng GitLab hay host khác, giữ cùng lệnh và chuyển workflow sang hệ CI của host.

## Một lượt giao việc

1. Ghi ID, SHA nền, người phụ trách, đầu ra, test và điều nằm ngoài scope vào mô tả Issue. Có thể dùng một Issue cho A1–A3 và một cho B1–B3.
2. Mở đúng checkout. Chạy git status -sb, git branch --show-current, git rev-parse HEAD và git rev-parse origin/main. Nếu nhánh đã có commit, so git merge-base HEAD origin/main. Đừng reset hoặc stash thay đổi của người khác.
3. Trong Codex local, mở thư mục gốc của chính clone. Với workspace từ xa, mỗi nhiệm vụ phải có checkout riêng từ cùng commit. Kiểm tra .github, .gitignore, AGENTS.md và lockfile đã được push, cấu hình Node 24 và bun install --frozen-lockfile ở setup. Nếu tên nhánh được hệ thống cấp tự động, ghi vai A/B rõ, chạy scope thủ công. Nếu không có origin/main dùng SHA nền đã có trong Git, ví dụ bun run scope b SHA_NEN. Nếu không có lịch sử Git, không giả vờ đã kiểm phạm vi.
4. Dán prompt của vai. Chia commit theo đầu ra kiểm được. Tránh commit sớm khi file chung đang thay. Nếu cần dừng, lưu handoff/a/A1.md hoặc handoff/b/B1.md và danh sách thay đổi chưa commit. Phiên sau phải đọc lại.
5. Khi nhận kết quả, xem git diff và git status, kiểm scope trước và sau commit. Chỉ add đúng thư mục hoặc file. Người phụ trách thực hiện push và mở PR. Thêm ảnh cho thay đổi thị giác, replay cho thay đổi gameplay.

## Ví dụ gửi nhánh

~~~sh
git fetch origin
git status -sb
git diff --check
bun run verify
bun run scope a
git add src/core tests/core handoff/a
git diff --cached --stat
git commit -m "feat(core): implement M1 tutorial with deterministic replay"
git push -u origin a/m1-core
~~~

Với B chạy e2e trước khi commit và dùng lệnh tương ứng. Chỉ thêm public/assets nếu đã có file và kiểm nguồn.

~~~sh
git fetch origin
bun run verify
bun run e2e
bun run scope b
git add src/client tests/client handoff/b
git diff --cached --stat
git commit -m "feat(client): render the M1 fishing loop and input"
git push -u origin b/m1-client
~~~

Thay mô tả commit theo việc đã làm. Một PR không tự merge. Đọc diff và test của nhau. Squash merge nếu muốn lịch sử ngắn. Với nhánh thứ hai đã có PR, khi worktree sạch, cập nhật và chạy lại trước khi merge.

~~~sh
git fetch origin
git merge origin/main
bun run verify
bun run e2e
git status -sb
~~~

Chạy lại scope đúng vai và push cập nhật. Nếu conflict file chung, dừng merge ở file đó và thống nhất meaning. Không bấm chọn toàn bộ ours/theirs. Khi cần hủy merge chỉ dùng git merge --abort nếu chính mình bắt đầu merge từ cây sạch và chưa có công việc mới.

## Đổi hợp đồng chung

Ví dụ B cần biết dây đang trượt để phát tiếng máy. B ghi đề nghị gồm field, tick, đơn vị, mặc định, nguồn, hai ca biên và phương án cũ khi chưa có. A xác nhận ý nghĩa. Một người tạo shared/slip-indicator từ main ngoài nhánh feature. Đổi type, fixture, test, docs, đối chiếu cho cả hai client. Tránh breaking change trong đợt đang làm, có thể dùng trường tùy chọn với fallback rồi siết sau khi cả hai nâng cấp. Merge riêng, mỗi dev fetch và merge origin/main trước khi dùng. Tương tự cho package, lockfile, dữ liệu balance, AGENTS, shader dùng chung hoặc cài linter.

PR chung không kéo thêm thay đổi giao diện hay xử lý lực ngoài ý định. Khi đổi logic làm thay replay phải ghi lý do và chạy lại cả policy cũ lẫn mới. Không vô hiệu hóa threshold cho tiện. Khi có hotfix, tách từ main, thêm regression test trước. Nếu merge hỏng, ưu tiên revert commit đã merge bằng một PR có review, không viết lại lịch sử main.

## Phiên tiếp theo

Mở branch đã lưu, đọc handoff mới nhất của vai và issue liên quan. Ghi rõ commit gần nhất, file còn dở, test đỏ và bước tiếp theo. Không khởi tạo lại app, không chạy npm update. Khi cần đọc nhánh của bạn, dùng git fetch origin rồi git show origin/b/m1-client:handoff/b/B3.md hoặc đường dẫn thật tương ứng. Chỉ có thể đọc thứ đã push. Xem PR theo SHA cố định khi review song song.
