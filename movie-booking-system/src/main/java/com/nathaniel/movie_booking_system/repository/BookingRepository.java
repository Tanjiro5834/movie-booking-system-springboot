package com.nathaniel.movie_booking_system.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.nathaniel.movie_booking_system.entity.Booking;
import com.nathaniel.movie_booking_system.enums.BookingStatus;

public interface BookingRepository extends JpaRepository<Booking, Long> {

        @Query("SELECT b FROM Booking b " +
                        "JOIN FETCH b.schedule s " +
                        "JOIN FETCH s.movie " +
                        "JOIN FETCH b.seat " +
                        "ORDER BY b.bookedAt DESC")
        List<Booking> findAllWithDetails();

        boolean existsByScheduleId(Long id);

        @Query("""
                        SELECT b FROM Booking b
                        JOIN FETCH b.schedule s
                        JOIN FETCH s.movie
                        JOIN FETCH b.seat
                        WHERE LOWER(b.customerEmail) = LOWER(:email)
                        ORDER BY b.bookedAt DESC, b.id DESC
                        """)
        List<Booking> getBookingsByCustomerEmail(@Param("email") String customerEmail);

        List<Booking> getBookingsByScheduleId(Long scheduleId);

        @Query("SELECT b.seat.id FROM Booking b " +
                        "WHERE b.schedule.id = :scheduleId AND b.status <> :cancelledStatus")
        List<Long> getBookedSeatIdsByScheduleId(
                        @Param("scheduleId") Long scheduleId,
                        @Param("cancelledStatus") BookingStatus cancelledStatus);

        @Query("SELECT COUNT(b) > 0 FROM Booking b " +
                        "WHERE b.schedule.id = :scheduleId AND b.seat.id = :seatId AND b.status <> :cancelledStatus")
        boolean existsActiveBookingForSeat(
                        @Param("scheduleId") Long scheduleId,
                        @Param("seatId") Long seatId,
                        @Param("cancelledStatus") BookingStatus cancelledStatus);

        boolean existsByIdAndStatus(Long id, BookingStatus status);
}