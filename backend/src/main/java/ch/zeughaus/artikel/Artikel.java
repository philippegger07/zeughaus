package ch.zeughaus.artikel;

import ch.zeughaus.kategorie.Kategorie;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Version;

/**
 * Ein Mietartikel in einer bestimmten Grösse, z. B. «Kinderski 120 cm».
 * {@code anzahl} ist der physische Bestand im Depot.
 */
@Entity
public class Artikel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Kategorie kategorie;

    private String name;
    private String groesse;
    private int anzahl;
    private String bildUrl;

    /** Wird bei jeder Reservation erhöht, damit gleichzeitige Buchungen sich gegenseitig erkennen. */
    @Version
    private long version;

    protected Artikel() {
    }

    public Artikel(Kategorie kategorie, String name, String groesse, int anzahl, String bildUrl) {
        aendere(kategorie, name, groesse, anzahl, bildUrl);
    }

    public void aendere(Kategorie kategorie, String name, String groesse, int anzahl, String bildUrl) {
        this.kategorie = kategorie;
        this.name = name;
        this.groesse = groesse;
        this.anzahl = anzahl;
        this.bildUrl = bildUrl;
    }

    public Long getId() {
        return id;
    }

    public Kategorie getKategorie() {
        return kategorie;
    }

    public String getName() {
        return name;
    }

    public String getGroesse() {
        return groesse;
    }

    public int getAnzahl() {
        return anzahl;
    }

    public String getBildUrl() {
        return bildUrl;
    }
}
