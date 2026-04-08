package com.nathaniel.movie_booking_system.entity;

import com.nathaniel.movie_booking_system.enums.SeatType;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "seats",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"seat_row", "seat_number"})
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Seat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "seat_row", nullable = false, length = 5)
    private String row;

    @Column(name = "seat_number", nullable = false)
    private Integer number;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private SeatType type;

    @Column(nullable = false)
    private boolean active;

    @Column(nullable = false)
    private boolean reserved;
}