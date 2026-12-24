package com.eventhive;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("select b from Booking b join fetch b.event where b.email = :email order by b.createdAt desc")
    List<Booking> history(@Param("email") String email);

    @Query("select b.event.id from Booking b where b.id = :id and b.email = :email")
    Optional<Long> eventIdOf(@Param("id") Long id, @Param("email") String email);

    boolean existsByEventIdAndStatus(Long eventId, Booking.Status status);

    void deleteByEventId(Long eventId);
}
