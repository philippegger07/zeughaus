import { Link } from 'react-router-dom';
import { preisEinheit } from '../preis';
import type { Artikel, Kategorie, Zeitraum } from '../types';
import { formatiereDatum } from '../zeitraum';
import { Icon } from './Icon';

interface Props {
  artikel: Artikel;
  kategorie: Kategorie;
  zeitraum: Zeitraum;
}

export function ArtikelKarte({ artikel, kategorie, zeitraum }: Props) {
  const ausgebucht = artikel.verfuegbar === 0;
  const check = artikel.letzterWerkstattcheck;
  const ziel = `/reservieren/${artikel.id}?${new URLSearchParams({ von: zeitraum.von, bis: zeitraum.bis })}`;

  const inhalt = (
    <>
      <div className="karte-bild">
        <Icon name="berg" groesse={40} />
      </div>
      <div className="karte-inhalt">
        <h3>{artikel.name}</h3>
        <p className="karte-meta">
          {artikel.groesse}
          {check && <> · Geprüft {formatiereDatum(check.datum)}</>}
        </p>
        <div className="karte-fuss">
          <p className="preis">
            <strong>{kategorie.preisFranken} Fr.</strong> {preisEinheit(kategorie)}
          </p>
          <Verfuegbarkeit anzahl={artikel.verfuegbar} />
        </div>
      </div>
    </>
  );

  return ausgebucht ? (
    <article className="karte karte-ausgebucht">{inhalt}</article>
  ) : (
    <article className="karte">
      <Link className="karte-link" to={ziel} aria-label={`${artikel.name} ${artikel.groesse} ansehen und reservieren`}>
        {inhalt}
      </Link>
    </article>
  );
}

function Verfuegbarkeit({ anzahl }: { anzahl: number }) {
  if (anzahl === 0) return <span className="status status-leer">Ausgebucht</span>;
  if (anzahl === 1) return <span className="status status-knapp">Nur noch 1 frei</span>;
  return <span className="status">{anzahl} verfügbar</span>;
}
