import type { Kategorie } from './types';

/** «pro Monat» aus der API wird als kompakte Einheit «/ Monat» angezeigt. */
export function preisEinheit(kategorie: Pick<Kategorie, 'preisEinheit'>): string {
  return kategorie.preisEinheit.replace(/^pro\s+/i, '/ ');
}
