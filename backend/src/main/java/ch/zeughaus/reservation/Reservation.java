package ch.zeughaus.reservation;

import ch.zeughaus.artikel.Artikel;
import ch.zeughaus.fehler.KonfliktException;
import ch.zeughaus.kunde.Kunde;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

import java.time.Instant;
import java.time.LocalDate;

@Entity
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Artikel artikel;

    @ManyToOne(optional = false)
    private Kunde kunde;

    private LocalDate von;
    private LocalDate bis;

    @Enumerated(EnumType.STRING)
    private Abholfenster abholfenster;

    @Enumerated(EnumType.STRING)
    private ReservationStatus status;

    private Instant erstelltAm;

    protected Reservation() {
    }

    public Reservation(Artikel artikel, Kunde kunde, LocalDate von, LocalDate bis,
                       Abholfenster abholfenster, Instant erstelltAm) {
        this.artikel = artikel;
        this.kunde = kunde;
        this.von = von;
        this.bis = bis;
        this.abholfenster = abholfenster;
        this.status = ReservationStatus.RESERVIERT;
        this.erstelltAm = erstelltAm;
    }

    /** Grössenwechsel: Der alte Artikel wird damit automatisch wieder frei. */
    public void wechsleArtikel(Artikel neuerArtikel) {
        pruefeAktiv();
        this.artikel = neuerArtikel;
    }

    public void aendereAbholfenster(Abholfenster neuesAbholfenster) {
        pruefeAktiv();
        this.abholfenster = neuesAbholfenster;
    }

    public void storniere() {
        pruefeAktiv();
        this.status = ReservationStatus.STORNIERT;
    }

    private void pruefeAktiv() {
        if (status != ReservationStatus.RESERVIERT) {
            throw new KonfliktException("Die Reservation " + id + " ist bereits storniert.");
        }
    }

    public Long getId() {
        return id;
    }

    public Artikel getArtikel() {
        return artikel;
    }

    public Kunde getKunde() {
        return kunde;
    }

    public LocalDate getVon() {
        return von;
    }

    public LocalDate getBis() {
        return bis;
    }

    public Abholfenster getAbholfenster() {
        return abholfenster;
    }

    public ReservationStatus getStatus() {
        return status;
    }

    public Instant getErstelltAm() {
        return erstelltAm;
    }
}
