# Ghép hai nhánh · Giao một người thực hiện

## A sau khi cả hai PR đã vào main

~~~text
Bạn là người phụ trách I1 trên shared/i1 từ main đã có A3 và B3.
Kiểm tra hai handoff và SHA. Chạy bun install --frozen-lockfile, bun run verify và bun run e2e.
Thêm test xuyên suốt ở tests/integration và báo cáo ở handoff/a/I1.md.
Dùng đường live không query preview. So replay A với log từ controller B khi có thể.
Chứng minh thắng, giật sớm, không giật, giữ W đứt dây, pause, blur, F mới và retry sạch.
Đừng để test phụ thuộc sleep chính xác của máy CI. Dùng clock điều khiển ở test,
chờ tín hiệu thật và giữ một lượt kiểm tra thủ công. Xem docs/11-Integration.md.
Khi lỗi, xác định tick lệch đầu tiên, chủ sửa, input và lệnh tái tạo.
Không sửa hộ client/core trong PR kiểm thử. Không tự mở M2 hoặc đẩy lên remote.
~~~

## B ở bản sao cùng SHA

~~~text
Làm review độc lập trên SHA ghép I1. Chạy live, quay luồng giật trúng và hụt.
Dùng $impeccable audit đối chiếu HUD, focus và phản hồi so với protocol.
Dùng $design-taste-frontend xem lại khả năng đọc hình ở ba độ phân giải.
Không thay file chung. Ghi findings gồm SHA, OS/GPU, viewport, tick và bằng chứng
trong handoff/b/I1.md ở nhánh review riêng. Phân biệt lỗi hình, input, logic và dữ liệu.
Không báo hoàn tất M1 nếu còn thiếu thử bằng thao tác thật.
~~~

## Mẫu nối việc cho phiên mới

~~~text
Tôi tiếp tục vai [A hoặc B], task [ID] trên nhánh [tên], nền [SHA].
Đọc AGENTS và handoff gần nhất của vai, xem git status và git log -5.
Đối chiếu việc chưa xong với docs/08. Không làm lại phần đã có, không dọn file lạ.
Chỉ triển khai [đầu ra], kiểm bằng [lệnh và ca], ghi handoff mới và báo giới hạn.
~~~
