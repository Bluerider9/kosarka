<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';
require __DIR__ . '/lib/falcoini.php';
require __DIR__ . '/lib/clanarine.php';

$k = trazi_admina();
$pdo = db();
$tab = ($_GET['tab'] ?? '') === 'artikli' ? 'artikli' : 'narudzbe';

function zalihe_tekst(PDO $pdo, int $id): string
{
    $st = $pdo->prepare('SELECT velicina, kolicina FROM ormar_zalihe WHERE artikl_id = ? ORDER BY velicina');
    $st->execute([$id]);
    return implode(', ', array_map(fn($z) => $z['velicina'] . '=' . $z['kolicina'], $st->fetchAll()));
}

function zalihe_spremi(PDO $pdo, int $id, string $tekst): void
{
    $pdo->prepare('DELETE FROM ormar_zalihe WHERE artikl_id = ?')->execute([$id]);
    foreach (preg_split('/\s*,\s*/', trim($tekst)) as $dio) {
        if ($dio === '' || !str_contains($dio, '=')) { continue; }
        [$v, $q] = array_map('trim', explode('=', $dio, 2));
        if ($v === '') { continue; }
        $pdo->prepare('INSERT INTO ormar_zalihe (artikl_id, velicina, kolicina) VALUES (?,?,?)')->execute([$id, mb_substr($v, 0, 20), max(0, (int)$q)]);
    }
}

function zaliha_promijeni(PDO $pdo, array $stavka, int $delta): void
{
    if ($stavka['predbiljezba'] || !$stavka['velicina']) { return; }
    $pdo->prepare('UPDATE ormar_zalihe SET kolicina = CASE WHEN kolicina + ? < 0 THEN 0 ELSE kolicina + ? END WHERE artikl_id = ? AND velicina = ?')->execute([$delta, $delta, $stavka['artikl_id'], $stavka['velicina']]);
}

$akcija = post_akcija();
if ($akcija !== null) {
    $vrati = 'admin-webshop.php?tab=' . urlencode((string)($_POST['tab'] ?? 'narudzbe'));
    $id = (int)($_POST['id'] ?? 0);
    $g = null;
    switch ($akcija) {
        case 'art_novi': case 'art_uredi':
            $naziv = trim((string)($_POST['naziv'] ?? ''));
            $cijena = round((float)str_replace(',', '.', (string)($_POST['cijena'] ?? '')), 2);
            if ($naziv === '' || $cijena <= 0) { $g = 'Naziv i cijena (veća od 0) su obavezni.'; break; }
            $vals = [$naziv, trim((string)($_POST['kategorija'] ?? '')) ?: null, $cijena, trim((string)($_POST['opis'] ?? '')) ?: null, trim((string)($_POST['oznaka'] ?? '')) ?: null, !empty($_POST['aktivan']) ? 1 : 0];
            if ($akcija === 'art_novi') { $pdo->prepare('INSERT INTO ormar_artikli (naziv, kategorija, cijena, opis, oznaka, aktivan) VALUES (?,?,?,?,?,?)')->execute($vals); $id = (int)$pdo->lastInsertId(); flash('Artikl je dodan.'); }
            else { $pdo->prepare('UPDATE ormar_artikli SET naziv=?, kategorija=?, cijena=?, opis=?, oznaka=?, aktivan=? WHERE id=?')->execute([...$vals, $id]); flash('Artikl je spremljen.'); }
            zalihe_spremi($pdo, $id, (string)($_POST['zalihe'] ?? ''));
            $vrati = 'admin-webshop.php?tab=artikli';
            break;
        case 'art_brisi':
            $st = $pdo->prepare('SELECT COUNT(*) FROM ormar_stavke WHERE artikl_id = ?'); $st->execute([$id]);
            if ((int)$st->fetchColumn()) { $g = 'Artikl ima narudžbe; deaktiviraj ga umjesto brisanja.'; break; }
            $pdo->prepare('DELETE FROM ormar_zalihe WHERE artikl_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM ormar_artikli WHERE id = ?')->execute([$id]);
            flash('Artikl je obrisan.');
            $vrati = 'admin-webshop.php?tab=artikli';
            break;
        case 'nar_nova':
            $cid = (int)($_POST['clanica'] ?? 0); $aid = (int)($_POST['artikl'] ?? 0);
            $vel = trim((string)($_POST['velicina'] ?? '')) ?: null;
            $flcDio = round(max(0, (float)str_replace(',', '.', (string)($_POST['falcoini'] ?? '0'))), 2);
            $st = $pdo->prepare('SELECT * FROM ormar_artikli WHERE id = ?'); $st->execute([$aid]); $art = $st->fetch();
            if (!$cid || !$art) { $g = 'Odaberi članicu i artikl.'; break; }
            if ($flcDio > (float)$art['cijena']) { $g = 'Falcoini ne mogu biti veći od cijene.'; break; }
            $z = $pdo->prepare('SELECT kolicina FROM ormar_zalihe WHERE artikl_id = ? AND velicina = ?'); $z->execute([$aid, $vel]);
            $zal = $z->fetchColumn();
            $pred = ($vel !== null && ($zal === false || (int)$zal <= 0)) ? 1 : 0;
            $pdo->beginTransaction();
            $pdo->prepare('INSERT INTO ormar_narudzbe (tip_narucitelja, narucitelj_id, clanica_id, status, falcoini, doplata, placeno, iznenadjenje, kreirano) VALUES (?,?,?,?,?,?,0,0,?)')
                ->execute(['osoblje', $k['id'], $cid, 'aktivna', $flcDio, round((float)$art['cijena'] - $flcDio, 2), date('Y-m-d H:i:s')]);
            $nid = (int)$pdo->lastInsertId();
            if ($flcDio > 0 && !flc_dodaj($pdo, $cid, -$flcDio, 'Ormar: ' . $art['naziv'], 'narudzba', (string)$nid)) { $pdo->rollBack(); $g = 'Članica nema dovoljno Falcoina.'; break; }
            $pdo->prepare('INSERT INTO ormar_stavke (narudzba_id, artikl_id, velicina, predbiljezba, cijena) VALUES (?,?,?,?,?)')->execute([$nid, $aid, $vel, $pred, $art['cijena']]);
            if (!$pred && $vel) { $pdo->prepare('UPDATE ormar_zalihe SET kolicina = kolicina - 1 WHERE artikl_id = ? AND velicina = ?')->execute([$aid, $vel]); }
            $pdo->commit();
            flash($pred ? 'Narudžba je upisana kao predbilježba (nema zalihe).' : 'Narudžba je upisana.');
            break;
        case 'nar_spremi':
            $st = $pdo->prepare('SELECT * FROM ormar_narudzbe WHERE id = ?'); $st->execute([$id]); $n = $st->fetch();
            if (!$n || $n['status'] === 'odbijena') { break; }
            $pdo->prepare('UPDATE ormar_narudzbe SET placeno = ? WHERE id = ?')->execute([!empty($_POST['placeno']) ? 1 : 0, $id]);
            $s = $pdo->prepare('SELECT id FROM ormar_stavke WHERE narudzba_id = ?'); $s->execute([$id]);
            foreach ($s->fetchAll(PDO::FETCH_COLUMN) as $sid) {
                $izd = !empty($_POST['izdano'][$sid]) ? 1 : 0;
                $nar = $izd || !empty($_POST['naruceno'][$sid]) ? 1 : 0;
                $pdo->prepare('UPDATE ormar_stavke SET naruceno = ?, izdano = ? WHERE id = ?')->execute([$nar, $izd, $sid]);
            }
            flash('Narudžba je spremljena, status se izračunao sam.');
            break;
        case 'nar_odbij': case 'nar_vrati':
            $st = $pdo->prepare('SELECT * FROM ormar_narudzbe WHERE id = ?'); $st->execute([$id]); $n = $st->fetch();
            if (!$n) { break; }
            $s = $pdo->prepare('SELECT * FROM ormar_stavke WHERE narudzba_id = ?'); $s->execute([$id]); $stavke = $s->fetchAll();
            $pdo->beginTransaction();
            if ($akcija === 'nar_odbij' && $n['status'] !== 'odbijena') {
                $pdo->prepare("UPDATE ormar_narudzbe SET status = 'odbijena' WHERE id = ?")->execute([$id]);
                if ((float)$n['falcoini'] > 0 && $n['clanica_id']) { $pdo->prepare('DELETE FROM falcoini WHERE clanica_id = ? AND izvor = ? AND izvor_kljuc = ? AND iznos > 0')->execute([$n['clanica_id'], 'narudzba_odbijena', (string)$id]); flc_dodaj($pdo, (int)$n['clanica_id'], (float)$n['falcoini'], 'Narudžba odbijena: povrat Falcoina', 'narudzba_odbijena', (string)$id); }
                foreach ($stavke as $sv) { zaliha_promijeni($pdo, $sv, 1); }
                flash('Narudžba je odbijena: Falcoini i zaliha vraćeni.');
            } elseif ($akcija === 'nar_vrati' && $n['status'] === 'odbijena') {
                if ((float)$n['falcoini'] > 0 && $n['clanica_id'] && !flc_dodaj($pdo, (int)$n['clanica_id'], -(float)$n['falcoini'], 'Narudžba ponovno aktivna', 'narudzba_vracena', $id . '-' . time())) { $pdo->rollBack(); flash('Članica nema dovoljno Falcoina za ponovnu aktivaciju.', true); preusmjeri($vrati); }
                $pdo->prepare("UPDATE ormar_narudzbe SET status = 'aktivna' WHERE id = ?")->execute([$id]);
                foreach ($stavke as $sv) { zaliha_promijeni($pdo, $sv, -1); }
                flash('Narudžba je vraćena.');
            }
            $pdo->commit();
            break;
    }
    if ($g) { flash($g, true); }
    preusmjeri($vrati);
}

admin_zaglavlje('Webshop', $k, 'admin-webshop.php');
$hid = fn(string $x = '') => csrf_polje() . '<input type="hidden" name="tab" value="' . e($tab) . '">' . $x;
?>
<div class="page-head"><div><h1>Webshop (Ormar)</h1></div></div>
<nav class="anav baza-tabs"><a href="?tab=narudzbe"<?= $tab === 'narudzbe' ? ' class="on"' : '' ?>>Narudžbe</a><a href="?tab=artikli"<?= $tab === 'artikli' ? ' class="on"' : '' ?>>Artikli i zaliha</a></nav>

<?php if ($tab === 'artikli'):
    $art = $pdo->query('SELECT * FROM ormar_artikli ORDER BY aktivan DESC, kategorija, naziv')->fetchAll();
    $af = function (?array $a): string { $a = $a ?? ['aktivan' => 1]; ob_start(); ?>
      <div class="dva"><label>Naziv<input type="text" name="naziv" value="<?= e((string)($a['naziv'] ?? '')) ?>" required></label>
      <label>Kategorija<input type="text" name="kategorija" value="<?= e((string)($a['kategorija'] ?? '')) ?>" placeholder="Majice, Čarape, Torbe, Paketi"></label>
      <label>Cijena (€ = FLC)<input type="text" name="cijena" value="<?= isset($a['cijena']) ? e(number_format((float)$a['cijena'], 2, ',', '')) : '' ?>" required></label>
      <label>Oznaka<input type="text" name="oznaka" value="<?= e((string)($a['oznaka'] ?? '')) ?>" placeholder="Novo, Ruksaci naručeni!"></label></div>
      <label>Zaliha po veličini (npr. S=3, M=5, L=0; bez veličine: Jedna veličina=4)<input type="text" name="zalihe" value="<?= isset($a['id']) ? e(zalihe_tekst(db(), (int)$a['id'])) : '' ?>"></label>
      <label>Opis<textarea name="opis" rows="2"><?= e((string)($a['opis'] ?? '')) ?></textarea></label>
      <div class="kvacice"><label><input type="checkbox" name="aktivan" value="1"<?= !empty($a['aktivan']) ? ' checked' : '' ?>> Aktivan u Ormaru</label></div>
    <?php return ob_get_clean(); };
?>
<table class="tbl"><tr><th>Artikl</th><th>Kategorija</th><th>Cijena</th><th>Zaliha</th><th></th></tr>
<?php foreach ($art as $a): ?><tr><td><strong><?= e($a['naziv']) ?></strong><?= $a['oznaka'] ? ' <span class="tag">' . e($a['oznaka']) . '</span>' : '' ?><?= $a['aktivan'] ? '' : ' <span class="tag nije">Neaktivan</span>' ?></td><td><?= e((string)$a['kategorija']) ?></td><td><?= e(novac((float)$a['cijena'])) ?></td><td><?= e(zalihe_tekst($pdo, (int)$a['id']) ?: '—') ?></td>
  <td><details class="uredi"><summary>Uredi</summary><form method="post" class="forma"><?= $hid('<input type="hidden" name="id" value="' . (int)$a['id'] . '">') ?><?= $af($a) ?><button class="btn sm" name="akcija" value="art_uredi" type="submit">Spremi</button></form>
    <form method="post"><?= $hid('<input type="hidden" name="id" value="' . (int)$a['id'] . '">') ?><button class="btn sm crv" name="akcija" value="art_brisi" type="submit">Obriši</button></form></details></td></tr><?php endforeach; ?></table>
<form method="post" class="forma"><?= $hid() ?><h2>Novi artikl</h2><?= $af(null) ?><button class="btn" name="akcija" value="art_novi" type="submit">Dodaj artikl</button></form>
<p class="muted">Slike artikala dolaze s ekranom Ormara u sloju aplikacije.</p>

<?php else:
    $nar = $pdo->query('SELECT n.*, c.ime, c.prezime FROM ormar_narudzbe n LEFT JOIN clanice c ON c.id = n.clanica_id WHERE n.status <> \'rodcek\' ORDER BY n.id DESC LIMIT 100')->fetchAll();
    $clanice = $pdo->query('SELECT id, ime, prezime FROM clanice WHERE aktivna = 1 ORDER BY prezime, ime')->fetchAll();
    $artikli = $pdo->query('SELECT id, naziv, cijena FROM ormar_artikli WHERE aktivan = 1 ORDER BY naziv')->fetchAll();
    $zaNaplatu = 0.0;
?>
<?php
$red = [];
foreach ($nar as $n) {
    $s = $pdo->prepare('SELECT sv.*, a.naziv FROM ormar_stavke sv JOIN ormar_artikli a ON a.id = sv.artikl_id WHERE sv.narudzba_id = ?'); $s->execute([$n['id']]);
    $stavke = $s->fetchAll();
    $stat = narudzba_status($n, $stavke);
    if (!$n['placeno'] && $stat !== 'odbijena') { $zaNaplatu += (float)$n['doplata']; }
    $red[] = [$n, $stavke, $stat];
}
?>
<div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))">
  <div class="stat gold"><div class="lbl">Za naplatiti gotovinom</div><div class="val"><?= e(novac($zaNaplatu)) ?></div></div>
  <div class="stat"><div class="lbl">Narudžbe</div><div class="val"><?= count($nar) ?></div></div>
  <div class="stat"><div class="lbl">Čeka izdavanje</div><div class="val"><?= count(array_filter($red, fn($x) => in_array($x[2], ['prednaruceno','naruceno_dio','naruceno','placeno','izdano_dio'], true))) ?></div></div>
</div>
<details class="uredi" style="margin-bottom:12px"><summary>+ Ručna narudžba</summary>
<form method="post" class="forma"><?= $hid() ?>
  <div class="dva"><label>Članica<select name="clanica"><option value="0">—</option><?php foreach ($clanice as $c): ?><option value="<?= (int)$c['id'] ?>"><?= e($c['prezime'] . ' ' . $c['ime']) ?></option><?php endforeach; ?></select></label>
  <label>Artikl<select name="artikl"><option value="0">—</option><?php foreach ($artikli as $a): ?><option value="<?= (int)$a['id'] ?>"><?= e($a['naziv'] . ' (' . novac((float)$a['cijena']) . ')') ?></option><?php endforeach; ?></select></label>
  <label>Veličina<input type="text" name="velicina"></label><label>Plaća Falcoinima<input type="text" name="falcoini" value="0"></label></div>
  <button class="btn" name="akcija" value="nar_nova" type="submit">Upiši narudžbu</button>
  <p class="muted">Ostatak do cijene je doplata gotovinom pri preuzimanju. Bez zalihe za veličinu narudžba je predbilježba.</p></form></details>
<div class="baza-wrap"><table class="tbl">
<thead><tr><th>#</th><th>Članica</th><th>Datum</th><th>Artikli</th><th>FLC</th><th>Doplata</th><th>Status</th></tr></thead>
<?php foreach ($red as [$n, $stavke, $stat]): ?>
<tbody>
<tr><td>#<?= (int)$n['id'] ?></td><td><strong><?= e(trim(($n['prezime'] ?? '') . ' ' . ($n['ime'] ?? ''))) ?: '—' ?></strong></td><td><?= e(date('d.m.Y.', strtotime($n['kreirano']))) ?></td>
  <td><?= e(implode(', ', array_map(fn($sv) => $sv['naziv'] . ($sv['velicina'] ? ' ' . $sv['velicina'] : ''), $stavke))) ?></td>
  <td><?= e(flc((float)$n['falcoini'])) ?></td><td><?= e(novac((float)$n['doplata'])) ?></td>
  <td><span class="tag<?= $stat === 'odbijena' ? ' nije' : '' ?>"><?= e(NARUDZBA_STATUS_HR[$stat]) ?></span></td></tr>
<tr><td></td><td colspan="6">
  <details class="uredi"><summary>Status i artikli</summary>
  <form method="post" class="forma"><?= $hid('<input type="hidden" name="id" value="' . (int)$n['id'] . '">') ?>
    <?php foreach ($stavke as $sv): ?><div class="kvacice"><strong><?= e($sv['naziv']) ?><?= $sv['velicina'] ? ' · ' . e($sv['velicina']) : '' ?><?= $sv['predbiljezba'] ? ' (predbilježba)' : '' ?></strong>
      <label><input type="checkbox" name="naruceno[<?= (int)$sv['id'] ?>]" value="1"<?= $sv['naruceno'] || $sv['izdano'] ? ' checked' : '' ?>> Naručeno</label>
      <label><input type="checkbox" name="izdano[<?= (int)$sv['id'] ?>]" value="1"<?= $sv['izdano'] ? ' checked' : '' ?>> Izdano</label></div><?php endforeach; ?>
    <div class="kvacice"><label><input type="checkbox" name="placeno" value="1"<?= $n['placeno'] ? ' checked' : '' ?>> Plaćeno</label></div>
    <button class="btn sm" name="akcija" value="nar_spremi" type="submit">Spremi</button></form>
  <form method="post"><?= $hid('<input type="hidden" name="id" value="' . (int)$n['id'] . '">') ?><?= $stat === 'odbijena' ? '<button class="btn sm sv" name="akcija" value="nar_vrati" type="submit">Vrati narudžbu</button>' : '<button class="btn sm crv" name="akcija" value="nar_odbij" type="submit">Odbij narudžbu</button>' ?></form></details></td></tr>
</tbody>
<?php endforeach; if (!$nar): ?><tbody><tr><td colspan="7" class="muted">Još nema narudžbi.</td></tr></tbody><?php endif; ?></table></div>
<?php endif; ?>
<?php podnozje(); ?>
