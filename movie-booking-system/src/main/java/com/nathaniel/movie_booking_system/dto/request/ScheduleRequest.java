package com.nathaniel.movie_booking_system.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.nathaniel.movie_booking_system.entity.Movie;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScheduleRequest {

    @NotNull(message = "Movie ID is required.")
    private Long movieId;

    @NotNull(message = "Movie is required")
    private Movie movie;

    @NotNull(message = "Start time is required.")
    private LocalDateTime startTime;

    @NotNull(message = "End time is required.")
    private LocalDateTime endTime;

    @NotNull(message = "Price is required.")
    @DecimalMin(value = "0.00", inclusive = false, message = "Price must be greater than 0.")
    @Digits(integer = 6, fraction = 2, message = "Invalid price format (max 2 decimal places).")
    private BigDecimal price;

    @NotNull(message = "Active status is required.")
    private Boolean active;
}