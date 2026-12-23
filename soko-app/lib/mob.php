<?php
declare(strict_types=1);

/** Pomoćne funkcije za mobilni prikaz (isti markup kao prototip). */

function m_chip(string $t, string $v = ''): string { return '<span class="chip' . ($v ? ' ' . $v : '') . '">' . e($t) . '</span>'; }

function m_av(?string $foto, string $velicina = ''): string
{
    return '<div class="avatar ' . $velicina . ' photo' . ($foto ? '' : ' falko') . '"><img src="' . e($foto ?: 'assets/falko-avatar.jpg') . '" alt=""></div>';
}

/** Klasa kružića za ishod treninga. */
function m_dot(?array $ishod, bool $buduci): string
{
    $s = $ishod['status'] ?? '';
    return match ($s) { 'dosla' => 'dot-yes', 'kasni' => 'dot-late', 'rano' => 'dot-rano', 'nije' => 'dot-no', default => 'dot-wait' };
}

/** Kartica "Treninzi ovaj tjedan" (klik otvara detalje; JS u app-mob.js). */
function m_tjedan(PDO $pdo, array $dij, bool $rod, string $danas, string $naslov = 'Treninzi ovaj tjedan', bool $unutra = false): string
{
    $pon = date('Y-m-d', strtotime('monday this week'));
    $tr = treninzi_razdoblje($pdo, $dij, $pon, 7);
    $dots = ''; $det = '';
    foreach ($tr as $d => $lista) {
        foreach ($lista as $t) {
            $c = m_dot($t['ishod'], $d > $danas);
            $dots .= '<i class="' . $c . '"></i>';
            [$cl, $tx] = ishod_txt($t['ishod'], $rod, $dij['ime']);
            $tx = $tx ?: ($d >= $danas ? 'Još nije' : 'Bez evidencije');
            $det .= '<div class="row"><i class="' . $c . ' big"></i><div class="grow"><h3>' . e(DANI[(int)date('N', strtotime($d))]) . ' ' . e(date('j.n.', strtotime($d))) . ' · ' . e($t['vrijeme_od']) . '</h3><div class="meta">' . e($tx) . '</div></div></div>';
        }
    }
    if ($dots === '') { return '<div class="card"><div class="meta">Ovaj tjedan nema treninga.</div></div>'; }
    return '<div class="card week-dots' . ($unutra ? ' ph-wk' : '') . '" data-tjedan><div class="wk-head"><h3>' . e($naslov) . '</h3><div class="wd-row">' . $dots . '<span class="wd-chev">' . ikona('chev', 16) . '</span></div></div><div class="wk-detail">' . $det . '</div></div>';
}

/** Dva gumba Dolazim / Ne dolazim. $otvoreno=false -> zaključano. */
function m_rsvp(string $akcija, array $skriveno, string $natrag, ?string $trenutno, bool $razlog, bool $otvoreno = true, string $da = 'Dolazim', string $ne = 'Ne dolazim'): string
{
    $o = '<form method="post" class="rsvp"' . ($razlog ? ' data-razlog' : '') . '>' . csrf_polje() . '<input type="hidden" name="akcija" value="' . e($akcija) . '"><input type="hidden" name="natrag" value="' . e($natrag) . '">';
    foreach ($skriveno as $n => $v) { $o .= '<input type="hidden" name="' . e($n) . '" value="' . e((string)$v) . '">'; }
    if ($razlog) { $o .= '<input type="hidden" name="razlog" value="">'; }
    $dis = $otvoreno ? '' : ' disabled';
    $o .= '<button type="submit" name="odgovor" value="da" class="yes' . ($trenutno === 'da' ? ' on' : '') . '"' . $dis . '>' . ikona('check', 18) . ' ' . e($da) . '</button>';
    $o .= '<button type="submit" name="odgovor" value="ne" class="no' . ($trenutno === 'ne' ? ' on' : '') . '"' . $dis . '>' . ikona('x', 18) . ' ' . e($ne) . '</button></form>';
    return $o;
}

function m_poruka(string $klasa, string $t): string { return '<div class="rsvp-msg ' . $klasa . '">' . e($t) . '</div>'; }

/** Blok vremena (zlatni kvadrat + opis). */
function m_termin(string $vrijeme, string $kat, string $dvorana, string $dan = ''): string
{
    return '<div class="row"><div class="time-block gold sm"><b>' . e($vrijeme) . '</b>' . ($dan ? '<span>' . e($dan) . '</span>' : '') . '</div><div class="grow"><h3>' . e($kat) . '</h3>' . ($dvorana !== '' ? '<div class="meta">' . e($dvorana) . '</div>' : '') . '</div></div>';
}

/** Utakmice na kojima djevojčica igra (neodigrane / odigrane). */
function m_utakmice(PDO $pdo, int $cid, bool $odigrane, int $limit = 10): array
{
    $uv = $odigrane ? 'u.nasi IS NOT NULL ORDER BY u.datum DESC, u.id DESC' : 'u.nasi IS NULL AND (u.datum IS NULL OR u.datum >= ?) ORDER BY u.datum IS NULL, u.datum, u.kolo';
    $st = $pdo->prepare('SELECT u.*, l.naziv AS liga, p.naziv AS protivnik, d.naziv AS dvorana FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id LEFT JOIN dvorane d ON d.id = u.dvorana_id JOIN clanice_momcadi cm ON cm.momcad_id = l.momcad_id AND cm.clanica_id = ? WHERE ' . $uv . ' LIMIT ' . $limit);
    $st->execute($odigrane ? [$cid] : [$cid, date('Y-m-d')]);
    return $st->fetchAll();
}

function m_par(array $u): string { return $u['doma'] ? 'Falcons – ' . $u['protivnik'] : $u['protivnik'] . ' – Falcons'; }

function m_slika_novosti(array $n): string
{
    static $map = ['Važno' => 'termin', 'Klub' => 'fotografiranje', 'Trening' => 'trening', 'Članarina' => 'clanarina', 'Škola košarke' => 'skola', 'Anketa' => 'anketa', 'Rezultat' => 'rezultat'];
    if (!empty($n['slika'])) { return $n['slika']; }
    return 'assets/novosti/' . ($map[$n['oznaka']] ?? 'termin') . '.svg';
}

/** Tekst u rodu korisnika (spol: Z/M); nepoznato -> oblik s kosom crtom. */
function spol_txt(array $k, string $m, string $z): string
{
    $sp = strtoupper(substr((string)($k['spol'] ?? ''), 0, 1));
    return $sp === 'M' ? $m : ($sp === 'Z' || $sp === 'Ž' ? $z : $m . '/' . lcfirst(preg_replace('/^\S+\s+/u', '', $z)) );
}

/** Okvir trenerske aplikacije: zaglavlje + tab-traka. */
function trener_okvir(array $k, string $s, string $naslov, string $sub = ''): void
{
    $pdo = db();
    $q = $pdo->prepare("SELECT COUNT(*) FROM obavijesti WHERE tip_korisnika = 'osoblje' AND korisnik_id = ? AND procitano = 0"); $q->execute([$k['id']]);
    $nep = (int)$q->fetchColumn();
    $GLOBALS['SHELL'] = 'usr';
    $GLOBALS['APPHDR'] = [$naslov, $sub ?: $k['ime'],
        '<a class="cog" href="trener.php?s=chat" aria-label="Chat">' . ikona('chat', 22) . '</a>'
        . '<a class="cog bell" href="trener.php?s=obavijesti" aria-label="Obavijesti">' . ikona('bell', 22) . ($nep ? '<span class="nb">' . $nep . '</span>' : '') . '</a>'
        . '<a class="cog" href="trener.php?s=profil" aria-label="Moj profil">' . ikona('user', 22) . '</a>'
        . (!empty($k['uloga_admin']) ? '<a class="cog" href="admin.php?x=1" aria-label="Admin">' . ikona('cog', 22) . '</a>' : '')];
    $tab = ['pocetna' => ['Početna', 'home'], 'ekipa' => ['Ekipa', 'users'], 'utakmice' => ['Utakmice', 'cup'], 'kalendar' => ['Kalendar', 'cal'], 'novosti' => ['Novosti', 'news']];
    $tb = '<nav class="tabbar">';
    foreach ($tab as $id => [$naz, $ik]) { $tb .= '<a href="trener.php?s=' . $id . '"' . ($s === $id ? ' class="on"' : '') . '><span class="ico">' . ikona($ik, 22) . '</span>' . $naz . '</a>'; }
    $GLOBALS['TABBAR'] = $tb . '</nav>';
    zaglavlje($naslov, $k);
}

/** Momčadi trenera (admin: sve). */
function trener_momcadi(PDO $pdo, array $k): array
{
    if (!empty($k['uloga_admin'])) { return array_map('intval', $pdo->query('SELECT id FROM momcadi')->fetchAll(PDO::FETCH_COLUMN)); }
    $st = $pdo->prepare('SELECT momcad_id FROM osoblje_momcadi WHERE osoblje_id = ?'); $st->execute([$k['id']]);
    return array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
}

/** Utakmice liga trenerovih momčadi. */
function trener_utakmice(PDO $pdo, array $k, bool $odigrane, int $limit = 10): array
{
    $mom = trener_momcadi($pdo, $k);
    if (!$mom) { return []; }
    $in = implode(',', $mom);
    $uv = $odigrane ? 'u.nasi IS NOT NULL ORDER BY u.datum DESC, u.id DESC' : 'u.nasi IS NULL AND (u.datum IS NULL OR u.datum >= ?) ORDER BY u.datum IS NULL, u.datum, u.kolo';
    $st = $pdo->prepare("SELECT u.*, l.naziv AS liga, l.momcad_id, p.naziv AS protivnik, d.naziv AS dvorana FROM utakmice u JOIN lige l ON l.id = u.liga_id JOIN protivnici p ON p.id = u.protivnik_id LEFT JOIN dvorane d ON d.id = u.dvorana_id WHERE l.momcad_id IN ($in) AND $uv LIMIT $limit");
    $st->execute($odigrane ? [] : [date('Y-m-d')]);
    return $st->fetchAll();
}

/** Oznaka trening grupe (U14 → U14/U16/U18 kao u prototipu). */
function grupa_oznaka(string $naziv): string { return $naziv === 'U14' ? 'U14/U16/U18' : $naziv; }

if (!function_exists('flash_app')) { function flash_app(string $t, bool $g = false): void { $_SESSION['flash'] = ['t' => $t, 'g' => $g]; } }

/** Statusna traka tjednog izazova na Početnoj igračice (samo kad je izazov objavljen i članica priključena). */
function m_izazov_traka(PDO $pdo, array $dij, string $danas): string
{
    if (!empty($dij['sen'])) { return ''; }
    $pon = date('Y-m-d', strtotime('monday this week', strtotime($danas)));
    $pub = !empty($dij['skola']) ? 'skola' : 'selekcija';
    $q = $pdo->prepare('SELECT * FROM izazovi WHERE tjedan_od = ? AND publika = ?'); $q->execute([$pon, $pub]); $iz = $q->fetch();
    if (!$iz) { return ''; }
    $q = $pdo->prepare('SELECT * FROM izazovi_sudionice WHERE izazov_id = ? AND clanica_id = ?'); $q->execute([$iz['id'], $dij['id']]); $sd = $q->fetch();
    if (!$sd) { return ''; }
    $nagrada = flc((float)$iz['nagrada']); $pct = 0;
    if ($iz['vrsta'] === 'dolasci') {
        $q = $pdo->prepare("SELECT COUNT(*) FROM dolasci WHERE clanica_id = ? AND datum >= ? AND status IN ('dosla','kasni','rano')"); $q->execute([$dij['id'], $pon]);
        $br = (int)$q->fetchColumn(); $uk = max(1, (int)$iz['treninga']);
        $tekst = $br . ' od ' . $uk . ' treninga'; $pct = min(100, (int)round(100 * $br / $uk));
        if ($br >= $uk) { $tekst = 'Ispunjeno · +' . $nagrada; }
    } else {
        $m = ['u tijeku' => ['Pošalji ' . ($iz['vrsta'] === 'video' ? 'video' : 'fotografiju'), 0], 'ceka' => ['Čeka odobrenje trenera', 60], 'odobreno' => ['Ispunjeno · +' . $nagrada, 100], 'odbijeno' => ['Zaključano', 0]];
        [$tekst, $pct] = $m[$sd['status']] ?? [$sd['status'], 0];
    }
    $rok = date('d.m.', strtotime("$pon +6 day"));
    return '<a class="card challenge stack" href="app.php?s=myfalko" style="display:block;text-decoration:none;color:inherit"><div class="row"><div class="grow"><h3>' . e((string)$iz['naslov']) . '</h3><div class="meta">' . e($tekst) . '</div></div><div class="meta">do ' . e($rok) . '</div></div><div class="hdr-prog" style="margin-top:8px"><i style="width:' . $pct . '%"></i></div></a>';
}


/** Popis vozača za utakmicu: [ [roditelj_id, ime, dijete, mjesta, dogovoreno], ... ] */
function m_vozaci(PDO $pdo, int $uid): array
{
    $st = $pdo->prepare('SELECT v.*, r.ime AS rime, r.prezime AS rprezime, c.ime AS cime FROM utakmice_vozaci v JOIN roditelji r ON r.id = v.roditelj_id JOIN clanice c ON c.id = v.clanica_id WHERE v.utakmica_id = ? ORDER BY v.roditelj_id');
    $st->execute([$uid]);
    return $st->fetchAll();
}

/** Blok "Prijevoz na utakmicu" (roditelj: forma, ostali: samo pregled). */
function m_prijevoz_blok(PDO $pdo, array $u, ?array $rod, ?int $cid): string
{
    if (empty($u['prijevoz'])) { return ''; }
    $v = m_vozaci($pdo, (int)$u['id']);
    $potr = max(1, (int)$u['auta']); $slob = 0;
    $o = '<div class="stack" style="border-top:1px solid #e3e8f0;padding-top:10px"><h3>Prijevoz na utakmicu</h3><div class="meta">Prijavljeno ' . count($v) . ' od ' . $potr . ' ' . brg($potr, 'vozača', 'vozača', 'vozača') . '</div>';
    $moj = null;
    foreach ($v as $x) {
        $sl = max(0, (int)$x['mjesta'] - (int)$x['dogovoreno']); $slob += $sl;
        if ($rod && (int)$x['roditelj_id'] === (int)$rod['id']) { $moj = $x; }
        $o .= '<div class="meta">' . e($x['rime'] . ' ' . $x['rprezime']) . ' · ' . e($x['cime']) . ' + ' . (int)$x['mjesta'] . ' ' . brg((int)$x['mjesta'], 'mjesto', 'mjesta', 'mjesta') . ' · ' . (int)$x['dogovoreno'] . ' dogovoreno, ' . $sl . ' slobodno</div>';
    }
    if ($v) { $o .= '<div class="meta"><b>Slobodno ukupno: ' . $slob . '</b></div>'; }
    if ($rod && $cid) {
        $o .= '<form method="post" class="stack">' . csrf_polje() . '<input type="hidden" name="akcija" value="vozim"><input type="hidden" name="natrag" value="pocetna"><input type="hidden" name="utakmica" value="' . (int)$u['id'] . '"><input type="hidden" name="clanica" value="' . (int)$cid . '">'
            . '<div class="row" style="gap:8px"><label class="meta grow">Slobodna mjesta uz dijete<input class="input" type="number" name="mjesta" min="0" max="6" value="' . (int)($moj['mjesta'] ?? 3) . '"></label><label class="meta grow">Već dogovoreno<input class="input" type="number" name="dogovoreno" min="0" max="6" value="' . (int)($moj['dogovoreno'] ?? 0) . '"></label></div>'
            . '<div class="row" style="gap:8px"><button class="btn grow" type="submit" name="odgovor" value="da">' . ($moj ? 'Uredi mjesta' : 'Mogu voziti') . '</button>' . ($moj ? '<button class="btn ghost" type="submit" name="odgovor" value="ne">Ipak ne mogu</button>' : '') . '</div></form>';
    }
    return $o . '</div>';
}
