package com.nhom.cinema.repository;

import com.nhom.cinema.exception.DataAccessFailureException;
import com.nhom.cinema.model.Genre;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Repository
public class GenreRepository {

    private final DataSource dataSource;

    public GenreRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public List<Genre> findAll() {
        String sql = "SELECT genre_id, name FROM genre ORDER BY name";
        List<Genre> list = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(new Genre(rs.getInt("genre_id"), rs.getString("name")));
            }
            return list;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn danh sách thể loại", e);
        }
    }

    /** Đếm số id thể loại tồn tại trong CSDL (dùng để kiểm tra genreIds hợp lệ). */
    public int countExisting(Collection<Integer> ids) {
        if (ids == null || ids.isEmpty()) return 0;
        String placeholders = ids.stream().map(i -> "?").collect(Collectors.joining(","));
        String sql = "SELECT COUNT(*) FROM genre WHERE genre_id IN (" + placeholders + ")";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            int idx = 1;
            for (Integer id : ids) ps.setInt(idx++, id);
            try (ResultSet rs = ps.executeQuery()) {
                rs.next();
                return rs.getInt(1);
            }
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi kiểm tra thể loại", e);
        }
    }

    /**
     * Lấy thể loại của nhiều phim trong MỘT câu truy vấn (tránh lỗi N+1),
     * sau đó gom nhóm vào Map<movieId, List<Genre>>.
     */
    public Map<Integer, List<Genre>> findByMovieIds(Collection<Integer> movieIds) {
        if (movieIds == null || movieIds.isEmpty()) return Collections.emptyMap();
        String placeholders = movieIds.stream().map(i -> "?").collect(Collectors.joining(","));
        String sql = "SELECT mg.movie_id, g.genre_id, g.name "
                + "FROM movie_genre mg JOIN genre g ON g.genre_id = mg.genre_id "
                + "WHERE mg.movie_id IN (" + placeholders + ") ORDER BY g.name";
        Map<Integer, List<Genre>> result = new HashMap<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            int idx = 1;
            for (Integer id : movieIds) ps.setInt(idx++, id);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    result.computeIfAbsent(rs.getInt("movie_id"), k -> new ArrayList<>())
                          .add(new Genre(rs.getInt("genre_id"), rs.getString("name")));
                }
            }
            return result;
        } catch (SQLException e) {
            throw new DataAccessFailureException("Lỗi truy vấn thể loại của phim", e);
        }
    }
}
