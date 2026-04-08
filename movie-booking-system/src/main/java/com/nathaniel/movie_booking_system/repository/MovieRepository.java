package com.nathaniel.movie_booking_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nathaniel.movie_booking_system.entity.Movie;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {
    boolean existsByTitleIgnoreCase(String title);

    List<Movie> findByActiveTrueOrderByIdDesc();
}