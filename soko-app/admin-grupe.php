<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';

$k = trazi_admina();
$pdo = db();

$akcija = post_akcija();
if ($akcija !== null) {
    $naziv = trim((string)($_POST['naziv'] ?? ''));
    $id = (int)($_POST['id'] ?? 0);
    if ($akcija === 'nova' || $akcija === 'preimenuj') {
        if ($naziv === '' || mb_strlen($naziv) > 80) {
            flash('Naziv je obavezan (najviše 80 znakova).', true);
        } else {
            $st = $pdo->prepare('SELECT COUNT(*) FROM trening_grupe WHERE naziv = ? AND id <> ?');
            $st->execute([$naziv, $akcija === 'nova' ? 0 : $id]);
            if ((int)$st->fetchColumn() > 0) {
                flash('Grupa s tim nazivom već postoji.', true);
            } elseif ($akcija === 'nova') {
                $pdo->prepare('INSERT INTO trening_grupe (naziv) VALUES (?)')->execute([$naziv]);
                flash('Grupa je dodana.');
            } else {
                $pdo->prepare('UPDATE trening_grupe SET naziv = ? WHERE id = ?')->execute([$naziv, $id]);
                flash('Naziv je promijenjen.');
            }
        }
    } elseif ($akcija === 'obrisi') {
        if (empty($_POST['potvrda'])) {
            flash('Za brisanje označi potvrdu.', true);
        } else {
            $pdo->beginTransaction();
            foreach (['dolasci' => 'grupa_id', 'raspored_treninga' => 'grupa_id', 'clanice_grupe' => 'grupa_id', 'osoblje_grupe' => 'grupa_id', 'trening_grupe' => 'id'] as $t => $c) {
                $pdo->prepare("DELETE FROM $t WHERE $c = ?")->execute([$id]);
            }
            $pdo->commit();
            flash('Grupa je obrisana zajedno s rasporedom i dolascima.');
        }
    }
    preusmjeri('admin-grupe.php');
}

$grupe = $pdo->query('SELECT g.id, g.naziv,
    (SELECT COUNT(*) FROM clanice_grupe cg JOIN clanice c ON c.id = cg.clanica_id WHERE cg.grupa_id = g.id AND c.aktivna = 1) AS clanica,
    (SELECT COUNT(*) FROM raspored_treninga r WHERE r.grupa_id = g.id) AS termina,
    (SELECT COUNT(*) FROM dolasci d WHERE d.grupa_id = g.id) AS dolazaka
    FROM trening_grupe g ORDER BY g.naziv')->fetchAll();
$treneriPoGrupi = [];
foreach ($pdo->query('SELECT og.grupa_id, o.ime, o.prezime FROM osoblje_grupe og JOIN osoblje o ON o.id = og.osoblje_id WHERE o.aktivan = 1 ORDER BY o.prezime')->fetchAll() as $r) {
    $treneriPoGrupi[(int)$r['grupa_id']][] = $r['ime'] . ' ' . $r['prezime'];
}

admin_zaglavlje('Trening grupe', $k, 'admin-grupe.php');
?>
<div class="page-head"><div><h1>Trening grupe</h1></div></div>
<form method="post" class="forma">
  <?= csrf_polje() ?><input type="hidden" name="akcija" value="nova">
  <label>Nova grupa<input type="text" name="naziv" maxlength="80" required></label>
  <button class="btn" type="submit">Dodaj grupu</button>
</form>

<?php if (!$grupe): ?><div class="card muted">Još nema grupa.</div><?php else: ?>
<table class="tbl">
  <tr><th>Grupa</th><th>Članica</th><th>Termina</th><th>Treneri</th><th></th></tr>
  <?php foreach ($grupe as $g): ?>
  <tr>
    <td><strong><?= e($g['naziv']) ?></strong></td>
    <td><?= (int)$g['clanica'] ?></td>
    <td><?= (int)$g['termina'] ?></td>
    <td><?= e(implode(', ', $treneriPoGrupi[(int)$g['id']] ?? [])) ?: '<span class="muted">—</span>' ?></td>
    <td>
      <details class="uredi"><summary>Uredi</summary>
        <form method="post" class="forma">
          <?= csrf_polje() ?><input type="hidden" name="id" value="<?= (int)$g['id'] ?>">
          <label>Naziv<input type="text" name="naziv" value="<?= e($g['naziv']) ?>" maxlength="80" required></label>
          <button class="btn sm" name="akcija" value="preimenuj" type="submit">Spremi naziv</button>
          <hr>
          <label><input type="checkbox" name="potvrda" value="1"> Potvrđujem brisanje (briše i raspored te <?= (int)$g['dolazaka'] ?> <?= e(brg((int)$g['dolazaka'], 'zapis dolaska', 'zapisa dolazaka', 'zapisa dolazaka')) ?>)</label>
          <button class="btn sm crv" name="akcija" value="obrisi" type="submit">Obriši grupu</button>
        </form>
      </details>
    </td>
  </tr>
  <?php endforeach; ?>
</table>
<?php endif; ?>
<?php podnozje(); ?>
