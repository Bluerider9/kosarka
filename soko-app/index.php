<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';

$k = trazi_prijavu();
if (!empty($k['uloga_admin']) && !je_mobitel() && empty($_GET['mob'])) { preusmjeri('admin.php'); }
if (empty($_GET['stara'])) { preusmjeri('trener.php'); }
$grupe = grupe_korisnika($k);
$pdo = db();

$danas = date('Y-m-d');
$dani = [];   // sljedećih 7 dana: [datum => [treninzi]]
for ($i = 0; $i < 7; $i++) {
    $d = date('Y-m-d', strtotime("$danas +$i day"));
    $dani[$d] = [];
}

if ($grupe) {
    $ids = array_map(fn($g) => (int)$g['id'], $grupe);
    $in = implode(',', array_fill(0, count($ids), '?'));
    $st = $pdo->prepare("SELECT r.*, g.naziv FROM raspored_treninga r JOIN trening_grupe g ON g.id = r.grupa_id WHERE r.grupa_id IN ($in) ORDER BY r.vrijeme_od");
    $st->execute($ids);
    $raspored = $st->fetchAll();
    foreach ($dani as $d => $_) {
        $n = (int)date('N', strtotime($d));
        foreach ($raspored as $r) {
            if ((int)$r['dan_tjedna'] === $n) {
                $dani[$d][] = $r;
            }
        }
    }
}

$GLOBALS['SHELL'] = 'usr';
$GLOBALS['APPHDR'] = ['Početna', $k['ime'], '<a class="cog" href="index.php" aria-label="Početna">' . ikona('home', 22) . '</a>' . ($k['uloga_admin'] ? '<a class="cog" href="admin.php" aria-label="Admin">' . ikona('cog', 22) . '</a>' : '') . '<form method="post" action="logout.php" style="margin:0">' . csrf_polje() . '<button class="cog" type="submit" aria-label="Odjava">' . ikona('lock', 22) . '</button></form>'];
zaglavlje('Početna', $k);
?>
<h1>Bok, <?= e($k['ime']) ?></h1>
<?php if ($k['uloga_admin']): ?><a class="card" href="admin.php"><strong>Admin panel</strong><div class="muted">Članice, trening grupe, raspored, osoblje</div></a><?php endif; ?>

<?php if (!$grupe): ?>
  <div class="card"><p>Još nisi dodijeljen/a nijednoj trening grupi. Admin ti je treba dodijeliti.</p></div>
<?php endif; ?>

<?php foreach ($dani as $d => $tren): ?>
  <?php if ($d !== $danas && !$tren) { continue; } ?>
  <h2 class="dan"><?= $d === $danas ? 'Danas' : e(datum_hr($d)) ?> <small><?= e(date('j.n.', strtotime($d))) ?></small></h2>
  <?php if (!$tren): ?>
    <div class="card muted">Danas nema treninga.</div>
  <?php endif; ?>
  <?php foreach ($tren as $r): ?>
    <a class="card tr" href="dolasci.php?grupa=<?= (int)$r['grupa_id'] ?>&amp;datum=<?= e($d) ?>">
      <div>
        <strong><?= e($r['naziv']) ?></strong>
        <div class="muted"><?= e($r['vrijeme_od']) ?>–<?= e($r['vrijeme_do']) ?><?= $r['dvorana'] !== '' ? ' · ' . e($r['dvorana']) : '' ?></div>
      </div>
      <span class="btn sm">Dolasci</span>
    </a>
  <?php endforeach; ?>
<?php endforeach; ?>
<?php podnozje(); ?>
