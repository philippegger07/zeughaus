import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, ApiFehler } from '../api';
import { Fehlermeldung } from '../components/Fehlermeldung';
import { Ladeanzeige } from '../components/Ladeanzeige';
import { useAnfrage } from '../hooks/useAnfrage';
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
      setFehler(e instanceof ApiFehler ? e : new ApiFehler('Die Reservation ist fehlgeschlagen.', 0));
      artikel.neuLaden();
    } finally {
      setSendet(false);
    }
  }

  if (artikel.laedt && !artikel.daten) return <Ladeanzeige />;
  if (artikel.fehler) return <Fehlermeldung text={artikel.fehler} nochmal={artikel.neuLaden} />;
  if (!artikel.daten) return null;

  const a = artikel.daten;
  const check = a.letzterWerkstattcheck;

  return (
    <div className="zweispaltig">
      <section className="bereich">
        <Link to="/">← Zurück zur Übersicht</Link>
        <h1>
          {a.name} {a.groesse}
        </h1>
        <p className={a.verfuegbar > 0 ? 'bestand' : 'bestand bestand-leer'}>
          {a.verfuegbar > 0 ? `noch ${a.verfuegbar} frei` : 'Im Zeitraum ausgebucht'} vom {formatiereDatum(zeitraum.von)} bis{' '}
          {formatiereDatum(zeitraum.bis)}
        </p>
        {check ? (
          <div className="protokoll">
            <h2>🔧 Werkstatt-Protokoll</h2>
            <dl>
              <dt>Geprüft am</dt>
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
          </div>
        ) : (
          <p className="hinweis">Dieser Artikel wird vor der Abholung in unserer Werkstatt geprüft.</p>
        )}
      </section>

      <form className="bereich formular" onSubmit={absenden}>
        <h2>Reservieren</h2>
        <label>
          Vorname
          <input value={vorname} onChange={(e) => setVorname(e.target.value)} required maxLength={50} />
          {fehler?.felder.vorname && <span className="feldfehler">{fehler.felder.vorname}</span>}
        </label>
        <label>
          E-Mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={120} />
          {fehler?.felder.email && <span className="feldfehler">{fehler.felder.email}</span>}
        </label>
        <fieldset>
          <legend>Abholfenster im Depot beim Bahnhof</legend>
          {(Object.keys(ABHOLFENSTER) as Abholfenster[]).map((fenster) => (
            <label key={fenster} className="auswahl">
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
        <p className="garantie">✔ Abholgarantie: Ihr Material liegt im gewählten Fenster bereit.</p>
        {fehler && <Fehlermeldung text={fehler.message} />}
        <button type="submit" className="knopf" disabled={sendet || a.verfuegbar === 0}>
          {sendet ? 'Wird reserviert …' : 'Verbindlich reservieren'}
        </button>
        <p className="klein">Die Bezahlung ist im Prototyp simuliert.</p>
      </form>
    </div>
  );
}
