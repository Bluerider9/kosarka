<?php
declare(strict_types=1);
/** Dnevni poslovi: automatske članarine (5.), dugovanja (25.) i FLC bonusi (tjedni, mjesečni). Idempotentno: svaki posao radi samo jednom po razdoblju. */

require_once __DIR__ . '/clanarine.php';
require_once __DIR__ . '/falcoini.php';
require_once __DIR__ . '/obavijesti.php';
require_once __DIR__ . '/clanice.php';

function cron_obitelj(PDO $pdo, int $cid, string $vrsta, string $naslov, string $tekst): void
{
    $st = $pdo->prepare('SELECT roditelj_id FROM clanice_roditelji WHERE clanica_id = ?'); $st->execute([$cid]);
    foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $rid) { obavijesti_dodaj($pdo, 'roditelj', (int)$rid, $vrsta, $naslov, $tekst); }
    $st = $pdo->prepare('SELECT COUNT(*) FROM igracice_racuni WHERE clanica_id = ?'); $st->execute([$cid]);
    if ((int)$st->fetchColumn() > 0) { obavijesti_dodaj($pdo, 'igracica', $cid, $vrsta, $naslov, $tekst); }
}

/** 5. u mjesecu: izradi i pošalji članarinu za tekući mjesec svim aktivnim članicama (rujan–lipanj). */
function cron_clanarine(PDO $pdo, string $danas, array &$log): void
{
    if (postavka($pdo, 'upl_auto', '1') !== '1') { return; }
    $dan = (int)postavka($pdo, 'upl_dan_tekuci', '5');
    $g = (int)date('Y', strtotime($danas)); $m = (int)date('n', strtotime($danas));
    if ((int)date('j', strtotime($danas)) < $dan || ($m >= 7 && $m <= 8)) { return; }
    $kljuc = sprintf('%04d-%02d', $g, $m);
    if (postavka($pdo, 'upl_zadnje_tekuci', '') === $kljuc) { return; }
    $dosp = zadnji_dan_mjeseca($g, $m);
    $br = 0;
    foreach ($pdo->query('SELECT * FROM clanice WHERE aktivna = 1')->fetchAll() as $c) {
        $cid = (int)$c['id'];
        $q = $pdo->prepare('SELECT COUNT(*) FROM clanarine WHERE clanica_id = ? AND godina = ? AND mjesec = ?'); $q->execute([$cid, $g, $m]);
        if ((int)$q->fetchColumn()) { continue; }
        $iznos = iznos_clanarine($pdo, $cid, $g, $m);
        if ($iznos <= 0) { continue; }
        $p = podaci_clanice($pdo, $cid);
        if (empty($p['sifra'])) { continue; }
        $pdo->prepare("INSERT INTO clanarine (clanica_id, godina, mjesec, iznos, dospijece, poziv_na_broj, status, poslano) VALUES (?,?,?,?,?,?,?,?)")
            ->execute([$cid, $g, $m, $iznos, $dosp, poziv_na_broj((string)$p['sifra'], $g, $m), 'poslana', date('Y-m-d H:i:s')]);
        $cl = $pdo->query('SELECT * FROM clanarine WHERE id = ' . (int)$pdo->lastInsertId())->fetch();
        foreach (emailovi_roditelja($pdo, $cid) as $em) {
            mail_u_red($pdo, $em, 'Članarina za ' . MJESEC_HR[$m] . ' – ' . $c['ime'], tekst_uplatnice($pdo, $cl, $c['ime'] . ' ' . $c['prezime']));
        }
        cron_obitelj($pdo, $cid, 'clanarina', 'Nova uplatnica za ' . MJESEC_HR[$m], $c['ime'] . ': ' . novac($iznos) . ', rok ' . datum_u_hr($dosp));
        $br++;
    }
    postavka_spremi($pdo, 'upl_zadnje_tekuci', $kljuc);
    $log[] = "Članarine za " . MJESEC_HR[$m] . ": poslano $br";
}

/** 25. u mjesecu: jedan mail po članici s neplaćenim PRETHODNIM mjesecima (tekući se ne računa). Dug ostaje i za neaktivne. */
function cron_dugovanja(PDO $pdo, string $danas, array &$log): void
{
    if (postavka($pdo, 'upl_auto', '1') !== '1') { return; }
    $dan = (int)postavka($pdo, 'upl_dan_dug', '25');
    $g = (int)date('Y', strtotime($danas)); $m = (int)date('n', strtotime($danas));
    if ((int)date('j', strtotime($danas)) < $dan) { return; }
    $kljuc = sprintf('%04d-%02d', $g, $m);
    if (postavka($pdo, 'upl_zadnje_dug', '') === $kljuc) { return; }
    $prvi = sprintf('%04d-%02d-01', $g, $m);
    $st = $pdo->prepare("SELECT cl.*, c.ime, c.prezime FROM clanarine cl JOIN clanice c ON c.id = cl.clanica_id WHERE cl.status = 'poslana' AND cl.dospijece < ? ORDER BY cl.clanica_id, cl.godina, cl.mjesec");
    $st->execute([$prvi]);
    $po = [];
    foreach ($st->fetchAll() as $r) { $po[(int)$r['clanica_id']][] = $r; }
    $klub = klub_podaci($pdo);
    $br = 0;
    foreach ($po as $cid => $red) {
        $t = "Poštovani,\n\nza " . $red[0]['ime'] . ' ' . $red[0]['prezime'] . " nisu plaćene sljedeće članarine:\n\n";
        $ukupno = 0.0;
        foreach ($red as $r) { $t .= '- ' . MJESEC_HR[(int)$r['mjesec']] . ' ' . $r['godina'] . '.: ' . novac((float)$r['iznos']) . ", model HR00, poziv na broj {$r['poziv_na_broj']}\n"; $ukupno += (float)$r['iznos']; }
        $t .= "\nUkupno: " . novac($ukupno) . "\nIBAN: {$klub['iban']}\nPrimatelj: {$klub['naziv']}\n\nAko ste već platili, zanemarite ovaj mail.\n\nŽKK Falcons Zagreb";
        foreach (emailovi_roditelja($pdo, (int)$cid) as $em) { mail_u_red($pdo, $em, 'Neplaćena članarina – ' . $red[0]['ime'], $t); }
        cron_obitelj($pdo, (int)$cid, 'clanarina', 'Neplaćena članarina', $red[0]['ime'] . ': ' . novac($ukupno));
        $br++;
    }
    postavka_spremi($pdo, 'upl_zadnje_dug', $kljuc);
    $log[] = "Dugovanja: podsjetnik za $br članica";
}

/** Treninzi grupa članice u razdoblju koji su stvarno održani (netko je zabilježen) i je li bila na svima. null = nije bilo treninga. */
function cron_bez_izostanka(PDO $pdo, int $cid, string $od, string $do): ?bool
{
    $gr = $pdo->prepare('SELECT grupa_id FROM clanice_grupe WHERE clanica_id = ?'); $gr->execute([$cid]);
    $grupe = array_map('intval', $gr->fetchAll(PDO::FETCH_COLUMN));
    $odrzano = 0; $bila = 0;
    foreach ($grupe as $gid) {
        $rs = $pdo->prepare('SELECT dan_tjedna FROM raspored_treninga WHERE grupa_id = ?'); $rs->execute([$gid]);
        $dani = array_map('intval', $rs->fetchAll(PDO::FETCH_COLUMN));
        for ($t = strtotime($od); $t <= strtotime($do); $t += 86400) {
            if (!in_array((int)date('N', $t), $dani, true)) { continue; }
            $d = date('Y-m-d', $t);
            $q = $pdo->prepare('SELECT COUNT(*) FROM dolasci WHERE grupa_id = ? AND datum = ?'); $q->execute([$gid, $d]);
            if (!(int)$q->fetchColumn()) { continue; }   // trening nije održan / nije zabilježen
            $odrzano++;
            $q = $pdo->prepare("SELECT COUNT(*) FROM dolasci WHERE clanica_id = ? AND grupa_id = ? AND datum = ? AND status IN ('dosla','kasni','rano')"); $q->execute([$cid, $gid, $d]);
            if ((int)$q->fetchColumn()) { $bila++; }
        }
    }
    return $odrzano === 0 ? null : $odrzano === $bila;
}

function cron_bonus(PDO $pdo, string $danas, array &$log): void
{
    $pravila = []; foreach (flc_pravila($pdo) as $p) { $pravila[$p['kljuc']] = (float)$p['iznos']; }
    $aktivne = $pdo->query('SELECT id, ime FROM clanice WHERE aktivna = 1')->fetchAll();
    // tjedni bonus: prošli tjedan (pon–ned), pokreće se prvi put kad je danas ponedjeljak ili kasnije u tjednu (idempotentno)
    $pon = date('Y-m-d', strtotime('monday this week', strtotime($danas)));
    $odT = date('Y-m-d', strtotime("$pon -7 day")); $doT = date('Y-m-d', strtotime("$pon -1 day"));
    $kT = date('o-\WW', strtotime($odT));
    if (($pravila['tjedan'] ?? 0) > 0 && postavka($pdo, 'bonus_zadnji_tjedan', '') !== $kT) {
        $br = 0;
        foreach ($aktivne as $c) {
            if (cron_bez_izostanka($pdo, (int)$c['id'], $odT, $doT) === true && flc_dodaj($pdo, (int)$c['id'], $pravila['tjedan'], 'Bonus: cijeli tjedan treninga', 'bonus_tjedan', (int)$c['id'] . '-' . $kT)) {
                cron_obitelj($pdo, (int)$c['id'], 'falcoini', 'Bonus za cijeli tjedan', $c['ime'] . ': +' . flc($pravila['tjedan']));
                $br++;
            }
        }
        postavka_spremi($pdo, 'bonus_zadnji_tjedan', $kT);
        $log[] = "Tjedni bonus ($kT): $br";
    }
    // mjesečni bonus: prošli kalendarski mjesec
    $odM = date('Y-m-01', strtotime('first day of last month', strtotime($danas)));
    $doM = date('Y-m-t', strtotime($odM));
    $kM = date('Y-m', strtotime($odM));
    if (($pravila['mjesec'] ?? 0) > 0 && postavka($pdo, 'bonus_zadnji_mjesec', '') !== $kM) {
        $br = 0;
        foreach ($aktivne as $c) {
            if (cron_bez_izostanka($pdo, (int)$c['id'], $odM, $doM) === true && flc_dodaj($pdo, (int)$c['id'], $pravila['mjesec'], 'Bonus: cijeli mjesec treninga', 'bonus_mjesec', (int)$c['id'] . '-' . $kM)) {
                cron_obitelj($pdo, (int)$c['id'], 'falcoini', 'Bonus za cijeli mjesec', $c['ime'] . ': +' . flc($pravila['mjesec']));
                $br++;
            }
        }
        postavka_spremi($pdo, 'bonus_zadnji_mjesec', $kM);
        $log[] = "Mjesečni bonus ($kM): $br";
    }
}

/** Podsjetnik roditeljima (i igračici s računom): liječnički ističe za 30 dana, odnosno istekao je jučer. */
function cron_lijecnicki(PDO $pdo, string $danas, array &$log): void
{
    $n = 0;
    foreach ([[date('Y-m-d', strtotime($danas . ' +30 day')), 'Liječnički pregled ističe za 30 dana'], [date('Y-m-d', strtotime($danas . ' -1 day')), 'Liječnički pregled je istekao']] as [$dat, $naslov]) {
        $st = $pdo->prepare('SELECT c.id, c.ime FROM clanice c JOIN clanice_podaci cp ON cp.clanica_id = c.id WHERE c.aktivna = 1 AND cp.lijecnicki_do = ?'); $st->execute([$dat]);
        foreach ($st->fetchAll() as $c) { cron_obitelj($pdo, (int)$c['id'], 'lijecnicki', $naslov, $c['ime'] . ': učitajte novi pregled u Dokumentima (vrijedi do ' . datum_u_hr($dat) . ').'); $n++; }
    }
    $log[] = "Liječnički podsjetnici: $n";
}
