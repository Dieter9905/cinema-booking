package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.model.Ticket;
import com.nhom.cinema.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@Tag(name = "8. Check-in vé", description = "Soát vé tại cửa (chỉ ADMIN/STAFF)")
public class TicketController {

    private final BookingService bookingService;

    public TicketController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PatchMapping("/tickets/{id}/checkin")
    @Operation(summary = "Check-in (soát) 1 vé tại cửa")
    public ApiResponse<Ticket> checkin(@PathVariable int id) {
        return ApiResponse.ok("Check-in thành công", bookingService.checkinTicket(id));
    }

    @GetMapping("/showtimes/{id}/tickets")
    @Operation(summary = "Danh sách vé của 1 suất chiếu (màn hình soát vé cửa)")
    public ApiResponse<List<Ticket>> doorList(@PathVariable int id) {
        return ApiResponse.ok(bookingService.getDoorList(id));
    }
}
