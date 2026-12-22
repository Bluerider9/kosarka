<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/app.php';

$k = trazi_app();
$pdo = db();
$uloga = $k['tip'];
$danas = date('Y-m-d');
$djeca = $uloga === 'fan' ? [] : app_djeca($pdo, $k);
$dij = app_dijete($djeca);
$rod = $uloga === 'roditelj';
$ime = $dij['ime'] ?? '';
$TABOVI = ['roditelj' => ['pocetna' => 'Početna', 'raspored' => 'Raspored', 'novosti' => 'Novosti', 'clanarina' => 'Članarina', 'vise' => 'Više'],
    'igracica' => ['pocetna' => 'Početna', 'raspored' => 'Raspored', 'novosti' => 'Novosti', 'myfalko' => 'MyFalko', 'vise' => 'Više'],
    'fan' => ['pocetna' => 'Početna', 'novosti' => 'Novosti', 'vise' => 'Više']][$uloga];
$s = array_key_exists($_GET['s'] ?? '', $TABOVI + ['obavijesti' => 1, 'ormar' => 1, 'dokumenti' => 1]) ? $_GET['s'] : 'pocetna';
$moje = fn(int $cid) => in_array($cid, array_map(fn($d) => (int)$d['id'], $djeca), true);
$povrat = fn(string $s2) => 'app.php?s=' . $s2 . ($dij ? '&d=' . $dij['id'] : '');

// ---------------- akcije ----------------
$a = post_akcija_app();
function post_akcija_app(): ?string
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { return null; }
    if (!csrf_ok($_POST['csrf'] ?? null)) { flash_app('Sesija je istekla. Pokušaj ponovno.', true); preusmjeri('app.php'); }
    return (string)($_POST['akcija'] ?? '');
}
function flash_app(string $t, bool $g = false): void { $_SESSION['flash'] = ['t' => $t, 'g' => $g]; }

if ($a !== null) {
    $cid = (int)($_POST['clanica'] ?? 0);
    $ok = $cid && $moje($cid);
    $tko = $uloga;
    $odg = ($_POST['odgovor'] ?? '') === 'da' ? 'da' : 'ne';
    $razlog = mb_substr(trim((string)($_POST['razlog'] ?? '')), 0, 200);
    $imeC = '';
    if ($ok) { foreach ($djeca as $d) { if ((int)$d['id'] === $cid) { $imeC = $d['ime']; } } }
    $kto = $rod ? 'Roditelj' : $imeC;
    switch ($a) {
        case 'najava':
            $grupa = (int)($_POST['grupa'] ?? 0); $dat = (string)($_POST['datum'] ?? ''); $od = (string)($_POST['od'] ?? '');
            if (!$ok || !najava_otvorena($dat, $od)) { flash_app('Javljanje je zatvoreno (do 3 sata prije treninga).', true); break; }
            $pdo->prepare('DELETE FROM najave WHERE clanica_id = ? AND grupa_id = ? AND datum = ?')->execute([$cid, $grupa, $dat]);
            $pdo->prepare('INSERT INTO najave (clanica_id, grupa_id, datum, odgovor, razlog, tko, vrijeme) VALUES (?,?,?,?,?,?,?)')->execute([$cid, $grupa, $dat, $odg, $razlog ?: null, $tko, date('Y-m-d H:i:s')]);
            obavijest_treneru_grupe($pdo, $grupa, $imeC . ($odg === 'da' ? ' dolazi' : ' ne dolazi') . ' na trening ' . date('j.n.', strtotime($dat)), $razlog);
            obavijest_obitelji($pdo, $cid, $tko, 'najava', $imeC . ($odg === 'da' ? ' dolazi' : ' ne dolazi') . ' na trening', ($rod ? 'Javio/la je roditelj. ' : 'Javila je igračica. ') . $razlog);
            flash_app($odg === 'da' ? 'Javljeno: dolazi.' : 'Javljeno: ne dolazi.');
            break;
        case 'utk_odg':
            $uid = (int)($_POST['utakmica'] ?? 0);
            if (!$ok || ($odg === 'ne' && $razlog === '')) { flash_app('Za "ne dolazi" upiši razlog.', true); break; }
            $pdo->prepare('DELETE FROM najave_utakmica WHERE utakmica_id = ? AND clanica_id = ?')->execute([$uid, $cid]);
            $pdo->prepare('INSERT INTO najave_utakmica (utakmica_id, clanica_id, odgovor, razlog, tko, vrijeme) VALUES (?,?,?,?,?,?)')->execute([$uid, $cid, $odg, $razlog ?: null, $tko, date('Y-m-d H:i:s')]);
            obavijest_treneru_grupe($pdo, (int)$dij['grupa_id'], $imeC . ($odg === 'da' ? ' dolazi' : ' ne dolazi') . ' na utakmicu', $razlog);
            obavijest_obitelji($pdo, $cid, $tko, 'najava', $imeC . ($odg === 'da' ? ' dolazi' : ' ne dolazi') . ' na utakmicu', $razlog);
            flash_app('Odgovor je spremljen.');
            break;
        case 'dog_odg':
            $did = (int)($_POST['dogadjaj'] ?? 0);
            if (!$ok || ($odg === 'ne' && $razlog === '')) { flash_app('Za "ne dolazi" upiši razlog.', true); break; }
            $pdo->prepare("DELETE FROM dogadjaji_odgovori WHERE dogadjaj_id = ? AND tip_korisnika = 'clanica' AND korisnik_id = ?")->execute([$did, $cid]);
            $pdo->prepare("INSERT INTO dogadjaji_odgovori (dogadjaj_id, tip_korisnika, korisnik_id, odgovor, razlog) VALUES (?,'clanica',?,?,?)")->execute([$did, $cid, $odg, $razlog ?: null]);
            $st = $pdo->prepare('SELECT odgovorni_id, naslov FROM dogadjaji WHERE id = ?'); $st->execute([$did]); $dg = $st->fetch();
            if ($dg && $dg['odgovorni_id']) { obavijesti_dodaj($pdo, 'osoblje', (int)$dg['odgovorni_id'], 'najava', $imeC . ($odg === 'da' ? ' dolazi: ' : ' ne dolazi: ') . $dg['naslov'], $razlog); }
            flash_app('Odgovor je spremljen.');
            break;
        case 'glas':
            $nid = (int)($_POST['novost'] ?? 0);
            $st = $pdo->prepare('SELECT * FROM novosti WHERE id = ? AND skica = 0 AND anketa IS NOT NULL'); $st->execute([$nid]); $n = $st->fetch();
            if (!$n || !novost_vidljiva($pdo, $n, $k, $djeca)) { break; }
            $an = json_decode($n['anketa'], true);
            if (strtotime($n['kreirano']) + $an['dana'] * 86400 < time()) { flash_app('Anketa je zatvorena.', true); break; }
            $izbor = array_values(array_unique(array_map('intval', (array)($_POST['opcija'] ?? []))));
            $izbor = array_filter($izbor, fn($i) => isset($an['opcije'][$i]));
            if (!$izbor || (!$an['visestruko'] && count($izbor) > 1)) { flash_app('Odaberi odgovor.', true); break; }
            $g = implode(',', $izbor);
            $pdo->prepare('DELETE FROM novosti_status WHERE novost_id = ? AND tip_korisnika = ? AND korisnik_id = ?')->execute([$nid, $uloga, $k['id']]);
            $pdo->prepare('INSERT INTO novosti_status (novost_id, tip_korisnika, korisnik_id, procitano, glas) VALUES (?,?,?,?,?)')->execute([$nid, $uloga, $k['id'], date('Y-m-d H:i:s'), $g]);
            flash_app('Glas je spremljen.');
            preusmjeri('app.php?s=novosti&n=' . $nid);
        case 'uplata_jav':
            $st = $pdo->prepare('SELECT * FROM clanarine WHERE id = ?'); $st->execute([(int)($_POST['clanarina'] ?? 0)]); $cl = $st->fetch();
            if (!$rod || !$cl || !$moje((int)$cl['clanica_id']) || $cl['status'] !== 'poslana') { break; }
            $st = $pdo->prepare('SELECT COUNT(*) FROM uplate_javljene WHERE clanarina_id = ? AND istek >= ?'); $st->execute([$cl['id'], $danas]);
            if ($st->fetchColumn() > 0) { break; }
            $pdo->prepare('INSERT INTO uplate_javljene (clanarina_id, roditelj_id, javljeno, istek) VALUES (?,?,?,?)')->execute([$cl['id'], $k['id'], date('Y-m-d H:i:s'), date('Y-m-d', strtotime('+7 day'))]);
            obavijest_obitelji($pdo, (int)$cl['clanica_id'], 'x', 'clanarina', 'Uplata članarine je javljena', 'Čeka potvrdu banke (do 7 dana).');
            flash_app('Hvala! Uplata čeka potvrdu banke (do 7 dana).');
            break;
        case 'prikljuci':
            $iid = (int)($_POST['izazov'] ?? 0);
            if ($uloga !== 'igracica' || !$dij) { break; }
            $st = $pdo->prepare('SELECT COUNT(*) FROM izazovi_sudionice WHERE izazov_id = ? AND clanica_id = ?'); $st->execute([$iid, $dij['id']]);
            if (!$st->fetchColumn()) { $pdo->prepare('INSERT INTO izazovi_sudionice (izazov_id, clanica_id, prikljucena, status) VALUES (?,?,?,?)')->execute([$iid, $dij['id'], date('Y-m-d H:i:s'), 'u tijeku']); }
            flash_app('Priključena si izazovu!');
            break;
        case 'rad':
            $iid = (int)($_POST['izazov'] ?? 0); $opis = mb_substr(trim((string)($_POST['rad'] ?? '')), 0, 200);
            if ($uloga !== 'igracica' || !$dij || $opis === '') { flash_app('Upiši poveznicu ili opis rada.', true); break; }
            $pdo->prepare("UPDATE izazovi_sudionice SET rad = ?, status = 'ceka' WHERE izazov_id = ? AND clanica_id = ? AND status = 'u tijeku'")->execute([$opis, $iid, $dij['id']]);
            flash_app('Rad je poslan na odobrenje.');
            break;
        case 'obav_citaj':
            $pdo->prepare('UPDATE obavijesti SET procitano = 1 WHERE tip_korisnika = ? AND korisnik_id = ?')->execute([$uloga, $k['id']]);
            preusmjeri('app.php?s=obavijesti');
        case 'narudzba':
            $aid = (int)($_POST['artikl'] ?? 0); $vel = (string)($_POST['velicina'] ?? '');
            $st = $pdo->prepare('SELECT * FROM ormar_artikli WHERE id = ? AND aktivan = 1'); $st->execute([$aid]); $art = $st->fetch();
            if (!$art || ($uloga === 'fan' ? false : !$dij)) { break; }
            $zal = $pdo->prepare('SELECT kolicina FROM ormar_zalihe WHERE artikl_id = ? AND velicina = ?'); $zal->execute([$aid, $vel]); $kol = $zal->fetchColumn();
            $pre = $kol === false || (int)$kol <= 0;
            $cijena = (float)$art['cijena'];
            $flc = $uloga === 'igracica' ? min(round((float)str_replace(',', '.', (string)($_POST['falcoini'] ?? '0')), 2), $cijena, flc_stanje($pdo, (int)$dij['id'])) : 0.0;
            $flc = max(0.0, $flc);
            $status = $uloga === 'igracica' ? 'rodcek' : 'aktivna';
            $pdo->prepare('INSERT INTO ormar_narudzbe (tip_narucitelja, narucitelj_id, clanica_id, status, falcoini, doplata, placeno, iznenadjenje, kreirano) VALUES (?,?,?,?,?,?,0,?,?)')
                ->execute([$uloga, $k['id'], $dij['id'] ?? null, $status, $flc, round($cijena - $flc, 2), $rod ? 1 : 0, date('Y-m-d H:i:s')]);
            $nid = (int)$pdo->lastInsertId();
            $pdo->prepare('INSERT INTO ormar_stavke (narudzba_id, artikl_id, velicina, predbiljezba, cijena, naruceno, izdano) VALUES (?,?,?,?,?,0,0)')->execute([$nid, $aid, $vel ?: null, $pre ? 1 : 0, $cijena]);
            if (!$pre) { $pdo->prepare('UPDATE ormar_zalihe SET kolicina = kolicina - 1 WHERE artikl_id = ? AND velicina = ?')->execute([$aid, $vel]); }
            if ($flc > 0) { flc_dodaj($pdo, (int)$dij['id'], -$flc, 'Ormar: ' . $art['naziv'], 'ormar', (string)$nid); }
            if ($uloga === 'igracica') { obavijest_obitelji($pdo, (int)$dij['id'], 'igracica', 'ormar', $dij['ime'] . ' je izabrala: ' . $art['naziv'], 'Odobrite ili odbijte u Ormaru.'); flash_app('Narudžba čeka odobrenje roditelja.'); }
            else { flash_app('Narudžba je poslana klubu. Plaća se gotovinom pri preuzimanju.'); }
            preusmjeri('app.php?s=ormar');
        case 'ormar_odluka':
            $nid = (int)($_POST['narudzba'] ?? 0);
            $st = $pdo->prepare("SELECT * FROM ormar_narudzbe WHERE id = ? AND status = 'rodcek'"); $st->execute([$nid]); $n = $st->fetch();
            if (!$rod || !$n || !$moje((int)$n['clanica_id'])) { break; }
            if (($_POST['odluka'] ?? '') === 'da') { $pdo->prepare("UPDATE ormar_narudzbe SET status = 'aktivna' WHERE id = ?")->execute([$nid]); obavijesti_dodaj($pdo, 'igracica', (int)$n['clanica_id'], 'ormar', 'Roditelj je odobrio narudžbu'); flash_app('Narudžba je odobrena i poslana klubu.'); }
            else {
                $pdo->prepare("UPDATE ormar_narudzbe SET status = 'odbijena' WHERE id = ?")->execute([$nid]);
                if ((float)$n['falcoini'] > 0) { flc_dodaj($pdo, (int)$n['clanica_id'], (float)$n['falcoini'], 'Narudžba odbijena: povrat Falcoina', 'ormar_povrat', (string)$nid); }
                foreach ($pdo->query('SELECT * FROM ormar_stavke WHERE narudzba_id = ' . $nid)->fetchAll() as $sv) { if (!$sv['predbiljezba']) { $pdo->prepare('UPDATE ormar_zalihe SET kolicina = kolicina + 1 WHERE artikl_id = ? AND velicina = ?')->execute([$sv['artikl_id'], $sv['velicina']]); } }
                obavijesti_dodaj($pdo, 'igracica', (int)$n['clanica_id'], 'ormar', 'Roditelj je odbio narudžbu', 'Falcoini su vraćeni.');
                flash_app('Narudžba je odbijena, Falcoini su vraćeni.');
            }
            break;
    }
    preusmjeri($povrat($_POST['natrag'] ?? $s));
}

// ---------------- prikaz ----------------
$flash = $_SESSION['flash'] ?? null; unset($_SESSION['flash']);
$nepro = nepro_obavijesti($pdo, $k);
$MJ = [1 => 'siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'];
$MJN = [1 => 'Siječanj', 'Veljača', 'Ožujak', 'Travanj', 'Svibanj', 'Lipanj', 'Srpanj', 'Kolovoz', 'Rujan', 'Listopad', 'Studeni', 'Prosinac'];
$h = fn($x) => e($x);
$forma = function (string $akcija, array $skriveno, string $gumb, string $klasa = 'btn sm', bool $razlog = false) use ($s) {
    $o = '<form method="post" class="inl">' . csrf_polje() . '<input type="hidden" name="akcija" value="' . e($akcija) . '"><input type="hidden" name="natrag" value="' . e($s) . '">';
    foreach ($skriveno as $n => $v) { $o .= '<input type="hidden" name="' . e($n) . '" value="' . e((string)$v) . '">'; }
    if ($razlog) { $o .= '<input type="text" name="razlog" placeholder="razlog (obavezno)" size="16" required>'; }
    return $o . '<button class="' . $klasa . '" type="submit">' . e($gumb) . '</button></form>';
};
$da_ne = function (string $akcija, array $skriveno, ?string $trenutno, bool $razlogObavezan, bool $otvoreno = true) use ($forma): string {
    if (!$otvoreno) { return '<div class="muted">Javljanje je zatvoreno.</div>'; }
    $o = '<div class="dane">' . $forma($akcija, $skriveno + ['odgovor' => 'da'], 'Dolazim' , 'btn sm' . ($trenutno === 'da' ? ' on' : ''));
    $o .= $forma($akcija, $skriveno + ['odgovor' => 'ne'], 'Ne dolazim', 'btn sm crv' . ($trenutno === 'ne' ? ' on' : ''), $razlogObavezan);
    return $o . '</div>';
};

$GLOBALS['SHELL'] = 'usr';
$NASLOVI = ['pocetna' => 'Početna', 'raspored' => 'Raspored', 'novosti' => 'Novosti', 'clanarina' => 'Članarina', 'myfalko' => 'MyFalko', 'vise' => 'Profil', 'obavijesti' => 'Obavijesti', 'ormar' => 'Ormar', 'dokumenti' => 'Dokumenti'];
$IKONE = ['pocetna' => 'home', 'raspored' => 'cal', 'novosti' => 'news', 'clanarina' => 'wallet', 'myfalko' => 'coin', 'vise' => 'user'];
$sub = $uloga === 'fan' ? 'Prijatelj kluba' : ($dij ? $dij['ime'] . ' ' . $dij['prezime'] . ($dij['grupa'] ? ' · ' . $dij['grupa'] : '') : $k['ime']);
$GLOBALS['APPHDR'] = [$s === 'pocetna' ? 'Bok, ' . ($rod || $uloga === 'fan' ? $k['ime'] : ($dij['ime'] ?? $k['ime'])) . '!' : ($NASLOVI[$s] ?? 'SOKO'), $sub,
    '<a class="cog bell" href="app.php?s=obavijesti" aria-label="Obavijesti">' . ikona('bell', 22) . ($nepro ? '<span class="nb">' . $nepro . '</span>' : '') . '</a><a class="cog" href="app.php?s=vise" aria-label="Profil">' . ikona('cog', 22) . '</a>'];
$tb = '<nav class="tabbar">';
foreach ($TABOVI as $id => $naz) { $tb .= '<a href="app.php?s=' . e($id) . ($dij ? '&amp;d=' . (int)$dij['id'] : '') . '"' . ($s === $id ? ' class="on"' : '') . '><span class="ico">' . ikona($IKONE[$id] ?? 'home', 22) . '</span>' . e($naz) . '</a>'; }
$GLOBALS['TABBAR'] = $tb . '</nav>';
zaglavlje('SOKO', ['ime' => $k['ime']]);
if ($flash): ?><p class="poruka<?= $flash['g'] ? ' err' : '' ?>"><?= e($flash['t']) ?></p><?php endif;
if (count($djeca) > 1 && !in_array($s, ['novosti', 'obavijesti'], true)) {
    echo '<div class="djeca">';
    foreach ($djeca as $d) { echo '<a class="chip' . ($dij && $d['id'] == $dij['id'] ? ' on' : '') . '" href="app.php?s=' . e($s) . '&amp;d=' . (int)$d['id'] . '">' . e($d['ime']) . '</a>'; }
    echo '</div>';
}

// ===== POČETNA =====
if ($s === 'pocetna'):
    if ($uloga === 'fan'): ?>
<p class="muted">Hvala ti što nas pratiš.</p>
<?php foreach (array_slice(novosti_za($pdo, $k, []), 0, 3) as $n): ?><a class="card" href="app.php?s=novosti&amp;n=<?= (int)$n['id'] ?>"><span class="tag"><?= e($n['oznaka']) ?></span> <strong><?= e($n['naslov']) ?></strong><div class="muted"><?= e(datum_u_hr(substr($n['kreirano'], 0, 10))) ?></div></a><?php endforeach;
    elseif (!$dij): ?><div class="card"><p>Nema članice na računu.</p></div>
<?php else: $dol = dolaznost($pdo, (int)$dij['id']); ?>
<div class="card"><strong><?= e($dij['ime'] . ' ' . $dij['prezime']) ?></strong> <span class="tag"><?= e($dij['grupa'] ?: 'bez grupe') ?></span>
<div class="muted">Dolaznost: <?= $dol === null ? '—' : $dol . '%' ?></div><?php if ($dol !== null): ?><div class="traka"><i style="width:<?= $dol ?>%"></i></div><?php endif; ?>
<?php if ($uloga === 'igracica'): ?><div class="muted">Falcoini: <strong><?= e(flc(flc_stanje($pdo, (int)$dij['id']))) ?></strong></div><?php endif; ?></div>
<?php
    $tr = treninzi_razdoblje($pdo, $dij, $danas, 2);
    foreach ($tr as $d => $lista): foreach ($lista as $t): $otv = najava_otvorena($d, $t['vrijeme_od']); $nj = $t['najava']['odgovor'] ?? null; ?>
<div class="card"><strong><?= $d === $danas ? 'Današnji trening' : 'Sutra' ?></strong>
<div><?= e($t['vrijeme_od'] . '–' . $t['vrijeme_do']) ?> · <?= e($dij['grupa']) ?><?= $t['dvorana'] !== '' ? ' · ' . e($t['dvorana']) : '' ?></div>
<?php if ($nj): ?><div class="<?= $nj === 'da' ? 'ok' : 'greska' ?>"><?= $nj === 'da' ? 'Dolazi' : 'Ne dolazi' ?><?= $t['najava']['razlog'] ? ': ' . e($t['najava']['razlog']) : '' ?> <span class="muted">(javio/la: <?= $t['najava']['tko'] === 'roditelj' ? 'roditelj' : 'igračica' ?>)</span></div><?php elseif ($otv): ?><div class="muted">Javi do 3 sata prije treninga.</div><?php endif; ?>
<?php [$cl, $tx] = ishod_txt($t['ishod'], $rod, $dij['ime']); if ($tx): ?><div class="ishod <?= $cl ?>"><?= e($tx) ?></div><?php endif; ?>
<?= $da_ne('najava', ['clanica' => $dij['id'], 'grupa' => $t['grupa_id'], 'datum' => $d, 'od' => $t['vrijeme_od']], $nj, false, $otv && !$t['ishod']) ?></div>
<?php endforeach; endforeach; if (!$tr): ?><div class="card muted">U idućih 2 dana nema treninga.</div><?php endif; ?>
<?php if (!$dij['skola']):
    $ut = $pdo->prepare('SELECT u.*, l.naziv AS liga, p.naziv AS protivnik, d.naziv AS dvorana FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id LEFT JOIN dvorane d ON d.id = u.dvorana_id JOIN clanice_momcadi cm ON cm.momcad_id = l.momcad_id AND cm.clanica_id = ? WHERE u.nasi IS NULL AND (u.datum IS NULL OR u.datum >= ?) ORDER BY u.datum IS NULL, u.datum, u.kolo LIMIT 3');
    $ut->execute([$dij['id'], $danas]);
    foreach ($ut->fetchAll() as $u): $nu = $pdo->prepare('SELECT * FROM najave_utakmica WHERE utakmica_id = ? AND clanica_id = ?'); $nu->execute([$u['id'], $dij['id']]); $nu = $nu->fetch(); ?>
<div class="card"><strong><?= e($u['liga']) ?> · <?= (int)$u['kolo'] ?>. kolo</strong>
<div><?= $u['doma'] ? 'Falcons – ' . e($u['protivnik']) : e($u['protivnik']) . ' – Falcons' ?></div>
<div class="muted"><?= $u['potvrdjeno'] && $u['datum'] ? e(datum_hr($u['datum'])) . ' ' . e(datum_u_hr($u['datum'])) . ($u['vrijeme'] ? ' u ' . e($u['vrijeme']) : '') . ($u['dvorana'] ? ' · ' . e($u['dvorana']) : '') . ($u['dolazak'] ? ' · dolazak u ' . e($u['dolazak']) : '') : 'Utakmica još nije potvrđena' ?></div>
<?php if ($u['potvrdjeno']): if ($nu): ?><div class="<?= $nu['odgovor'] === 'da' ? 'ok' : 'greska' ?>"><?= $nu['odgovor'] === 'da' ? 'Dolazi' : 'Ne dolazi: ' . e($nu['razlog']) ?></div><?php endif; ?>
<?= $da_ne('utk_odg', ['clanica' => $dij['id'], 'utakmica' => $u['id']], $nu['odgovor'] ?? null, true) ?>
<?php endif; ?></div>
<?php endforeach; endif;
    $ev = $pdo->prepare('SELECT * FROM dogadjaji WHERE datum_od <= ? AND COALESCE(datum_do, datum_od) >= ? ORDER BY datum_od'); $ev->execute([date('Y-m-d', strtotime('+14 day')), $danas]);
    foreach ($ev->fetchAll() as $dg):
        $pub = array_filter(explode(',', (string)$dg['publika'])); $uk = $uloga === 'igracica' ? 'igracice' : 'roditelji';
        if ($dij['skola'] ? !in_array('skola', $pub, true) : !in_array($uk, $pub, true)) { continue; }
        $o = $pdo->prepare("SELECT * FROM dogadjaji_odgovori WHERE dogadjaj_id = ? AND tip_korisnika = 'clanica' AND korisnik_id = ?"); $o->execute([$dg['id'], $dij['id']]); $o = $o->fetch(); ?>
<div class="card"><span class="tag"><?= e($dg['vrsta']) ?></span> <strong><?= e($dg['naslov']) ?></strong>
<div class="muted"><?= e(datum_u_hr($dg['datum_od'])) ?><?= $dg['datum_do'] ? '–' . e(datum_u_hr($dg['datum_do'])) : '' ?><?= $dg['vrijeme_od'] ? ' · ' . e($dg['vrijeme_od']) : '' ?><?= $dg['mjesto'] ? ' · ' . e($dg['mjesto']) : '' ?></div>
<?php foreach (['polazak' => 'Polazak', 'povratak' => 'Povratak', 'smjestaj' => 'Smještaj'] as $f => $t): if ($dg[$f]): ?><div class="muted"><?= $t ?>: <?= e($dg[$f]) ?></div><?php endif; endforeach; ?>
<?= $dg['opis'] ? '<p>' . nl2br(e($dg['opis'])) . '</p>' : '' ?>
<?php if ($o): ?><div class="<?= $o['odgovor'] === 'da' ? 'ok' : 'greska' ?>"><?= $o['odgovor'] === 'da' ? 'Dolazi' : 'Ne dolazi: ' . e($o['razlog']) ?></div><?php endif; ?>
<?= $da_ne('dog_odg', ['clanica' => $dij['id'], 'dogadjaj' => $dg['id']], $o['odgovor'] ?? null, true) ?></div>
<?php endforeach; endif; endif;

// ===== RASPORED =====
if ($s === 'raspored' && $dij):
    $pon = date('Y-m-d', strtotime('monday this week')); $tr = treninzi_razdoblje($pdo, $dij, $pon, 7); ?>
<h1>Treninzi ovaj tjedan</h1>
<?php for ($i = 0; $i < 7; $i++): $d = date('Y-m-d', strtotime("$pon +$i day")); ?>
<h2 class="dan<?= $d === $danas ? ' danas' : '' ?>"><?= e(DANI[$i + 1]) ?> <small><?= e(date('j.n.', strtotime($d))) ?></small></h2>
<?php foreach ($tr[$d] ?? [] as $t): [$cl, $tx] = ishod_txt($t['ishod'], $rod, $dij['ime']); ?>
<div class="red ishod-<?= $cl ?>"><div><strong><?= e($t['vrijeme_od'] . '–' . $t['vrijeme_do']) ?></strong> · <?= e($dij['grupa']) ?><?= $t['dvorana'] !== '' ? ' · ' . e($t['dvorana']) : '' ?><div class="muted"><?= e($tx ?: ($t['najava'] ? ($t['najava']['odgovor'] === 'da' ? 'Najavljen dolazak' : 'Najavljen nedolazak') : '')) ?></div></div></div>
<?php endforeach; if (empty($tr[$d])): ?><div class="muted" style="padding:0 4px 6px">—</div><?php endif; endfor; ?>
<p class="muted">Raspored za idući tjedan ažurira se subotom.</p>
<?php
    if (!$dij['skola']):
        $ut = $pdo->prepare('SELECT u.*, l.naziv AS liga, p.naziv AS protivnik FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id JOIN clanice_momcadi cm ON cm.momcad_id = l.momcad_id AND cm.clanica_id = ? WHERE u.nasi IS NOT NULL ORDER BY u.datum DESC, u.id DESC LIMIT 10');
        $ut->execute([$dij['id']]); $odigrane = $ut->fetchAll();
        if ($odigrane): ?><h1>Odigrane utakmice</h1><?php foreach ($odigrane as $u):
            $kos = json_decode((string)($pdo->query('SELECT kosevi FROM utakmice_igracice WHERE utakmica_id = ' . (int)$u['id'] . ' AND clanica_id = ' . (int)$dij['id'])->fetchColumn() ?: '0'), true);
            $pob = (int)$u['nasi'] > (int)$u['njihovi']; ?>
<div class="red <?= $pob ? 'ishod-dosla' : 'ishod-nije' ?>"><div><strong><?= $u['doma'] ? 'Falcons ' . (int)$u['nasi'] . ' : ' . (int)$u['njihovi'] . ' ' . e($u['protivnik']) : e($u['protivnik']) . ' ' . (int)$u['njihovi'] . ' : ' . (int)$u['nasi'] . ' Falcons' ?></strong> <span class="muted"><?= $pob ? 'pobjeda' : 'poraz' ?></span>
<div class="muted"><?= e($u['liga']) ?> · <?= (int)$u['kolo'] ?>. kolo · <?= e(datum_u_hr($u['datum'])) ?></div><div class="muted"><?= $kos ? ($rod ? e($dij['ime']) . ' je zabila ' : 'Zabila si ') . (int)$kos . ' ' . brg((int)$kos, 'koš', 'koša', 'koševa') : 'Bez koševa' ?></div></div></div>
<?php endforeach; endif; endif;
endif;

// ===== NOVOSTI =====
if ($s === 'novosti'):
    $sve = novosti_za($pdo, $k, $djeca);
    $nid = (int)($_GET['n'] ?? 0);
    if ($nid): foreach ($sve as $n) { if ((int)$n['id'] !== $nid) { continue; }
        $st = $pdo->prepare('SELECT COUNT(*) FROM novosti_status WHERE novost_id = ? AND tip_korisnika = ? AND korisnik_id = ?'); $st->execute([$nid, $uloga, $k['id']]);
        if (!$st->fetchColumn()) { $pdo->prepare('INSERT INTO novosti_status (novost_id, tip_korisnika, korisnik_id, procitano) VALUES (?,?,?,?)')->execute([$nid, $uloga, $k['id'], date('Y-m-d H:i:s')]); }
        $st = $pdo->prepare('SELECT glas FROM novosti_status WHERE novost_id = ? AND tip_korisnika = ? AND korisnik_id = ?'); $st->execute([$nid, $uloga, $k['id']]); $moj = $st->fetchColumn(); ?>
<p><a href="app.php?s=novosti">‹ Novosti</a></p><div class="card"><span class="tag"><?= e($n['oznaka']) ?></span><h1><?= e($n['naslov']) ?></h1><div class="muted"><?= e(datum_u_hr(substr($n['kreirano'], 0, 10))) ?></div><p><?= nl2br(e((string)$n['tekst'])) ?></p>
<?php if ($n['anketa']): $an = json_decode($n['anketa'], true); $zatv = strtotime($n['kreirano']) + $an['dana'] * 86400 < time();
    $br = array_fill(0, count($an['opcije']), 0); $uk = 0;
    foreach ($pdo->query('SELECT glas FROM novosti_status WHERE glas IS NOT NULL AND novost_id = ' . $nid)->fetchAll(PDO::FETCH_COLUMN) as $gl) { $uk++; foreach (explode(',', $gl) as $i) { if (isset($br[(int)$i])) { $br[(int)$i]++; } } }
    $vidi = $moj !== false && $moj !== null || $zatv;
    if (!$vidi || !$zatv): ?><form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="glas"><input type="hidden" name="novost" value="<?= $nid ?>"><?php endif;
    foreach ($an['opcije'] as $i => $op): $sel = $moj !== false && $moj !== null && in_array((string)$i, explode(',', (string)$moj), true); ?>
<div class="opcija<?= $sel ? ' sel' : '' ?>"><?php if (!$zatv): ?><label><input type="<?= $an['visestruko'] ? 'checkbox' : 'radio' ?>" name="opcija[]" value="<?= $i ?>"<?= $sel ? ' checked' : '' ?>> <?= e($op) ?></label><?php else: ?><?= e($op) ?><?php endif; ?>
<?php if ($vidi): $p = $uk ? (int)round(100 * $br[$i] / $uk) : 0; ?><div class="traka"><i style="width:<?= $p ?>%"></i></div><span class="muted"><?= $p ?>% (<?= $br[$i] ?>)</span><?php endif; ?></div>
<?php endforeach; if (!$zatv): ?><button class="btn sm" type="submit"><?= $moj ? 'Promijeni glas' : 'Glasaj' ?></button></form><?php endif; ?>
<p class="muted"><?= $zatv ? 'Anketa je zatvorena.' : 'Glas možeš promijeniti do isteka ankete.' ?> Odgovorilo: <?= $uk ?></p>
<?php endif; ?></div>
<?php break; } else: ?>
<h1>Novosti</h1><?php if (!$sve): ?><div class="card muted">Još nema novosti.</div><?php endif;
    foreach ($sve as $n): $pr = $pdo->prepare('SELECT COUNT(*) FROM novosti_status WHERE novost_id = ? AND tip_korisnika = ? AND korisnik_id = ?'); $pr->execute([$n['id'], $uloga, $k['id']]); ?>
<a class="card" href="app.php?s=novosti&amp;n=<?= (int)$n['id'] ?>"><?= !$pr->fetchColumn() ? '<span class="znacka">novo</span> ' : '' ?><span class="tag"><?= e($n['oznaka']) ?></span><?= $n['prikvaceno'] ? ' 📌' : '' ?><div><strong><?= e($n['naslov']) ?></strong></div><div class="muted"><?= e(datum_u_hr(substr($n['kreirano'], 0, 10))) ?></div></a>
<?php endforeach; endif; endif;

// ===== OBAVIJESTI =====
if ($s === 'obavijesti'):
    $st = $pdo->prepare('SELECT * FROM obavijesti WHERE tip_korisnika = ? AND korisnik_id = ? ORDER BY id DESC LIMIT 40'); $st->execute([$uloga, $k['id']]); $ob = $st->fetchAll(); ?>
<h1>Obavijesti</h1><?php if ($nepro): ?><?= $forma('obav_citaj', [], 'Označi sve pročitanima') ?><?php endif;
    if (!$ob): ?><div class="card muted">Nema obavijesti.</div><?php endif; foreach ($ob as $o): ?><div class="card<?= $o['procitano'] ? '' : ' nova' ?>"><strong><?= e($o['naslov']) ?></strong><?= $o['tekst'] ? '<div>' . e($o['tekst']) . '</div>' : '' ?><div class="muted"><?= e(date('d.m.Y. H:i', strtotime($o['kreirano']))) ?></div></div><?php endforeach;
endif;

// ===== ČLANARINA (roditelj) =====
if ($s === 'clanarina' && $rod && $dij):
    $st = $pdo->prepare("SELECT * FROM clanarine WHERE clanica_id = ? AND status <> 'izradena' ORDER BY godina DESC, mjesec DESC"); $st->execute([$dij['id']]); $cl = $st->fetchAll();
    $cp = $pdo->prepare('SELECT * FROM clanice_podaci WHERE clanica_id = ?'); $cp->execute([$dij['id']]); $cp = $cp->fetch();
    if (!empty($cp['izuzece_razlog']) && (!$cp['izuzece_do'] || $cp['izuzece_do'] >= $danas)): ?><h1>Članarina</h1><div class="card"><?= e($dij['ime']) ?> je izuzeta od članarine (<?= e($cp['izuzece_razlog']) ?>).</div>
<?php else: ?><h1>Članarina</h1><?php if (!$cl): ?><div class="card muted">Još nema poslanih uplatnica.</div><?php endif;
    foreach ($cl as $c): $stt = clanarina_status($c, $danas);
        $jv = $pdo->prepare('SELECT * FROM uplate_javljene WHERE clanarina_id = ? AND istek >= ? ORDER BY id DESC LIMIT 1'); $jv->execute([$c['id'], $danas]); $jv = $jv->fetch(); ?>
<div class="card"><strong><?= e($MJN[(int)$c['mjesec']] . ' ' . $c['godina']) ?></strong> <span class="tag<?= $stt === 'kasni' ? ' nije' : '' ?>"><?= $jv && $stt !== 'placena' ? 'Čeka potvrdu banke' : e(STATUS_HR[$stt] ?? $stt) ?></span>
<div><?= e(novac((float)$c['iznos'])) ?> · rok <?= e(datum_u_hr($c['dospijece'])) ?></div>
<?php if ($stt !== 'placena' && $jv): ?><div class="muted">Uplata je javljena <?= e(date('d.m.', strtotime($jv['javljeno']))) ?>. Ne uplaćuj ponovno.</div>
<?php elseif ($stt !== 'placena'): ?><div class="muted">Poziv na broj: <?= e($c['poziv_na_broj']) ?></div><a class="btn sm" href="uplatnica.php?id=<?= (int)$c['id'] ?>">Uplatnica (PDF)</a> <?= $forma('uplata_jav', ['clanarina' => $c['id'], 'clanica' => $dij['id']], 'Uplatio/la sam', 'btn sm sv') ?><?php endif; ?></div>
<?php endforeach; endif; endif;

// ===== MYFALKO (igračica) =====
if ($s === 'myfalko' && $uloga === 'igracica' && $dij):
    $stanje = flc_stanje($pdo, (int)$dij['id']);
    $pon = date('Y-m-d', strtotime('monday this week')); $pub = $dij['skola'] ? 'skola' : 'selekcija';
    $iz = $pdo->prepare('SELECT * FROM izazovi WHERE tjedan_od = ? AND publika = ?'); $iz->execute([$pon, $pub]); $iz = $iz->fetch();
    $povij = $pdo->prepare('SELECT * FROM falcoini WHERE clanica_id = ? ORDER BY id DESC LIMIT 12'); $povij->execute([$dij['id']]); ?>
<h1>MyFalko</h1>
<div class="card"><div class="veliko"><?= e(flc($stanje)) ?></div><div class="muted">= <?= e(novac($stanje)) ?> u Ormaru</div><a class="btn sm" href="app.php?s=ormar">Ormar</a></div>
<h2>Tjedni izazov</h2>
<?php if (!$iz): ?><div class="card muted">Ovaj tjedan još nema izazova.</div><?php else:
    $sd = $pdo->prepare('SELECT * FROM izazovi_sudionice WHERE izazov_id = ? AND clanica_id = ?'); $sd->execute([$iz['id'], $dij['id']]); $sd = $sd->fetch(); $nedjelja = date('d.m.', strtotime("$pon +6 day")); ?>
<div class="card izazov"><strong>Tjedni izazov</strong> <span class="muted"><?= e(date('d.m.', strtotime($pon))) ?> – <?= e($nedjelja) ?> · nagrada <?= e($sd ? flc((float)$iz['nagrada']) : '???') ?></span>
<?php if (!$sd): ?><p>Izazov je tajna dok se ne priključiš.</p><?= $forma('prikljuci', ['izazov' => $iz['id']], 'Priključi se i otkrij izazov') ?>
<?php else: ?><h3><?= e($iz['naslov']) ?></h3><p><?= e((string)$iz['opis']) ?></p>
<?php if ($iz['vrsta'] === 'dolasci'): $od = $pdo->prepare("SELECT COUNT(*) FROM dolasci WHERE clanica_id = ? AND datum >= ? AND status IN ('dosla','kasni','rano')"); $od->execute([$dij['id'], $pon]); $br = (int)$od->fetchColumn(); ?><div class="muted"><?= $br ?> od <?= (int)$iz['treninga'] ?> <?= brg((int)$iz['treninga'], 'treninga', 'treninga', 'treninga') ?></div>
<?php elseif ($sd['status'] === 'u tijeku'): ?><form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="rad"><input type="hidden" name="izazov" value="<?= (int)$iz['id'] ?>"><label>Poveznica ili opis rada<input type="text" name="rad" required></label><button class="btn sm" type="submit">Pošalji na odobrenje</button></form>
<?php else: ?><div class="muted">Status: <?= e(['ceka' => 'Čeka odobrenje trenera', 'odobreno' => 'Ispunjeno', 'odbijeno' => 'Odbijeno (zaključano)'][$sd['status']] ?? $sd['status']) ?></div><?php endif; endif; ?></div><?php endif; ?>
<h2>Povijest zarađenih FLC-a</h2><?php foreach ($povij->fetchAll() as $f): ?><div class="red"><div><?= e($f['razlog']) ?><div class="muted"><?= e(date('d.m.Y.', strtotime($f['kreirano']))) ?></div></div><strong class="<?= $f['iznos'] < 0 ? 'greska' : 'ok' ?>"><?= $f['iznos'] > 0 ? '+' : '' ?><?= e(flc((float)$f['iznos'])) ?></strong></div><?php endforeach;
endif;

// ===== ORMAR =====
if ($s === 'ormar'):
    $art = $pdo->query('SELECT * FROM ormar_artikli WHERE aktivan = 1 ORDER BY kategorija, naziv')->fetchAll();
    $stanje = $uloga === 'igracica' ? flc_stanje($pdo, (int)$dij['id']) : 0.0; ?>
<p><a href="app.php?s=<?= $uloga === 'igracica' ? 'myfalko' : 'vise' ?>">‹ Natrag</a></p><h1>Ormar</h1>
<?php if ($uloga === 'roditelj'):
    $cek = $pdo->prepare("SELECT n.*, c.ime FROM ormar_narudzbe n JOIN clanice c ON c.id = n.clanica_id JOIN clanice_roditelji cr ON cr.clanica_id = n.clanica_id AND cr.roditelj_id = ? WHERE n.status = 'rodcek'"); $cek->execute([$k['id']]);
    foreach ($cek->fetchAll() as $n): $sv = $pdo->query('SELECT a.naziv, s.velicina FROM ormar_stavke s JOIN ormar_artikli a ON a.id = s.artikl_id WHERE s.narudzba_id = ' . (int)$n['id'])->fetch(); ?>
<div class="card nova"><strong><?= e($n['ime']) ?> je izabrala: <?= e($sv['naziv'] . ($sv['velicina'] ? ' (' . $sv['velicina'] . ')' : '')) ?></strong><div><?= e(flc((float)$n['falcoini'])) ?> + doplata <?= e(novac((float)$n['doplata'])) ?> gotovinom</div>
<div class="dane"><?= $forma('ormar_odluka', ['narudzba' => $n['id'], 'odluka' => 'da', 'clanica' => $n['clanica_id']], 'Odobri') ?><?= $forma('ormar_odluka', ['narudzba' => $n['id'], 'odluka' => 'ne', 'clanica' => $n['clanica_id']], 'Odbij', 'btn sm crv') ?></div></div>
<?php endforeach; endif; ?>
<?php if ($uloga === 'igracica'): ?><div class="card">Stanje: <strong><?= e(flc($stanje)) ?></strong></div><?php endif; ?>
<?php foreach ($art as $r): $zal = $pdo->prepare('SELECT velicina, kolicina FROM ormar_zalihe WHERE artikl_id = ? ORDER BY velicina'); $zal->execute([$r['id']]); $zal = $zal->fetchAll(); ?>
<form method="post" class="card"><?= csrf_polje() ?><input type="hidden" name="akcija" value="narudzba"><input type="hidden" name="artikl" value="<?= (int)$r['id'] ?>"><?php if ($dij): ?><input type="hidden" name="clanica" value="<?= (int)$dij['id'] ?>"><?php endif; ?>
<strong><?= e($r['naziv']) ?></strong> <?= $r['oznaka'] ? '<span class="tag">' . e($r['oznaka']) . '</span>' : '' ?><div><?= e(novac((float)$r['cijena'])) ?></div>
<?= $zal ? '<label>Veličina<select name="velicina">' . implode('', array_map(fn($z) => '<option value="' . e($z['velicina']) . '">' . e($z['velicina']) . ($z['kolicina'] > 0 ? ' (na stanju ' . (int)$z['kolicina'] . ')' : ' (predbilježba)') . '</option>', $zal)) . '</select></label>' : '<input type="hidden" name="velicina" value="">' ?>
<?php if ($uloga === 'igracica'): ?><label>Falcoini za ovaj artikl<input type="text" name="falcoini" inputmode="decimal" value="<?= e(number_format(min($stanje, (float)$r['cijena']), 2, ',', '')) ?>"></label><div class="muted">Ostatak doplaćuješ gotovinom pri preuzimanju. Narudžbu odobrava roditelj.</div>
<?php else: ?><div class="muted">Plaća se gotovinom pri preuzimanju.</div><?php endif; ?>
<button class="btn sm" type="submit"><?= $uloga === 'igracica' ? 'Izaberi' : 'Naruči' ?></button></form>
<?php endforeach; endif;

// ===== VIŠE =====
if ($s === 'vise'): ?>
<h1><?= e($k['ime']) ?></h1><div class="card"><div class="muted"><?= e($k['email']) ?></div>
<?php if ($uloga === 'roditelj'): foreach ($djeca as $d): ?><div><?= e($d['ime'] . ' ' . $d['prezime']) ?> · <?= e($d['grupa']) ?></div><?php endforeach; endif; ?></div>
<?php if ($uloga !== 'igracica' || true): ?><a class="card" href="app.php?s=ormar"><strong>Ormar</strong><div class="muted">Klupski webshop</div></a><?php endif; ?>
<?php if ($rod && $dij): $lp = $pdo->prepare("SELECT d.*, c.ime FROM dokumenti d JOIN clanice c ON c.id = d.clanica_id JOIN clanice_roditelji cr ON cr.clanica_id = d.clanica_id AND cr.roditelj_id = ? WHERE d.vrsta IN ('lijecnicki','ispricnica') ORDER BY d.id DESC LIMIT 10"); $lp->execute([$k['id']]);
    $cpd = $pdo->prepare('SELECT lijecnicki_do FROM clanice_podaci WHERE clanica_id = ?'); $cpd->execute([$dij['id']]); $ld = $cpd->fetchColumn(); ?>
<div class="card"><strong>Dokumenti</strong><div class="muted">Liječnički pregled <?= e($dij['ime']) ?>: <?= $ld ? ($ld < $danas ? 'istekao ' : 'vrijedi do ') . e(datum_u_hr($ld)) : 'nema potvrđenog pregleda' ?></div>
<?php foreach ($lp->fetchAll() as $d): if ($d['vrsta'] === 'ispricnica' && $d['istice'] < $danas) { continue; } ?><div class="red"><div><?= $d['vrsta'] === 'ispricnica' ? 'Ispričnica ' . e($d['ime']) . ' ' . e(datum_u_hr($d['datum'])) : 'Liječnički ' . e(datum_u_hr($d['datum'])) ?></div><?= $d['vrsta'] === 'lijecnicki' ? '<span class="tag">' . e(['ceka' => 'Čeka potvrdu', 'potvrdeno' => 'Potvrđen', 'odbijeno' => 'Odbijen'][$d['status']] ?? '') . '</span>' : '<a class="btn sm" href="ispricnica.php?id=' . (int)$d['id'] . '">Otvori</a>' ?></div><?php endforeach; ?></div><?php endif; ?>
<form method="post" action="logout.php"><?= csrf_polje() ?><button class="btn sv" type="submit">Odjava</button></form>
<?php endif;

podnozje();
