package com.nathaniel.movie_booking_system.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.nathaniel.movie_booking_system.enums.BookingStatus;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingResponse {

    private Long id;
    private String customerName;
    private String customerEmail;

    private Long scheduleId;
    private Long seatId;

    private String movieTitle;
    private String seatLabel;

    private BigDecimal amount;
    private BookingStatus status;
    private LocalDateTime bookedAt;
}