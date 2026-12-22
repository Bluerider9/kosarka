<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/auth.php';

if (($ko = korisnik())) {
    preusmjeri(!empty($ko['uloga_admin']) && !je_mobitel() ? 'admin.php' : 'index.php');
}
if (korisnik_app()) {
    preusmjeri('app.php');
}

const DUMMY_HASH = '$2y$10$NRmLDjmxiBXoOc6ODENXyuSQu3DHV9UVL7Dwzv1bA3NBnqZLv1ld.';

$greska = '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = mb_strtolower(trim((string)($_POST['email'] ?? '')));
    $lozinka = (string)($_POST['lozinka'] ?? '');
    $pdo = db();
    $ip = klijent_ip();
    $od = time() - LOGIN_HLADENJE;

    $st = $pdo->prepare('SELECT COUNT(*) FROM login_pokusaji WHERE email = ? AND vrijeme > ?');
    $st->execute([$email, $od]);
    $poEmailu = (int)$st->fetchColumn();
    $st = $pdo->prepare('SELECT COUNT(*) FROM login_pokusaji WHERE ip = ? AND vrijeme > ?');
    $st->execute([$ip, $od]);
    $poIp = (int)$st->fetchColumn();

    if (!csrf_ok($_POST['csrf'] ?? null)) {
        $greska = 'Sesija je istekla. Pokušaj ponovno.';
    } elseif ($poEmailu >= LOGIN_POKUSAJA || $poIp >= LOGIN_POKUSAJA_IP) {
        // Isto vrijedi i s ispravnom lozinkom dok traje hlađenje.
        $greska = 'Previše pogrešnih pokušaja. Pokušaj ponovno za 20 minuta.';
    } else {
        $st = $pdo->prepare('SELECT id, lozinka_hash, uloga_admin, uloga_trener, aktivan FROM osoblje WHERE email = ?');
        $st->execute([$email]);
        $o = $st->fetch();
        $ok = password_verify($lozinka, $o['lozinka_hash'] ?? DUMMY_HASH);
        if ($o && $ok && $o['aktivan'] && ($o['uloga_admin'] || $o['uloga_trener'])) {
            $pdo->prepare('DELETE FROM login_pokusaji WHERE email = ?')->execute([$email]);
            session_regenerate_id(true);
            $_SESSION['osoblje_id'] = (int)$o['id'];
            preusmjeri($o['uloga_admin'] && !je_mobitel() ? 'admin.php' : 'index.php');
        }
        $ap = app_prijava_provjeri($pdo, $email, $lozinka);
        if ($ap) {
            $pdo->prepare('DELETE FROM login_pokusaji WHERE email = ?')->execute([$email]);
            session_regenerate_id(true);
            $_SESSION['app'] = ['tip' => $ap[0], 'id' => $ap[1]];
            preusmjeri('app.php');
        }
        $pdo->prepare('INSERT INTO login_pokusaji (email, ip, vrijeme) VALUES (?, ?, ?)')->execute([$email, $ip, time()]);
        $greska = 'E-mail ili lozinka nisu ispravni.';   // ista poruka bez obzira postoji li račun
    }
}

zaglavlje('Prijava');
?>
<div class="login">
  <img class="logo" src="assets/soko-logo-light.svg" alt="SOKO" width="180">
  <form method="post" class="card" autocomplete="on">
    <h1>Prijava</h1>
    <?php if ($greska): ?><p class="greska" role="alert"><?= e($greska) ?></p><?php endif; ?>
    <?= csrf_polje() ?>
    <label>E-mail
      <input type="email" name="email" value="<?= e($email) ?>" autocomplete="username" required autofocus>
    </label>
    <label>Lozinka
      <input type="password" name="lozinka" autocomplete="current-password" required>
    </label>
    <button class="btn" type="submit">Prijavi se</button>
    <p class="sitno"><a href="zaboravljena.php">Zaboravljena lozinka?</a> · <a href="registracija.php">Nemaš račun? Registriraj se</a></p>
  </form>
</div>
<?php podnozje(); ?>
