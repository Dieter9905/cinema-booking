package com.nhom.cinema.model;

/** Trạng thái 1 ghế trong 1 suất chiếu. */
public enum SeatStatus {
    AVAILABLE,   // Trống
    HOLDING,     // Đang giữ (chưa thanh toán, tối đa 5 phút)
    BOOKED,      // Đã đặt (đã thanh toán)
    INACTIVE     // Ghế hỏng / không bán
}
