package com.nathaniel.movie_booking_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nathaniel.movie_booking_system.entity.Seat;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {
    Seat findByRow(String row);

    Seat findByNumber(int number);

    boolean existsByRowAndNumber(String row, int number);

    List<Seat> findByActive(boolean active);
}