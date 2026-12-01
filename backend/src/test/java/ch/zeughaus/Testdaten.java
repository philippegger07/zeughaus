package ch.zeughaus;

import ch.zeughaus.artikel.Artikel;
import ch.zeughaus.artikel.ArtikelRepository;
import ch.zeughaus.kategorie.Kategorie;
import ch.zeughaus.kategorie.KategorieRepository;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

/** Legt pro Test eigene Daten an, damit die Tests nicht von den Beispieldaten abhängen. */
@Component
public class Testdaten {

    public static final LocalDate IN_EINEM_MONAT = LocalDate.now().plusMonths(1);

    private final KategorieRepository kategorieRepository;
    private final ArtikelRepository artikelRepository;

    public Testdaten(KategorieRepository kategorieRepository, ArtikelRepository artikelRepository) {
        this.kategorieRepository = kategorieRepository;
        this.artikelRepository = artikelRepository;
    }

    public Kategorie kategorie() {
        return kategorieRepository.save(new Kategorie("Testkategorie", "Für Tests", 29, "pro Monat"));
    }

    public Artikel artikel(Kategorie kategorie, String groesse, int anzahl) {
        return artikelRepository.save(new Artikel(kategorie, "Kinderski", groesse, anzahl, null));
    }

    public static String reservationJson(Long artikelId, LocalDate von, LocalDate bis) {
        return reservationJson(artikelId, von, bis, "lena@example.com");
    }

    public static String reservationJson(Long artikelId, LocalDate von, LocalDate bis, String email) {
        return """
                {"artikelId": %d, "vorname": "Lena", "email": "%s",
                 "von": "%s", "bis": "%s", "abholfenster": "FREITAG_12_20"}
                """.formatted(artikelId, email, von, bis);
    }
}
