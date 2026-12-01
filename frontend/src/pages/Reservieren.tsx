import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, ApiFehler } from '../api';
import { ArtikelBild } from '../components/ArtikelBild';
import { Fehlermeldung } from '../components/Fehlermeldung';
import { Icon } from '../components/Icon';
import { Ladeanzeige } from '../components/Ladeanzeige';
import { useAnfrage } from '../hooks/useAnfrage';
import { preisEinheit } from '../preis';
import { ABHOLFENSTER, type Abholfenster, type Zeitraum } from '../types';
import { formatiereDatum, naechstesWochenende } from '../zeitraum';

export function Reservieren() {
  const artikelId = Number(useParams().artikelId);
  const [suchparameter] = useSearchParams();
  const vorschlag = naechstesWochenende();
  const zeitraum: Zeitraum = {
    von: suchparameter.get('von') ?? vorschlag.von,
    bis: suchparameter.get('bis') ?? vorschlag.bis,
  };
  const artikel = useAnfrage(() => api.einArtikel(artikelId, zeitraum), [artikelId, zeitraum.von, zeitraum.bis]);
  const kategorien = useAnfrage(() => api.kategorien(), []);

  const navigate = useNavigate();
  const [vorname, setVorname] = useState('');
  const [email, setEmail] = useState('');
  const [abholfenster, setAbholfenster] = useState<Abholfenster>('FREITAG_12_20');
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState<ApiFehler | null>(null);

  async function absenden(event: FormEvent) {
    event.preventDefault();
    setSendet(true);
    setFehler(null);
    try {
      const reservation = await api.reserviere({ artikelId, vorname, email, ...zeitraum, abholfenster });
      navigate(`/reservation/${reservation.id}`);
    } catch (e) {
      setFehler(e instanceof ApiFehler ? e : new ApiFehler('Die Reservation hat nicht geklappt. Bitte erneut versuchen.', 0));
      artikel.neuLaden();
    } finally {
      setSendet(false);
    }
  }

  if (artikel.laedt && !artikel.daten) return <Ladeanzeige />;
  if (artikel.fehler) return <Fehlermeldung text={artikel.fehler} nochmal={artikel.neuLaden} />;
  if (!artikel.daten) return null;

  const a = artikel.daten;
  const kategorie = kategorien.daten?.find((k) => k.id === a.kategorieId);
  const check = a.letzterWerkstattcheck;
  const frei = a.verfuegbar > 0;

  return (
    <div className="detail">
      <div className="detail-haupt">
        <Link to="/" className="zurueck">
          Zurück zur Übersicht
        </Link>
        <ArtikelBild artikel={a} className="detail-bild" />
        <p className="ueberzeile">{a.kategorie}</p>
        <h1>
          {a.name} <span className="leise">{a.groesse}</span>
        </h1>

        <section className="abschnitt">
          <h2>Werkstatt-Protokoll</h2>
          {check ? (
            <dl className="liste">
              <dt>Zuletzt geprüft</dt>
              <dd>{formatiereDatum(check.datum)}</dd>
              <dt>Geprüft von</dt>
              <dd>{check.pruefer}</dd>
              {check.bemerkung && (
                <>
                  <dt>Arbeiten</dt>
                  <dd>{check.bemerkung}</dd>
                </>
              )}
            </dl>
          ) : (
            <p>Wir prüfen diesen Artikel vor der Abholung und tragen das Ergebnis hier ein.</p>
          )}
        </section>

        <section className="abschnitt">
          <h2>Inklusive</h2>
          <ul className="inklusive">
            <li>
              <Icon name="schild" /> Kratzer und normale Abnutzung mitversichert
            </li>
            <li>
              <Icon name="tausch" /> Grösse wechseln ohne Aufpreis
            </li>
            <li>
              <Icon name="rueckgabe" /> Rückgabe bis Montag, 20 Uhr, ungereinigt
            </li>
          </ul>
        </section>
      </div>

      <form className="buchung" onSubmit={absenden}>
        {kategorie && (
          <p className="preis preis-gross">
            <strong>{kategorie.preisFranken} Fr.</strong> {preisEinheit(kategorie)}
          </p>
        )}

        <div className="daten">
          <div>
            <span>Abholung</span>
            {formatiereDatum(zeitraum.von)}
          </div>
          <div>
            <span>Rückgabe</span>
            {formatiereDatum(zeitraum.bis)}
          </div>
        </div>
        <p className={frei ? 'status' : 'status status-leer'}>
          {frei ? `${a.verfuegbar} verfügbar in diesem Zeitraum` : 'In diesem Zeitraum ausgebucht'}
        </p>

        <fieldset className="fenster">
          <legend>Abholfenster im Depot</legend>
          {(Object.keys(ABHOLFENSTER) as Abholfenster[]).map((fenster) => (
            <label key={fenster} className={abholfenster === fenster ? 'option gewaehlt' : 'option'}>
              <input
                type="radio"
                name="abholfenster"
                value={fenster}
                checked={abholfenster === fenster}
                onChange={() => setAbholfenster(fenster)}
              />
              {ABHOLFENSTER[fenster]}
            </label>
          ))}
        </fieldset>

        <label className="feld">
          <span>Vorname</span>
          <input value={vorname} onChange={(e) => setVorname(e.target.value)} required maxLength={50} autoComplete="given-name" />
          {fehler?.felder.vorname && <small className="feldfehler">{fehler.felder.vorname}</small>}
        </label>
        <label className="feld">
          <span>E-Mail</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            maxLength={120}
            autoComplete="email"
          />
          {fehler?.felder.email && <small className="feldfehler">{fehler.felder.email}</small>}
        </label>

        {fehler && <Fehlermeldung text={fehler.message} />}
        <button type="submit" className="knopf knopf-voll" disabled={sendet || !frei}>
          {sendet ? 'Wird reserviert …' : 'Reservieren'}
        </button>
        <p className="kleingedruckt">
          Bis zur Abholung kostenlos stornierbar. Wir legen Ihr Material im gewählten Fenster bereit. Die Bezahlung ist im
          Prototyp simuliert.
        </p>
      </form>
    </div>
  );
}
