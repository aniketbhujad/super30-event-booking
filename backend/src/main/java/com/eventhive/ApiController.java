package com.eventhive;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final EventService events;
    private final BookingService bookings;

    public ApiController(EventService events, BookingService bookings) {
        this.events = events;
        this.bookings = bookings;
    }

    @GetMapping("/events")
    public List<Event> list(@RequestParam(name = "q", required = false) String q,
                            @RequestParam(name = "category", required = false) String category) {
        return events.search(q, category);
    }

    @GetMapping("/events/{id}")
    public Event get(@PathVariable("id") Long id) {
        return events.get(id);
    }

    @PostMapping("/events")
    @ResponseStatus(HttpStatus.CREATED)
    public Event create(@Valid @RequestBody Dtos.EventRequest request) {
        return events.create(request);
    }

    @PutMapping("/events/{id}")
    public Event update(@PathVariable("id") Long id, @Valid @RequestBody Dtos.EventRequest request) {
        return events.update(id, request);
    }

    @DeleteMapping("/events/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") Long id) {
        events.delete(id);
    }

    @PostMapping("/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.BookingResponse book(@Valid @RequestBody Dtos.BookingRequest request) {
        return bookings.book(request);
    }

    @GetMapping("/bookings")
    public List<Dtos.BookingResponse> history(@RequestParam("email") String email) {
        return bookings.history(email);
    }

    @DeleteMapping("/bookings/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancel(@PathVariable("id") Long id, @RequestParam("email") String email) {
        bookings.cancel(id, email);
    }
}
