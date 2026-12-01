import { useEffect, useState } from 'react';

const KALTSTART_HINWEIS_NACH_MS = 3000;

/** Der Gratis-Server schläft bei Inaktivität ein. Dauert es länger, erklären wir warum (Risiko R4). */
export function Ladeanzeige() {
  const [dauertLange, setDauertLange] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDauertLange(true), KALTSTART_HINWEIS_NACH_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="ladeanzeige" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>Lädt …</span>
      {dauertLange && <p className="hinweis">Der Server startet gerade. Das kann bis zu einer Minute dauern.</p>}
    </div>
  );
}
