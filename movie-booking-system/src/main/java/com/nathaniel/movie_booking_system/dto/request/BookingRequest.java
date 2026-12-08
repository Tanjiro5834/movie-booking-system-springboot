package com.nathaniel.movie_booking_system.dto.request;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.nathaniel.movie_booking_system.entity.Schedule;
import com.nathaniel.movie_booking_system.entity.Seat;
import com.nathaniel.movie_booking_system.enums.BookingStatus;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingRequest {
    @NotBlank(message = "Customer name is required.")
    @Size(max = 100, message = "Customer name must not exceed 100 characters.")
    private String customerName;

    @NotBlank(message = "Customer email is required.")
    @Email(message = "Customer email must be valid.")
    @Size(max = 150, message = "Customer email must not exceed 150 characters.")
    private String customerEmail;

    private Long scheduleId;

    private List<Long> seatIds;

    @NotNull(message = "Schedule is required.")
    private Schedule schedule;

    @NotNull(message = "Seat is required.")
    private Seat seat;

    private BigDecimal amount;

    @NotNull(message = "Booking status is required.")
    private BookingStatus status;

    private LocalDateTime bookedAt;

    private Long bookingId;

    public String resolvedEmail() {
        return (customerEmail != null && !customerEmail.isBlank()
                ? customerEmail.trim()
                : (customerEmail != null ? customerEmail.trim() : null));
    }
}