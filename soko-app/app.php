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
$TABOVI = ['roditelj' => ['pocetna' => 'Početna', 'raspored' => 'Raspored', 'novosti' => 'Novosti', 'clanarina' => 'Članarina', 'dokumenti' => 'Dokumenti'],
    'igracica' => ['pocetna' => 'Početna', 'raspored' => 'Raspored', 'novosti' => 'Novosti', 'myfalko' => 'MyFalko'],
    'fan' => ['pocetna' => 'Početna', 'kalendar' => 'Kalendar', 'podrska' => 'Podrži', 'ormar' => 'Ormar']][$uloga];
if ($uloga === 'igracica' && !empty($dij['sen'])) { unset($TABOVI['myfalko']); }  // Seniorke: bez MyFalka, Ormara i izazova
$s = array_key_exists($_GET['s'] ?? '', $TABOVI + ['obavijesti' => 1, 'novosti' => 1, 'ormar' => 1, 'dokumenti' => 1, 'vise' => 1, 'skeniraj' => 1]) ? $_GET['s'] : 'pocetna';
if ($uloga === 'igracica' && !empty($dij['sen']) && in_array($_GET['s'] ?? '', ['myfalko', 'ormar', 'skeniraj'], true)) { $s = 'pocetna'; }
if ($s === 'skeniraj' && $uloga !== 'igracica') { $s = 'pocetna'; }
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
        case 'vozim':
            $uid = (int)($_POST['utakmica'] ?? 0);
            if (!$rod || !$ok) { break; }
            $st = $pdo->prepare('SELECT u.*, l.momcad_id FROM utakmice u JOIN lige l ON l.id = u.liga_id WHERE u.id = ? AND u.prijevoz = 1'); $st->execute([$uid]); $u = $st->fetch();
            if (!$u) { break; }
            if (($_POST['odgovor'] ?? '') === 'ne') {
                $pdo->prepare('DELETE FROM utakmice_vozaci WHERE utakmica_id = ? AND roditelj_id = ?')->execute([$uid, $k['id']]);
                flash_app('Vožnja je otkazana.'); break;
            }
            $mj = max(0, min(6, (int)($_POST['mjesta'] ?? 0))); $dg = max(0, min($mj, (int)($_POST['dogovoreno'] ?? 0)));
            $pdo->prepare('DELETE FROM utakmice_vozaci WHERE utakmica_id = ? AND roditelj_id = ?')->execute([$uid, $k['id']]);
            $pdo->prepare('INSERT INTO utakmice_vozaci (utakmica_id, roditelj_id, clanica_id, mjesta, dogovoreno) VALUES (?,?,?,?,?)')->execute([$uid, $k['id'], $cid, $mj, $dg]);
            foreach ($pdo->query('SELECT osoblje_id FROM osoblje_momcadi WHERE momcad_id = ' . (int)$u['momcad_id'])->fetchAll(PDO::FETCH_COLUMN) as $oid) {
                obavijesti_dodaj($pdo, 'osoblje', (int)$oid, 'najava', 'Prijevoz: ' . $imeC . ' ' . $k['prezime'] . ' može voziti', $imeC . ' + ' . $mj . ' ' . brg($mj, 'mjesto', 'mjesta', 'mjesta') . ' · ' . ($u['doma'] ? 'Falcons' : 'gostovanje') , 'trener.php?s=utakmice');
            }
            flash_app('Hvala! Vožnja je prijavljena.');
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
        case 'lij_ucitaj':
            if (!$rod) { break; }
            $cid = (int)($_POST['clanica'] ?? 0); $dat = (string)($_POST['datum'] ?? ''); $f = $_FILES['foto'] ?? null;
            if (!$moje($cid) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dat) || $dat > $danas) { flash_app('Upiši datum pregleda (ne u budućnosti).', true); break; }
            if (!$f || $f['error'] !== UPLOAD_ERR_OK || $f['size'] > 8 * 1024 * 1024) { flash_app('Odaberi fotografiju pregleda (do 8 MB).', true); break; }
            $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
            $im = $mime === 'image/jpeg' ? @imagecreatefromjpeg($f['tmp_name']) : ($mime === 'image/png' ? @imagecreatefrompng($f['tmp_name']) : false);
            if (!$im) { flash_app('Dopuštene su samo JPG i PNG fotografije.', true); break; }
            $w = imagesx($im); $h = imagesy($im); $m = max($w, $h);
            if ($m > 1600) { $r = 1600 / $m; $im = imagescale($im, (int)round($w * $r), (int)round($h * $r)); }
            $dir = dirname(__DIR__) . '/soko-uploads/lijecnicki'; if (!is_dir($dir)) { @mkdir($dir, 0750, true); }
            $ime = bin2hex(random_bytes(12)) . '.jpg'; imagejpeg($im, $dir . '/' . $ime, 82);
            $cc = $pdo->prepare('SELECT ime, prezime FROM clanice WHERE id = ?'); $cc->execute([$cid]); $cc = $cc->fetch();
            $pdo->prepare("DELETE FROM dokumenti WHERE vrsta = 'lijecnicki' AND clanica_id = ? AND datum = ?")->execute([$cid, $dat]);
            $pdo->prepare("INSERT INTO dokumenti (vrsta, clanica_id, naziv, putanja, datum, status, ucitao_tip, ucitao_id, kreirano, istice) VALUES ('lijecnicki',?,?,?,?,'ceka','roditelj',?,?,?)")
                ->execute([$cid, $cc['ime'] . ' ' . $cc['prezime'] . '_' . datum_u_hr($dat), 'lijecnicki/' . $ime, $dat, $k['id'], date('Y-m-d H:i:s'), date('Y-m-d', strtotime($dat . ' +1 year'))]);
            foreach ($pdo->query('SELECT id FROM osoblje WHERE aktivan = 1 AND uloga_admin = 1')->fetchAll(PDO::FETCH_COLUMN) as $aid) { obavijesti_dodaj($pdo, 'osoblje', (int)$aid, 'lijecnicki', 'Novi liječnički pregled čeka potvrdu', $cc['ime'] . ' ' . $cc['prezime']); }
            flash_app('Pregled je poslan klubu na potvrdu.');
            preusmjeri('app.php?s=dokumenti');
            break;
        case 'upit_sponzor':
            if ($uloga !== 'fan') { break; }
            $pak = mb_substr(trim((string)($_POST['paket'] ?? '')), 0, 60);
            foreach ($pdo->query('SELECT id FROM osoblje WHERE aktivan = 1 AND uloga_admin = 1')->fetchAll(PDO::FETCH_COLUMN) as $aid) { obavijesti_dodaj($pdo, 'osoblje', (int)$aid, 'sponzor', 'Upit za sponzorstvo: ' . $pak, $k['ime'] . ' (' . $k['email'] . ')'); }
            flash_app('Upit je poslan klubu, javit će vam se.');
            preusmjeri('app.php?s=podrska');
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
require __DIR__ . '/lib/mob.php';
require __DIR__ . '/lib/prikaz_app.php';
