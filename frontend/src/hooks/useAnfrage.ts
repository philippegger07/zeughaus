import { useCallback, useEffect, useState } from 'react';

interface Zustand<T> {
  daten: T | null;
  fehler: string | null;
  laedt: boolean;
}

/** Lädt Daten, sobald sich die Abhängigkeiten ändern, und verwirft veraltete Antworten. */
export function useAnfrage<T>(laden: () => Promise<T>, abhaengigkeiten: unknown[]) {
  const [zustand, setZustand] = useState<Zustand<T>>({ daten: null, fehler: null, laedt: true });
  const [version, setVersion] = useState(0);

  const ladenStabil = useCallback(laden, abhaengigkeiten);

  useEffect(() => {
    let aktuell = true;
    setZustand((alt) => ({ ...alt, laedt: true, fehler: null }));
    ladenStabil()
      .then((daten) => aktuell && setZustand({ daten, fehler: null, laedt: false }))
      .catch((e: Error) => aktuell && setZustand({ daten: null, fehler: e.message, laedt: false }));
    return () => {
      aktuell = false;
    };
  }, [ladenStabil, version]);

  const neuLaden = useCallback(() => setVersion((v) => v + 1), []);
  return { ...zustand, neuLaden };
}
