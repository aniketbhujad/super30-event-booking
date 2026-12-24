package com.eventhive;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/** Adds sample events the first time the database is empty. */
@Component
public class SeedData implements CommandLineRunner {
    private final EventRepository events;
    private final EventService service;

    public SeedData(EventRepository events, EventService service) {
        this.events = events;
        this.service = service;
    }

    @Override
    public void run(String... args) {
        if (events.count() > 0) return;
        add("Sunburn Arena: Neon Nights", "Music", "Mahalaxmi Lawns, Pune", 12, "1499", 500,
                "An open-air night of electronic music with a full light and laser show.");
        add("DevOps Days Pune", "Tech", "Westin, Koregaon Park", 20, "799", 200,
                "A day of talks on Kubernetes, CI/CD, platform engineering and production war stories.");
        add("Stand-up Saturday", "Comedy", "The Comedy Loft, Baner", 6, "399", 60,
                "Five comics, one mic and ninety minutes of new material.");
        add("Pottery for Beginners", "Workshop", "Clay Studio, Aundh", 9, "1200", 16,
                "Learn wheel throwing and take home the piece you make.");
        add("Sunrise Trail Run", "Sports", "Sinhagad Base Village", 16, "550", 300,
                "A 10K trail run with hydration points and a finisher medal.");
        add("Street Food Carnival", "Food", "Phoenix Courtyard, Viman Nagar", 25, "199", 1000,
                "Forty stalls, live cooking and regional favourites from across India.");
    }

    private void add(String title, String category, String venue, int days, String price, int seats, String text) {
        Instant start = Instant.now().plus(days, ChronoUnit.DAYS).truncatedTo(ChronoUnit.HOURS);
        service.create(new Dtos.EventRequest(title, text, category, venue, start, new BigDecimal(price), seats));
    }
}
