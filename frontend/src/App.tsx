import { NavLink, Route, Routes } from 'react-router-dom';
import { ReservationSeite } from './pages/ReservationSeite';
import { Reservieren } from './pages/Reservieren';
import { Startseite } from './pages/Startseite';
import { Verwaltung } from './pages/Verwaltung';

export function App() {
  return (
    <>
      <header className="kopf">
        <div className="kopf-innen">
          <NavLink to="/" className="marke">
            Zeughaus
          </NavLink>
          <nav>
            <NavLink to="/" end>
              Mieten
            </NavLink>
            <NavLink to="/verwaltung">Verwaltung</NavLink>
          </nav>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Startseite />} />
          <Route path="/reservieren/:artikelId" element={<Reservieren />} />
          <Route path="/reservation/:id" element={<ReservationSeite />} />
          <Route path="/verwaltung" element={<Verwaltung />} />
          <Route path="*" element={<p className="leer">Diese Seite gibt es nicht.</p>} />
        </Routes>
      </main>
      <footer className="fuss">
        <div className="fuss-innen">
          <span>Zeughaus · Depot beim Bahnhof</span>
          <span>Proof of Concept, Modul 245</span>
        </div>
      </footer>
    </>
  );
}
