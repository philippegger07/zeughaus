package ch.zeughaus.fehler;

import org.springframework.dao.ConcurrencyFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.Map;
import java.util.TreeMap;

@RestControllerAdvice
public class FehlerHandler {

    public record Fehler(String fehler, Map<String, String> felder) {

        static Fehler von(String fehler) {
            return new Fehler(fehler, Map.of());
        }
    }

    @ExceptionHandler(NichtGefundenException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    Fehler nichtGefunden(NichtGefundenException e) {
        return Fehler.von(e.getMessage());
    }

    @ExceptionHandler(KonfliktException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Fehler konflikt(KonfliktException e) {
        return Fehler.von(e.getMessage());
    }

    /** Zwei gleichzeitige Reservationen auf denselben Artikel: nur die erste gewinnt (Risiko R1). */
    @ExceptionHandler(ConcurrencyFailureException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Fehler gleichzeitigeAenderung() {
        return Fehler.von("Der Artikel wurde gerade von jemand anderem reserviert. Bitte erneut versuchen.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Fehler integritaet() {
        return Fehler.von("Der Datensatz wird noch verwendet und kann nicht geändert werden.");
    }

    @ExceptionHandler(UngueltigeAnfrageException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Fehler ungueltigeAnfrage(UngueltigeAnfrageException e) {
        return Fehler.von(e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Fehler ungueltig(MethodArgumentNotValidException e) {
        Map<String, String> felder = new TreeMap<>();
        e.getBindingResult().getFieldErrors()
                .forEach(fehler -> felder.putIfAbsent(fehler.getField(), fehler.getDefaultMessage()));
        return new Fehler("Ungültige Eingabe", felder);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Fehler unlesbar() {
        return Fehler.von("Die Anfrage konnte nicht gelesen werden.");
    }
}
