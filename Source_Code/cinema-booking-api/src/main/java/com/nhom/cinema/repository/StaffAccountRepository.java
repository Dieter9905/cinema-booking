package com.nhom.cinema.repository;

import com.nhom.cinema.exception.BusinessException;
import com.nhom.cinema.exception.DataAccessFailureException;
import com.nhom.cinema.model.StaffAccount;
import com.nhom.cinema.model.StaffRole;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class StaffAccountRepository {

    private static final String BASE_SELECT =
            "SELECT staff_id, username, password_hash, full_name, role, created_at FROM staff_account";

    private final DataSource dataSource;

    public StaffAccountRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public Optional<StaffAccount> findByUsername(String username) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(BASE_SELECT + " WHERE username = ?")) {
            ps.setString(1, username);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapRow(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn tài khoản nhân viên", e);
        }
    }

    public List<StaffAccount> findAll() {
        List<StaffAccount> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(BASE_SELECT + " ORDER BY staff_id");
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(mapRow(rs));
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn danh sách tài khoản nhân viên", e);
        }
    }

    public int insert(StaffAccount acc, String passwordHash) {
        String sql = "INSERT INTO staff_account (username, password_hash, full_name, role) VALUES (?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, acc.getUsername());
            ps.setString(2, passwordHash);
            ps.setString(3, acc.getFullName());
            ps.setString(4, acc.getRole().name());
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                keys.next();
                return keys.getInt(1);
            }
        } catch (SQLException e) {
            // SQLState 23xxx = vi phạm ràng buộc (ở đây là UNIQUE username)
            if (e.getSQLState() != null && e.getSQLState().startsWith("23")) {
                throw new BusinessException("Tên đăng nhập đã tồn tại");
            }
            throw new DataAccessFailureException("Lỗi thêm tài khoản nhân viên", e);
        }
    }

    public void deleteById(int id) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement("DELETE FROM staff_account WHERE staff_id = ?")) {
            ps.setInt(1, id);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi xóa tài khoản nhân viên", e);
        }
    }

    private StaffAccount mapRow(ResultSet rs) throws SQLException {
        StaffAccount acc = new StaffAccount();
        acc.setId(rs.getInt("staff_id"));
        acc.setUsername(rs.getString("username"));
        acc.setPasswordHash(rs.getString("password_hash"));
        acc.setFullName(rs.getString("full_name"));
        acc.setRole(StaffRole.valueOf(rs.getString("role")));
        acc.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        return acc;
    }
}
