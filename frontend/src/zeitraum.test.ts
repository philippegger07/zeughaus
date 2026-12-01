import { describe, expect, it } from 'vitest';
import { formatiereDatum, istGueltig, naechstesWochenende } from './zeitraum';

describe('naechstesWochenende', () => {
  it('schlägt ab einem Dienstag den kommenden Freitag bis Sonntag vor', () => {
    expect(naechstesWochenende(new Date(2027, 0, 12))).toEqual({ von: '2027-01-15', bis: '2027-01-17' });
  });

  it('nimmt am Freitag selbst das laufende Wochenende', () => {
    expect(naechstesWochenende(new Date(2027, 0, 15))).toEqual({ von: '2027-01-15', bis: '2027-01-17' });
  });

  it('funktioniert über den Monatswechsel', () => {
    expect(naechstesWochenende(new Date(2027, 0, 30))).toEqual({ von: '2027-02-05', bis: '2027-02-07' });
  });
});

describe('Zeitraum-Hilfen', () => {
  it('formatiert ISO-Daten im Schweizer Format', () => {
    expect(formatiereDatum('2027-01-05')).toBe('05.01.2027');
  });

  it('erkennt ungültige Zeiträume', () => {
    expect(istGueltig({ von: '2027-01-15', bis: '2027-01-17' })).toBe(true);
    expect(istGueltig({ von: '2027-01-17', bis: '2027-01-15' })).toBe(false);
    expect(istGueltig({ von: '', bis: '2027-01-15' })).toBe(false);
  });
});
