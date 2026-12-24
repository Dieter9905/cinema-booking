package com.nhom.cinema.controller;

import com.nhom.cinema.common.ApiResponse;
import com.nhom.cinema.dto.MovieRequest;
import com.nhom.cinema.model.Movie;
import com.nhom.cinema.model.MovieStatus;
import com.nhom.cinema.model.Showtime;
import com.nhom.cinema.service.MovieService;
import com.nhom.cinema.service.ShowtimeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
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
import java.util.Map;

@RestController
@RequestMapping("/api/movies")
@Tag(name = "1. Phim", description = "Quản lý danh mục phim")
public class MovieController {

    private final MovieService movieService;
    private final ShowtimeService showtimeService;

    public MovieController(MovieService movieService, ShowtimeService showtimeService) {
        this.movieService = movieService;
        this.showtimeService = showtimeService;
    }

    @GetMapping
    @Operation(summary = "Danh sách phim (tìm theo tên/đạo diễn, lọc theo trạng thái, thể loại)")
    public ApiResponse<List<Movie>> search(
            @Parameter(description = "Từ khóa trong tên phim hoặc đạo diễn") @RequestParam(required = false) String keyword,
            @RequestParam(required = false) MovieStatus status,
            @RequestParam(required = false) Integer genreId) {
        return ApiResponse.ok(movieService.search(keyword, status, genreId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Chi tiết 1 phim")
    public ApiResponse<Movie> getById(@PathVariable int id) {
        return ApiResponse.ok(movieService.getById(id));
    }

    @GetMapping("/{id}/showtimes")
    @Operation(summary = "Lịch chiếu của phim, gom nhóm theo ngày")
    public ApiResponse<Map<LocalDate, List<Showtime>>> schedule(
            @PathVariable int id,
            @Parameter(description = "true = chỉ lấy các suất chưa chiếu")
            @RequestParam(defaultValue = "true") boolean upcoming) {
        return ApiResponse.ok(showtimeService.getScheduleOfMovie(id, upcoming));
    }

    @PostMapping
    @Operation(summary = "Thêm phim mới")
    public ResponseEntity<ApiResponse<Movie>> create(@Valid @RequestBody MovieRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Thêm phim thành công", movieService.create(req)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật toàn bộ thông tin phim")
    public ApiResponse<Movie> update(@PathVariable int id, @Valid @RequestBody MovieRequest req) {
        return ApiResponse.ok("Cập nhật phim thành công", movieService.update(id, req));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Đổi trạng thái phim (COMING_SOON / NOW_SHOWING / STOPPED)")
    public ApiResponse<Movie> changeStatus(@PathVariable int id, @RequestParam MovieStatus status) {
        return ApiResponse.ok("Đã chuyển trạng thái phim sang " + status, movieService.changeStatus(id, status));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa phim (chỉ khi chưa có suất chiếu)")
    public ApiResponse<Void> delete(@PathVariable int id) {
        movieService.delete(id);
        return ApiResponse.ok("Đã xóa phim id = " + id, null);
    }
}
