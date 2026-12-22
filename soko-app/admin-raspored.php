<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';

$k = trazi_admina();
$pdo = db();
$sveGrupe = $pdo->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();
$idGrupa = array_map('intval', array_column($sveGrupe, 'id'));

$akcija = post_akcija();
if ($akcija !== null) {
    $id = (int)($_POST['id'] ?? 0);
    if ($akcija === 'novi' || $akcija === 'spremi') {
        $grupa = (int)($_POST['grupa_id'] ?? 0);
        $dan = (int)($_POST['dan'] ?? 0);
        $od = (string)($_POST['od'] ?? '');
        $do = (string)($_POST['do'] ?? '');
        $dvorana = trim((string)($_POST['dvorana'] ?? ''));
        $vr = '/^([01]\d|2[0-3]):[0-5]\d$/';
        if (!in_array($grupa, $idGrupa, true)) { flash('Odaberi trening grupu.', true); }
        elseif ($dan < 1 || $dan > 7) { flash('Odaberi dan.', true); }
        elseif (!preg_match($vr, $od) || !preg_match($vr, $do)) { flash('Vrijeme upiši kao hh:mm.', true); }
        elseif ($do <= $od) { flash('Kraj treninga mora biti poslije početka.', true); }
        elseif (mb_strlen($dvorana) > 120) { flash('Naziv dvorane je predug.', true); }
        elseif ($akcija === 'novi') {
            $pdo->prepare('INSERT INTO raspored_treninga (grupa_id, dan_tjedna, vrijeme_od, vrijeme_do, dvorana) VALUES (?,?,?,?,?)')->execute([$grupa, $dan, $od, $do, $dvorana]);
            flash('Termin je dodan.');
        } else {
            $pdo->prepare('UPDATE raspored_treninga SET grupa_id=?, dan_tjedna=?, vrijeme_od=?, vrijeme_do=?, dvorana=? WHERE id=?')->execute([$grupa, $dan, $od, $do, $dvorana, $id]);
            flash('Termin je spremljen.');
        }
    } elseif ($akcija === 'obrisi') {
        $pdo->prepare('DELETE FROM raspored_treninga WHERE id = ?')->execute([$id]);
        flash('Termin je obrisan. Već zabilježeni dolasci ostaju.');
    }
    preusmjeri('admin-raspored.php');
}

$termini = $pdo->query('SELECT r.*, g.naziv FROM raspored_treninga r JOIN trening_grupe g ON g.id = r.grupa_id ORDER BY r.dan_tjedna, r.vrijeme_od, g.naziv')->fetchAll();
$poDanima = [];
foreach ($termini as $t) {
    $poDanima[(int)$t['dan_tjedna']][] = $t;
}

function forma_termina(array $sveGrupe, array $t = []): void
{
    ?>
    <div class="dva">
      <label>Trening grupa<select name="grupa_id" required>
        <?php foreach ($sveGrupe as $g): ?><option value="<?= (int)$g['id'] ?>"<?= (int)($t['grupa_id'] ?? 0) === (int)$g['id'] ? ' selected' : '' ?>><?= e($g['naziv']) ?></option><?php endforeach; ?>
      </select></label>
      <label>Dan<select name="dan" required>
        <?php foreach (DANI_TJEDNA as $n => $naziv): ?><option value="<?= $n ?>"<?= (int)($t['dan_tjedna'] ?? 1) === $n ? ' selected' : '' ?>><?= e($naziv) ?></option><?php endforeach; ?>
      </select></label>
      <label>Od<input type="time" name="od" value="<?= e($t['vrijeme_od'] ?? '18:00') ?>" required></label>
      <label>Do<input type="time" name="do" value="<?= e($t['vrijeme_do'] ?? '19:30') ?>" required></label>
    </div>
    <label>Dvorana<input type="text" name="dvorana" value="<?= e($t['dvorana'] ?? '') ?>" maxlength="120"></label>
    <?php
}

admin_zaglavlje('Raspored treninga', $k, 'admin-raspored.php');
?>
<div class="page-head"><div><h1>Raspored treninga</h1></div></div>
<?php if (!$sveGrupe): ?>
  <div class="card">Prvo dodaj <a href="admin-grupe.php">trening grupe</a>.</div>
<?php else: ?>
<details class="uredi"><summary>+ Novi termin</summary>
<form method="post" class="forma">
  <?= csrf_polje() ?><input type="hidden" name="akcija" value="novi">
  <?php forma_termina($sveGrupe); ?>
  <button class="btn" type="submit">Dodaj termin</button>
</form>
</details>

<?php if (!$termini): ?><div class="card muted">Još nema termina.</div><?php endif; ?>
<?php foreach ($poDanima as $dan => $lista): ?>
  <h2 class="dan"><?= e(DANI_TJEDNA[$dan]) ?></h2>
  <table class="tbl">
    <?php foreach ($lista as $t): ?>
    <tr>
      <td><strong><?= e($t['vrijeme_od']) ?>–<?= e($t['vrijeme_do']) ?></strong></td>
      <td><?= e($t['naziv']) ?></td>
      <td class="muted"><?= e($t['dvorana']) ?></td>
      <td>
        <details class="uredi"><summary>Uredi</summary>
        <form method="post" class="forma">
          <?= csrf_polje() ?><input type="hidden" name="id" value="<?= (int)$t['id'] ?>">
          <?php forma_termina($sveGrupe, $t); ?>
          <div class="akcije">
            <button class="btn sm" name="akcija" value="spremi" type="submit">Spremi</button>
            <button class="btn sm crv" name="akcija" value="obrisi" type="submit">Obriši termin</button>
          </div>
        </form>
        </details>
      </td>
    </tr>
    <?php endforeach; ?>
  </table>
<?php endforeach; ?>
<?php endif; ?>
<?php podnozje(); ?>
