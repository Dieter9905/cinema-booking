package com.nhom.cinema.exception;

/** Vi phạm quy tắc nghiệp vụ (vd: xóa suất chiếu đã bán vé) -> HTTP 400 */
public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}
