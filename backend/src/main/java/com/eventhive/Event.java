package com.eventhive;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "events")
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(nullable = false, length = 160)
    private String venue;

    @Column(nullable = false)
    private Instant startsAt;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private int totalSeats;

    @Column(nullable = false)
    private int bookedSeats;

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public String getVenue() { return venue; }
    public Instant getStartsAt() { return startsAt; }
    public BigDecimal getPrice() { return price; }
    public int getTotalSeats() { return totalSeats; }
    public int getBookedSeats() { return bookedSeats; }
    public int getAvailableSeats() { return totalSeats - bookedSeats; }

    void apply(Dtos.EventRequest r) {
        title = r.title().trim();
        description = r.description().trim();
        category = r.category().trim();
        venue = r.venue().trim();
        startsAt = r.startsAt();
        price = r.price();
        totalSeats = r.totalSeats();
    }

    void reserve(int seats) { bookedSeats += seats; }
    void release(int seats) { bookedSeats -= seats; }
}
