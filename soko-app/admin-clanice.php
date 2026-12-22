<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';
require __DIR__ . '/lib/clanarine.php';

$k = trazi_admina();
$pdo = db();
$sveGrupe = $pdo->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();

$akcija = post_akcija();
if ($akcija !== null) {
    $id = (int)($_POST['id'] ?? 0);
    $ime = trim((string)($_POST['ime'] ?? ''));
    $prezime = trim((string)($_POST['prezime'] ?? ''));
    $godisteRaw = trim((string)($_POST['godiste'] ?? ''));
    $aktivna = 1;
    $grupe = array_slice(grupe_iz_posta($pdo), 0, 1);
    $g = null;
    if ($ime === '' || $prezime === '' || mb_strlen($ime) > 80 || mb_strlen($prezime) > 80) { $g = 'Ime i prezime su obavezni.'; }
    elseif ($godisteRaw !== '' && (!ctype_digit($godisteRaw) || (int)$godisteRaw < 1990 || (int)$godisteRaw > (int)date('Y'))) { $g = 'Godište upiši kao četiri znamenke (npr. 2013).'; }
    elseif ($akcija !== 'nova') { $g = 'Uređivanje je na profilu članice.'; }
    elseif (!$grupe) { $g = 'Odaberi trening grupu.'; }
    if ($g) {
        flash($g, true);
    } else {
        $godiste = $godisteRaw === '' ? null : (int)$godisteRaw;
        $pdo->beginTransaction();
        $pdo->prepare('INSERT INTO clanice (ime, prezime, godiste, aktivna) VALUES (?,?,?,1)')->execute([$ime, $prezime, $godiste]);
        $id = (int)$pdo->lastInsertId();
        podaci_clanice($pdo, $id);
        postavi_grupu($pdo, $id, $grupe[0]);
        $pdo->commit();
        flash('Članica je dodana. Ostale podatke (OIB, roditelje) upiši na njezinom profilu.');
    }
    $q = $_POST['natrag'] ?? '';
    preusmjeri('admin-clanice.php' . (preg_match('/^[a-z0-9=&]*$/', $q) && $q !== '' ? '?' . $q : ''));
}

$fGrupa = isset($_GET['grupa']) ? (int)$_GET['grupa'] : -1;   // -1 sve, 0 bez grupe
$fStatus = $_GET['status'] ?? 'aktivne';
$fTrazi = trim((string)($_GET['q'] ?? ''));

$uvjeti = []; $par = [];
if ($fStatus === 'aktivne') { $uvjeti[] = 'c.aktivna = 1'; }
elseif ($fStatus === 'neaktivne') { $uvjeti[] = 'c.aktivna = 0'; }
if ($fGrupa === 0) { $uvjeti[] = 'NOT EXISTS (SELECT 1 FROM clanice_grupe x WHERE x.clanica_id = c.id)'; }
elseif ($fGrupa > 0) { $uvjeti[] = 'EXISTS (SELECT 1 FROM clanice_grupe x WHERE x.clanica_id = c.id AND x.grupa_id = ?)'; $par[] = $fGrupa; }
if ($fTrazi !== '') { $uvjeti[] = "(c.ime LIKE ? OR c.prezime LIKE ? OR p.sifra LIKE ?)"; $par[] = "%$fTrazi%"; $par[] = "%$fTrazi%"; $par[] = "%$fTrazi%"; }
$sql = 'SELECT c.id, c.ime, c.prezime, c.godiste, c.aktivna, p.sifra, p.foto, p.izuzece_razlog, p.izuzece_do FROM clanice c LEFT JOIN clanice_podaci p ON p.clanica_id = c.id' . ($uvjeti ? ' WHERE ' . implode(' AND ', $uvjeti) : '') . ' ORDER BY c.prezime, c.ime LIMIT 500';
$st = $pdo->prepare($sql);
$st->execute($par);
$clanice = $st->fetchAll();

$grupeClanice = [];
foreach ($pdo->query('SELECT clanica_id, grupa_id FROM clanice_grupe')->fetchAll() as $r) {
    $grupeClanice[(int)$r['clanica_id']][] = (int)$r['grupa_id'];
}
$nazivi = array_column($sveGrupe, 'naziv', 'id');
$natrag = http_build_query(array_filter(['grupa' => $fGrupa >= 0 ? $fGrupa : null, 'status' => $fStatus !== 'aktivne' ? $fStatus : null, 'q' => $fTrazi ?: null], fn($v) => $v !== null));

$danas = date('Y-m-d');
$cl = clanarine_sezone($pdo);
$momcadi = [];
foreach ($pdo->query('SELECT cm.clanica_id, m.naziv, m.najstarije_godiste_dob FROM clanice_momcadi cm JOIN momcadi m ON m.id = cm.momcad_id ORDER BY m.najstarije_godiste_dob DESC')->fetchAll() as $r) { $momcadi[(int)$r['clanica_id']][] = $r['naziv']; }
$cekaReg = (int)$pdo->query("SELECT COUNT(*) FROM prijave WHERE status = 'ceka'")->fetchColumn();
$nAktivnih = (int)$pdo->query('SELECT COUNT(*) FROM clanice WHERE aktivna = 1')->fetchColumn();

admin_zaglavlje('Aktivni članovi', $k, 'admin-clanice.php');
?>
<div class="page-head"><div><h1>Aktivni članovi</h1><div class="sub"><?= $nAktivnih ?> aktivnih · neaktivne i svi ostali podaci su u Bazi → Svi članovi</div></div><div class="grow"></div>
  <a class="btn" href="#nova" onclick="document.getElementById('nova').open=true"><?= ikona('plus', 18) ?> Nova članica</a></div>
<?php if ($cekaReg): ?><div class="admin-alert"><?= ikona('bell', 20) ?><div class="grow"><b>Nove registracije: <?= $cekaReg ?></b><div><?= $cekaReg ?> <?= e(brg($cekaReg, 'prijava čeka', 'prijave čekaju', 'prijava čeka')) ?> potvrdu i dodjelu trening grupe.</div></div><a class="btn ghost sm" href="admin-registracije.php">Otvori</a></div><?php endif; ?>

<details class="uredi" id="nova"><summary>Nova članica</summary>
<form method="post" class="forma">
  <?= csrf_polje() ?><input type="hidden" name="akcija" value="nova"><input type="hidden" name="natrag" value="<?= e($natrag) ?>">
  <div class="dva">
    <label>Ime<input type="text" name="ime" maxlength="80" required></label>
    <label>Prezime<input type="text" name="prezime" maxlength="80" required></label>
  </div>
  <label>Godište (npr. 2013)<input type="number" name="godiste" min="1990" max="<?= (int)date('Y') ?>"></label>
  <strong>Trening grupa</strong>
  <?= $sveGrupe ? grupe_polja($sveGrupe, [], 'grupe[]', 'radio') : '<p class="muted">Prvo dodaj <a href="admin-grupe.php">trening grupe</a>.</p>' ?>
  <button class="btn" type="submit">Dodaj članicu</button>
</form>
</details>

<form method="get" class="toolbar">
  <label class="search"><?= ikona('search', 18) ?><input type="text" name="q" value="<?= e($fTrazi) ?>" placeholder="Pretraži…"></label>
  <select name="grupa" onchange="this.form.submit()">
    <option value="-1">Sve grupe</option><option value="0"<?= $fGrupa === 0 ? ' selected' : '' ?>>Bez grupe</option>
    <?php foreach ($sveGrupe as $g): ?><option value="<?= (int)$g['id'] ?>"<?= $fGrupa === (int)$g['id'] ? ' selected' : '' ?>><?= e($g['naziv']) ?></option><?php endforeach; ?>
  </select>
  <select name="status" onchange="this.form.submit()"><?php foreach (['aktivne' => 'Aktivne', 'neaktivne' => 'Neaktivne', 'sve' => 'Sve'] as $v => $t): ?><option value="<?= $v ?>"<?= $fStatus === $v ? ' selected' : '' ?>><?= $t ?></option><?php endforeach; ?></select>
  <div class="cl-legenda" style="margin-left:auto"><span><i class="ck ok"></i> Plaćeno</span><span><i class="ck open"></i> Čeka uplatu</span><span><i class="ck late"></i> Dugovanje</span><span><i class="ck fut"></i> Još nije</span></div>
</form>

<?php if (!$clanice): ?><div class="card muted">Nema članica za ovaj filter.</div><?php else: ?>
<div class="baza-wrap"><table class="tbl click">
  <tr><th>Šifra</th><th>Ime</th><th>Godište</th><th>Trening grupa</th><th>Momčad</th><th>Stanje dugovanja</th><th><?= kocke_zagl() ?></th></tr>
  <?php foreach ($clanice as $c): $cid = (int)$c['id']; $r = $cl[$cid] ?? [];
      $izuz = !empty($c['izuzece_razlog']) && (empty($c['izuzece_do']) || $c['izuzece_do'] >= $danas); $dug = dug_clanice($r, $danas); ?>
  <tr data-href="admin-clanica.php?id=<?= $cid ?>">
    <td><span class="meta cl-navy"><?= e((string)$c['sifra']) ?></span></td>
    <td><div class="who"><img class="avatar sm" src="<?= !empty($c['foto']) ? e($c['foto']) : 'assets/falko-avatar.jpg' ?>" alt=""><a href="admin-clanica.php?id=<?= $cid ?>"><?= e($c['ime'] . ' ' . $c['prezime']) ?></a><?= $c['aktivna'] ? '' : ' <span class="tag nije">Neaktivna</span>' ?></div></td>
    <td><?= $c['godiste'] ? (int)$c['godiste'] . '.' : '—' ?></td>
    <td><?php foreach ($grupeClanice[$cid] ?? [] as $gid): ?><span class="chip navy"><?= e($nazivi[$gid] ?? '?') ?></span> <?php endforeach; ?><?= empty($grupeClanice[$cid]) ? '<span class="muted">bez grupe</span>' : '' ?></td>
    <td><?= !empty($momcadi[$cid]) ? '<span class="chip navy">' . e($momcadi[$cid][0]) . '</span>' : '—' ?></td>
    <td><?= $dug > 0 ? '<b style="color:#C04848">' . e(novac($dug)) . '</b>' : '<span class="meta">0,00 €</span>' ?></td>
    <td><?= kocke_html($r, $izuz, $danas) ?></td>
  </tr>
  <?php endforeach; ?>
</table></div>
<?php endif; ?>
<script src="assets/redovi.js" defer></script>
<?php podnozje(); ?>
