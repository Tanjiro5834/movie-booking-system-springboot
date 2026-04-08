package com.nathaniel.movie_booking_system.controller;

import com.nathaniel.movie_booking_system.dto.request.SeatRequest;
import com.nathaniel.movie_booking_system.dto.response.SeatResponse;
import com.nathaniel.movie_booking_system.service.SeatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seats")
@RequiredArgsConstructor
public class SeatController {

    private final SeatService seatService;

    @PostMapping
    public ResponseEntity<SeatResponse> createSeat(@RequestBody SeatRequest request) {
        return new ResponseEntity<>(seatService.createSeat(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<SeatResponse> updateSeat(@PathVariable Long id, @RequestBody SeatRequest request) {
        return ResponseEntity.ok(seatService.updateSeat(id, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SeatResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(seatService.getSeatById(id));
    }

    @GetMapping
    public ResponseEntity<List<SeatResponse>> getAll() {
        return ResponseEntity.ok(seatService.getAllSeats());
    }

    @GetMapping("/active")
    public ResponseEntity<List<SeatResponse>> getActive() {
        return ResponseEntity.ok(seatService.getAllActiveSeats());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        seatService.deleteSeat(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<Void> activate(@PathVariable Long id) {
        seatService.activateSeat(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        seatService.deactivateSeat(id);
        return ResponseEntity.ok().build();
    }
}