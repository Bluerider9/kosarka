<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';
require __DIR__ . '/lib/clanarine.php';
require_once __DIR__ . '/lib/obavijesti.php';

$k = trazi_admina();
$pdo = db();
$sezona = sezona_pocetak();
$tabovi = ['momcadi' => 'Momčadi', 'dvorane' => 'Dvorane', 'protivnici' => 'Protivnici', 'natjecanja' => 'Natjecanja'];
$tab = array_key_exists($_GET['tab'] ?? '', $tabovi) ? $_GET['tab'] : 'momcadi';

function godiste_raspon(array $m, int $sezona): string
{
    $s = $m['najstarije_godiste_dob'] !== null ? $sezona - (int)$m['najstarije_godiste_dob'] : null;
    $mj = $m['najmlade_godiste_dob'] !== null ? $sezona - (int)$m['najmlade_godiste_dob'] : null;
    if ($s && $mj) { return "$s. i mlađe, najkasnije $mj."; }
    if ($s) { return "$s. i mlađe"; }
    if ($mj) { return "$mj. i starije"; }
    return 'bez ograničenja';
}

function smije_igrati_broj(PDO $pdo, array $m, int $sezona): int
{
    $q = 'SELECT COUNT(*) FROM clanice WHERE aktivna = 1 AND godiste IS NOT NULL';
    $p = [];
    if ($m['najstarije_godiste_dob'] !== null) { $q .= ' AND godiste >= ?'; $p[] = $sezona - (int)$m['najstarije_godiste_dob']; }
    if ($m['najmlade_godiste_dob'] !== null) { $q .= ' AND godiste <= ?'; $p[] = $sezona - (int)$m['najmlade_godiste_dob']; }
    $st = $pdo->prepare($q);
    $st->execute($p);
    return (int)$st->fetchColumn();
}

$akcija = post_akcija();
if ($akcija !== null) {
    $vrati = 'admin-klub.php?tab=' . urlencode((string)($_POST['tab'] ?? 'momcadi')) . (!empty($_POST['liga']) ? '&liga=' . (int)$_POST['liga'] : '');
    $naziv = trim((string)($_POST['naziv'] ?? ''));
    $id = (int)($_POST['id'] ?? 0);
    $g = null;
    $dob = fn(string $f) => ($_POST[$f] ?? '') === '' ? null : max(5, min(60, (int)$_POST[$f]));

    switch ($akcija) {
        case 'momcad_nova': case 'momcad_uredi':
            if ($naziv === '' || mb_strlen($naziv) > 60) { $g = 'Naziv momčadi je obavezan.'; break; }
            $a = $dob('najstarije'); $b = $dob('najmlade');
            if ($akcija === 'momcad_nova') { $pdo->prepare('INSERT INTO momcadi (naziv, najstarije_godiste_dob, najmlade_godiste_dob) VALUES (?,?,?)')->execute([$naziv, $a, $b]); flash('Momčad je dodana.'); }
            else { $pdo->prepare('UPDATE momcadi SET naziv=?, najstarije_godiste_dob=?, najmlade_godiste_dob=? WHERE id=?')->execute([$naziv, $a, $b, $id]); flash('Momčad je spremljena.'); }
            if ($akcija === 'momcad_uredi') {
                $pdo->prepare('DELETE FROM osoblje_momcadi WHERE momcad_id = ?')->execute([$id]);
                foreach (array_map('intval', (array)($_POST['treneri'] ?? [])) as $o) { $pdo->prepare('INSERT INTO osoblje_momcadi (osoblje_id, momcad_id) VALUES (?,?)')->execute([$o, $id]); }
            }
            break;
        case 'momcad_brisi':
            if (empty($_POST['potvrda'])) { $g = 'Označi potvrdu brisanja.'; break; }
            $st = $pdo->prepare('SELECT COUNT(*) FROM lige WHERE momcad_id = ?'); $st->execute([$id]);
            if ((int)$st->fetchColumn()) { $g = 'Momčad ima natjecanja; prvo ih makni ili premjesti.'; break; }
            $pdo->prepare('DELETE FROM osoblje_momcadi WHERE momcad_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM clanice_momcadi WHERE momcad_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM momcadi WHERE id = ?')->execute([$id]);
            flash('Momčad je obrisana.');
            break;
        case 'dvorana_nova': case 'dvorana_uredi':
            if ($naziv === '') { $g = 'Naziv dvorane je obavezan.'; break; }
            $cijena = ($_POST['cijena'] ?? '') === '' ? null : max(0, (float)str_replace(',', '.', (string)$_POST['cijena']));
            $pid = (int)($_POST['protivnik_id'] ?? 0) ?: null;
            $vals = [$naziv, trim((string)($_POST['vrsta'] ?? '')) ?: null, trim((string)($_POST['adresa'] ?? '')) ?: null, $cijena, trim((string)($_POST['kontakt'] ?? '')) ?: null, $pid];
            if ($akcija === 'dvorana_nova') { $pdo->prepare('INSERT INTO dvorane (naziv, vrsta, adresa, cijena_sat, kontakt, protivnik_id) VALUES (?,?,?,?,?,?)')->execute($vals); flash('Dvorana je dodana.'); }
            else { $pdo->prepare('UPDATE dvorane SET naziv=?, vrsta=?, adresa=?, cijena_sat=?, kontakt=?, protivnik_id=? WHERE id=?')->execute([...$vals, $id]); flash('Dvorana je spremljena.'); }
            break;
        case 'dvorana_brisi':
            if (empty($_POST['potvrda'])) { $g = 'Označi potvrdu brisanja.'; break; }
            $st = $pdo->prepare('SELECT COUNT(*) FROM utakmice WHERE dvorana_id = ?'); $st->execute([$id]);
            if ((int)$st->fetchColumn()) { $g = 'Dvorana se koristi u utakmicama.'; break; }
            $pdo->prepare('DELETE FROM dvorane WHERE id = ?')->execute([$id]);
            flash('Dvorana je obrisana.');
            break;
        case 'protivnik_nova': case 'protivnik_uredi':
            if ($naziv === '') { $g = 'Naziv kluba je obavezan.'; break; }
            $grad = trim((string)($_POST['grad'] ?? '')) ?: null;
            if ($akcija === 'protivnik_nova') { $pdo->prepare('INSERT INTO protivnici (naziv, grad) VALUES (?,?)')->execute([$naziv, $grad]); flash('Klub je dodan.'); }
            else { $pdo->prepare('UPDATE protivnici SET naziv=?, grad=? WHERE id=?')->execute([$naziv, $grad, $id]); flash('Klub je spremljen.'); }
            break;
        case 'protivnik_brisi':
            if (empty($_POST['potvrda'])) { $g = 'Označi potvrdu brisanja.'; break; }
            $st = $pdo->prepare('SELECT COUNT(*) FROM utakmice WHERE protivnik_id = ?'); $st->execute([$id]);
            if ((int)$st->fetchColumn()) { $g = 'Klub ima utakmice; ne može se obrisati.'; break; }
            $pdo->prepare('UPDATE dvorane SET protivnik_id = NULL WHERE protivnik_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM protivnici WHERE id = ?')->execute([$id]);
            flash('Klub je obrisan.');
            break;
        case 'liga_nova': case 'liga_uredi':
            if ($naziv === '') { $g = 'Naziv natjecanja je obavezan.'; break; }
            $mid = (int)($_POST['momcad_id'] ?? 0) ?: null;
            if ($akcija === 'liga_nova') { $pdo->prepare('INSERT INTO lige (naziv, momcad_id) VALUES (?,?)')->execute([$naziv, $mid]); $vrati = 'admin-klub.php?tab=natjecanja&liga=' . $pdo->lastInsertId(); flash('Natjecanje je dodano.'); }
            else { $pdo->prepare('UPDATE lige SET naziv=?, momcad_id=? WHERE id=?')->execute([$naziv, $mid, $id]); flash('Natjecanje je spremljeno.'); }
            break;
        case 'liga_brisi':
            if (empty($_POST['potvrda'])) { $g = 'Označi potvrdu brisanja.'; break; }
            $st = $pdo->prepare('SELECT id FROM utakmice WHERE liga_id = ?'); $st->execute([$id]);
            foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $u) {
                $pdo->prepare('DELETE FROM utakmice_igracice WHERE utakmica_id = ?')->execute([$u]);
                $pdo->prepare('DELETE FROM utakmice_zelje WHERE utakmica_id = ?')->execute([$u]);
                $pdo->prepare('DELETE FROM utakmice_vozaci WHERE utakmica_id = ?')->execute([$u]);
            }
            $pdo->prepare('DELETE FROM utakmice WHERE liga_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM lige WHERE id = ?')->execute([$id]);
            $vrati = 'admin-klub.php?tab=natjecanja';
            flash('Natjecanje i njegova kola su obrisani.');
            break;
        case 'kolo_novo': case 'kolo_uredi':
            $liga = (int)($_POST['liga'] ?? 0);
            $kolo = (int)($_POST['kolo'] ?? 0);
            $prot = (int)($_POST['protivnik_id'] ?? 0);
            $datum = trim((string)($_POST['datum'] ?? '')) === '' ? null : datum_iz_hr((string)$_POST['datum']);
            $vr = trim((string)($_POST['vrijeme'] ?? ''));
            if ($kolo < 1 || !$prot) { $g = 'Upiši broj kola i odaberi protivnika.'; break; }
            if (trim((string)($_POST['datum'] ?? '')) !== '' && !$datum) { $g = 'Datum upiši kao dd.mm.gggg.'; break; }
            if ($vr !== '' && !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $vr)) { $g = 'Vrijeme upiši kao hh:mm.'; break; }
            $doma = !empty($_POST['doma']) ? 1 : 0;
            $zam = !empty($_POST['zamjena']) ? 1 : 0;
            $dv = (int)($_POST['dvorana_id'] ?? 0) ?: null;
            $pot = !empty($_POST['potvrdjeno']) ? 1 : 0;
            if ($pot && (!$datum || $vr === '')) { $g = 'Za potvrdu termina upiši datum i vrijeme.'; break; }
            $nasi = ($_POST['nasi'] ?? '') === '' ? null : max(0, (int)$_POST['nasi']);
            $njihovi = ($_POST['njihovi'] ?? '') === '' ? null : max(0, (int)$_POST['njihovi']);
            if (($nasi === null) !== ($njihovi === null)) { $g = 'Upiši oba dijela rezultata ili nijedan.'; break; }
            $kom = trim((string)($_POST['komentar'] ?? '')) ?: null;
            $prij = !empty($_POST['prijevoz']) ? 1 : 0; $auta = $prij ? max(1, min(9, (int)($_POST['auta'] ?? 1))) : null;
            $vals = [$kolo, $datum, $vr ?: null, $prot, $doma, $zam, $dv, $pot, $nasi, $njihovi, $kom, $prij, $auta];
            if ($akcija === 'kolo_novo') {
                $pdo->prepare('INSERT INTO utakmice (liga_id, kolo, datum, vrijeme, protivnik_id, doma, zamjena_domacinstva, dvorana_id, potvrdjeno, nasi, njihovi, komentar, prijevoz, auta) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')->execute([$liga, ...$vals]);
                flash('Kolo je dodano.');
            } else {
                $st0 = $pdo->prepare('SELECT datum, vrijeme, potvrdjeno, doma FROM utakmice WHERE id = ?'); $st0->execute([$id]); $staro = $st0->fetch() ?: [];
                $pdo->prepare('UPDATE utakmice SET kolo=?, datum=?, vrijeme=?, protivnik_id=?, doma=?, zamjena_domacinstva=?, dvorana_id=?, potvrdjeno=?, nasi=?, njihovi=?, komentar=?, prijevoz=?, auta=? WHERE id=?')->execute([...$vals, $id]);
                if ($pot && $nasi === null && ($staro && (!$staro['potvrdjeno'] || $staro['datum'] !== $datum || $staro['vrijeme'] !== ($vr ?: null)))) {
                    $lq = $pdo->prepare('SELECT l.naziv, l.momcad_id, p.naziv AS prot FROM lige l, protivnici p WHERE l.id = ? AND p.id = ?'); $lq->execute([$liga ?: (int)$pdo->query('SELECT liga_id FROM utakmice WHERE id = ' . (int)$id)->fetchColumn(), $prot]); $lg = $lq->fetch();
                    if ($lg && $lg['momcad_id']) {
                        $nas = $staro['potvrdjeno'] ? 'Promjena utakmice' : 'Utakmica potvrđena';
                        foreach ($pdo->query('SELECT osoblje_id FROM osoblje_momcadi WHERE momcad_id = ' . (int)$lg['momcad_id'])->fetchAll(PDO::FETCH_COLUMN) as $oid) {
                            obavijesti_dodaj($pdo, 'osoblje', (int)$oid, 'utakmica', $nas, $lg['naziv'] . ' · ' . $kolo . '. kolo · ' . ($doma ? 'Falcons – ' . $lg['prot'] : $lg['prot'] . ' – Falcons') . ' · ' . datum_hr($datum) . ' u ' . $vr, 'trener.php?s=utakmice');
                        }
                    }
                }
                flash('Kolo je spremljeno.');
            }
            break;
        case 'kolo_brisi':
            if (empty($_POST['potvrda'])) { $g = 'Označi potvrdu brisanja.'; break; }
            foreach (['utakmice_igracice', 'utakmice_zelje', 'utakmice_vozaci'] as $t) { $pdo->prepare("DELETE FROM $t WHERE utakmica_id = ?")->execute([$id]); }
            $pdo->prepare('DELETE FROM utakmice WHERE id = ?')->execute([$id]);
            flash('Kolo je obrisano.');
            break;
        case 'strijelci':
            $nasi = null;
            $st = $pdo->prepare('SELECT nasi FROM utakmice WHERE id = ?'); $st->execute([$id]);
            $nasi = $st->fetchColumn();
            $kos = (array)($_POST['kosevi'] ?? []);
            $zbroj = 0; foreach ($kos as $v) { $zbroj += max(0, (int)$v); }
            if ($nasi !== null && $nasi !== false && $zbroj !== (int)$nasi) { $g = "Zbroj koševa ($zbroj) ne odgovara našem rezultatu ($nasi)."; break; }
            $pdo->beginTransaction();
            foreach ($kos as $cid => $v) {
                $v = max(0, (int)$v);
                $cid = (int)$cid;
                $q = $pdo->prepare('SELECT COUNT(*) FROM utakmice_igracice WHERE utakmica_id = ? AND clanica_id = ?'); $q->execute([$id, $cid]);
                if ((int)$q->fetchColumn()) {
                    if ($v > 0) { $pdo->prepare('UPDATE utakmice_igracice SET kosevi = ? WHERE utakmica_id = ? AND clanica_id = ?')->execute([$v, $id, $cid]); }
                    else { $pdo->prepare('UPDATE utakmice_igracice SET kosevi = NULL WHERE utakmica_id = ? AND clanica_id = ?')->execute([$id, $cid]); }
                } elseif ($v > 0) {
                    $pdo->prepare('INSERT INTO utakmice_igracice (utakmica_id, clanica_id, na_popisu, kosevi) VALUES (?,?,1,?)')->execute([$id, $cid, $v]);
                }
            }
            $pdo->commit();
            flash('Strijelci su spremljeni.');
            break;
    }
    if ($g) { flash($g, true); }
    preusmjeri($vrati);
}

admin_zaglavlje('Klub', $k, 'admin-klub.php');
$hid = fn(string $t, string $extra = '') => csrf_polje() . '<input type="hidden" name="tab" value="' . e($t) . '">' . $extra;
$brisi = fn(string $t, string $akc, int $id, string $extra = '') => '<form method="post" class="forma">' . $hid($t, $extra) . '<input type="hidden" name="id" value="' . $id . '"><label class="kv"><input type="checkbox" name="potvrda" value="1"> Potvrđujem brisanje</label> <button class="btn sm crv" name="akcija" value="' . $akc . '" type="submit">Obriši</button></form>';
?>
<div class="page-head"><div><h1>Klub</h1></div></div>
<nav class="anav baza-tabs"><?php foreach ($tabovi as $t => $n): ?><a href="?tab=<?= $t ?>"<?= $tab === $t ? ' class="on"' : '' ?>><?= $n ?></a><?php endforeach; ?></nav>

<?php if ($tab === 'momcadi'):
    $momcadi = $pdo->query('SELECT * FROM momcadi ORDER BY najstarije_godiste_dob IS NULL, najstarije_godiste_dob DESC, naziv')->fetchAll();
    $treneri = $pdo->query('SELECT id, ime FROM osoblje WHERE aktivan = 1 AND uloga_trener = 1 ORDER BY ime')->fetchAll();
?>
<p class="muted">Sezona <?= $sezona ?>./<?= $sezona + 1 ?>. Godišta se računaju iz dobi na početku sezone (1.7.) i pomiču se sama. Tko smije igrati u momčadi određuje godište, a tko stvarno igra određuje popis natjecanja.</p>
<table class="tbl"><tr><th>Momčad</th><th>Godišta</th><th>Smije igrati</th><th>Treneri</th><th></th></tr>
<?php foreach ($momcadi as $m):
    $tr = $pdo->prepare('SELECT o.id, o.ime FROM osoblje o JOIN osoblje_momcadi om ON om.osoblje_id = o.id WHERE om.momcad_id = ?'); $tr->execute([$m['id']]); $trm = $tr->fetchAll(); ?>
  <tr><td><strong><?= e($m['naziv']) ?></strong></td><td><?= e(godiste_raspon($m, $sezona)) ?></td>
    <td><?= smije_igrati_broj($pdo, $m, $sezona) ?> <?= e(brg(smije_igrati_broj($pdo, $m, $sezona), 'članica', 'članice', 'članica')) ?></td>
    <td><?= e(implode(', ', array_column($trm, 'ime')) ?: '—') ?></td>
    <td><details class="uredi"><summary>Uredi</summary>
      <form method="post" class="forma"><?= $hid('momcadi') ?><input type="hidden" name="id" value="<?= (int)$m['id'] ?>">
        <div class="dva"><label>Naziv<input type="text" name="naziv" value="<?= e($m['naziv']) ?>" required></label>
        <label>Najstarije dopušteno godište (dob na početku sezone)<input type="number" name="najstarije" value="<?= e((string)$m['najstarije_godiste_dob']) ?>"></label>
        <label>Najmlađe godište (dob; samo za seniorke)<input type="number" name="najmlade" value="<?= e((string)$m['najmlade_godiste_dob']) ?>"></label></div>
        <div class="kvacice"><?php $odab = array_column($trm, 'id'); foreach ($treneri as $t): ?><label><input type="checkbox" name="treneri[]" value="<?= (int)$t['id'] ?>"<?= in_array($t['id'], $odab) ? ' checked' : '' ?>> <?= e($t['ime']) ?></label><?php endforeach; ?></div>
        <button class="btn sm" name="akcija" value="momcad_uredi" type="submit">Spremi</button></form>
      <?= $brisi('momcadi', 'momcad_brisi', (int)$m['id']) ?></details></td></tr>
<?php endforeach; ?></table>
<form method="post" class="forma"><?= $hid('momcadi') ?><h2>Nova momčad</h2>
  <div class="dva"><label>Naziv<input type="text" name="naziv" required></label>
  <label>Najstarije dopušteno godište (dob)<input type="number" name="najstarije" placeholder="npr. 17 za U18"></label>
  <label>Najmlađe godište (dob)<input type="number" name="najmlade"></label></div>
  <button class="btn" name="akcija" value="momcad_nova" type="submit">Dodaj momčad</button></form>

<?php elseif ($tab === 'dvorane'):
    $dvorane = $pdo->query('SELECT d.*, p.naziv AS protivnik FROM dvorane d LEFT JOIN protivnici p ON p.id = d.protivnik_id ORDER BY d.protivnik_id IS NOT NULL, d.naziv')->fetchAll();
    $prot = $pdo->query('SELECT id, naziv FROM protivnici ORDER BY naziv')->fetchAll();
    $polja = function (?array $d) use ($prot) { $d = $d ?? []; ob_start(); ?>
      <div class="dva"><label>Naziv<input type="text" name="naziv" value="<?= e((string)($d['naziv'] ?? '')) ?>" required></label>
      <label>Vrsta<input type="text" name="vrsta" value="<?= e((string)($d['vrsta'] ?? '')) ?>" placeholder="škola, dom, hala…"></label>
      <label>Adresa<input type="text" name="adresa" value="<?= e((string)($d['adresa'] ?? '')) ?>"></label>
      <label>Cijena najma (€/sat)<input type="text" name="cijena" value="<?= isset($d['cijena_sat']) ? e(number_format((float)$d['cijena_sat'], 2, ',', '')) : '' ?>"></label>
      <label>Kontakt<input type="text" name="kontakt" value="<?= e((string)($d['kontakt'] ?? '')) ?>"></label>
      <label>Dvorana kluba protivnika<select name="protivnik_id"><option value="0">— naša dvorana —</option><?php foreach ($prot as $p): ?><option value="<?= (int)$p['id'] ?>"<?= (int)($d['protivnik_id'] ?? 0) === (int)$p['id'] ? ' selected' : '' ?>><?= e($p['naziv']) ?></option><?php endforeach; ?></select></label></div>
    <?php return ob_get_clean(); };
?>
<table class="tbl"><tr><th>Dvorana</th><th>Vrsta</th><th>Adresa</th><th>Cijena/sat</th><th>Kontakt</th><th>Pripada</th><th></th></tr>
<?php foreach ($dvorane as $d): ?>
  <tr><td><strong><?= e($d['naziv']) ?></strong></td><td><?= e((string)$d['vrsta']) ?: '—' ?></td><td><?= e((string)$d['adresa']) ?: '—' ?></td>
    <td><?= $d['cijena_sat'] !== null ? e(novac((float)$d['cijena_sat'])) : '—' ?></td><td><?= e((string)$d['kontakt']) ?: '—' ?></td><td><?= e($d['protivnik'] ?? 'Klub') ?></td>
    <td><details class="uredi"><summary>Uredi</summary>
      <form method="post" class="forma"><?= $hid('dvorane') ?><input type="hidden" name="id" value="<?= (int)$d['id'] ?>"><?= $polja($d) ?><button class="btn sm" name="akcija" value="dvorana_uredi" type="submit">Spremi</button></form>
      <?= $brisi('dvorane', 'dvorana_brisi', (int)$d['id']) ?></details></td></tr>
<?php endforeach; ?></table>
<form method="post" class="forma"><?= $hid('dvorane') ?><h2>Nova dvorana</h2><?= $polja(null) ?><button class="btn" name="akcija" value="dvorana_nova" type="submit">Dodaj dvoranu</button></form>

<?php elseif ($tab === 'protivnici'):
    $prot = $pdo->query('SELECT p.*, (SELECT COUNT(*) FROM utakmice u WHERE u.protivnik_id = p.id) AS n, (SELECT COUNT(*) FROM dvorane d WHERE d.protivnik_id = p.id) AS dv FROM protivnici p ORDER BY p.naziv')->fetchAll();
?>
<table class="tbl"><tr><th>Klub</th><th>Grad</th><th>Dvorane</th><th>Utakmice</th><th></th></tr>
<?php foreach ($prot as $p): ?>
  <tr><td><strong><?= e($p['naziv']) ?></strong></td><td><?= e((string)$p['grad']) ?: '—' ?></td><td><?= (int)$p['dv'] ?></td><td><?= (int)$p['n'] ?></td>
    <td><details class="uredi"><summary>Uredi</summary>
      <form method="post" class="forma"><?= $hid('protivnici') ?><input type="hidden" name="id" value="<?= (int)$p['id'] ?>">
        <div class="dva"><label>Naziv<input type="text" name="naziv" value="<?= e($p['naziv']) ?>" required></label><label>Grad<input type="text" name="grad" value="<?= e((string)$p['grad']) ?>"></label></div>
        <button class="btn sm" name="akcija" value="protivnik_uredi" type="submit">Spremi</button></form>
      <?= $brisi('protivnici', 'protivnik_brisi', (int)$p['id']) ?></details></td></tr>
<?php endforeach; ?></table>
<p class="muted">Dvorane protivnika dodaješ u tabu Dvorane (polje "Dvorana kluba protivnika"). Učitavanje logotipa dolazi kasnije.</p>
<form method="post" class="forma"><?= $hid('protivnici') ?><h2>Novi klub</h2>
  <div class="dva"><label>Naziv<input type="text" name="naziv" required></label><label>Grad<input type="text" name="grad"></label></div>
  <button class="btn" name="akcija" value="protivnik_nova" type="submit">Dodaj klub</button></form>

<?php else: /* natjecanja */
    $lige = $pdo->query('SELECT l.*, m.naziv AS momcad FROM lige l LEFT JOIN momcadi m ON m.id = l.momcad_id ORDER BY l.naziv')->fetchAll();
    $momcadi = $pdo->query('SELECT id, naziv FROM momcadi ORDER BY naziv')->fetchAll();
    $lid = (int)($_GET['liga'] ?? ($lige[0]['id'] ?? 0));
    $liga = null; foreach ($lige as $l) { if ((int)$l['id'] === $lid) { $liga = $l; } }
?>
<div class="filtri"><?php foreach ($lige as $l): ?><a class="btn sm<?= (int)$l['id'] === $lid ? '' : ' sv' ?>" href="?tab=natjecanja&amp;liga=<?= (int)$l['id'] ?>"><?= e($l['naziv']) ?></a> <?php endforeach; ?></div>
<form method="post" class="forma"><?= $hid('natjecanja') ?><h2>Novo natjecanje</h2>
  <div class="dva"><label>Naziv<input type="text" name="naziv" placeholder="npr. Pretkadetska liga" required></label>
  <label>Momčad<select name="momcad_id"><option value="0">—</option><?php foreach ($momcadi as $m): ?><option value="<?= (int)$m['id'] ?>"><?= e($m['naziv']) ?></option><?php endforeach; ?></select></label></div>
  <button class="btn sm" name="akcija" value="liga_nova" type="submit">Dodaj natjecanje</button></form>
<?php if ($liga):
    $prot = $pdo->query('SELECT id, naziv FROM protivnici ORDER BY naziv')->fetchAll();
    $dvorane = $pdo->query('SELECT d.id, d.naziv, p.naziv AS pn FROM dvorane d LEFT JOIN protivnici p ON p.id = d.protivnik_id ORDER BY d.naziv')->fetchAll();
    $st = $pdo->prepare('SELECT u.*, p.naziv AS protivnik FROM utakmice u JOIN protivnici p ON p.id = u.protivnik_id WHERE u.liga_id = ? ORDER BY u.kolo');
    $st->execute([$lid]);
    $kola = $st->fetchAll();
    $kolaForma = function (?array $u) use ($prot, $dvorane) { $u = $u ?? ['doma' => 1]; ob_start(); ?>
      <div class="dva">
        <label>Kolo<input type="number" name="kolo" min="1" value="<?= e((string)($u['kolo'] ?? '')) ?>" required></label>
        <label>Protivnik<select name="protivnik_id"><option value="0">— odaberi —</option><?php foreach ($prot as $p): ?><option value="<?= (int)$p['id'] ?>"<?= (int)($u['protivnik_id'] ?? 0) === (int)$p['id'] ? ' selected' : '' ?>><?= e($p['naziv']) ?></option><?php endforeach; ?></select></label>
        <label>Datum (dd.mm.gggg)<input type="text" name="datum" value="<?= !empty($u['datum']) ? e(datum_u_hr($u['datum'])) : '' ?>" placeholder="dd.mm.gggg"></label>
        <label>Vrijeme (hh:mm)<input type="text" name="vrijeme" value="<?= e((string)($u['vrijeme'] ?? '')) ?>" placeholder="hh:mm"></label>
        <label>Dvorana<select name="dvorana_id"><option value="0">— nije određena —</option><?php foreach ($dvorane as $d): ?><option value="<?= (int)$d['id'] ?>"<?= (int)($u['dvorana_id'] ?? 0) === (int)$d['id'] ? ' selected' : '' ?>><?= e($d['naziv'] . ($d['pn'] ? ' (' . $d['pn'] . ')' : '')) ?></option><?php endforeach; ?></select></label>
        <label class="kv"><input type="checkbox" name="prijevoz" value="1"<?= !empty($u['prijevoz']) ? ' checked' : '' ?>> Potrebna vožnja roditelja (gostovanje)</label>
        <label>Potreban broj automobila<input type="number" name="auta" min="1" max="9" value="<?= e((string)($u['auta'] ?? '')) ?>"></label>
        <label>Naši koševi<input type="number" name="nasi" min="0" value="<?= e((string)($u['nasi'] ?? '')) ?>"></label>
        <label>Njihovi koševi<input type="number" name="njihovi" min="0" value="<?= e((string)($u['njihovi'] ?? '')) ?>"></label>
      </div>
      <div class="kvacice"><label><input type="checkbox" name="doma" value="1"<?= !empty($u['doma']) ? ' checked' : '' ?>> Doma (smo domaćin)</label>
        <label><input type="checkbox" name="zamjena" value="1"<?= !empty($u['zamjena_domacinstva']) ? ' checked' : '' ?>> Zamjena domaćinstva</label>
        <label><input type="checkbox" name="potvrdjeno" value="1"<?= !empty($u['potvrdjeno']) ? ' checked' : '' ?>> Termin potvrđen</label></div>
      <label>Komentar utakmice<input type="text" name="komentar" maxlength="400" value="<?= e((string)($u['komentar'] ?? '')) ?>"></label>
    <?php return ob_get_clean(); };
?>
<h2 class="dan"><?= e($liga['naziv']) ?><?= $liga['momcad'] ? ' · ' . e($liga['momcad']) : '' ?></h2>
<details class="uredi"><summary>Uredi natjecanje</summary>
  <form method="post" class="forma"><?= $hid('natjecanja', '<input type="hidden" name="liga" value="' . $lid . '">') ?><input type="hidden" name="id" value="<?= $lid ?>">
    <div class="dva"><label>Naziv<input type="text" name="naziv" value="<?= e($liga['naziv']) ?>" required></label>
    <label>Momčad<select name="momcad_id"><option value="0">—</option><?php foreach ($momcadi as $m): ?><option value="<?= (int)$m['id'] ?>"<?= (int)$liga['momcad_id'] === (int)$m['id'] ? ' selected' : '' ?>><?= e($m['naziv']) ?></option><?php endforeach; ?></select></label></div>
    <button class="btn sm" name="akcija" value="liga_uredi" type="submit">Spremi</button></form>
  <?= $brisi('natjecanja', 'liga_brisi', $lid) ?></details>
<?php if (!$kola): ?><div class="card muted">Još nema kola.</div><?php else: ?>
<table class="tbl"><tr><th>Kolo</th><th>Datum</th><th>Protivnik</th><th></th><th>Termin</th><th>Rezultat</th><th></th></tr>
<?php foreach ($kola as $u):
    $odigrano = $u['nasi'] !== null; $pobjeda = $odigrano && $u['nasi'] > $u['njihovi']; ?>
  <tr><td><?= (int)$u['kolo'] ?>.</td><td><?= $u['datum'] ? e(datum_u_hr($u['datum'])) : '—' ?></td><td><?= e($u['protivnik']) ?></td>
    <td><?= $u['doma'] ? 'Doma' : 'Gostujemo' ?><?= $u['zamjena_domacinstva'] ? ' <span class="tag">zamjena</span>' : '' ?></td>
    <td><?= $u['potvrdjeno'] ? e((string)$u['vrijeme']) : '<span class="tag nije">Nije potvrđeno</span>' ?></td>
    <td><?= $odigrano ? '<span class="tag' . ($pobjeda ? '' : ' nije') . '">' . (int)$u['nasi'] . ' : ' . (int)$u['njihovi'] . ($pobjeda ? ' · pobjeda' : ($u['nasi'] == $u['njihovi'] ? ' · neriješeno' : ' · poraz')) . '</span>' : '—' ?></td>
    <td><details class="uredi"><summary>Uredi</summary>
      <form method="post" class="forma"><?= $hid('natjecanja', '<input type="hidden" name="liga" value="' . $lid . '">') ?><input type="hidden" name="id" value="<?= (int)$u['id'] ?>"><?= $kolaForma($u) ?><button class="btn sm" name="akcija" value="kolo_uredi" type="submit">Spremi kolo</button></form>
      <?php if ($odigrano):
        $s = $pdo->prepare('SELECT c.id, c.ime, c.prezime, ui.kosevi FROM clanice c LEFT JOIN utakmice_igracice ui ON ui.utakmica_id = ? AND ui.clanica_id = c.id WHERE c.aktivna = 1 ORDER BY c.prezime, c.ime');
        $s->execute([$u['id']]); $igr = $s->fetchAll(); $zb = array_sum(array_map(fn($r) => (int)$r['kosevi'], $igr)); ?>
        <form method="post" class="forma"><?= $hid('natjecanja', '<input type="hidden" name="liga" value="' . $lid . '">') ?><input type="hidden" name="id" value="<?= (int)$u['id'] ?>">
          <h3>Strijelci (zbroj <?= $zb ?> od <?= (int)$u['nasi'] ?>)</h3>
          <div class="dva"><?php foreach ($igr as $r): ?><label><?= e($r['prezime'] . ' ' . $r['ime']) ?><input type="number" min="0" name="kosevi[<?= (int)$r['id'] ?>]" value="<?= $r['kosevi'] ? (int)$r['kosevi'] : '' ?>"></label><?php endforeach; ?></div>
          <button class="btn sm sv" name="akcija" value="strijelci" type="submit">Spremi strijelce</button></form>
      <?php endif; ?>
      <?= $brisi('natjecanja', 'kolo_brisi', (int)$u['id'], '<input type="hidden" name="liga" value="' . $lid . '">') ?></details></td></tr>
<?php endforeach; ?></table><?php endif; ?>
<form method="post" class="forma"><?= $hid('natjecanja', '<input type="hidden" name="liga" value="' . $lid . '">') ?><h2>Novo kolo</h2><?= $kolaForma(null) ?><button class="btn" name="akcija" value="kolo_novo" type="submit">Dodaj kolo</button></form>
<?php endif; endif; ?>
<?php podnozje(); ?>
