import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { Artikel, Kategorie } from '../types';
import { ArtikelKarte } from './ArtikelKarte';

const zeitraum = { von: '2027-01-15', bis: '2027-01-17' };
const kategorie: Kategorie = {
  id: 1,
  name: 'Saisonabo Kinderski',
  beschreibung: 'Für Kinder',
  preisFranken: 29,
  preisEinheit: 'pro Monat',
};

function artikel(verfuegbar: number, bildUrl: string | null = '/bilder/kinderski.jpg'): Artikel {
  return {
    id: 3,
    kategorieId: 1,
    kategorie: kategorie.name,
    name: 'Kinderski',
    groesse: '120 cm',
    anzahl: 5,
    verfuegbar,
    bildUrl,
    letzterWerkstattcheck: { datum: '2026-11-28', pruefer: 'Sandra K.', bemerkung: null },
  };
}

function zeige(a: Artikel) {
  render(
    <MemoryRouter>
      <ArtikelKarte artikel={a} kategorie={kategorie} zeitraum={zeitraum} />
    </MemoryRouter>,
  );
}

// T5: Der Live-Bestand aus der API wird angezeigt und entscheidet, ob man reservieren kann.
describe('ArtikelKarte', () => {
  it('zeigt Preis und freie Menge und verlinkt mit dem Zeitraum zur Reservation', () => {
    zeige(artikel(5));

    expect(screen.getByText('5 verfügbar')).toBeInTheDocument();
    expect(screen.getByText('29 Fr.')).toBeInTheDocument();
    expect(screen.getByText('/ Monat')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Kinderski 120 cm/ })).toHaveAttribute(
      'href',
      '/reservieren/3?von=2027-01-15&bis=2027-01-17',
    );
  });

  it('warnt, wenn nur noch ein Stück frei ist', () => {
    zeige(artikel(1));

    expect(screen.getByText('Nur noch 1 frei')).toBeInTheDocument();
  });

  it('lässt ausgebuchte Artikel nicht reservieren', () => {
    zeige(artikel(0));

    expect(screen.getByText('Ausgebucht')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('zeigt das Artikelfoto', () => {
    zeige(artikel(2));

    expect(screen.getByRole('img', { name: 'Kinderski' })).toHaveAttribute('src', '/bilder/kinderski.jpg');
  });

  it('zeigt einen Platzhalter, wenn kein Foto hinterlegt ist', () => {
    zeige(artikel(2, null));

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('zeigt das Datum des letzten Werkstattchecks', () => {
    zeige(artikel(2));

    expect(screen.getByText(/Geprüft 28\.11\.2026/)).toBeInTheDocument();
  });
});
