package ch.zeughaus.reservation;

import ch.zeughaus.reservation.ReservationDtos.ReservationAenderung;
import ch.zeughaus.reservation.ReservationDtos.ReservationAnfrage;
import ch.zeughaus.reservation.ReservationDtos.ReservationAntwort;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reservationen")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationAntwort erstelle(@Valid @RequestBody ReservationAnfrage anfrage) {
        return reservationService.erstelle(anfrage);
    }

    @GetMapping("/{id}")
    public ReservationAntwort finde(@PathVariable Long id) {
        return reservationService.finde(id);
    }

    @PutMapping("/{id}")
    public ReservationAntwort aendere(@PathVariable Long id, @RequestBody ReservationAenderung aenderung) {
        return reservationService.aendere(id, aenderung);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void storniere(@PathVariable Long id) {
        reservationService.storniere(id);
    }
}
