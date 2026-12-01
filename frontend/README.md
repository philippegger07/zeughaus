# Zeughaus Frontend

React 19 mit Vite und TypeScript. Kundinnen und Kunden sehen den Live-Bestand, reservieren Material und wechseln später die Grösse. Die Verwaltung pflegt Artikel und Bestand.

**Live:** `https://…vercel.app` *(nach dem Deployment eintragen)*

## Starten und testen

```bash
npm install
npm run dev        # http://localhost:5173, erwartet die API auf http://localhost:8080
npm test           # Vitest + React Testing Library
npm run build      # Typecheck und Produktions-Build
```

Die API-Adresse kommt aus `VITE_API_URL` (siehe `.env.example`).

## Seiten

| Pfad | Inhalt |
|---|---|
| `/` | Kategorien, Zeitraum wählen, Live-Bestand pro Grösse |
| `/reservieren/:artikelId` | Werkstatt-Protokoll, Abholfenster, Reservation |
| `/reservation/:id` | Bestätigung, Grösse wechseln, Abholfenster ändern, stornieren |
| `/verwaltung` | Artikel anlegen, Bestand und Bild ändern, löschen |

Dauert eine Antwort länger als drei Sekunden, erklärt die Ladeanzeige, dass der Gratis-Server gerade startet (Risiko R4).

## Deployment (Vercel)

Projekt mit Root-Verzeichnis `frontend` importieren, Framework «Vite». Umgebungsvariable `VITE_API_URL` auf die Render-URL des Backends setzen. `vercel.json` leitet alle Pfade auf `index.html` um, damit Direktlinks wie `/reservation/12` funktionieren.
