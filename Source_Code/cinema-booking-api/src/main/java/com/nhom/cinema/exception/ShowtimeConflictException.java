package com.nhom.cinema.exception;

/** Suất chiếu bị trùng giờ với suất khác trong cùng phòng -> HTTP 409 */
public class ShowtimeConflictException extends RuntimeException {
    public ShowtimeConflictException(String message) {
        super(message);
    }
}
