# Zeughaus Backend

REST-API mit Spring Boot 3.5 (Java 21), Spring Data JPA und Flyway.

**Live:** `https://…onrender.com` *(nach dem Deployment eintragen)* · Health-Check: `/actuator/health`

## Starten und testen

```bash
./mvnw spring-boot:run   # API auf http://localhost:8080 mit H2 und Beispieldaten
./mvnw verify            # alle Tests
```

## Endpunkte

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/kategorien` | alle Kategorien mit Preis |
| GET | `/api/artikel?kategorieId=&von=&bis=` | Artikel mit freier Menge im Zeitraum |
| GET | `/api/artikel/{id}?von=&bis=` | ein Artikel mit letztem Werkstattcheck |
| POST, PUT, DELETE | `/api/artikel[/{id}]` | Verwaltung (CRUD), inkl. `bildUrl` (`/bilder/…` oder `https://…`) |
| POST | `/api/artikel/{id}/werkstattchecks` | Werkstattcheck erfassen |
| POST | `/api/reservationen` | reservieren (409 bei Doppelbuchung) |
| GET | `/api/reservationen/{id}` | Reservation anzeigen |
| PUT | `/api/reservationen/{id}` | Grösse wechseln oder Abholfenster ändern |
| DELETE | `/api/reservationen/{id}` | stornieren |

Fehler kommen immer als JSON zurück, z. B. `{"fehler": "…", "felder": {"email": "…"}}`.

## Wie Doppelbuchungen verhindert werden

Vor jeder Reservation lädt `ReservationService` den Artikel mit `OPTIMISTIC_FORCE_INCREMENT`. Beim Commit erhöht Hibernate die Versionsnummer des Artikels. Prüfen zwei Transaktionen gleichzeitig den letzten freien Bestand, scheitert die zweite an der veralteten Version. Der `FehlerHandler` übersetzt das in 409 Conflict. Die freie Menge wird nie gespeichert, sondern aus den aktiven, sich überschneidenden Reservationen berechnet.

## Deployment (Render)

Das `Dockerfile` baut ein schlankes JRE-Image. Auf Render als Web Service mit Runtime «Docker» und Root-Verzeichnis `backend` anlegen, dazu eine PostgreSQL-Datenbank. Umgebungsvariablen:

| Variable | Beispiel |
|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://<host>:5432/<datenbank>` |
| `SPRING_DATASOURCE_USERNAME` / `_PASSWORD` | Zugangsdaten der Render-Datenbank |
| `CORS_ALLOWED_ORIGINS` | `https://zeughaus.vercel.app` |

Flyway legt Tabellen und Beispieldaten beim ersten Start an. `render.yaml` im Wurzelordner beschreibt dieselbe Konfiguration als Blueprint.
