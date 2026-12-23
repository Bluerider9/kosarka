<?php
declare(strict_types=1);
/** Prikaz mobilne aplikacije (roditelj / igračica / prijatelj kluba) – isti markup kao prototip. Uključuje se iz app.php. */

$GLOBALS['SHELL'] = 'usr';
$NASLOVI = ['pocetna' => 'Početna', 'raspored' => 'Raspored', 'novosti' => 'Novosti', 'clanarina' => 'Članarina', 'myfalko' => 'MyFalko', 'vise' => 'Opcije', 'obavijesti' => 'Obavijesti', 'ormar' => 'Ormar', 'dokumenti' => 'Dokumenti', 'kalendar' => 'Kalendar', 'podrska' => 'Podrži'];
$IKONE = ['pocetna' => 'home', 'raspored' => 'cal', 'novosti' => 'news', 'clanarina' => 'wallet', 'myfalko' => 'coin', 'dokumenti' => 'file', 'ormar' => 'bag', 'kalendar' => 'cal', 'podrska' => 'coin'];
$dol = $dij ? dolaznost($pdo, (int)$dij['id']) : null;
$cpd = null;
if ($dij) { $q = $pdo->prepare('SELECT * FROM clanice_podaci WHERE clanica_id = ?'); $q->execute([$dij['id']]); $cpd = $q->fetch() ?: []; }
$foto = $cpd['foto'] ?? null;

// zaglavlje
$naslov = $s === 'pocetna' ? 'Bok, ' . ($rod || $uloga === 'fan' ? $k['ime'] : ($dij['ime'] ?? $k['ime'])) . '!' : ($NASLOVI[$s] ?? 'SOKO');
$sub = $uloga === 'fan' ? 'Hvala ti što nas pratiš.' : ($dij ? e($dij['ime'] . ' ' . $dij['prezime']) . ($dij['grupa'] ? ' · ' . e($dij['grupa']) : '') : e($k['ime']));
$raw = false;
if ($uloga === 'igracica' && $s === 'pocetna' && $dol !== null) {
    $sub = '<span class="hdr-att">Dolaznost u sezoni <b>' . $dol . '%</b></span><div class="hdr-prog"><i style="width:' . $dol . '%"></i></div>'; $raw = true;
}
$qrIkona = ($uloga === 'igracica' && empty($dij['sen'])) ? '<a class="cog qr" href="app.php?s=skeniraj" aria-label="Skeniraj QR kod">' . ikona('qr', 22) . '</a>' : '';
$GLOBALS['APPHDR'] = [$naslov, $sub,
    $qrIkona . '<a class="cog bell" href="app.php?s=obavijesti" aria-label="Obavijesti">' . ikona('bell', 22) . ($nepro ? '<span class="nb">' . $nepro . '</span>' : '') . '</a><a class="cog" href="app.php?s=vise" aria-label="Opcije">' . ikona('cog', 22) . '</a>', $raw];
$tb = '<nav class="tabbar">';
foreach ($TABOVI as $id => $naz) { $tb .= '<a href="app.php?s=' . e($id) . ($dij ? '&amp;d=' . (int)$dij['id'] : '') . '"' . ($s === $id ? ' class="on"' : '') . '><span class="ico">' . ikona($IKONE[$id] ?? 'home', 22) . '</span>' . e($naz) . '</a>'; }
$GLOBALS['TABBAR'] = $tb . '</nav>';
zaglavlje('SOKO', ['ime' => $k['ime']]);
if ($flash): ?><div class="rsvp-msg <?= $flash['g'] ? 'no' : 'ok' ?>" style="margin-bottom:12px"><?= e($flash['t']) ?></div><?php endif;
if (count($djeca) > 1 && in_array($s, ['pocetna', 'clanarina', 'dokumenti'], true)) {
    echo '<div class="cl-djeca">';
    foreach ($djeca as $d) { echo '<a class="chip' . ($dij && $d['id'] == $dij['id'] ? ' navy' : '') . '" href="app.php?s=' . e($s) . '&amp;d=' . (int)$d['id'] . '" style="padding:6px 12px">' . m_av(null, 'sm') . ' ' . e($d['ime']) . '</a>'; }
    echo '</div>';
}

/** Trening kartica: današnji / sljedeći, s javljanjem dolaska. */
$trening_blok = function () use ($pdo, $dij, $rod, $danas): string {
    $tr = treninzi_razdoblje($pdo, $dij, $danas, 3);
    $o = ''; $n = 0;
    foreach ($tr as $d => $lista) {
        foreach ($lista as $t) {
            $naslov = $d === $danas ? 'Današnji trening' : ($n === 0 ? 'Sljedeći trening' : 'Nakon toga');
            $otv = najava_otvorena($d, $t['vrijeme_od']); $nj = $t['najava']['odgovor'] ?? null;
            $o .= '<div class="card stack"><h3>' . e($naslov) . '</h3>' . m_termin($t['vrijeme_od'] . '–' . $t['vrijeme_do'], (string)$dij['grupa'], (string)$t['dvorana'], $d === $danas ? '' : DANI[(int)date('N', strtotime($d))]);
            [$cl, $tx] = ishod_txt($t['ishod'], $rod, $dij['ime']);
            if ($tx) { $o .= m_poruka($cl === 'nije' ? 'no' : ($cl === 'dosla' ? 'ok' : 'warn'), $tx); }
            elseif ($nj) { $o .= m_poruka($nj === 'da' ? 'ok' : 'no', ($nj === 'da' ? 'Dolazi' : 'Ne dolazi') . ($t['najava']['razlog'] ? ': ' . $t['najava']['razlog'] : '')); }
            elseif ($otv) { $o .= m_poruka('warn', 'Molim te budi odgovorna i javi na vrijeme.'); }
            if (!$tx) { $o .= m_rsvp('najava', ['clanica' => $dij['id'], 'grupa' => $t['grupa_id'], 'datum' => $d, 'od' => $t['vrijeme_od']], 'pocetna', $nj, false, $otv, $rod ? 'Dolazi' : 'Dolazim', $rod ? 'Ne dolazi' : 'Ne dolazim'); }
            $o .= '</div>';
            if (++$n >= ($d === $danas ? 2 : 1) + 0 && $d !== $danas) { return $o; }
            if ($n >= 2) { return $o; }
        }
    }
    return $o ?: '<div class="card"><div class="meta">U idućim danima nema treninga.</div></div>';
};

/** Utakmička kartica s javljanjem dolaska. */
$utk_kartica = function (array $u) use ($pdo, $dij, $rod, $k): string {
    $nu = $pdo->prepare('SELECT * FROM najave_utakmica WHERE utakmica_id = ? AND clanica_id = ?'); $nu->execute([$u['id'], $dij['id']]); $nu = $nu->fetch();
    $o = '<div class="card stack"><div class="row"><div class="grow"><h3>' . e($u['liga']) . ' · ' . (int)$u['kolo'] . '. kolo</h3><div class="meta">' . e(m_par($u)) . '</div></div></div>';
    if (!$u['potvrdjeno'] || !$u['datum']) { return $o . m_poruka('warn', 'Utakmica još nije potvrđena') . '</div>'; }
    $o .= '<div class="meta">' . e(datum_hr($u['datum'])) . ($u['vrijeme'] ? ' u ' . e($u['vrijeme']) : '') . ($u['dvorana'] ? ' · ' . e($u['dvorana']) : '') . '</div>';
    if (!$u['popis_objavljen']) { return $o . m_poruka('warn', 'Popis još nije objavljen') . '</div>'; }
    $np = $pdo->prepare('SELECT na_popisu FROM utakmice_igracice WHERE utakmica_id = ? AND clanica_id = ?'); $np->execute([$u['id'], $dij['id']]);
    if (!(int)$np->fetchColumn()) { return $o . m_poruka('no', $rod ? $dij['ime'] . ' nije u sastavu za ovu utakmicu.' : 'Nisi u sastavu za ovu utakmicu.') . '</div>'; }
    if ($u['dolazak']) { $o .= '<div class="meta">Dolazak u ' . e($u['dolazak']) . '</div>'; }
    $o .= $nu ? m_poruka($nu['odgovor'] === 'da' ? 'ok' : 'no', ($nu['odgovor'] === 'da' ? 'Dolazi' : 'Ne dolazi: ' . $nu['razlog'])) : m_poruka('warn', $rod ? $dij['ime'] . ' je pozvana, potvrdite njen dolazak.' : 'U ekipi si, potvrdi svoj dolazak.');
    $prij = $rod ? m_prijevoz_blok($pdo, $u, $k, (int)$dij['id']) : '';
    return $o . m_rsvp('utk_odg', ['clanica' => $dij['id'], 'utakmica' => $u['id']], 'pocetna', $nu['odgovor'] ?? null, true, true, $rod ? 'Dolazi' : 'Dolazim', $rod ? 'Ne dolazi' : 'Ne dolazim') . $prij . '</div>';
};

/** Događaji za ovu članicu u idućih 14 dana. */
$dogadjaji = function () use ($pdo, $dij, $uloga, $danas): array {
    $ev = $pdo->prepare('SELECT * FROM dogadjaji WHERE datum_od <= ? AND COALESCE(datum_do, datum_od) >= ? ORDER BY datum_od');
    $ev->execute([date('Y-m-d', strtotime('+14 day')), $danas]);
    $izl = [];
    foreach ($ev->fetchAll() as $dg) {
        $pub = array_filter(explode(',', (string)$dg['publika'])); $uk = $uloga === 'igracica' ? 'igracice' : 'roditelji';
        if ($dij['skola'] ? !in_array('skola', $pub, true) : !in_array($uk, $pub, true)) { continue; }
        $izl[] = $dg;
    }
    return $izl;
};

// ===== POČETNA =====
if ($s === 'pocetna'):
    if ($uloga === 'fan'):
        foreach (array_slice(novosti_za($pdo, $k, []), 0, 3) as $n): ?>
<a class="card news" href="app.php?s=novosti&amp;n=<?= (int)$n['id'] ?>"><div class="news-img"><img src="<?= e(m_slika_novosti($n)) ?>" alt=""></div><div class="news-info"><div class="row" style="gap:8px"><?= m_chip($n['oznaka'], 'navy') ?></div><h3><?= e($n['naslov']) ?></h3><div class="meta"><?= e(datum_u_hr(substr($n['kreirano'], 0, 10))) ?></div></div></a>
<?php endforeach; ?>
<p style="text-align:center"><a href="app.php?s=novosti">Sve novosti ›</a></p>
<?php elseif (!$dij): ?><div class="card"><p>Nema članice na računu.</p></div>
<?php else:
    $kl = clanarine_sezone($pdo, [(int)$dij['id']])[(int)$dij['id']] ?? [];
    $izuz = !empty($cpd['izuzece_razlog']) && (!$cpd['izuzece_do'] || $cpd['izuzece_do'] >= $danas);
    if ($rod): ?>
<div class="card stack pcard"><div class="pc-top row"><?= m_av($foto, 'xl') ?><div class="grow"><div class="pc-name"><?= e($dij['ime'] . ' ' . $dij['prezime']) ?></div><div class="meta"><?= e($dij['grupa'] ?: 'bez grupe') ?></div></div></div>
<div class="ph-info"><div class="meta">Članarina</div><?= kocke_html($kl, $izuz, $danas) ?><?= m_tjedan($pdo, $dij, true, $danas, 'Dolasci ovaj tjedan', true) ?></div>
<a class="btn ghost" href="app.php?s=vise">Profil ›</a></div>
<?php else: ?>
<?= m_tjedan($pdo, $dij, false, $danas) ?>
<?= m_izazov_traka($pdo, $dij, $danas) ?>
<?php endif;
    echo $trening_blok();
    if (!$dij['skola']):
        $ut = m_utakmice($pdo, (int)$dij['id'], false, 2);
        foreach ($ut as $u) { echo $utk_kartica($u); }
    endif;
    foreach ($dogadjaji() as $dg):
        $o = $pdo->prepare("SELECT * FROM dogadjaji_odgovori WHERE dogadjaj_id = ? AND tip_korisnika = 'clanica' AND korisnik_id = ?"); $o->execute([$dg['id'], $dij['id']]); $o = $o->fetch(); ?>
<div class="card stack"><div class="row"><div class="grow"><h3><?= e($dg['naslov']) ?></h3><div class="meta"><?= e(datum_u_hr($dg['datum_od'])) ?><?= $dg['datum_do'] ? '–' . e(datum_u_hr($dg['datum_do'])) : '' ?><?= $dg['vrijeme_od'] ? ' · ' . e($dg['vrijeme_od']) : '' ?><?= $dg['mjesto'] ? ' · ' . e($dg['mjesto']) : '' ?></div></div><?= m_chip($dg['vrsta'], 'gold') ?></div>
<?php foreach (['polazak' => 'Polazak', 'povratak' => 'Povratak', 'smjestaj' => 'Smještaj'] as $f => $t): if ($dg[$f]): ?><div class="meta"><?= $t ?>: <?= e($dg[$f]) ?></div><?php endif; endforeach; ?>
<?= $dg['opis'] ? '<div class="meta">' . nl2br(e($dg['opis'])) . '</div>' : '' ?>
<?= $o ? m_poruka($o['odgovor'] === 'da' ? 'ok' : 'no', $o['odgovor'] === 'da' ? 'Dolazi' : 'Ne dolazi: ' . $o['razlog']) : '' ?>
<?= m_rsvp('dog_odg', ['clanica' => $dij['id'], 'dogadjaj' => $dg['id']], 'pocetna', $o['odgovor'] ?? null, true, true, $rod ? 'Dolazi' : 'Dolazim', $rod ? 'Ne dolazi' : 'Ne dolazim') ?></div>
<?php endforeach;
    if ($rod): ?><a class="card row" style="flex-direction:row" href="app.php?s=ormar"><span class="mapa-ic"><?= ikona('bag', 22) ?></span><div class="grow"><h3>Ormar</h3><div class="meta">Klupski webshop</div></div><?= ikona('chev', 18) ?></a><?php endif;
    endif;
endif;

// ===== RASPORED =====
$kal = $rod && ($_GET['prik'] ?? '') === 'kal';
if ($s === 'raspored' && $dij && $rod): ?>
<div class="cats" style="justify-content:center"><a class="chip<?= $kal ? '' : ' navy' ?>" href="app.php?s=raspored" style="padding:8px 18px">Tjedan</a><a class="chip<?= $kal ? ' navy' : '' ?>" href="app.php?s=raspored&amp;prik=kal" style="padding:8px 18px">Kalendar</a></div>
<?php endif;
if ($s === 'raspored' && $dij && $kal):
    $mj = preg_match('/^\d{4}-\d{2}$/', (string)($_GET['m'] ?? '')) ? $_GET['m'] : date('Y-m');
    $prvi = strtotime($mj . '-01'); $dana = (int)date('t', $prvi); $odm = (int)date('N', $prvi) - 1;
    $sel = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($_GET['d'] ?? '')) ? $_GET['d'] : $danas;
    $ut = $pdo->prepare("SELECT u.*, l.naziv AS liga, p.naziv AS protivnik FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id JOIN clanice_momcadi cm ON cm.momcad_id = l.momcad_id AND cm.clanica_id = ? WHERE u.datum LIKE '$mj-%' ORDER BY u.datum"); $ut->execute([$dij['id']]);
    $utd = []; foreach ($ut->fetchAll() as $u) { $utd[$u['datum']][] = $u; }
    $uk = $dij['skola'] ? 'skola' : 'roditelji';
    $dgs = array_filter($pdo->query("SELECT * FROM dogadjaji WHERE datum_od <= '$mj-31' AND COALESCE(datum_do, datum_od) >= '$mj-01'")->fetchAll(), fn($x) => in_array($uk, explode(',', (string)$x['publika']), true));
    $dgd = fn(string $d) => array_values(array_filter($dgs, fn($x) => $x['datum_od'] <= $d && ($x['datum_do'] ?: $x['datum_od']) >= $d));
    $MJF = [1 => 'Siječanj', 'Veljača', 'Ožujak', 'Travanj', 'Svibanj', 'Lipanj', 'Srpanj', 'Kolovoz', 'Rujan', 'Listopad', 'Studeni', 'Prosinac']; ?>
<div class="card stack"><div class="row" style="justify-content:space-between"><a class="btn sm ghost" href="app.php?s=raspored&amp;prik=kal&amp;m=<?= date('Y-m', strtotime('-1 month', $prvi)) ?>">‹</a><h3><?= e($MJF[(int)date('n', $prvi)] . ' ' . date('Y', $prvi)) ?></h3><a class="btn sm ghost" href="app.php?s=raspored&amp;prik=kal&amp;m=<?= date('Y-m', strtotime('+1 month', $prvi)) ?>">›</a></div>
<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px"><?php foreach (['P', 'U', 'S', 'Č', 'P', 'S', 'N'] as $dn) { echo '<b class="meta">' . $dn . '</b>'; }
    for ($i = 0; $i < $odm; $i++) { echo '<span></span>'; }
    for ($d = 1; $d <= $dana; $d++): $ds = sprintf('%s-%02d', $mj, $d); $dots = '';
        foreach ($utd[$ds] ?? [] as $u) { $dots .= '<i style="background:var(--red)"></i>'; }
        if ($dgd($ds)) { $dots .= '<i style="background:var(--gold)"></i>'; } ?>
<a href="app.php?s=raspored&amp;prik=kal&amp;m=<?= e($mj) ?>&amp;d=<?= e($ds) ?>" style="padding:8px 0;border-radius:10px;text-decoration:none;color:var(--navy);font-weight:700;<?= $ds === $sel ? 'background:var(--navy);color:#fff;' : ($ds === $danas ? 'box-shadow:inset 0 0 0 2px var(--gold);' : '') ?>"><?= $d ?><span style="display:flex;gap:2px;justify-content:center;min-height:6px"><?= $dots ?></span></a>
<?php endfor; ?></div></div>
<div class="card stack"><h3><?= e(datum_hr($sel)) ?></h3><?php $ima = false;
    foreach ($utd[$sel] ?? [] as $u) { $ima = true; echo '<div class="row"><div class="grow"><h3>' . e($u['liga']) . ' · ' . (int)$u['kolo'] . '. kolo</h3><div class="meta">' . e(m_par($u)) . ($u['potvrdjeno'] && $u['vrijeme'] ? ' · ' . e($u['vrijeme']) : ' · termin se potvrđuje') . '</div></div>' . ($u['nasi'] !== null ? '<b>' . (int)$u['nasi'] . ':' . (int)$u['njihovi'] . '</b>' : '') . '</div>'; }
    foreach ($dgd($sel) as $x) { $ima = true; echo '<div class="row"><div class="grow"><h3>' . e($x['naslov']) . '</h3><div class="meta">' . ($x['vrijeme_od'] ? e($x['vrijeme_od']) : '') . ($x['mjesto'] ? ' · ' . e($x['mjesto']) : '') . ($x['opis'] ? '<br>' . e((string)$x['opis']) : '') . '</div></div></div>'; }
    if (!$ima) { echo '<div class="meta">Nema ničega za ovaj dan.</div>'; } ?></div>
<?php endif;

if ($s === 'raspored' && $dij && !$kal):
    $pon = date('Y-m-d', strtotime('monday this week')); $tr = treninzi_razdoblje($pdo, $dij, $pon, 7); ?>
<div class="sched-note"><?= ikona('clock', 16) ?> Raspored za idući tjedan ažurira se subotom.</div>
<div class="card sched-week">
<?php for ($i = 0; $i < 7; $i++): $d = date('Y-m-d', strtotime("$pon +$i day")); ?>
<div class="sd<?= $d === $danas ? ' today' : ($d < $danas ? ' past' : '') ?>"><div class="sd-day"><b><?= e(DANI[$i + 1]) ?></b><span><?= e(date('j.n.', strtotime($d))) ?></span></div><div class="sd-list">
<?php foreach ($tr[$d] ?? [] as $t): [$cl, $tx] = ishod_txt($t['ishod'], $rod, $dij['ime']); $cls = ['dosla' => 'r-yes', 'kasni' => 'r-late', 'nije' => 'r-no', 'rano' => 'r-rano'][$cl] ?? ''; ?>
<div class="sd-t <?= $cls ?>"><b><?= e($t['vrijeme_od'] . '–' . $t['vrijeme_do']) ?></b><span><?= e((string)$dij['grupa']) ?></span><small><?= e((string)$t['dvorana']) ?></small></div>
<?php endforeach; if (empty($tr[$d])): ?><div class="sd-none">Nema treninga</div><?php endif; ?></div></div>
<?php endfor; ?></div>
<?php if (!$dij['skola']):
    $sljede = m_utakmice($pdo, (int)$dij['id'], false, 3); $odigrane = m_utakmice($pdo, (int)$dij['id'], true, 10);
    if ($sljede || $odigrane): ?><div class="card sched-matches"><h3>Utakmice</h3>
<?php foreach ($sljede as $u): ?><div class="mt"><div class="mt-d"><b><?= $u['datum'] ? e(date('j.n.', strtotime($u['datum']))) : '—' ?></b><span><?= $u['potvrdjeno'] && $u['vrijeme'] ? e($u['vrijeme']) : 'termin se potvrđuje' ?></span></div><div class="mt-o grow"><b><?= e(m_par($u)) ?></b><span><?= e($u['liga']) ?> · <?= (int)$u['kolo'] ?>. kolo</span></div></div><?php endforeach;
foreach ($odigrane as $u):
    $kq = $pdo->prepare('SELECT kosevi FROM utakmice_igracice WHERE utakmica_id = ? AND clanica_id = ?'); $kq->execute([$u['id'], $dij['id']]); $kos = (int)$kq->fetchColumn();
    $pob = (int)$u['nasi'] > (int)$u['njihovi']; ?>
<div class="mt"><div class="mt-d"><b><?= e(date('j.n.', strtotime($u['datum']))) ?></b><span><?= e($u['liga']) ?></span></div><div class="mt-o grow"><b><?= e(m_par($u)) ?></b><span><?= $kos ? ($rod ? e($dij['ime']) . ' je zabila ' : 'Zabila si ') . $kos . ' ' . brg($kos, 'koš', 'koša', 'koševa') : 'Bez koševa' ?></span></div><div class="mt-r <?= $pob ? 'w' : 'l' ?>"><?= $u['doma'] ? (int)$u['nasi'] . ':' . (int)$u['njihovi'] : (int)$u['njihovi'] . ':' . (int)$u['nasi'] ?></div></div>
<?php endforeach; ?></div><?php endif; endif;
endif;

// ===== NOVOSTI =====
if ($s === 'novosti'):
    $sve = novosti_za($pdo, $k, $djeca);
    $nid = (int)($_GET['n'] ?? 0);
    if ($nid): foreach ($sve as $n) { if ((int)$n['id'] !== $nid) { continue; }
        $st = $pdo->prepare('SELECT COUNT(*) FROM novosti_status WHERE novost_id = ? AND tip_korisnika = ? AND korisnik_id = ?'); $st->execute([$nid, $uloga, $k['id']]);
        if (!$st->fetchColumn()) { $pdo->prepare('INSERT INTO novosti_status (novost_id, tip_korisnika, korisnik_id, procitano) VALUES (?,?,?,?)')->execute([$nid, $uloga, $k['id'], date('Y-m-d H:i:s')]); }
        $st = $pdo->prepare('SELECT glas FROM novosti_status WHERE novost_id = ? AND tip_korisnika = ? AND korisnik_id = ?'); $st->execute([$nid, $uloga, $k['id']]); $moj = $st->fetchColumn(); ?>
<p><a href="app.php?s=novosti">‹ Novosti</a></p><div class="card stack"><img src="<?= e(str_replace('.svg', '-c.svg', m_slika_novosti($n))) ?>" alt="" style="width:100%;border-radius:12px"><div><?= m_chip($n['oznaka'], 'navy') ?></div><h2><?= e($n['naslov']) ?></h2><div class="meta"><?= e(datum_u_hr(substr($n['kreirano'], 0, 10))) ?></div><p><?= nl2br(e((string)$n['tekst'])) ?></p>
<?php if ($n['anketa']): $an = json_decode($n['anketa'], true); $zatv = strtotime($n['kreirano']) + $an['dana'] * 86400 < time();
    $br = array_fill(0, count($an['opcije']), 0); $uk = 0;
    foreach ($pdo->query('SELECT glas FROM novosti_status WHERE glas IS NOT NULL AND novost_id = ' . $nid)->fetchAll(PDO::FETCH_COLUMN) as $gl) { $uk++; foreach (explode(',', $gl) as $i) { if (isset($br[(int)$i])) { $br[(int)$i]++; } } }
    $vidi = ($moj !== false && $moj !== null) || $zatv;
    if (!$zatv): ?><form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="glas"><input type="hidden" name="novost" value="<?= $nid ?>"><?php endif;
    foreach ($an['opcije'] as $i => $op): $sel = $moj !== false && $moj !== null && in_array((string)$i, explode(',', (string)$moj), true); $p = $uk ? (int)round(100 * $br[$i] / $uk) : 0; ?>
<div class="poll-opt<?= $sel ? ' sel' : '' ?>" style="padding:10px 12px;border:2px solid var(--silver-100);border-radius:12px;margin-bottom:8px"><?php if (!$zatv): ?><label><input type="<?= $an['visestruko'] ? 'checkbox' : 'radio' ?>" name="opcija[]" value="<?= $i ?>"<?= $sel ? ' checked' : '' ?>> <?= e($op) ?></label><?php else: ?><?= e($op) ?><?php endif; ?>
<?php if ($vidi): ?><div class="traka"><i style="width:<?= $p ?>%"></i></div><span class="meta"><?= $p ?>% (<?= $br[$i] ?>)</span><?php endif; ?></div>
<?php endforeach; if (!$zatv): ?><button class="btn" type="submit"><?= $moj ? 'Promijeni glas' : 'Glasaj' ?></button></form><?php endif; ?>
<div class="meta"><?= $zatv ? 'Anketa je zatvorena.' : 'Glas možeš promijeniti do isteka ankete.' ?> Odgovorilo: <?= $uk ?></div>
<?php endif; ?></div>
<?php break; } else:
    if (!$sve): ?><div class="card"><div class="meta">Još nema novosti.</div></div><?php endif;
    foreach ($sve as $n): $pr = $pdo->prepare('SELECT COUNT(*) FROM novosti_status WHERE novost_id = ? AND tip_korisnika = ? AND korisnik_id = ?'); $pr->execute([$n['id'], $uloga, $k['id']]); $nova = !$pr->fetchColumn();
        $oz = ['Rezultat' => 'ok', 'Važno' => 'danger', 'Članarina' => 'warn', 'Trening' => 'ok'][$n['oznaka']] ?? 'navy'; ?>
<a class="card news<?= $nova ? ' unread' : '' ?>" href="app.php?s=novosti&amp;n=<?= (int)$n['id'] ?>"><div class="news-img"><img src="<?= e(m_slika_novosti($n)) ?>" alt=""></div><div class="news-info"><div class="row" style="gap:8px"><?= $n['prikvaceno'] ? '<span class="pin">' . ikona('pin', 14) . '</span>' : '' ?><?= m_chip($n['oznaka'], $oz) ?></div><h3><?= $nova ? '<span class="dot"></span>' : '' ?><?= e($n['naslov']) ?></h3><div class="meta"><?= e(datum_u_hr(substr($n['kreirano'], 0, 10))) ?></div></div></a>
<?php endforeach; endif; endif;

// ===== OBAVIJESTI =====
if ($s === 'skeniraj'): ?>
<div class="card stack qr-scan" id="qr-scan" data-csrf="<?= e(csrf()) ?>" style="text-align:center">
<div class="viewfinder"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><div class="laser"></div><video id="qr-video" playsinline muted style="display:none;position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video><?= ikona('qr', 54) ?></div>
<h2>Skeniraj QR kod</h2><p class="meta">Usmjeri kameru na QR kod koji prikazuje trener. Vrijedi za seniorsku utakmicu i događaje.</p>
<button class="btn" type="button" id="qr-start">Pokreni kameru</button>
<div class="rsvp-msg" id="qr-poruka" style="display:none"></div>
<form id="qr-rucno" class="forma" style="text-align:left"><label>Ako kamera ne radi, upiši kod ispod QR-a<input type="text" id="qr-kod-unos" autocomplete="off" placeholder="SQR1.…"></label><button class="btn ghost" type="submit">Potvrdi kod</button></form>
</div><script src="assets/qr.js?v=<?= asset_v('qr.js') ?>"></script>
<?php elseif ($s === 'obavijesti'):
    $st = $pdo->prepare('SELECT * FROM obavijesti WHERE tip_korisnika = ? AND korisnik_id = ? ORDER BY id DESC LIMIT 40'); $st->execute([$uloga, $k['id']]); $ob = $st->fetchAll();
    if ($nepro): ?><form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="obav_citaj"><input type="hidden" name="natrag" value="obavijesti"><button class="btn ghost" type="submit">Označi sve pročitanima</button></form><?php endif;
    if (!$ob): ?><div class="card"><div class="meta">Nema obavijesti.</div></div><?php endif; ?>
<div class="card stack"><div class="list"><?php foreach ($ob as $o): ?><div class="row notif<?= $o['procitano'] ? '' : ' new' ?>"><div class="grow"><h3><?= e($o['naslov']) ?></h3><?= $o['tekst'] ? '<div class="meta">' . e($o['tekst']) . '</div>' : '' ?><div class="meta n-vr"><?= e(date('d.m.Y. H:i', strtotime($o['kreirano']))) ?></div></div></div><?php endforeach; ?></div></div>
<?php endif;

// ===== ČLANARINA (roditelj) =====
if ($s === 'clanarina' && $rod && $dij):
    $st = $pdo->prepare("SELECT * FROM clanarine WHERE clanica_id = ? AND status <> 'izradena' ORDER BY godina DESC, mjesec DESC"); $st->execute([$dij['id']]); $cl = $st->fetchAll();
    if (!empty($cpd['izuzece_razlog']) && (!$cpd['izuzece_do'] || $cpd['izuzece_do'] >= $danas)): ?><div class="card"><?= e($dij['ime']) ?> je izuzeta od članarine (<?= e($cpd['izuzece_razlog']) ?>).</div>
<?php else:
    $placene = []; $otvorena = null;
    foreach ($cl as $c) { if (clanarina_status($c, $danas) === 'placena') { $placene[] = $c; } elseif (!$otvorena) { $otvorena = $c; } }
    if (!$cl): ?><div class="card"><div class="meta">Još nema poslanih uplatnica.</div></div><?php endif;
    if ($otvorena): $c = $otvorena; $stt = clanarina_status($c, $danas);
        $jv = $pdo->prepare('SELECT * FROM uplate_javljene WHERE clanarina_id = ? AND istek >= ? ORDER BY id DESC LIMIT 1'); $jv->execute([$c['id'], $danas]); $jv = $jv->fetch(); ?>
<div class="card stack"><div class="row"><div class="grow"><h3>Uplatnica · <?= e($MJN[(int)$c['mjesec']] . ' ' . $c['godina']) ?>.</h3><div class="meta">Rok: <?= e(datum_u_hr($c['dospijece'])) ?></div></div><?= m_chip($jv ? 'Čeka potvrdu banke' : ($stt === 'kasni' ? 'Dugovanje' : 'Dospijeva'), $jv ? 'warn' : ($stt === 'kasni' ? 'danger' : 'warn')) ?></div>
<?php if ($jv): ?><?= m_poruka('warn', 'Uplata je javljena ' . date('d.m.', strtotime($jv['javljeno'])) . '. Ne uplaćuj ponovno.') ?>
<?php else: $kl = klub_podaci($pdo); ?>
<div class="upl-m"><div><span>Iznos</span><b><?= e(novac((float)$c['iznos'])) ?></b></div><div><span>Primatelj</span><b><?= e($kl['naziv'] ?? '') ?></b></div><div><span>IBAN</span><b><?= e($kl['iban'] ?? '') ?></b></div><div><span>Model i poziv na broj</span><b>HR00 <?= e($c['poziv_na_broj']) ?></b></div><div><span>Opis</span><b><?= e(opis_placanja((int)$c['godina'], (int)$c['mjesec'])) ?></b></div></div>
<a class="btn" href="uplatnica.php?id=<?= (int)$c['id'] ?>"><?= ikona('download', 18) ?> Preuzmi uplatnicu (PDF)</a>
<form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="uplata_jav"><input type="hidden" name="natrag" value="clanarina"><input type="hidden" name="clanarina" value="<?= (int)$c['id'] ?>"><input type="hidden" name="clanica" value="<?= (int)$dij['id'] ?>"><button class="btn ghost" type="submit"><?= e(spol_txt($k, 'Uplatio sam', 'Uplatila sam')) ?></button></form>
<?php endif; ?></div><?php endif; ?>
<div class="card stack"><h3>Povijest</h3><div class="list">
<?php foreach ($placene as $c): $pq = $pdo->prepare('SELECT platitelj, datum FROM uplate WHERE clanarina_id = ? ORDER BY id DESC LIMIT 1'); $pq->execute([$c['id']]); $pl = $pq->fetch(); ?>
<div class="row"><div class="grow"><h3><?= e($MJN[(int)$c['mjesec']] . ' ' . $c['godina']) ?>.</h3><div class="meta"><?= $pl ? e((string)$pl['platitelj']) . ' · uplaćeno ' . e(datum_u_hr($pl['datum'])) : 'Plaćeno' ?></div></div><b><?= e(novac((float)$c['iznos'])) ?></b><?= m_chip('Plaćeno', 'ok') ?></div>
<?php endforeach; if (!$placene): ?><div class="meta">Još nema plaćenih članarina.</div><?php endif; ?></div></div>
<?php endif; endif;

// ===== DOKUMENTI (roditelj) =====
if ($s === 'dokumenti' && $rod && $dij):
    $lp = $pdo->prepare("SELECT d.*, c.ime FROM dokumenti d JOIN clanice c ON c.id = d.clanica_id JOIN clanice_roditelji cr ON cr.clanica_id = d.clanica_id AND cr.roditelj_id = ? WHERE d.vrsta IN ('lijecnicki','ispricnica') ORDER BY d.id DESC LIMIT 20"); $lp->execute([$k['id']]);
    $ld = $cpd['lijecnicki_do'] ?? null; $stanje = !$ld ? 'crveno' : ($ld < $danas ? 'crveno' : (strtotime($ld) < strtotime('+30 day') ? 'zuto' : 'zeleno')); ?>
<div class="card stack"><h3>Potvrda o članstvu</h3><div class="meta">Potvrda se izrađuje automatski.</div></div>
<div class="card stack"><h3>Liječnički pregled</h3>
<?= m_poruka($stanje === 'zeleno' ? 'ok' : ($stanje === 'zuto' ? 'warn' : 'no'), $ld ? ($ld < $danas ? 'Istekao ' : 'Vrijedi do ') . datum_u_hr($ld) : 'Nema potvrđenog pregleda') ?>
<?php if (!$ld || $ld < date('Y-m-d', strtotime('+30 day'))): ?><form method="post" enctype="multipart/form-data" class="forma"><?= csrf_polje() ?><input type="hidden" name="akcija" value="lij_ucitaj"><input type="hidden" name="clanica" value="<?= (int)$dij['id'] ?>">
<label>Datum pregleda<input type="date" name="datum" max="<?= e($danas) ?>" required></label><label>Fotografija pregleda<input type="file" name="foto" accept="image/*" required></label><button class="btn" type="submit">Učitaj liječnički pregled</button></form><?php endif; ?>
<?php foreach ($lp->fetchAll() as $d): if ($d['vrsta'] !== 'lijecnicki') { continue; } ?><div class="row"><div class="grow"><h3><?= e(datum_u_hr($d['datum'])) ?></h3><div class="meta"><?= e($d['ime']) ?></div></div><?= m_chip(['ceka' => 'Čeka potvrdu kluba', 'potvrdeno' => 'Potvrđen', 'odbijeno' => 'Odbijen'][$d['status']] ?? '', ['potvrdeno' => 'ok', 'odbijeno' => 'danger'][$d['status']] ?? 'warn') ?></div><?php endforeach; ?></div>
<?php $isp = array_filter($lp->fetchAll() ?: [], fn($d) => false); $lp2 = $pdo->prepare("SELECT d.*, c.ime FROM dokumenti d JOIN clanice c ON c.id = d.clanica_id JOIN clanice_roditelji cr ON cr.clanica_id = d.clanica_id AND cr.roditelj_id = ? WHERE d.vrsta = 'ispricnica' AND d.istice >= ? ORDER BY d.id DESC"); $lp2->execute([$k['id'], $danas]); $isp = $lp2->fetchAll();
    if ($isp): ?><div class="card stack"><h3>Dokumenti od kluba</h3><div class="list"><?php foreach ($isp as $d): ?><div class="row"><div class="grow"><h3>Ispričnica · <?= e($d['ime']) ?></h3><div class="meta"><?= e(datum_u_hr($d['datum'])) ?></div></div><a class="btn sm" href="ispricnica.php?id=<?= (int)$d['id'] ?>">Otvori</a></div><?php endforeach; ?></div></div><?php endif; ?>
<div class="card stack"><h3>Privole</h3><div class="meta">Pravila privatnosti i privola za fotografije (samo za čitanje).</div></div>
<?php endif;

// ===== MYFALKO (igračica) =====
if ($s === 'myfalko' && $uloga === 'igracica' && $dij):
    $stanje = flc_stanje($pdo, (int)$dij['id']);
    $pon = date('Y-m-d', strtotime('monday this week')); $pub = $dij['skola'] ? 'skola' : 'selekcija';
    $iz = $pdo->prepare('SELECT * FROM izazovi WHERE tjedan_od = ? AND publika = ?'); $iz->execute([$pon, $pub]); $iz = $iz->fetch();
    $povij = $pdo->prepare('SELECT * FROM falcoini WHERE clanica_id = ? ORDER BY id DESC LIMIT 12'); $povij->execute([$dij['id']]); ?>
<div class="card fc-hero compact"><span class="coin-ic"><?= ikona('coin', 36) ?></span><div class="fc-num"><?= e(flc($stanje)) ?></div><div class="fc-eur">= <?= e(novac($stanje)) ?> u Ormaru</div><a class="btn gold" href="app.php?s=ormar"><?= ikona('bag', 18) ?> Ormar</a></div>
<?php if (!$iz): ?><div class="card"><div class="meta">Ovaj tjedan još nema izazova.</div></div><?php else:
    $sd = $pdo->prepare('SELECT * FROM izazovi_sudionice WHERE izazov_id = ? AND clanica_id = ?'); $sd->execute([$iz['id'], $dij['id']]); $sd = $sd->fetch(); ?>
<div class="card challenge<?= $sd ? '' : ' mystery' ?> stack"><div class="row"><div class="grow"><h3>Tjedni izazov</h3><div class="meta"><?= e(date('d.m.', strtotime($pon))) ?> - <?= e(date('d.m.', strtotime("$pon +6 day"))) ?></div></div><b><?= e($sd ? flc((float)$iz['nagrada']) : '???') ?></b></div>
<?php if (!$sd): ?><div class="meta">Izazov je tajna dok se ne priključiš.</div><form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="prikljuci"><input type="hidden" name="natrag" value="myfalko"><input type="hidden" name="izazov" value="<?= (int)$iz['id'] ?>"><button class="btn gold" type="submit">Priključi se i otkrij izazov</button></form>
<?php else: ?><h3><?= e($iz['naslov']) ?></h3><div class="meta"><?= e((string)$iz['opis']) ?></div>
<?php if ($iz['vrsta'] === 'dolasci'): $od = $pdo->prepare("SELECT COUNT(*) FROM dolasci WHERE clanica_id = ? AND datum >= ? AND status IN ('dosla','kasni','rano')"); $od->execute([$dij['id'], $pon]); $br = (int)$od->fetchColumn(); ?><div class="wd-row"><?php for ($i = 0; $i < (int)$iz['treninga']; $i++): ?><i class="<?= $i < $br ? 'dot-yes' : 'dot-wait' ?>"></i><?php endfor; ?></div><div class="meta"><?= $br ?> od <?= (int)$iz['treninga'] ?> treninga</div>
<?php elseif ($sd['status'] === 'u tijeku'): ?><form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="rad"><input type="hidden" name="natrag" value="myfalko"><input type="hidden" name="izazov" value="<?= (int)$iz['id'] ?>"><label>Poveznica ili opis rada<input type="text" name="rad" required></label><button class="btn" type="submit">Pošalji na odobrenje</button></form>
<?php else: ?><?= m_poruka(['odobreno' => 'ok', 'odbijeno' => 'no'][$sd['status']] ?? 'warn', ['ceka' => 'Čeka odobrenje trenera', 'odobreno' => 'Ispunjeno', 'odbijeno' => 'Odbijeno (zaključano)'][$sd['status']] ?? $sd['status']) ?><?php endif; endif; ?></div><?php endif; ?>
<div class="card stack"><h3>Povijest zarađenih FLC-a</h3><div class="list"><?php foreach ($povij->fetchAll() as $f): ?><div class="row"><div class="grow"><h3><?= e($f['razlog']) ?></h3><div class="meta"><?= e(date('d.m.Y.', strtotime($f['kreirano']))) ?></div></div><b style="color:<?= $f['iznos'] < 0 ? 'var(--red)' : '#1d7a43' ?>"><?= $f['iznos'] > 0 ? '+' : '' ?><?= e(flc((float)$f['iznos'])) ?></b></div><?php endforeach; ?></div></div>
<?php endif;

// ===== ORMAR =====
if ($s === 'kalendar' && $uloga === 'fan'):
    $mj = preg_match('/^\d{4}-\d{2}$/', (string)($_GET['m'] ?? '')) ? $_GET['m'] : date('Y-m');
    $prvi = strtotime($mj . '-01'); $dana = (int)date('t', $prvi); $odm = (int)date('N', $prvi) - 1;
    $sel = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($_GET['d'] ?? '')) ? $_GET['d'] : $danas;
    $ut = $pdo->query("SELECT u.*, l.naziv AS liga, p.naziv AS protivnik FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id WHERE u.datum LIKE '$mj-%' ORDER BY u.datum")->fetchAll();
    $utd = []; foreach ($ut as $u) { $utd[$u['datum']][] = $u; }
    $dgs = array_filter($pdo->query("SELECT * FROM dogadjaji WHERE datum_od <= '$mj-31' AND COALESCE(datum_do, datum_od) >= '$mj-01'")->fetchAll(), fn($x) => in_array('fanovi', explode(',', (string)$x['publika']), true));
    $dgd = fn(string $d) => array_values(array_filter($dgs, fn($x) => $x['datum_od'] <= $d && ($x['datum_do'] ?: $x['datum_od']) >= $d));
    $MJF = [1 => 'Siječanj', 'Veljača', 'Ožujak', 'Travanj', 'Svibanj', 'Lipanj', 'Srpanj', 'Kolovoz', 'Rujan', 'Listopad', 'Studeni', 'Prosinac']; ?>
<div class="card stack"><div class="row" style="justify-content:space-between"><a class="btn sm ghost" href="app.php?s=kalendar&amp;m=<?= date('Y-m', strtotime('-1 month', $prvi)) ?>">‹</a><h3><?= e($MJF[(int)date('n', $prvi)] . ' ' . date('Y', $prvi)) ?></h3><a class="btn sm ghost" href="app.php?s=kalendar&amp;m=<?= date('Y-m', strtotime('+1 month', $prvi)) ?>">›</a></div>
<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px"><?php foreach (['P', 'U', 'S', 'Č', 'P', 'S', 'N'] as $dn) { echo '<b class="meta">' . $dn . '</b>'; }
    for ($i = 0; $i < $odm; $i++) { echo '<span></span>'; }
    for ($d = 1; $d <= $dana; $d++): $ds = sprintf('%s-%02d', $mj, $d); $dots = '';
        foreach ($utd[$ds] ?? [] as $u) { $c = $u['nasi'] === null ? 'var(--navy)' : ((int)$u['nasi'] > (int)$u['njihovi'] ? '#2e9e5b' : ((int)$u['nasi'] < (int)$u['njihovi'] ? 'var(--red)' : '#9aa3b2')); $dots .= '<i style="background:' . $c . '"></i>'; }
        if ($dgd($ds)) { $dots .= '<i style="background:var(--gold)"></i>'; } ?>
<a href="app.php?s=kalendar&amp;m=<?= e($mj) ?>&amp;d=<?= e($ds) ?>" style="padding:8px 0;border-radius:10px;text-decoration:none;color:var(--navy);font-weight:700;<?= $ds === $sel ? 'background:var(--navy);color:#fff;' : ($ds === $danas ? 'box-shadow:inset 0 0 0 2px var(--gold);' : '') ?>"><?= $d ?><span style="display:flex;gap:2px;justify-content:center;min-height:6px"><?= $dots ?></span></a>
<?php endfor; ?></div></div>
<div class="card stack"><h3><?= e(datum_hr($sel)) ?></h3><?php $ima = false;
    foreach ($utd[$sel] ?? [] as $u) { $ima = true; echo '<div class="row"><div class="grow"><h3>' . e($u['liga']) . ' · ' . (int)$u['kolo'] . '. kolo</h3><div class="meta">' . e(m_par($u)) . ($u['potvrdjeno'] && $u['vrijeme'] ? ' · ' . e($u['vrijeme']) : ' · termin se potvrđuje') . '</div></div>' . ($u['nasi'] !== null ? '<b>' . (int)$u['nasi'] . ':' . (int)$u['njihovi'] . '</b>' : '') . '</div>'; }
    foreach ($dgd($sel) as $x) { $ima = true; echo '<div class="row"><div class="grow"><h3>' . e($x['naslov']) . '</h3><div class="meta">' . ($x['vrijeme_od'] ? e($x['vrijeme_od']) : '') . ($x['mjesto'] ? ' · ' . e($x['mjesto']) : '') . '</div></div></div>'; }
    if (!$ima) { echo '<div class="meta">Nema ničega za ovaj dan.</div>'; } ?></div>
<?php endif;

if ($s === 'podrska' && $uloga === 'fan'): ?>
<div class="card stack"><h3>Doniraj klubu</h3><div class="meta">Svaki euro ide u rad s djevojčicama. Za donaciju nam se javi na info@zkkfalcons.hr.</div></div>
<?php foreach ([['Podupiratelj kluba', 'od 100 €'], ['Sponzor ekipe', 'od 500 €'], ['Glavni sponzor', 'po dogovoru']] as [$pn, $pc]): ?>
<div class="card stack"><div class="row"><div class="grow"><h3><?= e($pn) ?></h3><div class="meta"><?= e($pc) ?></div></div>
<form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="upit_sponzor"><input type="hidden" name="paket" value="<?= e($pn) ?>"><button class="btn" type="submit">Zanima me</button></form></div></div>
<?php endforeach; endif;

if ($s === 'ormar'):
    $art = $pdo->query('SELECT * FROM ormar_artikli WHERE aktivan = 1 ORDER BY kategorija, naziv')->fetchAll();
    $stanje = $uloga === 'igracica' ? flc_stanje($pdo, (int)$dij['id']) : 0.0;
    $kat = (string)($_GET['k'] ?? ''); $kats = array_values(array_unique(array_filter(array_column($art, 'kategorija'))));
    if ($uloga !== 'fan'): ?><p><a href="app.php?s=<?= $uloga === 'igracica' ? 'myfalko' : 'pocetna' ?>">‹ Natrag</a></p><?php endif;
    if ($uloga === 'roditelj'):
        $cek = $pdo->prepare("SELECT n.*, c.ime FROM ormar_narudzbe n JOIN clanice c ON c.id = n.clanica_id JOIN clanice_roditelji cr ON cr.clanica_id = n.clanica_id AND cr.roditelj_id = ? WHERE n.status = 'rodcek'"); $cek->execute([$k['id']]);
        foreach ($cek->fetchAll() as $n): $sv = $pdo->query('SELECT a.naziv, s.velicina FROM ormar_stavke s JOIN ormar_artikli a ON a.id = s.artikl_id WHERE s.narudzba_id = ' . (int)$n['id'])->fetch(); ?>
<div class="card stack"><h3><?= e($n['ime']) ?> je izabrala: <?= e($sv['naziv'] . ($sv['velicina'] ? ' (' . $sv['velicina'] . ')' : '')) ?></h3><div class="meta"><?= e(flc((float)$n['falcoini'])) ?> + doplata <?= e(novac((float)$n['doplata'])) ?> gotovinom</div>
<div class="rsvp"><form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="ormar_odluka"><input type="hidden" name="natrag" value="ormar"><input type="hidden" name="narudzba" value="<?= (int)$n['id'] ?>"><input type="hidden" name="clanica" value="<?= (int)$n['clanica_id'] ?>"><input type="hidden" name="odluka" value="da"><button class="yes on" style="width:100%" type="submit">Odobri</button></form><form method="post"><?= csrf_polje() ?><input type="hidden" name="akcija" value="ormar_odluka"><input type="hidden" name="natrag" value="ormar"><input type="hidden" name="narudzba" value="<?= (int)$n['id'] ?>"><input type="hidden" name="clanica" value="<?= (int)$n['clanica_id'] ?>"><input type="hidden" name="odluka" value="ne"><button class="no" style="width:100%" type="submit">Odbij</button></form></div></div>
<?php endforeach; endif;
    if ($uloga === 'igracica'): ?><div class="card fc-hero compact"><div class="fc-num"><?= e(flc($stanje)) ?></div><div class="fc-eur">= <?= e(novac($stanje)) ?> u Ormaru</div></div><?php endif; ?>
<div class="cats"><a class="chip<?= $kat === '' ? ' navy' : '' ?>" href="app.php?s=ormar" style="padding:8px 14px">Sve</a><?php foreach ($kats as $kt): ?><a class="chip<?= $kat === $kt ? ' navy' : '' ?>" href="app.php?s=ormar&amp;k=<?= urlencode($kt) ?>" style="padding:8px 14px"><?= e($kt) ?></a><?php endforeach; ?></div>
<div class="ormar-grid">
<?php foreach ($art as $r): if ($kat !== '' && $r['kategorija'] !== $kat) { continue; }
    $zal = $pdo->prepare('SELECT velicina, kolicina FROM ormar_zalihe WHERE artikl_id = ? ORDER BY velicina'); $zal->execute([$r['id']]); $zal = $zal->fetchAll();
    $sl = json_decode((string)$r['slike'], true) ?: []; $uk = array_sum(array_column($zal, 'kolicina')); ?>
<form method="post" class="card item"><?= csrf_polje() ?><input type="hidden" name="akcija" value="narudzba"><input type="hidden" name="natrag" value="ormar"><input type="hidden" name="artikl" value="<?= (int)$r['id'] ?>"><?php if ($dij): ?><input type="hidden" name="clanica" value="<?= (int)$dij['id'] ?>"><?php endif; ?>
<div class="item-tile"><?= $sl ? '<img src="' . e($sl[0]) . '" alt="">' : e(mb_substr($r['naziv'], 0, 1)) ?></div><h3><?= e($r['naziv']) ?></h3><div><b><?= e($uloga === 'igracica' ? flc((float)$r['cijena']) : novac((float)$r['cijena'])) ?></b> <?= $r['oznaka'] ? m_chip($r['oznaka'], 'gold') : '' ?></div>
<div class="stock"><?= $zal ? ($uk > 0 ? 'na stanju ' . $uk : 'predbilježba') : '' ?></div>
<?= $zal ? '<select name="velicina">' . implode('', array_map(fn($z) => '<option value="' . e($z['velicina']) . '">' . e($z['velicina']) . ($z['kolicina'] > 0 ? ' (' . (int)$z['kolicina'] . ')' : ' (predbilježba)') . '</option>', $zal)) . '</select>' : '<input type="hidden" name="velicina" value="">' ?>
<?php if ($uloga === 'igracica'): ?><input type="hidden" name="falcoini" value="<?= e(number_format(min($stanje, (float)$r['cijena']), 2, ',', '')) ?>"><?php endif; ?>
<button class="btn sm" type="submit"><?= $uloga === 'igracica' ? 'Izaberi' : 'Naruči' ?></button></form>
<?php endforeach; ?></div>
<?php endif;

// ===== OPCIJE / PROFIL =====
if ($s === 'vise'): ?>
<div class="card stack pcard"><div class="pc-top row"><?= m_av($foto, 'xl') ?><div class="grow"><div class="pc-name"><?= e($k['ime'] . (isset($k['prezime']) ? ' ' . $k['prezime'] : '')) ?></div><div class="meta"><?= e($k['email']) ?></div></div></div>
<?php if ($rod): foreach ($djeca as $d): ?><div class="meta"><?= e($d['ime'] . ' ' . $d['prezime']) ?> · <?= e((string)$d['grupa']) ?></div><?php endforeach; endif; ?></div>
<a class="card row" style="flex-direction:row" href="app.php?s=ormar"><span class="mapa-ic"><?= ikona('bag', 22) ?></span><div class="grow"><h3>Ormar</h3><div class="meta">Klupski webshop</div></div><?= ikona('chev', 18) ?></a>
<?= push_kartica() ?>
<form method="post" action="logout.php"><?= csrf_polje() ?><button class="btn ghost" type="submit">Odjava</button></form>
<?php endif;

echo '<script src="assets/app-mob.js?v=' . asset_v('app-mob.js') . '"></script>';
podnozje();
