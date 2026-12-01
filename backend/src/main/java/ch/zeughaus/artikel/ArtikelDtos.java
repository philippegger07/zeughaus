package ch.zeughaus.artikel;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public final class ArtikelDtos {

    private ArtikelDtos() {
    }

    /** Bilder sind entweder Dateien des Frontends ({@code /bilder/…}) oder externe HTTPS-Adressen. */
    public record ArtikelAnfrage(
            @NotNull Long kategorieId,
            @NotBlank String name,
            @NotBlank String groesse,
            @Min(0) int anzahl,
            @Size(max = 500) @Pattern(regexp = "^$|^(/|https://)\\S+$", message = "muss mit / oder https:// beginnen")
            String bildUrl) {
    }

    public record WerkstattcheckAnfrage(
            @NotNull @PastOrPresent LocalDate datum,
            @NotBlank String pruefer,
            String bemerkung) {
    }

    public record WerkstattcheckAntwort(LocalDate datum, String pruefer, String bemerkung) {

        static WerkstattcheckAntwort von(Werkstattcheck check) {
            return new WerkstattcheckAntwort(check.getDatum(), check.getPruefer(), check.getBemerkung());
        }
    }

    public record ArtikelAntwort(
            Long id,
            Long kategorieId,
            String kategorie,
            String name,
            String groesse,
            int anzahl,
            int verfuegbar,
            String bildUrl,
            WerkstattcheckAntwort letzterWerkstattcheck) {
    }
}
