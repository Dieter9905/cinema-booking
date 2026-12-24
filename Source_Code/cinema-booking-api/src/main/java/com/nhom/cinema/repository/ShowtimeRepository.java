package com.nhom.cinema.repository;

import com.nhom.cinema.exception.DataAccessFailureException;
import com.nhom.cinema.model.Showtime;
import com.nhom.cinema.model.ShowtimeStatus;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class ShowtimeRepository {

    /** JOIN movie + room, đếm ghế của phòng và số vé đã bán/giữ của suất chiếu. */
    private static final String BASE_SELECT =
            "SELECT sh.showtime_id, sh.movie_id, m.title, sh.room_id, r.name AS room_name, r.screen_type, "
          + "sh.start_time, sh.end_time, sh.base_price, sh.status, "
          + "(SELECT COUNT(*) FROM seat s WHERE s.room_id = sh.room_id AND s.is_active = TRUE) AS total_seats, "
          + "(SELECT COUNT(*) FROM ticket t WHERE t.showtime_id = sh.showtime_id) AS sold_seats "
          + "FROM showtime sh "
          + "JOIN movie m ON m.movie_id = sh.movie_id "
          + "JOIN room r  ON r.room_id  = sh.room_id";

    private final DataSource dataSource;

    public ShowtimeRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /** Lọc suất chiếu theo phim / phòng / ngày / trạng thái (SQL động). */
    public List<Showtime> search(Integer movieId, Integer roomId, LocalDate date, ShowtimeStatus status) {
        StringBuilder sql = new StringBuilder(BASE_SELECT).append(" WHERE 1 = 1");
        List<Object> params = new ArrayList<>();
        if (movieId != null) { sql.append(" AND sh.movie_id = ?"); params.add(movieId); }
        if (roomId != null)  { sql.append(" AND sh.room_id = ?");  params.add(roomId); }
        if (date != null) {
            // [00:00 ngày đó, 00:00 ngày hôm sau) -> tận dụng được index trên start_time
            sql.append(" AND sh.start_time >= ? AND sh.start_time < ?");
            params.add(Timestamp.valueOf(date.atStartOfDay()));
            params.add(Timestamp.valueOf(date.plusDays(1).atStartOfDay()));
        }
        if (status != null)  { sql.append(" AND sh.status = ?");   params.add(status.name()); }
        sql.append(" ORDER BY sh.start_time, sh.room_id");

        List<Showtime> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) ps.setObject(i + 1, params.get(i));
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(mapRow(rs));
            }
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn danh sách suất chiếu", e);
        }
    }

    public Optional<Showtime> findById(int id) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(BASE_SELECT + " WHERE sh.showtime_id = ?")) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapRow(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn suất chiếu id = " + id, e);
        }
    }

    /**
     * Tìm các suất chiếu (chưa hủy) trong cùng phòng bị CHỒNG GIỜ với [start, end).
     * Hai khoảng [a1,a2) và [b1,b2) giao nhau  <=>  a1 < b2 AND b1 < a2.
     * excludeId dùng khi cập nhật (bỏ qua chính suất đang sửa).
     */
    public List<Showtime> findOverlapping(int roomId, LocalDateTime start, LocalDateTime end, Integer excludeId) {
        String sql = BASE_SELECT
                + " WHERE sh.room_id = ? AND sh.status <> 'CANCELLED'"
                + " AND sh.start_time < ? AND sh.end_time > ?"
                + (excludeId != null ? " AND sh.showtime_id <> ?" : "");
        List<Showtime> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, roomId);
            ps.setTimestamp(2, Timestamp.valueOf(end));
            ps.setTimestamp(3, Timestamp.valueOf(start));
            if (excludeId != null) ps.setInt(4, excludeId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(mapRow(rs));
            }
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi kiểm tra trùng lịch phòng", e);
        }
    }

    public int insert(Showtime s) {
        String sql = "INSERT INTO showtime (movie_id, room_id, start_time, end_time, base_price, status) "
                   + "VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            bind(ps, s);
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                keys.next();
                return keys.getInt(1);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi thêm suất chiếu: " + e.getMessage(), e);
        }
    }

    public void update(Showtime s) {
        String sql = "UPDATE showtime SET movie_id = ?, room_id = ?, start_time = ?, end_time = ?, "
                   + "base_price = ?, status = ? WHERE showtime_id = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            bind(ps, s);
            ps.setInt(7, s.getId());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi cập nhật suất chiếu: " + e.getMessage(), e);
        }
    }

    public void updateStatus(int id, ShowtimeStatus status) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement("UPDATE showtime SET status = ? WHERE showtime_id = ?")) {
            ps.setString(1, status.name());
            ps.setInt(2, id);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi cập nhật trạng thái suất chiếu", e);
        }
    }

    public void delete(int id) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement("DELETE FROM showtime WHERE showtime_id = ?")) {
            ps.setInt(1, id);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi xóa suất chiếu", e);
        }
    }

    /** Số booking (mọi trạng thái) gắn với suất chiếu -> có thì không cho xóa cứng. */
    public int countBookings(int showtimeId) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT COUNT(*) FROM booking WHERE showtime_id = ?")) {
            ps.setInt(1, showtimeId);
            try (ResultSet rs = ps.executeQuery()) {
                rs.next();
                return rs.getInt(1);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi đếm đơn đặt vé của suất chiếu", e);
        }
    }

    private void bind(PreparedStatement ps, Showtime s) throws SQLException {
        ps.setInt(1, s.getMovieId());
        ps.setInt(2, s.getRoomId());
        ps.setTimestamp(3, Timestamp.valueOf(s.getStartTime()));
        ps.setTimestamp(4, Timestamp.valueOf(s.getEndTime()));
        ps.setBigDecimal(5, s.getBasePrice());
        ps.setString(6, s.getStatus().name());
    }

    private Showtime mapRow(ResultSet rs) throws SQLException {
        Showtime s = new Showtime();
        s.setId(rs.getInt("showtime_id"));
        s.setMovieId(rs.getInt("movie_id"));
        s.setMovieTitle(rs.getString("title"));
        s.setRoomId(rs.getInt("room_id"));
        s.setRoomName(rs.getString("room_name"));
        s.setScreenType(rs.getString("screen_type"));
        s.setStartTime(rs.getTimestamp("start_time").toLocalDateTime());
        s.setEndTime(rs.getTimestamp("end_time").toLocalDateTime());
        s.setBasePrice(rs.getBigDecimal("base_price"));
        s.setStatus(ShowtimeStatus.valueOf(rs.getString("status")));
        s.setTotalSeats(rs.getInt("total_seats"));
        s.setSoldSeats(rs.getInt("sold_seats"));
        return s;
    }
}
