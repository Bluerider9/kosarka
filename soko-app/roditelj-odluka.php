<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/auth.php';
require __DIR__ . '/lib/admin.php';

$pdo = db(); $t = (string)($_GET['t'] ?? ''); $o = ($_GET['o'] ?? '') === 'da' ? 'da' : 'ne';
$tok = token_dohvati($pdo, $t, 'igr_odluka'); $poruka = 'Link je istekao ili je već iskorišten.'; $ok = false;
if ($tok && $_SERVER['REQUEST_METHOD'] === 'POST' && csrf_ok($_POST['csrf'] ?? null)) {
    $st = $pdo->prepare("SELECT * FROM prijave WHERE id = ? AND status = 'roditelj'"); $st->execute([$tok['korisnik_id']]); $p = $st->fetch();
    if ($p) {
        $d = json_decode($p['podaci'], true);
        $pdo->prepare('UPDATE pristupni_tokeni SET iskoristen = 1 WHERE tip_korisnika = ? AND korisnik_id = ? AND vrsta = ?')->execute(['prijava', $p['id'], 'igr_odluka']);
        if ($o === 'da') {
            $pdo->prepare("UPDATE prijave SET status = 'ceka' WHERE id = ?")->execute([$p['id']]);
            $poruka = 'Hvala, zahtjev je poslan klubu na odobrenje.';
        } else {
            $pdo->prepare("UPDATE prijave SET status = 'odbijeno', razlog = ? WHERE id = ?")->execute(['Roditelj nije potvrdio zahtjev.', $p['id']]);
            mail_posalji($pdo, $d['email'], 'Zahtjev nije potvrđen', 'Zahtjev nije potvrđen', 'Roditelj nije potvrdio tvoj zahtjev za vlastiti račun.', null, null, 'Ako misliš da je došlo do greške, javi se na info@zkkfalcons.hr.');
            $poruka = 'Zahtjev je odbijen.';
        }
        $ok = true;
    }
}
zaglavlje('Zahtjev igračice');
?>
<div class="reg"><div class="card"><h1>Zahtjev igračice</h1>
<?php if ($ok || !$tok): ?><p class="<?= $ok ? 'ok' : 'greska' ?>"><?= e($poruka) ?></p>
<?php else: ?><p>Želite li <?= $o === 'da' ? 'potvrditi' : 'odbiti' ?> zahtjev za vlastiti račun igračice?</p>
<form method="post"><?= csrf_polje() ?><button class="btn" type="submit"><?= $o === 'da' ? 'Potvrdi zahtjev' : 'Odbij zahtjev' ?></button></form><?php endif; ?></div></div>
<?php podnozje(); ?>
