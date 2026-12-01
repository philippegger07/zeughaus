package ch.zeughaus.reservation;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;

public final class ReservationDtos {

    private ReservationDtos() {
    }

    public record ReservationAnfrage(
            @NotNull Long artikelId,
            @NotBlank @Size(max = 50) String vorname,
            @NotBlank @Email @Size(max = 120) String email,
            @NotNull @FutureOrPresent LocalDate von,
            @NotNull LocalDate bis,
            @NotNull Abholfenster abholfenster) {
    }

    /** Beide Felder sind optional: Es wird nur geändert, was mitgeschickt wird. */
    public record ReservationAenderung(Long artikelId, Abholfenster abholfenster) {
    }

    public record ReservationAntwort(
            Long id,
            ReservationStatus status,
            Long artikelId,
            String artikel,
            String groesse,
            Long kategorieId,
            String vorname,
            LocalDate von,
            LocalDate bis,
            Abholfenster abholfenster,
            String abholfensterBezeichnung,
            Instant erstelltAm) {

        static ReservationAntwort von(Reservation r) {
            return new ReservationAntwort(r.getId(), r.getStatus(), r.getArtikel().getId(), r.getArtikel().getName(),
                    r.getArtikel().getGroesse(), r.getArtikel().getKategorie().getId(), r.getKunde().getVorname(),
                    r.getVon(), r.getBis(), r.getAbholfenster(), r.getAbholfenster().getBezeichnung(), r.getErstelltAm());
        }
    }
}
