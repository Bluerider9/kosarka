<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';

$k = trazi_admina();
$pdo = db();

function spremi_grupe_osoblja(PDO $pdo, int $osobaId, array $grupe): void
{
    $pdo->prepare('DELETE FROM osoblje_grupe WHERE osoblje_id = ?')->execute([$osobaId]);
    foreach ($grupe as $g) {
        $pdo->prepare('INSERT INTO osoblje_grupe (osoblje_id, grupa_id) VALUES (?, ?)')->execute([$osobaId, $g]);
    }
}

$akcija = post_akcija();
if ($akcija !== null) {
    $id = (int)($_POST['id'] ?? 0);
    $ime = trim((string)($_POST['ime'] ?? ''));
    $prezime = trim((string)($_POST['prezime'] ?? ''));
    $email = mb_strtolower(trim((string)($_POST['email'] ?? '')));
    $admin = !empty($_POST['uloga_admin']) ? 1 : 0;
    $trener = !empty($_POST['uloga_trener']) ? 1 : 0;
    $aktivan = !empty($_POST['aktivan']) ? 1 : 0;
    $lozinka = (string)($_POST['lozinka'] ?? '');

    if ($akcija === 'nova') {
        $g = null;
        if ($ime === '' || $prezime === '' || mb_strlen($ime) > 80 || mb_strlen($prezime) > 80) { $g = 'Ime i prezime su obavezni.'; }
        elseif (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190) { $g = 'E-mail nije ispravan.'; }
        elseif (!$admin && !$trener) { $g = 'Odaberi barem jednu ulogu (Admin ili Trener).'; }
        elseif ($l = lozinka_ok($lozinka)) { $g = $l; }
        else {
            $st = $pdo->prepare('SELECT COUNT(*) FROM osoblje WHERE email = ?');
            $st->execute([$email]);
            if ((int)$st->fetchColumn() > 0) { $g = 'Taj e-mail već ima račun.'; }
        }
        if ($g) {
            flash($g, true);
        } else {
            $pdo->beginTransaction();
            $pdo->prepare('INSERT INTO osoblje (ime, prezime, email, lozinka_hash, uloga_admin, uloga_trener, aktivan, kreirano) VALUES (?,?,?,?,?,?,1,?)')
                ->execute([$ime, $prezime, $email, password_hash($lozinka, PASSWORD_DEFAULT), $admin, $trener, date('Y-m-d H:i:s')]);
            spremi_grupe_osoblja($pdo, (int)$pdo->lastInsertId(), grupe_iz_posta($pdo));
            $pdo->commit();
            flash("Račun za $ime $prezime je otvoren. Lozinku mu predaj osobno.");
        }
    } elseif ($akcija === 'spremi') {
        $g = null;
        if ($ime === '' || $prezime === '') { $g = 'Ime i prezime su obavezni.'; }
        elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) { $g = 'E-mail nije ispravan.'; }
        elseif (!$admin && !$trener) { $g = 'Odaberi barem jednu ulogu.'; }
        elseif ($id === (int)$k['id'] && (!$admin || !$aktivan)) { $g = 'Sebi ne možeš maknuti admin ulogu ni deaktivirati račun.'; }
        elseif ($lozinka !== '' && ($l = lozinka_ok($lozinka))) { $g = $l; }
        else {
            $st = $pdo->prepare('SELECT COUNT(*) FROM osoblje WHERE email = ? AND id <> ?');
            $st->execute([$email, $id]);
            if ((int)$st->fetchColumn() > 0) { $g = 'Taj e-mail već ima drugi račun.'; }
        }
        if ($g) {
            flash($g, true);
        } else {
            $pdo->beginTransaction();
            $pdo->prepare('UPDATE osoblje SET ime=?, prezime=?, email=?, uloga_admin=?, uloga_trener=?, aktivan=? WHERE id=?')
                ->execute([$ime, $prezime, $email, $admin, $trener, $aktivan, $id]);
            if ($lozinka !== '') {
                $pdo->prepare('UPDATE osoblje SET lozinka_hash=? WHERE id=?')->execute([password_hash($lozinka, PASSWORD_DEFAULT), $id]);
            }
            spremi_grupe_osoblja($pdo, $id, grupe_iz_posta($pdo));
            $pdo->commit();
            flash('Promjene su spremljene.' . ($lozinka !== '' ? ' Lozinka je promijenjena.' : ''));
        }
    }
    preusmjeri('admin-osoblje.php');
}

$sveGrupe = $pdo->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();
$osobe = $pdo->query('SELECT id, ime, prezime, email, uloga_admin, uloga_trener, aktivan FROM osoblje ORDER BY aktivan DESC, prezime, ime')->fetchAll();
$grupeOsoba = [];
foreach ($pdo->query('SELECT osoblje_id, grupa_id FROM osoblje_grupe')->fetchAll() as $r) {
    $grupeOsoba[(int)$r['osoblje_id']][] = (int)$r['grupa_id'];
}
$nazivi = array_column($sveGrupe, 'naziv', 'id');

admin_zaglavlje('Osoblje', $k, 'admin-osoblje.php');
?>
<div class="page-head"><div><h1>Osoblje kluba</h1></div></div>
<p class="muted">Računi admina i trenera otvaraju se ovdje. Lozinku postavljaš ti i predaješ je osobi; ona je poslije može tražiti da joj promijeniš.</p>

<details class="uredi"><summary>+ Novi račun</summary>
<form method="post" class="forma">
  <?= csrf_polje() ?><input type="hidden" name="akcija" value="nova">
  <div class="dva">
    <label>Ime<input type="text" name="ime" maxlength="80" required></label>
    <label>Prezime<input type="text" name="prezime" maxlength="80" required></label>
  </div>
  <label>E-mail (njime se prijavljuje)<input type="email" name="email" maxlength="190" required></label>
  <label>Početna lozinka (najmanje 10 znakova, veliko i malo slovo, broj)<input type="password" name="lozinka" autocomplete="new-password" required></label>
  <div class="kvacice"><label><input type="checkbox" name="uloga_admin" value="1"> Admin</label><label><input type="checkbox" name="uloga_trener" value="1" checked> Trener</label></div>
  <strong>Trening grupe koje vodi</strong>
  <?= $sveGrupe ? grupe_polja($sveGrupe, []) : '<p class="muted">Prvo dodaj trening grupe.</p>' ?>
  <button class="btn" type="submit">Otvori račun</button>
</form>
</details>

<table class="tbl">
  <tr><th>Osoba</th><th>Uloge</th><th>Grupe</th><th></th></tr>
  <?php foreach ($osobe as $o): $oid = (int)$o['id']; ?>
  <tr>
    <td><strong><?= e($o['ime'] . ' ' . $o['prezime']) ?></strong><div class="muted"><?= e($o['email']) ?></div></td>
    <td>
      <?php if ($o['uloga_admin']): ?><span class="tag">Admin</span><?php endif; ?>
      <?php if ($o['uloga_trener']): ?><span class="tag">Trener</span><?php endif; ?>
      <?php if (!$o['aktivan']): ?><span class="tag nije">Neaktivan</span><?php endif; ?>
    </td>
    <td><?php foreach ($grupeOsoba[$oid] ?? [] as $gid): ?><span class="tag"><?= e($nazivi[$gid] ?? '?') ?></span><?php endforeach; ?></td>
    <td>
      <details class="uredi"><summary>Uredi</summary>
      <form method="post" class="forma">
        <?= csrf_polje() ?><input type="hidden" name="akcija" value="spremi"><input type="hidden" name="id" value="<?= $oid ?>">
        <div class="dva">
          <label>Ime<input type="text" name="ime" value="<?= e($o['ime']) ?>" maxlength="80" required></label>
          <label>Prezime<input type="text" name="prezime" value="<?= e($o['prezime']) ?>" maxlength="80" required></label>
        </div>
        <label>E-mail<input type="email" name="email" value="<?= e($o['email']) ?>" maxlength="190" required></label>
        <div class="kvacice">
          <label><input type="checkbox" name="uloga_admin" value="1"<?= $o['uloga_admin'] ? ' checked' : '' ?>> Admin</label>
          <label><input type="checkbox" name="uloga_trener" value="1"<?= $o['uloga_trener'] ? ' checked' : '' ?>> Trener</label>
          <label><input type="checkbox" name="aktivan" value="1"<?= $o['aktivan'] ? ' checked' : '' ?>> Račun aktivan</label>
        </div>
        <strong>Trening grupe</strong>
        <?= grupe_polja($sveGrupe, $grupeOsoba[$oid] ?? []) ?>
        <label>Nova lozinka (ostavi prazno ako se ne mijenja)<input type="password" name="lozinka" autocomplete="new-password"></label>
        <button class="btn sm" type="submit">Spremi</button>
      </form>
      </details>
    </td>
  </tr>
  <?php endforeach; ?>
</table>
<?php podnozje(); ?>
