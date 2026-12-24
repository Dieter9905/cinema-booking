package com.nhom.cinema.exception;

import com.nhom.cinema.common.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Xử lý ngoại lệ tập trung cho toàn bộ API.
 *  404 ResourceNotFound | 409 ShowtimeConflict, SeatAlreadyTaken | 410 SeatHoldExpired
 *  400 Business, InvalidSeat, validate, thiếu tham số | 405 sai phương thức | 500 lỗi CSDL / lỗi khác
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleNotFound(ResourceNotFoundException ex) {
        return build(HttpStatus.NOT_FOUND, ex.getMessage(), null);
    }

    @ExceptionHandler(ShowtimeConflictException.class)
    public ResponseEntity<ApiResponse<Void>> handleConflict(ShowtimeConflictException ex) {
        return build(HttpStatus.CONFLICT, ex.getMessage(), null);
    }

    /** Trùng ghế: trả kèm danh sách ghế bị trùng để client tô đỏ lại. */
    @ExceptionHandler(SeatAlreadyTakenException.class)
    public ResponseEntity<ApiResponse<Map<String, List<String>>>> handleSeatTaken(SeatAlreadyTakenException ex) {
        return build(HttpStatus.CONFLICT, ex.getMessage(), Map.of("conflictSeats", ex.getSeats()));
    }

    @ExceptionHandler(InvalidSeatException.class)
    public ResponseEntity<ApiResponse<Map<String, List<String>>>> handleInvalidSeat(InvalidSeatException ex) {
        return build(HttpStatus.BAD_REQUEST, ex.getMessage(), Map.of("invalidSeats", ex.getSeats()));
    }

    @ExceptionHandler(SeatHoldExpiredException.class)
    public ResponseEntity<ApiResponse<Void>> handleExpired(SeatHoldExpiredException ex) {
        return build(HttpStatus.GONE, ex.getMessage(), null);
    }

    /** Sai tên đăng nhập / mật khẩu quản trị khi gọi POST /api/auth/login. */
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiResponse<Void>> handleAuthFailed(AuthenticationException ex) {
        return build(HttpStatus.UNAUTHORIZED, "Sai tên đăng nhập hoặc mật khẩu", null);
    }

    /** Đã đăng nhập nhưng không đủ quyền (không phải ADMIN). */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDenied(AccessDeniedException ex) {
        return build(HttpStatus.FORBIDDEN, "Tài khoản hiện tại không có quyền thực hiện thao tác này", null);
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Void>> handleBusiness(BusinessException ex) {
        return build(HttpStatus.BAD_REQUEST, ex.getMessage(), null);
    }

    /** Lỗi validate @Valid trên DTO: trả về danh sách field -> thông báo lỗi */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(fe -> errors.putIfAbsent(fe.getField(), fe.getDefaultMessage()));
        return build(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ", errors);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ApiResponse<Void>> handleBadInput(Exception ex) {
        return build(HttpStatus.BAD_REQUEST, "Sai định dạng dữ liệu đầu vào (kiểm tra kiểu số, ngày giờ yyyy-MM-ddTHH:mm:ss, giá trị enum)", null);
    }

    /** Thiếu tham số bắt buộc, vd GET /api/bookings thiếu ?customerId= */
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiResponse<Void>> handleMissingParam(MissingServletRequestParameterException ex) {
        return build(HttpStatus.BAD_REQUEST, "Thiếu tham số bắt buộc: " + ex.getParameterName(), null);
    }

    /** Gọi sai phương thức, vd GET /api/bookings/1/pay (đúng là POST) */
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiResponse<Void>> handleMethod(HttpRequestMethodNotSupportedException ex) {
        return build(HttpStatus.METHOD_NOT_ALLOWED, "Phương thức " + ex.getMethod() + " không được hỗ trợ cho đường dẫn này", null);
    }

    /** Đường dẫn không tồn tại, vd GET /api/abc */
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleNoRoute(NoResourceFoundException ex) {
        return build(HttpStatus.NOT_FOUND, "Không tìm thấy đường dẫn /" + ex.getResourcePath(), null);
    }

    @ExceptionHandler(DataAccessFailureException.class)
    public ResponseEntity<ApiResponse<Void>> handleDb(DataAccessFailureException ex) {
        log.error("Lỗi CSDL", ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, ex.getMessage(), null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleOther(Exception ex) {
        log.error("Lỗi không xác định", ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Lỗi hệ thống: " + ex.getMessage(), null);
    }

    private <T> ResponseEntity<ApiResponse<T>> build(HttpStatus status, String message, T details) {
        return ResponseEntity.status(status).body(ApiResponse.error(status.value(), message, details));
    }
}
