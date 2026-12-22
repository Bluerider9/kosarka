<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';

$k = trazi_admina();
$pdo = db();
$id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
$st = $pdo->prepare('SELECT * FROM clanice WHERE id = ?');
$st->execute([$id]);
$c = $st->fetch();
if (!$c) {
    http_response_code(404);
    exit('Članica ne postoji.');
}
$p = podaci_clanice($pdo, $id);
$sveGrupe = $pdo->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();
$tab = in_array($_GET['tab'] ?? '', ['osnovno', 'grupe', 'ostalo'], true) ? $_GET['tab'] : 'osnovno';

$akcija = post_akcija();
if ($akcija !== null) {
    $vrati = 'admin-clanica.php?id=' . $id . '&tab=' . urlencode((string)($_POST['tab'] ?? 'osnovno'));
    $g = null;
    $tx = false;
    switch ($akcija) {
        case 'osobni':
            $ime = trim((string)($_POST['ime'] ?? '')); $prezime = trim((string)($_POST['prezime'] ?? ''));
            $dr = trim((string)($_POST['datum_rodjenja'] ?? '')); $oib = trim((string)($_POST['oib'] ?? ''));
            $sifra = trim((string)($_POST['sifra'] ?? ''));
            $drIso = $dr === '' ? null : datum_iz_hr($dr);
            if ($ime === '' || $prezime === '') { $g = 'Ime i prezime su obavezni.'; }
            elseif ($dr !== '' && !$drIso) { $g = 'Datum rođenja upiši kao dd.mm.gggg.'; }
            elseif ($oib !== '' && !oib_ok($oib)) { $g = 'OIB nije ispravan.'; }
            elseif ($sifra !== '' && !preg_match('/^\d{7}$/', $sifra)) { $g = 'Šifra mora imati 7 znamenki.'; }
            else {
                foreach ([['oib', $oib], ['sifra', $sifra]] as [$polje, $vr]) {
                    if ($vr === '') { continue; }
                    $q = $pdo->prepare("SELECT COUNT(*) FROM clanice_podaci WHERE $polje = ? AND clanica_id <> ?");
                    $q->execute([$vr, $id]);
                    if ((int)$q->fetchColumn() > 0) { $g = ($polje === 'oib' ? 'OIB' : 'Šifra') . ' već postoji kod druge članice.'; }
                }
            }
            if (!$g) {
                $godiste = $drIso ? (int)substr($drIso, 0, 4) : $c['godiste'];
                $pdo->prepare('UPDATE clanice SET ime=?, prezime=?, godiste=? WHERE id=?')->execute([$ime, $prezime, $godiste, $id]);
                $pdo->prepare('UPDATE clanice_podaci SET datum_rodjenja=?, oib=?, sifra=?, adresa=?, postanski=?, mjesto=?, clanica_od=?, napomena=? WHERE clanica_id=?')
                    ->execute([$drIso, $oib ?: null, $sifra ?: null, trim((string)($_POST['adresa'] ?? '')) ?: null, trim((string)($_POST['postanski'] ?? '')) ?: null, trim((string)($_POST['mjesto'] ?? '')) ?: null, ($_POST['clanica_od'] ?? '') ?: null, trim((string)($_POST['napomena'] ?? '')) ?: null, $id]);
                flash('Osobni podaci su spremljeni.');
            }
            break;
        case 'grupa':
            $grupa = (int)($_POST['grupa'] ?? 0);
            $aktivna = !empty($_POST['aktivna']) ? 1 : 0;
            $postoji = in_array($grupa, array_map('intval', array_column($sveGrupe, 'id')), true);
            if ($aktivna && !$postoji) { $g = 'Aktivna članica mora biti u trening grupi.'; }
            else {
                $pdo->beginTransaction();
                $pdo->prepare('UPDATE clanice SET aktivna=? WHERE id=?')->execute([$aktivna, $id]);
                postavi_grupu($pdo, $id, $aktivna && $postoji ? $grupa : null);
                $pdo->commit();
                flash($aktivna ? 'Grupa je spremljena.' : 'Članica je deaktivirana i izašla iz grupe. Dug, ako postoji, ostaje.');
            }
            break;
        case 'kontakt':
            $mail = mb_strtolower(trim((string)($_POST['email'] ?? '')));
            if ($mail !== '' && !filter_var($mail, FILTER_VALIDATE_EMAIL)) { $g = 'E-mail nije ispravan.'; }
            else {
                $pdo->prepare('UPDATE clanice_podaci SET mobitel=?, email=? WHERE clanica_id=?')->execute([trim((string)($_POST['mobitel'] ?? '')) ?: null, $mail ?: null, $id]);
                flash('Kontakt je spremljen.');
            }
            break;
        case 'roditelj_dodaj':
            $ime = trim((string)($_POST['r_ime'] ?? '')); $prez = trim((string)($_POST['r_prezime'] ?? ''));
            $mail = mb_strtolower(trim((string)($_POST['r_email'] ?? ''))); $spol = $_POST['r_spol'] ?? '';
            if ($ime === '' || $prez === '') { $g = 'Ime i prezime roditelja su obavezni.'; }
            elseif (!filter_var($mail, FILTER_VALIDATE_EMAIL)) { $g = 'E-mail roditelja nije ispravan.'; }
            elseif (!in_array($spol, ['Z', 'M'], true)) { $g = 'Odaberi spol roditelja (Ž / M).'; }
            else {
                $q = $pdo->prepare('SELECT id FROM roditelji WHERE email = ?');
                $q->execute([$mail]);
                $rid = $q->fetchColumn();
                $pdo->beginTransaction();
                if (!$rid) {
                    $pdo->prepare('INSERT INTO roditelji (ime, prezime, email, mobitel, spol, aktivan, kreirano) VALUES (?,?,?,?,?,1,?)')
                        ->execute([$ime, $prez, $mail, trim((string)($_POST['r_mobitel'] ?? '')) ?: null, $spol, date('Y-m-d H:i:s')]);
                    $rid = (int)$pdo->lastInsertId();
                }
                $q = $pdo->prepare('SELECT COUNT(*) FROM clanice_roditelji WHERE clanica_id=? AND roditelj_id=?');
                $q->execute([$id, $rid]);
                if (!(int)$q->fetchColumn()) {
                    $pdo->prepare('INSERT INTO clanice_roditelji (clanica_id, roditelj_id) VALUES (?,?)')->execute([$id, $rid]);
                }
                $pdo->commit();
                flash('Roditelj je dodan. Račun (lozinku) postavlja kad dobije poziv.');
            }
            break;
        case 'roditelj_makni':
            $pdo->prepare('DELETE FROM clanice_roditelji WHERE clanica_id=? AND roditelj_id=?')->execute([$id, (int)$_POST['rid']]);
            flash('Roditelj je maknut s ove članice.');
            break;
        case 'igracica_racun':
            $mail = mb_strtolower(trim((string)($_POST['ir_email'] ?? '')));
            if ($mail === '') {
                $pdo->prepare('DELETE FROM igracice_racuni WHERE clanica_id=?')->execute([$id]);
                flash('Račun igračice je maknut.');
            } elseif (!filter_var($mail, FILTER_VALIDATE_EMAIL)) { $g = 'E-mail nije ispravan.'; }
            else {
                $q = $pdo->prepare('SELECT COUNT(*) FROM igracice_racuni WHERE email=? AND clanica_id<>?');
                $q->execute([$mail, $id]);
                $r2 = $pdo->prepare('SELECT COUNT(*) FROM roditelji WHERE email=?');
                $r2->execute([$mail]);
                if ((int)$q->fetchColumn() || (int)$r2->fetchColumn()) { $g = 'Taj e-mail već ima račun (svaka osoba ima svoj e-mail).'; }
                else {
                    $pdo->prepare('DELETE FROM igracice_racuni WHERE clanica_id=?')->execute([$id]);
                    $pdo->prepare('INSERT INTO igracice_racuni (clanica_id, email, aktivan) VALUES (?,?,1)')->execute([$id, $mail]);
                    flash('E-mail igračice je spremljen.');
                }
            }
            break;
        case 'upisnina':
            $pl = !empty($_POST['upisnina_placena']) ? 1 : 0;
            $pdo->prepare('UPDATE clanice_podaci SET upisnina_placena=?, upisnina_datum=?, upisnina_primio=? WHERE clanica_id=?')
                ->execute([$pl, $pl ? (($_POST['upisnina_datum'] ?? '') ?: date('Y-m-d')) : null, $pl ? (trim((string)($_POST['upisnina_primio'] ?? '')) ?: null) : null, $id]);
            flash('Upisnina je spremljena.');
            break;
        case 'izuzece':
            $r = (string)($_POST['izuzece_razlog'] ?? '');
            $do = (string)($_POST['izuzece_do'] ?? '');
            if ($r !== '' && !in_array($r, IZUZECA, true)) { $g = 'Odaberi razlog izuzeća.'; }
            elseif ($do !== '' && $do < date('Y-m-d')) { $g = 'Datum "vrijedi do" ne smije biti u prošlosti.'; }
            else {
                $pdo->prepare('UPDATE clanice_podaci SET izuzece_razlog=?, izuzece_do=? WHERE clanica_id=?')->execute([$r ?: null, $r && $do ? $do : null, $id]);
                flash($r ? 'Izuzeće od članarine je postavljeno (vrijedi unaprijed; stari dugovi se i dalje plaćaju).' : 'Izuzeće je ukinuto.');
            }
            break;
        case 'natjecanje':
            $maj = (string)($_POST['velicina_majice'] ?? ''); $nog = (string)($_POST['velicina_noge'] ?? '');
            $pdo->prepare('UPDATE clanice_podaci SET hks=?, lijecnicki_do=?, velicina_majice=?, velicina_noge=? WHERE clanica_id=?')
                ->execute([trim((string)($_POST['hks'] ?? '')) ?: null, ($_POST['lijecnicki_do'] ?? '') ?: null, in_array($maj, VELICINE_MAJICE, true) ? $maj : null, in_array($nog, VELICINE_NOGE, true) ? $nog : null, $id]);
            flash('Spremljeno.');
            break;
    }
    if ($g) { flash($g, true); }
    preusmjeri($vrati);
}

$grupaClanice = $pdo->prepare('SELECT g.id, g.naziv FROM clanice_grupe cg JOIN trening_grupe g ON g.id = cg.grupa_id WHERE cg.clanica_id = ?');
$grupaClanice->execute([$id]);
$grupa = $grupaClanice->fetch();
$rod = $pdo->prepare('SELECT r.* FROM roditelji r JOIN clanice_roditelji cr ON cr.roditelj_id = r.id WHERE cr.clanica_id = ? ORDER BY r.prezime');
$rod->execute([$id]);
$roditelji = $rod->fetchAll();
$ir = $pdo->prepare('SELECT email FROM igracice_racuni WHERE clanica_id = ?');
$ir->execute([$id]);
$igrEmail = (string)$ir->fetchColumn();
$pov = $pdo->prepare('SELECT p.*, g.naziv FROM clanice_grupe_povijest p JOIN trening_grupe g ON g.id = p.grupa_id WHERE p.clanica_id = ? ORDER BY p.datum_od DESC, p.id DESC');
$pov->execute([$id]);
$povijest = $pov->fetchAll();

$rb = function (string $t) use ($id, $tab): string { return '<input type="hidden" name="id" value="' . $id . '"><input type="hidden" name="tab" value="' . e($t) . '">'; };
admin_zaglavlje($c['ime'] . ' ' . $c['prezime'], $k, 'admin-clanice.php');
?>
<p><a href="admin-clanice.php">‹ Sve članice</a></p>
<div class="card">
  <h1 style="margin:0"><?= e($c['ime'] . ' ' . $c['prezime']) ?><?= $c['aktivna'] ? '' : ' <span class="tag nije">Neaktivna</span>' ?></h1>
  <div class="muted">Šifra <?= e((string)$p['sifra']) ?> · <?= $grupa ? e($grupa['naziv']) : 'bez trening grupe' ?><?= $c['godiste'] ? ' · godište ' . (int)$c['godiste'] : '' ?></div>
</div>
<nav class="anav baza-tabs">
  <?php foreach (['osnovno' => 'Osnovno', 'grupe' => 'Grupe', 'ostalo' => 'Ostalo'] as $t => $n): ?>
    <a href="?id=<?= $id ?>&amp;tab=<?= $t ?>"<?= $tab === $t ? ' class="on"' : '' ?>><?= $n ?></a>
  <?php endforeach; ?>
</nav>

<?php if ($tab === 'osnovno'): ?>
<form method="post" class="forma"><?= csrf_polje() . $rb('osnovno') ?><input type="hidden" name="akcija" value="osobni">
  <h2>Osobni podaci</h2>
  <div class="dva">
    <label>Ime<input type="text" name="ime" value="<?= e($c['ime']) ?>" required></label>
    <label>Prezime<input type="text" name="prezime" value="<?= e($c['prezime']) ?>" required></label>
    <label>Datum rođenja (dd.mm.gggg)<input type="text" name="datum_rodjenja" value="<?= e(rtrim(datum_u_hr($p['datum_rodjenja']), '.')) ?>" inputmode="numeric" placeholder="dd.mm.gggg"></label>
    <label>OIB<input type="text" name="oib" value="<?= e((string)$p['oib']) ?>" inputmode="numeric" maxlength="11"></label>
    <label>Adresa<input type="text" name="adresa" value="<?= e((string)$p['adresa']) ?>"></label>
    <label>Poštanski broj<input type="text" name="postanski" value="<?= e((string)$p['postanski']) ?>"></label>
    <label>Mjesto<input type="text" name="mjesto" value="<?= e((string)$p['mjesto']) ?>"></label>
    <label>Članica od<input type="date" name="clanica_od" value="<?= e((string)$p['clanica_od']) ?>"></label>
    <label>Šifra člana (7 znamenki)<input type="text" name="sifra" value="<?= e((string)$p['sifra']) ?>" inputmode="numeric" maxlength="7"></label>
  </div>
  <label>Napomena<input type="text" name="napomena" value="<?= e((string)$p['napomena']) ?>" maxlength="255"></label>
  <button class="btn" type="submit">Spremi</button>
</form>

<form method="post" class="forma"><?= csrf_polje() . $rb('osnovno') ?><input type="hidden" name="akcija" value="kontakt">
  <h2>Kontakt članice</h2>
  <div class="dva">
    <label>Mobitel<input type="text" name="mobitel" value="<?= e((string)$p['mobitel']) ?>"></label>
    <label>E-mail<input type="email" name="email" value="<?= e((string)$p['email']) ?>"></label>
  </div>
  <button class="btn sm" type="submit">Spremi kontakt</button>
</form>

<div class="forma">
  <h2>Roditelji</h2>
  <?php foreach ($roditelji as $r): ?>
    <form method="post" class="akcije" style="margin:6px 0"><?= csrf_polje() . $rb('osnovno') ?><input type="hidden" name="akcija" value="roditelj_makni"><input type="hidden" name="rid" value="<?= (int)$r['id'] ?>">
      <span><strong><?= e($r['ime'] . ' ' . $r['prezime']) ?></strong> · <?= e($r['email']) ?><?= $r['mobitel'] ? ' · ' . e($r['mobitel']) : '' ?> <span class="muted"><?= $r['lozinka_hash'] ? 'račun aktivan' : 'još se nije registrirao' ?></span></span>
      <button class="btn sm sv" type="submit">Makni</button>
    </form>
  <?php endforeach; ?>
  <?php if (!$roditelji): ?><p class="muted">Nema upisanih roditelja.</p><?php endif; ?>
  <details class="uredi"><summary>+ Dodaj roditelja</summary>
  <form method="post"><?= csrf_polje() . $rb('osnovno') ?><input type="hidden" name="akcija" value="roditelj_dodaj">
    <div class="dva">
      <label>Ime<input type="text" name="r_ime" required></label>
      <label>Prezime<input type="text" name="r_prezime" required></label>
      <label>E-mail<input type="email" name="r_email" required></label>
      <label>Mobitel<input type="text" name="r_mobitel"></label>
    </div>
    <div class="kvacice"><label><input type="radio" name="r_spol" value="Z" required> Ženski</label><label><input type="radio" name="r_spol" value="M"> Muški</label></div>
    <button class="btn sm" type="submit">Dodaj</button>
  </form></details>
</div>

<form method="post" class="forma"><?= csrf_polje() . $rb('osnovno') ?><input type="hidden" name="akcija" value="igracica_racun">
  <h2>Vlastiti račun igračice</h2>
  <label>E-mail igračice (ne smije biti e-mail roditelja; prazno = nema računa)<input type="email" name="ir_email" value="<?= e($igrEmail) ?>"></label>
  <button class="btn sm" type="submit">Spremi</button>
</form>

<?php elseif ($tab === 'grupe'): ?>
<form method="post" class="forma"><?= csrf_polje() . $rb('grupe') ?><input type="hidden" name="akcija" value="grupa">
  <h2>Trening grupa</h2>
  <p class="muted">Članica je u jednoj trening grupi odjednom. Iznos članarine čita se iz te grupe.</p>
  <div class="kvacice"><label><input type="checkbox" name="aktivna" value="1"<?= $c['aktivna'] ? ' checked' : '' ?>> Aktivna članica</label></div>
  <div class="kvacice">
    <?php foreach ($sveGrupe as $g): ?><label><input type="radio" name="grupa" value="<?= (int)$g['id'] ?>"<?= $grupa && (int)$grupa['id'] === (int)$g['id'] ? ' checked' : '' ?>> <?= e($g['naziv']) ?></label><?php endforeach; ?>
  </div>
  <button class="btn" type="submit">Spremi</button>
</form>
<h2>Povijest grupa</h2>
<table class="tbl"><tr><th>Grupa</th><th>Od</th><th>Do</th></tr>
<?php foreach ($povijest as $r): ?><tr><td><?= e($r['naziv']) ?></td><td><?= e(datum_u_hr($r['datum_od'])) ?></td><td><?= $r['datum_do'] ? e(datum_u_hr($r['datum_do'])) : '<span class="muted">još je aktivna</span>' ?></td></tr><?php endforeach; ?>
<?php if (!$povijest): ?><tr><td colspan="3" class="muted">Nema zapisa.</td></tr><?php endif; ?></table>

<?php else: ?>
<form method="post" class="forma"><?= csrf_polje() . $rb('ostalo') ?><input type="hidden" name="akcija" value="natjecanje">
  <h2>HKS, liječnički i veličine</h2>
  <div class="dva">
    <label>HKS iskaznica (broj)<input type="text" name="hks" value="<?= e((string)$p['hks']) ?>"></label>
    <label>Liječnički pregled vrijedi do<input type="date" name="lijecnicki_do" value="<?= e((string)$p['lijecnicki_do']) ?>"></label>
    <label>Veličina majice<select name="velicina_majice"><option value="">—</option><?php foreach (VELICINE_MAJICE as $v): ?><option<?= $p['velicina_majice'] === $v ? ' selected' : '' ?>><?= e($v) ?></option><?php endforeach; ?></select></label>
    <label>Veličina noge (čarape)<select name="velicina_noge"><option value="">—</option><?php foreach (VELICINE_NOGE as $v): ?><option<?= $p['velicina_noge'] === $v ? ' selected' : '' ?>><?= e($v) ?></option><?php endforeach; ?></select></label>
  </div>
  <button class="btn sm" type="submit">Spremi</button>
</form>

<form method="post" class="forma"><?= csrf_polje() . $rb('ostalo') ?><input type="hidden" name="akcija" value="upisnina">
  <h2>Upisnina (30 €, plaća se treneru na ruke)</h2>
  <div class="kvacice"><label><input type="checkbox" name="upisnina_placena" value="1"<?= $p['upisnina_placena'] ? ' checked' : '' ?>> Plaćena</label></div>
  <div class="dva">
    <label>Datum primitka<input type="date" name="upisnina_datum" value="<?= e((string)$p['upisnina_datum']) ?>"></label>
    <label>Primio/la<input type="text" name="upisnina_primio" value="<?= e((string)$p['upisnina_primio']) ?>" maxlength="80"></label>
  </div>
  <button class="btn sm" type="submit">Spremi</button>
</form>

<form method="post" class="forma"><?= csrf_polje() . $rb('ostalo') ?><input type="hidden" name="akcija" value="izuzece">
  <h2>Izuzeće od članarine</h2>
  <p class="muted">Vrijedi unaprijed: dugovi nastali prije izuzeća moraju se podmiriti.</p>
  <div class="dva">
    <label>Razlog<select name="izuzece_razlog"><option value="">Nije izuzeta</option><?php foreach (IZUZECA as $v): ?><option<?= $p['izuzece_razlog'] === $v ? ' selected' : '' ?>><?= e($v) ?></option><?php endforeach; ?></select></label>
    <label>Vrijedi do (prazno = bez roka)<input type="date" name="izuzece_do" value="<?= e((string)$p['izuzece_do']) ?>"></label>
  </div>
  <button class="btn sm" type="submit">Spremi</button>
</form>
<?php endif; ?>
<?php podnozje(); ?>
