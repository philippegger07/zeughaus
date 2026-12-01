insert into kategorie (name, beschreibung, preis_franken, preis_einheit) values
    ('Saisonabo Kinderski', 'Ski, Schuhe und Helm für Kinder von 4 bis 10 Jahren. Grössenwechsel jederzeit gratis.', 29, 'pro Monat'),
    ('Schneeschuhe', 'Schneeschuhe mit Stöcken für ein Wochenende in den Bergen.', 35, 'pro Wochenende'),
    ('Eisklettern', 'Steigeisen, Eisgeräte und Helm. Für Einsteigerkurse mit Bergführer.', 35, 'pro Wochenende'),
    ('Kite', 'Kite, Bar und Trapez für den ersten Tag am Wasser.', 35, 'pro Wochenende'),
    ('Tauchen', 'Jacket, Atemregler und Neoprenanzug für den Tauchkurs.', 35, 'pro Wochenende');

insert into artikel (kategorie_id, name, groesse, anzahl)
select k.id, a.name, a.groesse, a.anzahl
from kategorie k
join (values
    ('Saisonabo Kinderski', 'Kinderski', '100 cm', 4),
    ('Saisonabo Kinderski', 'Kinderski', '110 cm', 3),
    ('Saisonabo Kinderski', 'Kinderski', '120 cm', 5),
    ('Saisonabo Kinderski', 'Kinderski', '130 cm', 2),
    ('Saisonabo Kinderski', 'Kinderskischuhe', 'Gr. 30', 4),
    ('Saisonabo Kinderski', 'Kinderskischuhe', 'Gr. 32', 4),
    ('Schneeschuhe', 'Schneeschuhe', 'M (bis 80 kg)', 6),
    ('Schneeschuhe', 'Schneeschuhe', 'L (ab 80 kg)', 4),
    ('Eisklettern', 'Eiskletter-Set', 'Schuhgr. 38–42', 2),
    ('Eisklettern', 'Eiskletter-Set', 'Schuhgr. 43–46', 2),
    ('Kite', 'Kite-Set', '9 m²', 2),
    ('Kite', 'Kite-Set', '12 m²', 1),
    ('Tauchen', 'Tauch-Set', 'M', 3),
    ('Tauchen', 'Tauch-Set', 'L', 2)
) as a (kategorie, name, groesse, anzahl) on a.kategorie = k.name;

insert into werkstattcheck (artikel_id, datum, pruefer, bemerkung)
select a.id, date '2026-11-28', 'Sandra K.', 'Belag geschliffen und gewachst, Bindung nach ISO 11088 geprüft'
from artikel a
where a.name = 'Kinderski';

insert into werkstattcheck (artikel_id, datum, pruefer, bemerkung)
select a.id, date '2026-11-25', 'Marco B.', 'Bindungen und Krallen kontrolliert'
from artikel a
where a.name = 'Schneeschuhe';
