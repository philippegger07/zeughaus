package ch.zeughaus.artikel;

import ch.zeughaus.artikel.ArtikelDtos.ArtikelAnfrage;
import ch.zeughaus.artikel.ArtikelDtos.ArtikelAntwort;
import ch.zeughaus.artikel.ArtikelDtos.WerkstattcheckAnfrage;
import ch.zeughaus.artikel.ArtikelDtos.WerkstattcheckAntwort;
import ch.zeughaus.fehler.KonfliktException;
import ch.zeughaus.fehler.NichtGefundenException;
import ch.zeughaus.kategorie.Kategorie;
import ch.zeughaus.kategorie.KategorieRepository;
import ch.zeughaus.reservation.ReservationRepository;
import ch.zeughaus.reservation.Zeitraum;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ArtikelService {

    private final ArtikelRepository artikelRepository;
    private final KategorieRepository kategorieRepository;
    private final WerkstattcheckRepository werkstattcheckRepository;
    private final ReservationRepository reservationRepository;
    private final Clock clock;

    public ArtikelService(ArtikelRepository artikelRepository,
                          KategorieRepository kategorieRepository,
                          WerkstattcheckRepository werkstattcheckRepository,
                          ReservationRepository reservationRepository,
                          Clock clock) {
        this.artikelRepository = artikelRepository;
        this.kategorieRepository = kategorieRepository;
        this.werkstattcheckRepository = werkstattcheckRepository;
        this.reservationRepository = reservationRepository;
        this.clock = clock;
    }

    /** Ohne Zeitraum zeigt der Live-Bestand die Verfügbarkeit von heute. */
    public List<ArtikelAntwort> alle(Long kategorieId, LocalDate von, LocalDate bis) {
        Zeitraum zeitraum = zeitraumOderHeute(von, bis);
        List<Artikel> artikel = kategorieId == null
                ? artikelRepository.findAllByOrderByIdAsc()
                : artikelRepository.findByKategorieIdOrderByIdAsc(kategorieId);
        return artikel.stream().map(a -> zuAntwort(a, zeitraum)).toList();
    }

    public ArtikelAntwort einer(Long id, LocalDate von, LocalDate bis) {
        return zuAntwort(finde(id), zeitraumOderHeute(von, bis));
    }

    /**
     * Die freie Menge wird immer hier aus den Reservationen berechnet und nie gespeichert.
     * So gibt es nur eine Quelle der Wahrheit für den Live-Bestand (Risiko R2).
     */
    public int verfuegbar(Artikel artikel, Zeitraum zeitraum) {
        long belegt = reservationRepository.zaehleAktiveUeberschneidende(artikel.getId(), zeitraum.von(), zeitraum.bis());
        return (int) Math.max(0, artikel.getAnzahl() - belegt);
    }

    public Artikel finde(Long id) {
        return artikelRepository.findById(id).orElseThrow(() -> new NichtGefundenException("Artikel", id));
    }

    @Transactional
    public ArtikelAntwort erstelle(ArtikelAnfrage anfrage) {
        Artikel artikel = new Artikel(findeKategorie(anfrage.kategorieId()), anfrage.name().trim(),
                anfrage.groesse().trim(), anfrage.anzahl(), bildUrl(anfrage));
        return zuAntwort(artikelRepository.save(artikel), heute());
    }

    @Transactional
    public ArtikelAntwort aktualisiere(Long id, ArtikelAnfrage anfrage) {
        Artikel artikel = finde(id);
        artikel.aendere(findeKategorie(anfrage.kategorieId()), anfrage.name().trim(),
                anfrage.groesse().trim(), anfrage.anzahl(), bildUrl(anfrage));
        return zuAntwort(artikel, heute());
    }

    @Transactional
    public void loesche(Long id) {
        Artikel artikel = finde(id);
        if (reservationRepository.existsByArtikelId(id)) {
            throw new KonfliktException("Der Artikel hat Reservationen und kann nicht gelöscht werden.");
        }
        werkstattcheckRepository.deleteByArtikelId(id);
        artikelRepository.delete(artikel);
    }

    @Transactional
    public WerkstattcheckAntwort erfasseWerkstattcheck(Long artikelId, WerkstattcheckAnfrage anfrage) {
        Werkstattcheck check = new Werkstattcheck(finde(artikelId), anfrage.datum(), anfrage.pruefer().trim(),
                anfrage.bemerkung());
        return WerkstattcheckAntwort.von(werkstattcheckRepository.save(check));
    }

    private static String bildUrl(ArtikelAnfrage anfrage) {
        return anfrage.bildUrl() == null || anfrage.bildUrl().isBlank() ? null : anfrage.bildUrl().trim();
    }

    private Zeitraum zeitraumOderHeute(LocalDate von, LocalDate bis) {
        if (von == null && bis == null) {
            return heute();
        }
        return new Zeitraum(von, bis);
    }

    private Zeitraum heute() {
        return Zeitraum.einTag(LocalDate.now(clock));
    }

    private Kategorie findeKategorie(Long kategorieId) {
        return kategorieRepository.findById(kategorieId)
                .orElseThrow(() -> new NichtGefundenException("Kategorie", kategorieId));
    }

    private ArtikelAntwort zuAntwort(Artikel artikel, Zeitraum zeitraum) {
        WerkstattcheckAntwort letzterCheck = werkstattcheckRepository
                .findFirstByArtikelIdOrderByDatumDescIdDesc(artikel.getId())
                .map(WerkstattcheckAntwort::von)
                .orElse(null);
        return new ArtikelAntwort(artikel.getId(), artikel.getKategorie().getId(), artikel.getKategorie().getName(),
                artikel.getName(), artikel.getGroesse(), artikel.getAnzahl(), verfuegbar(artikel, zeitraum),
                artikel.getBildUrl(), letzterCheck);
    }
}
