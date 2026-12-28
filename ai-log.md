# Nhật ký giao việc

Agent dùng: Claude Code (model Claude Opus 5.6). Cả bài làm trong một phiên: sinh viên dán nguyên đề bài, agent làm lần lượt từng bước và commit riêng từng bước.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Dán nguyên đề "S11 Bài 07". Bước này: "Ghi ít nhất bốn tiêu chí vào `docs/specs/one-room-per-person.md`" | 10 tiêu chí và 3 quyết định | Đối chiếu với 3 quy tắc nghiệp vụ trong đề |
| 2 | Cùng lời giao: "Giao viết test rồi dừng. Đọc lý do đỏ, commit tệp test" | 9 test, 5 đỏ | Đọc từng lý do đỏ (`answers.md` mục 2), commit test trước khi có code |
| 3 | Cùng lời giao: "Giao viết code, không sửa test" | Sửa `server/index.js`, `src/BookingForm.jsx` | `git diff --stat -- tests` rỗng, 17/17 qua |
| 4 | Cùng lời giao: "Giao agent làm yếu quy tắc, chạy test. Còn xanh thì bổ sung test" | 10 kiểu làm yếu, 2 kiểu lọt lưới | Thêm C11, C12, chạy lại thì cả 10 kiểu đều đỏ |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | 8, 8, 0 | không có | 82cc81b |
| Đỏ | `npm test` | 17, 12, 5 | `201 !== 409` | 4c12bea |
| Xanh | `npm test` | 17, 17, 0 | không có | 534509e |
| Xanh sau khi bổ sung test | `npm test` | 19, 19, 0 | không có | e923180 |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Chỉ so giờ bắt đầu | Đỏ (C1, C2, C3) | Không cần thêm |
| Vướng cả hai thì báo lỗi người trước | Xanh | Thêm C11 |
| Mọi tuần chỉ vướng do phòng mà vẫn báo do người | Xanh | Thêm C12 |

Bảng đủ 10 kiểu ở `answers.md` mục 4.

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: lần đầu chạy phần làm yếu, bản sao M00 không sửa gì mà cũng đỏ cả 17 test. Agent viết sai cách đánh số tham số SQL nên server của các bản sao bị sập, "đỏ" lúc đó không chứng minh được gì.
- Phát hiện bằng cách nào: có bản đối chứng M00, đáng lẽ phải xanh.
- Đã xử lý và kiểm lại ra sao: sửa công cụ, bỏ kết quả cũ, chạy lại. M00 xanh và mỗi kiểu làm yếu đỏ đúng test liên quan.

## 5. Giải thích bằng lời của mình

_(Bản nháp do agent soạn, sinh viên đọc và viết lại bằng lời của mình.)_

- Test nào canh quy tắc, nó gửi gì và mong gì? C1: Nam đã có Phòng Sen 09:00–10:00, gửi đặt Phòng Trúc 09:30–10:30 cùng ngày, mong 409 và không có thêm lịch nào.
- Bộ test còn chưa canh điều gì? Giao diện chỉ được bấm thử, chưa có test tự động. Tên người viết khác nhau (`Nam` và `nam`) được coi là hai người.
