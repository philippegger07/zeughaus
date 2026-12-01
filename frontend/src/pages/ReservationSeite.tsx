import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { Fehlermeldung } from '../components/Fehlermeldung';
import { Icon } from '../components/Icon';
import { Ladeanzeige } from '../components/Ladeanzeige';
import { useAnfrage } from '../hooks/useAnfrage';
import { ABHOLFENSTER, type Abholfenster, type Reservation } from '../types';
import { formatiereDatum } from '../zeitraum';

export function ReservationSeite() {
  const id = Number(useParams().id);
  const geladen = useAnfrage(() => api.reservation(id), [id]);
  const [aktualisiert, setAktualisiert] = useState<Reservation | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);

  const reservation = aktualisiert ?? geladen.daten;

  async function ausfuehren(aktion: () => Promise<Reservation>) {
    setFehler(null);
    try {
      setAktualisiert(await aktion());
    } catch (e) {
      setFehler((e as Error).message);
    }
  }

  async function stornieren() {
    if (!window.confirm('Reservation stornieren? Das Material wird sofort wieder freigegeben.')) return;
    await ausfuehren(async () => {
      await api.storniere(id);
      return api.reservation(id);
    });
  }

  if (geladen.laedt && !reservation) return <Ladeanzeige />;
  if (geladen.fehler) return <Fehlermeldung text={geladen.fehler} nochmal={geladen.neuLaden} />;
  if (!reservation) return null;

  const aktiv = reservation.status === 'RESERVIERT';

  return (
    <section className="bestaetigung">
      {aktiv ? (
        <p className="bestaetigung-status">
          <Icon name="haken" /> Reserviert
        </p>
      ) : (
        <p className="bestaetigung-status storniert">Storniert</p>
      )}
      <h1>{aktiv ? `${reservation.vorname}, Ihr Material liegt bereit.` : 'Diese Reservation ist storniert.'}</h1>
      {aktiv && <p>Zeigen Sie bei der Abholung einfach Ihre Reservationsnummer.</p>}

      <dl className="liste zusammenfassung">
        <dt>Reservationsnummer</dt>
        <dd className="nummer">ZH-{String(reservation.id).padStart(5, '0')}</dd>
        <dt>Artikel</dt>
        <dd>
          {reservation.artikel}, {reservation.groesse}
        </dd>
        <dt>Zeitraum</dt>
        <dd>
          {formatiereDatum(reservation.von)} bis {formatiereDatum(reservation.bis)}
        </dd>
        <dt>Abholung</dt>
        <dd>{reservation.abholfensterBezeichnung}, Depot beim Bahnhof</dd>
        <dt>Bezahlung</dt>
        <dd>Bezahlt (im Prototyp simuliert)</dd>
      </dl>

      {fehler && <Fehlermeldung text={fehler} />}

      {aktiv && (
        <div className="aendern">
          <h2>Etwas ändern</h2>
          <div className="aendern-felder">
            <GroessenWechsel
              reservation={reservation}
              onWechsel={(artikelId) => ausfuehren(() => api.aendereReservation(id, { artikelId }))}
            />
            <label className="feld">
              <span>Abholfenster</span>
              <select
                value={reservation.abholfenster}
                onChange={(e) => ausfuehren(() => api.aendereReservation(id, { abholfenster: e.target.value as Abholfenster }))}
              >
                {(Object.keys(ABHOLFENSTER) as Abholfenster[]).map((fenster) => (
                  <option key={fenster} value={fenster}>
                    {ABHOLFENSTER[fenster]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button type="button" className="knopf-text" onClick={stornieren}>
            Reservation stornieren
          </button>
        </div>
      )}
      <Link to="/" className="zurueck">
        Weiteres Material mieten
      </Link>
    </section>
  );
}

interface WechselProps {
  reservation: Reservation;
  onWechsel: (artikelId: number) => void;
}

/** Kind gewachsen? Alle anderen Grössen desselben Artikels in derselben Kategorie zur Auswahl. */
function GroessenWechsel({ reservation, onWechsel }: WechselProps) {
  const { von, bis } = reservation;
  const alternativen = useAnfrage(
    () => api.artikel(reservation.kategorieId, { von, bis }),
    [reservation.kategorieId, von, bis, reservation.artikelId],
  );

  const andereGroessen = (alternativen.daten ?? []).filter(
    (a) => a.name === reservation.artikel && a.id !== reservation.artikelId,
  );
  if (andereGroessen.length === 0) return null;

  return (
    <label className="feld">
      <span>Grösse wechseln, ohne Aufpreis</span>
      <select value="" onChange={(e) => onWechsel(Number(e.target.value))}>
        <option value="" disabled>
          Aktuell: {reservation.groesse}
        </option>
        {andereGroessen.map((a) => (
          <option key={a.id} value={a.id} disabled={a.verfuegbar === 0}>
            {a.groesse} {a.verfuegbar === 0 ? '(ausgebucht)' : `(${a.verfuegbar} verfügbar)`}
          </option>
        ))}
      </select>
    </label>
  );
}
