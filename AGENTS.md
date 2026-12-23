# Fishing Beyond · quy ước làm việc

Mốc đang mở là M1. Giao tiếp tiếng Việt. Xác định vai A hoặc B từ prompt, đối chiếu git status -sb và branch trước khi ghi. Nếu đang ở main thì tạo nhánh công việc từ nền đã được thống nhất. Nếu prompt mâu thuẫn với vai của nhánh hoặc có thay đổi chưa rõ chủ, giữ nguyên file và báo đúng xung đột. Không cần hỏi lại các lựa chọn đã khóa.

1. Đọc README, docs/01-Scope.md, docs/02-M1.md, docs/06-Protocol.md, docs/08-Delivery.md, CONTRIBUTING và src/common/contracts.ts. Đọc GDD mục liên quan và fixture. Không suy ra yêu cầu mới từ lịch sử chat.
2. Nhánh a/m1-* chỉ sửa src/core, tests/core, handoff/a. Nhánh b/m1-* chỉ sửa src/client, tests/client, public/assets, handoff/b. AGENTS.md ở mọi cấp thuộc phần chung. Giữ root, lock, JSON, common, main, tools, qa, docs, integration, workflow, PRODUCT.md, DESIGN.md trong PR chung tách biệt. Không format toàn repo.
3. Nguồn theo chủ đề. Mốc ở docs/01. Luật ở GDD. Hằng số ở JSON. Bài hướng dẫn ở fixture. Hình dạng dữ liệu ở src/common. Nghĩa tick và trường hợp biên M1 ở docs/06. Quyền ghi ở đây. Nếu xung đột cùng chủ đề, nêu hai nguồn và ca tối giản trong handoff của mình rồi tiếp tục phần độc lập. Không âm thầm thay số.
4. B dùng $design-taste-frontend để định hướng HUD, rồi $impeccable critique và $impeccable audit theo docs/09. A không chỉnh UI, chỉ dùng các công cụ thiết kế khi review. Công cụ không được tự thay brief, schema hoặc luật. Không cài hook toàn máy, không đưa .agents/skills vào Git.
5. Viết test cùng thay đổi. Chạy bun run verify và bun run scope a hoặc b khi có origin/main. Chạy bun run e2e cho B và tích hợp. Không sửa test chung cho qua, bỏ kiểm kiểu, dùng mock trong live hay khai đã test khi chưa chạy. Không truy cập credential hoặc đổi quyền repo.
6. Kết thúc bằng handoff theo mẫu, đường dẫn sửa, đầu vào tái hiện, kết quả test, giới hạn và yêu cầu bên kia. Không tự push, deploy, merge, force-push hay xóa việc người khác. Chỉ thực hiện thao tác remote khi dev đã giao rõ.
7. Khi nhận nhiệm vụ shared tích hợp, chỉ sửa phần chung được yêu cầu. Không tự mở mốc M2. Các file dưới reference là mô hình đối chiếu, tuyệt đối không biến thành dependency của game.
