<?php
declare(strict_types=1);
require_once __DIR__ . '/push.php';

/** Obavijest korisniku (zvono u aplikaciji). tip: osoblje | roditelj | igracica | fan */
function obavijesti_dodaj(PDO $pdo, string $tip, int $korisnikId, string $vrsta, string $naslov, string $tekst = '', string $cilj = ''): void
{
    $pdo->prepare('INSERT INTO obavijesti (tip_korisnika, korisnik_id, vrsta, naslov, tekst, cilj, procitano, kreirano) VALUES (?,?,?,?,?,?,0,?)')
        ->execute([$tip, $korisnikId, $vrsta, $naslov, mb_substr($tekst, 0, 500) ?: null, $cilj ?: null, date('Y-m-d H:i:s')]);
    push_u_red($pdo, $tip, $korisnikId, $naslov, $tekst, $cilj);
}

/** Obavijest svim aktivnim trenerima (osim autora). Vraća broj primatelja. */
function obavijesti_treneri(PDO $pdo, string $vrsta, string $naslov, string $tekst = '', int $osim = 0): int
{
    $n = 0;
    foreach ($pdo->query('SELECT id FROM osoblje WHERE aktivan = 1 AND uloga_trener = 1')->fetchAll(PDO::FETCH_COLUMN) as $id) {
        if ((int)$id !== $osim) { obavijesti_dodaj($pdo, 'osoblje', (int)$id, $vrsta, $naslov, $tekst); $n++; }
    }
    return $n;
}
