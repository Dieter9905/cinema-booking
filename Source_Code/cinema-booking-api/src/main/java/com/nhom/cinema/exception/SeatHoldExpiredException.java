package com.nhom.cinema.exception;

/** Hết 5 phút giữ ghế mà chưa thanh toán -> HTTP 410 Gone */
public class SeatHoldExpiredException extends RuntimeException {
    public SeatHoldExpiredException(String bookingCode) {
        super("Đơn " + bookingCode + " đã hết thời gian giữ ghế (5 phút). Ghế đã được trả lại, vui lòng đặt lại.");
    }
}
