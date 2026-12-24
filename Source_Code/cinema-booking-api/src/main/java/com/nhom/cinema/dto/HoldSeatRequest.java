package com.nhom.cinema.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/** Yêu cầu giữ ghế: { "customerId": 1, "seats": ["E5", "E6"] } */
public record HoldSeatRequest(
        @NotNull(message = "customerId là bắt buộc")
        Integer customerId,

        @NotEmpty(message = "Phải chọn ít nhất 1 ghế")
        @Size(max = 8, message = "Mỗi lần chỉ được giữ tối đa 8 ghế")
        List<String> seats
) { }
