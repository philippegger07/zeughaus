const PFADE = {
  schild: ['M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z', 'M9 12l2 2 4-4'],
  rueckgabe: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
  kaution: ['M3 7h18v11H3z', 'M3 11h18', 'M7 15h3'],
  werkzeug: ['M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z'],
  ort: ['M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  kalender: ['M4 5h16v16H4z', 'M4 9h16', 'M8 3v4', 'M16 3v4'],
  tausch: ['M7 7h12l-3-3', 'M17 17H5l3 3'],
  haken: ['M5 12l5 5L20 7'],
  berg: ['M2 20l7-11 4 6 3-4 6 9z', 'M15 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'],
} as const;

export type IconName = keyof typeof PFADE;

interface Props {
  name: IconName;
  groesse?: number;
}

export function Icon({ name, groesse = 20 }: Props) {
  return (
    <svg
      width={groesse}
      height={groesse}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PFADE[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
