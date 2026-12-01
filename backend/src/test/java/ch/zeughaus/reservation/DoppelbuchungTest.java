package ch.zeughaus.reservation;

import ch.zeughaus.Testdaten;
import ch.zeughaus.artikel.Artikel;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.RepeatedTest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;

import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static ch.zeughaus.Testdaten.IN_EINEM_MONAT;
import static ch.zeughaus.Testdaten.reservationJson;
import static org.assertj.core.api.Assertions.assertThat;

/**
 * T1: Zwei Personen reservieren gleichzeitig das letzte Stück (Risiko R1).
 * Läuft über echte HTTP-Requests, damit jede Anfrage eine eigene Transaktion hat.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class DoppelbuchungTest {

    @Autowired
    TestRestTemplate rest;
    @Autowired
    Testdaten testdaten;

    @RepeatedTest(5)
    @DisplayName("Gleichzeitige Reservationen: genau eine gewinnt, die andere erhält 409")
    void nurEineReservationGewinnt() throws Exception {
        Artikel letztesStueck = testdaten.artikel(testdaten.kategorie(), "120 cm", 1);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        CountDownLatch start = new CountDownLatch(1);
        List<Future<HttpStatusCode>> antworten;
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            antworten = List.of(
                    pool.submit(reserviere(letztesStueck, "anna@example.com", headers, start)),
                    pool.submit(reserviere(letztesStueck, "ben@example.com", headers, start)));
            start.countDown();
        }

        List<Integer> codes = antworten.stream().map(DoppelbuchungTest::status).sorted().toList();
        assertThat(codes).containsExactly(201, 409);
    }

    /** Zwei verschiedene Personen, damit nur die Sperre auf dem Artikel den Konflikt auslösen kann. */
    private Callable<HttpStatusCode> reserviere(Artikel artikel, String email, HttpHeaders headers, CountDownLatch start) {
        var anfrage = new HttpEntity<>(reservationJson(artikel.getId(), IN_EINEM_MONAT, IN_EINEM_MONAT, email), headers);
        return () -> {
            start.await();
            return rest.postForEntity("/api/reservationen", anfrage, String.class).getStatusCode();
        };
    }

    private static int status(Future<HttpStatusCode> antwort) {
        try {
            return antwort.get().value();
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
