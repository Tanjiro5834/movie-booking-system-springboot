package com.nathaniel.movie_booking_system.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.nathaniel.movie_booking_system.dto.request.ScheduleRequest;
import com.nathaniel.movie_booking_system.dto.response.ScheduleResponse;
import com.nathaniel.movie_booking_system.entity.Movie;
import com.nathaniel.movie_booking_system.entity.Schedule;
import com.nathaniel.movie_booking_system.repository.BookingRepository;
import com.nathaniel.movie_booking_system.repository.MovieRepository;
import com.nathaniel.movie_booking_system.repository.ScheduleRepository;
import com.nathaniel.movie_booking_system.util.ObjectGetter;

import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ScheduleService {
    private final ScheduleRepository scheduleRepository;
    private final BookingRepository bookingRepository;
    private final MovieRepository movieRepository;

    public ScheduleResponse createSchedule(ScheduleRequest request) {
        if (request.getPrice() == null || request.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Schedule price must be a positive value.");
        }

        BigDecimal maxPrice = new BigDecimal("5000.00");
        if (request.getPrice().compareTo(maxPrice) > 0) {
            throw new IllegalArgumentException("Price exceeds the maximum allowed limit.");
        }

        Movie movie = movieRepository.findById(request.getMovieId())
                .orElseThrow(() -> new RuntimeException("Movie not found with ID: " + request.getMovieId()));

        Schedule schedule = Schedule.builder()
                .movie(movie)
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .price(request.getPrice())
                .active(true)
                .build();

        Schedule saved = scheduleRepository.save(schedule);
        return mapToResponse(saved);
    }

    @Transactional
    public ScheduleResponse updateSchedule(Long id, ScheduleRequest request) {
        Schedule schedule = checkSchedule(id);

        Movie movie = movieRepository.findById(request.getMovieId())
                .orElseThrow(() -> new RuntimeException("Movie not found with ID: " + request.getMovieId()));

        schedule.setMovie(movie);
        schedule.setStartTime(request.getStartTime());
        schedule.setEndTime(request.getEndTime());
        schedule.setPrice(request.getPrice());
        schedule.setActive(request.getActive());

        Schedule updated = scheduleRepository.save(schedule);
        return mapToResponse(updated);
    }

    public ScheduleResponse getScheduleById(Long id) {
        return mapToResponse(checkSchedule(id));
    }

    public List<ScheduleResponse> getAllSchedules() {
        return scheduleRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ScheduleResponse> getAllActiveSchedules() {
        return scheduleRepository.getAllActiveSchedules()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ScheduleResponse> getSchedulesByMovieId(Long movieId) {
        return scheduleRepository.getSchedulesByMovieId(movieId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ScheduleResponse> getSchedulesByDate(LocalDate date) {
        return scheduleRepository.getSchedulesByDate(date)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void deleteSchedule(Long id) {
        Schedule schedule = ObjectGetter.findByIdOrThrow(scheduleRepository, id, "Schedule");
        if (bookingRepository.existsByScheduleId(id)) {
            throw new IllegalStateException("Cannot delete schedule: It already has active bookings.");
        }
        scheduleRepository.delete(schedule);
    }

    public void activateSchedule(Long id) {
        Schedule schedule = ObjectGetter.findByIdOrThrow(scheduleRepository, id, "Schedule");
        schedule.setActive(true);
    }

    public void deactivateSchedule(Long id) {
        Schedule schedule = ObjectGetter.findByIdOrThrow(scheduleRepository, id, "Schedule");
        schedule.setActive(false);
    }

    private Schedule checkSchedule(Long id) {
        return scheduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Schedule not found"));
    }

    public ScheduleResponse mapToResponse(Schedule schedule) {
        return ScheduleResponse.builder()
                .id(schedule.getId())
                .movieId(schedule.getMovie().getId())
                .movieTitle(schedule.getMovie().getTitle())
                .startTime(schedule.getStartTime())
                .endTime(schedule.getEndTime())
                .price(schedule.getPrice())
                .active(schedule.isActive())
                .build();
    }
}