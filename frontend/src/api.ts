import type {
  Abholfenster,
  Artikel,
  ArtikelAnfrage,
  Kategorie,
  Reservation,
  ReservationAnfrage,
  Zeitraum,
} from './types';

const BASIS_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export class ApiFehler extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly felder: Record<string, string> = {},
  ) {
    super(message);
  }
}

async function anfrage<T>(pfad: string, init?: RequestInit): Promise<T> {
  const antwort = await fetch(`${BASIS_URL}${pfad}`, {
    ...init,
    headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  if (!antwort.ok) {
    const fehler = await antwort.json().catch(() => null);
    throw new ApiFehler(fehler?.fehler ?? `Unerwarteter Fehler (${antwort.status})`, antwort.status, fehler?.felder);
  }
  return antwort.status === 204 ? (undefined as T) : antwort.json();
}

const alsJson = (daten: unknown) => JSON.stringify(daten);

export const api = {
  kategorien: () => anfrage<Kategorie[]>('/api/kategorien'),

  artikel: (kategorieId: number | undefined, zeitraum: Zeitraum) => {
    const parameter = new URLSearchParams({ von: zeitraum.von, bis: zeitraum.bis });
    if (kategorieId !== undefined) parameter.set('kategorieId', String(kategorieId));
    return anfrage<Artikel[]>(`/api/artikel?${parameter}`);
  },

  einArtikel: (id: number, zeitraum: Zeitraum) =>
    anfrage<Artikel>(`/api/artikel/${id}?${new URLSearchParams({ von: zeitraum.von, bis: zeitraum.bis })}`),

  erstelleArtikel: (daten: ArtikelAnfrage) =>
    anfrage<Artikel>('/api/artikel', { method: 'POST', body: alsJson(daten) }),

  aktualisiereArtikel: (id: number, daten: ArtikelAnfrage) =>
    anfrage<Artikel>(`/api/artikel/${id}`, { method: 'PUT', body: alsJson(daten) }),

  loescheArtikel: (id: number) => anfrage<void>(`/api/artikel/${id}`, { method: 'DELETE' }),

  reserviere: (daten: ReservationAnfrage) =>
    anfrage<Reservation>('/api/reservationen', { method: 'POST', body: alsJson(daten) }),

  reservation: (id: number) => anfrage<Reservation>(`/api/reservationen/${id}`),

  aendereReservation: (id: number, aenderung: { artikelId?: number; abholfenster?: Abholfenster }) =>
    anfrage<Reservation>(`/api/reservationen/${id}`, { method: 'PUT', body: alsJson(aenderung) }),

  storniere: (id: number) => anfrage<void>(`/api/reservationen/${id}`, { method: 'DELETE' }),
};
