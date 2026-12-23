<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';
require __DIR__ . '/lib/falcoini.php';
require __DIR__ . '/lib/obavijesti.php';
require_once __DIR__ . '/lib/app.php';

$k = trazi_admina();
$pdo = db();
$tabovi = ['stanje' => 'Stanje i ljestvica', 'pravila' => 'Pravila bodovanja', 'izazovi' => 'Tjedni izazovi', 'radovi' => 'Predani radovi'];
$tab = array_key_exists($_GET['tab'] ?? '', $tabovi) ? $_GET['tab'] : 'stanje';
const VRSTE_IZ = ['dolasci' => 'Dolasci na treninge', 'video' => 'Video izazov', 'foto' => 'Fotografija'];
const PUB_IZ = ['selekcija' => 'Selekcija', 'skola' => 'Škole košarke'];

function ponedjeljak(string $d): string { return date('Y-m-d', strtotime('monday this week', strtotime($d))); }

$akcija = post_akcija();
if ($akcija !== null) {
    $vrati = 'admin-myfalko.php?tab=' . urlencode((string)($_POST['tab'] ?? 'stanje')) . (!empty($_POST['pub']) ? '&pub=' . urlencode((string)$_POST['pub']) : '');
    $id = (int)($_POST['id'] ?? 0);
    $g = null;
    $iznos = fn(string $f) => round(max(0, (float)str_replace(',', '.', (string)($_POST[$f] ?? '0'))), 2);
    switch ($akcija) {
        case 'qr_dodijeli':
            $tid = (int)($_POST['termin'] ?? 0); $iz = $iznos('iznos');
            $q = $pdo->prepare("SELECT * FROM qr_termini WHERE id = ? AND tip = 'dogadjaj' AND dodijeljeno IS NULL"); $q->execute([$tid]); $t = $q->fetch();
            if (!$t || $iz <= 0) { $g = 'Upiši iznos veći od 0.'; break; }
            $sk = $pdo->prepare('SELECT clanica_id FROM qr_skenirano WHERE termin_id = ?'); $sk->execute([$tid]);
            foreach ($sk->fetchAll(PDO::FETCH_COLUMN) as $cid) {
                if (flc_dodaj($pdo, (int)$cid, $iz, $t['naziv'], 'qr', (string)$tid)) { obavijest_obitelji($pdo, (int)$cid, '', 'falcoini', 'Dobila si +' . flc($iz), $t['naziv']); }
            }
            $pdo->prepare('UPDATE qr_termini SET dodijeljeno = ? WHERE id = ?')->execute([$iz, $tid]);
            break;
        case 'pravilo_spremi':
            $naziv = trim((string)($_POST['naziv'] ?? ''));
            if ($naziv === '') { $g = 'Naziv pravila je obavezan.'; break; }
            $kljuc = trim((string)($_POST['kljuc'] ?? ''));
            if ($kljuc === '') { $kljuc = 'pr_' . substr(md5($naziv . microtime()), 0, 8); $pdo->prepare('INSERT INTO falcoini_pravila (kljuc, naziv, iznos) VALUES (?,?,?)')->execute([$kljuc, $naziv, $iznos('iznos')]); flash('Pravilo je dodano.'); }
            else { $pdo->prepare('UPDATE falcoini_pravila SET naziv=?, iznos=? WHERE kljuc=?')->execute([$naziv, $iznos('iznos'), $kljuc]); flash('Pravilo je spremljeno.'); }
            break;
        case 'pravilo_brisi':
            $kl = (string)($_POST['kljuc'] ?? '');
            if (isset(FLC_PRAVILA_ZADANO[$kl])) { $g = 'Osnovna pravila se ne brišu, samo mijenjaju.'; break; }
            $pdo->prepare('DELETE FROM falcoini_pravila WHERE kljuc = ?')->execute([$kl]);
            flash('Pravilo je obrisano.');
            break;
        case 'flc_rucno':
            $cid = (int)($_POST['clanica'] ?? 0);
            $v = round((float)str_replace(',', '.', (string)($_POST['iznos'] ?? '0')), 2);
            $razlog = trim((string)($_POST['razlog'] ?? ''));
            $oduzmi = ($_POST['smjer'] ?? '') === 'oduzmi';
            if (!$cid || $v <= 0) { $g = 'Odaberi članicu i upiši iznos veći od nule.'; break; }
            if ($oduzmi && $razlog === '') { $g = 'Oduzimanje traži razlog.'; break; }
            if (!flc_dodaj($pdo, $cid, $oduzmi ? -$v : $v, $razlog ?: 'Ručna dodjela (admin)', 'rucno')) { $g = 'Stanje ne može biti negativno.'; break; }
            flash($oduzmi ? 'Oduzeto.' : 'Dodijeljeno.');
            break;
        case 'iz_spremi':
            $pub = array_key_exists($_POST['pub'] ?? '', PUB_IZ) ? $_POST['pub'] : 'selekcija';
            $od = datum_iz_hr((string)($_POST['tjedan'] ?? ''));
            $vrsta = array_key_exists($_POST['vrsta'] ?? '', VRSTE_IZ) ? $_POST['vrsta'] : 'dolasci';
            $naslov = trim((string)($_POST['naslov'] ?? ''));
            if (!$od || $naslov === '') { $g = 'Upiši naslov i valjan datum tjedna (dd.mm.gggg).'; break; }
            $od = ponedjeljak($od);
            $trn = $vrsta === 'dolasci' ? max(1, min(7, (int)($_POST['treninga'] ?? 3))) : null;
            $publike = !empty($_POST['oba']) ? array_keys(PUB_IZ) : [$pub];
            foreach ($publike as $p) {
                $st = $pdo->prepare('SELECT id FROM izazovi WHERE publika = ? AND tjedan_od = ?'); $st->execute([$p, $od]);
                $ex = $st->fetchColumn();
                $vals = [$vrsta, $naslov, trim((string)($_POST['opis'] ?? '')) ?: null, $iznos('nagrada'), $trn];
                if ($ex) { $pdo->prepare('UPDATE izazovi SET vrsta=?, naslov=?, opis=?, nagrada=?, treninga=? WHERE id=?')->execute([...$vals, $ex]); }
                else { $pdo->prepare('INSERT INTO izazovi (vrsta, naslov, opis, nagrada, treninga, publika, tjedan_od) VALUES (?,?,?,?,?,?,?)')->execute([...$vals, $p, $od]); }
            }
            flash('Izazov je spremljen.');
            break;
        case 'iz_brisi':
            $pdo->prepare('DELETE FROM izazovi_sudionice WHERE izazov_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM izazovi WHERE id = ?')->execute([$id]);
            flash('Izazov je obrisan.');
            break;
        case 'rad_odobri': case 'rad_odbij':
            $st = $pdo->prepare('SELECT s.*, i.nagrada, i.naslov FROM izazovi_sudionice s JOIN izazovi i ON i.id = s.izazov_id WHERE s.izazov_id = ? AND s.clanica_id = ?');
            $st->execute([$id, (int)$_POST['clanica']]);
            $s = $st->fetch();
            if (!$s) { break; }
            if ($s['status'] !== 'ceka') { $g = 'O ovom radu je već odlučeno (' . $s['status'] . ').'; break; }
            $odobreno = $akcija === 'rad_odobri';
            $pdo->prepare('UPDATE izazovi_sudionice SET status=?, odlucio_tip=?, odlucio_id=?, odluceno=? WHERE izazov_id=? AND clanica_id=?')
                ->execute([$odobreno ? 'odobreno' : 'odbijeno', 'osoblje', $k['id'], date('Y-m-d H:i:s'), $id, $s['clanica_id']]);
            if ($odobreno && (float)$s['nagrada'] > 0) { flc_dodaj($pdo, (int)$s['clanica_id'], (float)$s['nagrada'], 'Tjedni izazov: ' . $s['naslov'], 'izazov', (string)$id); }
            flash($odobreno ? 'Odobreno, nagrada je isplaćena.' : 'Odbijeno, izazov je zaključan za tu igračicu.');
            break;
    }
    if ($g) { flash($g, true); }
    preusmjeri($vrati);
}

admin_zaglavlje('MyFalko', $k, 'admin-myfalko.php');
$hid = fn(string $extra = '') => csrf_polje() . '<input type="hidden" name="tab" value="' . e($tab) . '">' . $extra;
?>
<div class="page-head"><div><h1>MyFalko</h1></div></div>
<nav class="anav baza-tabs"><?php foreach ($tabovi as $t => $n): ?><a href="?tab=<?= $t ?>"<?= $tab === $t ? ' class="on"' : '' ?>><?= $n ?></a><?php endforeach; ?></nav>

<?php if ($tab === 'pravila'): $pr = flc_pravila($pdo); ?>
<p class="muted">1 FLC = 1 €. Tjedni i mjesečni bonus dodjeljuje se automatski na kraju razdoblja (dnevni posao u sloju aplikacije); svaki izostanak prekida niz.</p>
<table class="tbl"><tr><th>Pravilo</th><th>Iznos (FLC)</th><th></th></tr>
<?php foreach ($pr as $p): ?>
<tr><td colspan="3"><form method="post" class="forma" style="display:flex;gap:8px;align-items:end"><?= $hid() ?><input type="hidden" name="kljuc" value="<?= e($p['kljuc']) ?>">
  <label style="flex:1">Naziv<input type="text" name="naziv" value="<?= e($p['naziv']) ?>"></label>
  <label>Iznos<input type="text" name="iznos" size="6" value="<?= e(number_format((float)$p['iznos'], 2, ',', '')) ?>"></label>
  <button class="btn sm" name="akcija" value="pravilo_spremi" type="submit">Spremi</button>
  <?php if (!isset(FLC_PRAVILA_ZADANO[$p['kljuc']])): ?><button class="btn sm crv" name="akcija" value="pravilo_brisi" type="submit">Obriši</button><?php endif; ?></form></td></tr>
<?php endforeach; ?></table>
<form method="post" class="forma"><?= $hid() ?><h2>Novo pravilo</h2><div class="dva"><label>Naziv<input type="text" name="naziv" required></label><label>Iznos (FLC)<input type="text" name="iznos" value="0,00"></label></div>
  <button class="btn" name="akcija" value="pravilo_spremi" type="submit">Dodaj pravilo</button></form>

<?php elseif ($tab === 'izazovi'):
    $pub = array_key_exists($_GET['pub'] ?? '', PUB_IZ) ? $_GET['pub'] : 'selekcija';
    $tj = [];
    $pon = ponedjeljak(date('Y-m-d'));
    for ($i = 0; $i < 6; $i++) { $tj[] = date('Y-m-d', strtotime("$pon +$i week")); }
    $st = $pdo->prepare('SELECT i.*, (SELECT COUNT(*) FROM izazovi_sudionice s WHERE s.izazov_id = i.id) AS prikljuceno FROM izazovi i WHERE i.publika = ? AND i.tjedan_od >= ? ORDER BY i.tjedan_od');
    $st->execute([$pub, $pon]);
    $po = []; foreach ($st->fetchAll() as $r) { $po[$r['tjedan_od']] = $r; }
?>
<div class="filtri"><?php foreach (PUB_IZ as $v => $n): ?><a class="btn sm<?= $pub === $v ? '' : ' sv' ?>" href="?tab=izazovi&amp;pub=<?= $v ?>"><?= $n ?></a> <?php endforeach; ?></div>
<p class="muted">Izazov se otkriva u ponedjeljak u 00:01, traje do nedjelje u 12:00. Idući tjedan treba biti planiran najkasnije u nedjelju do 12:00.</p>
<?php if (!isset($po[$tj[1]])): ?><p class="poruka err">Izazov za idući tjedan (<?= e(datum_u_hr($tj[1])) ?>) još nije planiran za: <?= e(PUB_IZ[$pub]) ?>.</p><?php endif; ?>
<?php foreach ($tj as $i => $t): $iz = $po[$t] ?? null; $kraj = date('Y-m-d', strtotime("$t +6 day")); ?>
  <div class="card"><strong><?= e(datum_u_hr($t)) ?> – <?= e(datum_u_hr($kraj)) ?></strong> <?= $i === 0 ? '<span class="tag">Aktivan tjedan</span>' : '' ?>
    <?php if ($iz): ?><div><?= e($iz['naslov']) ?> · <?= e(VRSTE_IZ[$iz['vrsta']]) ?> · nagrada <?= e(flc((float)$iz['nagrada'])) ?><?= $iz['treninga'] ? ' · ' . (int)$iz['treninga'] . ' ' . e(brg((int)$iz['treninga'], 'trening', 'treninga', 'treninga')) : '' ?> · priključeno <?= (int)$iz['prikljuceno'] ?></div><?php else: ?><div class="muted">Nije planiran</div><?php endif; ?>
    <details class="uredi"><summary><?= $iz ? 'Uredi' : 'Planiraj' ?></summary>
      <form method="post" class="forma"><?= $hid('<input type="hidden" name="pub" value="' . e($pub) . '"><input type="hidden" name="tjedan" value="' . e(datum_u_hr($t)) . '">') ?>
        <div class="dva"><label>Vrsta<select name="vrsta"><?php foreach (VRSTE_IZ as $v => $n): ?><option value="<?= $v ?>"<?= ($iz['vrsta'] ?? '') === $v ? ' selected' : '' ?>><?= $n ?></option><?php endforeach; ?></select></label>
        <label>Naslov<input type="text" name="naslov" value="<?= e((string)($iz['naslov'] ?? '')) ?>" required></label>
        <label>Nagrada (FLC)<input type="text" name="nagrada" value="<?= e(number_format((float)($iz['nagrada'] ?? 0), 2, ',', '')) ?>"></label>
        <label>Broj treninga (dolasci)<input type="number" name="treninga" min="1" max="7" value="<?= (int)($iz['treninga'] ?? 3) ?>"></label></div>
        <label>Opis<input type="text" name="opis" maxlength="400" value="<?= e((string)($iz['opis'] ?? '')) ?>"></label>
        <div class="kvacice"><label><input type="checkbox" name="oba" value="1"> Isti izazov za Selekciju i Škole košarke</label></div>
        <button class="btn sm" name="akcija" value="iz_spremi" type="submit">Spremi</button></form>
      <?php if ($iz): ?><form method="post"><?= $hid('<input type="hidden" name="pub" value="' . e($pub) . '"><input type="hidden" name="id" value="' . (int)$iz['id'] . '">') ?><button class="btn sm crv" name="akcija" value="iz_brisi" type="submit">Obriši izazov</button></form><?php endif; ?></details></div>
<?php endforeach; ?>

<?php elseif ($tab === 'radovi'):
    $rad = $pdo->query("SELECT s.*, i.naslov, i.vrsta, i.tjedan_od, i.nagrada, c.ime, c.prezime FROM izazovi_sudionice s JOIN izazovi i ON i.id = s.izazov_id JOIN clanice c ON c.id = s.clanica_id WHERE i.vrsta IN ('video','foto') ORDER BY (s.status = 'ceka') DESC, i.tjedan_od DESC, c.prezime")->fetchAll();
    $ST = ['ceka' => 'Čeka odobrenje', 'odobreno' => 'Odobreno', 'odbijeno' => 'Odbijeno', 'u tijeku' => 'U tijeku'];
?>
<p class="muted">Radovi se brišu 14 dana nakon predaje. Odluku može donijeti admin ili trener; vrijedi ona koja je prva (kasnija se ignorira).</p>
<?php if (!$rad): ?><div class="card muted">Nema predanih radova.</div><?php else: ?>
<table class="tbl"><tr><th>Tjedan</th><th>Igračica</th><th>Izazov</th><th>Rad</th><th>Status</th><th></th></tr>
<?php foreach ($rad as $r): ?>
<tr><td><?= e(datum_u_hr($r['tjedan_od'])) ?></td><td><?= e($r['prezime'] . ' ' . $r['ime']) ?></td><td><?= e($r['naslov']) ?> <span class="muted">(<?= e(VRSTE_IZ[$r['vrsta']]) ?>)</span></td>
  <td><?= $r['rad'] ? '<a href="' . e($r['rad']) . '">preuzmi</a>' : '—' ?></td><td><span class="tag<?= $r['status'] === 'odbijeno' ? ' nije' : '' ?>"><?= e($ST[$r['status']] ?? $r['status']) ?></span></td>
  <td><?php if ($r['status'] === 'ceka'): ?><form method="post" style="display:flex;gap:6px"><?= $hid('<input type="hidden" name="id" value="' . (int)$r['izazov_id'] . '"><input type="hidden" name="clanica" value="' . (int)$r['clanica_id'] . '">') ?>
    <button class="btn sm" name="akcija" value="rad_odobri" type="submit">Odobri</button><button class="btn sm crv" name="akcija" value="rad_odbij" type="submit">Odbij</button></form><?php endif; ?></td></tr>
<?php endforeach; ?></table><?php endif; ?>

<?php else:
    $rows = $pdo->query('SELECT c.id, c.ime, c.prezime, COALESCE(SUM(f.iznos),0) AS stanje FROM clanice c LEFT JOIN falcoini f ON f.clanica_id = c.id WHERE c.aktivna = 1 GROUP BY c.id, c.ime, c.prezime ORDER BY stanje DESC, c.prezime')->fetchAll();
    $povijest = $pdo->query('SELECT f.*, c.ime, c.prezime FROM falcoini f JOIN clanice c ON c.id = f.clanica_id ORDER BY f.id DESC LIMIT 20')->fetchAll();
?>
<div class="fal-3"><div class="fal-c"><form method="post" class="forma"><?= $hid() ?><h2>Ručna dodjela / oduzimanje</h2>
  <div class="dva"><label>Članica<select name="clanica"><option value="0">— odaberi —</option><?php foreach ($rows as $r): ?><option value="<?= (int)$r['id'] ?>"><?= e($r['prezime'] . ' ' . $r['ime'] . ' (' . flc((float)$r['stanje']) . ')') ?></option><?php endforeach; ?></select></label>
  <label>Iznos (FLC)<input type="text" name="iznos"></label>
  <label>Radnja<select name="smjer"><option value="dodaj">Dodijeli</option><option value="oduzmi">Oduzmi (traži razlog)</option></select></label>
  <label>Razlog<input type="text" name="razlog"></label></div>
  <button class="btn" name="akcija" value="flc_rucno" type="submit">Spremi</button></form>
<h2 class="dan" style="margin-top:18px">Dolasci na događaje (QR)</h2>
<?php $qd = $pdo->query("SELECT t.*, (SELECT COUNT(*) FROM qr_skenirano s WHERE s.termin_id = t.id) AS n FROM qr_termini t WHERE t.tip = 'dogadjaj' ORDER BY t.id DESC LIMIT 10")->fetchAll();
if (!$qd): ?><div class="meta">Nema događaja. Trener ih stvara u Opcije → Kreiranje QR koda.</div><?php endif; foreach ($qd as $d): ?>
<form method="post" class="forma" style="margin-bottom:10px"><?= $hid() ?><input type="hidden" name="termin" value="<?= (int)$d['id'] ?>"><div class="row spread"><b><?= e($d['naziv']) ?></b><span class="meta"><?= e(date('d.m.', strtotime($d['kreirano']))) ?> · skenirano <?= (int)$d['n'] ?></span></div>
<?php if ($d['dodijeljeno'] !== null): ?><div class="meta">Dodijeljeno svima: <?= e(flc((float)$d['dodijeljeno'])) ?></div><?php else: ?><div class="dva"><label>Iznos (FLC)<input type="text" name="iznos"></label><button class="btn sm" name="akcija" value="qr_dodijeli" type="submit">Dodijeli svima</button></div><?php endif; ?></form><?php endforeach; ?>
</div><div class="fal-c"><h2 class="dan">Ljestvica</h2>
<div class="fal-sk"><table class="tbl"><tr><th>#</th><th>Članica</th><th>Stanje</th></tr><?php foreach ($rows as $i => $r): ?><tr><td><?= $i + 1 ?></td><td><a href="admin-clanica.php?id=<?= (int)$r['id'] ?>&amp;tab=ostalo"><?= e($r['prezime'] . ' ' . $r['ime']) ?></a></td><td><?= e(flc((float)$r['stanje'])) ?></td></tr><?php endforeach; ?></table></div></div><div class="fal-c">
<h2 class="dan">Zadnjih 20 zapisa</h2>
<div class="fal-sk"><table class="tbl"><?php foreach ($povijest as $p): ?><tr><td><?= e(date('d.m. H:i', strtotime($p['kreirano']))) ?></td><td><?= e($p['prezime'] . ' ' . $p['ime']) ?></td><td><?= e($p['razlog']) ?></td><td><strong style="color:<?= $p['iznos'] < 0 ? 'var(--crvena)' : '#2e9e5b' ?>"><?= e(flc((float)$p['iznos'])) ?></strong></td></tr><?php endforeach; ?></table></div></div></div>
<?php endif; ?>
<?php podnozje(); ?>
