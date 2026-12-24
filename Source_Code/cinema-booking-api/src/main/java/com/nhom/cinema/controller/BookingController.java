package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.dto.HoldSeatRequest;
import com.nhom.cinema.dto.SeatMapResponse;
import com.nhom.cinema.model.Booking;
import com.nhom.cinema.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@Tag(name = "5. Đặt vé", description = "Sơ đồ ghế, giữ ghế 5 phút, thanh toán, hủy vé")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/showtimes/{showtimeId}/seats")
    @Operation(summary = "Sơ đồ ghế của suất chiếu (mảng 2 chiều + trạng thái + giá từng loại ghế)")
    public ApiResponse<SeatMapResponse> seatMap(@PathVariable int showtimeId) {
        return ApiResponse.ok(bookingService.getSeatMap(showtimeId));
    }

    @PostMapping("/showtimes/{showtimeId}/hold")
    @Operation(summary = "Chọn & giữ ghế trong 5 phút (tạo đơn HOLDING)")
    public ResponseEntity<ApiResponse<Booking>> hold(@PathVariable int showtimeId,
                                                     @Valid @RequestBody HoldSeatRequest req) {
        Booking b = bookingService.holdSeats(showtimeId, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.created(
                "Giữ ghế thành công. Vui lòng thanh toán trong " + BookingService.HOLD_MINUTES + " phút.", b));
    }

    @PostMapping("/bookings/{id}/pay")
    @Operation(summary = "Thanh toán thử nghiệm đơn đang giữ ghế")
    public ApiResponse<Booking> pay(@PathVariable int id) {
        return ApiResponse.ok("Thanh toán thành công", bookingService.pay(id));
    }

    @PostMapping("/bookings/{id}/cancel")
    @Operation(summary = "Hủy đơn đặt vé (trả ghế)")
    public ApiResponse<Booking> cancel(@PathVariable int id) {
        return ApiResponse.ok("Đã hủy đơn, ghế đã được trả lại", bookingService.cancel(id));
    }

    @GetMapping("/bookings/{id}")
    @Operation(summary = "Chi tiết đơn đặt vé (kèm danh sách vé, số giây giữ ghế còn lại)")
    public ApiResponse<Booking> getById(@PathVariable int id) {
        return ApiResponse.ok(bookingService.getById(id));
    }

    @GetMapping("/bookings")
    @Operation(summary = "Lịch sử đặt vé của khách hàng")
    public ApiResponse<List<Booking>> byCustomer(@RequestParam int customerId) {
        return ApiResponse.ok(bookingService.getByCustomer(customerId));
    }
}
