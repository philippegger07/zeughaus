import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { Artikel } from '../types';
import { ArtikelKarte } from './ArtikelKarte';

const zeitraum = { von: '2027-01-15', bis: '2027-01-17' };

function artikel(verfuegbar: number): Artikel {
  return {
    id: 3,
    kategorieId: 1,
    kategorie: 'Saisonabo Kinderski',
    name: 'Kinderski',
    groesse: '120 cm',
    anzahl: 5,
    verfuegbar,
    letzterWerkstattcheck: { datum: '2026-11-28', pruefer: 'Sandra K.', bemerkung: null },
  };
}

function zeige(a: Artikel) {
  render(
    <MemoryRouter>
      <ArtikelKarte artikel={a} zeitraum={zeitraum} />
    </MemoryRouter>,
  );
}

// T5: Der Live-Bestand aus der API wird angezeigt und steuert den Reservieren-Knopf.
describe('ArtikelKarte', () => {
  it('zeigt die freie Menge und verlinkt mit dem Zeitraum zur Reservation', () => {
    zeige(artikel(5));

    expect(screen.getByText('noch 5 frei')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Reservieren' })).toHaveAttribute(
      'href',
      '/reservieren/3?von=2027-01-15&bis=2027-01-17',
    );
  });

  it('deaktiviert das Reservieren, wenn nichts mehr frei ist', () => {
    zeige(artikel(0));

    expect(screen.getByText('Im Zeitraum ausgebucht')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reservieren' })).toBeDisabled();
  });

  it('zeigt das Werkstatt-Protokoll', () => {
    zeige(artikel(2));

    expect(screen.getByText(/Geprüft am 28\.11\.2026 von Sandra K\./)).toBeInTheDocument();
  });
});
