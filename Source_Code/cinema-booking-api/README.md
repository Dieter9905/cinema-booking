# Cinema Booking – Đề tài 6 (REST API + Web Client)

Spring Boot 3.3 · Java 17 · PostgreSQL (hoặc MySQL 8) · JDBC PreparedStatement · Spring Security (BCrypt, session) · Swagger (springdoc 2.6) · Frontend React 19 + Vite + React Router

## Chạy dự án
1. Tạo database `cinema_booking` trong pgAdmin, chạy file `Database/cinema_booking_postgresql.sql`.
   (Dùng MySQL: chạy `Database/cinema_booking.sql`, đổi driver trong `pom.xml` và URL trong `application.properties` theo phần comment.)
2. Khai báo tài khoản PostgreSQL. Mật khẩu **không** được lưu trong repo: đặt biến môi trường
   `DB_USERNAME` / `DB_PASSWORD` trước khi chạy (PowerShell: `$env:DB_PASSWORD = "..."`),
   hoặc sửa trực tiếp 2 dòng `spring.datasource.username/password` trong
   `src/main/resources/application.properties` khi chạy trên máy cá nhân.
3. Chạy `mvn spring-boot:run` (hoặc Run `CinemaBookingApplication` trong IntelliJ).
4. Mở Swagger UI: http://localhost:8081/swagger-ui.html
5. Postman: import `Documentation/DeTai06_Postman_Tuan2_Tuan3.postman_collection.json`, chạy Run collection.
   Muốn chạy lại từ đầu: chạy lại file SQL tạo CSDL (suất chiếu mẫu luôn là ngày mai).

## Cấu trúc
```
com.nhom.cinema
├── config/        OpenApiConfig (thông tin Swagger)
├── security/      SecurityConfig – phân quyền ADMIN / STAFF / CUSTOMER, BCrypt, UserDetailsService
├── common/        ApiResponse<T> – lớp bọc phản hồi Generic
├── exception/     ResourceNotFound(404), ShowtimeConflict(409), Business(400), GlobalExceptionHandler
├── model/         Movie, Genre, Room, Showtime, Customer, Booking, Ticket, StaffAccount, StaffRole, các Enum
├── dto/           MovieRequest, ShowtimeRequest, LoginRequest, AuthInfo, CustomerRequest,
│                  CustomerUpdateRequest, StaffAccountRequest, HoldSeatRequest (record + Bean Validation)
├── repository/    JDBC thuần: DataSource + PreparedStatement (+ Transaction, Batch)
├── service/       Nghiệp vụ: kiểm tra trùng lịch phòng, tự tính giờ kết thúc...
└── controller/    REST endpoint
```

Frontend nằm ở `frontend/` (React + Vite); bản build (`npm run build`) được chép sang
`src/main/resources/static/` nên chạy `mvn spring-boot:run` là có luôn giao diện tại http://localhost:8081.

```
frontend/src
├── pages/         Home, MovieDetail, Seats, BookingDetail, MyTickets, Counter, Checkin, NotFound
│   └── admin/     AdminMovies, AdminShowtimes, AdminRooms, AdminCustomers, AdminStaff (+ các form modal)
├── components/    Shell (layout + nav theo vai trò), AuthModal, Modal, ProtectedRoute, States, Icon
├── context/       AuthContext (phiên đăng nhập), ToastContext, ConfirmContext
└── lib/           api.js (fetch + credentials), format.js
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


## Đăng nhập & phân quyền (3 vai trò)
Xác thực bằng **session cookie** (`POST /api/auth/login`), mật khẩu băm **BCrypt**.
Tài khoản nhân viên nằm ở bảng `staff_account`, tài khoản khách hàng dùng chính `customer.email` + `password_hash`.

Tài khoản mẫu trong seed data:

| Tài khoản | Mật khẩu | Vai trò |
|---|---|---|
| `admin` | `Admin@123` | ADMIN |
| `nhanvien` | `Staff@123` | STAFF |
| email khách tự đăng ký (`POST /api/customers`) | do khách đặt | CUSTOMER |

| Vai trò | Được làm gì |
|---|---|
| **ADMIN** | Toàn quyền: CRUD phim / suất chiếu, quản lý tài khoản nhân viên, sửa & xóa khách hàng, mọi việc của STAFF |
| **STAFF** | Quầy vé: tra cứu khách hàng, giữ/thanh toán/hủy vé hộ khách hoặc bán cho khách vãng lai, soát vé tại cửa |
| **CUSTOMER** | Tự đặt – thanh toán – hủy – xem vé của **chính mình** |
| Khách chưa đăng nhập | Xem phim, suất chiếu, phòng, thể loại, sơ đồ ghế; tự đăng ký tài khoản |

| Method | URL | Mô tả | Quyền |
|---|---|---|---|
| POST | /api/auth/login | Đăng nhập `{ "username": "admin", "password": "Admin@123" }` | công khai |
| POST | /api/auth/logout | Đăng xuất, hủy session | đã đăng nhập |
| GET | /api/auth/me | Thông tin phiên hiện tại (`AuthInfo`: username, fullName, role) | đã đăng nhập |
| GET/POST/DELETE | /api/staff, /api/staff/{id} | Quản lý tài khoản nhân viên | ADMIN |
| PUT | /api/customers/{id} | Cập nhật thông tin khách hàng | ADMIN |
| DELETE | /api/customers/{id} | Xóa khách hàng (chặn nếu đã có đơn) | ADMIN |
| GET | /api/customers, /api/customers/{id} | Danh sách / chi tiết khách hàng | ADMIN, STAFF |
| PATCH | /api/tickets/{id}/checkin | Soát vé (check-in) tại cửa | ADMIN, STAFF |
| GET | /api/showtimes/{id}/tickets | Danh sách vé đã bán của suất chiếu | ADMIN, STAFF |

Quy ước lỗi: chưa đăng nhập → **401**, sai vai trò → **403**, đụng đơn của người khác → **403**
(tất cả đều trả về cùng khuôn `ApiResponse`).

## Bán vé tại quầy (khách vãng lai)
- `POST /api/showtimes/{id}/hold` với vai trò **CUSTOMER**: `customerId` client gửi lên bị **bỏ qua** –
  hệ thống luôn ghi đè bằng id của chính người đang đăng nhập.
- Với vai trò **STAFF/ADMIN**: `customerId` là **tùy chọn**. Để trống = bán cho **khách vãng lai**
  (`booking.customer_id` là `NULL`), đúng với tình huống mua vé trực tiếp tại quầy không cần khai báo thông tin.
- Vì vậy `booking.customer_id` cho phép `NULL`, và mọi truy vấn đơn/vé dùng `LEFT JOIN customer`.

## Dữ liệu mẫu
Seed data gồm **10 phim thật** (Lật Mặt 8, Mai, Nhà Bà Nữ, Bố Già, Đào Phở Và Piano, Quỷ Cẩu,
Những Mảnh Ghép Cảm Xúc 2, Oppenheimer, Dune 2, Người Nhện: Không Còn Nhà) kèm **poster thật**
đặt trong `src/main/resources/static/posters/` và tham chiếu qua cột `movie.poster_url`.
