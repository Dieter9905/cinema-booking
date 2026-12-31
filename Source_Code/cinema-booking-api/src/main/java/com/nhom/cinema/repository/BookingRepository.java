package com.nhom.cinema.repository;

import com.nhom.cinema.exception.DataAccessFailureException;
import com.nhom.cinema.exception.SeatAlreadyTakenException;
import com.nhom.cinema.model.Booking;
import com.nhom.cinema.model.BookingStatus;
import com.nhom.cinema.model.SeatInfo;
import com.nhom.cinema.model.Ticket;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class BookingRepository {

    private static final String BASE_SELECT =
            "SELECT b.booking_id, b.booking_code, b.customer_id, c.full_name, b.showtime_id, m.title, "
          + "r.name AS room_name, sh.start_time, b.status, b.total_amount, b.created_at, "
          + "b.hold_expires_at, b.paid_at "
          + "FROM booking b "
          + "LEFT JOIN customer c ON c.customer_id = b.customer_id "
          + "JOIN showtime sh ON sh.showtime_id = b.showtime_id "
          + "JOIN movie m     ON m.movie_id = sh.movie_id "
          + "JOIN room r      ON r.room_id = sh.room_id";

    private final DataSource dataSource;

    public BookingRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /**
     * Tạo đơn giữ ghế trong 1 JDBC Transaction:
     *   1) INSERT booking (HOLDING, hết hạn sau 5 phút)
     *   2) INSERT từng ticket (batch)
     * Nếu 1 ghế đã bị người khác chèn trước (vi phạm UNIQUE(showtime_id, seat_id))
     * -> rollback toàn bộ, không giữ "nửa vời" một vài ghế.
     */
    public int createHold(String code, Integer customerId, int showtimeId, List<SeatInfo> seats,
                          BigDecimal total, LocalDateTime now, LocalDateTime expiresAt) {
        String insBooking = "INSERT INTO booking (booking_code, customer_id, showtime_id, status, total_amount, "
                          + "created_at, hold_expires_at) VALUES (?, ?, ?, 'HOLDING', ?, ?, ?)";
        String insTicket  = "INSERT INTO ticket (booking_id, showtime_id, seat_id, price, status) "
                          + "VALUES (?, ?, ?, ?, 'HOLDING')";
        try (Connection con = dataSource.getConnection()) {
            con.setAutoCommit(false);
            try {
                int bookingId;
                try (PreparedStatement ps = con.prepareStatement(insBooking, Statement.RETURN_GENERATED_KEYS)) {
                    ps.setString(1, code);
                    if (customerId != null) ps.setInt(2, customerId);
                    else ps.setNull(2, java.sql.Types.INTEGER);
                    ps.setInt(3, showtimeId);
                    ps.setBigDecimal(4, total);
                    ps.setTimestamp(5, Timestamp.valueOf(now));
                    ps.setTimestamp(6, Timestamp.valueOf(expiresAt));
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        keys.next();
                        bookingId = keys.getInt(1);
                    }
                }
                try (PreparedStatement ps = con.prepareStatement(insTicket)) {
                    for (SeatInfo s : seats) {
                        ps.setInt(1, bookingId);
                        ps.setInt(2, showtimeId);
                        ps.setInt(3, s.getSeatId());
                        ps.setBigDecimal(4, s.getPrice());
                        ps.addBatch();
                    }
                    ps.executeBatch();
                }
                con.commit();
                return bookingId;
            } catch (SQLException e) {
                con.rollback();
                if (isUniqueViolation(e)) {
                    throw new SeatAlreadyTakenException(seats.stream().map(SeatInfo::getCode).toList());
                }
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi tạo đơn giữ ghế: " + e.getMessage(), e);
        }
    }

    /** Thanh toán: booking -> PAID, toàn bộ vé -> BOOKED (1 transaction). */
    public void markPaid(int bookingId, LocalDateTime paidAt) {
        try (Connection con = dataSource.getConnection()) {
            con.setAutoCommit(false);
            try {
                try (PreparedStatement ps = con.prepareStatement(
                        "UPDATE booking SET status = 'PAID', paid_at = ? WHERE booking_id = ? AND status = 'HOLDING'")) {
                    ps.setTimestamp(1, Timestamp.valueOf(paidAt));
                    ps.setInt(2, bookingId);
                    ps.executeUpdate();
                }
                try (PreparedStatement ps = con.prepareStatement(
                        "UPDATE ticket SET status = 'BOOKED' WHERE booking_id = ?")) {
                    ps.setInt(1, bookingId);
                    ps.executeUpdate();
                }
                con.commit();
            } catch (SQLException e) {
                con.rollback();
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi thanh toán đơn", e);
        }
    }

    /** Hủy / hết hạn: xóa vé (trả ghế về Trống) và đổi trạng thái đơn (1 transaction). */
    public void releaseBooking(int bookingId, BookingStatus newStatus) {
        try (Connection con = dataSource.getConnection()) {
            con.setAutoCommit(false);
            try {
                try (PreparedStatement ps = con.prepareStatement("DELETE FROM ticket WHERE booking_id = ?")) {
                    ps.setInt(1, bookingId);
                    ps.executeUpdate();
                }
                try (PreparedStatement ps = con.prepareStatement("UPDATE booking SET status = ? WHERE booking_id = ?")) {
                    ps.setString(1, newStatus.name());
                    ps.setInt(2, bookingId);
                    ps.executeUpdate();
                }
                con.commit();
            } catch (SQLException e) {
                con.rollback();
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi trả ghế của đơn", e);
        }
    }

    /**
     * Dọn TẤT CẢ đơn giữ ghế đã quá hạn: xóa vé + chuyển đơn sang EXPIRED.
     * Gọi định kỳ bởi HoldExpiryScheduler và trước mỗi lần xem / giữ ghế.
     * @return số đơn đã hết hạn
     */
    public int expireOverdueHolds(LocalDateTime now) {
        Timestamp ts = Timestamp.valueOf(now);
        try (Connection con = dataSource.getConnection()) {
            con.setAutoCommit(false);
            try {
                try (PreparedStatement ps = con.prepareStatement(
                        "DELETE FROM ticket WHERE booking_id IN "
                      + "(SELECT booking_id FROM booking WHERE status = 'HOLDING' AND hold_expires_at < ?)")) {
                    ps.setTimestamp(1, ts);
                    ps.executeUpdate();
                }
                int count;
                try (PreparedStatement ps = con.prepareStatement(
                        "UPDATE booking SET status = 'EXPIRED' WHERE status = 'HOLDING' AND hold_expires_at < ?")) {
                    ps.setTimestamp(1, ts);
                    count = ps.executeUpdate();
                }
                con.commit();
                return count;
            } catch (SQLException e) {
                con.rollback();
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi dọn đơn giữ ghế quá hạn", e);
        }
    }

    public Optional<Booking> findById(int id) {
        List<Booking> list = query(BASE_SELECT + " WHERE b.booking_id = ?", id);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    public List<Booking> findByCustomer(int customerId) {
        return query(BASE_SELECT + " WHERE b.customer_id = ? ORDER BY b.created_at DESC", customerId);
    }

    /** Danh sách vé của 1 suất chiếu (mã ghế, khách, đơn, trạng thái, giờ check-in) -> màn hình soát vé cửa. */
    public List<Ticket> findTicketsOfShowtime(int showtimeId) {
        String sql = "SELECT t.ticket_id, t.booking_id, c.full_name AS customer_name, t.seat_id, "
                   + "s.seat_row, s.seat_number, st.code, t.price, t.status, t.checked_in_at "
                   + "FROM ticket t "
                   + "JOIN booking b   ON b.booking_id = t.booking_id "
                   + "LEFT JOIN customer c ON c.customer_id = b.customer_id "
                   + "JOIN seat s      ON s.seat_id = t.seat_id "
                   + "JOIN seat_type st ON st.seat_type_id = s.seat_type_id "
                   + "WHERE t.showtime_id = ? "
                   + "ORDER BY s.seat_row, s.seat_number";
        List<Ticket> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, showtimeId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(mapTicketWithBooking(rs));
            }
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn danh sách vé của suất chiếu", e);
        }
    }

    /** Lấy 1 vé theo id (kèm trạng thái) để service kiểm tra trước khi check-in. */
    public Optional<Ticket> findTicketById(int ticketId) {
        String sql = "SELECT t.ticket_id, t.booking_id, c.full_name AS customer_name, t.seat_id, "
                   + "s.seat_row, s.seat_number, st.code, t.price, t.status, t.checked_in_at "
                   + "FROM ticket t "
                   + "JOIN booking b   ON b.booking_id = t.booking_id "
                   + "LEFT JOIN customer c ON c.customer_id = b.customer_id "
                   + "JOIN seat s      ON s.seat_id = t.seat_id "
                   + "JOIN seat_type st ON st.seat_type_id = s.seat_type_id "
                   + "WHERE t.ticket_id = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, ticketId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapTicketWithBooking(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn vé id = " + ticketId, e);
        }
    }

    /**
     * Check-in vé tại cửa: chỉ cho phép khi vé đang BOOKED và chưa check-in trước đó.
     * @return true nếu vừa check-in thành công, false nếu vé không hợp lệ / đã check-in rồi
     */
    public boolean checkinTicket(int ticketId, LocalDateTime now) {
        String sql = "UPDATE ticket SET checked_in_at = ? "
                   + "WHERE ticket_id = ? AND status = 'BOOKED' AND checked_in_at IS NULL";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setTimestamp(1, Timestamp.valueOf(now));
            ps.setInt(2, ticketId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi check-in vé id = " + ticketId, e);
        }
    }

    private Ticket mapTicketWithBooking(ResultSet rs) throws SQLException {
        Ticket t = new Ticket();
        t.setId(rs.getInt("ticket_id"));
        t.setBookingId(rs.getInt("booking_id"));
        t.setCustomerName(rs.getString("customer_name"));
        t.setSeatId(rs.getInt("seat_id"));
        t.setSeatCode(rs.getString("seat_row") + rs.getInt("seat_number"));
        t.setSeatType(rs.getString("code"));
        t.setPrice(rs.getBigDecimal("price"));
        t.setStatus(rs.getString("status"));
        Timestamp checkedIn = rs.getTimestamp("checked_in_at");
        t.setCheckedInAt(checkedIn != null ? checkedIn.toLocalDateTime() : null);
        return t;
    }

    public boolean existsCode(String code) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT 1 FROM booking WHERE booking_code = ?")) {
            ps.setString(1, code);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi kiểm tra mã đơn", e);
        }
    }

    // ------------------------------------------------------------------ helpers

    private List<Booking> query(String sql, int param) {
        List<Booking> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection()) {
            try (PreparedStatement ps = con.prepareStatement(sql)) {
                ps.setInt(1, param);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) list.add(mapRow(rs));
                }
            }
            for (Booking b : list) b.setTickets(findTickets(con, b.getId()));
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn đơn đặt vé", e);
        }
    }

    private List<Ticket> findTickets(Connection con, int bookingId) throws SQLException {
        String sql = "SELECT t.ticket_id, t.seat_id, s.seat_row, s.seat_number, st.code, t.price, t.status "
                   + "FROM ticket t JOIN seat s ON s.seat_id = t.seat_id "
                   + "JOIN seat_type st ON st.seat_type_id = s.seat_type_id "
                   + "WHERE t.booking_id = ? ORDER BY s.seat_row, s.seat_number";
        List<Ticket> list = new ArrayList<>();
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, bookingId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Ticket t = new Ticket();
                    t.setId(rs.getInt("ticket_id"));
                    t.setSeatId(rs.getInt("seat_id"));
                    t.setSeatCode(rs.getString("seat_row") + rs.getInt("seat_number"));
                    t.setSeatType(rs.getString("code"));
                    t.setPrice(rs.getBigDecimal("price"));
                    t.setStatus(rs.getString("status"));
                    list.add(t);
                }
            }
        }
        return list;
    }

    private Booking mapRow(ResultSet rs) throws SQLException {
        Booking b = new Booking();
        b.setId(rs.getInt("booking_id"));
        b.setBookingCode(rs.getString("booking_code"));
        int customerId = rs.getInt("customer_id");
        b.setCustomerId(rs.wasNull() ? null : customerId);
        b.setCustomerName(rs.getString("full_name"));
        b.setShowtimeId(rs.getInt("showtime_id"));
        b.setMovieTitle(rs.getString("title"));
        b.setRoomName(rs.getString("room_name"));
        b.setStartTime(rs.getTimestamp("start_time").toLocalDateTime());
        b.setStatus(BookingStatus.valueOf(rs.getString("status")));
        b.setTotalAmount(rs.getBigDecimal("total_amount"));
        b.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        b.setHoldExpiresAt(rs.getTimestamp("hold_expires_at").toLocalDateTime());
        Timestamp paid = rs.getTimestamp("paid_at");
        b.setPaidAt(paid != null ? paid.toLocalDateTime() : null);
        return b;
    }

    /** SQLState 23505 (PostgreSQL) / 23000 (MySQL) = vi phạm ràng buộc UNIQUE. */
    private boolean isUniqueViolation(SQLException e) {
        for (Throwable t = e; t != null; t = t.getCause()) {
            if (t instanceof SQLException se && se.getSQLState() != null && se.getSQLState().startsWith("23")) {
                return true;
            }
        }
        // executeBatch có thể bọc lỗi gốc trong getNextException()
        SQLException next = e.getNextException();
        return next != null && next.getSQLState() != null && next.getSQLState().startsWith("23");
    }
}
