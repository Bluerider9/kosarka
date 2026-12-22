<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';

$k = trazi_admina();
$pdo = db();
$sveGrupe = $pdo->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();

$akcija = post_akcija();
if ($akcija !== null) {
    $id = (int)($_POST['id'] ?? 0);
    $ime = trim((string)($_POST['ime'] ?? ''));
    $prezime = trim((string)($_POST['prezime'] ?? ''));
    $godisteRaw = trim((string)($_POST['godiste'] ?? ''));
    $aktivna = 1;
    $grupe = array_slice(grupe_iz_posta($pdo), 0, 1);
    $g = null;
    if ($ime === '' || $prezime === '' || mb_strlen($ime) > 80 || mb_strlen($prezime) > 80) { $g = 'Ime i prezime su obavezni.'; }
    elseif ($godisteRaw !== '' && (!ctype_digit($godisteRaw) || (int)$godisteRaw < 1990 || (int)$godisteRaw > (int)date('Y'))) { $g = 'Godište upiši kao četiri znamenke (npr. 2013).'; }
    elseif ($akcija !== 'nova') { $g = 'Uređivanje je na profilu članice.'; }
    elseif (!$grupe) { $g = 'Odaberi trening grupu.'; }
    if ($g) {
        flash($g, true);
    } else {
        $godiste = $godisteRaw === '' ? null : (int)$godisteRaw;
        $pdo->beginTransaction();
        $pdo->prepare('INSERT INTO clanice (ime, prezime, godiste, aktivna) VALUES (?,?,?,1)')->execute([$ime, $prezime, $godiste]);
        $id = (int)$pdo->lastInsertId();
        podaci_clanice($pdo, $id);
        postavi_grupu($pdo, $id, $grupe[0]);
        $pdo->commit();
        flash('Članica je dodana. Ostale podatke (OIB, roditelje) upiši na njezinom profilu.');
    }
    $q = $_POST['natrag'] ?? '';
    preusmjeri('admin-clanice.php' . (preg_match('/^[a-z0-9=&]*$/', $q) && $q !== '' ? '?' . $q : ''));
}

$fGrupa = isset($_GET['grupa']) ? (int)$_GET['grupa'] : -1;   // -1 sve, 0 bez grupe
$fStatus = $_GET['status'] ?? 'aktivne';
$fTrazi = trim((string)($_GET['q'] ?? ''));

$uvjeti = []; $par = [];
if ($fStatus === 'aktivne') { $uvjeti[] = 'c.aktivna = 1'; }
elseif ($fStatus === 'neaktivne') { $uvjeti[] = 'c.aktivna = 0'; }
if ($fGrupa === 0) { $uvjeti[] = 'NOT EXISTS (SELECT 1 FROM clanice_grupe x WHERE x.clanica_id = c.id)'; }
elseif ($fGrupa > 0) { $uvjeti[] = 'EXISTS (SELECT 1 FROM clanice_grupe x WHERE x.clanica_id = c.id AND x.grupa_id = ?)'; $par[] = $fGrupa; }
if ($fTrazi !== '') { $uvjeti[] = "(c.ime LIKE ? OR c.prezime LIKE ?)"; $par[] = "%$fTrazi%"; $par[] = "%$fTrazi%"; }
$sql = 'SELECT c.id, c.ime, c.prezime, c.godiste, c.aktivna FROM clanice c' . ($uvjeti ? ' WHERE ' . implode(' AND ', $uvjeti) : '') . ' ORDER BY c.prezime, c.ime LIMIT 500';
$st = $pdo->prepare($sql);
$st->execute($par);
$clanice = $st->fetchAll();

$grupeClanice = [];
foreach ($pdo->query('SELECT clanica_id, grupa_id FROM clanice_grupe')->fetchAll() as $r) {
    $grupeClanice[(int)$r['clanica_id']][] = (int)$r['grupa_id'];
}
$nazivi = array_column($sveGrupe, 'naziv', 'id');
$natrag = http_build_query(array_filter(['grupa' => $fGrupa >= 0 ? $fGrupa : null, 'status' => $fStatus !== 'aktivne' ? $fStatus : null, 'q' => $fTrazi ?: null], fn($v) => $v !== null));

admin_zaglavlje('Članice', $k, 'admin-clanice.php');
?>
<h1>Članice</h1>

<details class="uredi"><summary>+ Nova članica</summary>
<form method="post" class="forma">
  <?= csrf_polje() ?><input type="hidden" name="akcija" value="nova"><input type="hidden" name="natrag" value="<?= e($natrag) ?>">
  <div class="dva">
    <label>Ime<input type="text" name="ime" maxlength="80" required></label>
    <label>Prezime<input type="text" name="prezime" maxlength="80" required></label>
  </div>
  <label>Godište (npr. 2013)<input type="number" name="godiste" min="1990" max="<?= (int)date('Y') ?>"></label>
  <strong>Trening grupa</strong>
  <?= $sveGrupe ? grupe_polja($sveGrupe, [], 'grupe[]', 'radio') : '<p class="muted">Prvo dodaj <a href="admin-grupe.php">trening grupe</a>.</p>' ?>
  <button class="btn" type="submit">Dodaj članicu</button>
</form>
</details>

<form method="get" class="filtri">
  <label>Traži<input type="text" name="q" value="<?= e($fTrazi) ?>" placeholder="ime ili prezime"></label>
  <label>Grupa<select name="grupa">
    <option value="-1">Sve grupe</option>
    <option value="0"<?= $fGrupa === 0 ? ' selected' : '' ?>>Bez grupe</option>
    <?php foreach ($sveGrupe as $g): ?><option value="<?= (int)$g['id'] ?>"<?= $fGrupa === (int)$g['id'] ? ' selected' : '' ?>><?= e($g['naziv']) ?></option><?php endforeach; ?>
  </select></label>
  <label>Status<select name="status">
    <?php foreach (['aktivne' => 'Aktivne', 'neaktivne' => 'Neaktivne', 'sve' => 'Sve'] as $v => $t): ?><option value="<?= $v ?>"<?= $fStatus === $v ? ' selected' : '' ?>><?= $t ?></option><?php endforeach; ?>
  </select></label>
  <button class="btn" type="submit">Filtriraj</button>
</form>

<p class="muted"><?= count($clanice) ?> <?= e(brg(count($clanice), 'članica', 'članice', 'članica')) ?></p>
<?php if ($clanice): ?>
<table class="tbl">
  <tr><th>Članica</th><th>Godište</th><th>Trening grupe</th><th></th></tr>
  <?php foreach ($clanice as $c): $cid = (int)$c['id']; ?>
  <tr>
    <td><a href="admin-clanica.php?id=<?= $cid ?>"><strong><?= e($c['prezime'] . ' ' . $c['ime']) ?></strong></a><?= $c['aktivna'] ? '' : ' <span class="tag nije">Neaktivna</span>' ?></td>
    <td><?= $c['godiste'] ? (int)$c['godiste'] : '—' ?></td>
    <td><?php foreach ($grupeClanice[$cid] ?? [] as $gid): ?><span class="tag"><?= e($nazivi[$gid] ?? '?') ?></span><?php endforeach; ?>
      <?= empty($grupeClanice[$cid]) ? '<span class="muted">bez grupe</span>' : '' ?></td>
    <td>
      <a class="btn sm sv" href="admin-clanica.php?id=<?= $cid ?>">Profil</a>
    </td>
  </tr>
  <?php endforeach; ?>
</table>
<?php endif; ?>
<?php podnozje(); ?>
