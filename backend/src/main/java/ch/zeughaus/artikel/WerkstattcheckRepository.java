package ch.zeughaus.artikel;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WerkstattcheckRepository extends JpaRepository<Werkstattcheck, Long> {

    Optional<Werkstattcheck> findFirstByArtikelIdOrderByDatumDescIdDesc(Long artikelId);

    void deleteByArtikelId(Long artikelId);
}
