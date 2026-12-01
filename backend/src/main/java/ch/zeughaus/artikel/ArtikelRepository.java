package ch.zeughaus.artikel;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface ArtikelRepository extends JpaRepository<Artikel, Long> {

    List<Artikel> findByKategorieIdOrderByIdAsc(Long kategorieId);

    List<Artikel> findAllByOrderByIdAsc();

    /** Lädt den Artikel und erhöht beim Commit seine Version. Eine parallele Buchung scheitert dann. */
    @Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT)
    Optional<Artikel> findGesperrtById(Long id);
}
