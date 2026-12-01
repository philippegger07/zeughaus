import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { Fehlermeldung } from '../components/Fehlermeldung';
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
    if (!window.confirm('Reservation wirklich stornieren?')) return;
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
    <section className="bereich bestaetigung">
      <h1>{aktiv ? `Danke, ${reservation.vorname}! Ihr Material ist reserviert.` : 'Reservation storniert'}</h1>
      <dl className="details">
        <dt>Reservationsnummer</dt>
        <dd className="nummer">ZH-{String(reservation.id).padStart(5, '0')}</dd>
        <dt>Artikel</dt>
        <dd>
          {reservation.artikel} {reservation.groesse}
        </dd>
        <dt>Zeitraum</dt>
        <dd>
          {formatiereDatum(reservation.von)} bis {formatiereDatum(reservation.bis)}
        </dd>
        <dt>Abholung</dt>
        <dd>{reservation.abholfensterBezeichnung}, Depot beim Bahnhof</dd>
        <dt>Bezahlung</dt>
        <dd>bezahlt (simuliert)</dd>
      </dl>

      {fehler && <Fehlermeldung text={fehler} />}

      {aktiv && (
        <div className="aktionen">
          <GroessenWechsel reservation={reservation} onWechsel={(artikelId) => ausfuehren(() => api.aendereReservation(id, { artikelId }))} />
          <label>
            Abholfenster ändern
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
          <button type="button" className="knopf knopf-sekundaer" onClick={stornieren}>
            Reservation stornieren
          </button>
        </div>
      )}
      <Link to="/">← Weiteres Material mieten</Link>
    </section>
  );
}

interface WechselProps {
  reservation: Reservation;
  onWechsel: (artikelId: number) => void;
}

/** Kind gewachsen? Alle freien Grössen desselben Artikels in derselben Kategorie zur Auswahl. */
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
    <label>
      Grösse wechseln (gratis)
      <select value="" onChange={(e) => onWechsel(Number(e.target.value))}>
        <option value="" disabled>
          Aktuell: {reservation.groesse}
        </option>
        {andereGroessen.map((a) => (
          <option key={a.id} value={a.id} disabled={a.verfuegbar === 0}>
            {a.groesse} {a.verfuegbar === 0 ? '(ausgebucht)' : `(noch ${a.verfuegbar} frei)`}
          </option>
        ))}
      </select>
    </label>
  );
}
