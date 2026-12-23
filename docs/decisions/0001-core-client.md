# ADR 0001 · Ranh giới Core và Client

Chấp nhận cho M1. Core mô phỏng bằng TypeScript tại 60 Hz. Client nhận factory qua điểm khởi chạy, chuyển thao tác thành input và dựng hình từ snapshot. Hai phía dùng contract trong common để có thể phát triển và test song song. Đổi contract qua PR shared cùng test và tài liệu giao thức.
