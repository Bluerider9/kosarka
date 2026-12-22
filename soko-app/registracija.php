<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/auth.php';

$pdo = db();
$g = [];
$v = $_POST;
$gotovo = null;
$vrsta = $_GET['v'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $f = fn($k) => trim((string)($v[$k] ?? ''));
    if (!csrf_ok($v['csrf'] ?? null)) { $g[] = 'Sesija je istekla. Pokušaj ponovno.'; }
    $ime = $f('ime'); $prez = $f('prezime'); $oib = $f('oib'); $dat = datum_iz_hr($f('datum'));
    $rIme = $f('r_ime'); $rPrez = $f('r_prezime'); $mail = mb_strtolower($f('email')); $mob = $f('mobitel'); $spol = $f('spol');
    if ($ime === '' || $prez === '') { $g[] = 'Upiši ime i prezime djevojčice.'; }
    if (!$dat) { $g[] = 'Datum rođenja upiši u obliku dd.mm.gggg.'; }
    if (!oib_ok($oib)) { $g[] = 'OIB nije ispravan.'; }
    if ($rIme === '' || $rPrez === '') { $g[] = 'Upiši ime i prezime roditelja.'; }
    if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) { $g[] = 'E-mail nije ispravan.'; }
    if ($mob === '') { $g[] = 'Upiši mobitel.'; }
    if (!in_array($spol, ['M', 'Z'], true)) { $g[] = 'Odaberi spol roditelja.'; }
    if (empty($v['privola_privatnost']) || empty($v['privola_foto'])) { $g[] = 'Obje privole su obavezne.'; }
    $drugi = false; $poznata = null;
    if (!$g) {
        $poznata = nadji_clanicu($pdo, $ime, $prez, (string)$dat, $oib);
        $st = $pdo->prepare('SELECT COUNT(*) FROM clanice_podaci WHERE oib = ?'); $st->execute([$oib]);
        if (!$poznata && (int)$st->fetchColumn() > 0) { $g[] = 'Podaci se ne podudaraju. Javi se klubu na info@zkkfalcons.hr.'; }
        $st = $pdo->prepare('SELECT COUNT(*) FROM prijave WHERE status IN (\'ceka\') AND tip IN (\'roditelj\',\'r2\') AND podaci LIKE ?'); $st->execute(['%"oib":"' . $oib . '"%']);
        if ($st->fetchColumn() > 0) { $g[] = 'Prijava za ovu djevojčicu već čeka potvrdu kluba.'; }
    }
    if (!$g && $poznata) {
        // drugi roditelj: e-mail ne smije biti već na profilu
        $st = $pdo->prepare('SELECT COUNT(*) FROM roditelji r JOIN clanice_roditelji cr ON cr.roditelj_id = r.id WHERE cr.clanica_id = ? AND r.email = ?'); $st->execute([$poznata['id'], $mail]);
        if ($st->fetchColumn() > 0) { $g[] = 'Taj je e-mail već na profilu djevojčice. Prijavi se.'; }
        $drugi = true;
    }
    if (!$g) {
        $podaci = ['dijete' => ['ime' => $ime, 'prezime' => $prez, 'datum' => $dat, 'oib' => $oib, 'adresa' => $f('adresa'), 'postanski' => $f('postanski'), 'mjesto' => $f('mjesto'), 'majica' => $f('majica'), 'grupa' => $f('grupa')],
            'roditelj' => ['ime' => $rIme, 'prezime' => $rPrez, 'email' => $mail, 'mobitel' => $mob, 'spol' => $spol], 'clanica_id' => $poznata['id'] ?? null,
            'privola' => date('Y-m-d H:i:s')];
        $st = $pdo->prepare('SELECT COUNT(*) FROM roditelji WHERE email = ?'); $st->execute([$mail]);
        $postojeci = (int)$st->fetchColumn() > 0;
        $podaci['postojeci'] = $postojeci;
        $pdo->prepare('INSERT INTO prijave (tip, status, podaci, kreirano) VALUES (?,?,?,?)')->execute([$drugi ? 'r2' : 'roditelj', 'ceka', json_encode($podaci, JSON_UNESCAPED_UNICODE), date('Y-m-d H:i:s')]);
        $tekst = $postojeci
            ? 'Hvala što ste prijavili djevojčicu ' . e($ime) . ' u ŽKK Falcons. Nakon potvrde kluba bit će dodana na vaš postojeći račun.'
            : 'Hvala što ste prijavili djevojčicu ' . e($ime) . ' u ŽKK Falcons.<br>Molimo vas pričekajte potvrdu kluba kako biste postavili svoju lozinku.';
        mail_posalji($pdo, $mail, '🏀 Zaprimili smo vašu prijavu u ŽKK Falcons! 🏀', 'Zaprimili smo vašu prijavu u ŽKK Falcons!', $tekst, null, null, '', '🏀');
        $gotovo = 'Prijava je poslana. Na ' . $mail . ' stiže potvrda; nakon što klub potvrdi prijavu, stiže link za lozinku.';
    }
}

$grupe = $pdo->query("SELECT id, naziv FROM trening_grupe ORDER BY naziv")->fetchAll();
zaglavlje('Registracija');
?>
<div class="reg">
<p><a href="login.php">‹ Prijava</a></p>
<?php if ($gotovo): ?><div class="card"><h1>Prijava poslana</h1><p class="ok"><?= e($gotovo) ?></p></div>
<?php elseif ($vrsta === 'roditelj'): ?>
<form method="post" class="card"><?= csrf_polje() ?>
  <h1>Prijava djevojčice</h1>
  <?php foreach ($g as $x): ?><p class="greska"><?= e($x) ?></p><?php endforeach; ?>
  <h2>1. Djevojčica</h2>
  <label>Ime<input type="text" name="ime" value="<?= e($v['ime'] ?? '') ?>" required></label>
  <label>Prezime<input type="text" name="prezime" value="<?= e($v['prezime'] ?? '') ?>" required></label>
  <label>Datum rođenja (dd.mm.gggg)<input type="text" name="datum" inputmode="numeric" value="<?= e($v['datum'] ?? '') ?>" required></label>
  <label>OIB<input type="text" name="oib" inputmode="numeric" maxlength="11" value="<?= e($v['oib'] ?? '') ?>" required></label>
  <h2>2. Adresa</h2>
  <label>Adresa<input type="text" name="adresa" value="<?= e($v['adresa'] ?? '') ?>"></label>
  <label>Poštanski broj<input type="text" name="postanski" value="<?= e($v['postanski'] ?? '') ?>"></label>
  <label>Mjesto<input type="text" name="mjesto" value="<?= e($v['mjesto'] ?? '') ?>"></label>
  <h2>3. Kontakt roditelja</h2>
  <label>Ime roditelja<input type="text" name="r_ime" value="<?= e($v['r_ime'] ?? '') ?>" required></label>
  <label>Prezime roditelja<input type="text" name="r_prezime" value="<?= e($v['r_prezime'] ?? '') ?>" required></label>
  <label>E-mail<input type="email" name="email" value="<?= e($v['email'] ?? '') ?>" required></label>
  <label>Mobitel<input type="text" name="mobitel" value="<?= e($v['mobitel'] ?? '') ?>" required></label>
  <label>Spol<select name="spol"><option value="">—</option><option value="Z"<?= ($v['spol'] ?? '') === 'Z' ? ' selected' : '' ?>>Ženski</option><option value="M"<?= ($v['spol'] ?? '') === 'M' ? ' selected' : '' ?>>Muški</option></select></label>
  <label>Grupa<select name="grupa"><option value="selekcija">Selekcija (klub odlučuje o grupi)</option><?php foreach ($grupe as $x): if (stripos($x['naziv'], 'Škola') === 0): ?><option value="<?= (int)$x['id'] ?>"<?= ($v['grupa'] ?? '') == $x['id'] ? ' selected' : '' ?>><?= e($x['naziv']) ?></option><?php endif; endforeach; ?></select></label>
  <label>Veličina majice<select name="majica"><option value="">—</option><?php foreach (VELICINE_MAJICE as $m): ?><option<?= ($v['majica'] ?? '') === $m ? ' selected' : '' ?>><?= e($m) ?></option><?php endforeach; ?></select></label>
  <label class="kv"><input type="checkbox" name="privola_privatnost" value="1"<?= !empty($v['privola_privatnost']) ? ' checked' : '' ?>> Kao roditelj/skrbnik dajem privolu za obradu osobnih podataka prema Pravilima privatnosti kluba.</label>
  <label class="kv"><input type="checkbox" name="privola_foto" value="1"<?= !empty($v['privola_foto']) ? ' checked' : '' ?>> Kao roditelj/skrbnik dajem privolu za objavu fotografija i video materijala na službenim stranicama kluba i u aplikaciji.</label>
  <button class="btn" type="submit">Pošalji prijavu</button>
</form>
<?php else: ?>
<div class="card"><h1>Želim se registrirati kao:</h1>
<div class="izbor">
  <a class="btn" href="registracija.php?v=roditelj">Roditelj</a>
  <a class="btn" href="registracija-igracica.php">Igračica</a>
  <a class="btn" href="registracija-fan.php">Prijatelj kluba</a>
</div>
<p class="opis">Roditelj upisuje svoju djevojčicu u klub (klub potvrđuje prijavu). Igračica traži vlastiti račun. Prijatelj kluba samo prati klub.</p></div>
<?php endif; ?>
</div>
<?php podnozje(); ?>
