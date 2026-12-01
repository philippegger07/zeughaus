package ch.zeughaus.artikel;

import ch.zeughaus.artikel.ArtikelDtos.ArtikelAnfrage;
import ch.zeughaus.artikel.ArtikelDtos.ArtikelAntwort;
import ch.zeughaus.artikel.ArtikelDtos.WerkstattcheckAnfrage;
import ch.zeughaus.artikel.ArtikelDtos.WerkstattcheckAntwort;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/artikel")
public class ArtikelController {

    private final ArtikelService artikelService;

    public ArtikelController(ArtikelService artikelService) {
        this.artikelService = artikelService;
    }

    @GetMapping
    public List<ArtikelAntwort> alle(@RequestParam(required = false) Long kategorieId,
                                     @RequestParam(required = false) LocalDate von,
                                     @RequestParam(required = false) LocalDate bis) {
        return artikelService.alle(kategorieId, von, bis);
    }

    @GetMapping("/{id}")
    public ArtikelAntwort einer(@PathVariable Long id,
                                @RequestParam(required = false) LocalDate von,
                                @RequestParam(required = false) LocalDate bis) {
        return artikelService.einer(id, von, bis);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ArtikelAntwort erstelle(@Valid @RequestBody ArtikelAnfrage anfrage) {
        return artikelService.erstelle(anfrage);
    }

    @PutMapping("/{id}")
    public ArtikelAntwort aktualisiere(@PathVariable Long id, @Valid @RequestBody ArtikelAnfrage anfrage) {
        return artikelService.aktualisiere(id, anfrage);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void loesche(@PathVariable Long id) {
        artikelService.loesche(id);
    }

    @PostMapping("/{id}/werkstattchecks")
    @ResponseStatus(HttpStatus.CREATED)
    public WerkstattcheckAntwort erfasseWerkstattcheck(@PathVariable Long id,
                                                       @Valid @RequestBody WerkstattcheckAnfrage anfrage) {
        return artikelService.erfasseWerkstattcheck(id, anfrage);
    }
}
