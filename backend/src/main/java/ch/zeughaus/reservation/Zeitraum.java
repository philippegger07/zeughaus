package ch.zeughaus.reservation;

import ch.zeughaus.fehler.UngueltigeAnfrageException;

import java.time.LocalDate;

/** Mietzeitraum, beide Tage inklusive. */
public record Zeitraum(LocalDate von, LocalDate bis) {

    public Zeitraum {
        if (von == null || bis == null) {
            throw new UngueltigeAnfrageException("Von und Bis müssen angegeben werden.");
        }
        if (bis.isBefore(von)) {
            throw new UngueltigeAnfrageException("Das Bis-Datum darf nicht vor dem Von-Datum liegen.");
        }
    }

    public static Zeitraum einTag(LocalDate tag) {
        return new Zeitraum(tag, tag);
    }
}
