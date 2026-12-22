<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';
require __DIR__ . '/lib/clanarine.php';

require __DIR__ . '/lib/auth.php';
$pdo = db();
$k = korisnik();
if (!$k || !$k['uloga_admin']) {
    $k = korisnik_app();
    if (!$k || $k['tip'] !== 'roditelj') { preusmjeri('login.php'); }
    $mojaDjeca = $pdo->prepare('SELECT clanica_id FROM clanice_roditelji WHERE roditelj_id = ?'); $mojaDjeca->execute([$k['id']]);
    $mojaDjeca = array_map('intval', $mojaDjeca->fetchAll(PDO::FETCH_COLUMN));
    $je_rod = true;
} else { $je_rod = false; }
$st = $pdo->prepare('SELECT cl.*, c.ime, c.prezime FROM clanarine cl JOIN clanice c ON c.id = cl.clanica_id WHERE cl.id = ?');
$st->execute([(int)($_GET['id'] ?? 0)]);
$cl = $st->fetch();
if (!$cl || ($je_rod && (!in_array((int)$cl['clanica_id'], $mojaDjeca, true) || $cl['status'] === 'izradena'))) { http_response_code(404); exit('Uplatnica ne postoji.'); }

$klub = klub_podaci($pdo);
$platitelj = platitelj_clanice($pdo, (int)$cl['clanica_id']);
$opis = opis_placanja((int)$cl['godina'], (int)$cl['mjesec']);
$hub3 = hub3_tekst($klub, $platitelj, (float)$cl['iznos'], $cl['poziv_na_broj'], $opis);

zaglavlje('Uplatnica', $k, true);
?>
<p class="noprint"><a href="<?= $je_rod ? 'app.php?s=clanarina' : 'admin-clanarine.php' ?>">‹ Natrag</a> · <button class="btn sm" type="button" onclick="window.print()">Isprintaj / PDF</button></p>
<?php if ($klub['iban'] === ''): ?><p class="poruka err noprint">IBAN kluba nije upisan (Članarine → Postavke). Barkod i uplatnica bez njega ne vrijede.</p><?php endif; ?>
<section class="uplatnica">
  <header>
    <img src="assets/falcons-emblem.svg" alt="" width="54" height="54">
    <div><strong><?= e($klub['naziv']) ?></strong><br><?= e($klub['adresa']) ?>, <?= e($klub['grad']) ?><?= $klub['oib'] ? '<br>OIB: ' . e($klub['oib']) : '' ?></div>
  </header>
  <h2>Podaci o dugovanju</h2>
  <table class="tbl">
    <tr><th>Iznos</th><td><?= e(novac((float)$cl['iznos'])) ?></td></tr>
    <tr><th>Platitelj</th><td><?= e($platitelj) ?></td></tr>
    <tr><th>Model i poziv na broj</th><td>HR00 <?= e($cl['poziv_na_broj']) ?></td></tr>
    <tr><th>Opis plaćanja</th><td><?= e($opis) ?> Dospijeće: <?= e(datum_u_hr($cl['dospijece'])) ?></td></tr>
    <tr><th>Broj računa (IBAN)</th><td><?= e($klub['iban'] ?: '—') ?></td></tr>
    <tr><th>Primatelj</th><td><?= e($klub['naziv']) ?></td></tr>
  </table>
  <div class="barkod-okvir"><div id="barkod" data-hub3="<?= e($hub3) ?>"></div></div>
</section>
<?php podnozje('bwip-js.js,uplatnica.js'); ?>
