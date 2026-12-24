# Cinema Booking REST API – Đề tài 6 (Tuần 1 → Tuần 3)

Spring Boot 3.3 · Java 17 · PostgreSQL (hoặc MySQL 8) · JDBC PreparedStatement · Swagger (springdoc 2.6)

## Chạy dự án
1. Tạo database `cinema_booking` trong pgAdmin, chạy file `Database/cinema_booking_postgresql.sql`.
   (Dùng MySQL: chạy `Database/cinema_booking.sql`, đổi driver trong `pom.xml` và URL trong `application.properties` theo phần comment.)
2. Sửa `spring.datasource.username/password` trong `src/main/resources/application.properties`.
3. Chạy `mvn spring-boot:run` (hoặc Run `CinemaBookingApplication` trong IntelliJ).
4. Mở Swagger UI: http://localhost:8081/swagger-ui.html
5. Postman: import `Documentation/DeTai06_Postman_Tuan2_Tuan3.postman_collection.json`, chạy Run collection.
   Muốn chạy lại từ đầu: chạy lại file SQL tạo CSDL (suất chiếu mẫu luôn là ngày mai).

## Cấu trúc
```
com.nhom.cinema
├── config/        OpenApiConfig (thông tin Swagger)
├── common/        ApiResponse<T> – lớp bọc phản hồi Generic
├── exception/     ResourceNotFound(404), ShowtimeConflict(409), Business(400), GlobalExceptionHandler
├── model/         Movie, Genre, Room, Showtime, MovieStatus, ShowtimeStatus
├── dto/           MovieRequest, ShowtimeRequest (record + Bean Validation)
├── repository/    JDBC thuần: DataSource + PreparedStatement (+ Transaction, Batch)
├── service/       Nghiệp vụ: kiểm tra trùng lịch phòng, tự tính giờ kết thúc...
└── controller/    REST endpoint
```

## Endpoint Tuần 2
| Method | URL | Mô tả |
|---|---|---|
| GET | /api/movies?keyword=&status=&genreId= | Tìm/lọc phim |
| GET | /api/movies/{id} | Chi tiết phim |
| GET | /api/movies/{id}/showtimes?upcoming=true | Lịch chiếu của phim, gom theo ngày |
| POST | /api/movies | Thêm phim |
| PUT | /api/movies/{id} | Sửa phim |
| PATCH | /api/movies/{id}/status?status=STOPPED | Đổi trạng thái |
| DELETE | /api/movies/{id} | Xóa (chỉ khi chưa có suất chiếu) |
| GET | /api/showtimes?movieId=&roomId=&date=2026-12-15&status= | Lọc suất chiếu |
| GET | /api/showtimes/{id} | Chi tiết suất chiếu (ghế trống) |
| POST | /api/showtimes | Tạo suất chiếu |
| PUT | /api/showtimes/{id} | Sửa suất chiếu |
| PATCH | /api/showtimes/{id}/cancel | Hủy suất chiếu |
| DELETE | /api/showtimes/{id} | Xóa (chỉ khi chưa có đơn) |
| GET | /api/rooms, /api/rooms/{id} | Phòng chiếu |
| GET | /api/genres | Thể loại |

## Quy tắc nghiệp vụ suất chiếu
- `endTime = startTime + thời lượng phim + 15 phút dọn phòng` (client không gửi endTime).
- Không chồng giờ trong cùng phòng: `start_mới < end_cũ AND start_cũ < end_mới` → **409 Conflict**.
- Phim STOPPED / phòng ngưng hoạt động / giờ trong quá khứ / trước ngày khởi chiếu → **400**.
- Suất đã có đơn đặt vé: không cho xóa, không cho đổi phim/phòng/giờ (chỉ sửa giá, trạng thái).

## Ví dụ body
```json
POST /api/movies
{ "title": "Hành Tinh Cát", "director": "Nguyễn Minh", "durationMin": 140, "ageRating": "T13",
  "releaseDate": "2026-12-12", "status": "NOW_SHOWING", "genreIds": [1, 6] }

POST /api/showtimes
{ "movieId": 1, "roomId": 1, "startTime": "2026-12-15T15:00:00", "basePrice": 75000 }
```

## Endpoint Tuần 3 – Sơ đồ ghế & đặt vé
| Method | URL | Mô tả |
|---|---|---|
| GET | /api/showtimes/{id}/seats | Sơ đồ ghế: mảng 2 chiều `layout[hàng][cột]`, `seatStatus` (Map mã ghế → trạng thái), `summary`, giá từng loại ghế |
| POST | /api/showtimes/{id}/hold | Giữ ghế 5 phút `{ "customerId": 1, "seats": ["E5","E6"] }` |
| POST | /api/bookings/{id}/pay | Thanh toán thử nghiệm |
| POST | /api/bookings/{id}/cancel | Hủy đơn, trả ghế |
| GET | /api/bookings/{id} | Chi tiết đơn + vé + `remainingSeconds` |
| GET | /api/bookings?customerId= | Lịch sử đặt vé |
| GET/POST | /api/customers | Khách hàng |

## Quy tắc đặt vé
- Giá vé = giá gốc suất chiếu + phụ thu loại ghế (Thường 0đ, VIP 20.000đ, Đôi 50.000đ).
- Tối đa 8 ghế/lần; suất chiếu phải OPEN và còn ≥ 10 phút trước giờ chiếu.
- Kiểm tra xung đột bằng Collection: `LinkedHashSet` (loại trùng mã ghế) + `Map<mã ghế, SeatInfo>`
  → ghế không tồn tại / ngưng sử dụng **400**, ghế đang giữ / đã bán **409** (kèm `conflictSeats`).
- Đồng bộ đa luồng: `ConcurrentHashMap<showtimeId, lock>` + `synchronized` – 2 request cùng suất chạy tuần tự.
- Chốt chặn CSDL: `UNIQUE(showtime_id, seat_id)` + JDBC Transaction (rollback cả đơn nếu 1 ghế bị trùng).
- Giữ ghế 5 phút: `HoldExpiryScheduler` (@Scheduled 30 giây) xóa vé & chuyển đơn sang EXPIRED;
  thanh toán đơn quá hạn → **410 Gone**.
