<?php
declare(strict_types=1);

const MJESECI_SEZONE = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
const MJESEC_HR = [1 => 'Siječanj', 2 => 'Veljača', 3 => 'Ožujak', 4 => 'Travanj', 5 => 'Svibanj', 6 => 'Lipanj', 9 => 'Rujan', 10 => 'Listopad', 11 => 'Studeni', 12 => 'Prosinac'];

function postavka(PDO $pdo, string $k, string $zadano = ''): string
{
    $st = $pdo->prepare('SELECT vrijednost FROM postavke WHERE kljuc = ?');
    $st->execute([$k]);
    $v = $st->fetchColumn();
    return $v === false || $v === null ? $zadano : (string)$v;
}

function postavka_spremi(PDO $pdo, string $k, string $v): void
{
    $st = $pdo->prepare('SELECT COUNT(*) FROM postavke WHERE kljuc = ?');
    $st->execute([$k]);
    if ((int)$st->fetchColumn()) {
        $pdo->prepare('UPDATE postavke SET vrijednost = ? WHERE kljuc = ?')->execute([$v, $k]);
    } else {
        $pdo->prepare('INSERT INTO postavke (kljuc, vrijednost) VALUES (?, ?)')->execute([$k, $v]);
    }
}

function klub_podaci(PDO $pdo): array
{
    return [
        'naziv' => postavka($pdo, 'klub_naziv', 'Ženski košarkaški klub Falcons Zagreb'),
        'adresa' => postavka($pdo, 'klub_adresa', 'Drage Gervaisa 32'),
        'grad' => postavka($pdo, 'klub_grad', '10000 Zagreb'),
        'oib' => postavka($pdo, 'klub_oib', ''),
        'iban' => postavka($pdo, 'klub_iban', ''),
    ];
}

function godina_mjeseca(int $mjesec, int $sezona): int
{
    return $mjesec >= 9 ? $sezona : $sezona + 1;
}

function zadnji_dan_mjeseca(int $g, int $m): string
{
    return date('Y-m-t', mktime(0, 0, 0, $m, 1, $g));
}

function poziv_na_broj(string $sifra, int $g, int $m): string
{
    return "$sifra-$g-$m";
}

function izuzeta_u_mjesecu(array $podaci, int $g, int $m): bool
{
    if (empty($podaci['izuzece_razlog'])) {
        return false;
    }
    $do = $podaci['izuzece_do'] ?? null;
    return !$do || $do >= sprintf('%04d-%02d-01', $g, $m);
}

/** Svako treće dijete istog roditelja je besplatno (po redu upisa među aktivnom djecom). */
function treca_besplatna(PDO $pdo, int $clanicaId): bool
{
    $st = $pdo->prepare('SELECT roditelj_id FROM clanice_roditelji WHERE clanica_id = ?');
    $st->execute([$clanicaId]);
    $rod = array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
    if (!$rod) {
        return false;
    }
    $in = implode(',', array_fill(0, count($rod), '?'));
    $st = $pdo->prepare("SELECT DISTINCT c.id FROM clanice c JOIN clanice_roditelji cr ON cr.clanica_id = c.id WHERE c.aktivna = 1 AND cr.roditelj_id IN ($in) ORDER BY c.id");
    $st->execute($rod);
    $djeca = array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
    $poz = array_search($clanicaId, $djeca, true);
    return $poz !== false && (($poz + 1) % 3 === 0);
}

function iznos_clanarine(PDO $pdo, int $clanicaId, int $g, int $m): float
{
    $podaci = podaci_clanice($pdo, $clanicaId);
    if (izuzeta_u_mjesecu($podaci, $g, $m) || treca_besplatna($pdo, $clanicaId)) {
        return 0.0;
    }
    $st = $pdo->prepare('SELECT gp.clanarina_iznos FROM clanice_grupe cg JOIN grupe_postavke gp ON gp.grupa_id = cg.grupa_id WHERE cg.clanica_id = ?');
    $st->execute([$clanicaId]);
    $v = $st->fetchColumn();
    return $v === false ? 0.0 : (float)$v;
}

function novac(float $v): string
{
    return number_format($v, 2, ',', '.') . ' €';
}

function clanarina_status(array $r, string $danas): string
{
    if ($r['status'] === 'placena') { return 'placena'; }
    if ($r['status'] === 'izradena') { return 'izradena'; }
    return $r['dospijece'] < $danas ? 'kasni' : 'ceka';
}

const STATUS_HR = ['placena' => 'Plaćeno', 'ceka' => 'Čeka uplatu', 'kasni' => 'Dugovanje', 'izradena' => 'Izrađena (nije poslana)'];

/** Platitelj za uplatnicu: prvi roditelj "Prezime Ime", inače članica. */
function platitelj_clanice(PDO $pdo, int $clanicaId): string
{
    $st = $pdo->prepare('SELECT r.prezime, r.ime FROM roditelji r JOIN clanice_roditelji cr ON cr.roditelj_id = r.id WHERE cr.clanica_id = ? ORDER BY r.id LIMIT 1');
    $st->execute([$clanicaId]);
    if ($r = $st->fetch()) {
        return $r['prezime'] . ' ' . $r['ime'];
    }
    $st = $pdo->prepare('SELECT prezime, ime FROM clanice WHERE id = ?');
    $st->execute([$clanicaId]);
    $c = $st->fetch();
    return $c ? $c['prezime'] . ' ' . $c['ime'] : '';
}

function opis_placanja(int $g, int $m): string
{
    return 'Članarina za ' . MJESEC_HR[$m] . ' ' . $g . '.';
}

/** HUB3 sadržaj 2D barkoda (PDF417). */
function hub3_tekst(array $klub, string $platitelj, float $iznos, string $poziv, string $opis): string
{
    $cut = fn(string $s, int $n) => mb_substr($s, 0, $n);
    return implode("\n", [
        'HRVHUB30', 'EUR', str_pad((string)(int)round($iznos * 100), 15, '0', STR_PAD_LEFT),
        $cut($platitelj, 30), '', '',
        $cut($klub['naziv'], 25), $cut($klub['adresa'], 25), $cut($klub['grad'], 27),
        $klub['iban'], 'HR00', $cut($poziv, 22), 'OTHR', $cut($opis, 35), '',
    ]);
}

function mail_u_red(PDO $pdo, string $primatelj, string $predmet, string $tijelo): void
{
    $pdo->prepare('INSERT INTO mail_red (primatelj, predmet, tijelo, status, kreirano) VALUES (?,?,?,?,?)')
        ->execute([$primatelj, $predmet, $tijelo, 'ceka', date('Y-m-d H:i:s')]);
    // pokušaj odmah; ako ne uspije, ostaje u redu za cron / sljedeći pokušaj
    require_once __DIR__ . '/mail.php';
    try { mail_red_posalji($pdo, 5); } catch (Throwable $e) { /* ostaje u redu */ }
}

function emailovi_roditelja(PDO $pdo, int $clanicaId): array
{
    $st = $pdo->prepare('SELECT r.email FROM roditelji r JOIN clanice_roditelji cr ON cr.roditelj_id = r.id WHERE cr.clanica_id = ?');
    $st->execute([$clanicaId]);
    return $st->fetchAll(PDO::FETCH_COLUMN);
}

function tekst_uplatnice(PDO $pdo, array $cl, string $imeClanice): string
{
    $klub = klub_podaci($pdo);
    $podaci = podaci_clanice($pdo, (int)$cl['clanica_id']);
    return "Poštovani,\n\nuplatnica za članarinu: " . opis_placanja((int)$cl['godina'], (int)$cl['mjesec']) . "\nČlanica: $imeClanice\n"
        . "Iznos: " . novac((float)$cl['iznos']) . "\nRok: " . datum_u_hr($cl['dospijece']) . "\n\n"
        . "Primatelj: {$klub['naziv']}\nIBAN: {$klub['iban']}\nModel i poziv na broj: HR00 {$cl['poziv_na_broj']}\n\n"
        . "ŽKK Falcons Zagreb";
}

/** Sparena uplata nestaje: ako je bila jedina za tu članarinu, vrati je u "poslana". */
function ponisti_uplatu(PDO $pdo, array $u): void
{
    if (empty($u['clanarina_id'])) { return; }
    $st = $pdo->prepare("SELECT COUNT(*) FROM uplate WHERE clanarina_id = ? AND id <> ? AND status IN ('spareno','preplata')");
    $st->execute([$u['clanarina_id'], $u['id']]);
    if (!(int)$st->fetchColumn()) {
        $pdo->prepare("UPDATE clanarine SET status = 'poslana' WHERE id = ?")->execute([$u['clanarina_id']]);
    }
}

/** Pokušaj automatski sparivanje po pozivu na broj (šifra-godina-mjesec). */
function spari_uplatu(PDO $pdo, int $uplataId): void
{
    $st = $pdo->prepare('SELECT * FROM uplate WHERE id = ?');
    $st->execute([$uplataId]);
    $u = $st->fetch();
    if (!$u || !preg_match('/^(\d{7})-(\d{4})-(\d{1,2})$/', trim((string)$u['poziv_na_broj']), $m)) {
        return;
    }
    $q = $pdo->prepare('SELECT cp.clanica_id FROM clanice_podaci cp WHERE cp.sifra = ?');
    $q->execute([$m[1]]);
    $cid = $q->fetchColumn();
    if (!$cid) { return; }
    $q = $pdo->prepare('SELECT * FROM clanarine WHERE clanica_id = ? AND godina = ? AND mjesec = ?');
    $q->execute([$cid, (int)$m[2], (int)$m[3]]);
    $cl = $q->fetch();
    if (!$cl) { return; }
    if ($cl['status'] === 'placena') {
        // preplata: prebaci na sljedeći mjesec sezone ako postoji neplaćena
        $idx = array_search((int)$m[3], MJESECI_SEZONE, true);
        $sljM = $idx !== false && isset(MJESECI_SEZONE[$idx + 1]) ? MJESECI_SEZONE[$idx + 1] : null;
        if ($sljM) {
            $g = $sljM >= 9 ? (int)$m[2] : ((int)$m[3] >= 9 ? (int)$m[2] + 1 : (int)$m[2]);
            $q->execute([$cid, $g, $sljM]);
            $sl = $q->fetch();
            if ($sl && $sl['status'] !== 'placena') {
                $pdo->prepare("UPDATE clanarine SET status = 'placena' WHERE id = ?")->execute([$sl['id']]);
                $pdo->prepare("UPDATE uplate SET status = 'preplata', clanarina_id = ?, clanica_id = ?, napomena = ? WHERE id = ?")
                    ->execute([$sl['id'], $cid, 'preplata, prebačeno na ' . MJESEC_HR[$sljM] . ' ' . $g . '.', $uplataId]);
                return;
            }
        }
        $pdo->prepare("UPDATE uplate SET clanica_id = ?, napomena = 'članarina za taj mjesec je već plaćena' WHERE id = ?")->execute([$cid, $uplataId]);
        return;
    }
    if (abs((float)$cl['iznos'] - (float)$u['iznos']) > 0.004) {
        $pdo->prepare("UPDATE uplate SET clanica_id = ?, clanarina_id = ?, napomena = 'iznos se ne podudara' WHERE id = ?")->execute([$cid, $cl['id'], $uplataId]);
        return;
    }
    $pdo->prepare("UPDATE clanarine SET status = 'placena' WHERE id = ?")->execute([$cl['id']]);
    $pdo->prepare("UPDATE uplate SET status = 'spareno', clanarina_id = ?, clanica_id = ?, napomena = NULL WHERE id = ?")->execute([$cl['id'], $cid, $uplataId]);
}

/** Kockice članarine (10 mjeseci, rujan–lipanj), kao u prototipu. */
const KOCKE_MJ = [[9, 'Rujan', 'R'], [10, 'Listopad', 'L'], [11, 'Studeni', 'S'], [12, 'Prosinac', 'P'], [1, 'Siječanj', 'S'], [2, 'Veljača', 'V'], [3, 'Ožujak', 'O'], [4, 'Travanj', 'T'], [5, 'Svibanj', 'S'], [6, 'Lipanj', 'L']];

/** [clanica_id => [mjesec => red clanarine]] za tekuću sezonu. */
function clanarine_sezone(PDO $pdo, array $ids = []): array
{
    $sez = sezona_pocetak();
    $st = $pdo->prepare("SELECT * FROM clanarine WHERE status <> 'izradena' AND ((godina = ? AND mjesec >= 9) OR (godina = ? AND mjesec <= 6))");
    $st->execute([$sez, $sez + 1]);
    $o = [];
    foreach ($st->fetchAll() as $r) { $o[(int)$r['clanica_id']][(int)$r['mjesec']] = $r; }
    return $o;
}

function kocke_html(array $redovi, bool $izuzeta, string $danas): string
{
    $h = '<div class="cl-kocke">';
    foreach (KOCKE_MJ as $i => [$m, $naz]) {
        $r = $redovi[$m] ?? null;
        if ($izuzeta) { $c = 'ex'; $t = 'izuzeta od članarine'; }
        elseif (!$r) { $c = 'fut'; $t = 'još nije'; }
        else {
            $s = clanarina_status($r, $danas);
            [$c, $t] = $s === 'placena' ? ['ok', 'plaćeno'] : ($s === 'kasni' ? ['late', 'dugovanje'] : ['open', 'čeka uplatu']);
        }
        $h .= ($i === 4 ? '<b class="cl-god"></b>' : '') . '<i class="ck ' . $c . '" title="' . htmlspecialchars($naz . ': ' . $t, ENT_QUOTES) . '"></i>';
    }
    return $h . '</div>';
}

function kocke_zagl(): string
{
    $sez = sezona_pocetak();
    $dio = fn(array $l) => '<div class="cl-kocke">' . implode('', array_map(fn($x) => '<span title="' . $x[1] . '">' . $x[2] . '</span>', $l)) . '</div>';
    return '<div class="cl-kocke cl-zagl"><div class="cl-gr"><b class="cl-god-l">' . $sez . '</b>' . $dio(array_slice(KOCKE_MJ, 0, 4)) . '</div><b class="cl-god"></b><div class="cl-gr"><b class="cl-god-l">' . ($sez + 1) . '</b>' . $dio(array_slice(KOCKE_MJ, 4)) . '</div></div>';
}

function dug_clanice(array $redovi, string $danas): float
{
    $z = 0.0;
    foreach ($redovi as $r) { if (clanarina_status($r, $danas) === 'kasni') { $z += (float)$r['iznos']; } }
    return $z;
}
