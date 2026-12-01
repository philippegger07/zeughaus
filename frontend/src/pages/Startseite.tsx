import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { ArtikelKarte } from '../components/ArtikelKarte';
import { Fehlermeldung } from '../components/Fehlermeldung';
import { Icon } from '../components/Icon';
import { Ladeanzeige } from '../components/Ladeanzeige';
import { Vertrauen } from '../components/Vertrauen';
import { useAnfrage } from '../hooks/useAnfrage';
import { preisEinheit } from '../preis';
import type { Kategorie, Zeitraum } from '../types';
import { formatiereDatum, istGueltig, naechstesWochenende } from '../zeitraum';

export function Startseite() {
  const kategorien = useAnfrage(() => api.kategorien(), []);
  const [gewaehlteId, setGewaehlteId] = useState<number>();
  const [zeitraum, setZeitraum] = useState<Zeitraum>(() => naechstesWochenende());
  const [suche, setSuche] = useState('');

  const kategorie = kategorien.daten?.find((k) => k.id === gewaehlteId) ?? kategorien.daten?.[0];

  function zuDenErgebnissen(event: FormEvent) {
    event.preventDefault();
    document.getElementById('angebot')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <section className="hero">
        <h1>Sportmaterial mieten. Ab einem Wochenende.</h1>
        <p className="hero-text">
          Kinderski im Saisonabo, dazu Schneeschuhe, Eiskletter-, Kite- und Tauchausrüstung. Abholung beim Bahnhof.
        </p>

        <form className="suchleiste" role="search" onSubmit={zuDenErgebnissen}>
          <label className="feld">
            <span>Kategorie</span>
            <select
              value={kategorie?.id ?? ''}
              onChange={(e) => setGewaehlteId(Number(e.target.value))}
              disabled={!kategorien.daten}
            >
              {kategorien.daten?.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </label>
          <label className="feld">
            <span>Abholung</span>
            <input type="date" value={zeitraum.von} onChange={(e) => setZeitraum({ ...zeitraum, von: e.target.value })} />
          </label>
          <label className="feld">
            <span>Rückgabe</span>
            <input type="date" value={zeitraum.bis} onChange={(e) => setZeitraum({ ...zeitraum, bis: e.target.value })} />
          </label>
          <label className="feld feld-breit">
            <span>Grösse oder Artikel</span>
            <input type="search" placeholder="z. B. 120 cm" value={suche} onChange={(e) => setSuche(e.target.value)} />
          </label>
          <button type="submit" className="knopf">
            Anzeigen
          </button>
        </form>

        <ul className="fakten">
          <li>
            <Icon name="ort" /> Depot beim Bahnhof
          </li>
          <li>
            <Icon name="kalender" /> Abholung Do 16–20 Uhr oder Fr 12–20 Uhr
          </li>
          <li>
            <Icon name="tausch" /> Grösse wechseln ohne Aufpreis
          </li>
        </ul>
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
                className={k.id === kategorie.id ? 'chip aktiv' : 'chip'}
                aria-pressed={k.id === kategorie.id}
                onClick={() => setGewaehlteId(k.id)}
              >
                {k.name}
              </button>
            ))}
          </nav>
          <Angebot kategorie={kategorie} zeitraum={zeitraum} suche={suche} />
        </>
      )}

      <Vertrauen />
    </>
  );
}

interface AngebotProps {
  kategorie: Kategorie;
  zeitraum: Zeitraum;
  suche: string;
}

function Angebot({ kategorie, zeitraum, suche }: AngebotProps) {
  const gueltig = istGueltig(zeitraum);
  const artikel = useAnfrage(
    () => (gueltig ? api.artikel(kategorie.id, zeitraum) : Promise.resolve([])),
    [kategorie.id, zeitraum.von, zeitraum.bis, gueltig],
  );

  const begriff = suche.trim().toLowerCase();
  const treffer = (artikel.daten ?? []).filter((a) => `${a.name} ${a.groesse}`.toLowerCase().includes(begriff));

  return (
    <section id="angebot" className="angebot">
      <header className="angebot-kopf">
        <div>
          <h2>{kategorie.name}</h2>
          <p>{kategorie.beschreibung}</p>
        </div>
        <p className="preis preis-gross">
          <strong>{kategorie.preisFranken} Fr.</strong> {preisEinheit(kategorie)}
        </p>
      </header>

      {!gueltig && <Fehlermeldung text="Die Rückgabe muss am selben Tag oder nach der Abholung sein." />}
      {artikel.laedt && <Ladeanzeige />}
      {artikel.fehler && <Fehlermeldung text={artikel.fehler} nochmal={artikel.neuLaden} />}
      {artikel.daten && gueltig && (
        <>
          <p className="angebot-info">
            {treffer.length} Artikel · Verfügbarkeit vom {formatiereDatum(zeitraum.von)} bis{' '}
            {formatiereDatum(zeitraum.bis)}
          </p>
          {treffer.length === 0 ? (
            <p className="leer">Keine Artikel passen zu «{suche}». Versuchen Sie eine andere Grösse.</p>
          ) : (
            <div className="raster">
              {treffer.map((a) => (
                <ArtikelKarte key={a.id} artikel={a} kategorie={kategorie} zeitraum={zeitraum} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
