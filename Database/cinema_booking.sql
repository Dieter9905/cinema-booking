-- =====================================================================
--  ĐỀ TÀI 6: HỆ THỐNG REST API QUẢN LÝ ĐẶT VÉ XEM PHIM & SƠ ĐỒ GHẾ NGỒI
--  Học phần: Chuyên đề Java (073129)
--  Tuần 1: Thiết kế CSDL rạp phim (DDL + dữ liệu mẫu DML)
--  CSDL: MySQL 8.0+   |   Bảng mã: utf8mb4
-- =====================================================================

DROP DATABASE IF EXISTS cinema_booking;
CREATE DATABASE cinema_booking CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cinema_booking;

-- ---------------------------------------------------------------------
-- 1. THỂ LOẠI PHIM
-- ---------------------------------------------------------------------
CREATE TABLE genre (
    genre_id    INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(50)  NOT NULL UNIQUE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 2. PHIM
--    status: COMING_SOON (sắp chiếu) | NOW_SHOWING (đang chiếu) | STOPPED (ngừng chiếu)
-- ---------------------------------------------------------------------
CREATE TABLE movie (
    movie_id      INT AUTO_INCREMENT PRIMARY KEY,
    title         VARCHAR(200) NOT NULL,
    description   TEXT,
    director      VARCHAR(100),
    duration_min  INT          NOT NULL,
    age_rating    VARCHAR(5)   NOT NULL DEFAULT 'P',      -- P, K, T13, T16, T18
    release_date  DATE,
    poster_url    VARCHAR(500),
    status        VARCHAR(20)  NOT NULL DEFAULT 'COMING_SOON',
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_movie_duration CHECK (duration_min > 0),
    CONSTRAINT chk_movie_status   CHECK (status IN ('COMING_SOON','NOW_SHOWING','STOPPED')),
    CONSTRAINT chk_movie_age      CHECK (age_rating IN ('P','K','T13','T16','T18'))
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 3. PHIM - THỂ LOẠI (quan hệ nhiều - nhiều)
-- ---------------------------------------------------------------------
CREATE TABLE movie_genre (
    movie_id  INT NOT NULL,
    genre_id  INT NOT NULL,
    PRIMARY KEY (movie_id, genre_id),
    CONSTRAINT fk_mg_movie FOREIGN KEY (movie_id) REFERENCES movie (movie_id) ON DELETE CASCADE,
    CONSTRAINT fk_mg_genre FOREIGN KEY (genre_id) REFERENCES genre (genre_id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 4. PHÒNG CHIẾU
--    total_rows / seats_per_row: kích thước lưới sơ đồ ghế (mảng 2 chiều)
-- ---------------------------------------------------------------------
CREATE TABLE room (
    room_id        INT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(50) NOT NULL UNIQUE,
    screen_type    VARCHAR(10) NOT NULL DEFAULT '2D',     -- 2D, 3D, IMAX
    total_rows     INT         NOT NULL,
    seats_per_row  INT         NOT NULL,
    is_active      BOOLEAN     NOT NULL DEFAULT TRUE,
    CONSTRAINT chk_room_size   CHECK (total_rows BETWEEN 1 AND 26 AND seats_per_row BETWEEN 1 AND 30),
    CONSTRAINT chk_room_screen CHECK (screen_type IN ('2D','3D','IMAX'))
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 5. LOẠI GHẾ: Thường, VIP, Đôi  (phụ thu cộng vào giá vé gốc của suất chiếu)
-- ---------------------------------------------------------------------
CREATE TABLE seat_type (
    seat_type_id  INT AUTO_INCREMENT PRIMARY KEY,
    code          VARCHAR(10)   NOT NULL UNIQUE,          -- NORMAL, VIP, COUPLE
    name          VARCHAR(50)   NOT NULL,
    surcharge     DECIMAL(10,0) NOT NULL DEFAULT 0
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 6. GHẾ (thuộc 1 phòng, vị trí = hàng chữ + số cột, ví dụ "C7")
-- ---------------------------------------------------------------------
CREATE TABLE seat (
    seat_id       INT AUTO_INCREMENT PRIMARY KEY,
    room_id       INT         NOT NULL,
    seat_row      CHAR(1)     NOT NULL,                   -- 'A'..'Z'
    seat_number   INT         NOT NULL,                   -- 1..n
    seat_type_id  INT         NOT NULL,
    is_active     BOOLEAN     NOT NULL DEFAULT TRUE,      -- ghế hỏng/lối đi = FALSE
    CONSTRAINT uq_seat_position UNIQUE (room_id, seat_row, seat_number),
    CONSTRAINT fk_seat_room FOREIGN KEY (room_id)      REFERENCES room (room_id) ON DELETE CASCADE,
    CONSTRAINT fk_seat_type FOREIGN KEY (seat_type_id) REFERENCES seat_type (seat_type_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 7. SUẤT CHIẾU (1 phim chiếu tại 1 phòng trong 1 khoảng thời gian)
--    end_time = start_time + thời lượng phim + 15 phút dọn phòng (tính ở Service)
-- ---------------------------------------------------------------------
CREATE TABLE showtime (
    showtime_id  INT AUTO_INCREMENT PRIMARY KEY,
    movie_id     INT           NOT NULL,
    room_id      INT           NOT NULL,
    start_time   DATETIME      NOT NULL,
    end_time     DATETIME      NOT NULL,
    base_price   DECIMAL(10,0) NOT NULL,
    status       VARCHAR(20)   NOT NULL DEFAULT 'OPEN',   -- OPEN | CANCELLED | FINISHED
    CONSTRAINT chk_showtime_time   CHECK (end_time > start_time),
    CONSTRAINT chk_showtime_price  CHECK (base_price >= 0),
    CONSTRAINT chk_showtime_status CHECK (status IN ('OPEN','CANCELLED','FINISHED')),
    CONSTRAINT fk_showtime_movie FOREIGN KEY (movie_id) REFERENCES movie (movie_id),
    CONSTRAINT fk_showtime_room  FOREIGN KEY (room_id)  REFERENCES room (room_id),
    INDEX idx_showtime_room_time (room_id, start_time, end_time),
    INDEX idx_showtime_movie (movie_id, start_time)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 8. KHÁCH HÀNG
-- ---------------------------------------------------------------------
CREATE TABLE customer (
    customer_id  INT AUTO_INCREMENT PRIMARY KEY,
    full_name    VARCHAR(100) NOT NULL,
    email        VARCHAR(100) NOT NULL UNIQUE,
    phone        VARCHAR(15)  NOT NULL UNIQUE,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 9. ĐƠN ĐẶT VÉ (1 khách - 1 suất chiếu - nhiều ghế)
--    status: HOLDING (đang giữ ghế 5 phút) | PAID | CANCELLED | EXPIRED
-- ---------------------------------------------------------------------
CREATE TABLE booking (
    booking_id       INT AUTO_INCREMENT PRIMARY KEY,
    booking_code     VARCHAR(20)   NOT NULL UNIQUE,
    customer_id      INT           NULL,          -- NULL = khách vãng lai (bán tại quầy, không gắn tài khoản)
    showtime_id      INT           NOT NULL,
    status           VARCHAR(20)   NOT NULL DEFAULT 'HOLDING',
    total_amount     DECIMAL(12,0) NOT NULL DEFAULT 0,
    created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    hold_expires_at  DATETIME      NOT NULL,              -- created_at + 5 phút
    paid_at          DATETIME      NULL,
    CONSTRAINT chk_booking_status CHECK (status IN ('HOLDING','PAID','CANCELLED','EXPIRED')),
    CONSTRAINT fk_booking_customer FOREIGN KEY (customer_id) REFERENCES customer (customer_id),
    CONSTRAINT fk_booking_showtime FOREIGN KEY (showtime_id) REFERENCES showtime (showtime_id),
    INDEX idx_booking_status_expire (status, hold_expires_at)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 10. VÉ (mỗi vé = 1 ghế của 1 suất chiếu)
--     UNIQUE(showtime_id, seat_id) là chốt chặn cuối cùng ở tầng CSDL
--     chống 2 người đặt trùng 1 ghế. Vé của đơn bị hủy/hết hạn sẽ bị xóa.
--     status: HOLDING (Đang giữ) | BOOKED (Đã đặt). Ghế không có vé = Trống.
-- ---------------------------------------------------------------------
CREATE TABLE ticket (
    ticket_id    INT AUTO_INCREMENT PRIMARY KEY,
    booking_id   INT           NOT NULL,
    showtime_id  INT           NOT NULL,
    seat_id      INT           NOT NULL,
    price        DECIMAL(10,0) NOT NULL,
    status       VARCHAR(20)   NOT NULL DEFAULT 'HOLDING',
    CONSTRAINT uq_ticket_showtime_seat UNIQUE (showtime_id, seat_id),
    CONSTRAINT chk_ticket_status CHECK (status IN ('HOLDING','BOOKED')),
    CONSTRAINT fk_ticket_booking  FOREIGN KEY (booking_id)  REFERENCES booking (booking_id) ON DELETE CASCADE,
    CONSTRAINT fk_ticket_showtime FOREIGN KEY (showtime_id) REFERENCES showtime (showtime_id),
    CONSTRAINT fk_ticket_seat     FOREIGN KEY (seat_id)     REFERENCES seat (seat_id)
) ENGINE = InnoDB;


-- =====================================================================
--                          DỮ LIỆU MẪU (DML)
-- =====================================================================

INSERT INTO genre (name) VALUES
 ('Hành động'), ('Hoạt hình'), ('Kinh dị'), ('Tình cảm'), ('Hài'),
 ('Khoa học viễn tưởng'), ('Phiêu lưu'), ('Tâm lý');

INSERT INTO movie (title, description, director, duration_min, age_rating, release_date, poster_url, status) VALUES
 ('Lật Mặt 8: Vòng Tay Nắng', 'Gia đình nghèo miền Trung vật lộn giữa ước mơ của con và kỳ vọng của cha.', 'Lý Hải',        135, 'T13', '2026-11-20', '/posters/lat-mat-8.jpg',             'NOW_SHOWING'),
 ('Mai',                      'Chuyện tình đầy nước mắt giữa một tiếp viên massage và chàng nhạc công hàng xóm.', 'Trấn Thành', 131, 'T18', '2026-11-22', '/posters/mai.jpg',                   'NOW_SHOWING'),
 ('Nhà Bà Nữ',                 'Bà Nữ một mình gánh vác gia đình ba thế hệ đầy mâu thuẫn dịp Tết.', 'Trấn Thành',     115, 'T13', '2026-11-25', '/posters/nha-ba-nu.jpg',             'NOW_SHOWING'),
 ('Bố Già',                   'Ông Sang và con trai bất đồng vì những toan tính khác nhau trong con hẻm nhỏ Sài Gòn.', 'Trấn Thành, Vũ Ngọc Đãng', 128, 'T13', '2026-11-28', '/posters/bo-gia.jpg',   'NOW_SHOWING'),
 ('Đào, Phở Và Piano',         'Chuyện tình giữa khói lửa Hà Nội mùa đông 1946, nơi đào, phở và tiếng dương cầm vẫn ngân vang.', 'Phi Tiến Sơn', 100, 'T16', '2026-12-01', '/posters/dao-pho-piano.jpg', 'NOW_SHOWING'),
 ('Quỷ Cẩu',                   'Một lời nguyền cổ xưa đánh thức con vật đội lốt chó giữa làng quê hẻo lánh.', 'Lưu Thành Luân', 99, 'T18', '2026-12-05', '/posters/quy-cau.jpg',            'NOW_SHOWING'),
 ('Những Mảnh Ghép Cảm Xúc 2', 'Riley bước vào tuổi dậy thì và phải học cách sống chung với những cảm xúc mới.', 'Kelsey Mann', 96, 'P',   '2026-12-10', '/posters/inside-out-2.jpg',          'NOW_SHOWING'),
 ('Oppenheimer',              'Hành trình của nhà vật lý dẫn dắt dự án chế tạo bom nguyên tử đầu tiên trên thế giới.', 'Christopher Nolan', 180, 'T16', '2027-01-15', '/posters/oppenheimer.jpg', 'COMING_SOON'),
 ('Dune: Hành Tinh Cát - Phần Hai', 'Paul Atreides hợp lực cùng người Fremen để trả thù những kẻ đã hủy diệt gia tộc mình.', 'Denis Villeneuve', 166, 'T13', '2027-01-22', '/posters/dune-part-two.jpeg', 'COMING_SOON'),
 ('Người Nhện: Không Còn Nhà',  'Peter Parker nhờ Doctor Strange xóa ký ức thế giới nhưng vô tình mở ra đa vũ trụ.', 'Jon Watts', 148, 'T13', '2027-01-29', '/posters/spiderman-no-way-home.jpg', 'COMING_SOON');

INSERT INTO movie_genre (movie_id, genre_id) VALUES
 (1,1),(1,8),(2,4),(2,8),(3,5),(3,8),(4,5),(4,8),(5,8),(5,7),(6,3),(7,2),(7,7),(8,8),(9,6),(9,7),(10,1),(10,6);

INSERT INTO room (name, screen_type, total_rows, seats_per_row) VALUES
 ('Phòng 01', '2D',   8, 10),
 ('Phòng 02', '3D',   8, 12),
 ('Phòng 03', 'IMAX', 10, 14);

INSERT INTO seat_type (code, name, surcharge) VALUES
 ('NORMAL', 'Ghế thường', 0),
 ('VIP',    'Ghế VIP',    20000),
 ('COUPLE', 'Ghế đôi',    50000);

-- Sinh ghế tự động cho từng phòng bằng CTE đệ quy (MySQL 8):
--   * Hàng cuối cùng      -> ghế ĐÔI
--   * 3 hàng ngay trước   -> ghế VIP (bỏ 2 ghế ở 2 mép)
--   * Còn lại             -> ghế THƯỜNG
INSERT INTO seat (room_id, seat_row, seat_number, seat_type_id)
WITH RECURSIVE r AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM r WHERE n < 26),
               c AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM c WHERE n < 30)
SELECT ro.room_id,
       CHAR(64 + r.n),
       c.n,
       CASE
         WHEN r.n = ro.total_rows THEN 3
         WHEN r.n >= ro.total_rows - 3 AND c.n BETWEEN 3 AND ro.seats_per_row - 2 THEN 2
         ELSE 1
       END
FROM room ro
JOIN r ON r.n <= ro.total_rows
JOIN c ON c.n <= ro.seats_per_row
ORDER BY ro.room_id, r.n, c.n;

-- Suất chiếu mẫu luôn rơi vào NGÀY MAI (tính theo ngày chạy file) để test giữ ghế / đặt vé
INSERT INTO showtime (movie_id, room_id, start_time, end_time, base_price) VALUES
 (1, 1, TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '09:00:00'), TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '11:30:00'), 75000),
 (1, 1, TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '12:00:00'), TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '14:30:00'), 75000),
 (2, 2, TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '10:00:00'), TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '12:23:00'), 95000),
 (3, 1, TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '20:00:00'), TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '21:57:00'), 85000),
 (4, 3, TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '09:30:00'), TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '11:20:00'), 120000),
 (2, 3, TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '19:00:00'), TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '21:23:00'), 140000);

INSERT INTO customer (full_name, email, phone) VALUES
 ('Nguyễn Văn An',  'an.nguyen@gmail.com',  '0901234567'),
 ('Trần Thị Bình',  'binh.tran@gmail.com',  '0912345678'),
 ('Lê Hoàng Cường', 'cuong.le@gmail.com',   '0987654321');

-- 1 đơn đã thanh toán (2 ghế VIP), 1 đơn giữ ghế đã quá hạn (ứng dụng sẽ tự dọn khi chạy)
INSERT INTO booking (booking_code, customer_id, showtime_id, status, total_amount, hold_expires_at, paid_at) VALUES
 ('BK20261210001', 1, 1, 'PAID',    190000, '2026-12-10 08:05:00', '2026-12-10 08:03:00'),
 ('BK20261210002', 2, 1, 'HOLDING',  75000, '2026-12-10 08:10:00', NULL);

INSERT INTO ticket (booking_id, showtime_id, seat_id, price, status)
SELECT 1, 1, seat_id, 95000, 'BOOKED'  FROM seat WHERE room_id = 1 AND seat_row = 'F' AND seat_number IN (5, 6);
INSERT INTO ticket (booking_id, showtime_id, seat_id, price, status)
SELECT 2, 1, seat_id, 75000, 'HOLDING' FROM seat WHERE room_id = 1 AND seat_row = 'C' AND seat_number = 7;


-- =====================================================================
--             MỘT SỐ TRUY VẤN KIỂM TRA (tham khảo)
-- =====================================================================
-- Sơ đồ ghế + trạng thái của suất chiếu 1
-- SELECT s.seat_row, s.seat_number, st.code,
--        COALESCE(t.status, 'AVAILABLE') AS seat_status
-- FROM showtime sh
-- JOIN seat s       ON s.room_id = sh.room_id
-- JOIN seat_type st ON st.seat_type_id = s.seat_type_id
-- LEFT JOIN ticket t ON t.showtime_id = sh.showtime_id AND t.seat_id = s.seat_id
-- WHERE sh.showtime_id = 1
-- ORDER BY s.seat_row, s.seat_number;
--
-- Kiểm tra trùng lịch phòng khi thêm suất chiếu mới (room 1, 11:00 - 13:00)
-- SELECT COUNT(*) FROM showtime
-- WHERE room_id = 1 AND status <> 'CANCELLED'
--   AND start_time < '2026-12-15 13:00:00' AND end_time > '2026-12-15 11:00:00';
