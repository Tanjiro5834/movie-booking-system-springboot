package com.nathaniel.movie_booking_system.dto.request;

import com.nathaniel.movie_booking_system.enums.SeatType;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeatRequest {

    @NotBlank(message = "Seat row is required.")
    @Size(max = 5, message = "Seat row must not exceed 5 characters.")
    private String row;

    @NotNull(message = "Seat number is required.")
    @Min(value = 1, message = "Seat number must be at least 1.")
    private Integer number;

    @NotNull(message = "Seat type is required.")
    private SeatType type;

    @NotNull(message = "Active status is required.")
    private Boolean active;

    @NotNull(message = "Reserved is required.")
    private Boolean reserved;
}