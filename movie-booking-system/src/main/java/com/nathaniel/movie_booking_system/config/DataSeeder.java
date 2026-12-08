package com.nathaniel.movie_booking_system.config;

import com.nathaniel.movie_booking_system.entity.Movie;
import com.nathaniel.movie_booking_system.entity.Schedule;
import com.nathaniel.movie_booking_system.entity.Seat;
import com.nathaniel.movie_booking_system.repository.MovieRepository;
import com.nathaniel.movie_booking_system.repository.ScheduleRepository;
import com.nathaniel.movie_booking_system.repository.SeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final MovieRepository movieRepository;
    private final ScheduleRepository scheduleRepository;
    private final SeatRepository seatRepository;

    @Override
    public void run(String... args) {
        seedSeats();
        seedMovies();
        seedSchedules();
    }

    private void seedSeats() {
        if (seatRepository.count() > 0)
            return;

        List<Seat> seats = new ArrayList<>();
        for (char row : "ABCDEFGHIJKL".toCharArray()) {
            int seatsInRow = switch (row) {
                case 'A' -> 13;
                case 'K' -> 23;
                case 'L' -> 29;
                default -> 17;
            };

            for (int number = 1; number <= seatsInRow; number++) {
                Seat seat = new Seat();
                seat.setRow(String.valueOf(row));
                seat.setNumber(number);
                seat.setActive(true);
                seats.add(seat);
            }
        }
        seatRepository.saveAll(seats);
    }

    private void seedMovies() {
        if (movieRepository.count() > 0)
            return;

        Movie movie = Movie.builder()
                .title("Avengers: Doomsday")
                .description("Heroes from across the multiverse unite against Doctor Doom.")
                .duration(Duration.ofMinutes(151))
                .genre("Sci-Fi")
                .releaseDate(LocalDate.of(2026, 12, 18))
                .rating("PG")
                .posterUrl("https://image.tmdb.org/t/p/original/tTMmREfhVd51CCg7GN73wL8cIoT.jpg")
                .active(true)
                .build();
        movieRepository.save(movie);
    }

    private void seedSchedules() {
        if (scheduleRepository.count() > 0)
            return;

        Movie movie = movieRepository.findAll().stream()
                .findFirst()
                .orElseThrow();
        LocalDateTime tomorrow = LocalDate.now().plusDays(1).atStartOfDay();

        scheduleRepository.saveAll(List.of(
                schedule(movie, tomorrow.withHour(14), "350.00"),
                schedule(movie, tomorrow.withHour(18).withMinute(30), "420.00")));
    }

    private Schedule schedule(Movie movie, LocalDateTime startTime, String price) {
        Schedule schedule = new Schedule();
        schedule.setMovie(movie);
        schedule.setStartTime(startTime);
        schedule.setEndTime(startTime.plus(movie.getDuration()));
        schedule.setPrice(new BigDecimal(price));
        schedule.setActive(true);
        return schedule;
    }
}