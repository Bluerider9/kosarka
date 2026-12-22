<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/auth.php';

$pdo = db(); $v = (string)($_GET['v'] ?? 'lozinka'); $v = $v === 'potvrda' ? 'potvrda' : 'lozinka'; $t = (string)($_GET['t'] ?? '');
$tok = token_dohvati($pdo, $t, $v); $g = []; $gotovo = null;

if ($tok && $v === 'potvrda') {
    $pdo->prepare('UPDATE fanovi SET potvrdjen = 1 WHERE id = ?')->execute([$tok['korisnik_id']]);
    $pdo->prepare('UPDATE pristupni_tokeni SET iskoristen = 1 WHERE id = ?')->execute([$tok['id']]);
    $st = $pdo->prepare('SELECT ime, email FROM fanovi WHERE id = ?'); $st->execute([$tok['korisnik_id']]); $f = $st->fetch();
    if ($f) { mail_posalji($pdo, $f['email'], '⭐ Hvala što nas pratiš! ⭐', 'Hvala što nas pratiš!', 'Bok, ' . e($f['ime']) . '! Tvoj SOKO račun prijatelja kluba je spreman.<br>Pratiš novosti, rezultate i kalendar utakmica, možeš donirati klubu i naručiti iz Ormara.', 'Otvori SOKO', base_url() . '/login.php', 'Ako registracija nije tvoja, javi nam se na info@zkkfalcons.hr.', '⭐'); }
    $gotovo = 'E-mail je potvrđen. Možeš se prijaviti.';
} elseif ($tok && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $l1 = (string)($_POST['lozinka'] ?? ''); $l2 = (string)($_POST['lozinka2'] ?? '');
    $min = $tok['tip_korisnika'] === 'osoblje' ? 10 : 8;
    if (!csrf_ok($_POST['csrf'] ?? null)) { $g[] = 'Sesija je istekla.'; }
    if ($l = lozinka_ok($l1, $min)) { $g[] = $l; }
    if ($l1 !== $l2) { $g[] = 'Lozinke nisu iste.'; }
    if (!$g) {
        $h = password_hash($l1, PASSWORD_DEFAULT); $id = (int)$tok['korisnik_id'];
        switch ($tok['tip_korisnika']) {
            case 'roditelj': $pdo->prepare('UPDATE roditelji SET lozinka_hash = ? WHERE id = ?')->execute([$h, $id]); $q = 'SELECT email FROM roditelji WHERE id = ?'; break;
            case 'igracica': $pdo->prepare('UPDATE igracice_racuni SET lozinka_hash = ? WHERE clanica_id = ?')->execute([$h, $id]); $q = 'SELECT email FROM igracice_racuni WHERE clanica_id = ?'; break;
            case 'fan': $pdo->prepare('UPDATE fanovi SET lozinka_hash = ? WHERE id = ?')->execute([$h, $id]); $q = 'SELECT email FROM fanovi WHERE id = ?'; break;
            default: $pdo->prepare('UPDATE osoblje SET lozinka_hash = ? WHERE id = ?')->execute([$h, $id]); $q = 'SELECT email FROM osoblje WHERE id = ?';
        }
        $pdo->prepare('UPDATE pristupni_tokeni SET iskoristen = 1 WHERE id = ?')->execute([$tok['id']]);
        $st = $pdo->prepare($q); $st->execute([$id]); $em = $st->fetchColumn();
        if ($em) { mail_posalji($pdo, (string)$em, '🔒 Lozinka je promijenjena 🔒', 'Lozinka je promijenjena', 'Lozinka za vaš SOKO račun promijenjena je ' . date('d.m.Y. \u H:i') . '.<br>Ako ste to bili vi, ne trebate ništa poduzeti.', null, null, 'Ako niste vi, odmah nam se javite na info@zkkfalcons.hr.', '🔒'); }
        $gotovo = 'Lozinka je postavljena. Možeš se prijaviti.';
    }
}
zaglavlje('Lozinka');
?>
<div class="reg"><div class="card">
<?php if ($gotovo): ?><h1>Gotovo</h1><p class="ok"><?= e($gotovo) ?></p><a class="btn" href="login.php">Prijava</a>
<?php elseif (!$tok): ?><h1>Link nije valjan</h1><p class="greska">Link je istekao ili je već iskorišten.</p><p><a href="zaboravljena.php">Zatraži novi link</a></p>
<?php else: ?><h1>Postavi lozinku</h1><?php foreach ($g as $x): ?><p class="greska"><?= e($x) ?></p><?php endforeach; ?>
<form method="post"><?= csrf_polje() ?>
<label>Lozinka<input type="password" name="lozinka" autocomplete="new-password" required></label>
<label>Ponovi lozinku<input type="password" name="lozinka2" autocomplete="new-password" required></label>
<p class="opis">Najmanje 8 znakova, veliko slovo, malo slovo i broj.</p>
<button class="btn" type="submit">Spremi lozinku</button></form><?php endif; ?></div></div>
<?php podnozje(); ?>
