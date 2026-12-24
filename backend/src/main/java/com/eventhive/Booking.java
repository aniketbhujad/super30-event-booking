package com.eventhive;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "bookings")
public class Booking {
    public enum Status { CONFIRMED, CANCELLED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 12)
    private String reference;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Event event;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(nullable = false, length = 160)
    private String email;

    @Column(nullable = false)
    private int seats;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Status status;

    @Column(nullable = false)
    private Instant createdAt;

    protected Booking() {}

    Booking(Event event, String name, String email, int seats) {
        this.reference = "EH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        this.event = event;
        this.name = name;
        this.email = email;
        this.seats = seats;
        this.total = event.getPrice().multiply(BigDecimal.valueOf(seats));
        this.status = Status.CONFIRMED;
        this.createdAt = Instant.now();
    }

    void cancel() { status = Status.CANCELLED; }

    public Long getId() { return id; }
    public String getReference() { return reference; }
    public Event getEvent() { return event; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public int getSeats() { return seats; }
    public BigDecimal getTotal() { return total; }
    public Status getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
}
