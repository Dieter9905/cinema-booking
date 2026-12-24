package com.nhom.cinema.service;

import com.nhom.cinema.dto.MovieRequest;
import com.nhom.cinema.exception.BusinessException;
import com.nhom.cinema.exception.ResourceNotFoundException;
import com.nhom.cinema.model.Genre;
import com.nhom.cinema.model.Movie;
import com.nhom.cinema.model.MovieStatus;
import com.nhom.cinema.repository.GenreRepository;
import com.nhom.cinema.repository.MovieRepository;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class MovieService {

    private final MovieRepository movieRepository;
    private final GenreRepository genreRepository;

    public MovieService(MovieRepository movieRepository, GenreRepository genreRepository) {
        this.movieRepository = movieRepository;
        this.genreRepository = genreRepository;
    }

    public List<Movie> search(String keyword, MovieStatus status, Integer genreId) {
        List<Movie> movies = movieRepository.search(keyword, status, genreId);
        attachGenres(movies);
        return movies;
    }

    public Movie getById(int id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("phim", id));
        attachGenres(List.of(movie));
        return movie;
    }

    public Movie create(MovieRequest req) {
        Set<Integer> genreIds = validateGenres(req.genreIds());
        Movie movie = toModel(req);
        movieRepository.insert(movie, genreIds);
        return getById(movie.getId());
    }

    public Movie update(int id, MovieRequest req) {
        getById(id); // ném 404 nếu không tồn tại
        Set<Integer> genreIds = validateGenres(req.genreIds());
        Movie movie = toModel(req);
        movie.setId(id);
        movieRepository.update(movie, genreIds);
        return getById(id);
    }

    public Movie changeStatus(int id, MovieStatus status) {
        getById(id);
        movieRepository.updateStatus(id, status);
        return getById(id);
    }

    /** Chỉ cho xóa cứng phim chưa có suất chiếu nào; ngược lại yêu cầu chuyển sang STOPPED. */
    public void delete(int id) {
        getById(id);
        int count = movieRepository.countShowtimes(id);
        if (count > 0) {
            throw new BusinessException("Phim đã có " + count
                    + " suất chiếu, không thể xóa. Hãy chuyển trạng thái phim sang STOPPED.");
        }
        movieRepository.delete(id);
    }

    // ------------------------------------------------------------------ helpers

    /** Loại trùng genreIds bằng Set và kiểm tra tất cả đều tồn tại trong CSDL. */
    private Set<Integer> validateGenres(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) return Collections.emptySet();
        Set<Integer> unique = new LinkedHashSet<>(ids);
        if (genreRepository.countExisting(unique) != unique.size()) {
            throw new BusinessException("Danh sách genreIds có thể loại không tồn tại: " + unique);
        }
        return unique;
    }

    private void attachGenres(List<Movie> movies) {
        if (movies.isEmpty()) return;
        Map<Integer, List<Genre>> genreMap =
                genreRepository.findByMovieIds(movies.stream().map(Movie::getId).toList());
        movies.forEach(m -> m.setGenres(genreMap.getOrDefault(m.getId(), List.of())));
    }

    private Movie toModel(MovieRequest req) {
        Movie m = new Movie();
        m.setTitle(req.title().trim());
        m.setDescription(req.description());
        m.setDirector(req.director());
        m.setDurationMin(req.durationMin());
        m.setAgeRating(req.ageRating() != null ? req.ageRating() : "P");
        m.setReleaseDate(req.releaseDate());
        m.setPosterUrl(req.posterUrl());
        m.setStatus(req.status() != null ? req.status() : MovieStatus.COMING_SOON);
        return m;
    }
}
