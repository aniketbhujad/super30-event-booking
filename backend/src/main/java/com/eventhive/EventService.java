package com.eventhive;

import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class EventService {
    private final EventRepository events;
    private final BookingRepository bookings;

    public EventService(EventRepository events, BookingRepository bookings) {
        this.events = events;
        this.bookings = bookings;
    }

    @Transactional(readOnly = true)
    public List<Event> search(String q, String category) {
        String term = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        // Filtering in memory keeps the query simple; fine for a small catalogue.
        return events.findAll(Sort.by("startsAt")).stream()
                .filter(e -> category == null || category.isBlank() || e.getCategory().equalsIgnoreCase(category))
                .filter(e -> (e.getTitle() + " " + e.getVenue()).toLowerCase(Locale.ROOT).contains(term))
                .toList();
    }

    @Transactional(readOnly = true)
    public Event get(Long id) {
        return events.findById(id).orElseThrow(EventService::notFound);
    }

    public Event create(Dtos.EventRequest request) {
        Event event = new Event();
        event.apply(request);
        return events.save(event);
    }

    public Event update(Long id, Dtos.EventRequest request) {
        Event event = events.findForUpdate(id).orElseThrow(EventService::notFound);
        if (request.totalSeats() < event.getBookedSeats()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    event.getBookedSeats() + " seats are already booked, so capacity cannot be lower than that.");
        }
        event.apply(request);
        return event;
    }

    public void delete(Long id) {
        Event event = events.findForUpdate(id).orElseThrow(EventService::notFound);
        if (bookings.existsByEventIdAndStatus(id, Booking.Status.CONFIRMED)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This event has confirmed bookings. Cancel them before deleting it.");
        }
        bookings.deleteByEventId(id);
        events.delete(event);
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found.");
    }
}
