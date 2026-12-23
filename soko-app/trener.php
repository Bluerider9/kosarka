<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/app.php';
require __DIR__ . '/lib/mob.php';

$k = trazi_prijavu();
$pdo = db();
$danas = date('Y-m-d');
$S = ['pocetna', 'ekipa', 'utakmice', 'kalendar', 'novosti', 'obavijesti', 'chat', 'profil', 'qr'];
$s = in_array($_GET['s'] ?? '', $S, true) ? $_GET['s'] : 'pocetna';
$grupe = grupe_korisnika($k);
$gids = array_map(fn($g) => (int)$g['id'], $grupe);

// ---- akcije: odgovor na događaj ----
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_ok($_POST['csrf'] ?? null)) { preusmjeri('trener.php'); }
    $a = (string)($_POST['akcija'] ?? '');
    if ($a === 'dog_odg') {
        $did = (int)($_POST['dogadjaj'] ?? 0); $odg = ($_POST['odgovor'] ?? '') === 'da' ? 'da' : 'ne';
        $pdo->prepare("DELETE FROM dogadjaji_odgovori WHERE dogadjaj_id = ? AND tip_korisnika = 'osoblje' AND korisnik_id = ?")->execute([$did, $k['id']]);
        $pdo->prepare("INSERT INTO dogadjaji_odgovori (dogadjaj_id, tip_korisnika, korisnik_id, odgovor, razlog) VALUES (?, 'osoblje', ?, ?, NULL)")->execute([$did, $k['id'], $odg]);
    }
    if ($a === 'chat_posalji') {
        $tekst = trim((string)($_POST['tekst'] ?? ''));
        if ($tekst !== '' && mb_strlen($tekst) <= 2000) {
            $pdo->prepare('INSERT INTO chat_poruke (autor_id, tekst, kreirano) VALUES (?,?,?)')->execute([$k['id'], $tekst, date('Y-m-d H:i:s')]);
            foreach ($pdo->query('SELECT id, ime FROM osoblje WHERE aktivan = 1 AND (uloga_trener = 1 OR uloga_admin = 1)')->fetchAll() as $o) {
                if ((int)$o['id'] === (int)$k['id']) { continue; }
                $sp = stripos($tekst, '@' . $o['ime']) !== false;
                obavijesti_dodaj($pdo, 'osoblje', (int)$o['id'], 'chat', ($sp ? 'Chat: ' . $k['ime'] . ' te spominje' : 'Chat: ' . $k['ime']), $tekst, 'chat');
            }
        }
        $pdo->prepare("UPDATE obavijesti SET procitano = 1 WHERE tip_korisnika = 'osoblje' AND korisnik_id = ? AND vrsta = 'chat'")->execute([$k['id']]);
        preusmjeri('trener.php?s=chat');
    }
    if ($a === 'zelja') {
        $uid = (int)($_POST['utakmica'] ?? 0); $dan = (string)($_POST['dan'] ?? ''); $doba = (string)($_POST['doba'] ?? '');
        $ok = in_array($dan, ['pet', 'sub', 'ned'], true) && in_array($doba, ['prijepodne', 'poslijepodne', 'predvecer'], true);
        $mogu = in_array((int)$pdo->query('SELECT l.momcad_id FROM utakmice u JOIN lige l ON l.id = u.liga_id WHERE u.id = ' . $uid)->fetchColumn(), trener_momcadi($pdo, $k), true);
        if ($ok && $mogu) {
            $pdo->prepare('DELETE FROM utakmice_zelje WHERE utakmica_id = ?')->execute([$uid]);
            $pdo->prepare('INSERT INTO utakmice_zelje (utakmica_id, dan, doba, mora, trener_id) VALUES (?,?,?,?,?)')->execute([$uid, $dan, $doba, isset($_POST['mora']) ? 1 : 0, $k['id']]);
            flash_app('Želja je poslana adminu.');
        }
        preusmjeri('trener.php?s=utakmice');
    }
    if ($a === 'rad_odluka') {
        $iid = (int)($_POST['izazov'] ?? 0); $cid = (int)($_POST['clanica'] ?? 0); $ok = ($_POST['odluka'] ?? '') === 'odobri';
        $st = $pdo->prepare('SELECT s.status, i.nagrada, i.naslov FROM izazovi_sudionice s JOIN izazovi i ON i.id = s.izazov_id WHERE s.izazov_id = ? AND s.clanica_id = ?'); $st->execute([$iid, $cid]); $r = $st->fetch();
        if ($r && in_array($cid, trener_radovi_clanice($pdo, $gids), true)) {
            if ($r['status'] !== 'ceka') { flash_app('Admin je već odlučio, ocjena admina vrijedi.', true); }
            else {
                $pdo->prepare('UPDATE izazovi_sudionice SET status=?, odlucio_tip=?, odlucio_id=?, odluceno=? WHERE izazov_id=? AND clanica_id=?')->execute([$ok ? 'odobreno' : 'odbijeno', 'osoblje', $k['id'], date('Y-m-d H:i:s'), $iid, $cid]);
                if ($ok && (float)$r['nagrada'] > 0) { flc_dodaj($pdo, $cid, (float)$r['nagrada'], 'Tjedni izazov: ' . $r['naslov'], 'izazov', (string)$iid); }
                flash_app($ok ? 'Odobreno, nagrada je isplaćena.' : 'Odbijeno, izazov je zaključan za tu igračicu.');
            }
        }
        preusmjeri('trener.php');
    }
    if ($a === 'popis') {
        $uid = (int)($_POST['utakmica'] ?? 0);
        $u = $pdo->prepare('SELECT u.*, l.momcad_id, l.naziv AS liga, p.naziv AS protivnik FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id WHERE u.id = ?'); $u->execute([$uid]); $u = $u->fetch();
        $vr = (string)($_POST['dolazak'] ?? '');
        if ($u && in_array((int)$u['momcad_id'], trener_momcadi($pdo, $k), true) && $u['potvrdjeno'] && !$u['popis_objavljen'] && preg_match('/^\d{2}:\d{2}$/', $vr)) {
            $iz = array_map('intval', (array)($_POST['igr'] ?? []));
            $dop = array_map('intval', $pdo->query('SELECT clanica_id FROM clanice_momcadi WHERE momcad_id = ' . (int)$u['momcad_id'])->fetchAll(PDO::FETCH_COLUMN));
            $iz = array_values(array_intersect($iz, $dop));
            if (!$iz) { flash_app('Označi barem jednu igračicu.', true); preusmjeri('trener.php?s=utakmice'); }
            $pdo->beginTransaction();
            foreach ($iz as $cid) {
                $pdo->prepare('DELETE FROM utakmice_igracice WHERE utakmica_id = ? AND clanica_id = ?')->execute([$uid, $cid]);
                $pdo->prepare('INSERT INTO utakmice_igracice (utakmica_id, clanica_id, na_popisu) VALUES (?,?,1)')->execute([$uid, $cid]);
            }
            $pdo->prepare('UPDATE utakmice SET popis_objavljen = 1, dolazak = ? WHERE id = ?')->execute([$vr, $uid]);
            $pdo->commit();
            $par = $u['doma'] ? 'Falcons – ' . $u['protivnik'] : $u['protivnik'] . ' – Falcons';
            foreach ($iz as $cid) {
                $ime = $pdo->query('SELECT ime FROM clanice WHERE id = ' . $cid)->fetchColumn();
                obavijest_obitelji($pdo, $cid, 'trener', 'utakmica', $ime . ' je pozvana!', $par . ', ' . datum_hr($u['datum']) . ', dolazak u ' . $vr . '. Potvrdite dolazak.' . (!empty($u['prijevoz']) ? ' Traži se ' . (int)$u['auta'] . ' ' . brg((int)$u['auta'], 'vozač', 'vozača', 'vozača') . ' roditelja.' : ''));
            }
            flash_app('Popis je objavljen.');
        }
        preusmjeri('trener.php?s=utakmice');
    }
    if ($a === 'qr_novi') {
        $tip = ($_POST['tip'] ?? '') === 'dogadjaj' ? 'dogadjaj' : 'utakmica';
        $naziv = $tip === 'utakmica' ? 'Seniorska utakmica' : mb_substr(trim((string)($_POST['naziv'] ?? '')), 0, 160);
        if ($naziv === '') { flash_app('Upiši naziv događaja.', true); preusmjeri('trener.php?s=qr'); }
        $pdo->prepare('INSERT INTO qr_termini (tip, naziv, trener_id, kreirano) VALUES (?,?,?,?)')->execute([$tip, $naziv, $k['id'], date('Y-m-d H:i:s')]);
        preusmjeri('trener.php?s=qr&t=' . (int)$pdo->lastInsertId());
    }
    if ($a === 'foto_trener') {
        $f = $_FILES['foto'] ?? null;
        if ($f && $f['error'] === UPLOAD_ERR_OK && $f['size'] <= 8 * 1024 * 1024) {
            $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
            $im = $mime === 'image/jpeg' ? @imagecreatefromjpeg($f['tmp_name']) : ($mime === 'image/png' ? @imagecreatefrompng($f['tmp_name']) : false);
            if ($im) {
                $w = imagesx($im); $h = imagesy($im); $a2 = min($w, $h);
                $q = imagecreatetruecolor(400, 400); imagecopyresampled($q, $im, 0, 0, intdiv($w - $a2, 2), intdiv($h - $a2, 2), 400, 400, $a2, $a2);
                $dir = dirname(__DIR__) . '/soko-uploads/osoblje'; if (!is_dir($dir)) { @mkdir($dir, 0750, true); }
                $ime = bin2hex(random_bytes(12)) . '.jpg'; imagejpeg($q, $dir . '/' . $ime, 85);
                $pdo->prepare('UPDATE osoblje SET foto = ? WHERE id = ?')->execute([$ime, $k['id']]);
                flash_app('Fotografija je spremljena.');
            } else { flash_app('Odaberi JPG ili PNG sliku.', true); }
        } else { flash_app('Odaberi sliku do 8 MB.', true); }
        preusmjeri('trener.php?s=profil');
    }
    if ($a === 'lozinka_nova') {
        $tr = (string)($_POST['trenutna'] ?? ''); $n1 = (string)($_POST['nova'] ?? ''); $n2 = (string)($_POST['nova2'] ?? '');
        $h = $pdo->prepare('SELECT lozinka_hash FROM osoblje WHERE id = ?'); $h->execute([$k['id']]); $h = (string)$h->fetchColumn();
        if (!password_verify($tr, $h)) { flash_app('Trenutna lozinka nije ispravna.', true); }
        elseif ($n1 !== $n2) { flash_app('Nove lozinke nisu iste.', true); }
        elseif ($m = lozinka_ok($n1, 10)) { flash_app($m, true); }
        else { $pdo->prepare('UPDATE osoblje SET lozinka_hash = ? WHERE id = ?')->execute([password_hash($n1, PASSWORD_DEFAULT), $k['id']]); flash_app('Lozinka je promijenjena.'); }
        preusmjeri('trener.php?s=profil');
    }
    if ($a === 'obav_citaj') { $pdo->prepare("UPDATE obavijesti SET procitano = 1 WHERE tip_korisnika = 'osoblje' AND korisnik_id = ?")->execute([$k['id']]); }
    preusmjeri('trener.php?s=' . urlencode((string)($_POST['natrag'] ?? 'pocetna')));
}

/** id-evi članica čija je matična (prva) trening grupa jedna od trenerovih */
function trener_radovi_clanice(PDO $pdo, array $gids): array
{
    if (!$gids) { return []; }
    $in = implode(',', array_map('intval', $gids));
    return array_map('intval', $pdo->query("SELECT clanica_id FROM clanice_grupe GROUP BY clanica_id HAVING MIN(grupa_id) IN ($in)")->fetchAll(PDO::FETCH_COLUMN));
}
$NAS = ['chat' => 'Chat', 'profil' => 'Moj profil', 'qr' => 'QR kod', 'pocetna' => 'Početna', 'ekipa' => 'Ekipa', 'utakmice' => 'Utakmice', 'kalendar' => 'Kalendar', 'novosti' => 'Novosti', 'obavijesti' => 'Obavijesti'];
trener_okvir($k, $s, $s === 'pocetna' ? 'Bok, ' . $k['ime'] . '!' : $NAS[$s]);

/** najave za trening: [da, ne, nepoznato] */
$najave = function (int $gid, string $d) use ($pdo): array {
    $br = ['da' => 0, 'ne' => 0, 'ukupno' => 0, 'ne_lista' => []];
    $st = $pdo->prepare('SELECT COUNT(*) FROM clanice c JOIN clanice_grupe cg ON cg.clanica_id = c.id WHERE cg.grupa_id = ? AND c.aktivna = 1'); $st->execute([$gid]); $br['ukupno'] = (int)$st->fetchColumn();
    $st = $pdo->prepare('SELECT n.odgovor, n.razlog, c.ime, c.prezime FROM najave n JOIN clanice c ON c.id = n.clanica_id WHERE n.grupa_id = ? AND n.datum = ?'); $st->execute([$gid, $d]);
    foreach ($st->fetchAll() as $r) { $br[$r['odgovor']]++; if ($r['odgovor'] === 'ne') { $br['ne_lista'][] = $r; } }
    return $br;
};
$raspored_dan = function (string $d) use ($pdo, $gids): array {
    if (!$gids) { return []; }
    $in = implode(',', $gids);
    $st = $pdo->prepare("SELECT r.*, g.naziv FROM raspored_treninga r JOIN trening_grupe g ON g.id = r.grupa_id WHERE r.grupa_id IN ($in) AND r.dan_tjedna = ? ORDER BY r.vrijeme_od");
    $st->execute([(int)date('N', strtotime($d))]);
    return $st->fetchAll();
};

if ($s === 'pocetna'):
    $rc = trener_radovi_clanice($pdo, $gids);
    $radovi = $rc ? $pdo->query("SELECT s.izazov_id, s.clanica_id, s.rad, i.naslov, i.vrsta, c.ime, c.prezime FROM izazovi_sudionice s JOIN izazovi i ON i.id = s.izazov_id JOIN clanice c ON c.id = s.clanica_id WHERE s.status = 'ceka' AND s.clanica_id IN (" . implode(',', $rc) . ") ORDER BY s.prikljucena")->fetchAll() : [];
    if ($radovi): ?>
<div class="card stack"><h3>Tjedni izazov · <?= count($radovi) ?> <?= brg(count($radovi), 'rad čeka', 'rada čekaju', 'radova čeka') ?> pregled</h3>
<?php foreach ($radovi as $r): ?><div class="meta" style="margin-top:10px"><b><?= e($r['ime'] . ' ' . $r['prezime']) ?></b> · <?= e($r['naslov']) ?> · <?= $r['vrsta'] === 'foto' ? 'Fotografija' : 'Video' ?><?= $r['rad'] ? ' · ' . e($r['rad']) : '' ?></div>
<form method="post" class="rsvp"><?= csrf_polje() ?><input type="hidden" name="akcija" value="rad_odluka"><input type="hidden" name="izazov" value="<?= (int)$r['izazov_id'] ?>"><input type="hidden" name="clanica" value="<?= (int)$r['clanica_id'] ?>">
<button class="btn" name="odluka" value="odobri" type="submit">Odobri</button><button class="btn ghost" name="odluka" value="odbij" type="submit">Odbij</button></form>
<?php endforeach; ?></div>
<?php endif;
    if (!$grupe): ?><div class="card"><p>Još nisi dodijeljen/a nijednoj trening grupi. Admin ti je treba dodijeliti.</p></div><?php endif;
    $tr = $raspored_dan($danas); ?>
<?php if (!$tr): ?><div class="card"><div class="meta">Danas nema treninga.</div></div><?php endif;
    foreach ($tr as $r): $nj = $najave((int)$r['grupa_id'], $danas); ?>
<div class="card stack"><h3>Danas</h3><?= m_termin($r['vrijeme_od'] . '–' . $r['vrijeme_do'], grupa_oznaka($r['naziv']), (string)$r['dvorana']) ?>
<div class="meta"><?= $nj['da'] ?> <?= brg($nj['da'], 'dolazi', 'dolaze', 'dolazi') ?> · <?= $nj['ne'] ?> <?= brg($nj['ne'], 'ne dolazi', 'ne dolaze', 'ne dolazi') ?> · <?= $nj['ukupno'] - $nj['da'] - $nj['ne'] ?> <?= brg($nj['ukupno'] - $nj['da'] - $nj['ne'], 'nije javila', 'nisu javile', 'nije javilo') ?></div>
<?php foreach ($nj['ne_lista'] as $n): ?><div class="meta">✕ <?= e($n['ime'] . ' ' . $n['prezime']) ?><?= $n['razlog'] ? ' · ' . e($n['razlog']) : '' ?></div><?php endforeach; ?>
<a class="btn" href="dolasci.php?grupa=<?= (int)$r['grupa_id'] ?>&amp;datum=<?= e($danas) ?>">Dolasci</a></div>
<?php endforeach;
    $sutra = date('Y-m-d', strtotime('+1 day'));
    foreach ($raspored_dan($sutra) as $r): $nj = $najave((int)$r['grupa_id'], $sutra); ?>
<div class="card next-day"><b>Sutra · <?= e($r['vrijeme_od']) ?> · <?= e(grupa_oznaka($r['naziv'])) ?></b><span><?= e((string)$r['dvorana']) ?> · javilo da ne dolazi <?= $nj['ne'] ?> od <?= $nj['ukupno'] ?></span></div>
<?php endforeach;
    // događaji za trenere
    $ev = $pdo->prepare('SELECT * FROM dogadjaji WHERE datum_od <= ? AND COALESCE(datum_do, datum_od) >= ? ORDER BY datum_od'); $ev->execute([date('Y-m-d', strtotime('+10 day')), $danas]);
    $dg = array_filter($ev->fetchAll(), fn($x) => in_array('treneri', explode(',', (string)$x['publika']), true));
    if ($dg): ?><h2 class="dan">Događaji</h2><?php endif;
    foreach ($dg as $x):
        $o = $pdo->prepare("SELECT odgovor FROM dogadjaji_odgovori WHERE dogadjaj_id = ? AND tip_korisnika = 'osoblje' AND korisnik_id = ?"); $o->execute([$x['id'], $k['id']]); $o = $o->fetchColumn(); ?>
<div class="card stack"><div class="row"><div class="grow"><h3><?= e($x['naslov']) ?></h3><div class="meta"><?= e(datum_hr($x['datum_od'])) ?><?= $x['vrijeme_od'] ? ' · ' . e($x['vrijeme_od']) : '' ?><?= $x['mjesto'] ? ' · ' . e($x['mjesto']) : '' ?></div></div><?= m_chip($x['vrsta'], 'gold') ?></div>
<?= $x['opis'] ? '<div class="meta">' . nl2br(e($x['opis'])) . '</div>' : '' ?>
<?= $o ? m_poruka($o === 'da' ? 'ok' : 'no', $o === 'da' ? 'Javio si da dolaziš' : 'Javio si da ne dolaziš') : '' ?>
<?= m_rsvp('dog_odg', ['dogadjaj' => $x['id']], 'pocetna', $o ?: null, false) ?></div>
<?php endforeach;
    $ut = trener_utakmice($pdo, $k, false, 4);
    if ($ut): ?><h2 class="dan">Iduće utakmice</h2><?php endif;
    foreach ($ut as $u): ?>
<a class="card stack" href="trener.php?s=utakmice"><h3><?= e($u['liga']) ?></h3><div class="meta"><?= e($u['doma'] ? 'Doma protiv ' : 'Gostovanje kod ') . e($u['protivnik']) ?></div>
<div class="meta"><?= $u['potvrdjeno'] && $u['datum'] ? e(datum_hr($u['datum'])) . ($u['vrijeme'] ? ' u ' . e($u['vrijeme']) : '') : ($u['datum'] ? e(datum_hr($u['datum'])) . ' · termin se potvrđuje' : 'Termin se potvrđuje') ?></div></a>
<?php endforeach;
endif;

if ($s === 'ekipa'):
    $f = (int)($_GET['g'] ?? 0);
    if (count($grupe) > 1): ?><div class="filters" style="display:flex;gap:8px;justify-content:center;margin:0 0 14px"><a class="chip<?= !$f ? ' navy' : '' ?>" href="trener.php?s=ekipa" style="padding:7px 14px">Sve</a><?php foreach ($grupe as $g): ?><a class="chip<?= $f === (int)$g['id'] ? ' navy' : '' ?>" href="trener.php?s=ekipa&amp;g=<?= (int)$g['id'] ?>" style="padding:7px 14px"><?= e(grupa_oznaka($g['naziv'])) ?></a><?php endforeach; ?></div><?php endif;
    foreach ($grupe as $g): if ($f && $f !== (int)$g['id']) { continue; }
        $st = $pdo->prepare('SELECT c.id, c.ime, c.prezime FROM clanice c JOIN clanice_grupe cg ON cg.clanica_id = c.id WHERE cg.grupa_id = ? AND c.aktivna = 1 ORDER BY c.prezime, c.ime'); $st->execute([$g['id']]); $lista = $st->fetchAll(); ?>
<div class="card stack"><div class="row"><div class="grow"><h3><?= e(grupa_oznaka($g['naziv'])) ?></h3></div><?= m_chip(count($lista) . ' ' . brg(count($lista), 'igračica', 'igračice', 'igračica'), 'navy') ?></div><div class="list">
<?php foreach ($lista as $c): $dol = dolaznost($pdo, (int)$c['id']); ?>
<div class="row"><?= m_av(null, '') ?><div class="grow"><h3><?= e($c['ime'] . ' ' . $c['prezime']) ?></h3><div class="meta">Dolaznost <?= $dol === null ? '—' : $dol . '%' ?></div></div></div>
<?php endforeach; if (!$lista): ?><div class="meta">U ovoj grupi još nema igračica.</div><?php endif; ?></div></div>
<?php endforeach;
endif;

if ($s === 'utakmice'):
    $sljede = trener_utakmice($pdo, $k, false, 10);
    if (!$sljede): ?><div class="card"><div class="meta">Nema iduće utakmice.</div></div><?php endif;
    foreach ($sljede as $u):
        $q = $pdo->prepare('SELECT odgovor, razlog, c.ime, c.prezime FROM najave_utakmica n JOIN clanice c ON c.id = n.clanica_id WHERE n.utakmica_id = ?'); $q->execute([$u['id']]); $nj = $q->fetchAll();
        $da = count(array_filter($nj, fn($x) => $x['odgovor'] === 'da')); $ne = count($nj) - $da; ?>
<div class="card stack"><h3><?= e($u['liga']) ?> · <?= (int)$u['kolo'] ?>. kolo</h3><div class="meta"><?= e(m_par($u)) ?></div>
<?php if (!$u['potvrdjeno'] || !$u['datum']): ?><?= m_poruka('warn', 'Utakmica još nije potvrđena') ?>
<?php $zq = $pdo->prepare('SELECT * FROM utakmice_zelje WHERE utakmica_id = ?'); $zq->execute([$u['id']]); $zz = $zq->fetch() ?: ['dan' => '', 'doba' => '', 'mora' => 0];
      $ZDn = ['pet' => 'Petak', 'sub' => 'Subota', 'ned' => 'Nedjelja']; $ZDb = ['prijepodne' => 'Prijepodne', 'poslijepodne' => 'Poslijepodne', 'predvecer' => 'Predvečer']; ?>
<form method="post" class="forma"><?= csrf_polje() ?><input type="hidden" name="akcija" value="zelja"><input type="hidden" name="utakmica" value="<?= (int)$u['id'] ?>">
<div class="meta"><b>Želja za termin</b><?= $zz['dan'] ? ' · poslano' : '' ?></div>
<div style="display:flex;gap:8px"><select name="dan" required><option value="">Dan</option><?php foreach ($ZDn as $kk => $v): ?><option value="<?= $kk ?>"<?= $zz['dan'] === $kk ? ' selected' : '' ?>><?= $v ?></option><?php endforeach; ?></select>
<select name="doba" required><option value="">Doba dana</option><?php foreach ($ZDb as $kk => $v): ?><option value="<?= $kk ?>"<?= $zz['doba'] === $kk ? ' selected' : '' ?>><?= $v ?></option><?php endforeach; ?></select></div>
<label style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" name="mora" value="1"<?= $zz['mora'] ? ' checked' : '' ?>> Mora biti taj dan (zbog drugih obveza)</label>
<button class="btn" type="submit"><?= $zz['dan'] ? 'Promijeni želju' : 'Pošalji želju adminu' ?></button></form>
<?php else: ?><div class="meta"><?= e(datum_hr($u['datum'])) ?><?= $u['vrijeme'] ? ' u ' . e($u['vrijeme']) : '' ?><?= $u['dvorana'] ? ' · ' . e($u['dvorana']) : '' ?></div>
<?php if ($u['popis_objavljen'] === 0 || !$u['popis_objavljen']) {
    $ig = $pdo->prepare('SELECT c.id, c.ime, c.prezime FROM clanice c JOIN clanice_momcadi cm ON cm.clanica_id = c.id WHERE cm.momcad_id = ? AND c.aktivna = 1 ORDER BY c.prezime, c.ime'); $ig->execute([$u['momcad_id']]); $ig = $ig->fetchAll();
    $otk = $pdo->prepare("SELECT clanica_id, razlog FROM najave_utakmica WHERE utakmica_id = ? AND odgovor = 'ne'"); $otk->execute([$u['id']]); $otk = array_column($otk->fetchAll(), 'razlog', 'clanica_id');
    $mal = (bool)preg_match('/U1[12]/', (string)$u['liga']); $dz = $u['vrijeme'] ? date('H:i', strtotime($u['datum'] . ' ' . $u['vrijeme'] . ($mal ? ' -45 minutes' : ' -1 hour'))) : '';
    if ($ig): ?>
<form method="post" class="forma"><?= csrf_polje() ?><input type="hidden" name="akcija" value="popis"><input type="hidden" name="utakmica" value="<?= (int)$u['id'] ?>">
<div class="meta"><b>Popis igračica</b></div>
<?php foreach ($ig as $i): $nem = isset($otk[$i['id']]); ?><label style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" name="igr[]" value="<?= (int)$i['id'] ?>"<?= $nem ? ' disabled' : ' checked' ?>> <?= e($i['ime'] . ' ' . $i['prezime']) ?><?= $nem ? ' <small>· ne može: ' . e((string)$otk[$i['id']]) . '</small>' : '' ?></label><?php endforeach; ?>
<label>Dolazak (okupljanje)<input type="time" name="dolazak" value="<?= e($dz) ?>" required></label>
<button class="btn" type="submit">Objavi popis</button></form>
<?php endif; } ?>
<?= $u['popis_objavljen'] ? '<div class="meta">Dolazak u ' . e((string)$u['dolazak']) . ' · ' . $da . ' ' . brg($da, 'dolazi', 'dolaze', 'dolazi') . ' · ' . $ne . ' ' . brg($ne, 'ne dolazi', 'ne dolaze', 'ne dolazi') . '</div>' : m_poruka('warn', 'Popis još nije objavljen') ?>
<?php foreach ($nj as $x) { if ($x['odgovor'] === 'ne') { echo '<div class="meta">✕ ' . e($x['ime'] . ' ' . $x['prezime']) . ($x['razlog'] ? ' · ' . e($x['razlog']) : '') . '</div>'; } } endif; ?>
<?php if (!empty($u['prijevoz'])): $vz = m_vozaci($pdo, (int)$u['id']); $slz = 0; foreach ($vz as $x) { $slz += max(0, (int)$x['mjesta'] - (int)$x['dogovoreno']); } ?><div class="stack" style="border-top:1px solid #e3e8f0;padding-top:8px"><div class="meta"><b>Prijevoz: <?= count($vz) ?> od <?= (int)$u['auta'] ?></b><?= $vz ? ' · slobodno ukupno ' . $slz : '' ?></div><?php foreach ($vz as $x) { echo '<div class="meta">' . e($x['rime'] . ' ' . $x['rprezime']) . ' · ' . e($x['cime']) . ' + ' . (int)$x['mjesta'] . ' ' . brg((int)$x['mjesta'], 'mjesto', 'mjesta', 'mjesta') . ' · ' . (int)$x['dogovoreno'] . ' dogovoreno, ' . max(0, (int)$x['mjesta'] - (int)$x['dogovoreno']) . ' slobodno</div>'; } ?></div><?php endif; ?></div>
<?php endforeach;
    $odi = trener_utakmice($pdo, $k, true, 8);
    if ($odi): ?><div class="card sched-matches"><h3>Odigrane</h3><?php foreach ($odi as $u): $pob = (int)$u['nasi'] > (int)$u['njihovi']; ?>
<div class="mt"><div class="mt-d"><b><?= e(date('j.n.', strtotime((string)$u['datum']))) ?></b><span><?= e($u['liga']) ?></span></div><div class="mt-o grow"><b><?= e(m_par($u)) ?></b></div><div class="mt-r <?= $pob ? 'w' : 'l' ?>"><?= $u['doma'] ? (int)$u['nasi'] . ':' . (int)$u['njihovi'] : (int)$u['njihovi'] . ':' . (int)$u['nasi'] ?></div></div>
<?php endforeach; ?></div><?php endif;
endif;

$dgd_global = function (string $d) use ($pdo): array {
    $st = $pdo->prepare("SELECT naslov, vrsta, vrijeme_od, mjesto, publika FROM dogadjaji WHERE datum_od <= ? AND COALESCE(datum_do, datum_od) >= ?"); $st->execute([$d, $d]);
    return array_values(array_filter($st->fetchAll(), fn($x) => in_array('treneri', explode(',', (string)$x['publika']), true)));
};
$dan_detalji = function (string $d) use ($pdo, $raspored_dan, $najave, $danas, $dgd_global): string {
    $o = ''; $ima = false;
    foreach ($raspored_dan($d) as $r) {
        $ima = true; $gid = (int)$r['grupa_id']; $nj = $najave($gid, $d);
        $uk = max(1, $nj['ukupno']);
        $bar = '';
        if ($d <= $danas) {
            $q = $pdo->prepare("SELECT COUNT(*) FROM dolasci WHERE grupa_id = ? AND datum = ? AND status IN ('dosla','kasni','rano')"); $q->execute([$gid, $d]); $dos = (int)$q->fetchColumn();
            $q = $pdo->prepare('SELECT COUNT(*) FROM dolasci WHERE grupa_id = ? AND datum = ?'); $q->execute([$gid, $d]); $zab = (int)$q->fetchColumn();
            if ($zab > 0) { $pc = (int)round(100 * $dos / $uk); $bar = '<div class="hdr-prog" style="background:#e9edf3;margin-top:6px"><i style="width:' . $pc . '%;background:#2e9d5b"></i></div><div class="meta">' . $dos . '/' . $uk . ' dolaznost ' . $pc . '%</div>'; }
            else { $bar = '<div class="meta">Dolasci još nisu zabilježeni.</div>'; }
        } else {
            $da = $nj['da']; $bar = '<div class="hdr-prog" style="background:#e9edf3;margin-top:6px"><i style="width:' . (int)round(100 * $da / $uk) . '%;background:#2e9d5b"></i></div><div class="meta">Najavilo dolazak ' . $da . ' od ' . $uk . ' · ne ' . brg($nj['ne'], 'dolazi', 'dolaze', 'dolazi') . '</div>';
        }
        $lst = '';
        if ($d <= $danas) {
            $q = $pdo->prepare("SELECT c.ime, c.prezime, d.status FROM clanice c JOIN clanice_grupe cg ON cg.clanica_id = c.id LEFT JOIN dolasci d ON d.clanica_id = c.id AND d.grupa_id = cg.grupa_id AND d.datum = ? WHERE cg.grupa_id = ? AND c.aktivna = 1 ORDER BY c.prezime, c.ime"); $q->execute([$d, $gid]);
            $TX = ['dosla' => 'Bila', 'kasni' => 'Kasnila', 'rano' => 'Otišla ranije', 'nije' => 'Nije bila', 'opravdano' => 'Opravdano'];
        } else {
            $q = $pdo->prepare("SELECT c.ime, c.prezime, n.odgovor AS status FROM clanice c JOIN clanice_grupe cg ON cg.clanica_id = c.id LEFT JOIN najave n ON n.clanica_id = c.id AND n.grupa_id = cg.grupa_id AND n.datum = ? WHERE cg.grupa_id = ? AND c.aktivna = 1 ORDER BY c.prezime, c.ime"); $q->execute([$d, $gid]);
            $TX = ['da' => 'Dolazi', 'ne' => 'Ne dolazi'];
        }
        foreach ($q->fetchAll() as $c) { $t = $TX[$c['status'] ?? ''] ?? ($d <= $danas ? 'Nije zabilježeno' : 'Nije javila'); $lst .= '<div class="row" style="justify-content:space-between"><span>' . e($c['ime'] . ' ' . $c['prezime']) . '</span><span class="meta">' . e($t) . '</span></div>'; }
        if ($lst) { $bar .= '<details><summary class="meta" style="cursor:pointer">Popis po igračici</summary><div class="stack">' . $lst . '</div></details>'; }
        $o .= '<div class="stack"><div class="row"><div class="time-block gold sm"><b>' . e($r['vrijeme_od']) . '</b></div><div class="grow"><h3>' . e(grupa_oznaka($r['naziv'])) . '</h3><div class="meta">' . e((string)$r['dvorana']) . '</div></div></div>' . $bar . '</div>';
    }
    foreach ($pdo->query("SELECT u.*, l.naziv AS liga, p.naziv AS protivnik FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id WHERE u.datum = '" . e($d) . "'")->fetchAll() as $u) { $ima = true; $o .= '<div class="row"><div class="grow"><h3>' . e($u['liga']) . ' · ' . (int)$u['kolo'] . '. kolo</h3><div class="meta">' . e(m_par($u)) . ($u['nasi'] !== null ? ' · ' . (int)$u['nasi'] . ':' . (int)$u['njihovi'] : '') . '</div></div></div>'; }
    foreach ($dgd_global($d) as $x) { $ima = true; $o .= '<div class="row"><div class="grow"><h3>' . e($x['naslov']) . '</h3><div class="meta">' . e($x['vrsta']) . ($x['vrijeme_od'] ? ' · ' . e($x['vrijeme_od']) : '') . ($x['mjesto'] ? ' · ' . e($x['mjesto']) : '') . '</div></div></div>'; }
    return $ima ? $o : '<div class="meta">Nema ničega za ovaj dan.</div>';
};

if ($s === 'kalendar'):
    $mj = preg_match('/^\d{4}-\d{2}$/', (string)($_GET['m'] ?? '')) ? $_GET['m'] : date('Y-m');
    $prvi = strtotime($mj . '-01'); $dana = (int)date('t', $prvi); $odm = (int)date('N', $prvi) - 1;
    $sel = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($_GET['d'] ?? '')) ? $_GET['d'] : $danas;
    $pr = ($_GET['v'] ?? '') === 'tjedan' ? 'tjedan' : 'mjesec';
    if ($pr === 'tjedan' && isset($_GET['d'])) { $mj = substr($sel, 0, 7); $prvi = strtotime($mj . '-01'); $dana = (int)date('t', $prvi); $odm = (int)date('N', $prvi) - 1; }
    $utk = $pdo->query("SELECT u.datum, u.id FROM utakmice u WHERE u.datum LIKE '$mj-%'")->fetchAll(PDO::FETCH_GROUP | PDO::FETCH_COLUMN);
    $dgs = $pdo->query("SELECT datum_od, datum_do, naslov, vrsta, vrijeme_od, mjesto, publika FROM dogadjaji WHERE datum_od <= '$mj-31' AND COALESCE(datum_do, datum_od) >= '$mj-01'")->fetchAll();
    $dgd = function (string $d) use ($dgs) { return array_values(array_filter($dgs, fn($x) => $x['datum_od'] <= $d && ($x['datum_do'] ?: $x['datum_od']) >= $d && in_array('treneri', explode(',', (string)$x['publika']), true))); };
    $MJN2 = [1 => 'Siječanj', 'Veljača', 'Ožujak', 'Travanj', 'Svibanj', 'Lipanj', 'Srpanj', 'Kolovoz', 'Rujan', 'Listopad', 'Studeni', 'Prosinac']; ?>
<div class="seg-row" style="display:flex;gap:8px;justify-content:center;margin-bottom:12px"><a class="chip<?= $pr === 'mjesec' ? ' navy' : '' ?>" href="trener.php?s=kalendar&amp;v=mjesec&amp;d=<?= e($sel) ?>" style="padding:6px 16px">Mjesec</a><a class="chip<?= $pr === 'tjedan' ? ' navy' : '' ?>" href="trener.php?s=kalendar&amp;v=tjedan&amp;d=<?= e($sel) ?>" style="padding:6px 16px">Tjedan</a></div>
<?php if ($pr === 'mjesec'): ?>
<div class="card stack"><div class="row" style="justify-content:space-between"><a class="btn sm ghost" href="trener.php?s=kalendar&amp;v=mjesec&amp;m=<?= date('Y-m', strtotime('-1 month', $prvi)) ?>">‹</a><h3><?= e($MJN2[(int)date('n', $prvi)] . ' ' . date('Y', $prvi)) ?></h3><a class="btn sm ghost" href="trener.php?s=kalendar&amp;v=mjesec&amp;m=<?= date('Y-m', strtotime('+1 month', $prvi)) ?>">›</a></div>
<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px"><?php foreach (['P', 'U', 'S', 'Č', 'P', 'S', 'N'] as $dn) { echo '<b class="meta">' . $dn . '</b>'; }
    for ($i = 0; $i < $odm; $i++) { echo '<span></span>'; }
    for ($d = 1; $d <= $dana; $d++): $ds = sprintf('%s-%02d', $mj, $d); $dots = '';
        if (isset($utk[$ds])) { $dots .= '<i style="background:var(--red)"></i>'; }
        if ($dgd($ds)) { $dots .= '<i style="background:var(--gold)"></i>'; } ?>
<a href="trener.php?s=kalendar&amp;v=mjesec&amp;m=<?= e($mj) ?>&amp;d=<?= e($ds) ?>" style="padding:8px 0;border-radius:10px;text-decoration:none;color:var(--navy);font-weight:700;<?= $ds === $sel ? 'background:var(--navy);color:#fff;' : ($ds === $danas ? 'box-shadow:inset 0 0 0 2px var(--gold);' : '') ?>"><?= $d ?><div style="display:flex;gap:3px;justify-content:center;height:6px"><?= $dots ?></div></a>
<?php endfor; ?></div></div>
<?php else:
    $pt = strtotime('monday this week', strtotime($sel)); ?>
<div class="card stack"><div class="row" style="justify-content:space-between"><a class="btn sm ghost" href="trener.php?s=kalendar&amp;v=tjedan&amp;d=<?= date('Y-m-d', strtotime('-7 day', $pt)) ?>">‹</a><h3><?= e(date('j.n.', $pt) . ' – ' . date('j.n.Y.', strtotime('+6 day', $pt))) ?></h3><a class="btn sm ghost" href="trener.php?s=kalendar&amp;v=tjedan&amp;d=<?= date('Y-m-d', strtotime('+7 day', $pt)) ?>">›</a></div></div>
<?php for ($i = 0; $i < 7; $i++): $dd = date('Y-m-d', strtotime("+$i day", $pt)); ?>
<div class="card stack"<?= $dd === $danas ? ' style="box-shadow:inset 0 0 0 2px var(--gold)"' : '' ?>><h3><?= e(datum_hr($dd)) ?></h3><?= $dan_detalji($dd) ?></div>
<?php endfor; endif;
if ($pr === 'mjesec'): ?>
<div class="card stack"><h3><?= e(datum_hr($sel)) ?></h3><?= $dan_detalji($sel) ?></div>
<?php endif;
endif;

if ($s === 'novosti'):
    $mom = trener_momcadi($pdo, $k); $nid = (int)($_GET['n'] ?? 0);
    $sve = array_filter($pdo->query('SELECT * FROM novosti WHERE skica = 0 ORDER BY prikvaceno DESC, kreirano DESC LIMIT 80')->fetchAll(), function ($n) use ($gids, $mom) {
        $uloge = array_filter(explode(',', (string)$n['uloge']));
        if ($uloge && !in_array('treneri', $uloge, true)) { return false; }
        $p = (string)$n['publika'];
        return $p === '' || $p === 'svi' || $p === 'selekcija' || in_array(substr($p, 0, 2) === 'g:' ? (int)substr($p, 2) : -1, $gids, true) || (substr($p, 0, 2) === 'm:' && in_array((int)substr($p, 2), $mom, true));
    });
    if ($nid): foreach ($sve as $n) { if ((int)$n['id'] !== $nid) { continue; } ?>
<p><a href="trener.php?s=novosti">‹ Novosti</a></p><div class="card stack"><img src="<?= e(str_replace('.svg', '-c.svg', m_slika_novosti($n))) ?>" alt="" style="width:100%;border-radius:12px"><div><?= m_chip($n['oznaka'], 'navy') ?></div><h2><?= e($n['naslov']) ?></h2><div class="meta"><?= e(datum_u_hr(substr($n['kreirano'], 0, 10))) ?></div><p><?= nl2br(e((string)$n['tekst'])) ?></p></div>
<?php break; } else:
    if (!$sve): ?><div class="card"><div class="meta">Još nema novosti.</div></div><?php endif;
    foreach ($sve as $n): ?>
<a class="card news" href="trener.php?s=novosti&amp;n=<?= (int)$n['id'] ?>"><div class="news-img"><img src="<?= e(m_slika_novosti($n)) ?>" alt=""></div><div class="news-info"><div class="row" style="gap:8px"><?= $n['prikvaceno'] ? '<span class="pin">' . ikona('pin', 14) . '</span>' : '' ?><?= m_chip($n['oznaka'], 'navy') ?></div><h3><?= e($n['naslov']) ?></h3><div class="meta"><?= e(datum_u_hr(substr($n['kreirano'], 0, 10))) ?></div></div></a>
<?php endforeach; endif;
endif;

if ($s === 'chat'):
    $pdo->prepare("UPDATE obavijesti SET procitano = 1 WHERE tip_korisnika = 'osoblje' AND korisnik_id = ? AND vrsta = 'chat'")->execute([$k['id']]);
    $por = array_reverse($pdo->query('SELECT c.*, o.ime FROM chat_poruke c JOIN osoblje o ON o.id = c.autor_id ORDER BY c.id DESC LIMIT 100')->fetchAll());
    $cl = $pdo->query('SELECT ime FROM osoblje WHERE aktivan = 1 AND (uloga_trener = 1 OR uloga_admin = 1) ORDER BY ime')->fetchAll(PDO::FETCH_COLUMN); ?>
<?php $lcl = $pdo->query('SELECT id, ime, foto FROM osoblje WHERE aktivan = 1 AND (uloga_trener = 1 OR uloga_admin = 1) AND id <> ' . (int)$k['id'] . ' ORDER BY ime')->fetchAll(); ?>
<div class="card stack chat-wrap"><div class="chat-ppl" id="chat-ppl" data-csrf="<?= e(csrf()) ?>" data-zadnja="<?= (int)($por ? end($por)['id'] : 0) ?>"><?php foreach ($lcl as $c): ?><span class="chat-p" data-id="<?= (int)$c['id'] ?>" title="<?= e($c['ime']) ?>"><?= $c['foto'] ? '<div class="avatar sm photo"><img src="datoteka.php?osoblje=' . (int)$c['id'] . '" alt=""></div>' : m_av(null, 'sm') ?></span><?php endforeach; ?></div>
<div class="meta">Upiši @Ime da netko dobije posebnu obavijest.</div>
<div class="chat-list" id="chat-list"><?php if (!$por): ?><div class="meta">Još nema poruka.</div><?php endif; foreach ($por as $p): $ja = (int)$p['autor_id'] === (int)$k['id']; ?>
<div class="chat-m<?= $ja ? ' ja' : '' ?>"><?php if (!$ja): ?><div class="chat-ko"><?= e($p['ime']) ?></div><?php endif; ?><div class="chat-b"><?= nl2br(e($p['tekst'])) ?></div><div class="chat-vr"><?= e(date('d.m. H:i', strtotime($p['kreirano']))) ?></div></div>
<?php endforeach; ?></div>
<form method="post" class="chat-in"><?= csrf_polje() ?><input type="hidden" name="akcija" value="chat_posalji"><input class="input" name="tekst" maxlength="2000" placeholder="Poruka…" required autocomplete="off"><button class="btn" type="submit">Pošalji</button></form></div>
<div class="chat-pise" id="chat-pise"></div>
<script src="assets/app-mob.js?v=<?= asset_v('app-mob.js') ?>"></script><script src="assets/chat.js?v=<?= asset_v('chat.js') ?>"></script>
<?php elseif ($s === 'qr'):
    $tid = (int)($_GET['t'] ?? 0);
    $t = null;
    if ($tid) { $q = $pdo->prepare('SELECT * FROM qr_termini WHERE id = ?'); $q->execute([$tid]); $t = $q->fetch() ?: null; }
    if ($t): ?>
<div class="card stack" style="text-align:center"><h2><?= e($t['naziv']) ?></h2><div class="meta"><?= $t['tip'] === 'utakmica' ? 'Seniorska utakmica · bodovi se dodjeljuju sami' : 'Događaj · nagradu određuje admin' ?></div>
<div class="qr-frame" id="qr-kod" style="margin:6px auto;max-width:260px"></div><div class="meta" id="qr-tekst" style="word-break:break-all;font-size:11px"></div>
<div class="qr-timer" style="justify-content:center"><svg width="34" height="34" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="none" stroke="var(--silver-100)" stroke-width="3"/><circle id="qr-arc" cx="18" cy="18" r="16" fill="none" stroke="var(--gold)" stroke-width="3" stroke-dasharray="100.5" stroke-dashoffset="0" transform="rotate(-90 18 18)" stroke-linecap="round" style="transition:stroke-dashoffset 1s linear"/></svg><span>Novi kod za <b id="qr-odb">30</b> s</span></div>
<div class="meta">Igračice skeniraju kod u aplikaciji. Kod se sam mijenja svakih 30 sekundi.</div></div>
<?php $sk = $pdo->prepare('SELECT c.ime, c.prezime, q.vrijeme FROM qr_skenirano q JOIN clanice c ON c.id = q.clanica_id WHERE q.termin_id = ? ORDER BY q.vrijeme DESC'); $sk->execute([$t['id']]); $skl = $sk->fetchAll(); ?>
<div class="card stack"><div class="row spread"><h3>Skenirano</h3><b id="qr-n" style="font-weight:900"><?= count($skl) ?></b></div><?php foreach ($skl as $x) { echo '<div class="row" style="justify-content:space-between"><span>' . e($x['ime'] . ' ' . $x['prezime']) . '</span><span class="meta">' . e(date('H:i', strtotime($x['vrijeme']))) . '</span></div>'; } ?></div>
<div id="qr-gen" data-termin="<?= (int)$t['id'] ?>"></div>
<script src="assets/bwip-js.js?v=<?= asset_v('bwip-js.js') ?>"></script><script src="assets/qr.js?v=<?= asset_v('qr.js') ?>"></script>
<?php else: ?>
<div class="card stack"><h3>Novi QR kod</h3><form method="post" class="forma"><?= csrf_polje() ?><input type="hidden" name="akcija" value="qr_novi">
<label>Vrsta<select name="tip" id="qr-tip"><option value="utakmica">Seniorska utakmica</option><option value="dogadjaj">Događaj</option></select></label>
<label>Naziv događaja (samo za događaj)<input type="text" name="naziv" maxlength="160" placeholder="npr. Turnir u Samoboru"></label>
<button class="btn" type="submit">Prikaži QR kod</button></form>
<div class="meta">Trening nema QR: dolazak na trening bilježiš u Dolascima.</div></div>
<?php endif; ?>
<?php elseif ($s === 'profil'):
    $mm = $pdo->prepare('SELECT m.naziv FROM osoblje_momcadi om JOIN momcadi m ON m.id = om.momcad_id WHERE om.osoblje_id = ? ORDER BY m.id'); $mm->execute([$k['id']]); $mm = $mm->fetchAll(PDO::FETCH_COLUMN); ?>
<div class="card stack"><div class="pf-hero" style="text-align:center"><?= !empty($k['foto']) ? '<div class="avatar xl photo"><img src="datoteka.php?osoblje=' . (int)$k['id'] . '" alt=""></div>' : m_av(null, 'xl') ?><h2><?= e($k['ime']) ?></h2><div class="meta"><?= e($k['email']) ?></div><?php if ($mm): ?><div class="meta">Zadužen za: <?= e(implode(', ', $mm)) ?></div><?php endif; ?></div></div>
<form method="post" enctype="multipart/form-data" class="card stack"><?= csrf_polje() ?><input type="hidden" name="akcija" value="foto_trener"><h3>Fotografija</h3><input type="file" name="foto" accept="image/*" required><button class="btn" type="submit">Spremi fotografiju</button></form>
<a class="btn ghost" href="trener.php?s=qr" style="display:block;text-align:center">Kreiranje QR koda</a>
<div class="card stack"><h3>Promijeni lozinku</h3><form method="post" class="forma"><?= csrf_polje() ?><input type="hidden" name="akcija" value="lozinka_nova">
<label>Trenutna lozinka<input type="password" name="trenutna" required autocomplete="current-password"></label><label>Nova lozinka (najmanje 10 znakova)<input type="password" name="nova" required autocomplete="new-password"></label><label>Ponovi novu lozinku<input type="password" name="nova2" required autocomplete="new-password"></label><button class="btn" type="submit">Spremi lozinku</button></form></div>
<form method="post" action="logout.php"><?= csrf_polje() ?><button class="btn ghost" type="submit" style="width:100%">Odjava</button></form>
<?php elseif ($s === 'obavijesti'):
    $st = $pdo->prepare("SELECT * FROM obavijesti WHERE tip_korisnika = 'osoblje' AND korisnik_id = ? ORDER BY id DESC LIMIT 40"); $st->execute([$k['id']]); $ob = $st->fetchAll();
    if (array_filter($ob, fn($o) => !$o['procitano'])): ?><form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="obav_citaj"><input type="hidden" name="natrag" value="obavijesti"><button class="btn ghost" type="submit">Označi sve pročitanima</button></form><?php endif;
    if (!$ob): ?><div class="card"><div class="meta">Nema obavijesti.</div></div><?php endif; ?>
<div class="card stack"><div class="list"><?php foreach ($ob as $o): ?><div class="row notif<?= $o['procitano'] ? '' : ' new' ?>"><div class="grow"><h3><?= e($o['naslov']) ?></h3><?= $o['tekst'] ? '<div class="meta">' . e($o['tekst']) . '</div>' : '' ?><div class="meta n-vr"><?= e(date('d.m.Y. H:i', strtotime($o['kreirano']))) ?></div></div></div><?php endforeach; ?></div></div>
<?php endif;
echo '<script src="assets/app-mob.js?v=' . asset_v('app-mob.js') . '"></script>';
podnozje();
