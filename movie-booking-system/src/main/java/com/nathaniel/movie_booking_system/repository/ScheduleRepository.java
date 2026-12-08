package com.nathaniel.movie_booking_system.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.nathaniel.movie_booking_system.entity.Schedule;

import jakarta.persistence.LockModeType;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    boolean existsByMovieId(Long id);

    @Query("SELECT s FROM Schedule s WHERE s.active = true ORDER BY s.id DESC")
    List<Schedule> getAllActiveSchedules();

    List<Schedule> getSchedulesByMovieId(Long id);

    @Query("SELECT s FROM Schedule s WHERE FUNCTION('DATE', s.startTime) = :date")
    List<Schedule> getSchedulesByDate(LocalDate date);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Schedule s where s.id = :id")
    Optional<Schedule> findByIdForUpdate(@Param("id") Long id);
}