package com.nhom.cinema.service;

import com.nhom.cinema.dto.ShowtimeRequest;
import com.nhom.cinema.exception.BusinessException;
import com.nhom.cinema.exception.ResourceNotFoundException;
import com.nhom.cinema.exception.ShowtimeConflictException;
import com.nhom.cinema.model.Movie;
import com.nhom.cinema.model.MovieStatus;
import com.nhom.cinema.model.Room;
import com.nhom.cinema.model.Showtime;
import com.nhom.cinema.model.ShowtimeStatus;
import com.nhom.cinema.repository.ShowtimeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class ShowtimeService {

    /** Thời gian dọn phòng giữa 2 suất chiếu (phút). */
    public static final int CLEANING_MINUTES = 15;
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");

    private final ShowtimeRepository showtimeRepository;
    private final MovieService movieService;
    private final RoomService roomService;

    public ShowtimeService(ShowtimeRepository showtimeRepository, MovieService movieService, RoomService roomService) {
        this.showtimeRepository = showtimeRepository;
        this.movieService = movieService;
        this.roomService = roomService;
    }

    public List<Showtime> search(Integer movieId, Integer roomId, LocalDate date, ShowtimeStatus status) {
        return showtimeRepository.search(movieId, roomId, date, status);
    }

    public Showtime getById(int id) {
        return showtimeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("suất chiếu", id));
    }

    /**
     * Lịch chiếu của 1 phim, gom nhóm theo ngày.
     * TreeMap giữ các ngày theo thứ tự tăng dần -> client hiển thị dạng tab theo ngày.
     */
    public Map<LocalDate, List<Showtime>> getScheduleOfMovie(int movieId, boolean onlyUpcoming) {
        movieService.getById(movieId);
        LocalDateTime now = LocalDateTime.now();
        return showtimeRepository.search(movieId, null, null, ShowtimeStatus.OPEN).stream()
                .filter(s -> !onlyUpcoming || s.getStartTime().isAfter(now))
                .collect(Collectors.groupingBy(s -> s.getStartTime().toLocalDate(),
                        TreeMap::new, Collectors.toList()));
    }

    public Showtime create(ShowtimeRequest req) {
        Showtime s = buildAndValidate(req, null);
        int newId = showtimeRepository.insert(s);
        return getById(newId);
    }

    public Showtime update(int id, ShowtimeRequest req) {
        Showtime current = getById(id);
        Showtime s = buildAndValidate(req, id);

        // Đã có người đặt vé thì không cho đổi phim / phòng / giờ chiếu (tránh ảnh hưởng vé đã bán)
        if (showtimeRepository.countBookings(id) > 0) {
            boolean coreChanged = !Objects.equals(current.getMovieId(), s.getMovieId())
                    || !Objects.equals(current.getRoomId(), s.getRoomId())
                    || !current.getStartTime().equals(s.getStartTime());
            if (coreChanged) {
                throw new BusinessException("Suất chiếu đã có khách đặt vé, chỉ được sửa giá vé hoặc trạng thái.");
            }
        }
        s.setId(id);
        showtimeRepository.update(s);
        return getById(id);
    }

    public Showtime cancel(int id) {
        Showtime s = getById(id);
        if (s.getStatus() == ShowtimeStatus.FINISHED) {
            throw new BusinessException("Suất chiếu đã kết thúc, không thể hủy.");
        }
        showtimeRepository.updateStatus(id, ShowtimeStatus.CANCELLED);
        return getById(id);
    }

    public void delete(int id) {
        getById(id);
        if (showtimeRepository.countBookings(id) > 0) {
            throw new BusinessException("Suất chiếu đã có đơn đặt vé, không thể xóa. Hãy dùng chức năng hủy suất chiếu.");
        }
        showtimeRepository.delete(id);
    }

    // ------------------------------------------------------------------ nghiệp vụ kiểm tra

    /**
     * Kiểm tra dữ liệu & tính giờ kết thúc:
     *  1. Phim tồn tại và không ở trạng thái STOPPED
     *  2. Phòng tồn tại và đang hoạt động
     *  3. Giờ bắt đầu phải ở tương lai (khi tạo mới)
     *  4. Giờ bắt đầu không trước ngày khởi chiếu của phim
     *  5. endTime = startTime + thời lượng phim + 15 phút dọn phòng
     *  6. Không chồng giờ với suất chiếu khác trong cùng phòng
     */
    private Showtime buildAndValidate(ShowtimeRequest req, Integer excludeId) {
        Movie movie = movieService.getById(req.movieId());
        Room room = roomService.getById(req.roomId());

        if (movie.getStatus() == MovieStatus.STOPPED) {
            throw new BusinessException("Phim \"" + movie.getTitle() + "\" đã ngừng chiếu, không thể xếp suất.");
        }
        if (!Boolean.TRUE.equals(room.getActive())) {
            throw new BusinessException(room.getName() + " đang tạm ngưng hoạt động.");
        }
        if (excludeId == null && !req.startTime().isAfter(LocalDateTime.now())) {
            throw new BusinessException("Giờ bắt đầu phải ở tương lai.");
        }
        if (movie.getReleaseDate() != null && req.startTime().toLocalDate().isBefore(movie.getReleaseDate())) {
            throw new BusinessException("Không thể xếp suất chiếu trước ngày khởi chiếu " + movie.getReleaseDate() + ".");
        }

        LocalDateTime start = req.startTime().withSecond(0).withNano(0);
        LocalDateTime end = start.plusMinutes(movie.getDurationMin() + CLEANING_MINUTES);

        ShowtimeStatus status = req.status() != null ? req.status() : ShowtimeStatus.OPEN;
        if (status != ShowtimeStatus.CANCELLED) {
            List<Showtime> conflicts = showtimeRepository.findOverlapping(room.getId(), start, end, excludeId);
            if (!conflicts.isEmpty()) {
                Showtime c = conflicts.get(0);
                throw new ShowtimeConflictException(String.format(
                        "%s đã có suất \"%s\" từ %s đến %s, trùng với khung giờ %s - %s.",
                        room.getName(), c.getMovieTitle(), c.getStartTime().format(FMT),
                        c.getEndTime().format(FMT), start.format(FMT), end.format(FMT)));
            }
        }

        Showtime s = new Showtime();
        s.setMovieId(movie.getId());
        s.setRoomId(room.getId());
        s.setStartTime(start);
        s.setEndTime(end);
        s.setBasePrice(req.basePrice());
        s.setStatus(status);
        return s;
    }
}
