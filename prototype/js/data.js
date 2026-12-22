// IZMIŠLJENI PODACI — samo za prototip. Imena i iznosi nisu stvarni.
const GROUPS = [
  { id: 'u12', ime: 'U12', trener: 'Ivan Petrović', cl: 14, raspored: 'Uto, Čet 16:00' },
  { id: 'u14', ime: 'U14', trener: 'Ivan Petrović', cl: 16, raspored: 'Pon, Uto, Čet 17:30' },
  { id: 'u16', ime: 'U16', trener: 'Maja Šimić', cl: 15, raspored: 'Pon, Sri, Pet 19:00' },
  { id: 'sen', ime: 'SEN', trener: 'Maja Šimić', cl: 13, raspored: 'Pon 21:00, Sri 17:00, Čet 21:00' },
  { id: 'skola-ak', ime: 'Škola košarke – OŠ A. Kovačić', trener: 'Luka Barić', cl: 38, raspored: 'Pon 20:00, Sri 19:00' },
];

const PLAYERS = [
  { id: 1, foto: true, ime: 'Ana Horvat', god: 2013, grupe: ['U14'], roditelj: 'Marija Horvat', clanarina: 'ok' },
  { id: 2, foto: true, ime: 'Mia Kovač', god: 2012, grupe: ['U14'], roditelj: 'Petar Kovač', clanarina: 'ok' },
  { id: 3, ime: 'Lana Babić', god: 2013, grupe: ['U14'], roditelj: 'Ivana Babić', clanarina: 'due' },
  { id: 4, foto: true, ime: 'Petra Marić', god: 2011, grupe: ['U14'], roditelj: 'Josip Marić', clanarina: 'ok' },
  { id: 5, ime: 'Ivana Jurić', god: 2012, grupe: ['U14'], roditelj: 'Katarina Jurić', clanarina: 'late' },
  { id: 6, foto: true, ime: 'Sara Knežević', god: 2013, grupe: ['U14'], roditelj: 'Ema Knežević', clanarina: 'ok' },
  { id: 7, foto: true, ime: 'Marta Knežević', god: 2012, grupe: ['U14'], roditelj: 'Ema Knežević', clanarina: 'ok' },
  { id: 8, ime: 'Luna Knežević', god: 2012, grupe: ['U14'], roditelj: 'Ema Knežević', clanarina: 'due' },
  { id: 9, foto: true, ime: 'Nika Pavlić', god: 2010, grupe: ['U16'], roditelj: 'Sanja Pavlić', clanarina: 'ok' },
  { id: 10, ime: 'Eva Božić', god: 2010, grupe: ['U16'], roditelj: 'Mario Božić', clanarina: 'ok' },
  { id: 11, foto: true, ime: 'Lea Matić', god: 2016, grupe: ['Škola košarke – OŠ A. Kovačić'], roditelj: 'Dora Matić', clanarina: 'due' },
  { id: 12, ime: 'Tena Perić', god: 2008, grupe: ['SEN'], roditelj: '—', clanarina: 'ok' },
];

const CLANARINA = {
  ok: { label: 'Plaćeno', cls: 'ok' },
  due: { label: 'Dospijeva', cls: 'warn' },
  late: { label: 'Kasni', cls: 'danger' },
};

const DANI = ['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned'];
// raspored po danu (0 = ponedjeljak)
const TRENINZI = {
  0: [
    { v: '17:30', do: '19:00', g: 'U14', d: 'OŠ Ante Kovačića' },
    { v: '19:00', do: '20:30', g: 'U16', d: 'OŠ Ante Kovačića' },
    { v: '20:00', do: '21:00', g: 'Škola košarke – OŠ A. Kovačić', d: 'OŠ Ante Kovačića' },
    { v: '21:00', do: '22:30', g: 'SEN', d: 'OŠ Ante Kovačića' },
  ],
  1: [
    { v: '16:00', do: '17:30', g: 'U12', d: 'Dvorana B' },
    { v: '17:30', do: '19:00', g: 'U14', d: 'OŠ Ante Kovačića' },
  ],
  2: [
    { v: '17:00', do: '18:30', g: 'SEN', d: 'Dom košarke' },
    { v: '17:30', do: '19:00', g: 'U14', d: 'OŠ Ante Kovačića' },
    { v: '19:00', do: '20:30', g: 'U16', d: 'OŠ Ante Kovačića' },
    { v: '19:00', do: '20:00', g: 'Škola košarke – OŠ A. Kovačić', d: 'OŠ Ante Kovačića' },
  ],
  3: [
    { v: '16:00', do: '17:30', g: 'U12', d: 'Dvorana B' },
    { v: '17:30', do: '19:00', g: 'U14', d: 'OŠ Ante Kovačića' },
    { v: '21:00', do: '22:30', g: 'SEN', d: 'OŠ Ante Kovačića' },
  ],
  4: [{ v: '19:00', do: '20:30', g: 'U16', d: 'OŠ Ante Kovačića' }],
  5: [],
  6: [],
};

const UPLATE = [
  { izv: '206', dat: '27.11.', platitelj: 'MARIJA HORVAT', opis: 'Članarina studeni - Ana Horvat', iznos: 55, st: 'ok', clan: 'Ana Horvat' },
  { izv: '206', dat: '27.11.', platitelj: 'P KOVAC', opis: 'clanarina Mia', iznos: 55, st: 'ok', clan: 'Mia Kovač' },
  { izv: '206', dat: '26.11.', platitelj: 'JOSIP MARIC', opis: 'Petra studeni', iznos: 55, st: 'ok', clan: 'Petra Marić' },
  { izv: '204', dat: '23.11.', platitelj: 'D MATIC', opis: 'članarina 11/2026', iznos: 40, st: 'review', clan: 'Više podudaranja (Lea / Luka Matić)', kand: [{ ime: 'Lea Matić', iznos: 30 }, { ime: 'Luka Matić', iznos: 35 }] },
  { izv: '204', dat: '23.11.', platitelj: 'ZAGREB D.O.O.', opis: 'Donacija', iznos: 200, st: 'none', clan: 'Nije članarina' },
  { izv: '204', dat: '22.11.', platitelj: 'E KNEZEVIC', opis: 'Marta Knezevic 11', iznos: 55, st: 'ok', clan: 'Marta Knežević' },
  { izv: '205', dat: '26.11.', platitelj: 'IVAN JURIC', opis: 'Ivana studeni', iznos: 55, st: 'ok', clan: 'Ivana Jurić' },
  { izv: '205', dat: '25.11.', platitelj: 'E KNEŽEVIĆ', opis: 'clanarina Sara', iznos: 55, st: 'ok', clan: 'Sara Knežević' },
  { izv: '208', dat: '03.12.', platitelj: 'IVANA BABIC', opis: 'Lana 12/2026', iznos: 55, st: 'ok', clan: 'Lana Babić' },
  { izv: '208', dat: '02.12.', platitelj: 'MARIJA HORVAT', opis: 'Članarina prosinac - Ana Horvat', iznos: 55, st: 'ok', clan: 'Ana Horvat' },  { izv: '209', dat: '04.12.', platitelj: 'TOMISLAV HORVAT', opis: 'Članarina prosinac - Ana Horvat', iznos: 55, st: 'pre', clan: 'Ana Horvat', prenos: 'Siječanj 2027.', mj: 4 },
];
const IZVODI = [
  { br: 209, dat: '4.12.2026.', ucit: '9.12.2026. 14:03', banka: 'ERSTE&STEIERMÄRKISCHE BANK', st: 'Obrađen' },
  { br: 208, dat: '3.12.2026.', ucit: '9.12.2026. 14:03', banka: 'ERSTE&STEIERMÄRKISCHE BANK', st: 'Obrađen' },
  { br: 207, dat: '1.12.2026.', ucit: '9.12.2026. 14:03', banka: 'ERSTE&STEIERMÄRKISCHE BANK', st: 'Obrađen' },
  { br: 206, dat: '30.11.2026.', ucit: '9.12.2026. 14:03', banka: 'ERSTE&STEIERMÄRKISCHE BANK', st: 'Obrađen' },
  { br: 205, dat: '27.11.2026.', ucit: '9.12.2026. 14:01', banka: 'ERSTE&STEIERMÄRKISCHE BANK', st: 'Obrađen' },
  { br: 204, dat: '23.11.2026.', ucit: '9.12.2026. 14:01', banka: 'ERSTE&STEIERMÄRKISCHE BANK', st: 'Obrađen' },
];

// Novosti za roditelje (grupa: 'Svi' ili naziv grupe). citalo = koliko je roditelja otvorilo objavu.
const NOVOSTI = [
  { id: 6, oznaka: 'Anketa', grupa: 'Svi', dat: '24.11.2026.', naslov: 'Dolazite li na fotografiranje u subotu?',
    tekst: 'Trebamo okvirni broj da rasporedimo termine po ekipama.', citalo: 80, od: 128,
    anketa: { opcije: ['Dolazim', 'Ne mogu', 'Još ne znam'], brojevi: [48, 9, 14], odg: 71, visestruko: false, anonimno: false, rok: '27.11.2026.' } },
  { id: 1, pin: true, oznaka: 'Važno', grupa: 'Svi', dat: '24.11.2026.', naslov: 'Promjena termina u dvorani B ovaj petak',
    tekst: 'Zbog održavanja dvorane B trening Škole košarke u petak se održava u dvorani A, u isto vrijeme. Molimo roditelje da djecu dovedu 10 minuta ranije kako bismo stigli pripremiti teren.', citalo: 41, od: 52 },
  { id: 2, oznaka: 'Klub', grupa: 'Svi', uloge: ['roditelj', 'igracica', 'trener', 'fan'], dat: '22.11.2026.', naslov: 'Fotografiranje ekipa — subota u 10:00',
    tekst: 'U subotu snimamo službene fotografije svih ekipa u dvorani A. Dođite u klupskim dresovima, a roditelje molimo da obavezno ponesu potpisanu privolu za fotografiju ako je još nisu predali.', citalo: 78, od: 128 },
  { id: 3, oznaka: 'Trening', grupa: 'U14', dat: '20.11.2026.', naslov: 'U14: dodatni trening četvrtkom',
    tekst: 'Do kraja prosinca U14 ima dodatni trening četvrtkom u 17:30. Dolazak je preporučen, a trener Ivan javlja detalje na treningu.', citalo: 12, od: 16 },
  { id: 4, oznaka: 'Članarina', grupa: 'Svi', dat: '18.11.2026.', naslov: 'Članarina za studeni dospijeva do 30.11.', uloge: ['roditelj'],
    tekst: 'Podsjećamo da članarina za studeni dospijeva do kraja mjeseca. Podaci za uplatu nalaze se u izborniku Članarina, a uplate se ažuriraju svakog ponedjeljka.', citalo: 96, od: 128 },
  { id: 5, oznaka: 'Škola košarke', grupa: 'Škola košarke', dat: '15.11.2026.', naslov: 'Škola košarke: nova grupa OŠ 3',
    tekst: 'Otvaramo novu grupu u OŠ 3, ponedjeljkom i srijedom u 15:00. Ima još nekoliko slobodnih mjesta, a prijava ide preko javnog obrasca.', citalo: 30, od: 38 },
];

// ---------- Falcoini i Ormar (webshop) ----------
// 1 Falcoin = 1 € (iznosi na dvije decimale). Vrijednosti su izmišljene.
const FALCOIN_PRAVILA = [
  { k: 'trening', label: 'Dolazak na trening', iznos: 0.05 },
  { k: 'trening_kasnjenje', label: 'Dolazak na trening s kašnjenjem', iznos: 0.02 },
  { k: 'utakmica', label: 'Dolazak na seniorsku utakmicu', iznos: 0.1 },
  { k: 'tjedan', label: 'Odrađen cijeli tjedan bez propuštanja treninga', iznos: 0.1 },
  { k: 'mjesec', label: 'Odrađen cijeli mjesec treninga bez izostanka', iznos: 1.0 },
];
// Stvarni katalog Ormara (dump 26.11.2026.). n = na stanju, n: null = predbilježba. Slike se učitavaju sa shopa.
const ORMAR_KATEGORIJE = ['Sve', 'Majice', 'Čarape', 'Torbe', 'Paketi'];
const ORMAR = ORMAR_PODACI; // iz dumpa starog Ormara (migracija/ormar_iz_dumpa.py)
const FALCOINI = { 1: 18.5, 2: 24.0, 3: 9.5, 4: 31.0, 5: 6.0, 6: 15.0, 7: 20.5, 8: 4.0, 9: 27.5, 10: 33.0, 11: 12.0, 12: 9.0 };
const FALCOIN_POVIJEST = [
  { dat: '21.11.', opis: 'Dolazak na seniorsku utakmicu', iznos: 0.1 },
  { dat: '20.11.', opis: 'Trening U14', iznos: 0.05 },
  { dat: '18.11.', opis: 'Trening U14', iznos: 0.05 },
  { dat: '17.11.', opis: 'Nagrada: tjedni izazov', iznos: 3.0 },
  { dat: '14.11.', opis: 'Zamjena: Čarape "FLCN" bijele', iznos: -10.0 },
  { dat: '13.11.', opis: 'Trening U14', iznos: 0.05 },
];
// f = plaćeno Falcoinima (rezervirano pri narudžbi), gotovina = ostatak za naplatiti pri preuzimanju
const NARUDZBE = [
  { igr: 'Mia Kovač', artikl: 'T-shirt "Logo one color" crvena', velicina: 'Kids L', pre: false, cijena: 12.0, f: 18.0, gotovina: 4.0, dat: '23.11.2026.', st: 'čeka', stavke: [{ artikl: 'T-shirt "Logo one color" crvena', velicina: 'Kids L', pre: false, cijena: 12.0, izdano: false }, { artikl: 'Čarape "FLCN" plave', velicina: '37–41', pre: true, cijena: 10.0, izdano: false }] },
  { igr: 'Petra Marić', artikl: 'Čarape "FLCN" plave', velicina: '37–41', pre: false, cijena: 10.0, f: 10.0, gotovina: 0, dat: '22.11.2026.', st: 'čeka' },
  { igr: 'Lana Babić', artikl: 'T-shirt "Logo" crvena', velicina: 'M', pre: true, cijena: 17.0, f: 9.5, gotovina: 7.5, dat: '21.11.2026.', st: 'čeka' },
  { igr: 'Ana Horvat', artikl: 'Čarape "FLCN" bijele', velicina: '37–41', pre: false, cijena: 10.0, f: 10.0, gotovina: 0, dat: '14.11.2026.', st: 'izdano' },
];

// Klub (admin): osoblje i inventar — IZMIŠLJENI PODACI za prototip
const KLUB_OSOBLJE = [
  { ime: 'Mislav Kokotović', momcadi: ['sen'], prava: ['admin', 'trener'], uloga: 'Predsjednik i glavni trener', grupe: ['SEN'], kontakt: 'mislav@zkkfalcons.hr', status: 'aktivan' },
  { ime: 'Ivan Petrović', momcadi: ['u12', 'u13'], prava: ['trener'], uloga: 'Trener', grupe: ['U12', 'U14'], kontakt: 'ivan.petrovic@zkkfalcons.hr', status: 'aktivan' },
  { ime: 'Maja Šimić', momcadi: ['jun', 'kad'], prava: ['trener'], uloga: 'Trenerica', grupe: ['U16', 'SEN'], kontakt: 'maja.simic@zkkfalcons.hr', status: 'aktivan' },
  { ime: 'Luka Barić', momcadi: [], prava: ['trener'], uloga: 'Voditelj škole košarke', grupe: ['Škola košarke – OŠ A. Kovačić'], kontakt: 'luka.baric@zkkfalcons.hr', status: 'aktivan' },
  { ime: 'Petra Horvat', momcadi: [], prava: ['admin'], uloga: 'Tajnica / blagajna', grupe: [], kontakt: 'tajnistvo@zkkfalcons.hr', status: 'aktivan' },
  { ime: 'Dino Kralj', momcadi: ['pre'], prava: ['trener'], uloga: 'Pomoćni trener', grupe: ['U14'], kontakt: 'dino.kralj@zkkfalcons.hr', status: 'na pauzi' },
];
// kol = količina po prostoru (Skladište + dvorane kluba); ukupno se računa
const KLUB_INVENTAR = [
  { naziv: 'Lopte, veličina 6', kat: 'Lopte', stanje: 'dobro', kol: { 'Skladište': 6, 'Dom košarke': 12, 'OŠ Ante Kovačića': 6 } },
  { naziv: 'Lopte, veličina 5', kat: 'Lopte', stanje: 'dobro', kol: { 'Skladište': 4, 'OŠ Ante Kovačića': 10, 'OŠ Ivana Cankara': 4 } },
  { naziv: 'Lopte, veličina 3', kat: 'Lopte', stanje: 'istrošeno', kol: { 'OŠ Otona Ivekovića': 8, 'OŠ Malešnica': 4 } },
  { naziv: 'Prsluci za trening (set)', kat: 'Oprema', stanje: 'dobro', kol: { 'Skladište': 10, 'Dom košarke': 20 } },
  { naziv: 'Čunjevi i markeri', kat: 'Oprema', stanje: 'dobro', kol: { 'OŠ Ante Kovačića': 30, 'Dom košarke': 30 } },
  { naziv: 'Ljestve za koordinaciju', kat: 'Oprema', stanje: 'dobro', kol: { 'Dom košarke': 4, 'OŠ Nikole Tesle': 2 } },
  { naziv: 'Dresovi — domaći komplet', kat: 'Dresovi', stanje: 'dobro', kol: { 'Skladište': 20 } },
  { naziv: 'Dresovi — gostujući komplet', kat: 'Dresovi', stanje: 'za zamjenu', kol: { 'Skladište': 20 } },
  { naziv: 'Torba prve pomoći', kat: 'Zdravlje', stanje: 'dobro', kol: { 'Dom košarke': 1, 'OŠ Ante Kovačića': 1, 'OŠ Malešnica': 1, 'OŠ Otona Ivekovića': 1 } },
  { naziv: 'Taktička ploča', kat: 'Oprema', stanje: 'dobro', kol: { 'Dom košarke': 1, 'OŠ Nikole Tesle': 1, 'Skladište': 1 } },
];
