package com.nathaniel.movie_booking_system.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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
public class MovieRequest {

    @NotBlank(message = "Title is required.")
    @Size(max = 150, message = "Title must not exceed 150 characters.")
    private String title;

    @Size(max = 1000, message = "Description must not exceed 1000 characters.")
    private String description;

    @NotNull(message = "Duration is required.")
    private Duration duration;

    @Size(max = 50, message = "Genre must not exceed 50 characters.")
    private String genre;

    private LocalDate releaseDate;

    @Size(max = 20, message = "Rating must not exceed 20 characters.")
    private String rating;

    @DecimalMin(value = "0.0", message = "Score rating must be at least 0.0.")
    @DecimalMax(value = "10.0", message = "Score rating must not exceed 10.0.")
    private Double scoreRating;

    @Size(max = 500, message = "Trailer URL must not exceed 500 characters.")
    private String trailerUrl;

    @Size(max = 500, message = "Poster URL must not exceed 500 characters.")
    private String posterUrl;

    @NotNull(message = "Active status is required.")
    private Boolean active;

    private Long movieId;

    @Valid
    @Builder.Default
    private List<CastRequest> casts = new ArrayList<>();

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CastRequest {

        @NotBlank(message = "Actor name is required.")
        @Size(max = 150, message = "Actor name must not exceed 150 characters.")
        private String actorName;

        @NotBlank(message = "Character role is required.")
        @Size(max = 150, message = "Character role must not exceed 150 characters.")
        private String characterRole;

        @Size(max = 500, message = "Photo URL must not exceed 500 characters.")
        private String photoUrl;

        private Integer displayOrder;
    }
}