package com.nhom.cinema.dto;

import com.nhom.cinema.model.MovieStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

/** Dữ liệu client gửi lên khi thêm / sửa phim. */
public record MovieRequest(
        @NotBlank(message = "Tên phim không được để trống")
        @Size(max = 200, message = "Tên phim tối đa 200 ký tự")
        String title,

        String description,

        @Size(max = 100, message = "Tên đạo diễn tối đa 100 ký tự")
        String director,

        @NotNull(message = "Thời lượng phim là bắt buộc")
        @Positive(message = "Thời lượng phải > 0")
        @Max(value = 400, message = "Thời lượng tối đa 400 phút")
        Integer durationMin,

        @Pattern(regexp = "P|K|T13|T16|T18", message = "Phân loại độ tuổi phải là P, K, T13, T16 hoặc T18")
        String ageRating,

        LocalDate releaseDate,

        @Size(max = 500)
        String posterUrl,

        MovieStatus status,

        List<Integer> genreIds
) { }
