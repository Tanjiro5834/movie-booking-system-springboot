package com.nathaniel.movie_booking_system.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "movies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private Duration duration;

    @Column(length = 50)
    private String genre;

    @Column(name = "release_date")
    private LocalDate releaseDate;

    @Column(length = 20)
    private String rating; // e.g. "PG-13"

    @Column(name = "score_rating")
    private Double scoreRating; // e.g. 8.7

    @Column(name = "trailer_url", length = 500)
    private String trailerUrl;

    @Column(name = "poster_url", length = 500)
    private String posterUrl;

    @Column(nullable = false)
    private boolean active;

    @Transient
    public Long getRunningTimeMinutes() {
        return duration != null ? duration.toMinutes() : null;
    }

    @OneToMany(mappedBy = "movie", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC NULLS LAST, id ASC")
    @Builder.Default
    private List<MovieCast> casts = new ArrayList<>();
}