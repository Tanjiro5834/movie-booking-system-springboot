package com.nathaniel.movie_booking_system.dto.response;

import com.nathaniel.movie_booking_system.enums.SeatType;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeatResponse {

    private Long id;
    private String row;
    private Integer number;
    private SeatType type;
    private boolean active;
    private boolean reserved;
}