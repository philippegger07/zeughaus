import { Icon, type IconName } from './Icon';

const PUNKTE: { icon: IconName; titel: string; text: string }[] = [
  {
    icon: 'schild',
    titel: 'Schäden mitversichert',
    text: 'Kratzer und normale Abnutzung zahlen Sie nicht. Bei Totalschaden höchstens 150 Fr. Selbstbehalt.',
  },
  {
    icon: 'kaution',
    titel: 'Klare Kaution',
    text: 'Saisonabo ohne Kaution. Wochenendpaket: 100 Fr., die wir bei der Rückgabe sofort freigeben.',
  },
  {
    icon: 'rueckgabe',
    titel: 'Einfache Rückgabe',
    text: 'Bis Montag, 20 Uhr, im Depot abgeben. Reinigen müssen Sie nichts.',
  },
  {
    icon: 'werkzeug',
    titel: 'Vor jeder Miete geprüft',
    text: 'Unsere Werkstatt kontrolliert jedes Teil und hält fest, wer es wann geprüft hat.',
  },
];

export function Vertrauen() {
  return (
    <section className="vertrauen" aria-labelledby="vertrauen-titel">
      <h2 id="vertrauen-titel">Gut zu wissen vor der Buchung</h2>
      <ul>
        {PUNKTE.map((punkt) => (
          <li key={punkt.titel}>
            <Icon name={punkt.icon} groesse={24} />
            <h3>{punkt.titel}</h3>
            <p>{punkt.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
