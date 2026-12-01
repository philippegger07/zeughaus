import { useState } from 'react';
import type { Artikel } from '../types';
import { Icon } from './Icon';

interface Props {
  artikel: Pick<Artikel, 'name' | 'bildUrl'>;
  className: string;
}

/** Zeigt das Artikelfoto oder einen neutralen Platzhalter, wenn es fehlt oder nicht lädt. */
export function ArtikelBild({ artikel, className }: Props) {
  const [fehlgeschlagen, setFehlgeschlagen] = useState(false);

  if (!artikel.bildUrl || fehlgeschlagen) {
    return (
      <div className={className}>
        <Icon name="berg" groesse={40} />
      </div>
    );
  }

  return (
    <div className={className}>
      <img src={artikel.bildUrl} alt={artikel.name} loading="lazy" onError={() => setFehlgeschlagen(true)} />
    </div>
  );
}
