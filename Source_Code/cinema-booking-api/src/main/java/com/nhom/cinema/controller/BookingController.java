package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.dto.HoldSeatRequest;
import com.nhom.cinema.dto.SeatMapResponse;
import com.nhom.cinema.exception.BusinessException;
import com.nhom.cinema.model.Booking;
import com.nhom.cinema.service.BookingService;
import com.nhom.cinema.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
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
    private final CustomerService customerService;

    public BookingController(BookingService bookingService, CustomerService customerService) {
        this.bookingService = bookingService;
        this.customerService = customerService;
    }

    @GetMapping("/showtimes/{showtimeId}/seats")
    @Operation(summary = "Sơ đồ ghế của suất chiếu (mảng 2 chiều + trạng thái + giá từng loại ghế)")
    public ApiResponse<SeatMapResponse> seatMap(@PathVariable int showtimeId) {
        return ApiResponse.ok(bookingService.getSeatMap(showtimeId));
    }

    @PostMapping("/showtimes/{showtimeId}/hold")
    @Operation(summary = "Chọn & giữ ghế trong 5 phút (tạo đơn HOLDING). Khách hàng tự đặt cho mình; "
            + "nhân viên/quản trị đặt hộ phải truyền customerId.")
    public ResponseEntity<ApiResponse<Booking>> hold(@PathVariable int showtimeId,
                                                     @Valid @RequestBody HoldSeatRequest req,
                                                     Authentication authentication) {
        Integer ownCustomerId = resolveCustomerId(authentication);
        HoldSeatRequest effective;
        if (ownCustomerId != null) {
            // Khách hàng: luôn đặt cho chính mình, bỏ qua / ghi đè customerId mà client gửi lên.
            effective = new HoldSeatRequest(ownCustomerId, req.seats());
        } else {
            // Nhân viên/quản trị đặt hộ: bắt buộc chỉ định khách hàng.
            if (req.customerId() == null) throw new BusinessException("Vui lòng chọn khách hàng");
            effective = req;
        }
        Booking b = bookingService.holdSeats(showtimeId, effective);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.created(
                "Giữ ghế thành công. Vui lòng thanh toán trong " + BookingService.HOLD_MINUTES + " phút.", b));
    }

    @PostMapping("/bookings/{id}/pay")
    @Operation(summary = "Thanh toán thử nghiệm đơn đang giữ ghế")
    public ApiResponse<Booking> pay(@PathVariable int id, Authentication authentication) {
        requireOwnBookingOrStaff(id, authentication);
        return ApiResponse.ok("Thanh toán thành công", bookingService.pay(id));
    }

    @PostMapping("/bookings/{id}/cancel")
    @Operation(summary = "Hủy đơn đặt vé (trả ghế)")
    public ApiResponse<Booking> cancel(@PathVariable int id, Authentication authentication) {
        requireOwnBookingOrStaff(id, authentication);
        return ApiResponse.ok("Đã hủy đơn, ghế đã được trả lại", bookingService.cancel(id));
    }

    @GetMapping("/bookings/{id}")
    @Operation(summary = "Chi tiết đơn đặt vé (kèm danh sách vé, số giây giữ ghế còn lại)")
    public ApiResponse<Booking> getById(@PathVariable int id, Authentication authentication) {
        Booking b = requireOwnBookingOrStaff(id, authentication);
        return ApiResponse.ok(b);
    }

    @GetMapping("/bookings")
    @Operation(summary = "Lịch sử đặt vé của khách hàng")
    public ApiResponse<List<Booking>> byCustomer(@RequestParam(required = false) Integer customerId,
                                                  Authentication authentication) {
        Integer ownCustomerId = resolveCustomerId(authentication);
        int effectiveId;
        if (ownCustomerId != null) {
            effectiveId = ownCustomerId; // khách hàng: luôn xem lịch sử của chính mình
        } else {
            if (customerId == null) throw new BusinessException("Thiếu tham số bắt buộc: customerId");
            effectiveId = customerId;
        }
        return ApiResponse.ok(bookingService.getByCustomer(effectiveId));
    }

    // ------------------------------------------------------------------ helpers

    /** Nếu người gọi là CUSTOMER -> id khách hàng của chính họ; STAFF/ADMIN -> null (tự cung cấp customerId). */
    private Integer resolveCustomerId(Authentication authentication) {
        boolean isCustomer = authentication != null && authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch("ROLE_CUSTOMER"::equals);
        if (!isCustomer) return null;
        return customerService.findByEmail(authentication.getName()).getId();
    }

    /** Lấy đơn, và nếu người gọi là CUSTOMER thì phải là chủ đơn, ngược lại 403. STAFF/ADMIN thao tác trên mọi đơn. */
    private Booking requireOwnBookingOrStaff(int bookingId, Authentication authentication) {
        Booking b = bookingService.getById(bookingId);
        Integer ownCustomerId = resolveCustomerId(authentication);
        if (ownCustomerId != null && !ownCustomerId.equals(b.getCustomerId())) {
            throw new AccessDeniedException("Bạn không có quyền thao tác trên đơn này");
        }
        return b;
    }
}
