<?php
declare(strict_types=1);
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/falcoini.php';

const ST_DOSLA = ['dosla', 'kasni', 'rano'];

/** Djeca korisnika: roditelj → sva njegova; igračica → ona sama. S trening grupom. */
function app_djeca(PDO $pdo, array $k): array
{
    if ($k['tip'] === 'roditelj') {
        $st = $pdo->prepare('SELECT c.* FROM clanice c JOIN clanice_roditelji cr ON cr.clanica_id = c.id WHERE cr.roditelj_id = ? AND c.aktivna = 1 ORDER BY c.id');
        $st->execute([$k['id']]);
    } else {
        $st = $pdo->prepare('SELECT * FROM clanice WHERE id = ?');
        $st->execute([$k['id']]);
    }
    $djeca = $st->fetchAll();
    foreach ($djeca as &$d) {
        $g = $pdo->prepare('SELECT g.id, g.naziv FROM clanice_grupe cg JOIN trening_grupe g ON g.id = cg.grupa_id WHERE cg.clanica_id = ? LIMIT 1');
        $g->execute([$d['id']]);
        $x = $g->fetch() ?: ['id' => 0, 'naziv' => ''];
        $d['grupa_id'] = (int)$x['id']; $d['grupa'] = $x['naziv'];
        $d['skola'] = stripos($x['naziv'], 'Škola') === 0;
        $d['sen'] = strtoupper($x['naziv']) === 'SEN';
    }
    return $djeca;
}

function app_dijete(array $djeca): ?array
{
    $id = (int)($_GET['d'] ?? $_SESSION['dijete'] ?? 0);
    foreach ($djeca as $d) { if ((int)$d['id'] === $id) { $_SESSION['dijete'] = $id; return $d; } }
    return $djeca[0] ?? null;
}

function dolaznost(PDO $pdo, int $cid): ?int
{
    $st = $pdo->prepare('SELECT status FROM dolasci WHERE clanica_id = ? AND datum >= ?');
    $st->execute([$cid, date('Y-m-d', strtotime('-60 day'))]);
    $s = $st->fetchAll(PDO::FETCH_COLUMN);
    if (!$s) { return null; }
    return (int)round(100 * count(array_filter($s, fn($x) => in_array($x, ST_DOSLA, true))) / count($s));
}

/** Treninzi članice u razdoblju: [datum => [redovi s ishodom i najavom]]. */
function treninzi_razdoblje(PDO $pdo, array $dijete, string $od, int $dana): array
{
    $out = [];
    if (!$dijete['grupa_id']) { return $out; }
    $st = $pdo->prepare('SELECT * FROM raspored_treninga WHERE grupa_id = ? ORDER BY vrijeme_od'); $st->execute([$dijete['grupa_id']]);
    $r = $st->fetchAll();
    for ($i = 0; $i < $dana; $i++) {
        $d = date('Y-m-d', strtotime("$od +$i day")); $n = (int)date('N', strtotime($d));
        foreach ($r as $t) {
            if ((int)$t['dan_tjedna'] !== $n) { continue; }
            $a = $pdo->prepare('SELECT * FROM dolasci WHERE clanica_id = ? AND grupa_id = ? AND datum = ?'); $a->execute([$dijete['id'], $t['grupa_id'], $d]);
            $b = $pdo->prepare('SELECT * FROM najave WHERE clanica_id = ? AND grupa_id = ? AND datum = ?'); $b->execute([$dijete['id'], $t['grupa_id'], $d]);
            $out[$d][] = $t + ['ishod' => $a->fetch() ?: null, 'najava' => $b->fetch() ?: null];
        }
    }
    return $out;
}

function najava_otvorena(string $datum, string $od): bool { return strtotime("$datum $od") - 3 * 3600 > time(); }

function ishod_txt(?array $i, bool $rod, string $ime): array
{
    $s = $i['status'] ?? '';
    return match ($s) {
        'dosla' => ['dosla', $rod ? "$ime je bila na treningu" : 'Bila si na treningu'],
        'kasni' => ['kasni', ($rod ? "$ime je kasnila" : 'Kasnila si') . ' ' . (int)$i['minute_kasnjenja'] . ' min'],
        'rano' => ['rano', $rod ? "$ime je otišla ranije" : 'Otišla si ranije'],
        'nije' => ['nije', $rod ? "$ime nije bila na treningu" : 'Nisi bila na treningu'],
        default => ['', ''],
    };
}

/** Vidi li korisnik objavu (publika + uloge). */
function novost_vidljiva(PDO $pdo, array $n, array $k, array $djeca): bool
{
    $uloga = ['roditelj' => 'roditelji', 'igracica' => 'igracice', 'fan' => 'fanovi'][$k['tip']];
    $uloge = array_filter(explode(',', (string)$n['uloge']));
    if ($uloge && !in_array($uloga, $uloge, true)) { return false; }
    $p = (string)$n['publika'];
    if ($p === '' || $p === 'svi') { return true; }
    if ($k['tip'] === 'fan') { return false; }
    foreach ($djeca as $d) {
        if ($p === 'skola' && $d['skola']) { return true; }
        if ($p === 'selekcija' && !$d['skola']) { return true; }
        if ($p === 'g:' . $d['grupa_id']) { return true; }
        if (str_starts_with($p, 'm:')) {
            $st = $pdo->prepare('SELECT COUNT(*) FROM clanice_momcadi WHERE clanica_id = ? AND momcad_id = ?'); $st->execute([$d['id'], (int)substr($p, 2)]);
            if ($st->fetchColumn() > 0) { return true; }
        }
    }
    return false;
}

function novosti_za(PDO $pdo, array $k, array $djeca): array
{
    $out = [];
    foreach ($pdo->query('SELECT * FROM novosti WHERE skica = 0 ORDER BY prikvaceno DESC, kreirano DESC LIMIT 80')->fetchAll() as $n) {
        if (novost_vidljiva($pdo, $n, $k, $djeca)) { $out[] = $n; }
    }
    return $out;
}

function nepro_obavijesti(PDO $pdo, array $k): int
{
    $st = $pdo->prepare('SELECT COUNT(*) FROM obavijesti WHERE tip_korisnika = ? AND korisnik_id = ? AND procitano = 0'); $st->execute([$k['tip'], $k['id']]);
    return (int)$st->fetchColumn();
}

/** Obavijest roditeljima i igračici članice (osim onoga tko je radnju napravio). */
function obavijest_obitelji(PDO $pdo, int $cid, string $osim, string $vrsta, string $naslov, string $tekst = ''): void
{
    $st = $pdo->prepare('SELECT roditelj_id FROM clanice_roditelji WHERE clanica_id = ?'); $st->execute([$cid]);
    foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $rid) { if ($osim !== 'roditelj') { obavijesti_dodaj($pdo, 'roditelj', (int)$rid, $vrsta, $naslov, $tekst); } }
    $st = $pdo->prepare('SELECT COUNT(*) FROM igracice_racuni WHERE clanica_id = ?'); $st->execute([$cid]);
    if ($st->fetchColumn() > 0 && $osim !== 'igracica') { obavijesti_dodaj($pdo, 'igracica', $cid, $vrsta, $naslov, $tekst); }
}

function obavijest_treneru_grupe(PDO $pdo, int $grupaId, string $naslov, string $tekst): void
{
    $st = $pdo->prepare('SELECT og.osoblje_id FROM osoblje_grupe og JOIN osoblje o ON o.id = og.osoblje_id WHERE og.grupa_id = ? AND o.aktivan = 1'); $st->execute([$grupaId]);
    foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $oid) { obavijesti_dodaj($pdo, 'osoblje', (int)$oid, 'najava', $naslov, $tekst); }
}
