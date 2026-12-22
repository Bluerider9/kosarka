<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';
require __DIR__ . '/lib/clanarine.php';

$k = trazi_admina();
$pdo = db();
$n = function (string $sql, array $p = []) use ($pdo) { $st = $pdo->prepare($sql); $st->execute($p); return (int)$st->fetchColumn(); };
$danas = date('Y-m-d');
$MJ = [1 => 'siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'];

$ukupno = $n('SELECT COUNT(*) FROM clanice');
$aktivne = $n('SELECT COUNT(*) FROM clanice WHERE aktivna = 1');
$bezGrupe = $n('SELECT COUNT(*) FROM clanice c WHERE c.aktivna = 1 AND NOT EXISTS (SELECT 1 FROM clanice_grupe cg WHERE cg.clanica_id = c.id)');
$grupe = $n('SELECT COUNT(*) FROM trening_grupe');

// dolaznost: ovaj vs prošli tjedan (kašnjenje i raniji odlazak se računaju kao dolazak)
$dolaznost = function (string $od, string $do) use ($n): ?int {
    $uk = $n("SELECT COUNT(*) FROM dolasci WHERE datum BETWEEN ? AND ? AND status <> 'opravdano'", [$od, $do]);
    if (!$uk) { return null; }
    return (int)round(100 * $n("SELECT COUNT(*) FROM dolasci WHERE datum BETWEEN ? AND ? AND status IN ('dosla','kasni','rano')", [$od, $do]) / $uk);
};
$pon = date('Y-m-d', strtotime('monday this week'));
$dTjedan = $dolaznost($pon, $danas);
$dProsli = $dolaznost(date('Y-m-d', strtotime("$pon -7 day")), date('Y-m-d', strtotime("$pon -1 day")));

function trend(?float $sad, ?float $prije, float $jak, float $blag, string $opis): string
{
    if ($sad === null || $prije === null || $prije == 0.0) { return ''; }
    $p = ($sad - $prije) / $prije * 100;
    $st = abs($p) >= $jak ? 2 : (abs($p) >= $blag ? 1 : 0);
    $smjer = $p > 0 ? 1 : -1;
    $boje = [2 => '#1f9d55', 1 => '#7cc99a', 0 => '#e0a82e'];
    $b = $st === 0 ? $boje[0] : ($smjer > 0 ? $boje[$st] : ($st === 2 ? '#c04848' : '#e08a8a'));
    $rot = $st === 0 ? 0 : ($st === 2 ? 90 : 45) * -$smjer;
    return '<span class="trend" title="' . e($opis . ': ' . ($p >= 0 ? '+' : '') . round($p, 1) . '%') . '"><svg viewBox="0 0 24 24" fill="none" stroke="' . $b . '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(' . $rot . 'deg)"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>';
}

// dugovanja (dospjele neplaćene članarine)
$dug = $pdo->prepare("SELECT COUNT(DISTINCT clanica_id) AS n, COALESCE(SUM(iznos),0) AS s FROM clanarine WHERE status = 'poslana' AND dospijece < ?");
$dug->execute([$danas]); $dug = $dug->fetch();

// liječnički ističu u 30 dana
$lij = $n('SELECT COUNT(*) FROM clanice c JOIN clanice_podaci p ON p.clanica_id = c.id WHERE c.aktivna = 1 AND p.lijecnicki_do BETWEEN ? AND ?', [$danas, date('Y-m-d', strtotime('+30 day'))]);
$lijIst = $n('SELECT COUNT(*) FROM clanice c JOIN clanice_podaci p ON p.clanica_id = c.id WHERE c.aktivna = 1 AND p.lijecnicki_do < ?', [$danas]);

// akcije
$akcije = [];
$x = $n("SELECT COUNT(*) FROM prijave WHERE status IN ('ceka')");
if ($x) { $akcije[] = ['Nove registracije', $x . ' ' . brg($x, 'prijava čeka', 'prijave čekaju', 'prijava čeka') . ' potvrdu.', 'admin-registracije.php', 'Otvori']; }
$x = $n("SELECT COUNT(*) FROM dokumenti WHERE vrsta = 'lijecnicki' AND status = 'ceka'");
if ($x) { $akcije[] = ['Liječnički pregled čeka potvrdu', $x . ' ' . brg($x, 'pregled čeka', 'pregleda čekaju', 'pregleda čeka') . ' potvrdu kluba.', 'admin-dokumenti.php', 'Pregledaj']; }
$x = $n("SELECT COUNT(*) FROM izazovi_sudionice WHERE status = 'ceka'");
if ($x) { $akcije[] = ['Radovi tjednog izazova čekaju odobrenje', $x . ' ' . brg($x, 'rad', 'rada', 'radova') . ' čeka pregled.', 'admin-myfalko.php', 'Pregledaj']; }
$x = $n("SELECT COUNT(*) FROM ormar_narudzbe WHERE status = 'aktivna'");
if ($x) { $akcije[] = ['Nove narudžbe u Webshopu', $x . ' ' . brg($x, 'narudžba', 'narudžbe', 'narudžbi') . ' čeka obradu.', 'admin-webshop.php', 'Otvori']; }
$x = $n("SELECT COUNT(*) FROM uplate WHERE status = 'pregled'");
if ($x) { $akcije[] = ['Uplate za pregled', $x . ' ' . brg($x, 'uplata treba', 'uplate trebaju', 'uplata treba') . ' ručno sparivanje (Članarine → Izvodi).', 'admin-clanarine.php?tab=uplate', 'Otvori']; }
$x = $n("SELECT COUNT(*) FROM uplate_javljene j JOIN clanarine c ON c.id = j.clanarina_id WHERE j.istek < ? AND c.status <> 'placena'", [$danas]);
if ($x) { $akcije[] = ['Uplata nije zaprimljena', $x . ' ' . brg($x, 'javljena uplata nije', 'javljene uplate nisu', 'javljenih uplata nije') . ' stigla na izvod u 7 dana.', 'admin-clanarine.php?tab=dugovanja', 'Otvori']; }
$iduci = date('Y-m-d', strtotime('monday next week'));
$planirano = $n("SELECT COUNT(*) FROM izazovi WHERE tjedan_od = ?", [$iduci]);
if ($planirano < 2) { $akcije[] = ['Tjedni izazov za idući tjedan (' . date('j.n.', strtotime($iduci)) . '–' . date('j.n.', strtotime("$iduci +6 day")) . ') još nije planiran', 'Planiraj ga najkasnije u nedjelju do 12:00, kad se objavljuje i raspored.', 'admin-myfalko.php', 'Planiraj izazov']; }

// utakmice za potvrdu termina (+ želja trenera)
$ut = $pdo->query("SELECT u.*, l.naziv AS liga, p.naziv AS protivnik FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id WHERE u.potvrdjeno = 0 AND u.nasi IS NULL AND u.datum IS NOT NULL ORDER BY u.datum LIMIT 8")->fetchAll();
$ZD = ['pet' => 'petak', 'sub' => 'subota', 'ned' => 'nedjelja'];
$ZB = ['prijepodne' => 'prijepodne', 'poslijepodne' => 'poslijepodne', 'predvecer' => 'predvečer'];

// današnji treninzi
$tr = $pdo->prepare("SELECT r.*, g.naziv, (SELECT GROUP_CONCAT(o.ime, ' ') FROM osoblje_grupe og JOIN osoblje o ON o.id = og.osoblje_id WHERE og.grupa_id = g.id AND o.uloga_trener = 1) AS treneri FROM raspored_treninga r JOIN trening_grupe g ON g.id = r.grupa_id WHERE r.dan_tjedna = ? ORDER BY r.vrijeme_od");
$tr->execute([(int)date('N')]); $tr = $tr->fetchAll();
$dani = [1 => 'Ponedjeljak', 'Utorak', 'Srijeda', 'Četvrtak', 'Petak', 'Subota', 'Nedjelja'];

admin_zaglavlje('Pregled', $k, 'admin.php');
?>
<div class="page-head"><div><h1>Pregled</h1><div class="sub"><?= e($dani[(int)date('N')] . ', ' . (int)date('j') . '. ' . $MJ[(int)date('n')] . ' ' . date('Y') . '.') ?></div></div></div>
<?php foreach ($akcije as [$naslov, $tekst, $url, $gumb]): ?>
<div class="admin-alert"><?= ikona('bell', 20) ?><div class="grow"><b><?= e($naslov) ?></b><div><?= e($tekst) ?></div></div><a class="btn ghost sm" href="<?= e($url) ?>"><?= e($gumb) ?></a></div>
<?php endforeach; ?>
<?php if ($bezGrupe): ?><div class="admin-alert"><?= ikona('bell', 20) ?><div class="grow"><b>Bez trening grupe: <?= $bezGrupe ?></b><div>Aktivna članica mora biti u barem jednoj trening grupi.</div></div><a class="btn ghost sm" href="admin-clanice.php?grupa=0">Otvori</a></div><?php endif; ?>
<?php if (!$grupe): ?><div class="admin-alert"><?= ikona('bell', 20) ?><div class="grow"><b>Počni tako da dodaš trening grupe.</b></div><a class="btn ghost sm" href="admin-grupe.php">Trening grupe</a></div><?php endif; ?>

<div class="stats">
  <div class="stat"><div class="lbl">Ukupno članova</div><div class="val"><?= $ukupno ?></div><div class="hint"><?= $aktivne ?> aktivnih</div></div>
  <div class="stat silver"><div class="lbl">Dolaznost (tjedan)</div><div class="val"><?= $dTjedan === null ? '—' : $dTjedan . '%' ?> <?= trend($dTjedan, $dProsli, 5, 2, 'Dolaznost') ?></div><div class="hint">prosjek svih grupa</div></div>
  <a class="stat <?= $dug['n'] ? 'red' : 'gold' ?> stat-btn" href="admin-clanarine.php?tab=dugovanja"><div class="lbl">Dugovanja</div><div class="val"><?= (int)$dug['n'] ?></div><div class="hint"><?= e(novac((float)$dug['s'])) ?> ukupno</div></a>
  <div class="stat <?= $lijIst ? 'red' : 'gold' ?>"><div class="lbl">Liječnički ističu (30 dana)</div><div class="val"><?= $lij ?></div><div class="hint"><?= $lijIst ? $lijIst . ' već isteklo' : 'nema isteklih' ?></div></div>
</div>

<div class="grid-2">
  <div class="card"><h3 style="margin-bottom:16px">Današnji treninzi</h3><div class="list">
    <?php if (!$tr): ?><div class="muted">Danas nema treninga.</div><?php endif;
    foreach ($tr as $t): ?><div class="row"><div class="time-block"><b><?= e($t['vrijeme_od']) ?></b><span><?= e($t['vrijeme_do']) ?></span></div><div class="grow"><b><?= e(preg_replace('/^U14$/', 'U14/U16/U18', $t['naziv'])) ?></b><div class="meta"><?= e($t['dvorana']) ?></div></div><?= $t['treneri'] ? '<span class="chip">trener: ' . e(trim(explode(' ', trim($t['treneri']))[0])) . '</span>' : '' ?></div><?php endforeach; ?>
  </div></div>
  <div class="card"><h3 style="margin-bottom:16px">Utakmice za potvrdu termina</h3><div class="list">
    <?php if (!$ut): ?><div class="muted">Sve su utakmice potvrđene.</div><?php endif;
    foreach ($ut as $u):
        $z = $pdo->prepare('SELECT * FROM utakmice_zelje WHERE utakmica_id = ?'); $z->execute([$u['id']]); $z = $z->fetch(); ?>
      <div class="row"><div class="grow"><b><?= e($u['liga']) ?> · <?= (int)$u['kolo'] ?>. kolo</b><div class="meta"><?= $u['doma'] ? 'Falcons – ' . e($u['protivnik']) : e($u['protivnik']) . ' – Falcons' ?> · <?= e(datum_u_hr($u['datum'])) ?></div>
      <?php if ($z): ?><div class="meta" style="color:#8a5a00"><b>Želja trenera:</b> <?= e(($ZD[$z['dan']] ?? $z['dan']) . ', ' . ($ZB[$z['doba']] ?? $z['doba'])) ?><?= $z['mora'] ? ' · mora biti taj dan' : '' ?></div><?php endif; ?></div>
      <a class="btn ghost sm" href="admin-kalendar.php?mj=<?= e(substr($u['datum'], 0, 7)) ?>&amp;dan=<?= e($u['datum']) ?>">Potvrdi termin</a></div>
    <?php endforeach; ?>
  </div></div>
</div>
<?php podnozje(); ?>
