<?php
declare(strict_types=1);
/**
 * Jednokratno postavljanje: stvara tablice i prvi račun (admin + trener).
 * Zaštita: traži SETUP_KEY iz soko-config.php i odbija rad čim postoji ijedan račun.
 * NAKON POSTAVLJANJA OBRIŠI OVU DATOTEKU S POSLUŽITELJA.
 */
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';

$kljuc = (string)cfg('setup_key', '');
if (strlen($kljuc) < 16) {
    http_response_code(403);
    exit('Postavi "setup_key" (najmanje 16 znakova) u soko-config.php.');
}

$pdo = db();

// Već postavljeno?
try {
    $broj = (int)$pdo->query('SELECT COUNT(*) FROM osoblje')->fetchColumn();
} catch (Throwable $e) {
    $broj = 0;   // tablice još ne postoje
}
if ($broj > 0) {
    http_response_code(403);
    exit('Već postavljeno. Obriši setup.php s poslužitelja.');
}

$greska = '';
$vrijednosti = ['ime' => '', 'prezime' => '', 'email' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $vrijednosti = [
        'ime' => trim((string)($_POST['ime'] ?? '')),
        'prezime' => trim((string)($_POST['prezime'] ?? '')),
        'email' => mb_strtolower(trim((string)($_POST['email'] ?? ''))),
    ];
    $l1 = (string)($_POST['lozinka'] ?? '');
    $l2 = (string)($_POST['lozinka2'] ?? '');

    if (!csrf_ok($_POST['csrf'] ?? null)) {
        $greska = 'Sesija je istekla, pokušaj ponovno.';
    } elseif (!hash_equals($kljuc, (string)($_POST['kljuc'] ?? ''))) {
        $greska = 'Ključ za postavljanje nije ispravan.';
    } elseif ($vrijednosti['ime'] === '' || $vrijednosti['prezime'] === '') {
        $greska = 'Upiši ime i prezime.';
    } elseif (!filter_var($vrijednosti['email'], FILTER_VALIDATE_EMAIL)) {
        $greska = 'E-mail nije ispravan.';
    } elseif (strlen($l1) < 10 || !preg_match('/[A-Z]/', $l1) || !preg_match('/[a-z]/', $l1) || !preg_match('/\d/', $l1)) {
        $greska = 'Lozinka: najmanje 10 znakova, veliko i malo slovo i broj.';
    } elseif ($l1 !== $l2) {
        $greska = 'Lozinke nisu iste.';
    } else {
        // Tablice
        $sql = schema_prilagodi((string)file_get_contents(__DIR__ . '/schema.sql'));
        foreach (array_filter(array_map('trim', explode(';', preg_replace('/^--.*$/m', '', $sql)))) as $naredba) {
            $pdo->exec($naredba);
        }
        $pdo->beginTransaction();
        $pdo->prepare('INSERT INTO osoblje (ime, prezime, email, lozinka_hash, uloga_admin, uloga_trener, aktivan, kreirano) VALUES (?,?,?,?,1,1,1,?)')
            ->execute([$vrijednosti['ime'], $vrijednosti['prezime'], $vrijednosti['email'], password_hash($l1, PASSWORD_DEFAULT), date('Y-m-d H:i:s')]);
        $osobljeId = (int)$pdo->lastInsertId();

        if (!empty($_POST['testni'])) {
            // Izmišljeni podaci za probu (nijedna stvarna osoba).
            $pdo->exec("INSERT INTO trening_grupe (naziv) VALUES ('Testna grupa')");
            $gid = (int)$pdo->lastInsertId();
            $pdo->prepare('INSERT INTO osoblje_grupe (osoblje_id, grupa_id) VALUES (?,?)')->execute([$osobljeId, $gid]);
            $ins = $pdo->prepare('INSERT INTO clanice (ime, prezime, godiste, aktivna) VALUES (?,?,?,1)');
            $veza = $pdo->prepare('INSERT INTO clanice_grupe (clanica_id, grupa_id) VALUES (?,?)');
            foreach ([['Prva', 'Testna', 2013], ['Druga', 'Testna', 2013], ['Treća', 'Testna', 2012], ['Četvrta', 'Testna', 2013], ['Peta', 'Testna', 2012], ['Šesta', 'Testna', 2014]] as $c) {
                $ins->execute($c);
                $veza->execute([(int)$pdo->lastInsertId(), $gid]);
            }
            $r = $pdo->prepare('INSERT INTO raspored_treninga (grupa_id, dan_tjedna, vrijeme_od, vrijeme_do, dvorana) VALUES (?,?,?,?,?)');
            for ($dan = 1; $dan <= 7; $dan++) {   // svaki dan, da se danas sigurno vidi trening
                $r->execute([$gid, $dan, '18:00', '19:30', 'Testna dvorana']);
            }
        }
        $pdo->commit();
        zaglavlje('Postavljeno');
        echo '<div class="card"><h1>Gotovo</h1><p>Tablice i tvoj račun su napravljeni.</p><p><strong>Sada obriši <code>setup.php</code> s poslužitelja</strong>, pa se prijavi.</p><a class="btn" href="login.php">Prijava</a></div>';
        podnozje();
        exit;
    }
}

zaglavlje('Postavljanje');
?>
<h1>Postavljanje SOKO</h1>
<form method="post" class="card" autocomplete="off">
  <?php if ($greska): ?><p class="greska" role="alert"><?= e($greska) ?></p><?php endif; ?>
  <?= csrf_polje() ?>
  <p><label>Ključ za postavljanje (iz soko-config.php)<br><input type="password" name="kljuc" required></label></p>
  <p><label>Ime<br><input name="ime" value="<?= e($vrijednosti['ime']) ?>" required></label></p>
  <p><label>Prezime<br><input name="prezime" value="<?= e($vrijednosti['prezime']) ?>" required></label></p>
  <p><label>E-mail (za prijavu)<br><input type="email" name="email" value="<?= e($vrijednosti['email']) ?>" required></label></p>
  <p><label>Lozinka<br><input type="password" name="lozinka" autocomplete="new-password" required></label></p>
  <p><label>Ponovi lozinku<br><input type="password" name="lozinka2" autocomplete="new-password" required></label></p>
  <p><label><input type="checkbox" name="testni" value="1" checked> Dodaj izmišljene testne podatke (Testna grupa, 6 igračica, trening svaki dan)</label></p>
  <button class="btn" type="submit">Postavi</button>
</form>
<?php podnozje(); ?>
