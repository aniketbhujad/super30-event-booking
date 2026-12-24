package com.eventhive;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest
class BookingFlowTest {
    @Autowired EventService events;
    @Autowired BookingService bookings;

    private Event newEvent(int seats) {
        return events.create(new Dtos.EventRequest("Test", "Test event", "Tech", "Pune",
                Instant.now().plus(3, ChronoUnit.DAYS), new BigDecimal("100.00"), seats));
    }

    @Test
    void bookingReducesSeatsAndCancellingReturnsThemOnce() {
        Event event = newEvent(5);
        var booking = bookings.book(new Dtos.BookingRequest(event.getId(), "Asha", "Asha@Example.com", 3));

        assertThat(booking.total()).isEqualByComparingTo("300");
        assertThat(events.get(event.getId()).getAvailableSeats()).isEqualTo(2);
        assertThat(bookings.history("asha@example.com")).extracting(Dtos.BookingResponse::id)
                .contains(booking.id());

        bookings.cancel(booking.id(), "asha@example.com");
        bookings.cancel(booking.id(), "asha@example.com");
        assertThat(events.get(event.getId()).getAvailableSeats()).isEqualTo(5);
    }

    @Test
    void cannotOverbook() {
        Event event = newEvent(2);
        assertThatThrownBy(() -> bookings.book(
                new Dtos.BookingRequest(event.getId(), "Ravi", "ravi@example.com", 3)))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Only 2 seats");
    }

    @Test
    void cannotDeleteEventWithConfirmedBooking() {
        Event event = newEvent(2);
        bookings.book(new Dtos.BookingRequest(event.getId(), "Meera", "meera@example.com", 1));
        assertThatThrownBy(() -> events.delete(event.getId()))
                .isInstanceOf(ResponseStatusException.class);
    }
}
