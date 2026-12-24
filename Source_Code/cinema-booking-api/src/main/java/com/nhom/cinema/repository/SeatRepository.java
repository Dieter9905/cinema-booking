package com.nhom.cinema.repository;

import com.nhom.cinema.exception.DataAccessFailureException;
import com.nhom.cinema.model.SeatInfo;
import com.nhom.cinema.model.SeatStatus;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

@Repository
public class SeatRepository {

    private final DataSource dataSource;

    public SeatRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /**
     * Toàn bộ ghế của phòng chiếu kèm trạng thái theo suất chiếu:
     *  - LEFT JOIN ticket: có vé -> HOLDING/BOOKED, không có vé -> AVAILABLE
     *  - giá ghế = giá gốc suất chiếu + phụ thu loại ghế
     */
    public List<SeatInfo> findSeatsOfShowtime(int showtimeId) {
        String sql = "SELECT s.seat_id, s.seat_row, s.seat_number, s.is_active, "
                + "st.code AS type_code, st.name AS type_name, (sh.base_price + st.surcharge) AS price, "
                + "t.status AS ticket_status "
                + "FROM showtime sh "
                + "JOIN seat s       ON s.room_id = sh.room_id "
                + "JOIN seat_type st ON st.seat_type_id = s.seat_type_id "
                + "LEFT JOIN ticket t ON t.showtime_id = sh.showtime_id AND t.seat_id = s.seat_id "
                + "WHERE sh.showtime_id = ? "
                + "ORDER BY s.seat_row, s.seat_number";
        List<SeatInfo> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, showtimeId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    SeatInfo s = new SeatInfo();
                    s.setSeatId(rs.getInt("seat_id"));
                    s.setRow(rs.getString("seat_row").charAt(0));
                    s.setNumber(rs.getInt("seat_number"));
                    s.setCode(s.getRow() + String.valueOf(s.getNumber()));
                    s.setSeatType(rs.getString("type_code"));
                    s.setSeatTypeName(rs.getString("type_name"));
                    s.setPrice(rs.getBigDecimal("price"));
                    String ticketStatus = rs.getString("ticket_status");
                    if (!rs.getBoolean("is_active")) s.setStatus(SeatStatus.INACTIVE);
                    else if (ticketStatus == null)   s.setStatus(SeatStatus.AVAILABLE);
                    else                             s.setStatus(SeatStatus.valueOf(ticketStatus));
                    list.add(s);
                }
            }
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn sơ đồ ghế", e);
        }
    }
}
