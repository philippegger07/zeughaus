export interface Kategorie {
  id: number;
  name: string;
  beschreibung: string;
  preisFranken: number;
  preisEinheit: string;
}

export interface Werkstattcheck {
  datum: string;
  pruefer: string;
  bemerkung: string | null;
}

export interface Artikel {
  id: number;
  kategorieId: number;
  kategorie: string;
  name: string;
  groesse: string;
  anzahl: number;
  verfuegbar: number;
  bildUrl: string | null;
  letzterWerkstattcheck: Werkstattcheck | null;
}

export interface ArtikelAnfrage {
  kategorieId: number;
  name: string;
  groesse: string;
  anzahl: number;
  bildUrl: string;
}

export type Abholfenster = 'DONNERSTAG_16_20' | 'FREITAG_12_20';

export const ABHOLFENSTER: Record<Abholfenster, string> = {
  DONNERSTAG_16_20: 'Donnerstag, 16–20 Uhr',
  FREITAG_12_20: 'Freitag, 12–20 Uhr',
};

export interface ReservationAnfrage {
  artikelId: number;
  vorname: string;
  email: string;
  von: string;
  bis: string;
  abholfenster: Abholfenster;
}

export interface Reservation {
  id: number;
  status: 'RESERVIERT' | 'STORNIERT';
  artikelId: number;
  artikel: string;
  groesse: string;
  kategorieId: number;
  vorname: string;
  von: string;
  bis: string;
  abholfenster: Abholfenster;
  abholfensterBezeichnung: string;
  erstelltAm: string;
}

export interface Zeitraum {
  von: string;
  bis: string;
}
