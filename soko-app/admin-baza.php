<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/migracije.php';

$k = trazi_admina();
$pdo = db();

if (post_akcija() === 'primijeni') {
    try {
        $nove = migracije_primijeni($pdo);
        flash($nove ? 'Primijenjeno: ' . implode(', ', $nove) : 'Baza je već ažurna.');
    } catch (Throwable $x) {
        flash('Izmjena baze nije uspjela: ' . $x->getMessage(), true);
    }
    preusmjeri('admin-baza.php');
}

$gotove = migracije_primijenjene($pdo);
$sve = array_keys(migracije_popis());
$cekaju = array_values(array_diff($sve, $gotove));
$tablica = $pdo->query('SELECT COUNT(*) FROM osoblje')->fetchColumn();

admin_zaglavlje('Baza', $k, 'admin-baza.php');
?>
<div class="page-head"><div><h1>Baza podataka</h1></div></div>
<p class="muted">Izmjene strukture baze primjenjuju se ovdje, jednom, nakon svakog novog izdanja aplikacije.</p>
<table class="tbl">
  <tr><th>Izmjena</th><th>Stanje</th></tr>
  <tr><td>001_osnova</td><td><?= $tablica !== false ? 'primijenjeno (setup)' : '—' ?></td></tr>
  <?php foreach ($sve as $id): ?>
    <tr><td><?= e($id) ?></td><td><?= in_array($id, $gotove, true) ? 'primijenjeno' : '<strong>čeka primjenu</strong>' ?></td></tr>
  <?php endforeach; ?>
</table>
<?php if ($cekaju): ?>
<form method="post" class="forma" style="margin-top:14px">
  <?= csrf_polje() ?><input type="hidden" name="akcija" value="primijeni">
  <button class="btn" type="submit">Primijeni <?= count($cekaju) ?> <?= e(brg(count($cekaju), 'izmjenu', 'izmjene', 'izmjena')) ?></button>
</form>
<?php else: ?><p class="poruka">Baza je ažurna.</p><?php endif; ?>
<?php podnozje(); ?>
