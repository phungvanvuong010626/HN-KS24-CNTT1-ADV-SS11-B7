# Đặc tả: Một người không giữ hai phòng cùng giờ (`one-room-per-person`)

## 1. Vấn đề

Nam đặt được Phòng Sen và Phòng Trúc cùng khung giờ. Một phòng bị giữ chỗ mà không ai dùng.

## 2. Quy tắc

Một người không giữ hai lịch `Đã đặt` chồng giờ trong cùng ngày, dù khác phòng.
Hai lịch chồng giờ khi `bắt đầu A < kết thúc B` và `kết thúc A > bắt đầu B`.
"Một người" được nhận biết bằng đúng giá trị `owner` gửi lên (web luôn gửi `Nam`).

## 3. Tiêu chí nghiệm thu

Nền chung: Nam đã có lịch `Đã đặt` ở Phòng Sen, 09:00–10:00.

| Mã | Loại | Thao tác | Kết quả mong đợi |
|---|---|---|---|
| C1 | Từ chối | Nam đặt Phòng Trúc 09:30–10:30 cùng ngày | 409, không lưu gì |
| C2 | Từ chối | Nam đặt Phòng Trúc: trùng khít, bắt đầu sớm hơn, nằm lọt bên trong, bao trùm | 409 cho cả bốn kiểu |
| C3 | Từ chối | Đọc câu báo lỗi của C1 | `reason: "person"`; câu báo nói "Bạn đã có lịch", kèm tên phòng và giờ đang giữ; khác câu "Phòng đã có người đặt trong giờ này" (`reason: "room"`) |
| C4 | Ranh giới | Nam đặt Phòng Trúc 10:00–11:00 và 08:00–09:00 (liền kề) | 201 |
| C5 | Đúng | Nam hủy lịch Phòng Sen rồi đặt Phòng Trúc 09:00–10:00 | 201 |
| C6 | Đúng | Hà đặt Phòng Trúc 09:00–10:00 cùng ngày | 201 |
| C7 | Đúng | Nam đặt Phòng Trúc 09:00–10:00 ngày khác | 201 |
| C8 | Từ chối | Nam đặt lặp 3 tuần ở Phòng Trúc, tuần 2 Nam bận ở Phòng Sen | 409 `partialConflict`, `conflictDates` có đúng tuần 2, `conflicts` ghi lý do; chưa lưu buổi nào |
| C9 | Đúng | Như C8 rồi chọn "Đặt các tuần còn trống" | 201, chỉ tạo tuần 1 và 3 |
| C10 | Từ chối | Đặt lặp mà mọi tuần Nam đều bận ở phòng khác | 409, câu báo nói rõ do người đặt đã có lịch, không lưu gì, kể cả khi gửi `skipConflicts` |
| C11 | Từ chối | Nam đặt chồng giờ đúng Phòng Sen (vướng cả phòng lẫn người) | 409, báo lỗi phòng (`reason: "room"`) |
| C12 | Từ chối | Đặt lặp mà mọi tuần chỉ vướng do phòng đã có người khác đặt | 409, giữ câu cũ "Tất cả các tuần được chọn đều đã có lịch đặt" |

C11 và C12 được thêm sau bước làm yếu quy tắc, vì khi đó chưa có test nào canh quyết định 2 và 3 ở dưới.

## 4. Quyết định đã chọn

1. **Tuần bị vướng khi đặt lặp:** xử lý như tuần trùng phòng đã có trong `weekly-booking.md`: chưa lưu gì, liệt kê các ngày vướng **kèm lý do từng ngày**, người dùng chọn đặt các tuần còn trống hoặc hủy thao tác. Lý do: không tự ý bỏ tuần của người dùng, cũng không bắt họ học thêm một luồng mới.
2. **Vướng cả hai** (phòng đã bị đặt và người đặt cũng bận): báo lỗi phòng trước, giữ nguyên hành vi cũ.
3. **Mọi tuần đều vướng:** nếu tất cả do trùng phòng thì giữ câu cũ; nếu có tuần vướng do người đặt thì báo câu riêng.

## 5. Không làm

- Không sửa hay hủy các lịch chồng giờ đã lưu từ trước khi có quy tắc này.
- Không xử lý việc một người dùng nhiều tên khác nhau (ví dụ `Nam` và `nam`), vì ứng dụng chưa có đăng nhập.
