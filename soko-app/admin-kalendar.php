<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';
require __DIR__ . '/lib/obavijesti.php';

$k = trazi_admina();
$pdo = db();
$danas = date('Y-m-d');
const VRSTE_DOG = ['dogadjaj' => 'Događaj', 'turnir' => 'Turnir / putovanje', 'trening' => 'Dodatni trening'];
const PUBLIKA = ['roditelji' => 'Roditelji', 'igracice' => 'Igračice', 'treneri' => 'Treneri', 'fanovi' => 'Prijatelji kluba', 'skola' => 'Škola košarke'];
const MJ_HR = [1 => 'Siječanj', 'Veljača', 'Ožujak', 'Travanj', 'Svibanj', 'Lipanj', 'Srpanj', 'Kolovoz', 'Rujan', 'Listopad', 'Studeni', 'Prosinac'];
$tab = ($_GET['tab'] ?? '') === 'zadaci' ? 'zadaci' : 'kalendar';
$mjesec = preg_match('/^\d{4}-\d{2}$/', $_GET['mj'] ?? '') ? $_GET['mj'] : date('Y-m');
$dan = preg_match('/^\d{4}-\d{2}-\d{2}$/', $_GET['dan'] ?? '') ? $_GET['dan'] : '';

function dog_polja(array $d): array
{
    return [
        $d['vrsta'], $d['naslov'], $d['datum_od'], $d['datum_do'], $d['vrijeme_od'], $d['vrijeme_do'], $d['mjesto'], $d['polazak'], $d['povratak'], $d['smjestaj'], $d['opis'], $d['publika'], $d['odgovorni_id'],
    ];
}

$akcija = post_akcija();
if ($akcija !== null) {
    $vrati = 'admin-kalendar.php?tab=' . urlencode((string)($_POST['tab'] ?? 'kalendar')) . '&mj=' . urlencode((string)($_POST['mj'] ?? $mjesec)) . (!empty($_POST['dan']) ? '&dan=' . urlencode((string)$_POST['dan']) : '');
    $id = (int)($_POST['id'] ?? 0);
    $g = null;
    $t = static fn(string $f) => trim((string)($_POST[$f] ?? '')) ?: null;
    switch ($akcija) {
        case 'dog_novi': case 'dog_uredi':
            $vrsta = array_key_exists($_POST['vrsta'] ?? '', VRSTE_DOG) ? $_POST['vrsta'] : 'dogadjaj';
            $naslov = trim((string)($_POST['naslov'] ?? ''));
            $od = datum_iz_hr((string)($_POST['datum_od'] ?? ''));
            $doRaw = trim((string)($_POST['datum_do'] ?? ''));
            $do = $doRaw === '' ? null : datum_iz_hr($doRaw);
            $vod = trim((string)($_POST['vrijeme_od'] ?? '')); $vdo = trim((string)($_POST['vrijeme_do'] ?? ''));
            $hh = '/^([01]\d|2[0-3]):[0-5]\d$/';
            if ($naslov === '') { $g = 'Naslov je obavezan.'; break; }
            if (!$od) { $g = 'Datum upiši kao dd.mm.gggg.'; break; }
            if ($doRaw !== '' && (!$do || $do < $od)) { $g = 'Datum završetka mora biti valjan i nakon početka.'; break; }
            foreach ([$vod, $vdo] as $v) { if ($v !== '' && !preg_match($hh, $v)) { $g = 'Vrijeme upiši kao hh:mm.'; break 2; } }
            if ($od < $danas && empty($_POST['proslost'])) { $g = 'Datum je u prošlosti. Označi potvrdu ako je točan.'; break; }
            $pub = implode(',', array_values(array_intersect(array_keys(PUBLIKA), (array)($_POST['publika'] ?? []))));
            $odg = (int)($_POST['odgovorni'] ?? 0) ?: null;
            $vals = [$vrsta, $naslov, $od, $do, $vod ?: null, $vdo ?: null, $t('mjesto'), $t('polazak'), $t('povratak'), $t('smjestaj'), $t('opis'), $pub ?: null, $odg];
            if ($akcija === 'dog_novi') {
                $pdo->prepare('INSERT INTO dogadjaji (vrsta, naslov, datum_od, datum_do, vrijeme_od, vrijeme_do, mjesto, polazak, povratak, smjestaj, opis, publika, odgovorni_id, autor_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')->execute([...$vals, $k['id']]);
                $id = (int)$pdo->lastInsertId();
                flash('Događaj je dodan.');
            } else {
                $pdo->prepare('UPDATE dogadjaji SET vrsta=?, naslov=?, datum_od=?, datum_do=?, vrijeme_od=?, vrijeme_do=?, mjesto=?, polazak=?, povratak=?, smjestaj=?, opis=?, publika=?, odgovorni_id=? WHERE id=?')->execute([...$vals, $id]);
                flash('Događaj je spremljen.');
            }
            if (!empty($_POST['obavijesti'])) {
                $nasl = ($akcija === 'dog_novi' ? 'Novi događaj: ' : 'Promjena događaja: ') . $naslov;
                $tek = datum_u_hr($od) . ($vod ? ' u ' . $vod : '') . ($t('mjesto') ? ', ' . $t('mjesto') : '') . ($t('opis') ? '. Napomena: ' . mb_substr((string)$t('opis'), 0, 100) : '');
                if (in_array('treneri', explode(',', $pub), true)) { obavijesti_treneri($pdo, 'dogadjaj', $nasl, $tek, (int)$k['id']); }
                if ($odg && $odg !== (int)$k['id']) { obavijesti_dodaj($pdo, 'osoblje', $odg, 'dogadjaj', 'Odgovoran si za: ' . $naslov, $tek); }
            }
            $vrati = 'admin-kalendar.php?mj=' . substr($od, 0, 7) . '&dan=' . $od;
            break;
        case 'dog_brisi':
            if (empty($_POST['potvrda'])) { $g = 'Označi potvrdu brisanja.'; break; }
            $pdo->prepare('DELETE FROM dogadjaji_odgovori WHERE dogadjaj_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM dogadjaji WHERE id = ?')->execute([$id]);
            flash('Događaj je obrisan.');
            break;
        case 'zad_novi': case 'zad_uredi':
            $naziv = trim((string)($_POST['naziv'] ?? ''));
            $ponav = ($_POST['ponavljanje'] ?? '') === 'jednokratno' ? 'jednokratno' : 'tjedno';
            $zk = in_array($_POST['za_koga'] ?? '', ['admin', 'trener', 'oboje'], true) ? $_POST['za_koga'] : 'admin';
            $dv = trim((string)($_POST['dan_u_tjednu'] ?? ''));
            if ($ponav === 'jednokratno') { $dv = (string)datum_iz_hr((string)($_POST['datum'] ?? '')); if ($dv === '') { $g = 'Za jednokratni zadatak upiši datum dd.mm.gggg.'; break; } }
            elseif (!in_array($dv, DANI_TJEDNA, true)) { $g = 'Odaberi dan u tjednu.'; break; }
            if ($naziv === '') { $g = 'Naziv zadatka je obavezan.'; break; }
            if ($akcija === 'zad_novi') { $pdo->prepare('INSERT INTO zadaci_osoblja (dan, naziv, ponavljanje, za_koga) VALUES (?,?,?,?)')->execute([$dv, $naziv, $ponav, $zk]); flash('Zadatak je dodan.'); }
            else { $pdo->prepare('UPDATE zadaci_osoblja SET dan=?, naziv=?, ponavljanje=?, za_koga=? WHERE id=?')->execute([$dv, $naziv, $ponav, $zk, $id]); flash('Zadatak je spremljen.'); }
            break;
        case 'zad_brisi':
            $pdo->prepare('DELETE FROM zadaci_odradeni WHERE zadatak_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM zadaci_osoblja WHERE id = ?')->execute([$id]);
            flash('Zadatak je obrisan.');
            break;
        case 'zad_kvacica':
            $dat = (string)($_POST['datum'] ?? '');
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $dat)) {
                $st = $pdo->prepare('SELECT COUNT(*) FROM zadaci_odradeni WHERE zadatak_id = ? AND datum = ? AND osoblje_id = ?');
                $st->execute([$id, $dat, $k['id']]);
                if ((int)$st->fetchColumn()) { $pdo->prepare('DELETE FROM zadaci_odradeni WHERE zadatak_id = ? AND datum = ? AND osoblje_id = ?')->execute([$id, $dat, $k['id']]); }
                else { $pdo->prepare('INSERT INTO zadaci_odradeni (zadatak_id, datum, osoblje_id) VALUES (?,?,?)')->execute([$id, $dat, $k['id']]); }
            }
            break;
    }
    if ($g) { flash($g, true); }
    preusmjeri($vrati);
}

/** Zadaci koji se pojavljuju na određeni dan. */
function zadaci_za_dan(PDO $pdo, string $datum): array
{
    $dw = DANI_TJEDNA[(int)date('N', strtotime($datum))];
    $st = $pdo->prepare("SELECT * FROM zadaci_osoblja WHERE (ponavljanje = 'tjedno' AND dan = ?) OR (ponavljanje = 'jednokratno' AND dan = ?) ORDER BY naziv");
    $st->execute([$dw, $datum]);
    return $st->fetchAll();
}

admin_zaglavlje('Kalendar', $k, 'admin-kalendar.php');
$hid = fn() => csrf_polje() . '<input type="hidden" name="tab" value="' . e($tab) . '"><input type="hidden" name="mj" value="' . e($mjesec) . '">' . ($dan ? '<input type="hidden" name="dan" value="' . e($dan) . '">' : '');
$treneri = $pdo->query('SELECT id, ime FROM osoblje WHERE aktivan = 1 AND (uloga_trener = 1 OR uloga_admin = 1) ORDER BY ime')->fetchAll();
?>
<div class="page-head"><div><h1>Kalendar</h1><div class="sub">Utakmice, događaji i zadaci osoblja</div></div></div>
<nav class="baza-tabs"><a href="?tab=kalendar"<?= $tab === 'kalendar' ? ' class="on"' : '' ?>>Kalendar</a><a href="?tab=zadaci"<?= $tab === 'zadaci' ? ' class="on"' : '' ?>>Zadaci osoblja</a></nav>

<?php if ($tab === 'zadaci'):
    $zad = $pdo->query('SELECT * FROM zadaci_osoblja ORDER BY ponavljanje, dan, naziv')->fetchAll();
    $ZK = ['admin' => 'Admin', 'trener' => 'Trener', 'oboje' => 'Admin i trener'];
    $zf = function (?array $z) use ($ZK) { $z = $z ?? ['ponavljanje' => 'tjedno', 'za_koga' => 'admin']; ob_start(); ?>
      <div class="dva"><label>Naziv<input type="text" name="naziv" value="<?= e((string)($z['naziv'] ?? '')) ?>" required></label>
      <label>Ponavljanje<select name="ponavljanje"><option value="tjedno"<?= $z['ponavljanje'] === 'tjedno' ? ' selected' : '' ?>>Svaki tjedan</option><option value="jednokratno"<?= $z['ponavljanje'] === 'jednokratno' ? ' selected' : '' ?>>Jednokratno</option></select></label>
      <label>Dan u tjednu (tjedni zadatak)<select name="dan_u_tjednu"><option value="">—</option><?php foreach (DANI_TJEDNA as $d): ?><option<?= ($z['ponavljanje'] === 'tjedno' && ($z['dan'] ?? '') === $d) ? ' selected' : '' ?>><?= $d ?></option><?php endforeach; ?></select></label>
      <label>Datum (jednokratni zadatak)<input type="text" name="datum" value="<?= $z['ponavljanje'] === 'jednokratno' ? e(datum_u_hr($z['dan'] ?? '')) : '' ?>" placeholder="dd.mm.gggg"></label>
      <label>Za koga<select name="za_koga"><?php foreach ($ZK as $v => $n): ?><option value="<?= $v ?>"<?= $z['za_koga'] === $v ? ' selected' : '' ?>><?= $n ?></option><?php endforeach; ?></select></label></div>
    <?php return ob_get_clean(); };
?>
<p class="muted">Podsjetnici za admina i trenere; pojavljuju se u kalendaru na odgovarajući dan s kvačicom.</p>
<table class="tbl"><tr><th>Zadatak</th><th>Kada</th><th>Za koga</th><th></th></tr>
<?php foreach ($zad as $z): ?>
  <tr><td><strong><?= e($z['naziv']) ?></strong></td><td><?= $z['ponavljanje'] === 'tjedno' ? 'Svaki ' . e(mb_strtolower($z['dan'])) : e(datum_u_hr($z['dan'])) ?></td><td><?= e($ZK[$z['za_koga']] ?? $z['za_koga']) ?></td>
    <td><details class="uredi"><summary>Uredi</summary>
      <form method="post" class="forma"><?= $hid() ?><input type="hidden" name="id" value="<?= (int)$z['id'] ?>"><?= $zf($z) ?><button class="btn sm" name="akcija" value="zad_uredi" type="submit">Spremi</button></form>
      <form method="post"><?= $hid() ?><input type="hidden" name="id" value="<?= (int)$z['id'] ?>"><button class="btn sm crv" name="akcija" value="zad_brisi" type="submit">Obriši</button></form></details></td></tr>
<?php endforeach; ?></table>
<form method="post" class="forma"><?= $hid() ?><h2>Novi zadatak</h2><?= $zf(null) ?><button class="btn" name="akcija" value="zad_novi" type="submit">Dodaj zadatak</button></form>

<?php else:
    [$gY, $gM] = array_map('intval', explode('-', $mjesec));
    $prvi = mktime(0, 0, 0, $gM, 1, $gY);
    $dana = (int)date('t', $prvi);
    $pocetak = (int)date('N', $prvi);
    $od = sprintf('%04d-%02d-01', $gY, $gM); $do = sprintf('%04d-%02d-%02d', $gY, $gM, $dana);
    $prev = date('Y-m', strtotime('-1 month', $prvi)); $next = date('Y-m', strtotime('+1 month', $prvi));

    $dog = $pdo->prepare('SELECT * FROM dogadjaji WHERE datum_od <= ? AND COALESCE(datum_do, datum_od) >= ? ORDER BY datum_od, vrijeme_od');
    $dog->execute([$do, $od]); $dogRed = $dog->fetchAll();
    $ut = $pdo->prepare('SELECT u.*, l.naziv AS liga, p.naziv AS protivnik FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id WHERE u.datum BETWEEN ? AND ? ORDER BY u.datum, u.vrijeme');
    $ut->execute([$od, $do]); $utRed = $ut->fetchAll();
    $tockice = [];
    foreach ($dogRed as $d) { for ($x = $d['datum_od']; $x <= ($d['datum_do'] ?: $d['datum_od']); $x = date('Y-m-d', strtotime("$x +1 day"))) { $tockice[$x]['d'] = 1; } }
    foreach ($utRed as $u) { $tockice[$u['datum']]['u'] = 1; }
    for ($i = 1; $i <= $dana; $i++) { $dd = sprintf('%04d-%02d-%02d', $gY, $gM, $i); if (zadaci_za_dan($pdo, $dd)) { $tockice[$dd]['z'] = 1; } }
?>
<div class="kal-2"><div class="kal-l">
<div class="filtri"><a class="btn sm sv" href="?mj=<?= $prev ?>">‹</a> <strong style="margin:0 10px"><?= e(MJ_HR[$gM] . ' ' . $gY) ?></strong> <a class="btn sm sv" href="?mj=<?= $next ?>">›</a> <a class="btn sm sv" href="?mj=<?= date('Y-m') ?>&amp;dan=<?= $danas ?>">Danas</a></div>
<div class="kal">
  <?php foreach (['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned'] as $h): ?><div class="kh"><?= $h ?></div><?php endforeach; ?>
  <?php for ($i = 1; $i < $pocetak; $i++): ?><div></div><?php endfor; ?>
  <?php for ($i = 1; $i <= $dana; $i++): $dd = sprintf('%04d-%02d-%02d', $gY, $gM, $i); $tk = $tockice[$dd] ?? []; ?>
    <a class="kd<?= $dd === $danas ? ' danas' : '' ?><?= $dd === $dan ? ' odabran' : '' ?>" href="?mj=<?= e($mjesec) ?>&amp;dan=<?= $dd ?>"><span><?= $i ?></span>
      <i><?= !empty($tk['u']) ? '<b class="t-u"></b>' : '' ?><?= !empty($tk['d']) ? '<b class="t-d"></b>' : '' ?><?= !empty($tk['z']) ? '<b class="t-z"></b>' : '' ?></i></a>
  <?php endfor; ?>
</div>
<p class="muted cal-leg"><b class="t-u"></b> utakmice &nbsp; <b class="t-d"></b> događaji &nbsp; <b class="t-z"></b> zadaci osoblja</p>
</div><div class="kal-r">
<?php if ($dan):
    [$yy, $mm, $ddn] = array_map('intval', explode('-', $dan));
    $dUt = array_filter($utRed, fn($u) => $u['datum'] === $dan);
    if (substr($dan, 0, 7) !== $mjesec) { $s = $pdo->prepare('SELECT u.*, l.naziv AS liga, p.naziv AS protivnik FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id WHERE u.datum = ?'); $s->execute([$dan]); $dUt = $s->fetchAll(); }
    $s = $pdo->prepare('SELECT * FROM dogadjaji WHERE datum_od <= ? AND COALESCE(datum_do, datum_od) >= ? ORDER BY vrijeme_od'); $s->execute([$dan, $dan]); $dDog = $s->fetchAll();
    $dZad = zadaci_za_dan($pdo, $dan);
    $s = $pdo->prepare('SELECT zadatak_id FROM zadaci_odradeni WHERE datum = ?'); $s->execute([$dan]);
    $odr = array_map('intval', $s->fetchAll(PDO::FETCH_COLUMN));
    $trenGr = $pdo->prepare('SELECT r.vrijeme_od, r.vrijeme_do, g.naziv FROM raspored_treninga r JOIN trening_grupe g ON g.id = r.grupa_id WHERE r.dan_tjedna = ? ORDER BY r.vrijeme_od');
    try { $trenGr->execute([(int)date('N', strtotime($dan))]); $dTr = $trenGr->fetchAll(); } catch (Throwable $e) { $dTr = []; }
?>
<h2 class="dan"><?= e(DANI_TJEDNA[(int)date('N', strtotime($dan))]) ?>, <?= e(datum_u_hr($dan)) ?></h2>
<?php if ($dUt): ?><h3>Utakmice</h3><ul><?php foreach ($dUt as $u): ?><li><strong><?= e($u['liga']) ?></strong> · <?= (int)$u['kolo'] ?>. kolo · <?= $u['doma'] ? 'Falcons – ' . e($u['protivnik']) : e($u['protivnik']) . ' – Falcons' ?> · <?= $u['potvrdjeno'] ? e((string)$u['vrijeme']) : 'termin nije potvrđen' ?><?= $u['nasi'] !== null ? ' · ' . (int)$u['nasi'] . ' : ' . (int)$u['njihovi'] : '' ?> <a href="admin-klub.php?tab=natjecanja&amp;liga=<?= (int)$u['liga_id'] ?>">uredi</a></li><?php endforeach; ?></ul><?php endif; ?>
<?php if ($dTr): ?><h3>Treninzi</h3><ul><?php foreach ($dTr as $r): ?><li><?= e($r['vrijeme_od'] . '–' . $r['vrijeme_do']) ?> · <?= e($r['naziv']) ?></li><?php endforeach; ?></ul><?php endif; ?>
<?php if ($dZad): ?><h3>Zadaci osoblja</h3>
  <?php foreach ($dZad as $z): $ok = in_array((int)$z['id'], $odr, true); ?>
  <form method="post" style="margin:4px 0"><?= $hid() ?><input type="hidden" name="id" value="<?= (int)$z['id'] ?>"><input type="hidden" name="datum" value="<?= e($dan) ?>">
    <button class="btn sm<?= $ok ? '' : ' sv' ?>" name="akcija" value="zad_kvacica" type="submit"><?= $ok ? '✓' : '○' ?></button> <?= e($z['naziv']) ?> <span class="muted">(<?= e(['admin' => 'Admin', 'trener' => 'Trener', 'oboje' => 'Admin i trener'][$z['za_koga']]) ?>)</span></form>
  <?php endforeach; endif; ?>
<?php if ($dDog): ?><h3>Događaji</h3>
  <?php foreach ($dDog as $d): $pubD = $d['publika'] ? explode(',', $d['publika']) : []; ?>
  <div class="card"><strong><?= e($d['naslov']) ?></strong> <span class="tag"><?= e(VRSTE_DOG[$d['vrsta']] ?? $d['vrsta']) ?></span>
    <div class="muted"><?= e(datum_u_hr($d['datum_od'])) ?><?= $d['datum_do'] ? '–' . e(datum_u_hr($d['datum_do'])) : '' ?><?= $d['vrijeme_od'] ? ' · ' . e($d['vrijeme_od']) . ($d['vrijeme_do'] ? '–' . e($d['vrijeme_do']) : '') : '' ?><?= $d['mjesto'] ? ' · ' . e($d['mjesto']) : '' ?></div>
    <?php if ($pubD): ?><div class="muted">Za: <?= e(implode(', ', array_map(fn($p) => PUBLIKA[$p] ?? $p, $pubD))) ?></div><?php endif; ?>
    <?php foreach (['polazak' => 'Polazak', 'povratak' => 'Povratak', 'smjestaj' => 'Smještaj'] as $f => $n): if ($d[$f]): ?><div><?= $n ?>: <?= e($d[$f]) ?></div><?php endif; endforeach; ?>
    <?php if ($d['opis']): ?><div><?= nl2br(e($d['opis'])) ?></div><?php endif; ?>
    <details class="uredi"><summary>Uredi</summary>
      <?php $f = $d; include __DIR__ . '/lib/forma-dogadjaj.php'; ?>
      <form method="post" class="forma"><?= $hid() ?><input type="hidden" name="id" value="<?= (int)$d['id'] ?>"><label class="kv"><input type="checkbox" name="potvrda" value="1"> Potvrđujem brisanje</label> <button class="btn sm crv" name="akcija" value="dog_brisi" type="submit">Obriši događaj</button></form>
    </details></div>
  <?php endforeach; endif; ?>
<?php if (!$dUt && !$dTr && !$dZad && !$dDog): ?><div class="card muted">Nema ničega za ovaj dan.</div><?php endif; ?>
<?php endif; ?>

<details class="uredi" <?= $dan ? '' : 'open' ?>><summary>+ Novi događaj</summary>
  <?php $f = ['id' => 0, 'vrsta' => 'dogadjaj', 'datum_od' => $dan ?: $danas]; include __DIR__ . '/lib/forma-dogadjaj.php'; ?>
</details>
</div></div>
<?php endif; ?>
<?php podnozje(); ?>
