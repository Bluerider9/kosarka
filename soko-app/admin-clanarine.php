<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';
require __DIR__ . '/lib/clanarine.php';

$k = trazi_admina();
$pdo = db();
$danas = date('Y-m-d');
$sezona = sezona_pocetak();
$tabovi = ['pregled' => 'Pregled', 'izrada' => 'Izrada', 'izvodi' => 'Izvodi', 'dugovanja' => 'Dugovanja', 'postavke' => 'Postavke'];
$tab = array_key_exists($_GET['tab'] ?? '', $tabovi) ? $_GET['tab'] : 'pregled';
$sveGrupe = $pdo->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();

// ---------- POST ----------
$akcija = post_akcija();
if ($akcija !== null) {
    $vrati = 'admin-clanarine.php?tab=' . urlencode((string)($_POST['tab'] ?? 'pregled')) . (!empty($_POST['izvod']) ? '&izvod=' . (int)$_POST['izvod'] : '') . (!empty($_POST['mjesec']) ? '&mjesec=' . (int)$_POST['mjesec'] : '') . (!empty($_POST['grupa']) ? '&grupa=' . (int)$_POST['grupa'] : '');
    $g = null;

    if ($akcija === 'izradi' || $akcija === 'posalji') {
        $mj = (int)($_POST['mjesec'] ?? 0);
        $gd = godina_mjeseca($mj, $sezona);
        $dosp = (string)($_POST['dospijece'] ?? '');
        $ids = array_map('intval', (array)($_POST['odabrane'] ?? []));
        if (!isset(MJESEC_HR[$mj])) { $g = 'Odaberi mjesec.'; }
        elseif (!$ids) { $g = 'Označi barem jednu članicu.'; }
        elseif ($akcija === 'izradi' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dosp)) { $g = 'Odaberi dospijeće.'; }
        else {
            $br = 0; $bezMaila = 0; $preskoceno = 0;
            $pdo->beginTransaction();
            foreach ($ids as $cid) {
                $st = $pdo->prepare('SELECT * FROM clanice WHERE id = ? AND aktivna = 1');
                $st->execute([$cid]);
                $c = $st->fetch();
                if (!$c) { continue; }
                $p = podaci_clanice($pdo, $cid);
                $q = $pdo->prepare('SELECT * FROM clanarine WHERE clanica_id = ? AND godina = ? AND mjesec = ?');
                $q->execute([$cid, $gd, $mj]);
                $cl = $q->fetch();
                if ($akcija === 'izradi') {
                    $iznos = (float)str_replace(',', '.', (string)($_POST['iznos'][$cid] ?? ''));
                    if ($iznos <= 0) { $preskoceno++; continue; }
                    if ($cl && $cl['status'] !== 'izradena') { $preskoceno++; continue; }
                    if ($cl) {
                        $pdo->prepare('UPDATE clanarine SET iznos = ?, dospijece = ? WHERE id = ?')->execute([$iznos, $dosp, $cl['id']]);
                    } else {
                        $pdo->prepare('INSERT INTO clanarine (clanica_id, godina, mjesec, iznos, dospijece, poziv_na_broj, status) VALUES (?,?,?,?,?,?,?)')
                            ->execute([$cid, $gd, $mj, $iznos, $dosp, poziv_na_broj((string)$p['sifra'], $gd, $mj), 'izradena']);
                    }
                    $br++;
                } else {
                    if (!$cl || $cl['status'] !== 'izradena') { $preskoceno++; continue; }
                    $pdo->prepare("UPDATE clanarine SET status = 'poslana', poslano = ? WHERE id = ?")->execute([date('Y-m-d H:i:s'), $cl['id']]);
                    $cl['status'] = 'poslana';
                    $mailovi = emailovi_roditelja($pdo, $cid);
                    if (!$mailovi) { $bezMaila++; }
                    foreach ($mailovi as $em) {
                        mail_u_red($pdo, $em, 'Članarina za ' . MJESEC_HR[$mj] . ' – ' . $c['ime'], tekst_uplatnice($pdo, $cl, $c['ime'] . ' ' . $c['prezime']));
                    }
                    $br++;
                }
            }
            $pdo->commit();
            flash(($akcija === 'izradi' ? "Izrađeno: $br" : "Poslano: $br") . ($preskoceno ? ", preskočeno: $preskoceno" : '') . ($bezMaila ? ". $bezMaila članica nema roditelja s e-mailom (mail se nije stavio u red)" : '') . '.');
        }
    } elseif ($akcija === 'izvod_novi') {
        $d = (string)($_POST['datum_izvoda'] ?? '');
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $d)) { $g = 'Upiši datum izvoda.'; }
        else {
            $pdo->prepare('INSERT INTO izvodi (broj, datum_izvoda, ucitano, ucitao_id) VALUES (?,?,?,?)')->execute([trim((string)($_POST['broj'] ?? '')) ?: null, $d, date('Y-m-d H:i:s'), $k['id']]);
            $vrati = 'admin-clanarine.php?tab=izvodi&izvod=' . $pdo->lastInsertId();
            flash('Izvod je otvoren. Dodaj uplate.');
        }
    } elseif ($akcija === 'izvod_brisi') {
        $iz = (int)$_POST['izvod'];
        $pdo->beginTransaction();
        foreach ($pdo->query('SELECT * FROM uplate WHERE izvod_id = ' . $iz)->fetchAll() as $u) { ponisti_uplatu($pdo, $u); }
        $pdo->prepare('DELETE FROM uplate WHERE izvod_id = ?')->execute([$iz]);
        $pdo->prepare('DELETE FROM izvodi WHERE id = ?')->execute([$iz]);
        $pdo->commit();
        $vrati = 'admin-clanarine.php?tab=izvodi';
        flash('Izvod je obrisan. Članarine kojima je to bila jedina uplata vraćene su u "Čeka uplatu".');
    } elseif ($akcija === 'uplata_nova') {
        $iz = (int)$_POST['izvod'];
        $d = (string)($_POST['datum'] ?? ''); $iznos = (float)str_replace(',', '.', (string)($_POST['iznos'] ?? ''));
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) || $iznos <= 0) { $g = 'Upiši datum i iznos uplate.'; }
        else {
            $pdo->prepare('INSERT INTO uplate (izvod_id, datum, iznos, platitelj, opis, poziv_na_broj, status) VALUES (?,?,?,?,?,?,?)')
                ->execute([$iz, $d, $iznos, trim((string)($_POST['platitelj'] ?? '')) ?: null, trim((string)($_POST['opis'] ?? '')) ?: null, trim((string)($_POST['poziv'] ?? '')) ?: null, 'pregled']);
            $uid = (int)$pdo->lastInsertId();
            spari_uplatu($pdo, $uid);
            $s = $pdo->prepare('SELECT status FROM uplate WHERE id = ?');
            $s->execute([$uid]);
            flash($s->fetchColumn() === 'pregled' ? 'Uplata dodana: treba ručni pregled.' : 'Uplata je automatski sparena.');
        }
    } elseif ($akcija === 'uplata_spari' || $akcija === 'uplata_nije' || $akcija === 'uplata_brisi') {
        $st = $pdo->prepare('SELECT * FROM uplate WHERE id = ?');
        $st->execute([(int)$_POST['uplata']]);
        $u = $st->fetch();
        if ($u) {
            $pdo->beginTransaction();
            ponisti_uplatu($pdo, $u);
            if ($akcija === 'uplata_brisi') {
                $pdo->prepare('DELETE FROM uplate WHERE id = ?')->execute([$u['id']]);
                flash('Uplata je obrisana.');
            } elseif ($akcija === 'uplata_nije') {
                $pdo->prepare("UPDATE uplate SET status = 'preskoceno', clanarina_id = NULL, clanica_id = NULL, napomena = 'nije članarina' WHERE id = ?")->execute([$u['id']]);
                flash('Označeno kao "nije članarina".');
            } else {
                $cl = $pdo->prepare('SELECT * FROM clanarine WHERE id = ?');
                $cl->execute([(int)($_POST['clanarina'] ?? 0)]);
                $c = $cl->fetch();
                if (!$c) { $g = 'Odaberi članarinu s kojom se uplata sparuje.'; $pdo->rollBack(); }
                else {
                    $pdo->prepare("UPDATE clanarine SET status = 'placena' WHERE id = ?")->execute([$c['id']]);
                    $pdo->prepare("UPDATE uplate SET status = 'spareno', clanarina_id = ?, clanica_id = ?, napomena = NULL WHERE id = ?")->execute([$c['id'], $c['clanica_id'], $u['id']]);
                    flash('Uplata je sparena, članarina je plaćena.');
                }
            }
            if ($pdo->inTransaction()) { $pdo->commit(); }
        }
    } elseif ($akcija === 'podsjeti' || $akcija === 'podsjeti_sve') {
        $cilj = $akcija === 'podsjeti' ? [(int)$_POST['clanica']] : null;
        $br = 0;
        $sql = "SELECT cl.*, c.ime, c.prezime FROM clanarine cl JOIN clanice c ON c.id = cl.clanica_id WHERE cl.status = 'poslana' AND cl.dospijece < ? ORDER BY cl.clanica_id, cl.godina, cl.mjesec";
        $st = $pdo->prepare($sql);
        $st->execute([$danas]);
        $poClanici = [];
        foreach ($st->fetchAll() as $r) { if ($cilj === null || in_array((int)$r['clanica_id'], $cilj, true)) { $poClanici[(int)$r['clanica_id']][] = $r; } }
        foreach ($poClanici as $cid => $red) {
            $tijelo = "Poštovani,\n\nza " . $red[0]['ime'] . ' ' . $red[0]['prezime'] . " nisu plaćene sljedeće članarine:\n\n";
            $klub = klub_podaci($pdo);
            foreach ($red as $r) {
                $tijelo .= '- ' . MJESEC_HR[(int)$r['mjesec']] . ' ' . $r['godina'] . '.: ' . novac((float)$r['iznos']) . ", model HR00, poziv na broj {$r['poziv_na_broj']}\n";
            }
            $tijelo .= "\nIBAN: {$klub['iban']}\nPrimatelj: {$klub['naziv']}\n\nAko ste već platili, zanemarite ovaj mail.\n\nŽKK Falcons Zagreb";
            foreach (emailovi_roditelja($pdo, $cid) as $em) { mail_u_red($pdo, $em, 'Neplaćena članarina – ' . $red[0]['ime'], $tijelo); $br++; }
        }
        flash("Podsjetnika u redu za slanje: $br.");
    } elseif ($akcija === 'postavke') {
        foreach (['klub_naziv', 'klub_adresa', 'klub_grad', 'klub_oib', 'klub_iban'] as $pk) { postavka_spremi($pdo, $pk, trim((string)($_POST[$pk] ?? ''))); }
        $iban = str_replace(' ', '', (string)($_POST['klub_iban'] ?? ''));
        postavka_spremi($pdo, 'klub_iban', $iban);
        postavka_spremi($pdo, 'upl_auto', !empty($_POST['upl_auto']) ? '1' : '0');
        postavka_spremi($pdo, 'upl_dan_tekuci', (string)max(1, min(28, (int)($_POST['upl_dan_tekuci'] ?? 5))));
        postavka_spremi($pdo, 'upl_dan_dug', (string)max(1, min(28, (int)($_POST['upl_dan_dug'] ?? 25))));
        foreach ((array)($_POST['iznos'] ?? []) as $gid => $v) {
            $v = max(0, (float)str_replace(',', '.', (string)$v));
            $q = $pdo->prepare('SELECT COUNT(*) FROM grupe_postavke WHERE grupa_id = ?');
            $q->execute([(int)$gid]);
            if ((int)$q->fetchColumn()) { $pdo->prepare('UPDATE grupe_postavke SET clanarina_iznos = ? WHERE grupa_id = ?')->execute([$v, (int)$gid]); }
            else { $pdo->prepare('INSERT INTO grupe_postavke (grupa_id, clanarina_iznos, skola) VALUES (?,?,0)')->execute([(int)$gid, $v]); }
        }
        flash('Postavke su spremljene.');
    }
    if ($g) { flash($g, true); }
    preusmjeri($vrati);
}

// ---------- prikaz ----------
admin_zaglavlje('Članarine', $k, 'admin-clanarine.php');
?>
<div class="page-head"><div><h1>Članarine</h1><div class="sub">Sezona <?= sezona_pocetak() ?>./<?= substr((string)(sezona_pocetak() + 1), 2) ?>. · članarina se plaća 10 mjeseci, od rujna do lipnja</div></div></div>
<nav class="baza-tabs">
  <?php foreach ($tabovi as $t => $n): ?><a href="?tab=<?= $t ?>"<?= $tab === $t ? ' class="on"' : '' ?>><?= $n ?></a><?php endforeach; ?>
</nav>
<?php
$hid = fn(string $t) => csrf_polje() . '<input type="hidden" name="tab" value="' . e($t) . '">';

if ($tab === 'pregled'):
    $fMj = (int)($_GET['mjesec'] ?? 0);
    $fSt = $_GET['status'] ?? '';
    $rows = $pdo->query('SELECT cl.*, c.ime, c.prezime, c.aktivna, cp.sifra FROM clanarine cl JOIN clanice c ON c.id = cl.clanica_id LEFT JOIN clanice_podaci cp ON cp.clanica_id = c.id WHERE cl.status <> \'izradena\' ORDER BY cl.godina DESC, cl.mjesec DESC, c.prezime, c.ime')->fetchAll();
    $sum = ['placena' => 0.0, 'ceka' => 0.0, 'kasni' => 0.0]; $br = ['placena' => 0, 'ceka' => 0, 'kasni' => 0];
    $prikaz = [];
    foreach ($rows as $r) {
        $s = clanarina_status($r, $danas);
        if ($fMj && (int)$r['mjesec'] !== $fMj) { continue; }
        $sum[$s] += (float)$r['iznos']; $br[$s]++;
        if ($fSt && $fSt !== $s) { continue; }
        $r['_s'] = $s; $prikaz[] = $r;
    }
?>
<?php
// grafovi po mjesecima sezone (sve poslane članarine, bez filtra)
$po = array_fill(9, 4, 0) + array_fill(1, 6, 0); $ukM = array_map(fn() => 0.0, $po); $plM = $ukM; $dugU = 0.0; $dugN = []; $cekaT = 0.0;
foreach ($rows as $r) {
    $m = (int)$r['mjesec']; if (!isset($po[$m])) { continue; }
    $s2 = clanarina_status($r, $danas); $po[$m]++; $ukM[$m] += (float)$r['iznos'];
    if ($s2 === 'placena') { $plM[$m] += (float)$r['iznos']; }
    elseif ($s2 === 'kasni') { $dugU += (float)$r['iznos']; $dugN[$r['clanica_id']] = 1; }
    else { $cekaT += (float)$r['iznos']; }
}
$gw = 46; $H = 118;
$svgGraf = function (array $ser, bool $dvije) use ($gw, $H) {
    $mx = max(1, ...array_values($ser['uk'])); $W = $gw * 10; $o = '<svg class="cl-graf" viewBox="0 0 ' . $W . ' ' . ($H + 16) . '" preserveAspectRatio="xMidYMid meet">';
    foreach (KOCKE_MJ as $i => [$m, $naz]) {
        $x0 = $i * $gw + 7; $bw = $gw - 14; $u = $ser['uk'][$m]; $z = $ser['pl'][$m] ?? 0;
        $o .= '<g><title>' . e($naz . ($dvije ? ': uplaćeno ' . round($z) . ' od ' . round($u) . ' €' : ': ' . $u)) . '</title>';
        if ($u > 0) {
            $hu = max(3, $u / $mx * ($H - 16)); $o .= '<rect x="' . $x0 . '" y="' . ($H - $hu) . '" width="' . $bw . '" height="' . $hu . '" rx="3" fill="' . ($dvije ? '#B4C0CC' : '#182454') . '"/>';
            if ($dvije && $z > 0) { $hz = max(3, $z / $mx * ($H - 16)); $o .= '<rect x="' . $x0 . '" y="' . ($H - $hz) . '" width="' . $bw . '" height="' . $hz . '" rx="3" fill="#3fae6e"/>'; }
            $o .= '<text x="' . ($x0 + $bw / 2) . '" y="' . ($H - $hu - 3) . '" text-anchor="middle" class="cl-gv">' . ($dvije ? ($z == $u ? round($u) : round($z) . '/' . round($u)) : $u) . '</text>';
        } else { $o .= '<rect x="' . $x0 . '" y="' . ($H - 2) . '" width="' . $bw . '" height="2" rx="1" fill="#e6e9f0"/>'; }
        $o .= '</g><text x="' . ($i * $gw + $gw / 2) . '" y="' . ($H + 12) . '" text-anchor="middle" class="cl-gm">' . e(mb_substr($naz, 0, 3)) . '</text>';
    }
    return $o . '</svg>';
};
?>
<div class="cl-stat cl-grafovi">
  <div class="card"><div class="cl-gh"><b>Poslano članarina po mjesecima</b></div><?= $svgGraf(['uk' => $po], false) ?></div>
  <div class="card"><div class="cl-gh"><b>Iznosi članarina po mjesecima</b><div class="cl-gl"><span><i style="background:#B4C0CC"></i>Ukupni iznos</span><span><i style="background:#3fae6e"></i>Uplaćeno</span></div></div><?= $svgGraf(['uk' => $ukM, 'pl' => $plM], true) ?></div>
  <div class="card cl-dugkart"><div class="meta">Ukupno dugovanje</div><b class="<?= $dugU > 0 ? '' : 'nula' ?>"><?= e(novac($dugU)) ?></b>
    <div class="cl-dugn"><?= $dugU > 0 ? count($dugN) . ' ' . e(brg(count($dugN), 'igračica duguje', 'igračice duguju', 'igračica duguje')) : 'Nema dugovanja' ?></div>
    <div class="meta cl-ceka">Tekući mjesec: <?= $cekaT > 0 ? e(novac($cekaT)) . ' čeka uplatu' : 'sve je plaćeno' ?></div>
    <a class="btn sm cl-dugbtn" href="?tab=dugovanja">Dugovanja</a></div>
</div>
<form method="get" class="cl-legenda cl-leg-gore" style="gap:8px;align-items:center;flex-wrap:wrap"><input type="hidden" name="tab" value="pregled">
  <?php foreach (['' => ['Sve', count($rows)], 'ceka' => ['Čeka uplatu', $br['ceka']], 'placena' => ['Plaćeno', $br['placena']], 'kasni' => ['Dugovanje', $br['kasni']]] as $v => [$t, $c]): ?>
    <a class="chip<?= $fSt === (string)$v ? ' on' : '' ?>" href="?tab=pregled&amp;status=<?= $v ?>&amp;mjesec=<?= $fMj ?>"><?= $t ?> <?= $c ?></a><?php endforeach; ?>
  <span class="meta" style="margin-left:auto">Mjesec:</span>
  <select name="mjesec" onchange="this.form.submit()" style="width:auto;min-width:160px"><option value="0">Svi mjeseci</option><?php foreach (MJESECI_SEZONE as $m): ?><option value="<?= $m ?>"<?= $fMj === $m ? ' selected' : '' ?>><?= e(MJESEC_HR[$m]) ?></option><?php endforeach; ?></select>
  <input type="hidden" name="status" value="<?= e($fSt) ?>">
</form>
<?php if (!$prikaz): ?><div class="card muted">Nema poslanih članarina za ovaj odabir. Izradi i pošalji ih u tabu Izrada.</div><?php else: ?>
<div class="baza-wrap"><table class="tbl"><tr><th>Članica</th><th>Mjesec</th><th>Iznos</th><th>Poziv na broj</th><th>Dospijeće</th><th>Status</th><th></th></tr>
<?php foreach ($prikaz as $r): ?>
  <tr>
    <td><a href="admin-clanica.php?id=<?= (int)$r['clanica_id'] ?>&amp;tab=ostalo"><strong><?= e($r['prezime'] . ' ' . $r['ime']) ?></strong></a><div class="muted"><?= e((string)$r['sifra']) ?><?= $r['aktivna'] ? '' : ' · neaktivna' ?></div></td>
    <td><?= e(MJESEC_HR[(int)$r['mjesec']] . ' ' . $r['godina']) ?></td>
    <td><?= e(novac((float)$r['iznos'])) ?></td>
    <td><?= e($r['poziv_na_broj']) ?></td>
    <td><?= e(datum_u_hr($r['dospijece'])) ?></td>
    <td><span class="tag<?= $r['_s'] === 'kasni' ? ' nije' : '' ?>"><?= e(STATUS_HR[$r['_s']]) ?></span></td>
    <td><a class="btn sm sv" href="uplatnica.php?id=<?= (int)$r['id'] ?>">Uplatnica</a></td>
  </tr>
<?php endforeach; ?></table></div><?php endif; ?>

<?php elseif ($tab === 'izrada'):
    $mj = (int)($_GET['mjesec'] ?? 0);
    if (!isset(MJESEC_HR[$mj])) { $n = (int)date('n'); $mj = isset(MJESEC_HR[$n]) ? $n : 9; }
    $gd = godina_mjeseca($mj, $sezona);
    $fg = (int)($_GET['grupa'] ?? 0);
    $dosp = $_GET['dospijece'] ?? zadnji_dan_mjeseca($gd, $mj);
    $sql = 'SELECT c.id, c.ime, c.prezime, g.naziv AS grupa FROM clanice c LEFT JOIN clanice_grupe cg ON cg.clanica_id = c.id LEFT JOIN trening_grupe g ON g.id = cg.grupa_id WHERE c.aktivna = 1' . ($fg ? ' AND g.id = ' . $fg : '') . ' ORDER BY c.prezime, c.ime';
    $clanice = $pdo->query($sql)->fetchAll();
    $redovi = [];
    foreach ($clanice as $c) {
        $q = $pdo->prepare('SELECT * FROM clanarine WHERE clanica_id = ? AND godina = ? AND mjesec = ?');
        $q->execute([$c['id'], $gd, $mj]);
        $cl = $q->fetch();
        if ($cl && $cl['status'] !== 'izradena') { continue; }
        $iznos = $cl ? (float)$cl['iznos'] : iznos_clanarine($pdo, (int)$c['id'], $gd, $mj);
        $redovi[] = $c + ['cl' => $cl, 'iznos' => $iznos];
    }
    $dospMoguci = []; foreach ([5, 10, 15, 20, 25] as $d) { $dospMoguci[sprintf('%04d-%02d-%02d', $gd, $mj, $d)] = $d . '.' . $mj . '.'; }
    $dospMoguci[zadnji_dan_mjeseca($gd, $mj)] = 'Zadnji dan mjeseca';
?>
<form method="get" class="filtri"><input type="hidden" name="tab" value="izrada">
  <label>Mjesec<select name="mjesec"><?php foreach (MJESECI_SEZONE as $m): ?><option value="<?= $m ?>"<?= $mj === $m ? ' selected' : '' ?>><?= e(MJESEC_HR[$m] . ' ' . godina_mjeseca($m, $sezona)) ?></option><?php endforeach; ?></select></label>
  <label>Dospijeće<select name="dospijece"><?php foreach ($dospMoguci as $v => $t): ?><option value="<?= e($v) ?>"<?= $dosp === $v ? ' selected' : '' ?>><?= e($t) ?></option><?php endforeach; ?></select></label>
  <label>Grupa<select name="grupa"><option value="0">Sve</option><?php foreach ($sveGrupe as $sg): ?><option value="<?= (int)$sg['id'] ?>"<?= $fg === (int)$sg['id'] ? ' selected' : '' ?>><?= e($sg['naziv']) ?></option><?php endforeach; ?></select></label>
  <button class="btn" type="submit">Prikaži</button>
</form>
<?php if (!$redovi): ?><div class="card muted">Sve članarine za ovaj mjesec su poslane (ili nema aktivnih članica).</div><?php else: ?>
<form method="post"><?= $hid('izrada') ?><input type="hidden" name="mjesec" value="<?= $mj ?>"><input type="hidden" name="grupa" value="<?= $fg ?>"><input type="hidden" name="dospijece" value="<?= e($dosp) ?>">
<table class="tbl"><tr><th></th><th>Članica</th><th>Grupa</th><th>Iznos (€)</th><th>Platitelj</th><th>Uplatnica</th></tr>
<?php foreach ($redovi as $r): ?>
  <tr>
    <td><input type="checkbox" name="odabrane[]" value="<?= (int)$r['id'] ?>"<?= $r['iznos'] > 0 ? ' checked' : '' ?>></td>
    <td><strong><?= e($r['prezime'] . ' ' . $r['ime']) ?></strong></td>
    <td><?= e((string)$r['grupa']) ?: '—' ?></td>
    <td><input type="text" name="iznos[<?= (int)$r['id'] ?>]" value="<?= e(number_format($r['iznos'], 2, ',', '')) ?>" size="6" style="padding:6px;border:1px solid var(--srebrna);border-radius:8px"><?= $r['iznos'] <= 0 ? ' <span class="muted">izuzeta / 0 €</span>' : '' ?></td>
    <td><?= e(platitelj_clanice($pdo, (int)$r['id'])) ?></td>
    <td><span class="tag"><?= $r['cl'] ? 'Izrađena' : 'Nije izrađena' ?></span><?= $r['cl'] ? ' <a href="uplatnica.php?id=' . (int)$r['cl']['id'] . '">pregled</a>' : '' ?></td>
  </tr>
<?php endforeach; ?></table>
<div class="akcije" style="margin-top:12px">
  <button class="btn" name="akcija" value="izradi" type="submit">Izradi članarine</button>
  <button class="btn sv" name="akcija" value="posalji" type="submit">Pošalji roditeljima (izrađene)</button>
</div>
<p class="muted">Slanje stavlja mail u red za slanje (svaki roditelj dobije svoj). Stvarno slanje uključuje se kad se postavi SMTP.</p>
</form><?php endif; ?>

<?php elseif ($tab === 'izvodi'):
    $iz = (int)($_GET['izvod'] ?? 0);
    $izvodi = $pdo->query("SELECT i.*, (SELECT COUNT(*) FROM uplate u WHERE u.izvod_id = i.id) AS n, (SELECT COUNT(*) FROM uplate u WHERE u.izvod_id = i.id AND u.status = 'pregled') AS pregled, (SELECT COALESCE(SUM(u.iznos),0) FROM uplate u WHERE u.izvod_id = i.id) AS zbroj FROM izvodi i ORDER BY i.datum_izvoda DESC, i.id DESC")->fetchAll();
    if (!$iz && $izvodi) { $iz = (int)$izvodi[0]['id']; }
?>
<div class="izv-2"><div class="izv-l">
<details class="uredi"><summary>+ Novi izvod</summary>
  <form method="post" class="forma"><?= $hid('izvodi') ?><input type="hidden" name="akcija" value="izvod_novi">
    <label>Datum izvoda<input type="date" name="datum_izvoda" value="<?= e($danas) ?>" required></label>
    <label>Broj izvoda (neobavezno)<input type="text" name="broj" maxlength="30"></label>
    <button class="btn" type="submit">Otvori izvod</button>
  </form>
  <p class="muted">Učitavanje Erste WRI datoteke dolazi kad vidimo njezin stvarni oblik. Do tada se uplate upisuju ručno i sparuju same po pozivu na broj.</p>
</details>
<?php if (!$izvodi): ?><div class="card muted">Još nema izvoda.</div><?php endif; ?>
<div class="izv-popis">
<?php foreach ($izvodi as $i): ?>
  <a class="izv-it<?= (int)$i['id'] === $iz ? ' on' : '' ?>" href="?tab=izvodi&amp;izvod=<?= (int)$i['id'] ?>">
    <div><strong><?= e(datum_u_hr($i['datum_izvoda'])) ?></strong><?= $i['broj'] ? ' <span class="muted">· ' . e((string)$i['broj']) . '</span>' : '' ?><div class="muted"><?= (int)$i['n'] ?> <?= e(brg((int)$i['n'], 'uplata', 'uplate', 'uplata')) ?> · <?= e(novac((float)$i['zbroj'])) ?></div></div>
    <?= (int)$i['pregled'] ? '<span class="tag nije">Za pregled (' . (int)$i['pregled'] . ')</span>' : '<span class="tag">Obrađen</span>' ?></a>
<?php endforeach; ?></div></div>
<div class="izv-d">
<?php if ($iz):
    $st = $pdo->prepare('SELECT * FROM izvodi WHERE id = ?'); $st->execute([$iz]); $izv = $st->fetch();
    if ($izv):
        $st = $pdo->prepare('SELECT u.*, c.ime, c.prezime FROM uplate u LEFT JOIN clanice c ON c.id = u.clanica_id WHERE u.izvod_id = ? ORDER BY u.id');
        $st->execute([$iz]);
        $uplate = $st->fetchAll();
        $otvoreneClanarine = $pdo->query("SELECT cl.id, cl.mjesec, cl.godina, cl.iznos, c.ime, c.prezime FROM clanarine cl JOIN clanice c ON c.id = cl.clanica_id WHERE cl.status = 'poslana' ORDER BY c.prezime, c.ime, cl.godina, cl.mjesec")->fetchAll();
?>
<h2 class="dan">Izvod <?= e(datum_u_hr($izv['datum_izvoda'])) ?><?= $izv['broj'] ? ' · ' . e($izv['broj']) : '' ?></h2>
<form method="post" class="forma"><?= $hid('izvodi') ?><input type="hidden" name="akcija" value="uplata_nova"><input type="hidden" name="izvod" value="<?= $iz ?>">
  <div class="dva">
    <label>Datum<input type="date" name="datum" value="<?= e($izv['datum_izvoda']) ?>" required></label>
    <label>Iznos (€)<input type="text" name="iznos" inputmode="decimal" required></label>
    <label>Platitelj<input type="text" name="platitelj"></label>
    <label>Poziv na broj (npr. 2026304-2026-12)<input type="text" name="poziv"></label>
  </div>
  <label>Opis<input type="text" name="opis"></label>
  <button class="btn sm" type="submit">Dodaj uplatu</button>
</form>
<table class="tbl"><tr><th>Datum</th><th>Platitelj</th><th>Iznos</th><th>Poziv</th><th>Članica</th><th>Status</th><th></th></tr>
<?php foreach ($uplate as $u): ?>
  <tr><td><?= e(datum_u_hr($u['datum'])) ?></td><td><?= e((string)$u['platitelj']) ?></td><td><?= e(novac((float)$u['iznos'])) ?></td><td><?= e((string)$u['poziv_na_broj']) ?></td>
    <td><?= $u['ime'] ? e($u['prezime'] . ' ' . $u['ime']) : '—' ?></td>
    <td><span class="tag<?= $u['status'] === 'pregled' ? ' nije' : '' ?>"><?= e(['spareno' => 'Spareno', 'preplata' => 'Preplata', 'pregled' => 'Za pregled', 'preskoceno' => 'Preskočeno'][$u['status']] ?? $u['status']) ?></span><?= $u['napomena'] ? '<div class="muted">' . e($u['napomena']) . '</div>' : '' ?></td>
    <td>
      <details class="uredi"><summary>Radnja</summary>
      <form method="post" class="forma"><?= $hid('izvodi') ?><input type="hidden" name="izvod" value="<?= $iz ?>"><input type="hidden" name="uplata" value="<?= (int)$u['id'] ?>">
        <label>Spari s članarinom<select name="clanarina"><option value="">— odaberi —</option>
          <?php foreach ($otvoreneClanarine as $oc): ?><option value="<?= (int)$oc['id'] ?>"><?= e($oc['prezime'] . ' ' . $oc['ime'] . ' · ' . MJESEC_HR[(int)$oc['mjesec']] . ' ' . $oc['godina'] . ' · ' . novac((float)$oc['iznos'])) ?></option><?php endforeach; ?></select></label>
        <div class="akcije"><button class="btn sm" name="akcija" value="uplata_spari" type="submit">Spari</button>
          <button class="btn sm sv" name="akcija" value="uplata_nije" type="submit">Nije članarina</button>
          <button class="btn sm crv" name="akcija" value="uplata_brisi" type="submit">Obriši</button></div>
      </form></details></td></tr>
<?php endforeach; ?></table>
<form method="post" class="forma" style="margin-top:14px"><?= $hid('izvodi') ?><input type="hidden" name="izvod" value="<?= $iz ?>">
  <button class="btn sm crv" name="akcija" value="izvod_brisi" type="submit">Obriši cijeli izvod</button> <span class="muted">Članarine kojima je to jedina uplata vraćaju se u "Čeka uplatu".</span></form>
<?php endif; endif; ?>
</div></div>

<?php elseif ($tab === 'dugovanja'):
    $st = $pdo->prepare("SELECT cl.*, c.ime, c.prezime, c.aktivna, cp.sifra FROM clanarine cl JOIN clanice c ON c.id = cl.clanica_id LEFT JOIN clanice_podaci cp ON cp.clanica_id = c.id WHERE cl.status = 'poslana' AND cl.dospijece < ? ORDER BY cl.godina, cl.mjesec");
    $st->execute([$danas]);
    $po = [];
    foreach ($st->fetchAll() as $r) { $po[(int)$r['clanica_id']][] = $r; }
    uasort($po, fn($a, $b) => strcmp($a[0]['dospijece'], $b[0]['dospijece']));
    $ukupno = 0.0; foreach ($po as $red) { foreach ($red as $r) { $ukupno += (float)$r['iznos']; } }
?>
<div class="brojke"><div class="card"><strong style="color:<?= $ukupno > 0 ? 'var(--crvena)' : '#2e9e5b' ?>"><?= e(novac($ukupno)) ?></strong><?= $po ? count($po) . ' ' . e(brg(count($po), 'članica duguje', 'članice duguju', 'članica duguje')) : 'Nema dugovanja' ?></div></div>
<?php if ($po): ?>
<form method="post" style="margin:0 0 12px"><?= $hid('dugovanja') ?><button class="btn sv" name="akcija" value="podsjeti_sve" type="submit">Pošalji podsjetnik svima</button></form>
<table class="tbl"><tr><th>Članica</th><th>Neplaćeni mjeseci</th><th>Iznos</th><th>Kasni od</th><th></th></tr>
<?php foreach ($po as $cid => $red): $zb = array_sum(array_map(fn($r) => (float)$r['iznos'], $red)); $dana = (int)((strtotime($danas) - strtotime($red[0]['dospijece'])) / 86400); ?>
  <tr><td><a href="admin-clanica.php?id=<?= $cid ?>&amp;tab=ostalo"><strong><?= e($red[0]['prezime'] . ' ' . $red[0]['ime']) ?></strong></a><?= $red[0]['aktivna'] ? '' : ' <span class="tag nije">neaktivna</span>' ?><div class="muted"><?= e((string)$red[0]['sifra']) ?></div></td>
    <td><?php foreach ($red as $r): ?><span class="tag"><?= e(MJESEC_HR[(int)$r['mjesec']]) ?></span><?php endforeach; ?></td>
    <td><strong><?= e(novac($zb)) ?></strong></td>
    <td><?= e(datum_u_hr($red[0]['dospijece'])) ?> <span class="muted">(<?= $dana ?> <?= e(brg($dana, 'dan', 'dana', 'dana')) ?>)</span></td>
    <td><form method="post"><?= $hid('dugovanja') ?><input type="hidden" name="clanica" value="<?= $cid ?>"><button class="btn sm sv" name="akcija" value="podsjeti" type="submit">Podsjeti</button></form></td></tr>
<?php endforeach; ?></table><?php endif; ?>

<?php else: /* postavke */
    $klub = klub_podaci($pdo);
    $iznosi = $pdo->query('SELECT g.id, g.naziv, COALESCE(gp.clanarina_iznos, 0) AS iznos FROM trening_grupe g LEFT JOIN grupe_postavke gp ON gp.grupa_id = g.id ORDER BY g.naziv')->fetchAll();
?>
<form method="post" class="forma"><?= $hid('postavke') ?><input type="hidden" name="akcija" value="postavke">
  <h2>Podaci kluba za uplatnice</h2>
  <div class="dva">
    <label>Naziv<input type="text" name="klub_naziv" value="<?= e($klub['naziv']) ?>"></label>
    <label>OIB<input type="text" name="klub_oib" value="<?= e($klub['oib']) ?>"></label>
    <label>Adresa<input type="text" name="klub_adresa" value="<?= e($klub['adresa']) ?>"></label>
    <label>Poštanski broj i mjesto<input type="text" name="klub_grad" value="<?= e($klub['grad']) ?>"></label>
  </div>
  <label>IBAN<input type="text" name="klub_iban" value="<?= e($klub['iban']) ?>" placeholder="HR…"></label>
  <h2>Iznos članarine po trening grupi (€ / mjesec)</h2>
  <div class="dva"><?php foreach ($iznosi as $g): ?><label><?= e($g['naziv']) ?><input type="text" name="iznos[<?= (int)$g['id'] ?>]" value="<?= e(number_format((float)$g['iznos'], 2, ',', '')) ?>" inputmode="decimal"></label><?php endforeach; ?></div>
  <p class="muted">Svako treće dijete istog roditelja automatski ne plaća. Izuzeća se postavljaju na profilu članice.</p>
  <h2>Automatsko slanje</h2>
  <div class="kvacice"><label><input type="checkbox" name="upl_auto" value="1"<?= postavka($pdo, 'upl_auto', '1') === '1' ? ' checked' : '' ?>> Uključeno</label></div>
  <div class="dva">
    <label>Uplatnica za tekući mjesec: dan u mjesecu<input type="number" name="upl_dan_tekuci" min="1" max="28" value="<?= e(postavka($pdo, 'upl_dan_tekuci', '5')) ?>"></label>
    <label>Podsjetnik za dugovanje: dan u mjesecu<input type="number" name="upl_dan_dug" min="1" max="28" value="<?= e(postavka($pdo, 'upl_dan_dug', '25')) ?>"></label>
  </div>
  <p class="muted">Postavke se spremaju sada; stvarno automatsko slanje počinje kad se uključi dnevni posao na poslužitelju (cron) i SMTP.</p>
  <button class="btn" type="submit">Spremi postavke</button>
</form>
<?php endif; ?>
<?php podnozje(); ?>
