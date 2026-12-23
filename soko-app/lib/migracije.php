<?php
declare(strict_types=1);

/**
 * Verzionirane izmjene baze. Svaka se primjenjuje jednom (tablica `migracije`).
 * Nove izmjene dodaju se na kraj; postojeće se NIKAD ne mijenjaju.
 * 001 = schema.sql (osnova, postoji od prvog setupa).
 */
function migracije_popis(): array
{
    $m = [];

    $m['002_model'] = <<<'SQL'
CREATE TABLE IF NOT EXISTS postavke (
  kljuc VARCHAR(60) NOT NULL PRIMARY KEY,
  vrijednost TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS grupe_postavke (
  grupa_id INT UNSIGNED NOT NULL PRIMARY KEY,
  clanarina_iznos DECIMAL(8,2) NOT NULL DEFAULT 0,
  skola TINYINT(1) NOT NULL DEFAULT 0,
  FOREIGN KEY (grupa_id) REFERENCES trening_grupe(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS momcadi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(60) NOT NULL,
  najstarije_godiste_dob SMALLINT NULL,
  najmlade_godiste_dob SMALLINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS osoblje_momcadi (
  osoblje_id INT UNSIGNED NOT NULL,
  momcad_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (osoblje_id, momcad_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clanice_podaci (
  clanica_id INT UNSIGNED NOT NULL PRIMARY KEY,
  sifra VARCHAR(10) NULL UNIQUE,
  oib CHAR(11) NULL UNIQUE,
  datum_rodjenja DATE NULL,
  adresa VARCHAR(160) NULL,
  postanski VARCHAR(10) NULL,
  mjesto VARCHAR(80) NULL,
  mobitel VARCHAR(40) NULL,
  email VARCHAR(190) NULL,
  clanica_od DATE NULL,
  hks VARCHAR(30) NULL,
  lijecnicki_do DATE NULL,
  velicina_majice VARCHAR(12) NULL,
  velicina_noge VARCHAR(12) NULL,
  foto VARCHAR(200) NULL,
  upisnina_placena TINYINT(1) NOT NULL DEFAULT 0,
  upisnina_datum DATE NULL,
  upisnina_primio VARCHAR(80) NULL,
  izuzece_razlog VARCHAR(80) NULL,
  izuzece_do DATE NULL,
  privola_privatnost DATETIME NULL,
  privola_foto DATETIME NULL,
  napomena VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clanice_grupe_povijest (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  clanica_id INT UNSIGNED NOT NULL,
  grupa_id INT UNSIGNED NOT NULL,
  datum_od DATE NOT NULL,
  datum_do DATE NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clanice_momcadi (
  clanica_id INT UNSIGNED NOT NULL,
  momcad_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (clanica_id, momcad_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS roditelji (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ime VARCHAR(80) NOT NULL,
  prezime VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  mobitel VARCHAR(40) NULL,
  spol CHAR(1) NULL,
  lozinka_hash VARCHAR(255) NULL,
  aktivan TINYINT(1) NOT NULL DEFAULT 1,
  kreirano DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clanice_roditelji (
  clanica_id INT UNSIGNED NOT NULL,
  roditelj_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (clanica_id, roditelj_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS igracice_racuni (
  clanica_id INT UNSIGNED NOT NULL PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  lozinka_hash VARCHAR(255) NULL,
  aktivan TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS fanovi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ime VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  spol CHAR(1) NULL,
  lozinka_hash VARCHAR(255) NULL,
  potvrdjen TINYINT(1) NOT NULL DEFAULT 0,
  kreirano DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS pristupni_tokeni (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vrsta VARCHAR(20) NOT NULL,
  tip_korisnika VARCHAR(12) NOT NULL,
  korisnik_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  vrijedi_do DATETIME NOT NULL,
  iskoristen TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS prijave (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tip VARCHAR(12) NOT NULL,
  status VARCHAR(12) NOT NULL,
  podaci TEXT NOT NULL,
  razlog VARCHAR(255) NULL,
  kreirano DATETIME NOT NULL,
  obradio_id INT UNSIGNED NULL,
  obradeno DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clanarine (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  clanica_id INT UNSIGNED NOT NULL,
  godina SMALLINT NOT NULL,
  mjesec TINYINT NOT NULL,
  iznos DECIMAL(8,2) NOT NULL,
  dospijece DATE NOT NULL,
  poziv_na_broj VARCHAR(30) NOT NULL,
  status VARCHAR(12) NOT NULL DEFAULT 'izradena',
  poslano DATETIME NULL,
  UNIQUE (clanica_id, godina, mjesec)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS izvodi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  broj VARCHAR(30) NULL,
  datum_izvoda DATE NOT NULL,
  ucitano DATETIME NOT NULL,
  ucitao_id INT UNSIGNED NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS uplate (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  izvod_id INT UNSIGNED NOT NULL,
  datum DATE NOT NULL,
  iznos DECIMAL(8,2) NOT NULL,
  platitelj VARCHAR(160) NULL,
  opis VARCHAR(255) NULL,
  poziv_na_broj VARCHAR(40) NULL,
  clanarina_id INT UNSIGNED NULL,
  clanica_id INT UNSIGNED NULL,
  status VARCHAR(12) NOT NULL DEFAULT 'pregled',
  napomena VARCHAR(160) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS uplate_javljene (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  clanarina_id INT UNSIGNED NOT NULL,
  roditelj_id INT UNSIGNED NOT NULL,
  javljeno DATETIME NOT NULL,
  istek DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS protivnici (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(100) NOT NULL,
  grad VARCHAR(80) NULL,
  logo VARCHAR(200) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS dvorane (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(120) NOT NULL,
  vrsta VARCHAR(40) NULL,
  adresa VARCHAR(160) NULL,
  cijena_sat DECIMAL(8,2) NULL,
  kontakt VARCHAR(120) NULL,
  protivnik_id INT UNSIGNED NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lige (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(80) NOT NULL,
  momcad_id INT UNSIGNED NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS utakmice (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  liga_id INT UNSIGNED NOT NULL,
  kolo SMALLINT NOT NULL,
  datum DATE NULL,
  vrijeme CHAR(5) NULL,
  protivnik_id INT UNSIGNED NOT NULL,
  doma TINYINT(1) NOT NULL DEFAULT 1,
  zamjena_domacinstva TINYINT(1) NOT NULL DEFAULT 0,
  dvorana_id INT UNSIGNED NULL,
  potvrdjeno TINYINT(1) NOT NULL DEFAULT 0,
  nasi SMALLINT NULL,
  njihovi SMALLINT NULL,
  komentar VARCHAR(400) NULL,
  dolazak CHAR(5) NULL,
  popis_objavljen TINYINT(1) NOT NULL DEFAULT 0,
  prijevoz TINYINT(1) NOT NULL DEFAULT 0,
  auta TINYINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS utakmice_igracice (
  utakmica_id INT UNSIGNED NOT NULL,
  clanica_id INT UNSIGNED NOT NULL,
  na_popisu TINYINT(1) NOT NULL DEFAULT 0,
  odgovor VARCHAR(10) NULL,
  razlog VARCHAR(200) NULL,
  kosevi SMALLINT NULL,
  PRIMARY KEY (utakmica_id, clanica_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS utakmice_zelje (
  utakmica_id INT UNSIGNED NOT NULL PRIMARY KEY,
  dan VARCHAR(20) NOT NULL,
  doba VARCHAR(20) NOT NULL,
  mora TINYINT(1) NOT NULL DEFAULT 0,
  trener_id INT UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS utakmice_vozaci (
  utakmica_id INT UNSIGNED NOT NULL,
  roditelj_id INT UNSIGNED NOT NULL,
  clanica_id INT UNSIGNED NOT NULL,
  mjesta TINYINT NOT NULL DEFAULT 0,
  dogovoreno TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (utakmica_id, roditelj_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS dogadjaji (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vrsta VARCHAR(16) NOT NULL,
  naslov VARCHAR(160) NOT NULL,
  datum_od DATE NOT NULL,
  datum_do DATE NULL,
  vrijeme_od CHAR(5) NULL,
  vrijeme_do CHAR(5) NULL,
  mjesto VARCHAR(160) NULL,
  polazak VARCHAR(60) NULL,
  povratak VARCHAR(60) NULL,
  smjestaj VARCHAR(160) NULL,
  opis TEXT NULL,
  publika TEXT NULL,
  grupa_id INT UNSIGNED NULL,
  odgovorni_id INT UNSIGNED NULL,
  autor_id INT UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS dogadjaji_odgovori (
  dogadjaj_id INT UNSIGNED NOT NULL,
  tip_korisnika VARCHAR(12) NOT NULL,
  korisnik_id INT UNSIGNED NOT NULL,
  odgovor VARCHAR(10) NOT NULL,
  razlog VARCHAR(200) NULL,
  PRIMARY KEY (dogadjaj_id, tip_korisnika, korisnik_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS novosti (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  naslov VARCHAR(200) NOT NULL,
  tekst TEXT NULL,
  oznaka VARCHAR(30) NOT NULL DEFAULT 'Klub',
  publika TEXT NULL,
  uloge VARCHAR(80) NULL,
  prikvaceno TINYINT(1) NOT NULL DEFAULT 0,
  skica TINYINT(1) NOT NULL DEFAULT 0,
  slika VARCHAR(200) NULL,
  anketa TEXT NULL,
  utakmica_id INT UNSIGNED NULL,
  autor_id INT UNSIGNED NULL,
  kreirano DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS novosti_status (
  novost_id INT UNSIGNED NOT NULL,
  tip_korisnika VARCHAR(12) NOT NULL,
  korisnik_id INT UNSIGNED NOT NULL,
  procitano DATETIME NULL,
  glas VARCHAR(60) NULL,
  PRIMARY KEY (novost_id, tip_korisnika, korisnik_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS obavijesti (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tip_korisnika VARCHAR(12) NOT NULL,
  korisnik_id INT UNSIGNED NOT NULL,
  vrsta VARCHAR(30) NOT NULL,
  naslov VARCHAR(200) NOT NULL,
  tekst VARCHAR(500) NULL,
  cilj VARCHAR(200) NULL,
  procitano TINYINT(1) NOT NULL DEFAULT 0,
  kreirano DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS push_pretplate (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tip_korisnika VARCHAR(12) NOT NULL,
  korisnik_id INT UNSIGNED NOT NULL,
  endpoint VARCHAR(500) NOT NULL,
  kljuc TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS chat_poruke (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  autor_id INT UNSIGNED NOT NULL,
  tekst VARCHAR(2000) NOT NULL,
  kreirano DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS falcoini_pravila (
  kljuc VARCHAR(40) NOT NULL PRIMARY KEY,
  naziv VARCHAR(120) NOT NULL,
  iznos DECIMAL(8,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS falcoini (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  clanica_id INT UNSIGNED NOT NULL,
  iznos DECIMAL(8,2) NOT NULL,
  razlog VARCHAR(200) NOT NULL,
  izvor VARCHAR(30) NULL,
  izvor_kljuc VARCHAR(60) NULL,
  kreirano DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS izazovi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  publika VARCHAR(12) NOT NULL,
  tjedan_od DATE NOT NULL,
  vrsta VARCHAR(12) NOT NULL,
  naslov VARCHAR(160) NOT NULL,
  opis VARCHAR(400) NULL,
  nagrada DECIMAL(8,2) NOT NULL DEFAULT 0,
  treninga TINYINT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS izazovi_sudionice (
  izazov_id INT UNSIGNED NOT NULL,
  clanica_id INT UNSIGNED NOT NULL,
  prikljucena DATETIME NOT NULL,
  rad VARCHAR(200) NULL,
  status VARCHAR(12) NOT NULL DEFAULT 'u tijeku',
  odlucio_tip VARCHAR(12) NULL,
  odlucio_id INT UNSIGNED NULL,
  odluceno DATETIME NULL,
  PRIMARY KEY (izazov_id, clanica_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS ormar_artikli (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(120) NOT NULL,
  kategorija VARCHAR(40) NULL,
  cijena DECIMAL(8,2) NOT NULL,
  opis TEXT NULL,
  slike TEXT NULL,
  oznaka VARCHAR(60) NULL,
  aktivan TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS ormar_zalihe (
  artikl_id INT UNSIGNED NOT NULL,
  velicina VARCHAR(20) NOT NULL,
  kolicina INT NOT NULL DEFAULT 0,
  PRIMARY KEY (artikl_id, velicina)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS ormar_narudzbe (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tip_narucitelja VARCHAR(12) NOT NULL,
  narucitelj_id INT UNSIGNED NOT NULL,
  clanica_id INT UNSIGNED NULL,
  status VARCHAR(16) NOT NULL,
  falcoini DECIMAL(8,2) NOT NULL DEFAULT 0,
  doplata DECIMAL(8,2) NOT NULL DEFAULT 0,
  placeno TINYINT(1) NOT NULL DEFAULT 0,
  iznenadjenje TINYINT(1) NOT NULL DEFAULT 0,
  kreirano DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS ormar_stavke (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  narudzba_id INT UNSIGNED NOT NULL,
  artikl_id INT UNSIGNED NOT NULL,
  velicina VARCHAR(20) NULL,
  predbiljezba TINYINT(1) NOT NULL DEFAULT 0,
  cijena DECIMAL(8,2) NOT NULL,
  naruceno TINYINT(1) NOT NULL DEFAULT 0,
  izdano TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS dokumenti (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vrsta VARCHAR(20) NOT NULL,
  clanica_id INT UNSIGNED NOT NULL,
  naziv VARCHAR(200) NOT NULL,
  putanja VARCHAR(255) NULL,
  datum DATE NULL,
  status VARCHAR(12) NOT NULL DEFAULT 'ceka',
  razlog VARCHAR(255) NULL,
  ucitao_tip VARCHAR(12) NULL,
  ucitao_id INT UNSIGNED NULL,
  kreirano DATETIME NOT NULL,
  istice DATE NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS zadaci_osoblja (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  dan VARCHAR(20) NOT NULL,
  naziv VARCHAR(200) NOT NULL,
  ponavljanje VARCHAR(12) NOT NULL DEFAULT 'tjedno',
  za_koga VARCHAR(12) NOT NULL DEFAULT 'admin'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS zadaci_odradeni (
  zadatak_id INT UNSIGNED NOT NULL,
  datum DATE NOT NULL,
  osoblje_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (zadatak_id, datum, osoblje_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS mail_red (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  primatelj VARCHAR(190) NOT NULL,
  predmet VARCHAR(200) NOT NULL,
  tijelo TEXT NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ceka',
  kreirano DATETIME NOT NULL,
  poslano DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SQL;

    $m['003_aplikacija'] = <<<'SQL'
CREATE TABLE IF NOT EXISTS najave (
  clanica_id INT UNSIGNED NOT NULL,
  grupa_id INT UNSIGNED NOT NULL,
  datum DATE NOT NULL,
  odgovor VARCHAR(8) NOT NULL,
  razlog VARCHAR(200) NULL,
  tko VARCHAR(12) NOT NULL,
  vrijeme DATETIME NOT NULL,
  PRIMARY KEY (clanica_id, grupa_id, datum)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS najave_utakmica (
  utakmica_id INT UNSIGNED NOT NULL,
  clanica_id INT UNSIGNED NOT NULL,
  odgovor VARCHAR(8) NOT NULL,
  razlog VARCHAR(200) NULL,
  tko VARCHAR(12) NOT NULL,
  vrijeme DATETIME NOT NULL,
  PRIMARY KEY (utakmica_id, clanica_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SQL;

    $m['004_ormar_katalog'] = <<<'SQL'
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1102, 'Paket čarapa – 3 para', 'Paketi', 25, 'Čarape "FLCN" bijele + Čarape "FLCN" plave + Čarape "FLCN" crvene', '["assets/ormar/p_64462ca82f456aaa.jpg","assets/ormar/p_c8a0ec4679102ee7.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1102, '37–41', 73);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1102, '42–46', 19);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1103, 'Trening paket', 'Paketi', 20, 'T-shirt "Logo one color" crvena + T-shirt "Falcons Basketball"', '["assets/ormar/p_bcb638b037eb80e5.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'S', 4);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'Kids XS', 2);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'Kids M', 8);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'Kids L', 26);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'Kids XL', 7);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'XS', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'M', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'L', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'XL', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1103, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1015, 'Falcons Zagreb', 'Majice', 12, '', '["assets/ormar/p_f16f8512c532d374.jpg"]', 'Novo', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1015, 'XS', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1015, 'S', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1015, 'M', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1015, 'L', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1015, 'XL', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1015, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1012, 'Čarape "FLCN" bijele', 'Čarape', 10, '', '["assets/ormar/p_64462ca82f456aaa.jpg","assets/ormar/p_c8a0ec4679102ee7.jpg"]', 'Novo', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1012, '37–41', 74);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1012, '42–46', 19);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1013, 'Čarape "FLCN" plave', 'Čarape', 10, '', '["assets/ormar/p_b7074e76170f907e.jpg","assets/ormar/p_3c731199843c36a2.jpg"]', 'Novo', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1013, '37–41', 74);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1013, '42–46', 19);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1014, 'Čarape "FLCN" crvene', 'Čarape', 10, '', '["assets/ormar/p_45f290ea6b2ebbe8.jpg","assets/ormar/p_5bda52dd9c223a7f.jpg"]', 'Novo', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1014, '37–41', 73);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1014, '42–46', 19);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1011, 'Ruksak "Falcons"', 'Torbe', 50, '', '["assets/ormar/p_6a67064e287b461a.jpg"]', 'Novo', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1011, 'Jedna veličina', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1003, 'T-shirt "Logo one color" plava', 'Majice', 12, '', '["assets/ormar/p_42dd971bd5c22d7a.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1003, 'XS', 3);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1003, 'S', 2);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1003, 'XL', 3);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1003, 'M', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1003, 'L', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1003, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1004, 'T-shirt "Logo one color" crvena', 'Majice', 12, '', '["assets/ormar/p_bcb638b037eb80e5.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'XS', 3);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'S', 4);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'Kids XS', 2);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'Kids M', 8);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'Kids L', 26);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'Kids XL', 7);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'M', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'L', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'XL', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1004, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1002, 'T-shirt "Falcon"', 'Majice', 17, '', '["assets/ormar/p_e502d54fa3ade141.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1002, 'M', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1002, 'L', 3);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1002, 'XL', 2);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1002, 'XS', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1002, 'S', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1002, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1007, 'T-shirt "Falcons Colorful"', 'Majice', 17, '', '["assets/ormar/p_3a402266f6887976.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1007, 'XS', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1007, 'L', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1007, 'XL', 2);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1007, 'S', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1007, 'M', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1007, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1006, 'T-shirt "FLCN" crvena', 'Majice', 12, '', '["assets/ormar/p_2e958618c771473b.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1006, 'S', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1006, 'L', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1006, 'XL', 3);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1006, 'XS', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1006, 'M', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1006, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1005, 'T-shirt "FLCN" plava', 'Majice', 12, '', '["assets/ormar/p_27331364a8e239ab.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1005, 'XS', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1005, 'L', 3);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1005, 'S', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1005, 'M', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1005, 'XL', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1005, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1008, 'T-shirt "Falcons Basketball"', 'Majice', 12, '', '["assets/ormar/p_9633b109daddf24e.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'S', 8);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'M', 2);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'L', 3);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'XL', 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'Kids XS', 2);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'Kids M', 8);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'Kids L', 26);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'Kids XL', 7);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'XS', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1008, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1009, 'T-shirt "Logo" plava', 'Majice', 17, '', '["assets/ormar/p_53b95a5086465648.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1009, 'XS', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1009, 'S', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1009, 'M', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1009, 'L', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1009, 'XL', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1009, 'XXL', 0);
INSERT INTO ormar_artikli (id, naziv, kategorija, cijena, opis, slike, oznaka, aktivan) VALUES (1010, 'T-shirt "Logo" crvena', 'Majice', 17, '', '["assets/ormar/p_c9d8ee8aa1311b81.jpg"]', NULL, 1);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1010, 'XS', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1010, 'S', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1010, 'M', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1010, 'L', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1010, 'XL', 0);
INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (1010, 'XXL', 0)
SQL;

    $m['005_qr'] = <<<'SQL'
CREATE TABLE IF NOT EXISTS qr_termini (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tip VARCHAR(12) NOT NULL,
  naziv VARCHAR(160) NOT NULL,
  trener_id INT UNSIGNED NOT NULL,
  kreirano DATETIME NOT NULL,
  dodijeljeno DECIMAL(8,2) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS qr_skenirano (
  termin_id INT UNSIGNED NOT NULL,
  clanica_id INT UNSIGNED NOT NULL,
  vrijeme DATETIME NOT NULL,
  PRIMARY KEY (termin_id, clanica_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SQL;

    $m['006_chat_status_foto'] = <<<'SQL'
ALTER TABLE osoblje ADD COLUMN foto VARCHAR(120) NULL;

CREATE TABLE IF NOT EXISTS chat_status (
  osoblje_id INT UNSIGNED NOT NULL PRIMARY KEY,
  zadnje DATETIME NOT NULL,
  pise_do DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SQL;
    $m['007_push_vapid'] = <<<'SQL'
CREATE TABLE IF NOT EXISTS push_vapid (
  id INT UNSIGNED NOT NULL PRIMARY KEY,
  javni VARCHAR(120) NOT NULL,
  privatni TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SQL;


    return $m;
}

function migracije_osiguraj_tablicu(PDO $pdo): void
{
    $pdo->exec(schema_prilagodi('CREATE TABLE IF NOT EXISTS migracije (
      id VARCHAR(60) NOT NULL PRIMARY KEY,
      primijenjeno DATETIME NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;'));
}

function migracije_primijenjene(PDO $pdo): array
{
    migracije_osiguraj_tablicu($pdo);
    return $pdo->query('SELECT id FROM migracije')->fetchAll(PDO::FETCH_COLUMN);
}

/** Primijeni sve neprimijenjene; vrati popis primijenjenih. */
function migracije_primijeni(PDO $pdo): array
{
    $gotove = migracije_primijenjene($pdo);
    $nove = [];
    foreach (migracije_popis() as $id => $sql) {
        if (in_array($id, $gotove, true)) {
            continue;
        }
        foreach (array_filter(array_map('trim', explode(";\n", schema_prilagodi($sql)))) as $naredba) {
            $pdo->exec($naredba);
        }
        $pdo->prepare('INSERT INTO migracije (id, primijenjeno) VALUES (?, ?)')->execute([$id, date('Y-m-d H:i:s')]);
        $nove[] = $id;
    }
    return $nove;
}
