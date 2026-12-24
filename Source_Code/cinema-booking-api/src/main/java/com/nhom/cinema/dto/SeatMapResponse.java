package com.nhom.cinema.dto;

import com.nhom.cinema.model.SeatInfo;
import com.nhom.cinema.model.SeatStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

/**
 * Sơ đồ ghế của 1 suất chiếu.
 *  - layout: mảng 2 chiều [hàng][cột], ô null = không có ghế (lối đi)
 *  - seatStatus: Map "C7" -> trạng thái, để client tra cứu nhanh
 *  - summary: số ghế theo từng trạng thái
 */
public record SeatMapResponse(
        int showtimeId,
        String movieTitle,
        String roomName,
        String screenType,
        LocalDateTime startTime,
        BigDecimal basePrice,
        int totalRows,
        int seatsPerRow,
        Map<String, BigDecimal> priceBySeatType,
        Map<SeatStatus, Integer> summary,
        Map<String, SeatStatus> seatStatus,
        SeatInfo[][] layout
) { }
