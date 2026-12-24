package com.nhom.cinema.repository;

import com.nhom.cinema.exception.DataAccessFailureException;
import com.nhom.cinema.model.Movie;
import com.nhom.cinema.model.MovieStatus;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.sql.Types;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Repository
public class MovieRepository {

    private static final String BASE_SELECT =
            "SELECT m.movie_id, m.title, m.description, m.director, m.duration_min, m.age_rating, "
          + "m.release_date, m.poster_url, m.status, m.created_at FROM movie m";

    private final DataSource dataSource;

    public MovieRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /**
     * Tìm kiếm phim với SQL ĐỘNG: chỉ thêm điều kiện WHERE khi tham số khác null.
     * Tất cả giá trị đều truyền qua PreparedStatement (chống SQL Injection).
     */
    public List<Movie> search(String keyword, MovieStatus status, Integer genreId) {
        StringBuilder sql = new StringBuilder(BASE_SELECT).append(" WHERE 1 = 1");
        List<Object> params = new ArrayList<>();

        if (keyword != null && !keyword.isBlank()) {
            // LOWER(...) để tìm không phân biệt hoa/thường trên cả PostgreSQL lẫn MySQL
            sql.append(" AND (LOWER(m.title) LIKE ? OR LOWER(m.director) LIKE ?)");
            String like = "%" + keyword.trim().toLowerCase() + "%";
            params.add(like);
            params.add(like);
        }
        if (status != null) {
            sql.append(" AND m.status = ?");
            params.add(status.name());
        }
        if (genreId != null) {
            sql.append(" AND EXISTS (SELECT 1 FROM movie_genre mg WHERE mg.movie_id = m.movie_id AND mg.genre_id = ?)");
            params.add(genreId);
        }
        sql.append(" ORDER BY m.release_date DESC, m.movie_id DESC");

        List<Movie> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(mapRow(rs));
            }
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn danh sách phim", e);
        }
    }

    public Optional<Movie> findById(int id) {
        String sql = BASE_SELECT + " WHERE m.movie_id = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(mapRow(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn phim id = " + id, e);
        }
    }

    /**
     * Thêm phim + gán thể loại trong cùng 1 JDBC Transaction:
     * nếu chèn movie_genre lỗi thì rollback, không để lại phim "mồ côi".
     */
    public Movie insert(Movie m, Set<Integer> genreIds) {
        String sql = "INSERT INTO movie (title, description, director, duration_min, age_rating, "
                   + "release_date, poster_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection()) {
            con.setAutoCommit(false);
            try {
                try (PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
                    bindMovie(ps, m);
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        keys.next();
                        m.setId(keys.getInt(1));
                    }
                }
                insertGenres(con, m.getId(), genreIds);
                con.commit();
                return m;
            } catch (SQLException e) {
                con.rollback();
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi thêm phim: " + e.getMessage(), e);
        }
    }

    /** Cập nhật phim + thay toàn bộ thể loại (xóa cũ, thêm mới) trong 1 transaction. */
    public void update(Movie m, Set<Integer> genreIds) {
        String sql = "UPDATE movie SET title = ?, description = ?, director = ?, duration_min = ?, "
                   + "age_rating = ?, release_date = ?, poster_url = ?, status = ? WHERE movie_id = ?";
        try (Connection con = dataSource.getConnection()) {
            con.setAutoCommit(false);
            try {
                try (PreparedStatement ps = con.prepareStatement(sql)) {
                    bindMovie(ps, m);
                    ps.setInt(9, m.getId());
                    ps.executeUpdate();
                }
                try (PreparedStatement del = con.prepareStatement("DELETE FROM movie_genre WHERE movie_id = ?")) {
                    del.setInt(1, m.getId());
                    del.executeUpdate();
                }
                insertGenres(con, m.getId(), genreIds);
                con.commit();
            } catch (SQLException e) {
                con.rollback();
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi cập nhật phim: " + e.getMessage(), e);
        }
    }

    public void updateStatus(int movieId, MovieStatus status) {
        String sql = "UPDATE movie SET status = ? WHERE movie_id = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, status.name());
            ps.setInt(2, movieId);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi cập nhật trạng thái phim", e);
        }
    }

    /** Xóa cứng phim (movie_genre tự xóa theo ON DELETE CASCADE). */
    public void delete(int movieId) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement("DELETE FROM movie WHERE movie_id = ?")) {
            ps.setInt(1, movieId);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi xóa phim", e);
        }
    }

    public int countShowtimes(int movieId) {
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT COUNT(*) FROM showtime WHERE movie_id = ?")) {
            ps.setInt(1, movieId);
            try (ResultSet rs = ps.executeQuery()) {
                rs.next();
                return rs.getInt(1);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi đếm suất chiếu của phim", e);
        }
    }

    // ------------------------------------------------------------------ helpers

    private void insertGenres(Connection con, int movieId, Set<Integer> genreIds) throws SQLException {
        if (genreIds == null || genreIds.isEmpty()) return;
        try (PreparedStatement ps = con.prepareStatement("INSERT INTO movie_genre (movie_id, genre_id) VALUES (?, ?)")) {
            for (Integer gid : new LinkedHashSet<>(genreIds)) {
                ps.setInt(1, movieId);
                ps.setInt(2, gid);
                ps.addBatch();                 // gom lệnh, gửi 1 lần (JDBC batch)
            }
            ps.executeBatch();
        }
    }

    private void bindMovie(PreparedStatement ps, Movie m) throws SQLException {
        ps.setString(1, m.getTitle());
        ps.setString(2, m.getDescription());
        ps.setString(3, m.getDirector());
        ps.setInt(4, m.getDurationMin());
        ps.setString(5, m.getAgeRating());
        if (m.getReleaseDate() != null) ps.setDate(6, Date.valueOf(m.getReleaseDate()));
        else ps.setNull(6, Types.DATE);
        ps.setString(7, m.getPosterUrl());
        ps.setString(8, m.getStatus().name());
    }

    private Movie mapRow(ResultSet rs) throws SQLException {
        Movie m = new Movie();
        m.setId(rs.getInt("movie_id"));
        m.setTitle(rs.getString("title"));
        m.setDescription(rs.getString("description"));
        m.setDirector(rs.getString("director"));
        m.setDurationMin(rs.getInt("duration_min"));
        m.setAgeRating(rs.getString("age_rating"));
        Date release = rs.getDate("release_date");
        m.setReleaseDate(release != null ? release.toLocalDate() : null);
        m.setPosterUrl(rs.getString("poster_url"));
        m.setStatus(MovieStatus.valueOf(rs.getString("status")));
        Timestamp created = rs.getTimestamp("created_at");
        m.setCreatedAt(created != null ? created.toLocalDateTime() : null);
        return m;
    }
}
