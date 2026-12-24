package com.nhom.cinema.repository;

import com.nhom.cinema.exception.DataAccessFailureException;
import com.nhom.cinema.model.AdminAccount;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Optional;

@Repository
public class AdminAccountRepository {

    private final DataSource dataSource;

    public AdminAccountRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public Optional<AdminAccount> findByUsername(String username) {
        String sql = "SELECT admin_id, username, password_hash, full_name, created_at " +
                "FROM admin_account WHERE username = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, username);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return Optional.empty();
                AdminAccount acc = new AdminAccount();
                acc.setId(rs.getInt("admin_id"));
                acc.setUsername(rs.getString("username"));
                acc.setPasswordHash(rs.getString("password_hash"));
                acc.setFullName(rs.getString("full_name"));
                return Optional.of(acc);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn tài khoản quản trị", e);
        }
    }
}
