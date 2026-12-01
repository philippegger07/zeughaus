import { useState } from 'react';
import { api } from '../api';
import { ArtikelKarte } from '../components/ArtikelKarte';
import { Fehlermeldung } from '../components/Fehlermeldung';
import { Ladeanzeige } from '../components/Ladeanzeige';
import { useAnfrage } from '../hooks/useAnfrage';
import type { Kategorie, Zeitraum } from '../types';
import { istGueltig, naechstesWochenende } from '../zeitraum';

export function Startseite() {
  const kategorien = useAnfrage(() => api.kategorien(), []);
  const [gewaehlteId, setGewaehlteId] = useState<number>();
  const [zeitraum, setZeitraum] = useState<Zeitraum>(() => naechstesWochenende());

  const kategorie = kategorien.daten?.find((k) => k.id === gewaehlteId) ?? kategorien.daten?.[0];

  return (
    <>
      <section className="hero">
        <p className="ueberzeile">Für Kinder von 4 bis 10 Jahren und alle, die etwas ausprobieren wollen</p>
        <h1>Niemand braucht Schneeschuhe im Keller. Aber alle wollen sie am richtigen Samstag.</h1>
        <p className="vorteile">
          🔧 Jedes Teil mit Werkstatt-Protokoll · 📍 Depot direkt beim Bahnhof · 🔄 Grösse wechseln per Klick
        </p>
      </section>

      {kategorien.laedt && <Ladeanzeige />}
      {kategorien.fehler && <Fehlermeldung text={kategorien.fehler} nochmal={kategorien.neuLaden} />}

      {kategorien.daten && kategorie && (
        <>
          <nav className="kategorien" aria-label="Kategorien">
            {kategorien.daten.map((k) => (
              <button
                key={k.id}
                type="button"
                className={k.id === kategorie.id ? 'reiter aktiv' : 'reiter'}
                aria-pressed={k.id === kategorie.id}
                onClick={() => setGewaehlteId(k.id)}
              >
                {k.name}
              </button>
            ))}
          </nav>
          <KategorieBereich kategorie={kategorie} zeitraum={zeitraum} onZeitraum={setZeitraum} />
        </>
      )}
    </>
  );
}

interface BereichProps {
  kategorie: Kategorie;
  zeitraum: Zeitraum;
  onZeitraum: (zeitraum: Zeitraum) => void;
}

function KategorieBereich({ kategorie, zeitraum, onZeitraum }: BereichProps) {
  const gueltig = istGueltig(zeitraum);
  const artikel = useAnfrage(
    () => (gueltig ? api.artikel(kategorie.id, zeitraum) : Promise.resolve([])),
    [kategorie.id, zeitraum.von, zeitraum.bis, gueltig],
  );

  return (
    <section className="bereich">
      <div className="kategorie-kopf">
        <div>
          <h2>{kategorie.name}</h2>
          <p>{kategorie.beschreibung}</p>
        </div>
        <p className="preis">
          <strong>{kategorie.preisFranken} Fr.</strong> {kategorie.preisEinheit}
        </p>
      </div>

      <fieldset className="zeitraum">
        <legend>Zeitraum</legend>
        <label>
          Von
          <input type="date" value={zeitraum.von} onChange={(e) => onZeitraum({ ...zeitraum, von: e.target.value })} />
        </label>
        <label>
          Bis
          <input type="date" value={zeitraum.bis} onChange={(e) => onZeitraum({ ...zeitraum, bis: e.target.value })} />
        </label>
      </fieldset>

      {!gueltig && <Fehlermeldung text="Das Bis-Datum darf nicht vor dem Von-Datum liegen." />}
      {artikel.laedt && <Ladeanzeige />}
      {artikel.fehler && <Fehlermeldung text={artikel.fehler} nochmal={artikel.neuLaden} />}
      {artikel.daten && (
        <div className="raster">
          {artikel.daten.map((a) => (
            <ArtikelKarte key={a.id} artikel={a} zeitraum={zeitraum} />
          ))}
        </div>
      )}
    </section>
  );
}
