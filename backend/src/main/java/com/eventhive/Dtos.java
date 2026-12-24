package com.eventhive;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

public final class Dtos {
    private Dtos() {}

    public record EventRequest(
            @NotBlank @Size(max = 120) String title,
            @NotBlank @Size(max = 2000) String description,
            @NotBlank @Size(max = 40) String category,
            @NotBlank @Size(max = 160) String venue,
            @NotNull @Future Instant startsAt,
            @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal price,
            @Min(1) @Max(100000) int totalSeats) {}

    public record BookingRequest(
            @NotNull Long eventId,
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Email @Size(max = 160) String email,
            @Min(1) @Max(10) int seats) {}

    public record BookingResponse(
            Long id, String reference, Long eventId, String eventTitle, String venue,
            Instant startsAt, String name, String email, int seats, BigDecimal total,
            Booking.Status status, Instant createdAt) {

        static BookingResponse from(Booking b) {
            Event e = b.getEvent();
            return new BookingResponse(b.getId(), b.getReference(), e.getId(), e.getTitle(), e.getVenue(),
                    e.getStartsAt(), b.getName(), b.getEmail(), b.getSeats(), b.getTotal(),
                    b.getStatus(), b.getCreatedAt());
        }
    }
}
