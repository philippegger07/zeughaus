import { Link } from 'react-router-dom';
import type { Artikel, Zeitraum } from '../types';
import { formatiereDatum } from '../zeitraum';

interface Props {
  artikel: Artikel;
  zeitraum: Zeitraum;
}

export function ArtikelKarte({ artikel, zeitraum }: Props) {
  const ausgebucht = artikel.verfuegbar === 0;
  const check = artikel.letzterWerkstattcheck;
  const ziel = `/reservieren/${artikel.id}?${new URLSearchParams({ von: zeitraum.von, bis: zeitraum.bis })}`;

  return (
    <article className="karte">
      <h3>
        {artikel.name} <span className="groesse">{artikel.groesse}</span>
      </h3>
      <p className={ausgebucht ? 'bestand bestand-leer' : 'bestand'}>
        {ausgebucht ? 'Im Zeitraum ausgebucht' : `noch ${artikel.verfuegbar} frei`}
      </p>
      {check && (
        <p className="werkstatt">
          🔧 Geprüft am {formatiereDatum(check.datum)} von {check.pruefer}
        </p>
      )}
      {ausgebucht ? (
        <button type="button" className="knopf" disabled>
          Reservieren
        </button>
      ) : (
        <Link className="knopf" to={ziel}>
          Reservieren
        </Link>
      )}
    </article>
  );
}
