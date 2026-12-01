import type { Zeitraum } from './types';

const FREITAG = 5;

export function alsIsoDatum(datum: Date): string {
  const jahr = datum.getFullYear();
  const monat = String(datum.getMonth() + 1).padStart(2, '0');
  const tag = String(datum.getDate()).padStart(2, '0');
  return `${jahr}-${monat}-${tag}`;
}

/** Vorschlag für die Startseite: das nächste Wochenende von Freitag bis Sonntag. */
export function naechstesWochenende(heute: Date = new Date()): Zeitraum {
  const freitag = new Date(heute);
  freitag.setDate(heute.getDate() + ((FREITAG - heute.getDay() + 7) % 7));
  const sonntag = new Date(freitag);
  sonntag.setDate(freitag.getDate() + 2);
  return { von: alsIsoDatum(freitag), bis: alsIsoDatum(sonntag) };
}

export function formatiereDatum(isoDatum: string): string {
  const [jahr, monat, tag] = isoDatum.split('-');
  return `${tag}.${monat}.${jahr}`;
}

export function istGueltig(zeitraum: Zeitraum): boolean {
  return zeitraum.von !== '' && zeitraum.bis !== '' && zeitraum.von <= zeitraum.bis;
}
