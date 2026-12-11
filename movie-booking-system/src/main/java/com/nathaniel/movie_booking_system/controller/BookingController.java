package com.nathaniel.movie_booking_system.controller;

import com.nathaniel.movie_booking_system.dto.request.BookingRequest;
import com.nathaniel.movie_booking_system.dto.request.BookingStatusUpdateRequest;
import com.nathaniel.movie_booking_system.dto.response.BookingResponse;
import com.nathaniel.movie_booking_system.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<List<BookingResponse>> createBooking(@RequestBody BookingRequest request) {
        return new ResponseEntity<>(bookingService.createBooking(request), HttpStatus.CREATED);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public ResponseEntity<BookingResponse> getBookingById(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getBookingById(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<BookingResponse>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @GetMapping("/customer")
    public ResponseEntity<List<BookingResponse>> getBookingsByEmail(@RequestParam String email) {
        return ResponseEntity.ok(bookingService.getBookingsByCustomerEmail(email));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/schedule/{scheduleId}")
    public ResponseEntity<List<BookingResponse>> getBookingsBySchedule(@PathVariable Long scheduleId) {
        return ResponseEntity.ok(bookingService.getBookingsByScheduleId(scheduleId));
    }

    @GetMapping("/schedule/{scheduleId}/booked-seats")
    public ResponseEntity<List<Long>> getBookedSeats(@PathVariable Long scheduleId) {
        return ResponseEntity.ok(bookingService.getBookedSeatIdsByScheduleId(scheduleId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<BookingResponse> updateStatus(@PathVariable Long id,
            @RequestBody BookingStatusUpdateRequest request) {
        return ResponseEntity.ok(bookingService.updateBookingStatus(id, request));
    }

    @GetMapping("/lookup")
    public ResponseEntity<BookingResponse> lookupCustomerBooking(@RequestParam Long bookingId,
            @RequestParam String email) {
        return ResponseEntity.ok(bookingService.lookupCustomerBooking(bookingId, email));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelBooking(@PathVariable Long id, @RequestParam String email) {
        bookingService.cancelCustomerBooking(id, email);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(@PathVariable Long id) {
        bookingService.deleteBooking(id);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<String> handleConflict(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(ex.getMessage());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
    }
}