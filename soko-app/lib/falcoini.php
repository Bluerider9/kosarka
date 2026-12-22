<?php
declare(strict_types=1);

const FLC_PRAVILA_ZADANO = [
    'trening' => ['Dolazak na trening', 0.05],
    'trening_kasnjenje' => ['Dolazak na trening s kašnjenjem', 0.02],
    'utakmica' => ['Dolazak na seniorsku utakmicu', 0.10],
    'tjedan' => ['Cijeli tjedan treninga bez izostanka', 0.10],
    'mjesec' => ['Cijeli mjesec treninga bez izostanka', 1.00],
];

function flc_pravila(PDO $pdo): array
{
    if (!(int)$pdo->query('SELECT COUNT(*) FROM falcoini_pravila')->fetchColumn()) {
        foreach (FLC_PRAVILA_ZADANO as $k => [$n, $i]) {
            $pdo->prepare('INSERT INTO falcoini_pravila (kljuc, naziv, iznos) VALUES (?,?,?)')->execute([$k, $n, $i]);
        }
    }
    return $pdo->query('SELECT * FROM falcoini_pravila ORDER BY iznos DESC, naziv')->fetchAll();
}

function flc_stanje(PDO $pdo, int $clanicaId): float
{
    $st = $pdo->prepare('SELECT COALESCE(SUM(iznos), 0) FROM falcoini WHERE clanica_id = ?');
    $st->execute([$clanicaId]);
    return round((float)$st->fetchColumn(), 2);
}

/** Upis u povijest. $izvorKljuc sprječava dvostruko bodovanje (isti izvor + ključ = samo jednom). Vraća false ako je duplikat ili bi stanje bilo negativno. */
function flc_dodaj(PDO $pdo, int $clanicaId, float $iznos, string $razlog, ?string $izvor = null, ?string $izvorKljuc = null): bool
{
    $iznos = round($iznos, 2);
    if ($izvor && $izvorKljuc) {
        $st = $pdo->prepare('SELECT COUNT(*) FROM falcoini WHERE clanica_id = ? AND izvor = ? AND izvor_kljuc = ?');
        $st->execute([$clanicaId, $izvor, $izvorKljuc]);
        if ((int)$st->fetchColumn()) { return false; }
    }
    if ($iznos < 0 && flc_stanje($pdo, $clanicaId) + $iznos < -0.004) { return false; }
    $pdo->prepare('INSERT INTO falcoini (clanica_id, iznos, razlog, izvor, izvor_kljuc, kreirano) VALUES (?,?,?,?,?,?)')
        ->execute([$clanicaId, $iznos, $razlog, $izvor, $izvorKljuc, date('Y-m-d H:i:s')]);
    return true;
}

function flc(float $v): string
{
    return number_format($v, 2, ',', '.') . ' FLC';
}

/** Status narudžbe Webshopa računa se iz kvačica (plaćeno, naručeno i izdano po artiklu). */
function narudzba_status(array $n, array $stavke): string
{
    if ($n['status'] === 'odbijena') { return 'odbijena'; }
    $ukupno = count($stavke);
    $izd = count(array_filter($stavke, fn($s) => $s['izdano']));
    $nar = count(array_filter($stavke, fn($s) => $s['naruceno'] || $s['izdano']));
    $pl = (bool)$n['placeno'];
    if ($ukupno && $izd === $ukupno) { return $pl ? 'placeno_izdano' : 'izdano'; }
    if ($izd > 0) { return 'izdano_dio'; }
    if ($pl) { return 'placeno'; }
    if ($ukupno && $nar === $ukupno) { return 'naruceno'; }
    if ($nar > 0) { return 'naruceno_dio'; }
    return 'prednaruceno';
}

const NARUDZBA_STATUS_HR = [
    'prednaruceno' => 'Prednaručeno', 'naruceno_dio' => 'Naručeno samo dio artikala', 'naruceno' => 'Naručeno',
    'izdano_dio' => 'Izdano samo dio artikala', 'izdano' => 'Izdano', 'placeno' => 'Plaćeno', 'placeno_izdano' => 'Plaćeno i izdano', 'odbijena' => 'Odbijeno',
];
