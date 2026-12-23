# B · M1

Đọc PRODUCT.md, DESIGN.md và docs/04, 06, 09, 10. Giữ export Client, props và DOM data-testid="game", data-mode, data-phase. Chỉ lấy engine qua props. Một đồng hồ 60 Hz. Không dùng render rate làm logic. Không tính thắng thua, tự ước lượng được vợt hoặc sửa lực. Mock riêng chỉ trong test. Xác nhận live path không đụng preview. Tắt âm và giảm chuyển động vẫn chơi được. Dùng Taste Skill cho hướng, Impeccable cho review và audit. Không tạo trang bán hàng. Ghi nguồn asset và báo cáo trong handoff/b. Không đổi lockfile.

## Khi sửa giao diện hoặc chuyển động

Đối chiếu Ao làng theo DESIGN.md. Dùng lại src/client/theme.css và các thành phần HUD hiện có. Căn hoạt ảnh theo snapshot của Core, kiểm tạm dừng và giảm chuyển động. Ghi bằng chứng hình ảnh và kết quả kiểm tra vào handoff/b theo mục “Chuyển động và nghiệm thu” trong DESIGN.md.
