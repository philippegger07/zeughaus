package ch.zeughaus.reservation;

import ch.zeughaus.Testdaten;
import ch.zeughaus.artikel.Artikel;
import ch.zeughaus.kategorie.Kategorie;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static ch.zeughaus.Testdaten.IN_EINEM_MONAT;
import static ch.zeughaus.Testdaten.reservationJson;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ReservationApiTest {

    private static final LocalDate VON = IN_EINEM_MONAT;
    private static final LocalDate BIS = IN_EINEM_MONAT.plusDays(2);

    @Autowired
    MockMvc mockMvc;
    @Autowired
    ObjectMapper objectMapper;
    @Autowired
    Testdaten testdaten;

    Kategorie kategorie;
    Artikel ski120;

    @BeforeEach
    void setUp() {
        kategorie = testdaten.kategorie();
        ski120 = testdaten.artikel(kategorie, "120 cm", 1);
    }

    @Test
    @DisplayName("Reservation wird erstellt und ist danach abrufbar")
    void reservationErstellen() throws Exception {
        long id = reserviere(ski120.getId());

        mockMvc.perform(get("/api/reservationen/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESERVIERT"))
                .andExpect(jsonPath("$.groesse").value("120 cm"))
                .andExpect(jsonPath("$.abholfensterBezeichnung").value("Freitag, 12–20 Uhr"));
    }

    @Test
    @DisplayName("Das letzte Stück kann nur einmal reserviert werden (409 Conflict)")
    void letztesStueckNurEinmal() throws Exception {
        reserviere(ski120.getId());

        mockMvc.perform(post("/api/reservationen").contentType(MediaType.APPLICATION_JSON)
                        .content(reservationJson(ski120.getId(), VON, BIS)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.fehler", containsString("nicht mehr verfügbar")));
    }

    @Test
    @DisplayName("T3: Grössenwechsel gibt die alte Grösse frei und belegt die neue")
    void groessenwechsel() throws Exception {
        Artikel ski130 = testdaten.artikel(kategorie, "130 cm", 2);
        long id = reserviere(ski120.getId());

        mockMvc.perform(put("/api/reservationen/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"artikelId\": %d}".formatted(ski130.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.groesse").value("130 cm"));

        assertVerfuegbar(ski120, 1);
        assertVerfuegbar(ski130, 1);
    }

    @Test
    @DisplayName("Wechsel in eine andere Kategorie wird abgelehnt")
    void wechselAndereKategorie() throws Exception {
        Artikel fremd = testdaten.artikel(testdaten.kategorie(), "M", 5);
        long id = reserviere(ski120.getId());

        mockMvc.perform(put("/api/reservationen/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"artikelId\": %d}".formatted(fremd.getId())))
                .andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Abholfenster kann geändert werden")
    void abholfensterAendern() throws Exception {
        long id = reserviere(ski120.getId());

        mockMvc.perform(put("/api/reservationen/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"abholfenster\": \"DONNERSTAG_16_20\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.abholfenster").value("DONNERSTAG_16_20"));
    }

    @Test
    @DisplayName("Stornieren gibt den Artikel frei; zweimal stornieren ist ein Konflikt")
    void stornieren() throws Exception {
        long id = reserviere(ski120.getId());

        mockMvc.perform(delete("/api/reservationen/{id}", id)).andExpect(status().isNoContent());
        assertVerfuegbar(ski120, 1);
        mockMvc.perform(delete("/api/reservationen/{id}", id)).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Ungültige Eingaben liefern 400 mit den fehlerhaften Feldern")
    void ungueltigeEingabe() throws Exception {
        mockMvc.perform(post("/api/reservationen").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"artikelId": %d, "vorname": "", "email": "keine-mail",
                                 "von": "%s", "bis": "%s", "abholfenster": "FREITAG_12_20"}
                                """.formatted(ski120.getId(), VON, BIS)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.felder.vorname").exists())
                .andExpect(jsonPath("$.felder.email").exists());
    }

    @Test
    @DisplayName("Bis vor Von liefert 400")
    void bisVorVon() throws Exception {
        mockMvc.perform(post("/api/reservationen").contentType(MediaType.APPLICATION_JSON)
                        .content(reservationJson(ski120.getId(), BIS, VON)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Unbekannte Reservation liefert 404")
    void unbekannteReservation() throws Exception {
        mockMvc.perform(get("/api/reservationen/{id}", 999_999)).andExpect(status().isNotFound());
    }

    private long reserviere(Long artikelId) throws Exception {
        String antwort = mockMvc.perform(post("/api/reservationen").contentType(MediaType.APPLICATION_JSON)
                        .content(reservationJson(artikelId, VON, BIS)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(antwort).get("id").asLong();
    }

    private void assertVerfuegbar(Artikel artikel, int erwartet) throws Exception {
        mockMvc.perform(get("/api/artikel/{id}", artikel.getId()).param("von", VON.toString()).param("bis", BIS.toString()))
                .andExpect(jsonPath("$.verfuegbar").value(erwartet));
    }
}
