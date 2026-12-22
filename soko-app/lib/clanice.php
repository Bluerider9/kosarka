<?php
declare(strict_types=1);

/** OIB: ISO 7064 MOD 11,10. */
function oib_ok(string $oib): bool
{
    if (!preg_match('/^\d{11}$/', $oib)) {
        return false;
    }
    $a = 10;
    for ($i = 0; $i < 10; $i++) {
        $a = ($a + (int)$oib[$i]) % 10;
        if ($a === 0) { $a = 10; }
        $a = ($a * 2) % 11;
    }
    $kontrolna = 11 - $a;
    if ($kontrolna === 10) { $kontrolna = 0; }
    return $kontrolna === (int)$oib[10];
}

/** dd.mm.gggg -> gggg-mm-dd ili null. */
function datum_iz_hr(string $s): ?string
{
    if (!preg_match('/^(\d{1,2})\.(\d{1,2})\.(\d{4})\.?$/', trim($s), $m)) {
        return null;
    }
    return checkdate((int)$m[2], (int)$m[1], (int)$m[3]) ? sprintf('%04d-%02d-%02d', $m[3], $m[2], $m[1]) : null;
}

function datum_u_hr(?string $iso): string
{
    return $iso && preg_match('/^(\d{4})-(\d{2})-(\d{2})/', $iso, $m) ? "$m[3].$m[2].$m[1]." : '';
}

/** Godina početka sezone (sezona počinje 1.7.). */
function sezona_pocetak(?int $ts = null): int
{
    $ts ??= time();
    return (int)date('n', $ts) >= 7 ? (int)date('Y', $ts) : (int)date('Y', $ts) - 1;
}

/** Sljedeća šifra: godina sezone + neprekidni redni broj (ne resetira se). */
function sljedeca_sifra(PDO $pdo): string
{
    $max = 0;
    foreach ($pdo->query("SELECT sifra FROM clanice_podaci WHERE sifra IS NOT NULL AND sifra <> ''")->fetchAll(PDO::FETCH_COLUMN) as $s) {
        if (preg_match('/^\d{4}(\d+)$/', (string)$s, $m)) {
            $max = max($max, (int)$m[1]);
        }
    }
    return sezona_pocetak() . ($max + 1);
}

/** Osiguraj da članica ima red u clanice_podaci i vrati ga. */
function podaci_clanice(PDO $pdo, int $id): array
{
    $st = $pdo->prepare('SELECT * FROM clanice_podaci WHERE clanica_id = ?');
    $st->execute([$id]);
    $r = $st->fetch();
    if (!$r) {
        $pdo->prepare('INSERT INTO clanice_podaci (clanica_id, sifra) VALUES (?, ?)')->execute([$id, sljedeca_sifra($pdo)]);
        $st->execute([$id]);
        $r = $st->fetch();
    }
    return $r;
}

const IZUZECA = ['Odluka kluba', 'Ugovor o sportskom usavršavanju', 'Sponzorstvo'];
const VELICINE_MAJICE = ['Kids XS', 'Kids M', 'Kids L', 'Kids XL', 'XS', 'S', 'M', 'L', 'XL'];
const VELICINE_NOGE = ['37–41', '42–46'];

/** Postavi aktivnu trening grupu (samo jedna), vodeći povijest razdoblja. */
function postavi_grupu(PDO $pdo, int $clanicaId, ?int $grupaId): void
{
    $danas = date('Y-m-d');
    $trenutna = $pdo->prepare('SELECT grupa_id FROM clanice_grupe WHERE clanica_id = ?');
    $trenutna->execute([$clanicaId]);
    $stare = array_map('intval', $trenutna->fetchAll(PDO::FETCH_COLUMN));
    foreach ($stare as $g) {
        if ($g !== $grupaId) {
            $pdo->prepare('UPDATE clanice_grupe_povijest SET datum_do = ? WHERE clanica_id = ? AND grupa_id = ? AND datum_do IS NULL')->execute([$danas, $clanicaId, $g]);
        }
    }
    $pdo->prepare('DELETE FROM clanice_grupe WHERE clanica_id = ?')->execute([$clanicaId]);
    if ($grupaId) {
        $pdo->prepare('INSERT INTO clanice_grupe (clanica_id, grupa_id) VALUES (?, ?)')->execute([$clanicaId, $grupaId]);
        if (!in_array($grupaId, $stare, true)) {
            $pdo->prepare('INSERT INTO clanice_grupe_povijest (clanica_id, grupa_id, datum_od) VALUES (?, ?, ?)')->execute([$clanicaId, $grupaId, $danas]);
        }
    }
}
