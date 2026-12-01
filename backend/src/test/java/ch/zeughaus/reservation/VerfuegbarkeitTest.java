package ch.zeughaus.reservation;

import ch.zeughaus.Testdaten;
import ch.zeughaus.artikel.Artikel;
import ch.zeughaus.artikel.ArtikelService;
import ch.zeughaus.kunde.Kunde;
import ch.zeughaus.kunde.KundeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;

import static ch.zeughaus.Testdaten.IN_EINEM_MONAT;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** T2: Die freie Menge muss in allen Grenzfällen stimmen (Risiko R2). */
@SpringBootTest
@Transactional
class VerfuegbarkeitTest {

    @Autowired
    Testdaten testdaten;
    @Autowired
    ArtikelService artikelService;
    @Autowired
    ReservationRepository reservationRepository;
    @Autowired
    KundeRepository kundeRepository;

    Artikel artikel;
    Kunde kunde;

    @BeforeEach
    void setUp() {
        artikel = testdaten.artikel(testdaten.kategorie(), "120 cm", 3);
        kunde = kundeRepository.save(new Kunde("Lena", "lena@example.com"));
        reserviere(tag(10), tag(12));
    }

    @Test
    @DisplayName("Zeitraum ohne Überschneidung: der ganze Bestand ist frei")
    void ohneUeberschneidung() {
        assertThat(frei(tag(1), tag(9))).isEqualTo(3);
        assertThat(frei(tag(13), tag(20))).isEqualTo(3);
    }

    @Test
    @DisplayName("Überschneidung am Rand zählt, weil Abhol- und Rückgabetag zum Zeitraum gehören")
    void ueberschneidungAmRand() {
        assertThat(frei(tag(8), tag(10))).isEqualTo(2);
        assertThat(frei(tag(12), tag(14))).isEqualTo(2);
    }

    @Test
    @DisplayName("Mehrere Reservationen werden zusammengezählt")
    void mehrereReservationen() {
        reserviere(tag(11), tag(11));
        reserviere(tag(5), tag(15));

        assertThat(frei(tag(11), tag(11))).isZero();
        assertThat(frei(tag(14), tag(14))).isEqualTo(2);
    }

    @Test
    @DisplayName("Stornierte Reservationen geben den Artikel wieder frei")
    void stornierteZaehlenNicht() {
        reserviere(tag(10), tag(12)).storniere();

        assertThat(frei(tag(10), tag(12))).isEqualTo(2);
    }

    @Test
    @DisplayName("Bis vor Von ist ein ungültiger Zeitraum")
    void ungueltigerZeitraum() {
        assertThatThrownBy(() -> new Zeitraum(tag(5), tag(4)))
                .hasMessageContaining("nicht vor dem Von-Datum");
    }

    private int frei(LocalDate von, LocalDate bis) {
        return artikelService.verfuegbar(artikel, new Zeitraum(von, bis));
    }

    private Reservation reserviere(LocalDate von, LocalDate bis) {
        return reservationRepository.save(
                new Reservation(artikel, kunde, von, bis, Abholfenster.FREITAG_12_20, Instant.now()));
    }

    private static LocalDate tag(int tag) {
        return IN_EINEM_MONAT.withDayOfMonth(tag);
    }
}
