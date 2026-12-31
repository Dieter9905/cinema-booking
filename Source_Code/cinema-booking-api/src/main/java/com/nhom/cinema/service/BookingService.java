package com.nhom.cinema.service;

import com.nhom.cinema.dto.HoldSeatRequest;
import com.nhom.cinema.dto.SeatMapResponse;
import com.nhom.cinema.exception.BusinessException;
import com.nhom.cinema.exception.InvalidSeatException;
import com.nhom.cinema.exception.ResourceNotFoundException;
import com.nhom.cinema.exception.SeatAlreadyTakenException;
import com.nhom.cinema.exception.SeatHoldExpiredException;
import com.nhom.cinema.model.Booking;
import com.nhom.cinema.model.BookingStatus;
import com.nhom.cinema.model.Room;
import com.nhom.cinema.model.SeatInfo;
import com.nhom.cinema.model.SeatStatus;
import com.nhom.cinema.model.Showtime;
import com.nhom.cinema.model.ShowtimeStatus;
import com.nhom.cinema.model.Ticket;
import com.nhom.cinema.repository.BookingRepository;
import com.nhom.cinema.repository.SeatRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class BookingService {

    /** Thời gian giữ ghế (phút) theo yêu cầu đề tài. */
    public static final int HOLD_MINUTES = 5;
    /** Không cho đặt vé khi suất chiếu còn dưới 10 phút nữa là bắt đầu. */
    private static final int CLOSE_BEFORE_START_MINUTES = 10;
    private static final DateTimeFormatter CODE_FMT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    /**
     * Khóa theo từng suất chiếu: 2 request giữ ghế CÙNG suất chiếu sẽ chạy tuần tự,
     * khác suất chiếu thì vẫn chạy song song. (ConcurrentHashMap an toàn đa luồng)
     */
    private final Map<Integer, Object> showtimeLocks = new ConcurrentHashMap<>();

    private final BookingRepository bookingRepository;
    private final SeatRepository seatRepository;
    private final ShowtimeService showtimeService;
    private final RoomService roomService;
    private final CustomerService customerService;

    public BookingService(BookingRepository bookingRepository, SeatRepository seatRepository,
                          ShowtimeService showtimeService, RoomService roomService,
                          CustomerService customerService) {
        this.bookingRepository = bookingRepository;
        this.seatRepository = seatRepository;
        this.showtimeService = showtimeService;
        this.roomService = roomService;
        this.customerService = customerService;
    }

    // ================================================================== SƠ ĐỒ GHẾ

    public SeatMapResponse getSeatMap(int showtimeId) {
        Showtime sh = showtimeService.getById(showtimeId);
        Room room = roomService.getById(sh.getRoomId());
        bookingRepository.expireOverdueHolds(LocalDateTime.now());

        List<SeatInfo> seats = seatRepository.findSeatsOfShowtime(showtimeId);

        // Mảng 2 chiều [hàng][cột]: hàng A -> index 0, ghế số 1 -> index 0
        SeatInfo[][] layout = new SeatInfo[room.getTotalRows()][room.getSeatsPerRow()];
        Map<String, SeatStatus> statusByCode = new LinkedHashMap<>();
        Map<SeatStatus, Integer> summary = new EnumMap<>(SeatStatus.class);
        Map<String, BigDecimal> priceByType = new TreeMap<>();
        for (SeatStatus st : SeatStatus.values()) summary.put(st, 0);

        for (SeatInfo s : seats) {
            int r = s.getRow() - 'A';
            int c = s.getNumber() - 1;
            if (r >= 0 && r < layout.length && c >= 0 && c < layout[r].length) layout[r][c] = s;
            statusByCode.put(s.getCode(), s.getStatus());
            summary.merge(s.getStatus(), 1, Integer::sum);
            priceByType.putIfAbsent(s.getSeatType(), s.getPrice());
        }

        return new SeatMapResponse(sh.getId(), sh.getMovieTitle(), sh.getRoomName(), sh.getScreenType(),
                sh.getStartTime(), sh.getBasePrice(), room.getTotalRows(), room.getSeatsPerRow(),
                priceByType, summary, statusByCode, layout);
    }

    // ================================================================== GIỮ GHẾ

    /**
     * Giữ ghế 5 phút.
     * Thuật toán kiểm tra xung đột ghế bằng Java Collection:
     *   1. Chuẩn hóa mã ghế -> LinkedHashSet (loại trùng, giữ thứ tự)
     *   2. Lấy trạng thái ghế hiện tại -> Map<mã ghế, SeatInfo>
     *   3. Mã không có trong Map          -> InvalidSeatException (400)
     *      Ghế INACTIVE                   -> InvalidSeatException (400)
     *      Ghế HOLDING / BOOKED           -> SeatAlreadyTakenException (409)
     *   4. Ghi xuống CSDL trong transaction; UNIQUE(showtime_id, seat_id) chặn
     *      trường hợp 2 server/2 luồng chèn cùng lúc.
     */
    public Booking holdSeats(int showtimeId, HoldSeatRequest req) {
        // customerId null = khách vãng lai bán tại quầy, không gắn tài khoản -> bỏ qua kiểm tra tồn tại.
        if (req.customerId() != null) customerService.getById(req.customerId());
        Showtime sh = showtimeService.getById(showtimeId);
        LocalDateTime now = LocalDateTime.now();

        if (sh.getStatus() != ShowtimeStatus.OPEN) {
            throw new BusinessException("Suất chiếu không mở bán (trạng thái " + sh.getStatus() + ").");
        }
        if (!now.isBefore(sh.getStartTime().minusMinutes(CLOSE_BEFORE_START_MINUTES))) {
            throw new BusinessException("Suất chiếu đã đóng bán vé (đóng trước giờ chiếu "
                    + CLOSE_BEFORE_START_MINUTES + " phút).");
        }

        // 1. Chuẩn hóa: " e5 " -> "E5", bỏ ghế trùng
        Set<String> requested = new LinkedHashSet<>();
        for (String code : req.seats()) {
            if (code != null && !code.isBlank()) requested.add(code.trim().toUpperCase());
        }
        if (requested.isEmpty()) throw new BusinessException("Phải chọn ít nhất 1 ghế.");

        Object lock = showtimeLocks.computeIfAbsent(showtimeId, k -> new Object());
        synchronized (lock) {
            bookingRepository.expireOverdueHolds(now);

            // 2. Map mã ghế -> thông tin ghế hiện tại
            Map<String, SeatInfo> seatByCode = new LinkedHashMap<>();
            for (SeatInfo s : seatRepository.findSeatsOfShowtime(showtimeId)) seatByCode.put(s.getCode(), s);

            // 3. Phân loại ghế yêu cầu
            List<String> notFound = new ArrayList<>();
            List<String> inactive = new ArrayList<>();
            List<String> taken = new ArrayList<>();
            List<SeatInfo> chosen = new ArrayList<>();
            for (String code : requested) {
                SeatInfo s = seatByCode.get(code);
                if (s == null) notFound.add(code);
                else if (s.getStatus() == SeatStatus.INACTIVE) inactive.add(code);
                else if (s.getStatus() != SeatStatus.AVAILABLE) taken.add(code);
                else chosen.add(s);
            }
            if (!notFound.isEmpty()) throw new InvalidSeatException("Không có ghế trong " + sh.getRoomName(), notFound);
            if (!inactive.isEmpty()) throw new InvalidSeatException("Ghế đang tạm ngưng sử dụng", inactive);
            if (!taken.isEmpty())    throw new SeatAlreadyTakenException(taken);

            // 4. Tính tổng tiền & ghi CSDL
            BigDecimal total = chosen.stream().map(SeatInfo::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
            String code = generateBookingCode(now);
            int bookingId = bookingRepository.createHold(code, req.customerId(), showtimeId, chosen,
                    total, now, now.plusMinutes(HOLD_MINUTES));
            return getById(bookingId);
        }
    }

    // ================================================================== THANH TOÁN / HỦY

    /** Thanh toán thử nghiệm: chỉ đơn HOLDING còn hạn mới được thanh toán. */
    public Booking pay(int bookingId) {
        Booking b = getById(bookingId);
        switch (b.getStatus()) {
            case PAID -> throw new BusinessException("Đơn " + b.getBookingCode() + " đã được thanh toán trước đó.");
            case CANCELLED -> throw new BusinessException("Đơn " + b.getBookingCode() + " đã bị hủy.");
            case EXPIRED -> throw new SeatHoldExpiredException(b.getBookingCode());
            default -> { }
        }
        LocalDateTime now = LocalDateTime.now();
        if (now.isAfter(b.getHoldExpiresAt())) {
            bookingRepository.releaseBooking(bookingId, BookingStatus.EXPIRED);
            throw new SeatHoldExpiredException(b.getBookingCode());
        }
        bookingRepository.markPaid(bookingId, now);
        return getById(bookingId);
    }

    /** Hủy đơn: đơn đang giữ thì hủy luôn; đơn đã thanh toán chỉ hủy được trước giờ chiếu. */
    public Booking cancel(int bookingId) {
        Booking b = getById(bookingId);
        if (b.getStatus() == BookingStatus.CANCELLED || b.getStatus() == BookingStatus.EXPIRED) {
            throw new BusinessException("Đơn " + b.getBookingCode() + " đã ở trạng thái " + b.getStatus() + ".");
        }
        if (b.getStatus() == BookingStatus.PAID && !LocalDateTime.now().isBefore(b.getStartTime())) {
            throw new BusinessException("Suất chiếu đã bắt đầu, không thể hủy vé đã thanh toán.");
        }
        bookingRepository.releaseBooking(bookingId, BookingStatus.CANCELLED);
        return getById(bookingId);
    }

    // ================================================================== SOÁT VÉ CỬA

    /** Danh sách vé của 1 suất chiếu cho màn hình soát vé tại cửa (nhân viên/quản trị). */
    public List<Ticket> getDoorList(int showtimeId) {
        showtimeService.getById(showtimeId);
        return bookingRepository.findTicketsOfShowtime(showtimeId);
    }

    /** Soát vé tại cửa: chỉ vé đã thanh toán (BOOKED) và chưa check-in mới hợp lệ. */
    public Ticket checkinTicket(int ticketId) {
        Ticket t = bookingRepository.findTicketById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("vé", ticketId));
        if (t.getCheckedInAt() != null) {
            throw new BusinessException("Vé đã được check-in trước đó");
        }
        if (!"BOOKED".equals(t.getStatus())) {
            throw new BusinessException("Chỉ check-in được vé đã thanh toán");
        }
        bookingRepository.checkinTicket(ticketId, LocalDateTime.now());
        return bookingRepository.findTicketById(ticketId).orElseThrow();
    }

    // ================================================================== TRA CỨU

    public Booking getById(int id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("đơn đặt vé", id));
    }

    public List<Booking> getByCustomer(int customerId) {
        customerService.getById(customerId);
        return bookingRepository.findByCustomer(customerId);
    }

    /** Gọi định kỳ từ HoldExpiryScheduler. */
    public int expireOverdueHolds() {
        return bookingRepository.expireOverdueHolds(LocalDateTime.now());
    }

    private String generateBookingCode(LocalDateTime now) {
        String code;
        do {
            code = "BK" + now.format(CODE_FMT) + ThreadLocalRandom.current().nextInt(100, 1000);
        } while (bookingRepository.existsCode(code));
        return code;
    }
}
