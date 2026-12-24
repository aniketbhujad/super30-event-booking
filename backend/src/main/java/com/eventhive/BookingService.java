package com.eventhive;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class BookingService {
    private final EventRepository events;
    private final BookingRepository bookings;

    public BookingService(EventRepository events, BookingRepository bookings) {
        this.events = events;
        this.bookings = bookings;
    }

    public Dtos.BookingResponse book(Dtos.BookingRequest r) {
        Event event = events.findForUpdate(r.eventId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found."));
        if (!event.getStartsAt().isAfter(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Booking has closed for this event.");
        }
        if (r.seats() > event.getAvailableSeats()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Only " + event.getAvailableSeats() + " seats are left.");
        }
        event.reserve(r.seats());
        return Dtos.BookingResponse.from(
                bookings.save(new Booking(event, r.name().trim(), normalise(r.email()), r.seats())));
    }

    @Transactional(readOnly = true)
    public List<Dtos.BookingResponse> history(String email) {
        return bookings.history(normalise(email)).stream().map(Dtos.BookingResponse::from).toList();
    }

    public void cancel(Long bookingId, String email) {
        Long eventId = bookings.eventIdOf(bookingId, normalise(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found."));
        // Lock the event before reading the booking, so a double click cannot release seats twice.
        Event event = events.findForUpdate(eventId).orElseThrow();
        Booking booking = bookings.findById(bookingId).orElseThrow();
        if (booking.getStatus() == Booking.Status.CONFIRMED) {
            booking.cancel();
            event.release(booking.getSeats());
        }
    }

    private static String normalise(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
