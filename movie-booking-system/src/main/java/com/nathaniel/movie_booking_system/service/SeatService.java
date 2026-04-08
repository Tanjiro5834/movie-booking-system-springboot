package com.nathaniel.movie_booking_system.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.nathaniel.movie_booking_system.dto.request.SeatRequest;
import com.nathaniel.movie_booking_system.dto.response.SeatResponse;
import com.nathaniel.movie_booking_system.entity.Seat;
import com.nathaniel.movie_booking_system.enums.SeatType;
import com.nathaniel.movie_booking_system.repository.SeatRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SeatService {
    private final SeatRepository seatRepository;

    public SeatResponse createSeat(SeatRequest request) {
        if (request.getNumber() < 1) {
            throw new IllegalArgumentException("Seat number must be at least 1.");
        }

        if (request.getType() != SeatType.REGULAR && request.getType() != SeatType.VIP) {
            throw new IllegalArgumentException("Invalid seat type.");
        }

        String normalizedRow = request.getRow().trim().toUpperCase();
        boolean duplicate = seatRepository.existsByRowAndNumber(normalizedRow, request.getNumber());
        if (duplicate) {
            throw new IllegalStateException("Seat already exists");
        }

        Seat seat = new Seat();
        seat.setRow(normalizedRow);
        seat.setNumber(request.getNumber());
        seat.setType(request.getType());
        seat.setActive(true);
        seat.setReserved(false);

        return mapToResponse(seatRepository.save(seat));
    }

    @Transactional
    public SeatResponse updateSeat(Long id, SeatRequest request) {
        Seat seat = getSeat(id);

        seat.setRow(request.getRow().trim().toUpperCase());
        seat.setNumber(request.getNumber());
        seat.setType(request.getType());
        seat.setActive(request.getActive());
        seat.setReserved(request.getReserved());

        return mapToResponse(seatRepository.save(seat));
    }

    public SeatResponse getSeatById(Long id) {
        return mapToResponse(getSeat(id));
    }

    public List<SeatResponse> getAllSeats() {
        return seatRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<SeatResponse> getAllActiveSeats() {
        return seatRepository.findByActive(true)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void deleteSeat(Long id) {
        Seat seat = getSeat(id);

        if (seat.isReserved()) {
            throw new IllegalStateException("Cannot delete seat: A guest is currently occupying it.");
        }

        seatRepository.delete(seat);
    }

    public void activateSeat(Long id) {
        Seat seat = getSeat(id);
        seat.setActive(true);
    }

    public void deactivateSeat(Long id) {
        Seat seat = getSeat(id);
        seat.setActive(false);
    }

    private SeatResponse mapToResponse(Seat seat) {
        return SeatResponse.builder()
                .id(seat.getId())
                .row(seat.getRow())
                .number(seat.getNumber())
                .type(seat.getType())
                .active(seat.isActive())
                .reserved(seat.isReserved())
                .build();
    }

    public Seat getSeat(Long id) {
        return seatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Seat not found"));
    }
}