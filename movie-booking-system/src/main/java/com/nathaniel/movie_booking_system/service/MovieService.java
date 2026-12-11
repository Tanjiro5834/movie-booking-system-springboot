package com.nathaniel.movie_booking_system.service;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.nathaniel.movie_booking_system.dto.request.MovieRequest;
import com.nathaniel.movie_booking_system.dto.response.MovieResponse;
import com.nathaniel.movie_booking_system.entity.Movie;
import com.nathaniel.movie_booking_system.entity.MovieCast;
import com.nathaniel.movie_booking_system.repository.MovieRepository;
import com.nathaniel.movie_booking_system.repository.ScheduleRepository;
import com.nathaniel.movie_booking_system.util.ObjectGetter;

import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MovieService {
    private final MovieRepository movieRepository;
    private final ScheduleRepository scheduleRepository;

    @Transactional(readOnly = true)
    public List<MovieResponse> getAllActiveMovies() {
        return movieRepository.findByActiveTrueOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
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
        newMovie.setScoreRating(request.getScoreRating());
        newMovie.setTrailerUrl(request.getTrailerUrl());
        newMovie.setPosterUrl(request.getPosterUrl());
        newMovie.setActive(request.getActive() != null ? request.getActive() : true);

        syncMovieCasts(newMovie, request.getCasts());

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
        movie.setScoreRating(request.getScoreRating());
        movie.setTrailerUrl(request.getTrailerUrl());
        movie.setPosterUrl(request.getPosterUrl());

        if (request.getActive() != null) {
            movie.setActive(request.getActive());
        }

        syncMovieCasts(movie, request.getCasts());

        Movie updated = movieRepository.save(movie);
        return mapToResponse(updated);
    }

    @Transactional(readOnly = true)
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

    private void syncMovieCasts(Movie movie, List<MovieRequest.CastRequest> castRequests) {
        movie.getCasts().clear();

        if (castRequests == null || castRequests.isEmpty()) {
            return;
        }

        int index = 0;
        for (MovieRequest.CastRequest item : castRequests) {
            if (item == null)
                continue;

            String actorName = item.getActorName() != null ? item.getActorName().trim() : "";
            String characterRole = item.getCharacterRole() != null ? item.getCharacterRole().trim() : "";

            if (actorName.isEmpty() || characterRole.isEmpty())
                continue;

            String photoUrl = item.getPhotoUrl() != null && !item.getPhotoUrl().trim().isEmpty()
                    ? item.getPhotoUrl().trim()
                    : null;

            Integer order = item.getDisplayOrder() != null ? item.getDisplayOrder() : index;

            MovieCast cast = MovieCast.builder()
                    .actorName(actorName)
                    .characterRole(characterRole)
                    .photoUrl(photoUrl)
                    .displayOrder(order)
                    .movie(movie)
                    .build();

            movie.getCasts().add(cast);
            index++;
        }
    }

    private MovieResponse mapToResponse(Movie movie) {
        List<MovieResponse.CastResponse> castResponses = movie.getCasts() == null
                ? Collections.emptyList()
                : movie.getCasts().stream()
                        .map(cast -> MovieResponse.CastResponse.builder()
                                .id(cast.getId())
                                .actorName(cast.getActorName())
                                .characterRole(cast.getCharacterRole())
                                .photoUrl(cast.getPhotoUrl())
                                .displayOrder(cast.getDisplayOrder())
                                .build())
                        .collect(Collectors.toList());

        return MovieResponse.builder()
                .id(movie.getId())
                .title(movie.getTitle())
                .description(movie.getDescription())
                .duration(movie.getDuration())
                .genre(movie.getGenre())
                .releaseDate(movie.getReleaseDate())
                .rating(movie.getRating())
                .scoreRating(movie.getScoreRating())
                .trailerUrl(movie.getTrailerUrl())
                .posterUrl(movie.getPosterUrl())
                .active(movie.isActive())
                .casts(castResponses)
                .build();
    }
}