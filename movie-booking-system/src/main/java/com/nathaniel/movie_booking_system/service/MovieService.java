package com.nathaniel.movie_booking_system.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.nathaniel.movie_booking_system.dto.request.MovieRequest;
import com.nathaniel.movie_booking_system.dto.response.MovieResponse;
import com.nathaniel.movie_booking_system.entity.Movie;
import com.nathaniel.movie_booking_system.repository.MovieRepository;
import com.nathaniel.movie_booking_system.repository.ScheduleRepository;
import com.nathaniel.movie_booking_system.util.ObjectGetter;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MovieService {
    private final MovieRepository movieRepository;
    private final ScheduleRepository scheduleRepository;

    public List<MovieResponse> getAllActiveMovies() {
        return movieRepository.findByActiveTrueOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<MovieResponse> getAllMovies() {
        return movieRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public MovieResponse createMovie(MovieRequest request) {
        if (movieRepository.existsByTitleIgnoreCase(request.getTitle())) {
            throw new IllegalStateException("Movie already exists");
        }

        Movie newMovie = new Movie();
        newMovie.setTitle(request.getTitle());
        newMovie.setDescription(request.getDescription());
        newMovie.setDuration(request.getDuration());
        newMovie.setGenre(request.getGenre());
        newMovie.setReleaseDate(request.getReleaseDate());
        newMovie.setRating(request.getRating());
        newMovie.setPosterUrl(request.getPosterUrl());
        newMovie.setActive(true);

        Movie saved = movieRepository.save(newMovie);
        return mapToResponse(saved);
    }

    @Transactional
    public MovieResponse updateMovie(Long id, MovieRequest request) {
        Movie movie = checkMovie(id);

        if (request.getTitle() != null && !request.getTitle().equalsIgnoreCase(movie.getTitle()) &&
                movieRepository.existsByTitleIgnoreCase(request.getTitle())) {
            throw new IllegalStateException("Movie with title '" + request.getTitle() + "' already exists");
        }

        movie.setTitle(request.getTitle());
        movie.setDescription(request.getDescription());
        movie.setDuration(request.getDuration());
        movie.setGenre(request.getGenre());
        movie.setReleaseDate(request.getReleaseDate());
        movie.setRating(request.getRating());
        movie.setPosterUrl(request.getPosterUrl());
        movie.setActive(request.getActive());

        if (request.getActive() != null)
            movie.setActive(request.getActive());

        Movie updated = movieRepository.save(movie);
        return mapToResponse(updated);
    }

    public MovieResponse getMovieById(Long id) {
        return mapToResponse(checkMovie(id));
    }

    @Transactional
    public void deleteMovie(Long id) {
        checkMovie(id);

        boolean hasSchedule = scheduleRepository.existsByMovieId(id);
        if (hasSchedule) {
            throw new IllegalStateException("Cannot delete movie: It has active schedules/bookings.");
        }

        movieRepository.deleteById(id);
    }

    @Transactional
    public void deactivateMovie(Long id) {
        Movie movie = checkMovie(id);
        movie.setActive(false);
        movieRepository.save(movie);
    }

    @Transactional
    public void activateMovie(Long id) {
        Movie movie = checkMovie(id);
        movie.setActive(true);
        movieRepository.save(movie);
    }

    private Movie checkMovie(Long id) {
        return ObjectGetter.findByIdOrThrow(movieRepository, id, "Movie");
    }

    private MovieResponse mapToResponse(Movie movie) {
        return MovieResponse.builder()
                .id(movie.getId())
                .title(movie.getTitle())
                .description(movie.getDescription())
                .duration(movie.getDuration())
                .genre(movie.getGenre())
                .releaseDate(movie.getReleaseDate())
                .rating(movie.getRating())
                .posterUrl(movie.getPosterUrl())
                .active(movie.isActive())
                .build();
    }
}