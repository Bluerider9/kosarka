<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/auth.php';

$k = trazi_admina();
$pdo = db();
$grupe = $pdo->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();

function prijava_clanica(PDO $pdo, array $d, int $grupa): int
{
    $c = $d['dijete'] ?? $d;
    $pdo->prepare('INSERT INTO clanice (ime, prezime, godiste, aktivna) VALUES (?,?,?,1)')->execute([$c['ime'], $c['prezime'], (int)substr((string)$c['datum'], 0, 4)]);
    $id = (int)$pdo->lastInsertId();
    podaci_clanice($pdo, $id);
    $pdo->prepare('UPDATE clanice_podaci SET oib = ?, datum_rodjenja = ?, adresa = ?, postanski = ?, mjesto = ?, mobitel = ?, velicina_majice = ?, clanica_od = ?, privola_privatnost = ?, privola_foto = ? WHERE clanica_id = ?')
        ->execute([$c['oib'], $c['datum'], $c['adresa'] ?: null, $c['postanski'] ?: null, $c['mjesto'] ?: null, ($c['mobitel'] ?? '') ?: null, ($c['majica'] ?? '') ?: null, date('Y-m-d'), $d['privola'] ?? date('Y-m-d H:i:s'), $d['privola'] ?? date('Y-m-d H:i:s'), $id]);
    postavi_grupu($pdo, $id, $grupa);
    return $id;
}

function prijava_roditelj(PDO $pdo, array $r, int $clanicaId): array
{
    $st = $pdo->prepare('SELECT id, lozinka_hash FROM roditelji WHERE email = ?'); $st->execute([$r['email']]); $x = $st->fetch();
    $novi = false;
    if (!$x) {
        $pdo->prepare('INSERT INTO roditelji (ime, prezime, email, mobitel, spol, aktivan, kreirano) VALUES (?,?,?,?,?,1,?)')->execute([$r['ime'], $r['prezime'], $r['email'], $r['mobitel'], $r['spol'], date('Y-m-d H:i:s')]);
        $rid = (int)$pdo->lastInsertId(); $novi = true;
    } else { $rid = (int)$x['id']; $novi = !$x['lozinka_hash']; }
    $pdo->prepare('DELETE FROM clanice_roditelji WHERE clanica_id = ? AND roditelj_id = ?')->execute([$clanicaId, $rid]);
    $pdo->prepare('INSERT INTO clanice_roditelji (clanica_id, roditelj_id) VALUES (?, ?)')->execute([$clanicaId, $rid]);
    return [$rid, $novi];
}

function mail_lozinka_poziv(PDO $pdo, string $email, string $tip, int $id, string $ime, bool $igr = false): void
{
    $t = token_izdaj($pdo, 'lozinka', $tip, $id, 7 * 24);
    mail_posalji($pdo, $email, '✅ Prijava je potvrđena ✅', 'Prijava je potvrđena', $igr ? 'Tvoj račun u SOKO app-u je kreiran te je vrijeme da postaviš svoju lozinku.' : 'Vaš račun u SOKO app-u je kreiran te je vrijeme da postavite svoju lozinku.', 'Postavi lozinku', base_url() . '/lozinka.php?t=' . $t, '(link vrijedi 7 dana)', '✅');
}

$akcija = post_akcija();
if ($akcija !== null) {
    $st = $pdo->prepare("SELECT * FROM prijave WHERE id = ? AND status = 'ceka'"); $st->execute([(int)($_POST['id'] ?? 0)]); $p = $st->fetch();
    if (!$p) { flash('Prijava više ne čeka obradu.', true); preusmjeri('admin-registracije.php'); }
    $d = json_decode($p['podaci'], true);
    $grupa = (int)($_POST['grupa'] ?? 0);
    $oznaci = fn(string $s, ?string $razlog = null) => $pdo->prepare('UPDATE prijave SET status = ?, razlog = ?, obradio_id = ?, obradeno = ? WHERE id = ?')->execute([$s, $razlog, $k['id'], date('Y-m-d H:i:s'), $p['id']]);
    if ($akcija === 'potvrdi') {
        $imeDj = $d['dijete']['ime'] ?? $d['ime'] ?? '';
        if ($p['tip'] === 'roditelj') {
            if (!$grupa) { flash('Odaberi trening grupu.', true); preusmjeri('admin-registracije.php'); }
            $cid = prijava_clanica($pdo, $d, $grupa);
            [$rid, $novi] = prijava_roditelj($pdo, $d['roditelj'], $cid);
            if ($novi) { mail_lozinka_poziv($pdo, $d['roditelj']['email'], 'roditelj', $rid, $imeDj); }
            else { mail_posalji($pdo, $d['roditelj']['email'], '🏀 ' . $imeDj . ' je dodana 🏀', $imeDj . ' je dodana na vaš račun', 'Prijava je potvrđena. Prijavite se postojećom lozinkom.', 'Otvori SOKO', base_url() . '/login.php', '', '🏀'); }
            $pdo->prepare('UPDATE clanice_podaci SET upisnina_placena = 0 WHERE clanica_id = ?')->execute([$cid]);
        } elseif ($p['tip'] === 'r2') {
            [$rid, $novi] = prijava_roditelj($pdo, $d['roditelj'], (int)$d['clanica_id']);
            if ($novi) { mail_lozinka_poziv($pdo, $d['roditelj']['email'], 'roditelj', $rid, $imeDj); }
            else { mail_posalji($pdo, $d['roditelj']['email'], '🏀 ' . $imeDj . ' je dodana 🏀', $imeDj . ' je dodana na vaš račun', 'Prijava je potvrđena. Prijavite se postojećom lozinkom.', 'Otvori SOKO', base_url() . '/login.php', '', '🏀'); }
        } else {   // igračica
            $cid = (int)($d['clanica_id'] ?? 0);
            if (!$cid) {
                if (!$grupa) { flash('Odaberi trening grupu (SEN).', true); preusmjeri('admin-registracije.php'); }
                $cid = prijava_clanica($pdo, $d, $grupa);
            }
            $pdo->prepare('DELETE FROM igracice_racuni WHERE clanica_id = ?')->execute([$cid]);
            $pdo->prepare('INSERT INTO igracice_racuni (clanica_id, email, aktivan) VALUES (?,?,1)')->execute([$cid, $d['email']]);
            mail_lozinka_poziv($pdo, $d['email'], 'igracica', $cid, $imeDj, true);
        }
        $oznaci('potvrdeno');
        flash('Prijava je potvrđena, mail s linkom za lozinku je u redu za slanje.');
    } elseif ($akcija === 'odbij') {
        $razlog = trim((string)($_POST['razlog'] ?? ''));
        if ($razlog === '') { flash('Razlog odbijanja je obavezan.', true); preusmjeri('admin-registracije.php'); }
        if ($p['tip'] === 'igr') { $na = [$d['email']]; $ti = 'Tvoja prijava je odbijena!'; } else { $na = [$d['roditelj']['email']]; $ti = 'Vaša prijava je odbijena!'; }
        if (!empty($_POST['posalji'])) {
            foreach ($na as $a) { mail_posalji($pdo, $a, '❌ ' . $ti . ' ❌', $ti, 'Razlog odbijanja:<br><strong>' . e($razlog) . '</strong>', null, null, 'Ukoliko mislite da ovaj razlog nije u redu, javite nam se prvo na info@zkkfalcons.hr', '❌'); }
        }
        $oznaci('odbijeno', mb_substr($razlog, 0, 255));
        flash('Prijava je odbijena.');
    }
    preusmjeri('admin-registracije.php');
}

$cekaju = $pdo->query("SELECT * FROM prijave WHERE status = 'ceka' ORDER BY id")->fetchAll();
$roditelj = $pdo->query("SELECT COUNT(*) FROM prijave WHERE status = 'roditelj'")->fetchColumn();
$obradene = $pdo->query("SELECT * FROM prijave WHERE status IN ('potvrdeno','odbijeno') ORDER BY id DESC LIMIT 15")->fetchAll();
$TIP = ['roditelj' => 'Nova djevojčica', 'r2' => 'Drugi roditelj', 'igr' => 'Igračica'];
admin_zaglavlje('Registracije', $k, 'admin-registracije.php');
?>
<div class="page-head"><div><h1>Registracije</h1></div></div>
<?php if ($roditelj > 0): ?><p class="muted"><?= (int)$roditelj ?> <?= brg((int)$roditelj, 'zahtjev igračice čeka', 'zahtjeva igračica čekaju', 'zahtjeva igračica čeka') ?> potvrdu roditelja.</p><?php endif; ?>
<?php if (!$cekaju): ?><p class="muted">Nema prijava koje čekaju.</p><?php endif; ?>
<?php foreach ($cekaju as $p): $d = json_decode($p['podaci'], true); $dj = $d['dijete'] ?? $d; ?>
<form method="post" class="card"><?= csrf_polje() ?><input type="hidden" name="id" value="<?= (int)$p['id'] ?>">
  <strong><?= e($TIP[$p['tip']] ?? $p['tip']) ?>: <?= e(($dj['ime'] ?? '') . ' ' . ($dj['prezime'] ?? '')) ?></strong>
  <div class="muted">Rođena <?= e(datum_u_hr($dj['datum'] ?? null)) ?> · OIB <?= e($dj['oib'] ?? '') ?><?= !empty($d['roditelj']) ? ' · roditelj ' . e($d['roditelj']['ime'] . ' ' . $d['roditelj']['prezime'] . ' (' . $d['roditelj']['email'] . ', ' . $d['roditelj']['mobitel'] . ')') : ' · ' . e($d['email'] ?? '') ?></div>
  <?php if (!empty($d['postojeci'])): ?><div class="muted">Roditelj već ima račun, dodaje se na postojeći.</div><?php endif; ?>
  <?php if (($p['tip'] === 'roditelj') || ($p['tip'] === 'igr' && empty($d['clanica_id']))): ?>
  <label>Trening grupa<select name="grupa"><option value="0">— odaberi —</option><?php foreach ($grupe as $x): ?><option value="<?= (int)$x['id'] ?>"<?= ($dj['grupa'] ?? '') == $x['id'] ? ' selected' : '' ?>><?= e($x['naziv']) ?></option><?php endforeach; ?></select></label>
  <?php endif; ?>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" name="akcija" value="potvrdi" type="submit">Potvrdi i pošalji link za lozinku</button>
  <input type="text" name="razlog" placeholder="razlog odbijanja" size="22"><label class="kv"><input type="checkbox" name="posalji" value="1" checked> pošalji razlog e-mailom</label><button class="btn sm crv" name="akcija" value="odbij" type="submit">Odbij</button></div>
</form>
<?php endforeach; ?>
<?php if ($obradene): ?><h2>Zadnje obrađene</h2><table class="tbl"><?php foreach ($obradene as $p): $d = json_decode($p['podaci'], true); $dj = $d['dijete'] ?? $d; ?><tr><td><?= e(($dj['ime'] ?? '') . ' ' . ($dj['prezime'] ?? '')) ?></td><td><?= e($TIP[$p['tip']] ?? '') ?></td><td><?= $p['status'] === 'potvrdeno' ? 'Potvrđeno' : 'Odbijeno: ' . e($p['razlog']) ?></td></tr><?php endforeach; ?></table><?php endif; ?>
<?php podnozje(); ?>
