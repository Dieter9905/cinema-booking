package com.nhom.cinema.repository;

import com.nhom.cinema.exception.DataAccessFailureException;
import com.nhom.cinema.model.Room;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class RoomRepository {

    private static final String BASE_SELECT =
            "SELECT r.room_id, r.name, r.screen_type, r.total_rows, r.seats_per_row, r.is_active, "
          + "(SELECT COUNT(*) FROM seat s WHERE s.room_id = r.room_id AND s.is_active = TRUE) AS total_seats "
          + "FROM room r";

    private final DataSource dataSource;

    public RoomRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public List<Room> findAll() {
        List<Room> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(BASE_SELECT + " ORDER BY r.room_id");
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(mapRow(rs));
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn danh sách phòng chiếu", e);
        }
    }

    public Optional<Room> findById(int id) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(BASE_SELECT + " WHERE r.room_id = ?")) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapRow(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn phòng chiếu id = " + id, e);
        }
    }

    private Room mapRow(ResultSet rs) throws SQLException {
        Room r = new Room();
        r.setId(rs.getInt("room_id"));
        r.setName(rs.getString("name"));
        r.setScreenType(rs.getString("screen_type"));
        r.setTotalRows(rs.getInt("total_rows"));
        r.setSeatsPerRow(rs.getInt("seats_per_row"));
        r.setActive(rs.getBoolean("is_active"));
        r.setTotalSeats(rs.getInt("total_seats"));
        return r;
    }
}
