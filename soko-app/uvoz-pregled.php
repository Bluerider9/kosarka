<?php
declare(strict_types=1);
// JEDNOKRATNO: ispisuje samo STRUKTURU stare baze (tablice, nazivi stupaca, broj redaka).
// Ne čita i ne ispisuje nikakve osobne podatke. Nakon korištenja obriši s poslužitelja.
require __DIR__ . '/lib/bootstrap.php';
sigurnosna_zaglavlja();
pokreni_sesiju();

$kljuc = (string) cfg('setup_key', '');
$izlaz = null; $greska = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_ok($_POST['csrf'] ?? null)) { $greska = 'Istekla sesija, osvježi stranicu.'; }
    elseif (strlen($kljuc) < 16 || !hash_equals($kljuc, (string) ($_POST['kljuc'] ?? ''))) { $greska = 'Neispravan ključ.'; }
    else {
        try {
            $baza = preg_replace('/[^A-Za-z0-9_]/', '', (string) ($_POST['baza'] ?? ''));
            $pdo = new PDO('mysql:host=' . cfg('db_host', 'localhost') . ';dbname=' . $baza . ';charset=utf8mb4',
                (string) ($_POST['korisnik'] ?? ''), (string) ($_POST['lozinka'] ?? ''),
                [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
            $izlaz = '';
            foreach ($pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN) as $t) {
                $t = (string) $t;
                $n = (int) $pdo->query('SELECT COUNT(*) FROM `' . str_replace('`', '', $t) . '`')->fetchColumn();
                $st = [];
                foreach ($pdo->query('SHOW COLUMNS FROM `' . str_replace('`', '', $t) . '`')->fetchAll(PDO::FETCH_ASSOC) as $c) {
                    $st[] = $c['Field'] . ' ' . $c['Type'];
                }
                $izlaz .= $t . ' (' . $n . " redaka)\n  " . implode("\n  ", $st) . "\n\n";
            }
        } catch (Throwable $x) {
            $greska = 'Spajanje nije uspjelo (provjeri korisnika, lozinku i da korisnik ima pravo na tu bazu).';
        }
    }
}
zaglavlje('Struktura stare baze');
?>
<main class="wrap">
  <h1>Struktura stare baze</h1>
  <?php if ($greska): ?><p class="err"><?= e($greska) ?></p><?php endif; ?>
  <?php if ($izlaz !== null): ?>
    <p>Samo nazivi tablica i stupaca, bez podataka. Kopiraj i pošalji.</p>
    <pre><?= e($izlaz) ?></pre>
  <?php else: ?>
  <form method="post" autocomplete="off">
    <?= csrf_polje() ?>
    <label>Ključ za postavljanje<input type="password" name="kljuc" required></label>
    <label>Stara baza<input name="baza" value="bluerder_portalwebapp" required></label>
    <label>Korisnik baze s pravom čitanja stare baze<input name="korisnik" required></label>
    <label>Lozinka tog korisnika<input type="password" name="lozinka"></label>
    <button type="submit">Prikaži strukturu</button>
  </form>
  <?php endif; ?>
</main>
<?php podnozje(); ?>
