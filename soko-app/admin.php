<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';

$k = trazi_admina();
$pdo = db();
$n = fn(string $sql) => (int)$pdo->query($sql)->fetchColumn();
$aktivne = $n('SELECT COUNT(*) FROM clanice WHERE aktivna = 1');
$neaktivne = $n('SELECT COUNT(*) FROM clanice WHERE aktivna = 0');
$bezGrupe = $n('SELECT COUNT(*) FROM clanice c WHERE c.aktivna = 1 AND NOT EXISTS (SELECT 1 FROM clanice_grupe cg WHERE cg.clanica_id = c.id)');
$grupe = $n('SELECT COUNT(*) FROM trening_grupe');
$treneri = $n('SELECT COUNT(*) FROM osoblje WHERE aktivan = 1 AND uloga_trener = 1');
$treninga = $n('SELECT COUNT(*) FROM raspored_treninga');

admin_zaglavlje('Admin', $k, 'admin.php');
?>
<h1>Pregled</h1>
<div class="brojke">
  <div class="card"><strong><?= $aktivne ?></strong>Aktivnih članica<?= $neaktivne ? '<div class="muted">' . $neaktivne . ' neaktivnih</div>' : '' ?></div>
  <div class="card"><strong><?= $grupe ?></strong>Trening grupa</div>
  <div class="card"><strong><?= $treneri ?></strong>Aktivnih trenera</div>
  <div class="card"><strong><?= $treninga ?></strong>Tjednih termina</div>
</div>
<?php if ($bezGrupe): ?>
  <a class="card" href="admin-clanice.php?grupa=0"><strong>Bez trening grupe:</strong> <?= $bezGrupe ?> <?= e(brg($bezGrupe, 'aktivna članica', 'aktivne članice', 'aktivnih članica')) ?>. Aktivna članica mora biti u barem jednoj grupi.</a>
<?php endif; ?>
<?php if (!$grupe): ?>
  <a class="card" href="admin-grupe.php">Počni tako da dodaš trening grupe.</a>
<?php endif; ?>
<?php podnozje(); ?>
