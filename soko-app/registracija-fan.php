<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/auth.php';

$pdo = db(); $g = []; $v = $_POST; $gotovo = false;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $ime = trim((string)($v['ime'] ?? '')); $mail = mb_strtolower(trim((string)($v['email'] ?? ''))); $spol = (string)($v['spol'] ?? '');
    $l1 = (string)($v['lozinka'] ?? ''); $l2 = (string)($v['lozinka2'] ?? '');
    if (!csrf_ok($v['csrf'] ?? null)) { $g[] = 'Sesija je istekla. Pokušaj ponovno.'; }
    if ($ime === '') { $g[] = 'Upiši ime.'; }
    if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) { $g[] = 'E-mail nije ispravan.'; }
    if (!in_array($spol, ['M', 'Z'], true)) { $g[] = 'Odaberi spol.'; }
    if ($l = lozinka_ok($l1, 8)) { $g[] = $l; }
    if ($l1 !== $l2) { $g[] = 'Lozinke nisu iste.'; }
    if (empty($v['privola'])) { $g[] = 'Privola je obavezna.'; }
    if (!$g) {
        $zauzet = false;
        foreach (['SELECT COUNT(*) FROM roditelji WHERE email = ?', 'SELECT COUNT(*) FROM igracice_racuni WHERE email = ?', 'SELECT COUNT(*) FROM fanovi WHERE email = ?', 'SELECT COUNT(*) FROM osoblje WHERE email = ?'] as $q) {
            $st = $pdo->prepare($q); $st->execute([$mail]); if ($st->fetchColumn() > 0) { $zauzet = true; }
        }
        if (!$zauzet) {
            $pdo->prepare('INSERT INTO fanovi (ime, email, spol, lozinka_hash, potvrdjen, kreirano) VALUES (?,?,?,?,0,?)')->execute([$ime, $mail, $spol, password_hash($l1, PASSWORD_DEFAULT), date('Y-m-d H:i:s')]);
            $id = (int)$pdo->lastInsertId();
            $t = token_izdaj($pdo, 'potvrda', 'fan', $id, 24);
            mail_posalji($pdo, $mail, '✉️ Potvrdi svoj e-mail ✉️', 'Potvrdi svoj e-mail', 'Bok, ' . e($ime) . '! Još samo jedan korak do tvog SOKO računa prijatelja kluba. Potvrdi da je ovo tvoja e-mail adresa.',
                'Potvrdi e-mail', base_url() . '/lozinka.php?v=potvrda&t=' . $t, 'Link vrijedi 24 sata. Ako registracija nije tvoja, zanemari ovaj e-mail.', '✉️');
        }
        $gotovo = true;   // ista poruka bez obzira je li adresa zauzeta
    }
}
zaglavlje('Prijatelj kluba');
?>
<div class="reg"><p><a href="registracija.php">‹ Natrag</a></p>
<?php if ($gotovo): ?><div class="card"><h1>Potvrdi e-mail</h1><p class="ok">Ako adresa može biti registrirana, poslali smo link za potvrdu. Nakon potvrde možeš se prijaviti.</p></div><?php else: ?>
<form method="post" class="card"><?= csrf_polje() ?><h1>Postani prijatelj kluba</h1>
<?php foreach ($g as $x): ?><p class="greska"><?= e($x) ?></p><?php endforeach; ?>
<label>Ime<input type="text" name="ime" value="<?= e($v['ime'] ?? '') ?>" required></label>
<label>E-mail<input type="email" name="email" value="<?= e($v['email'] ?? '') ?>" required></label>
<label>Spol<select name="spol"><option value="">—</option><option value="Z"<?= ($v['spol'] ?? '') === 'Z' ? ' selected' : '' ?>>Ženski</option><option value="M"<?= ($v['spol'] ?? '') === 'M' ? ' selected' : '' ?>>Muški</option></select></label>
<label>Lozinka<input type="password" name="lozinka" autocomplete="new-password" required></label>
<label>Ponovi lozinku<input type="password" name="lozinka2" autocomplete="new-password" required></label>
<p class="opis">Najmanje 8 znakova, veliko slovo, malo slovo i broj.</p>
<label class="kv"><input type="checkbox" name="privola" value="1"> Dajem privolu za obradu osobnih podataka prema Pravilima privatnosti kluba.</label>
<button class="btn" type="submit">Registriraj se</button></form><?php endif; ?></div>
<?php podnozje(); ?>
