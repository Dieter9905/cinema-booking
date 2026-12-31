package com.nhom.cinema.repository;

import com.nhom.cinema.exception.BusinessException;
import com.nhom.cinema.exception.DataAccessFailureException;
import com.nhom.cinema.model.Customer;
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
public class CustomerRepository {

    private static final String BASE_SELECT =
            "SELECT customer_id, full_name, email, phone, created_at FROM customer";

    private final DataSource dataSource;

    public CustomerRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public List<Customer> findAll() {
        List<Customer> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(BASE_SELECT + " ORDER BY customer_id");
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(mapRow(rs));
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn danh sách khách hàng", e);
        }
    }

    public Optional<Customer> findById(int id) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(BASE_SELECT + " WHERE customer_id = ?")) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapRow(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn khách hàng id = " + id, e);
        }
    }

    /** Tra cứu khách hàng theo email KÈM password_hash — chỉ dùng để xác thực đăng nhập. */
    public Optional<Customer> findByEmailForAuth(String email) {
        String sql = "SELECT customer_id, full_name, email, phone, password_hash, created_at "
                   + "FROM customer WHERE email = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return Optional.empty();
                Customer c = mapRow(rs);
                c.setPasswordHash(rs.getString("password_hash"));
                return Optional.of(c);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn khách hàng theo email", e);
        }
    }

    /** Tra cứu khách hàng theo email, KHÔNG gồm password_hash — dùng để xác định "khách đang đăng nhập là ai". */
    public Optional<Customer> findByEmail(String email) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(BASE_SELECT + " WHERE email = ?")) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapRow(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn khách hàng theo email", e);
        }
    }

    public int insert(Customer c, String passwordHash) {
        String sql = "INSERT INTO customer (full_name, email, phone, password_hash) VALUES (?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, c.getFullName());
            ps.setString(2, c.getEmail());
            ps.setString(3, c.getPhone());
            ps.setString(4, passwordHash);
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                keys.next();
                return keys.getInt(1);
            }
        } catch (SQLException e) {
            // SQLState 23xxx = vi phạm ràng buộc (ở đây là UNIQUE email/phone)
            if (e.getSQLState() != null && e.getSQLState().startsWith("23")) {
                throw new BusinessException("Email hoặc số điện thoại đã được đăng ký.");
            }
            throw new DataAccessFailureException("Lỗi thêm khách hàng", e);
        }
    }

    public void update(Customer c) {
        String sql = "UPDATE customer SET full_name = ?, email = ?, phone = ? WHERE customer_id = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, c.getFullName());
            ps.setString(2, c.getEmail());
            ps.setString(3, c.getPhone());
            ps.setInt(4, c.getId());
            ps.executeUpdate();
        } catch (SQLException e) {
            if (e.getSQLState() != null && e.getSQLState().startsWith("23")) {
                throw new BusinessException("Email hoặc số điện thoại đã được đăng ký.");
            }
            throw new DataAccessFailureException("Lỗi cập nhật khách hàng id = " + c.getId(), e);
        }
    }

    public void deleteById(int id) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement("DELETE FROM customer WHERE customer_id = ?")) {
            ps.setInt(1, id);
            ps.executeUpdate();
        } catch (SQLException e) {
            if (e.getSQLState() != null && e.getSQLState().startsWith("23")) {
                throw new BusinessException("Không thể xóa khách hàng đã có đơn đặt vé.");
            }
            throw new DataAccessFailureException("Lỗi xóa khách hàng id = " + id, e);
        }
    }

    private Customer mapRow(ResultSet rs) throws SQLException {
        Customer c = new Customer();
        c.setId(rs.getInt("customer_id"));
        c.setFullName(rs.getString("full_name"));
        c.setEmail(rs.getString("email"));
        c.setPhone(rs.getString("phone"));
        c.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        return c;
    }
}
