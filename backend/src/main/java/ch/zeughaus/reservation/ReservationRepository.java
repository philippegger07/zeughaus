package ch.zeughaus.reservation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    /** Zählt aktive Reservationen, deren Zeitraum sich mit [von, bis] überschneidet (beide Tage inklusive). */
    @Query("""
            select count(r) from Reservation r
            where r.artikel.id = :artikelId
              and r.status = :status
              and r.von <= :bis
              and r.bis >= :von
            """)
    long zaehleUeberschneidende(@Param("artikelId") Long artikelId,
                                @Param("von") LocalDate von,
                                @Param("bis") LocalDate bis,
                                @Param("status") ReservationStatus status);

    default long zaehleAktiveUeberschneidende(Long artikelId, LocalDate von, LocalDate bis) {
        return zaehleUeberschneidende(artikelId, von, bis, ReservationStatus.RESERVIERT);
    }

    boolean existsByArtikelId(Long artikelId);
}
