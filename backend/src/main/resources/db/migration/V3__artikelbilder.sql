alter table artikel add column bild_url varchar(500);

update artikel set bild_url = '/bilder/kinderski.jpg' where name = 'Kinderski';
update artikel set bild_url = '/bilder/kinderskischuhe.jpg' where name = 'Kinderskischuhe';
update artikel set bild_url = '/bilder/schneeschuhe.jpg' where name = 'Schneeschuhe';
update artikel set bild_url = '/bilder/eisklettern.jpg' where name = 'Eiskletter-Set';
update artikel set bild_url = '/bilder/kite.jpg' where name = 'Kite-Set';
update artikel set bild_url = '/bilder/tauchen.jpg' where name = 'Tauch-Set';
