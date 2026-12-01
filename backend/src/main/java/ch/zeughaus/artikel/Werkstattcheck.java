package ch.zeughaus.artikel;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

import java.time.LocalDate;

/** Protokoll der Werkstatt: Wer hat den Artikel wann geprüft? Schafft Vertrauen bei den Eltern. */
@Entity
public class Werkstattcheck {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Artikel artikel;

    private LocalDate datum;
    private String pruefer;
    private String bemerkung;

    protected Werkstattcheck() {
    }

    public Werkstattcheck(Artikel artikel, LocalDate datum, String pruefer, String bemerkung) {
        this.artikel = artikel;
        this.datum = datum;
        this.pruefer = pruefer;
        this.bemerkung = bemerkung;
    }

    public LocalDate getDatum() {
        return datum;
    }

    public String getPruefer() {
        return pruefer;
    }

    public String getBemerkung() {
        return bemerkung;
    }
}
