package com.nhom.cinema.exception;

import java.util.List;

/** Ghế đã có người giữ / đặt -> HTTP 409 Conflict */
public class SeatAlreadyTakenException extends RuntimeException {
    private final List<String> seats;

    public SeatAlreadyTakenException(List<String> seats) {
        super("Ghế " + String.join(", ", seats) + " đã có người giữ hoặc đặt. Vui lòng chọn ghế khác.");
        this.seats = seats;
    }

    public List<String> getSeats() { return seats; }
}
