package com.nhom.cinema.dto;

import com.nhom.cinema.model.ShowtimeStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Dữ liệu tạo / sửa suất chiếu.
 * endTime KHÔNG do client gửi: hệ thống tự tính = startTime + thời lượng phim + 15 phút dọn phòng.
 */
public record ShowtimeRequest(
        @NotNull(message = "movieId là bắt buộc")
        Integer movieId,

        @NotNull(message = "roomId là bắt buộc")
        Integer roomId,

        @NotNull(message = "Giờ bắt đầu là bắt buộc (định dạng yyyy-MM-ddTHH:mm:ss)")
        LocalDateTime startTime,

        @NotNull(message = "Giá vé gốc là bắt buộc")
        @PositiveOrZero(message = "Giá vé không được âm")
        BigDecimal basePrice,

        ShowtimeStatus status
) { }
