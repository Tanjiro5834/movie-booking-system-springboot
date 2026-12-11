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
        seedSchedules();
    }

    private void seedSeats() {
        if (seatRepository.count() > 0) {
            return;
        }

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

    private void seedSchedules() {
        if (scheduleRepository.count() > 0) {
            return;
        }

        List<Movie> movies = movieRepository.findAll();
        if (movies.isEmpty()) {
            return;
        }

        LocalDateTime tomorrow = LocalDate.now().plusDays(1).atStartOfDay();
        List<Schedule> schedules = new ArrayList<>();

        for (int i = 0; i < movies.size(); i++) {
            Movie movie = movies.get(i);
            LocalDateTime firstShow = tomorrow.withHour(14).plusHours((i % 4) * 2L);
            LocalDateTime secondShow = tomorrow.withHour(18).withMinute(30);

            schedules.add(schedule(movie, firstShow, "350.00"));
            schedules.add(schedule(movie, secondShow, "420.00"));
        }

        scheduleRepository.saveAll(schedules);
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