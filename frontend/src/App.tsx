import { NavLink, Route, Routes } from 'react-router-dom';
import { ReservationSeite } from './pages/ReservationSeite';
import { Reservieren } from './pages/Reservieren';
import { Startseite } from './pages/Startseite';
import { Verwaltung } from './pages/Verwaltung';

export function App() {
  return (
    <>
      <header className="kopf">
        <NavLink to="/" className="marke">
          ZEUGHAUS
        </NavLink>
        <nav>
          <NavLink to="/">Mieten</NavLink>
          <NavLink to="/verwaltung">Verwaltung</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Startseite />} />
          <Route path="/reservieren/:artikelId" element={<Reservieren />} />
          <Route path="/reservation/:id" element={<ReservationSeite />} />
          <Route path="/verwaltung" element={<Verwaltung />} />
          <Route path="*" element={<p className="bereich">Diese Seite gibt es nicht.</p>} />
        </Routes>
      </main>
      <footer className="fuss">Zeughaus · Proof of Concept · Modul 245</footer>
    </>
  );
}
