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

function artikel(id: number, kategorieId: number, name: string, verfuegbar: number): Artikel {
  return { id, kategorieId, kategorie: '', name, groesse: 'M', anzahl: 5, verfuegbar, letzterWerkstattcheck: null };
}

describe('Startseite', () => {
  it('lädt Kategorien und zeigt den Live-Bestand der gewählten Kategorie', async () => {
    vi.spyOn(api, 'kategorien').mockResolvedValue(kategorien);
    const artikelMock = vi
      .spyOn(api, 'artikel')
      .mockImplementation(async (kategorieId) =>
        kategorieId === 1 ? [artikel(1, 1, 'Kinderski', 4)] : [artikel(2, 2, 'Schneeschuhe', 0)],
      );

    render(
      <MemoryRouter>
        <Startseite />
      </MemoryRouter>,
    );

    expect(await screen.findByText('noch 4 frei')).toBeInTheDocument();
    expect(screen.getByText('29 Fr.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Schneeschuhe' }));

    expect(await screen.findByText('Im Zeitraum ausgebucht')).toBeInTheDocument();
    expect(artikelMock).toHaveBeenLastCalledWith(2, expect.objectContaining({ von: expect.any(String) }));
  });

  it('zeigt einen Fehler, wenn das Backend nicht erreichbar ist', async () => {
    vi.spyOn(api, 'kategorien').mockRejectedValue(new Error('Failed to fetch'));

    render(
      <MemoryRouter>
        <Startseite />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch');
    expect(screen.getByRole('button', { name: 'Nochmals versuchen' })).toBeInTheDocument();
  });
});
