<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/auth.php';

$pdo = db(); $g = []; $v = $_POST; $gotovo = null;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $f = fn($k) => trim((string)($v[$k] ?? ''));
    $ime = $f('ime'); $prez = $f('prezime'); $oib = $f('oib'); $dat = datum_iz_hr($f('datum')); $mail = mb_strtolower($f('email'));
    if (!csrf_ok($v['csrf'] ?? null)) { $g[] = 'Sesija je istekla. Pokušaj ponovno.'; }
    if ($ime === '' || $prez === '') { $g[] = 'Upiši ime i prezime.'; }
    if (!$dat) { $g[] = 'Datum rođenja upiši u obliku dd.mm.gggg.'; }
    if (!oib_ok($oib)) { $g[] = 'OIB nije ispravan.'; }
    if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) { $g[] = 'E-mail nije ispravan.'; }
    $poznata = null; $punoljetna = false;
    if (!$g) {
        $punoljetna = je_punoljetna_sezona((int)substr((string)$dat, 0, 4));
        $poznata = nadji_clanicu($pdo, $ime, $prez, (string)$dat, $oib);
        foreach (['SELECT COUNT(*) FROM roditelji WHERE email = ?', 'SELECT COUNT(*) FROM igracice_racuni WHERE email = ?', 'SELECT COUNT(*) FROM fanovi WHERE email = ?'] as $q) {
            $st = $pdo->prepare($q); $st->execute([$mail]);
            if ($st->fetchColumn() > 0) { $g[] = 'Ta se e-mail adresa već koristi. Upiši svoju vlastitu adresu.'; break; }
        }
        if ($poznata) { $st = $pdo->prepare('SELECT COUNT(*) FROM igracice_racuni WHERE clanica_id = ?'); $st->execute([$poznata['id']]); if ($st->fetchColumn() > 0) { $g[] = 'Za ovu igračicu račun već postoji. Prijavi se.'; } }
        if (!$poznata && !$punoljetna) { $g[] = 'Nismo te pronašli među članicama. Roditelj prvo mora upisati tebe u klub.'; }
        if (!$poznata && $punoljetna && ($f('mobitel') === '' || $f('adresa') === '')) { $g[] = 'Upiši adresu i mobitel.'; }
    }
    if (!$g) {
        $podaci = ['ime' => $ime, 'prezime' => $prez, 'datum' => $dat, 'oib' => $oib, 'email' => $mail, 'clanica_id' => $poznata['id'] ?? null,
            'adresa' => $f('adresa'), 'postanski' => $f('postanski'), 'mjesto' => $f('mjesto'), 'mobitel' => $f('mobitel'), 'majica' => $f('majica')];
        if ($punoljetna) {
            $pdo->prepare('INSERT INTO prijave (tip, status, podaci, kreirano) VALUES (?,?,?,?)')->execute(['igr', 'ceka', json_encode($podaci, JSON_UNESCAPED_UNICODE), date('Y-m-d H:i:s')]);
            $gotovo = 'Zahtjev je poslan klubu. Kad ga klub potvrdi, stiže ti e-mail s linkom za lozinku.';
        } else {
            $st = $pdo->prepare('SELECT r.id, r.email FROM roditelji r JOIN clanice_roditelji cr ON cr.roditelj_id = r.id WHERE cr.clanica_id = ? AND r.aktivan = 1'); $st->execute([$poznata['id']]);
            $rod = $st->fetchAll();
            if (!$rod) { $g[] = 'Roditelj još nema račun u aplikaciji. Neka se prvo prijavi.'; }
            else {
                $pdo->prepare('INSERT INTO prijave (tip, status, podaci, kreirano) VALUES (?,?,?,?)')->execute(['igr', 'roditelj', json_encode($podaci, JSON_UNESCAPED_UNICODE), date('Y-m-d H:i:s')]);
                $pid = (int)$pdo->lastInsertId();
                foreach ($rod as $r) {
                    $t = token_izdaj($pdo, 'igr_odluka', 'prijava', $pid, 7 * 24);
                    mail_posalji($pdo, $r['email'], '🏀 ' . $ime . ' želi vlastiti račun 🏀', $ime . ' želi vlastiti račun',
                        e($ime . ' ' . $prez) . ' zatražila je vlastiti račun u SOKO aplikaciji (e-mail računa: ' . e($mail) . ').<br>Račun joj omogućuje da sama javlja dolaske, prati raspored i skuplja Falcoine. Vi i dalje vidite sve i primate sve obavijesti.',
                        'Potvrdi zahtjev', base_url() . '/roditelj-odluka.php?t=' . $t . '&o=da', 'Zahtjev vrijedi 7 dana. Ako ne prepoznajete zahtjev, odbijte ga: ' . base_url() . '/roditelj-odluka.php?t=' . $t . '&o=ne', '🏀');
                }
                $gotovo = 'Zahtjev je poslan e-mailom roditelju (' . implode(', ', array_map(fn($r) => maskiraj_email($r['email']), $rod)) . '). Kad ga potvrdi, odlučuje klub.';
            }
        }
    }
}
zaglavlje('Registracija igračice');
?>
<div class="reg"><p><a href="registracija.php">‹ Natrag</a></p>
<?php if ($gotovo): ?><div class="card"><h1>Zahtjev poslan</h1><p class="ok"><?= e($gotovo) ?></p></div><?php else: ?>
<form method="post" class="card"><?= csrf_polje() ?><h1>Registracija igračice</h1>
<?php foreach ($g as $x): ?><p class="greska"><?= e($x) ?></p><?php endforeach; ?>
<label>Ime<input type="text" name="ime" value="<?= e($v['ime'] ?? '') ?>" required></label>
<label>Prezime<input type="text" name="prezime" value="<?= e($v['prezime'] ?? '') ?>" required></label>
<label>Datum rođenja (dd.mm.gggg)<input type="text" name="datum" inputmode="numeric" value="<?= e($v['datum'] ?? '') ?>" required></label>
<label>OIB<input type="text" name="oib" inputmode="numeric" maxlength="11" value="<?= e($v['oib'] ?? '') ?>" required></label>
<label>Tvoj e-mail<input type="email" name="email" value="<?= e($v['email'] ?? '') ?>" required></label>
<p class="opis">Samo ako još nisi članica kluba (18+): adresa i mobitel.</p>
<label>Adresa<input type="text" name="adresa" value="<?= e($v['adresa'] ?? '') ?>"></label>
<label>Mobitel<input type="text" name="mobitel" value="<?= e($v['mobitel'] ?? '') ?>"></label>
<button class="btn" type="submit">Pošalji zahtjev</button></form><?php endif; ?></div>
<?php podnozje(); ?>
