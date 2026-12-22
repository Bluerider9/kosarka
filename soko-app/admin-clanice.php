<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';

$k = trazi_admina();
$pdo = db();
$sveGrupe = $pdo->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();

function spremi_grupe_clanice(PDO $pdo, int $id, array $grupe): void
{
    $pdo->prepare('DELETE FROM clanice_grupe WHERE clanica_id = ?')->execute([$id]);
    foreach ($grupe as $g) {
        $pdo->prepare('INSERT INTO clanice_grupe (clanica_id, grupa_id) VALUES (?, ?)')->execute([$id, $g]);
    }
}

$akcija = post_akcija();
if ($akcija !== null) {
    $id = (int)($_POST['id'] ?? 0);
    $ime = trim((string)($_POST['ime'] ?? ''));
    $prezime = trim((string)($_POST['prezime'] ?? ''));
    $godisteRaw = trim((string)($_POST['godiste'] ?? ''));
    $aktivna = $akcija === 'nova' ? 1 : (!empty($_POST['aktivna']) ? 1 : 0);
    $grupe = grupe_iz_posta($pdo);
    $g = null;
    if ($ime === '' || $prezime === '' || mb_strlen($ime) > 80 || mb_strlen($prezime) > 80) { $g = 'Ime i prezime su obavezni.'; }
    elseif ($godisteRaw !== '' && (!ctype_digit($godisteRaw) || (int)$godisteRaw < 1990 || (int)$godisteRaw > (int)date('Y'))) { $g = 'Godište upiši kao četiri znamenke (npr. 2013).'; }
    elseif ($aktivna && !$grupe) { $g = 'Aktivna članica mora biti u barem jednoj trening grupi.'; }
    if ($g) {
        flash($g, true);
    } else {
        $godiste = $godisteRaw === '' ? null : (int)$godisteRaw;
        $pdo->beginTransaction();
        if ($akcija === 'nova') {
            $pdo->prepare('INSERT INTO clanice (ime, prezime, godiste, aktivna) VALUES (?,?,?,1)')->execute([$ime, $prezime, $godiste]);
            $id = (int)$pdo->lastInsertId();
        } else {
            $pdo->prepare('UPDATE clanice SET ime=?, prezime=?, godiste=?, aktivna=? WHERE id=?')->execute([$ime, $prezime, $godiste, $aktivna, $id]);
        }
        spremi_grupe_clanice($pdo, $id, $grupe);
        $pdo->commit();
        flash($akcija === 'nova' ? 'Članica je dodana.' : 'Promjene su spremljene.');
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
  <strong>Trening grupa (najmanje jedna)</strong>
  <?= $sveGrupe ? grupe_polja($sveGrupe, []) : '<p class="muted">Prvo dodaj <a href="admin-grupe.php">trening grupe</a>.</p>' ?>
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
    <td><strong><?= e($c['prezime'] . ' ' . $c['ime']) ?></strong><?= $c['aktivna'] ? '' : ' <span class="tag nije">Neaktivna</span>' ?></td>
    <td><?= $c['godiste'] ? (int)$c['godiste'] : '—' ?></td>
    <td><?php foreach ($grupeClanice[$cid] ?? [] as $gid): ?><span class="tag"><?= e($nazivi[$gid] ?? '?') ?></span><?php endforeach; ?>
      <?= empty($grupeClanice[$cid]) ? '<span class="muted">bez grupe</span>' : '' ?></td>
    <td>
      <details class="uredi"><summary>Uredi</summary>
      <form method="post" class="forma">
        <?= csrf_polje() ?><input type="hidden" name="akcija" value="spremi"><input type="hidden" name="id" value="<?= $cid ?>"><input type="hidden" name="natrag" value="<?= e($natrag) ?>">
        <div class="dva">
          <label>Ime<input type="text" name="ime" value="<?= e($c['ime']) ?>" maxlength="80" required></label>
          <label>Prezime<input type="text" name="prezime" value="<?= e($c['prezime']) ?>" maxlength="80" required></label>
        </div>
        <label>Godište<input type="number" name="godiste" value="<?= $c['godiste'] ? (int)$c['godiste'] : '' ?>" min="1990" max="<?= (int)date('Y') ?>"></label>
        <div class="kvacice"><label><input type="checkbox" name="aktivna" value="1"<?= $c['aktivna'] ? ' checked' : '' ?>> Aktivna članica</label></div>
        <strong>Trening grupe</strong>
        <?= grupe_polja($sveGrupe, $grupeClanice[$cid] ?? []) ?>
        <button class="btn sm" type="submit">Spremi</button>
      </form>
      </details>
    </td>
  </tr>
  <?php endforeach; ?>
</table>
<?php endif; ?>
<?php podnozje(); ?>
