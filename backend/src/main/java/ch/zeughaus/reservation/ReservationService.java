package ch.zeughaus.reservation;

import ch.zeughaus.artikel.Artikel;
import ch.zeughaus.artikel.ArtikelRepository;
import ch.zeughaus.artikel.ArtikelService;
import ch.zeughaus.fehler.KonfliktException;
import ch.zeughaus.fehler.NichtGefundenException;
import ch.zeughaus.kunde.Kunde;
import ch.zeughaus.kunde.KundeRepository;
import ch.zeughaus.reservation.ReservationDtos.ReservationAenderung;
import ch.zeughaus.reservation.ReservationDtos.ReservationAnfrage;
import ch.zeughaus.reservation.ReservationDtos.ReservationAntwort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.Objects;

@Service
@Transactional
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final ArtikelRepository artikelRepository;
    private final ArtikelService artikelService;
    private final KundeRepository kundeRepository;
    private final Clock clock;

    public ReservationService(ReservationRepository reservationRepository,
                              ArtikelRepository artikelRepository,
                              ArtikelService artikelService,
                              KundeRepository kundeRepository,
                              Clock clock) {
        this.reservationRepository = reservationRepository;
        this.artikelRepository = artikelRepository;
        this.artikelService = artikelService;
        this.kundeRepository = kundeRepository;
        this.clock = clock;
    }

    public ReservationAntwort erstelle(ReservationAnfrage anfrage) {
        Zeitraum zeitraum = new Zeitraum(anfrage.von(), anfrage.bis());
        Artikel artikel = sperreVerfuegbarenArtikel(anfrage.artikelId(), zeitraum);
        Kunde kunde = kundeRepository.findByEmailIgnoreCase(anfrage.email().trim())
                .orElseGet(() -> kundeRepository.save(new Kunde(anfrage.vorname().trim(), anfrage.email().trim())));

        Reservation reservation = new Reservation(artikel, kunde, zeitraum.von(), zeitraum.bis(),
                anfrage.abholfenster(), clock.instant());
        return ReservationAntwort.von(reservationRepository.save(reservation));
    }

    @Transactional(readOnly = true)
    public ReservationAntwort finde(Long id) {
        return ReservationAntwort.von(findeReservation(id));
    }

    public ReservationAntwort aendere(Long id, ReservationAenderung aenderung) {
        Reservation reservation = findeReservation(id);

        if (aenderung.artikelId() != null && !Objects.equals(aenderung.artikelId(), reservation.getArtikel().getId())) {
            Long kategorieNeu = artikelService.finde(aenderung.artikelId()).getKategorie().getId();
            if (!kategorieNeu.equals(reservation.getArtikel().getKategorie().getId())) {
                throw new KonfliktException("Ein Wechsel ist nur innerhalb derselben Kategorie möglich.");
            }
            reservation.wechsleArtikel(sperreVerfuegbarenArtikel(aenderung.artikelId(),
                    new Zeitraum(reservation.getVon(), reservation.getBis())));
        }
        if (aenderung.abholfenster() != null) {
            reservation.aendereAbholfenster(aenderung.abholfenster());
        }
        return ReservationAntwort.von(reservation);
    }

    public void storniere(Long id) {
        findeReservation(id).storniere();
    }

    /**
     * Sperrt den Artikel optimistisch, bevor der Bestand geprüft wird. Buchen zwei Personen gleichzeitig
     * das letzte Stück, scheitert die zweite Transaktion beim Commit an der Versionsnummer (Risiko R1).
     */
    private Artikel sperreVerfuegbarenArtikel(Long artikelId, Zeitraum zeitraum) {
        Artikel artikel = artikelRepository.findGesperrtById(artikelId)
                .orElseThrow(() -> new NichtGefundenException("Artikel", artikelId));
        if (artikelService.verfuegbar(artikel, zeitraum) < 1) {
            throw new KonfliktException("«" + artikel.getName() + " " + artikel.getGroesse()
                    + "» ist im gewählten Zeitraum nicht mehr verfügbar.");
        }
        return artikel;
    }

    private Reservation findeReservation(Long id) {
        return reservationRepository.findById(id).orElseThrow(() -> new NichtGefundenException("Reservation", id));
    }
}
