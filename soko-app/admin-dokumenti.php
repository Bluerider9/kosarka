<?php
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/layout.php';
require_once __DIR__ . '/lib/admin.php';
require_once __DIR__ . '/lib/clanice.php';
require_once __DIR__ . '/lib/obavijesti.php';

$k = isset($PRIKAZ_RODITELJ) ? trazi_app('roditelj') : trazi_admina();
$pdo = db();
$danas = date('Y-m-d');
const MJ_GEN = [1 => 'siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'];
const DAN_LOK = [1 => 'ponedjeljak', 'utorak', 'srijedu', 'četvrtak', 'petak', 'subotu', 'nedjelju'];

/** Jednostavan akuzativ imena i prezimena (-a → -u); ostalo se ispravlja ručno u obrascu. */
function akuzativ(string $s): string
{
    return implode(' ', array_map(fn($r) => preg_match('/a$/u', $r) ? preg_replace('/a$/u', 'u', $r) : $r, explode(' ', trim($s))));
}

function plus_godina(string $iso): string
{
    $t = strtotime($iso);
    $m = (int)date('n', $t); $d = (int)date('j', $t); $y = (int)date('Y', $t) + 1;
    if ($m === 2 && $d === 29) { $d = 28; }
    return sprintf('%04d-%02d-%02d', $y, $m, $d);
}

$akcija = isset($PRIKAZ_RODITELJ) ? null : post_akcija();
if ($akcija !== null) {
    $vrati = 'admin-dokumenti.php';
    $g = null;
    switch ($akcija) {
        case 'lij_novi':
            $cid = (int)($_POST['clanica'] ?? 0);
            $dat = datum_iz_hr((string)($_POST['datum'] ?? ''));
            if (!$cid || !$dat) { $g = 'Odaberi članicu i datum pregleda (dd.mm.gggg).'; break; }
            if ($dat > $danas) { $g = 'Datum pregleda ne može biti u budućnosti.'; break; }
            $st = $pdo->prepare('SELECT ime, prezime FROM clanice WHERE id = ?'); $st->execute([$cid]); $c = $st->fetch();
            if (!$c) { break; }
            $pdo->prepare("DELETE FROM dokumenti WHERE vrsta = 'lijecnicki' AND clanica_id = ? AND datum = ?")->execute([$cid, $dat]);
            $pdo->prepare("INSERT INTO dokumenti (vrsta, clanica_id, naziv, datum, status, ucitao_tip, ucitao_id, kreirano, istice) VALUES ('lijecnicki',?,?,?,'ceka','osoblje',?,?,?)")
                ->execute([$cid, $c['ime'] . ' ' . $c['prezime'] . '_' . datum_u_hr($dat), $dat, $k['id'], date('Y-m-d H:i:s'), plus_godina($dat)]);
            flash('Pregled je upisan i čeka potvrdu.');
            break;
        case 'lij_potvrdi':
            $st = $pdo->prepare("SELECT * FROM dokumenti WHERE id = ? AND vrsta = 'lijecnicki'"); $st->execute([(int)$_POST['id']]); $d = $st->fetch();
            if (!$d) { break; }
            $pdo->prepare("UPDATE dokumenti SET status = 'potvrdeno', razlog = NULL WHERE id = ?")->execute([$d['id']]);
            $st = $pdo->prepare('SELECT lijecnicki_do FROM clanice_podaci WHERE clanica_id = ?'); $st->execute([$d['clanica_id']]); $trenutni = $st->fetchColumn();
            $novi = $d['istice'];
            if (!$trenutni || $novi > $trenutni) { $pdo->prepare('UPDATE clanice_podaci SET lijecnicki_do = ? WHERE clanica_id = ?')->execute([$novi, $d['clanica_id']]); }
            flash('Pregled je potvrđen, vrijedi do ' . datum_u_hr($novi));
            break;
        case 'lij_odbij':
            $razlog = trim((string)($_POST['razlog'] ?? ''));
            if ($razlog === '') { $g = 'Razlog odbijanja je obavezan.'; break; }
            $pdo->prepare("UPDATE dokumenti SET status = 'odbijeno', razlog = ? WHERE id = ? AND vrsta = 'lijecnicki'")->execute([mb_substr($razlog, 0, 255), (int)$_POST['id']]);
            flash('Pregled je odbijen.');
            break;
        case 'lij_brisi':
            $pdo->prepare("DELETE FROM dokumenti WHERE id = ? AND vrsta = 'lijecnicki'")->execute([(int)$_POST['id']]);
            flash('Zapis je obrisan.');
            break;
        case 'isp_posalji':
            $cid = (int)($_POST['clanica'] ?? 0);
            $od = datum_iz_hr((string)($_POST['datum'] ?? ''));
            $doRaw = trim((string)($_POST['do'] ?? '')); $do = $doRaw === '' ? null : datum_iz_hr($doRaw);
            $razlog = trim((string)($_POST['razlog'] ?? ''));
            $ime = trim((string)($_POST['ime_ak'] ?? ''));
            if (!$cid || !$od || $razlog === '' || $ime === '') { $g = 'Odaberi članicu, upiši datum i razlog.'; break; }
            if ($doRaw !== '' && (!$do || $do < $od)) { $g = 'Datum "do" mora biti nakon početnog.'; break; }
            $st = $pdo->prepare('SELECT ime, prezime FROM clanice WHERE id = ?'); $st->execute([$cid]); $c = $st->fetch();
            $pdo->prepare("INSERT INTO dokumenti (vrsta, clanica_id, naziv, datum, status, razlog, ucitao_tip, ucitao_id, kreirano, istice) VALUES ('ispricnica',?,?,?,'poslano',?,'osoblje',?,?,?)")
                ->execute([$cid, 'Ispričnica ' . $c['prezime'] . ' ' . $c['ime'] . ' ' . datum_u_hr($od), $od, json_encode(['ime' => $ime, 'razlog' => $razlog, 'do' => $do], JSON_UNESCAPED_UNICODE), $k['id'], date('Y-m-d H:i:s'), date('Y-m-d', strtotime('+7 day'))]);
            $id = (int)$pdo->lastInsertId();
            flash('Ispričnica je izrađena. Roditelju je vidljiva 7 dana (u sloju aplikacije).');
            $vrati = 'admin-dokumenti.php?isp=' . $id;
            break;
    }
    if ($g) { flash($g, true); }
    preusmjeri($vrati);
}

// ---- ispričnica na memorandumu (za ispis / PDF) ----
if (isset($_GET['isp'])) {
    $st = $pdo->prepare("SELECT * FROM dokumenti WHERE id = ? AND vrsta = 'ispricnica'"); $st->execute([(int)$_GET['isp']]); $d = $st->fetch();
    if (!$d) { http_response_code(404); exit('Ne postoji.'); }
    $p = json_decode((string)$d['razlog'], true);
    $dan = function (string $iso) { $t = strtotime($iso); return DAN_LOK[(int)date('N', $t)] . ', ' . (int)date('j', $t) . '. ' . MJ_GEN[(int)date('n', $t)] . ' ' . date('Y', $t) . '.'; };
    $kad = $p['do'] ? 'od ' . $dan($d['datum']) . ' do ' . $dan($p['do']) : 'u ' . $dan($d['datum']);
    $klub = [postavka_k($pdo, 'klub_adresa', 'Drage Gervaisa 32'), postavka_k($pdo, 'klub_grad', '10000 Zagreb')];
    zaglavlje('Ispričnica', $k, true);
    ?>
<p class="noprint"><a href="<?= isset($PRIKAZ_RODITELJ) ? 'app.php?s=vise' : 'admin-dokumenti.php' ?>">‹ Natrag</a> · <button class="btn sm" type="button" onclick="window.print()">Isprintaj / PDF</button></p>
<section class="memo">
  <header class="memo-gore"><img src="assets/falcons-emblem.svg" alt="" width="60" height="60"><div><strong>ŽENSKI KOŠARKAŠKI KLUB FALCONS ZAGREB</strong><br><span class="crvena">#zbognjih</span></div></header>
  <div class="crta crv"></div>
  <h2 class="isp">ISPRIČNICA</h2>
  <p class="isp-t">Kojom želimo ispričati vašu učenicu <?= e($p['ime']) ?> za izostanak sa nastave <?= e($kad) ?> zbog <?= e($p['razlog']) ?>.</p>
  <p class="isp-t">Unaprijed Vam zahvaljujemo.</p>
  <div class="crta pl"></div>
  <footer class="memo-dolje"><?= e($klub[0]) ?>, <?= e($klub[1]) ?> · info@zkkfalcons.hr · tajnik@zkkfalcons.hr · www.zkkfalcons.hr · @falconszg</footer>
</section>
<?php podnozje(); exit; }

function postavka_k(PDO $pdo, string $k, string $z): string
{
    $st = $pdo->prepare('SELECT vrijednost FROM postavke WHERE kljuc = ?'); $st->execute([$k]);
    $v = $st->fetchColumn();
    return $v === false || $v === null || $v === '' ? $z : (string)$v;
}

$tab = ($_GET['tab'] ?? '') === 'ispricnice' ? 'ispricnice' : 'lijecnicki';
$clanice = $pdo->query('SELECT id, ime, prezime FROM clanice WHERE aktivna = 1 ORDER BY prezime, ime')->fetchAll();
admin_zaglavlje('Dokumenti', $k, 'admin-dokumenti.php');
$hid = fn() => csrf_polje();
?>
<div class="page-head"><div><h1>Dokumenti</h1></div></div>
<nav class="anav baza-tabs"><a href="?tab=lijecnicki"<?= $tab === 'lijecnicki' ? ' class="on"' : '' ?>>Liječnički pregledi</a><a href="?tab=ispricnice"<?= $tab === 'ispricnice' ? ' class="on"' : '' ?>>Ispričnice</a></nav>
<?php if ($tab === 'ispricnice'):
    $isp = $pdo->query("SELECT d.*, c.ime, c.prezime FROM dokumenti d JOIN clanice c ON c.id = d.clanica_id WHERE d.vrsta = 'ispricnica' ORDER BY d.id DESC LIMIT 50")->fetchAll();
?>
<form method="post" class="forma" id="isp-forma"><?= $hid() ?><h2>Nova ispričnica</h2>
  <div class="dva"><label>Učenica<select name="clanica"><option value="0">— odaberi —</option><?php foreach ($clanice as $c): ?><option value="<?= (int)$c['id'] ?>" data-ime="<?= e($c['ime'] . ' ' . $c['prezime']) ?>"><?= e($c['prezime'] . ' ' . $c['ime']) ?></option><?php endforeach; ?></select></label>
  <label>Ime u akuzativu (npr. Doroteu Brkičić)<input type="text" name="ime_ak" required></label>
  <label>Datum izostanka (dd.mm.gggg)<input type="text" name="datum" required></label>
  <label>Do datuma (neobavezno)<input type="text" name="do"></label></div>
  <label>Razlog<input type="text" name="razlog" value="obveze prema klubu" required></label>
  <button class="btn" name="akcija" value="isp_posalji" type="submit">Izradi ispričnicu</button>
  <p class="muted">Roditelj je vidi 7 dana, a igračica dobiva obavijest (kad bude aplikacija). Ime u akuzativu predlaže se samo (-a → -u); ispravi ručno ako treba.</p></form>
<?php if ($isp): ?><table class="tbl"><tr><th>Članica</th><th>Datum</th><th>Vidljiva do</th><th></th></tr><?php foreach ($isp as $i): ?><tr><td><?= e($i['prezime'] . ' ' . $i['ime']) ?></td><td><?= e(datum_u_hr($i['datum'])) ?></td><td><?= e(datum_u_hr($i['istice'])) ?></td><td><a class="btn sm sv" href="?isp=<?= (int)$i['id'] ?>">Otvori</a></td></tr><?php endforeach; ?></table><?php endif; ?>

<?php else:
    $lij = $pdo->query("SELECT d.*, c.ime, c.prezime FROM dokumenti d JOIN clanice c ON c.id = d.clanica_id WHERE d.vrsta = 'lijecnicki' ORDER BY (d.status = 'ceka') DESC, d.datum DESC")->fetchAll();
    $ist = $pdo->prepare('SELECT c.id, c.ime, c.prezime, cp.lijecnicki_do FROM clanice c LEFT JOIN clanice_podaci cp ON cp.clanica_id = c.id WHERE c.aktivna = 1 AND (cp.lijecnicki_do IS NULL OR cp.lijecnicki_do <= ?) ORDER BY cp.lijecnicki_do, c.prezime');
    $ist->execute([date('Y-m-d', strtotime('+30 day'))]); $istice = $ist->fetchAll();
    $ST = ['ceka' => 'Čeka potvrdu', 'potvrdeno' => 'Potvrđen', 'odbijeno' => 'Odbijen'];
?>
<?php if ($istice): ?><details class="uredi"><summary>Ističu u 30 dana ili nemaju pregled (<?= count($istice) ?>)</summary><table class="tbl"><?php foreach ($istice as $c): ?><tr><td><a href="admin-clanica.php?id=<?= (int)$c['id'] ?>&amp;tab=ostalo"><?= e($c['prezime'] . ' ' . $c['ime']) ?></a></td><td><?= $c['lijecnicki_do'] ? ($c['lijecnicki_do'] < $danas ? 'istekao ' : 'vrijedi do ') . e(datum_u_hr($c['lijecnicki_do'])) : 'nema pregleda' ?></td></tr><?php endforeach; ?></table></details><?php endif; ?>
<form method="post" class="forma"><?= $hid() ?><h2>Upiši liječnički pregled</h2>
  <div class="dva"><label>Članica<select name="clanica"><option value="0">—</option><?php foreach ($clanice as $c): ?><option value="<?= (int)$c['id'] ?>"><?= e($c['prezime'] . ' ' . $c['ime']) ?></option><?php endforeach; ?></select></label>
  <label>Datum pregleda (dd.mm.gggg)<input type="text" name="datum" required></label></div>
  <button class="btn" name="akcija" value="lij_novi" type="submit">Upiši</button>
  <p class="muted">Potvrđeni pregled vrijedi godinu dana i sam postavlja "Liječnički pregled do" na profilu. Roditelji sami učitavaju fotografiju u aplikaciji (sprema se izvan weba, vidi je samo admin i roditelj).</p></form>
<?php if ($lij): ?><table class="tbl"><tr><th>Članica</th><th>Pregled</th><th>Vrijedi do</th><th>Status</th><th></th></tr>
<?php foreach ($lij as $d): ?><tr><td><?= e($d['prezime'] . ' ' . $d['ime']) ?></td><td><?= e(datum_u_hr($d['datum'])) ?><?= $d['putanja'] ? ' · <a href="datoteka.php?id=' . (int)$d['id'] . '" target="_blank">fotografija</a>' : '' ?></td><td><?= e(datum_u_hr($d['istice'])) ?></td>
  <td><span class="tag<?= $d['status'] === 'odbijeno' ? ' nije' : '' ?>"><?= e($ST[$d['status']] ?? $d['status']) ?></span><?= $d['razlog'] ? '<div class="muted">' . e($d['razlog']) . '</div>' : '' ?></td>
  <td><?php if ($d['status'] === 'ceka'): ?><form method="post" style="display:flex;gap:6px;flex-wrap:wrap"><?= $hid() ?><input type="hidden" name="id" value="<?= (int)$d['id'] ?>"><button class="btn sm" name="akcija" value="lij_potvrdi" type="submit">Potvrdi</button>
    <input type="text" name="razlog" placeholder="razlog odbijanja" size="14"><button class="btn sm crv" name="akcija" value="lij_odbij" type="submit">Odbij</button></form>
    <?php else: ?><form method="post"><?= $hid() ?><input type="hidden" name="id" value="<?= (int)$d['id'] ?>"><button class="btn sm crv" name="akcija" value="lij_brisi" type="submit">Obriši</button></form><?php endif; ?></td></tr><?php endforeach; ?></table><?php endif; ?>
<?php endif; ?>
<?php podnozje($tab === 'ispricnice' ? 'ispricnica.js' : ''); ?>
