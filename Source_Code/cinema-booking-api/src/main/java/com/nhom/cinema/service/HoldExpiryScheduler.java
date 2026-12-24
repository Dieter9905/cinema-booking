package com.nhom.cinema.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Tác vụ chạy nền (luồng riêng của Spring): cứ 30 giây dọn các đơn giữ ghế quá 5 phút,
 * trả ghế về trạng thái Trống.
 */
@Component
public class HoldExpiryScheduler {

    private static final Logger log = LoggerFactory.getLogger(HoldExpiryScheduler.class);
    private final BookingService bookingService;

    public HoldExpiryScheduler(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @Scheduled(fixedRate = 30_000, initialDelay = 5_000)
    public void releaseExpiredHolds() {
        int n = bookingService.expireOverdueHolds();
        if (n > 0) log.info("Đã trả ghế của {} đơn giữ ghế quá hạn", n);
    }
}
