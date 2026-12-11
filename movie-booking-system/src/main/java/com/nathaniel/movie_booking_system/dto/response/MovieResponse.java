package com.nathaniel.movie_booking_system.dto.response;

import lombok.*;

import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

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
    private Double scoreRating;
    private String trailerUrl;
    private String posterUrl;
    private boolean active;

    @Builder.Default
    private List<CastResponse> casts = new ArrayList<>();

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CastResponse {
        private Long id;
        private String actorName;
        private String characterRole;
        private String photoUrl;
        private Integer displayOrder;
    }
}