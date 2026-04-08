package com.nathaniel.movie_booking_system.dto.response;

import lombok.*;

import java.time.Duration;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MovieResponse {

    private Long id;
    private String title;
    private String description;
    private Duration duration;
    private String genre;
    private LocalDate releaseDate;
    private String rating;
    private String posterUrl;
    private boolean active;
}