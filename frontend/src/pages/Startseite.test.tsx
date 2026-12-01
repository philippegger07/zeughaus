import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../api';
import type { Artikel, Kategorie } from '../types';
import { Startseite } from './Startseite';

const kategorien: Kategorie[] = [
  { id: 1, name: 'Saisonabo Kinderski', beschreibung: 'Für Kinder', preisFranken: 29, preisEinheit: 'pro Monat' },
  { id: 2, name: 'Schneeschuhe', beschreibung: 'Fürs Wochenende', preisFranken: 35, preisEinheit: 'pro Wochenende' },
];

function artikel(id: number, kategorieId: number, groesse: string, verfuegbar: number): Artikel {
  return { id, kategorieId, kategorie: '', name: 'Ski', groesse, anzahl: 5, verfuegbar, bildUrl: null, letzterWerkstattcheck: null };
}

function zeigeStartseite() {
  render(
    <MemoryRouter>
      <Startseite />
    </MemoryRouter>,
  );
}

describe('Startseite', () => {
  it('lädt Kategorien und zeigt den Live-Bestand der gewählten Kategorie', async () => {
    vi.spyOn(api, 'kategorien').mockResolvedValue(kategorien);
    const artikelMock = vi
      .spyOn(api, 'artikel')
      .mockImplementation(async (kategorieId) =>
        kategorieId === 1 ? [artikel(1, 1, '120 cm', 4)] : [artikel(2, 2, 'M', 0)],
      );
    zeigeStartseite();

    expect(await screen.findByText('4 verfügbar')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Saisonabo Kinderski' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Schneeschuhe' }));

    expect(await screen.findByText('Ausgebucht')).toBeInTheDocument();
    expect(artikelMock).toHaveBeenLastCalledWith(2, expect.objectContaining({ von: expect.any(String) }));
  });

  it('filtert die Artikel nach Grösse', async () => {
    vi.spyOn(api, 'kategorien').mockResolvedValue(kategorien);
    vi.spyOn(api, 'artikel').mockResolvedValue([artikel(1, 1, '120 cm', 4), artikel(2, 1, '130 cm', 2)]);
    zeigeStartseite();
    await screen.findByText('4 verfügbar');

    await userEvent.type(screen.getByRole('searchbox'), '130');

    expect(screen.queryByText('4 verfügbar')).not.toBeInTheDocument();
    expect(screen.getByText('2 verfügbar')).toBeInTheDocument();
  });

  it('zeigt einen Fehler, wenn das Backend nicht erreichbar ist', async () => {
    vi.spyOn(api, 'kategorien').mockRejectedValue(new Error('Failed to fetch'));
    zeigeStartseite();

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch');
    expect(screen.getByRole('button', { name: 'Nochmals versuchen' })).toBeInTheDocument();
  });
});
