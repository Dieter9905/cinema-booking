package com.nhom.cinema.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Yêu cầu giữ ghế: { "customerId": 1, "seats": ["E5", "E6"] }
 * customerId CHỈ bắt buộc khi người gọi là STAFF/ADMIN đặt hộ khách hàng — khách hàng tự đặt
 * (ROLE_CUSTOMER) có thể bỏ trống hoặc để null, BookingController sẽ tự điền id của chính họ
 * và bỏ qua giá trị client gửi lên (không được tự xưng là khách hàng khác).
 */
public record HoldSeatRequest(
        Integer customerId,

        @NotEmpty(message = "Phải chọn ít nhất 1 ghế")
        @Size(max = 8, message = "Mỗi lần chỉ được giữ tối đa 8 ghế")
        List<String> seats
) { }
