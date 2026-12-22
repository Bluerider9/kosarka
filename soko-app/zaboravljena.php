<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/auth.php';

$pdo = db(); $poslano = false; $mail = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && csrf_ok($_POST['csrf'] ?? null)) {
    $mail = mb_strtolower(trim((string)($_POST['email'] ?? '')));
    $ip = klijent_ip();
    $st = $pdo->prepare('SELECT COUNT(*) FROM login_pokusaji WHERE ip = ? AND vrijeme > ?'); $st->execute([$ip, time() - 3600]);
    if ($mail !== '' && (int)$st->fetchColumn() < 10) {
        $pdo->prepare('INSERT INTO login_pokusaji (email, ip, vrijeme) VALUES (?,?,?)')->execute(['zab:' . $mail, $ip, time()]);
        foreach ([['roditelj', 'SELECT id FROM roditelji WHERE email = ? AND aktivan = 1'], ['igracica', 'SELECT clanica_id FROM igracice_racuni WHERE email = ? AND aktivan = 1'], ['fan', 'SELECT id FROM fanovi WHERE email = ? AND potvrdjen = 1'], ['osoblje', 'SELECT id FROM osoblje WHERE email = ? AND aktivan = 1']] as [$tip, $q]) {
            $s = $pdo->prepare($q); $s->execute([$mail]); $id = $s->fetchColumn();
            if ($id) {
                $t = token_izdaj($pdo, 'lozinka', $tip, (int)$id, 1);
                mail_posalji($pdo, $mail, '🔑 Zaboravili ste lozinku? 🔑', 'Zaboravili ste lozinku?', 'Kliknite na gumb i postavite novu lozinku.', 'Postavi novu lozinku', base_url() . '/lozinka.php?t=' . $t, 'Link vrijedi 1 sat. Ako zahtjev niste poslali vi, zanemarite ovaj e-mail. Vaša lozinka ostaje ista.', '🔑');
                break;
            }
        }
    }
    $poslano = true;
}
zaglavlje('Zaboravljena lozinka');
?>
<div class="reg"><p><a href="login.php">‹ Prijava</a></p><div class="card"><h1>Zaboravljena lozinka</h1>
<?php if ($poslano): ?><p class="ok">Provjeri e-mail. Ako za adresu <?= e($mail) ?> postoji račun, poslali smo link (vrijedi 1 sat).</p>
<?php else: ?><form method="post"><?= csrf_polje() ?><label>E-mail<input type="email" name="email" required></label><button class="btn" type="submit">Pošalji link</button></form><?php endif; ?></div></div>
<?php podnozje(); ?>
