package ch.zeughaus.artikel;

import ch.zeughaus.Testdaten;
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
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** T4: CRUD für Artikel über die REST-Schnittstelle. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ArtikelApiTest {

    @Autowired
    MockMvc mockMvc;
    @Autowired
    ObjectMapper objectMapper;
    @Autowired
    Testdaten testdaten;

    Kategorie kategorie;

    @BeforeEach
    void setUp() {
        kategorie = testdaten.kategorie();
    }

    @Test
    @DisplayName("Artikel erstellen, lesen, ändern und löschen")
    void crud() throws Exception {
        String antwort = mockMvc.perform(post("/api/artikel").contentType(MediaType.APPLICATION_JSON)
                        .content(artikelJson("Kinderski", "140 cm", 3)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.verfuegbar").value(3))
                .andReturn().getResponse().getContentAsString();
        long id = objectMapper.readTree(antwort).get("id").asLong();

        mockMvc.perform(get("/api/artikel/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.groesse").value("140 cm"));

        mockMvc.perform(put("/api/artikel/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content(artikelJson("Kinderski", "140 cm", 5)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.anzahl").value(5));

        mockMvc.perform(delete("/api/artikel/{id}", id)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/artikel/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Bild-URL wird gespeichert, geändert und bei leerer Eingabe entfernt")
    void bildUrl() throws Exception {
        String antwort = mockMvc.perform(post("/api/artikel").contentType(MediaType.APPLICATION_JSON)
                        .content(artikelJson("Kinderski", "140 cm", 1, "/bilder/kinderski.jpg")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.bildUrl").value("/bilder/kinderski.jpg"))
                .andReturn().getResponse().getContentAsString();
        long id = objectMapper.readTree(antwort).get("id").asLong();

        mockMvc.perform(put("/api/artikel/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content(artikelJson("Kinderski", "140 cm", 1, "https://images.example.com/ski.jpg")))
                .andExpect(jsonPath("$.bildUrl").value("https://images.example.com/ski.jpg"));

        mockMvc.perform(put("/api/artikel/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content(artikelJson("Kinderski", "140 cm", 1, "")))
                .andExpect(jsonPath("$.bildUrl").doesNotExist());
    }

    @Test
    @DisplayName("Unsichere Bild-Adressen werden abgelehnt")
    void unsichereBildUrl() throws Exception {
        mockMvc.perform(post("/api/artikel").contentType(MediaType.APPLICATION_JSON)
                        .content(artikelJson("Kinderski", "140 cm", 1, "javascript:alert(1)")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.felder.bildUrl").exists());
    }

    @Test
    @DisplayName("Liste nach Kategorie gefiltert")
    void listeNachKategorie() throws Exception {
        testdaten.artikel(kategorie, "100 cm", 2);
        testdaten.artikel(kategorie, "110 cm", 2);

        mockMvc.perform(get("/api/artikel").param("kategorieId", kategorie.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    @DisplayName("Kategorien und Beispieldaten aus der Migration sind vorhanden")
    void beispieldaten() throws Exception {
        mockMvc.perform(get("/api/kategorien"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))))
                .andExpect(jsonPath("$[0].name").value("Saisonabo Kinderski"));

        mockMvc.perform(get("/api/artikel"))
                .andExpect(jsonPath("$[0].bildUrl").value("/bilder/kinderski.jpg"));
    }

    @Test
    @DisplayName("Werkstattcheck wird erfasst und beim Artikel angezeigt")
    void werkstattcheck() throws Exception {
        Artikel artikel = testdaten.artikel(kategorie, "120 cm", 1);

        mockMvc.perform(post("/api/artikel/{id}/werkstattchecks", artikel.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"datum": "%s", "pruefer": "Sandra K.", "bemerkung": "Bindung eingestellt"}
                                """.formatted(LocalDate.now())))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/artikel/{id}", artikel.getId()))
                .andExpect(jsonPath("$.letzterWerkstattcheck.pruefer").value("Sandra K."));
    }

    @Test
    @DisplayName("Artikel mit Reservationen kann nicht gelöscht werden")
    void loeschenMitReservation() throws Exception {
        Artikel artikel = testdaten.artikel(kategorie, "120 cm", 1);
        mockMvc.perform(post("/api/reservationen").contentType(MediaType.APPLICATION_JSON)
                        .content(reservationJson(artikel.getId(), IN_EINEM_MONAT, IN_EINEM_MONAT)))
                .andExpect(status().isCreated());

        mockMvc.perform(delete("/api/artikel/{id}", artikel.getId())).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Ungültiger Artikel und unbekannte Kategorie werden abgelehnt")
    void ungueltig() throws Exception {
        mockMvc.perform(post("/api/artikel").contentType(MediaType.APPLICATION_JSON)
                        .content(artikelJson("", "120 cm", -1)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.felder.name").exists())
                .andExpect(jsonPath("$.felder.anzahl").exists());

        mockMvc.perform(post("/api/artikel").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"kategorieId": 999999, "name": "Ski", "groesse": "120 cm", "anzahl": 1}
                                """))
                .andExpect(status().isNotFound());
    }

    private String artikelJson(String name, String groesse, int anzahl) {
        return artikelJson(name, groesse, anzahl, "");
    }

    private String artikelJson(String name, String groesse, int anzahl, String bildUrl) {
        return """
                {"kategorieId": %d, "name": "%s", "groesse": "%s", "anzahl": %d, "bildUrl": "%s"}
                """.formatted(kategorie.getId(), name, groesse, anzahl, bildUrl);
    }
}
