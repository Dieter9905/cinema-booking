package com.nhom.cinema.exception;

/** Không tìm thấy tài nguyên (phim, phòng, suất chiếu...) -> HTTP 404 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String resource, Object id) {
        super("Không tìm thấy " + resource + " với id = " + id);
    }
}
