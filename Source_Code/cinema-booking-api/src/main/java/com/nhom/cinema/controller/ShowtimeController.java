package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.dto.ShowtimeRequest;
import com.nhom.cinema.model.Showtime;
import com.nhom.cinema.model.ShowtimeStatus;
import com.nhom.cinema.service.ShowtimeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/showtimes")
@Tag(name = "2. Suất chiếu", description = "Quản lý lịch chiếu / suất chiếu")
public class ShowtimeController {

    private final ShowtimeService showtimeService;

    public ShowtimeController(ShowtimeService showtimeService) {
        this.showtimeService = showtimeService;
    }

    @GetMapping
    @Operation(summary = "Danh sách suất chiếu (lọc theo phim, phòng, ngày, trạng thái)")
    public ApiResponse<List<Showtime>> search(
            @RequestParam(required = false) Integer movieId,
            @RequestParam(required = false) Integer roomId,
            @Parameter(description = "Ngày chiếu, định dạng yyyy-MM-dd")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) ShowtimeStatus status) {
        return ApiResponse.ok(showtimeService.search(movieId, roomId, date, status));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Chi tiết suất chiếu (kèm số ghế còn trống)")
    public ApiResponse<Showtime> getById(@PathVariable int id) {
        return ApiResponse.ok(showtimeService.getById(id));
    }

    @PostMapping
    @Operation(summary = "Tạo suất chiếu (tự tính giờ kết thúc, kiểm tra trùng lịch phòng)")
    public ResponseEntity<ApiResponse<Showtime>> create(@Valid @RequestBody ShowtimeRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Tạo suất chiếu thành công", showtimeService.create(req)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật suất chiếu")
    public ApiResponse<Showtime> update(@PathVariable int id, @Valid @RequestBody ShowtimeRequest req) {
        return ApiResponse.ok("Cập nhật suất chiếu thành công", showtimeService.update(id, req));
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Hủy suất chiếu")
    public ApiResponse<Showtime> cancel(@PathVariable int id) {
        return ApiResponse.ok("Đã hủy suất chiếu", showtimeService.cancel(id));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa suất chiếu (chỉ khi chưa có đơn đặt vé)")
    public ApiResponse<Void> delete(@PathVariable int id) {
        showtimeService.delete(id);
        return ApiResponse.ok("Đã xóa suất chiếu id = " + id, null);
    }
}
