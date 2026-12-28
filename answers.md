# Bài 07 - Một người giữ hai phòng cùng giờ

## 1. Tiêu chí

12 tiêu chí (đường đúng, đường từ chối, ranh giới) ở `docs/specs/one-room-per-person.md`.

**Quyết định về đặt lặp:** tuần bị vướng thì chưa lưu gì, web liệt kê từng ngày kèm lý do, người dùng chọn "Đặt các tuần còn trống" hoặc "Hủy thao tác". Nếu mọi tuần đều vướng thì từ chối cả chuỗi.

## 2. Bước đỏ

`evidence/02-do-truoc-khi-viet-code.txt`: 17 test, 12 qua, 5 đỏ.

| Test đỏ | Lý do đỏ | Đúng lý do không |
|---|---|---|
| C1, C2 | `201 !== 409`: web nhận lịch chồng giờ ở phòng khác | Có, chưa có quy tắc |
| C3 | `reason` là `undefined`, mong `person` | Có, chưa có lý do trong câu trả lời |
| C8/C9, C10 | `201 !== 409`: chuỗi lặp được nhận | Có, chưa có quy tắc cho đặt lặp |

C4 đến C7 xanh ngay từ đầu vì chúng canh những việc web phải tiếp tục cho làm.

## 3. Câu báo lỗi

| Tình huống | Câu báo |
|---|---|
| Người đặt đã có lịch | Bạn đã có lịch ở Phòng Sen lúc 09:00–10:00, không thể giữ thêm phòng khác trong giờ này |
| Phòng đã có người đặt | Phòng đã có người đặt trong giờ này |

## 4. Làm yếu quy tắc

Mỗi kiểu làm yếu chạy trên một bản sao tạm. M00 là bản đối chứng không làm yếu gì, phải xanh.

| Mã | Làm yếu | Lần 1 | Sau khi bổ sung test |
|---|---|---|---|
| M01 | Chỉ so giờ bắt đầu | Đỏ: C1, C2, C3 | Đỏ |
| M02 | Chỉ bắt khi giờ bắt đầu mới nằm trong lịch cũ | Đỏ: C2 | Đỏ |
| M03 | Tính cả lịch đã hủy | Đỏ: C5 | Đỏ |
| M04 | Không xét người đặt | Đỏ: C6 | Đỏ |
| M05 | Không xét ngày | Đỏ: 15 test | Đỏ |
| M06, M07 | Lịch liền kề sau / trước bị từ chối | Đỏ: C4 | Đỏ |
| M08 | Đặt lặp bỏ qua quy tắc người | Đỏ: C8/C9, C10 | Đỏ |
| M09 | Vướng cả hai thì báo lỗi người trước | **Vẫn xanh** | Đỏ: C11 |
| M10 | Mọi tuần chỉ vướng do phòng mà vẫn báo do người | **Vẫn xanh** | Đỏ: C12 |

M09 và M10 còn xanh ở lần 1, nên đã thêm test C11 và C12. Đầu ra: `evidence/04-lam-yeu-lan-1.txt`, `evidence/05-lam-yeu-lan-2.txt`.

## 5. Bấm thử trên web

| Thao tác | Kết quả | Ảnh |
|---|---|---|
| Nam giữ Phòng Sen 09:00–10:00, đặt Phòng Trúc 09:30–10:30 | Bị từ chối, câu báo nêu Phòng Sen và giờ | `web-1-tu-choi-mot-buoi.png` |
| Đặt Phòng Trúc vào giờ Hà đã đặt | Bị từ chối bằng câu lỗi phòng | `web-2-loi-phong-da-co-nguoi-dat.png` |
| Đặt lặp 3 tuần ở Phòng Trúc, vướng 16/12/2026 | Hộp thoại nêu ngày và lý do | `web-3-dat-lap-bao-tuan-vuong.png` |
| Bấm "Đặt các tuần còn trống" | Chỉ có 09/12 và 23/12/2026 | `web-4-lich-cua-toi-bo-tuan-vuong.png` |
| Đặt lặp ở Phòng Mai khi cả 3 tuần Nam đều bận | Từ chối cả chuỗi | `web-5-dat-lap-moi-tuan-deu-vuong.png` |

Ảnh nằm trong `evidence/`, chụp tự động bằng Chrome chạy ẩn trên bản build của web.
