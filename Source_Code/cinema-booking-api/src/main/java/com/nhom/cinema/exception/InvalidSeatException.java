package com.nhom.cinema.exception;

import java.util.List;

/** Mã ghế không tồn tại trong phòng hoặc ghế không bán -> HTTP 400 */
public class InvalidSeatException extends RuntimeException {
    private final List<String> seats;

    public InvalidSeatException(String message, List<String> seats) {
        super(message + ": " + String.join(", ", seats));
        this.seats = seats;
    }

    public List<String> getSeats() { return seats; }
}
