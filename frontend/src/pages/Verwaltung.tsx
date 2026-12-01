import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { ArtikelBild } from '../components/ArtikelBild';
import { Fehlermeldung } from '../components/Fehlermeldung';
import { Ladeanzeige } from '../components/Ladeanzeige';
import { useAnfrage } from '../hooks/useAnfrage';
import type { Artikel, ArtikelAnfrage, Kategorie } from '../types';
import { alsIsoDatum } from '../zeitraum';

const heute = alsIsoDatum(new Date());

export function Verwaltung() {
  const kategorien = useAnfrage(() => api.kategorien(), []);
  const artikel = useAnfrage(() => api.artikel(undefined, { von: heute, bis: heute }), []);
  const [fehler, setFehler] = useState<string | null>(null);

  async function ausfuehren(aktion: () => Promise<unknown>) {
    setFehler(null);
    try {
      await aktion();
      artikel.neuLaden();
    } catch (e) {
      setFehler((e as Error).message);
    }
  }

  if (kategorien.laedt || (artikel.laedt && !artikel.daten)) return <Ladeanzeige />;
  if (kategorien.fehler || artikel.fehler) {
    return <Fehlermeldung text={(kategorien.fehler ?? artikel.fehler)!} nochmal={artikel.neuLaden} />;
  }

  return (
    <section className="bereich">
      <h1>Verwaltung: Artikel und Bestand</h1>
      {fehler && <Fehlermeldung text={fehler} />}
      <NeuerArtikel kategorien={kategorien.daten ?? []} onErstellen={(daten) => ausfuehren(() => api.erstelleArtikel(daten))} />
      <table className="tabelle">
        <thead>
          <tr>
            <th>Bild</th>
            <th>Kategorie</th>
            <th>Artikel</th>
            <th>Grösse</th>
            <th>Bestand</th>
            <th>Heute frei</th>
            <th>Bild-URL</th>
            <th aria-label="Aktionen" />
          </tr>
        </thead>
        <tbody>
          {(artikel.daten ?? []).map((a) => (
            <ArtikelZeile
              key={a.id}
              artikel={a}
              onSpeichern={({ anzahl, bildUrl }) =>
                ausfuehren(() =>
                  api.aktualisiereArtikel(a.id, { kategorieId: a.kategorieId, name: a.name, groesse: a.groesse, anzahl, bildUrl }),
                )
              }
              onLoeschen={() => {
                if (window.confirm(`«${a.name} ${a.groesse}» löschen?`)) ausfuehren(() => api.loescheArtikel(a.id));
              }}
            />
          ))}
        </tbody>
      </table>
    </section>
  );
}

interface ZeileProps {
  artikel: Artikel;
  onSpeichern: (aenderung: { anzahl: number; bildUrl: string }) => void;
  onLoeschen: () => void;
}

function ArtikelZeile({ artikel, onSpeichern, onLoeschen }: ZeileProps) {
  const [anzahl, setAnzahl] = useState(artikel.anzahl);
  const [bildUrl, setBildUrl] = useState(artikel.bildUrl ?? '');
  const geaendert = anzahl !== artikel.anzahl || bildUrl !== (artikel.bildUrl ?? '');

  return (
    <tr>
      <td>
        <ArtikelBild artikel={artikel} className="vorschau" />
      </td>
      <td>{artikel.kategorie}</td>
      <td>{artikel.name}</td>
      <td>{artikel.groesse}</td>
      <td>
        <input
          type="number"
          min={0}
          value={anzahl}
          aria-label={`Bestand ${artikel.name} ${artikel.groesse}`}
          onChange={(e) => setAnzahl(Number(e.target.value))}
        />
      </td>
      <td>{artikel.verfuegbar}</td>
      <td>
        <input
          className="url"
          value={bildUrl}
          placeholder="/bilder/… oder https://…"
          aria-label={`Bild-URL ${artikel.name} ${artikel.groesse}`}
          onChange={(e) => setBildUrl(e.target.value)}
        />
      </td>
      <td className="aktionen-zelle">
        <button type="button" className="knopf klein" disabled={!geaendert} onClick={() => onSpeichern({ anzahl, bildUrl })}>
          Speichern
        </button>
        <button type="button" className="knopf knopf-sekundaer klein" onClick={onLoeschen}>
          Löschen
        </button>
      </td>
    </tr>
  );
}

interface NeuProps {
  kategorien: Kategorie[];
  onErstellen: (daten: ArtikelAnfrage) => void;
}

function NeuerArtikel({ kategorien, onErstellen }: NeuProps) {
  const leer = { kategorieId: kategorien[0]?.id ?? 0, name: '', groesse: '', anzahl: 1, bildUrl: '' };
  const [daten, setDaten] = useState<ArtikelAnfrage>(leer);

  function absenden(event: FormEvent) {
    event.preventDefault();
    onErstellen(daten);
    setDaten(leer);
  }

  return (
    <form className="neu" onSubmit={absenden} aria-label="Neuer Artikel">
      <select value={daten.kategorieId} onChange={(e) => setDaten({ ...daten, kategorieId: Number(e.target.value) })}>
        {kategorien.map((k) => (
          <option key={k.id} value={k.id}>
            {k.name}
          </option>
        ))}
      </select>
      <input placeholder="Name, z. B. Kinderski" value={daten.name} onChange={(e) => setDaten({ ...daten, name: e.target.value })} required />
      <input placeholder="Grösse, z. B. 140 cm" value={daten.groesse} onChange={(e) => setDaten({ ...daten, groesse: e.target.value })} required />
      <input
        type="number"
        min={0}
        aria-label="Anzahl"
        value={daten.anzahl}
        onChange={(e) => setDaten({ ...daten, anzahl: Number(e.target.value) })}
      />
      <input
        placeholder="Bild-URL (optional)"
        value={daten.bildUrl}
        onChange={(e) => setDaten({ ...daten, bildUrl: e.target.value })}
      />
      <button type="submit" className="knopf">
        Hinzufügen
      </button>
    </form>
  );
}
