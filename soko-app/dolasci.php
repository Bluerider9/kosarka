<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';

$k = trazi_prijavu();
$grupaId = (int)($_GET['grupa'] ?? 0);
$datum = (string)($_GET['datum'] ?? date('Y-m-d'));

$d = DateTime::createFromFormat('Y-m-d', $datum);
if (!$d || $d->format('Y-m-d') !== $datum || !smije_grupu($k, $grupaId)) {
    http_response_code(404);
    zaglavlje('Nije pronađeno', $k);
    echo '<div class="card"><p>Trening nije pronađen.</p><a class="btn" href="index.php">Natrag</a></div>';
    podnozje();
    exit;
}

$pdo = db();
$st = $pdo->prepare('SELECT naziv FROM trening_grupe WHERE id = ?');
$st->execute([$grupaId]);
$grupa = $st->fetch();

$st = $pdo->prepare('SELECT c.id, c.ime, c.prezime FROM clanice c JOIN clanice_grupe cg ON cg.clanica_id = c.id WHERE cg.grupa_id = ? AND c.aktivna = 1 ORDER BY c.prezime, c.ime');
$st->execute([$grupaId]);
$clanice = $st->fetchAll();

$st = $pdo->prepare('SELECT clanica_id, status, minute_kasnjenja, razlog FROM dolasci WHERE grupa_id = ? AND datum = ?');
$st->execute([$grupaId, $datum]);
$stanje = [];
foreach ($st->fetchAll() as $r) {
    $stanje[(int)$r['clanica_id']] = $r;
}

$buducnost = $datum > date('Y-m-d');
$n = count($clanice);

$GLOBALS['SHELL'] = 'usr';
$GLOBALS['APPHDR'] = ['Dolasci', $k['ime'], '<a class="cog" href="index.php" aria-label="Početna">' . ikona('home', 22) . '</a>' . ($k['uloga_admin'] ? '<a class="cog" href="admin.php" aria-label="Admin">' . ikona('cog', 22) . '</a>' : '') . '<form method="post" action="logout.php" style="margin:0">' . csrf_polje() . '<button class="cog" type="submit" aria-label="Odjava">' . ikona('lock', 22) . '</button></form>'];
zaglavlje('Dolasci', $k);
?>
<p><a class="link" href="index.php">‹ Natrag</a></p>
<h1><?= e($grupa['naziv']) ?></h1>
<p class="muted"><?= e(datum_hr($datum)) ?></p>

<?php if ($buducnost): ?>
  <div class="card muted">Dolasci se mogu bilježiti tek na dan treninga.</div>
<?php endif; ?>

<div id="dolasci"
     data-csrf="<?= e(csrf()) ?>"
     data-grupa="<?= $grupaId ?>"
     data-datum="<?= e($datum) ?>"
     data-zakljucano="<?= $buducnost ? '1' : '0' ?>">
  <p class="muted" id="zbroj"><?= $n ?> <?= brg($n, 'igračica', 'igračice', 'igračica') ?></p>

  <?php if (!$clanice): ?>
    <div class="card muted">U ovoj grupi još nema igračica.</div>
  <?php endif; ?>

  <?php foreach ($clanice as $c):
      $s = $stanje[(int)$c['id']] ?? null;
      $status = $s['status'] ?? '';
  ?>
    <div class="red st-<?= e($status) ?>" data-id="<?= (int)$c['id'] ?>">
      <div class="ime"><?= e($c['prezime'] . ' ' . $c['ime']) ?>
        <small class="info"><?php
          if ($status === 'kasni') { echo 'Kasni ' . (int)$s['minute_kasnjenja'] . ' min'; }
          if ($status === 'rano') { echo 'Otišla ranije · ' . e($s['razlog'] ?? ''); }
        ?></small>
      </div>
      <div class="gumbi" role="group" aria-label="Dolazak">
        <button type="button" class="g g-nije<?= $status === 'nije' ? ' on' : '' ?>" data-s="nije" title="Nije došla">✕</button>
        <button type="button" class="g g-kasni<?= $status === 'kasni' ? ' on' : '' ?>" data-s="kasni" title="Kasni">⏱</button>
        <button type="button" class="g g-rano<?= $status === 'rano' ? ' on' : '' ?>" data-s="rano" title="Otišla ranije">!</button>
        <button type="button" class="g g-dosla<?= $status === 'dosla' ? ' on' : '' ?>" data-s="dosla" title="Došla">✓</button>
      </div>
      <div class="dodatak" hidden>
        <input type="number" class="min" min="1" max="120" inputmode="numeric" placeholder="Minuta kašnjenja" hidden>
        <input type="text" class="razlog" maxlength="200" placeholder="Razlog" hidden>
        <button type="button" class="btn sm spremi">Spremi</button>
        <button type="button" class="link odustani">Odustani</button>
      </div>
    </div>
  <?php endforeach; ?>
  <p class="muted" id="poruka" aria-live="polite"></p>
</div>
<?php podnozje('dolasci.js'); ?>
