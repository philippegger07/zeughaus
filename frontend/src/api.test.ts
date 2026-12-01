import { describe, expect, it, vi } from 'vitest';
import { api, ApiFehler } from './api';

function antwort(status: number, body?: unknown) {
  return new Response(body === undefined ? null : JSON.stringify(body), { status });
}

describe('api', () => {
  it('fragt Artikel mit Kategorie und Zeitraum ab', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(antwort(200, []));

    await api.artikel(1, { von: '2027-01-15', bis: '2027-01-17' });

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/artikel?von=2027-01-15&bis=2027-01-17&kategorieId=1',
      expect.anything(),
    );
  });

  it('schickt Reservationen als JSON', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(antwort(201, { id: 7 }));

    const reservation = await api.reserviere({
      artikelId: 3,
      vorname: 'Lena',
      email: 'lena@example.com',
      von: '2027-01-15',
      bis: '2027-01-17',
      abholfenster: 'FREITAG_12_20',
    });

    expect(reservation.id).toBe(7);
    const [, init] = fetchMock.mock.calls[0];
    expect(init?.method).toBe('POST');
    expect(init?.headers).toEqual({ 'Content-Type': 'application/json' });
  });

  it('übernimmt die Fehlermeldung des Backends bei 409', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(antwort(409, { fehler: 'Nicht mehr verfügbar', felder: {} }));

    const fehler = await api.reservation(1).catch((e) => e);

    expect(fehler).toBeInstanceOf(ApiFehler);
    expect(fehler.status).toBe(409);
    expect(fehler.message).toBe('Nicht mehr verfügbar');
  });

  it('liefert bei 204 kein Ergebnis', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(antwort(204));

    await expect(api.storniere(1)).resolves.toBeUndefined();
  });
});
