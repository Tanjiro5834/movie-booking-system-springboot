package com.nathaniel.movie_booking_system.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nathaniel.movie_booking_system.dto.request.BookingRequest;
import com.nathaniel.movie_booking_system.dto.request.BookingStatusUpdateRequest;
import com.nathaniel.movie_booking_system.dto.response.BookingResponse;
import com.nathaniel.movie_booking_system.entity.Booking;
import com.nathaniel.movie_booking_system.entity.Schedule;
import com.nathaniel.movie_booking_system.entity.Seat;
import com.nathaniel.movie_booking_system.enums.BookingStatus;
import com.nathaniel.movie_booking_system.repository.BookingRepository;
import com.nathaniel.movie_booking_system.repository.ScheduleRepository;
import com.nathaniel.movie_booking_system.repository.SeatRepository;
import com.nathaniel.movie_booking_system.util.ObjectGetter;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ScheduleRepository scheduleRepository;
    private final SeatRepository seatRepository;

    @Transactional
    public List<BookingResponse> createBooking(BookingRequest request) {
        String email = request.resolvedEmail();
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Customer email is required.");
        }

        String customerName = request.getCustomerName() != null ? request.getCustomerName().trim() : "";
        if (customerName.isBlank()) {
            throw new IllegalArgumentException("Customer name is required.");
        }

        Long targetScheduleId = request.getScheduleId() != null
                ? request.getScheduleId()
                : (request.getSchedule() != null ? request.getSchedule().getId() : null);
        if (targetScheduleId == null) {
            throw new IllegalArgumentException("Schedule ID is required.");
        }

        Schedule schedule = scheduleRepository.findByIdForUpdate(targetScheduleId)
                .orElseThrow(() -> new IllegalArgumentException("Schedule not found"));

        Set<Long> targetSeatIds = new LinkedHashSet<>();
        if (request.getSeatIds() != null && !request.getSeatIds().isEmpty()) {
            targetSeatIds.addAll(request.getSeatIds());
        } else if (request.getSeat() != null && request.getSeat().getId() != null) {
            targetSeatIds.add(request.getSeat().getId());
        }

        if (targetSeatIds.isEmpty()) {
            throw new IllegalArgumentException("At least one seat ID is required.");
        }

        LocalDateTime now = request.getBookedAt() != null ? request.getBookedAt() : LocalDateTime.now();
        BigDecimal seatPrice = schedule.getPrice() != null
                ? schedule.getPrice()
                : (request.getAmount() != null ? request.getAmount() : BigDecimal.ZERO);

        List<Booking> savedBookings = new ArrayList<>();
        for (Long seatId : targetSeatIds) {
            Seat seat = seatRepository.findById(seatId)
                    .orElseThrow(() -> new IllegalArgumentException("Seat not found with ID: " + seatId));

            boolean alreadyBooked = bookingRepository.existsActiveBookingForSeat(
                    schedule.getId(), seat.getId(), BookingStatus.CANCELLED);
            if (alreadyBooked) {
                throw new IllegalStateException(
                        "Seat " + seat.getRow() + seat.getNumber() + " is already booked for this showtime.");
            }

            Booking newBooking = Booking.builder()
                    .customerName(customerName)
                    .customerEmail(email)
                    .schedule(schedule)
                    .seat(seat)
                    .amount(seatPrice)
                    .status(BookingStatus.CONFIRMED)
                    .bookedAt(now)
                    .build();

            savedBookings.add(bookingRepository.save(newBooking));
        }

        return savedBookings.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse getBookingById(Long id) {
        Booking booking = getBooking(id);
        return convertToResponse(booking);
    }

    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAllWithDetails()
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getBookingsByCustomerEmail(String customerEmail) {
        return bookingRepository.getBookingsByCustomerEmail(customerEmail)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getBookingsByScheduleId(Long scheduleId) {
        return bookingRepository.getBookingsByScheduleId(scheduleId)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<Long> getBookedSeatIdsByScheduleId(Long scheduleId) {
        return bookingRepository.getBookedSeatIdsByScheduleId(scheduleId, BookingStatus.CANCELLED);
    }

    @Transactional
    public BookingResponse updateBookingStatus(Long id, BookingStatusUpdateRequest request) {
        Booking booking = getBooking(id);
        booking.setStatus(request.getStatus());
        return convertToResponse(bookingRepository.save(booking));
    }

    @Transactional
    public void cancelBooking(Long id) {
        Booking booking = getBooking(id);
        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }

    @Transactional
    public void deleteBooking(Long id) {
        Booking booking = getBooking(id);
        bookingRepository.delete(booking);
    }

    public Booking getBooking(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));
    }

    @Transactional(readOnly = true)
    public BookingResponse lookupCustomerBooking(Long bookingId, String email) {
        if (bookingId == null || email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Booking ID and email are required.");
        }

        Booking booking = ObjectGetter.findByIdOrThrow(bookingRepository, bookingId, "Booking");
        String normalizedInput = email.trim().toLowerCase();
        String storedEmail = booking.getCustomerEmail() != null
                ? booking.getCustomerEmail().trim().toLowerCase()
                : "";

        if (!storedEmail.equals(normalizedInput)) {
            throw new IllegalArgumentException("No matching booking found for the provided reference and email.");
        }

        return convertToResponse(booking);
    }

    @Transactional
    public void cancelCustomerBooking(Long bookingId, String email) {
        BookingResponse verified = lookupCustomerBooking(bookingId, email);
        cancelBooking(verified.getId());
    }

    private BookingResponse convertToResponse(Booking booking) {
        return BookingResponse.builder()
                .id(booking.getId())
                .customerName(booking.getCustomerName())
                .customerEmail(booking.getCustomerEmail())
                .scheduleId(booking.getSchedule().getId())
                .seatId(booking.getSeat().getId())
                .movieTitle(booking.getSchedule().getMovie().getTitle())
                .seatLabel(booking.getSeat().getRow() + booking.getSeat().getNumber())
                .amount(booking.getAmount())
                .status(booking.getStatus())
                .bookedAt(booking.getBookedAt())
                .build();
    }
}