# Zeughaus: Sportmaterial mieten statt kaufen

Proof of Concept für das Projekt «Idea» im Modul 245. Team: Philipp (Decider, Backend), Ron (Frontend, Recruiting), Noel (Deployment, CI).

**Live:** Frontend `https://…vercel.app` · Backend `https://…onrender.com` *(nach dem Deployment eintragen)*
**Design Sprint:** [Miro-Board](https://miro.com/app/board/uXjVHkcXSwA=/)

## Die Idee

Kinder wachsen jedes Jahr aus Ski und Schuhen heraus, und viele Sportarten probiert man nur ein paar Mal aus. Das Zeughaus ist ein Materialdepot beim Bahnhof:

- **Saisonabo Kinderski** für 29 Fr. pro Monat (November bis April), Grössenwechsel jederzeit gratis
- **Wochenendpakete** für 35 Fr. (Schneeschuhe, Eisklettern, Kite, Tauchen)
- **Live-Bestand** pro Zeitraum, **Werkstatt-Protokoll** für jeden Artikel und **Abholgarantie** am Donnerstag oder Freitag

Der PoC prüft die technisch kritischen Punkte: einen Live-Bestand, der immer stimmt, Reservationen ohne Doppelbuchung und den Grössenwechsel.

## Aufbau

| Ordner | Inhalt | Technik |
|---|---|---|
| [`backend/`](backend/README.md) | REST-API | Spring Boot 3.5, Java 21, JPA, Flyway, PostgreSQL (lokal H2) |
| [`frontend/`](frontend/README.md) | Web-App | React 19, Vite, TypeScript, React Router |

```
Browser ──HTTPS──▶ React (Vercel) ──REST/JSON──▶ Spring Boot (Render, Docker) ──JPA──▶ PostgreSQL
```

## Lokal starten

Voraussetzungen: Java 21 oder neuer, Node 22.

```bash
cd backend && ./mvnw spring-boot:run
```

```bash
cd frontend && npm install && npm run dev
```

Das Frontend läuft auf http://localhost:5173, die API auf http://localhost:8080. Lokal braucht es keine Datenbank: Das Backend startet mit H2 im PostgreSQL-Modus und lädt Beispieldaten.

## Risiken und Massnahmen

| # | Risiko | Auswirkung | Massnahme im PoC |
|---|---|---|---|
| R1 | Zwei Personen reservieren gleichzeitig das letzte Stück | Abholgarantie gebrochen | Optimistisches Locking (`@Version`, `OPTIMISTIC_FORCE_INCREMENT`); der zweite Request erhält 409. Test T1 mit parallelen HTTP-Requests |
| R2 | Bestand bei Überschneidungen, Storno oder Grössenwechsel falsch | Fehlbuchungen | Verfügbarkeit wird nie gespeichert, sondern immer aus den Reservationen berechnet. Grenzfälle in `VerfuegbarkeitTest` |
| R3 | CORS zwischen Vercel und Render blockiert die API | App online nicht nutzbar | Erlaubte Domain über `CORS_ALLOWED_ORIGINS`, API-URL über `VITE_API_URL` |
| R4 | Kaltstart im Free-Tier dauert bis zu einer Minute | Demo wirkt kaputt | Ladeanzeige mit Hinweis nach 3 Sekunden, Health-Check `/actuator/health` |
| R5 | Kostenlose Datenbank läuft ab | Daten weg | Schema und Beispieldaten als Flyway-Migrationen, Datenbank jederzeit neu aufsetzbar |
| R6 | Twint lässt sich ohne Händlervertrag nicht anbinden | Ablauf ohne Bezahlung | Bezahlung bewusst simuliert und in der App so beschriftet |
| R7 | Wenig Zeit, neue Technologien | PoC nicht fertig | Umfang auf Bestand, Reservation, Grössenwechsel und Admin-CRUD begrenzt |
| R8 | Daten von Familien und Kindern | Datenschutz (DSG) | Nur Vorname und E-Mail, keine Kinderdaten, im PoC nur Testdaten |

## Testergebnisse

Alle Tests laufen bei jedem Push automatisch in GitHub Actions (`.github/workflows`). Lokal ausgeführt am 01.12.2026: **41 von 41 Tests bestanden** (25 im Backend, 16 im Frontend).

| Test | Prüft | Ergebnis |
|---|---|---|
| T1 `DoppelbuchungTest` | R1: zwei gleichzeitige Reservationen, 5 Wiederholungen | immer genau 201 und 409 ✅ |
| T2 `VerfuegbarkeitTest` | R2: Überschneidung am Rand, mehrere Reservationen, Storno | ✅ |
| T3 `ReservationApiTest` | Grössenwechsel, Abholfenster, Storno, Validierung, 404 | ✅ |
| T4 `ArtikelApiTest` | CRUD über REST, Werkstattcheck, Löschschutz | ✅ |
| T5 `ArtikelKarte.test.tsx`, `Startseite.test.tsx` | Live-Bestand und deaktivierter Knopf bei 0 | ✅ |

![Testbericht](docs/screenshots/05-testbericht.jpg)

| Live-Bestand auf der Startseite | Reservation mit Werkstatt-Protokoll |
|---|---|
| ![Startseite](docs/screenshots/01-startseite-live-bestand.jpg) | ![Reservation](docs/screenshots/02-reservation-werkstatt-protokoll.jpg) |
| **Bestätigung nach Grössenwechsel** | **Verwaltung (CRUD)** |
| ![Bestätigung](docs/screenshots/03-bestaetigung-groessenwechsel.jpg) | ![Verwaltung](docs/screenshots/04-verwaltung-crud.jpg) |

## Schlussfolgerungen

- **Die Kernidee ist technisch machbar.** Der heikelste Punkt, die Doppelbuchung, lässt sich mit optimistischem Locking ohne zusätzliche Infrastruktur lösen. Der parallele Test zeigt das reproduzierbar.
- **Bestand berechnen statt speichern** macht Storno und Grössenwechsel einfach, weil es nur eine Quelle der Wahrheit gibt.
- **Grenzen des PoC:** Bezahlung, Login und Depot-Logistik fehlen bewusst. Getestet wurde lokal mit H2 im PostgreSQL-Modus. Auf echter PostgreSQL-Datenbank läuft der PoC erst nach dem Deployment.
- **Nächste Schritte:** Deployment auf Vercel und Render, Nutzertest in der Klasse, danach das Saisonabo pro Kind (FA6).

## Bildnachweise

Die Produktfotos stammen von [Unsplash](https://unsplash.com) und stehen unter der [Unsplash-Lizenz](https://unsplash.com/license) (kostenlose Nutzung, auch kommerziell). Sie liegen in `frontend/public/bilder/`.

| Datei | Foto von |
|---|---|
| `kinderski.jpg` | [Greg Rosenke](https://unsplash.com/photos/Kvv2nNYmE6E) |
| `kinderskischuhe.jpg` | [Declan Sun](https://unsplash.com/photos/fZM7Mr9km7g) |
| `schneeschuhe.jpg` | [Greg Rosenke](https://unsplash.com/photos/UkIinksPvT0) |
| `eisklettern.jpg` | [Chaewool Kim](https://unsplash.com/photos/eFmXUF5HBX8) |
| `kite.jpg` | [Rafael Hoyos Weht](https://unsplash.com/photos/BGqfOqMVCyk) |
| `tauchen.jpg` | [NIR HIMI](https://unsplash.com/photos/iBp-lc8NzIQ) |
