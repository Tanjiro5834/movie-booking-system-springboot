package com.nathaniel.movie_booking_system.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.nathaniel.movie_booking_system.dto.request.BookingRequest;
import com.nathaniel.movie_booking_system.dto.request.BookingStatusUpdateRequest;
import com.nathaniel.movie_booking_system.dto.response.BookingResponse;
import com.nathaniel.movie_booking_system.entity.Booking;
import com.nathaniel.movie_booking_system.enums.BookingStatus;
import com.nathaniel.movie_booking_system.repository.BookingRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BookingService {
    private final BookingRepository bookingRepository;

    public BookingResponse createBooking(BookingRequest request) {
        Booking newBooking = new Booking();

        newBooking.setCustomerName(request.getCustomerName());
        newBooking.setCustomerEmail(request.getCustomerEmail());
        newBooking.setSchedule(request.getSchedule());
        newBooking.setSeat(request.getSeat());
        newBooking.setAmount(request.getAmount());
        newBooking.setBookedAt(request.getBookedAt());
        newBooking.setStatus(BookingStatus.CONFIRMED);

        Booking saved = bookingRepository.save(newBooking);
        return convertToResponse(saved);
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
        return bookingRepository.getBookedSeatIdsByScheduleId(scheduleId);
    }

    public BookingResponse updateBookingStatus(Long id, BookingStatusUpdateRequest request) {
        Booking booking = getBooking(id);
        booking.setStatus(request.getStatus());
        return convertToResponse(bookingRepository.save(booking));
    }

    public void cancelBooking(Long id) {
        Booking booking = getBooking(id);
        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }

    public void deleteBooking(Long id) {
        Booking booking = getBooking(id);
        bookingRepository.delete(booking);
    }

    public Booking getBooking(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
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