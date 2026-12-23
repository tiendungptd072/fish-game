# 09 · Taste Skill và Impeccable trong cùng dự án

## Cài một lần trên mỗi bản clone

Gói giữ phiên bản cố định, không đóng gói mã nguồn của hai công cụ. Cần Node 24, curl, tar, quyền ghi thư mục dự án và kết nối đến GitHub. Tải khoảng 129 MiB cho hai kho nén ở lần đầu. Một số lệnh Impeccable sẽ tải engine riêng khi chạy lần đầu. Đọc tools/skills.mjs và tools/skills.lock.json trước khi chạy trên máy công ty.

~~~sh
bun run skills:install
bun run skills:check
~~~

Lệnh cài chỉ ghi vào .agents/skills trong thư mục dự án, xác minh SHA-256 của hai gói và tên trong SKILL.md, kèm giấy phép. Lệnh check đối chiếu thư mục so với dấu kiểm khi cài, kể cả file mới. Script không cài hook, không ghi cấu hình tài khoản, không ghi đè thư mục sẵn có. Đừng commit gói đã tải. Nếu thiếu mạng ở môi trường chạy, cài trước ở bước setup có mạng. Có thể đặt FB_SKILL_CACHE trỏ tới thư mục chứa taste-skill.tar.gz và impeccable.tar.gz tải theo hai commit trong lock. Hai file vẫn phải khớp checksum.

- Mở lại phiên Codex trong đúng clone, kiểm tra /skills hoặc nhập ký hiệu $ để xem danh sách. Tên cần thấy là `$design-taste-frontend` và `$impeccable`. Kiểm tra đường dẫn trỏ đến dự án khi có bản toàn cục trùng tên. So hai dòng kết quả skills:check giữa hai máy. Một kiểm tra thư mục thành công chưa chứng minh phiên chat đã nạp skill.
- Nếu mất môi trường sau mỗi task, chuẩn bị lại trong bước setup. Không giả định tài khoản A đã cài thì tài khoản B cũng có. Không copy token, thư mục đăng nhập hay lịch sử chat.
- Nếu SHA khác hoặc bản cũ đã tồn tại, giữ nguyên, xác định nguồn và so revision trước khi thay. Có thể cài chính thức theo hướng dẫn phía dưới nếu cơ chế cố định không khả dụng. Ghi rõ phiên bản khác trong PR. Không tắt kiểm tra chứng chỉ hay đổi hash để bỏ qua lỗi.
- Nếu công cụ không hiện, dùng brief và checklist thủ công cho phần còn làm được, ghi rõ chưa chạy công cụ. A cứ làm vật lý, B có thể tiếp tục input và runtime. Phải thực sự chạy lại review trên máy hỗ trợ trước khi kết luận đã audit bằng công cụ.

## Vai trò

| Thời điểm | Ai | Đầu vào | Kết quả cần giữ |
|---|---|---|---|
| Chuẩn bị | Cả hai | PRODUCT.md, DESIGN.md, docs/04-UX-Art.md, docs/06-Protocol.md | Cùng mục tiêu và giới hạn. Hai công cụ chỉ tham gia phần giao diện |
| Trước khi làm cảnh | B dùng Taste Skill | Ảnh trạng thái và mô tả thao tác | Một hướng thị giác, vị trí phao, tỷ lệ chữ, tín hiệu rỉa và ngậm, quyết định giữ hoặc bỏ chi tiết |
| Sau khi có cảnh | B dùng Impeccable critique | Cảnh trước và sau cắn, video ngắn của một lượt | Chỉ ra vấn đề người chơi gặp trước, ưu tiên thay đổi ít tốn công |
| Rà kỹ thuật | B dùng Impeccable audit | Bản chạy, font, CSS, DOM, focus, số đo render | Lỗi có mức độ, vị trí, bước tái hiện, cách sửa, kiểm tra lại |
| Đánh giá độc lập | A trên nhánh đã ghép | Cùng SHA, không xem kết luận B trước | Review chỉ đọc. Ghi lỗi tái hiện ở handoff/a. B là người sửa giao diện |
| Hoàn thiện | B | Danh sách được nhận | Sửa từng nhóm, chụp lại cùng seed, góc và viewport, kiểm lại live |

Taste định hướng và xem lại bố cục. Impeccable đánh giá ưu tiên, luồng và chất lượng triển khai. Đừng cho hai tác nhân cùng redesign một màn hình. Nếu đề xuất thêm hero, CTA quảng cáo, menu cố định, ảnh stock, carousel, bảng KPI hoặc trang cuộn, bỏ phần đó. Trò chơi mở thẳng vào hồ. Không dùng prompt thiết kế để điều chỉnh độ khó, các giá trị JSON, góc camera trong lúc giật hoặc vị trí cá phục vụ tính lực.

## Brief và prompt riêng từng lượt

Mở phiên ở đúng branch. Nếu phiên đã đọc brief thì chỉ nhắc đường dẫn và mục tiêu. Khi đã có PRODUCT.md và DESIGN.md không yêu cầu cả hai tài khoản cùng init. Mỗi lần chạy một nhiệm vụ rõ.

### 1. B định hướng

~~~text
$design-taste-frontend Hãy đọc PRODUCT.md, DESIGN.md và docs/04-UX-Art.md.
Thiết kế HUD chơi trực tiếp trong canvas hồ câu góc nhìn thứ nhất, tiếng Việt.
Bắt đầu bằng tình huống một người phân biệt rỉa với ngậm khi tắt tiếng.
Đề xuất một bố cục 1440×900 và cách co xuống 1280×720. Cho biết mắt nhìn vào đâu
ở READY, BITE, WARN dash, MOVE in, NET_READY. Bảo toàn vùng phao và hướng cần.
Đây là luồng tương tác có sẵn, không tạo landing page. Chỉ lập hướng và tiêu chí.
~~~

### 2. B đánh giá sau khi dựng

~~~text
$impeccable critique Chỉ đọc bản chạy của nhánh B và ảnh quay. Hãy coi bờ câu là
Experience, lớp thao tác và kết quả là Operate. Tìm ba điểm khiến người chơi
giật sớm, kéo khi cần nhả hoặc quên F. Mỗi điểm có bằng chứng và một thay đổi nhỏ.
Không sửa nguồn. Phân biệt điều thấy trên màn hình với giả thuyết cần playtest.
~~~

~~~text
$impeccable audit Kiểm tra src/client và bản chạy ở 1280×720, 1440×900, 1920×1080.
Thử phím, chuột, mất tiêu điểm, âm thanh bị chặn, giảm chuyển động, dấu tiếng Việt,
tải dây trên 100 và cảnh sáng tối. Ghi bằng chứng, ưu tiên, file và cách kiểm tra lại.
Ghi riêng phần canvas không kết luận được bằng DOM. Chưa tự sửa mã hay tài liệu chung.
~~~

### 3. A review chéo

~~~text
$impeccable audit Xem luồng BITE tới kết quả trên SHA đang kiểm, không sửa code.
Đối chiếu event log, ảnh và hành động người chơi. Có gợi ý F trước NET_READY,
phát âm hai lần, hiển thị tải sai đơn vị hoặc trôi tick khi mở menu không?
Trả báo cáo có tick, vị trí, bước tái hiện. Không thay tham số để che lỗi.
~~~

### 4. B sửa có giới hạn

~~~text
$impeccable polish Chỉ sửa những lỗi đã xác nhận trong handoff/b ở src/client.
Giữ camera, góc nhìn, luật và phím. Không ghi lại PRODUCT.md hay DESIGN.md.
Chạy lại cùng seed, chụp cùng trạng thái trước và sau, báo giới hạn còn lại.
~~~

## Thực hành kiểm tra

Chạy bun run dev với host 127.0.0.1 và port 5173 cố định ở terminal thứ nhất. Ví dụ POSIX ở terminal thứ hai, khi công cụ chưa tự chạy cùng bước trong phiên. Bản Windows có launcher impeccable.cmd. Nếu dùng cổng khác thay URL tương ứng.

~~~sh
node .agents/skills/design-taste-frontend/scripts/look.mjs 'http://127.0.0.1:5173/?preview=bite' --kind dashboard --at 1440x900
.agents/skills/impeccable/scripts/impeccable detect --json src/client/index.tsx src/client/start.css
~~~

Thay file CSS bằng file thật khi bỏ start.css. Tham số dashboard chỉ chọn nhóm kiểm tra giao diện tương tác trong công cụ. Dùng CHROME_PATH nếu trình duyệt ở vị trí khác. Tự xem ảnh và thử thao tác. Kiểm tra tự động không chứng minh người chơi thấy đủ rõ thời điểm cắn. M0 đã thử đọc ngữ cảnh và quét các file khung, đồng thời xem preview=bite ở 1440×900. Chưa có cảnh 3D M1 để đánh giá.

### Ma trận duyệt HUD

| Trường hợp | Dấu đạt | Chụp hoặc quay |
|---|---|---|
| Rỉa → ngậm, tắt âm | Rỉa còn nổi lại. Ngậm giữ chìm và có dây kéo | Cặp ảnh và clip |
| WARN → MOVE dash | Trước cú lao nhắc ngừng thu, lúc lao mới nhắc Space nếu sẵn sàng | Ghi tick, không chỉ ảnh |
| MOVE in | Dây võng và đầu cần bật. Không dùng lại hình lao | So hai cảnh không có chữ |
| Tải dây 112 và quá tải cần | Nhãn riêng, số đúng, không che phao | 1280 × 720, chữ lớn |
| F giữ sẵn, pause, retry | Không tự vợt, không ném xuyên nút, focus trở lại | Thử bàn phím toàn lượt |
| Kết quả | Thấy cân hoặc lý do trước thao tác kế, không có mục khóa ngoài M1 | Ảnh thắng/thua cùng khung |
| Reduced motion | Tắt rung và chuyển cảnh trang trí. Dấu câu còn đủ | Thử trong trình duyệt |
| M2 Khó | Không lộ bóng, hướng ép, sức hoặc tín hiệu trợ giúp qua DOM phụ | So cùng replay Dễ |

Tài liệu đối chiếu là [Taste Skill](https://www.tasteskill.dev/guide), [cài Taste](https://www.tasteskill.dev/docs), [Impeccable](https://impeccable.style/docs/), [ngữ cảnh](https://impeccable.style/docs/context/), [cài Impeccable](https://impeccable.style/tutorials/getting-started/) và [Codex](https://developers.openai.com/codex/skills/). Phương án chính thức thay thế là `npx skills add Leonxlnx/taste-skill` và `npx impeccable install`, chọn Codex, kiểm lại phiên bản. Không dùng cả hai phương thức cài trên cùng đích. Khi tài liệu online khác bản cố định, ưu tiên SKILL.md tại commit đã chọn và ghi lại khác biệt.
