package com.nathaniel.movie_booking_system.dto.request;

import com.nathaniel.movie_booking_system.enums.BookingStatus;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingStatusUpdateRequest {

    @NotNull(message = "Booking status is required.")
    private BookingStatus status;
}