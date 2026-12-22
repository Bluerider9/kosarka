<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/admin.php';
require __DIR__ . '/lib/clanice.php';
require __DIR__ . '/lib/obavijesti.php';

$k = trazi_admina();
$pdo = db();
const OZNAKE = ['Klub', 'Važno', 'Trening', 'Članarina', 'Škola košarke'];
const ULOGE = ['roditelji' => 'Roditelji', 'igracice' => 'Igračice', 'treneri' => 'Treneri', 'fanovi' => 'Prijatelji kluba'];
$trajanja = ['1' => 'Dan', '2' => '2 dana', '7' => 'Tjedan dana'];
$grupe = $pdo->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();
$momcadi = $pdo->query('SELECT id, naziv FROM momcadi ORDER BY naziv')->fetchAll();

/** Publika objave: "svi", "selekcija", "skola", "g:ID", "m:ID". */
function publika_opcije(array $grupe, array $momcadi): array
{
    $o = ['svi' => 'Svi', 'selekcija' => 'Selekcija', 'skola' => 'Škola košarke'];
    foreach ($grupe as $g) { $o['g:' . $g['id']] = 'Grupa: ' . $g['naziv']; }
    foreach ($momcadi as $m) { $o['m:' . $m['id']] = 'Momčad: ' . $m['naziv']; }
    return $o;
}
$PUB = publika_opcije($grupe, $momcadi);

$akcija = post_akcija();
if ($akcija !== null) {
    $vrati = 'admin-novosti.php';
    $id = (int)($_POST['id'] ?? 0);
    $g = null;
    if ($akcija === 'novost_spremi' || $akcija === 'anketa_spremi') {
        $naslov = trim((string)($_POST['naslov'] ?? ''));
        $skica = !empty($_POST['skica']) ? 1 : 0;
        $pub = array_key_exists($_POST['publika'] ?? '', $PUB) ? $_POST['publika'] : 'svi';
        $uloge = implode(',', array_values(array_intersect(array_keys(ULOGE), (array)($_POST['uloge'] ?? []))));
        $oznaka = in_array($_POST['oznaka'] ?? '', OZNAKE, true) ? $_POST['oznaka'] : 'Klub';
        $tekst = trim((string)($_POST['tekst'] ?? '')) ?: null;
        $anketa = null;
        if ($naslov === '') { $g = 'Naslov je obavezan.'; }
        elseif ($uloge === '' && !$skica) { $g = 'Odaberi barem jednu skupinu primatelja.'; }
        elseif ($akcija === 'anketa_spremi') {
            $opc = array_values(array_filter(array_map('trim', (array)($_POST['opcije'] ?? [])), fn($x) => $x !== ''));
            if (count($opc) < 2 || count($opc) > 6) { $g = 'Anketa treba 2 do 6 odgovora.'; }
            else {
                $dana = (int)($_POST['trajanje'] ?? 2);
                $oznaka = 'Anketa';
                $anketa = json_encode(['opcije' => $opc, 'visestruko' => !empty($_POST['visestruko']), 'anonimno' => !empty($_POST['anonimno']), 'dana' => in_array($dana, [1, 2, 7], true) ? $dana : 2], JSON_UNESCAPED_UNICODE);
            }
        }
        if (!$g) {
            $prikv = !empty($_POST['prikvaceno']) ? 1 : 0;
            $nova = $id === 0;
            if ($nova) {
                $pdo->prepare('INSERT INTO novosti (naslov, tekst, oznaka, publika, uloge, prikvaceno, skica, anketa, autor_id, kreirano) VALUES (?,?,?,?,?,?,?,?,?,?)')
                    ->execute([$naslov, $tekst, $oznaka, $pub, $uloge, $prikv, $skica, $anketa, $k['id'], date('Y-m-d H:i:s')]);
                $id = (int)$pdo->lastInsertId();
            } else {
                $st = $pdo->prepare('SELECT skica, anketa FROM novosti WHERE id = ?'); $st->execute([$id]); $stara = $st->fetch();
                if (!$stara) { preusmjeri($vrati); }
                if (!$stara['skica'] && $stara['anketa']) { $anketa = $stara['anketa']; $oznaka = 'Anketa'; } // objavljena anketa se ne mijenja
                $pdo->prepare('UPDATE novosti SET naslov=?, tekst=?, oznaka=?, publika=?, uloge=?, prikvaceno=?, skica=?, anketa=? WHERE id=?')->execute([$naslov, $tekst, $oznaka, $pub, $uloge, $prikv, $skica, $anketa, $id]);
                if (!$stara['skica'] && $skica) { $pdo->prepare('UPDATE novosti SET skica = 0 WHERE id = ?')->execute([$id]); $skica = 0; }
            }
            $bilaSkica = !$nova && !empty($stara['skica']);
            if (!$skica && ($nova || $bilaSkica) && in_array('treneri', explode(',', $uloge), true)) {
                obavijesti_treneri($pdo, 'novost', ($anketa ? 'Nova anketa: ' : 'Novost: ') . $naslov, '', (int)$k['id']);
            }
            flash($skica ? 'Skica je spremljena (nitko je ne vidi).' : 'Objava je spremljena.');
        }
    } elseif ($akcija === 'novost_objavi') {
        $st = $pdo->prepare('SELECT * FROM novosti WHERE id = ? AND skica = 1'); $st->execute([$id]);
        if ($n = $st->fetch()) {
            $pdo->prepare('UPDATE novosti SET skica = 0, kreirano = ? WHERE id = ?')->execute([date('Y-m-d H:i:s'), $id]);
            if (in_array('treneri', explode(',', (string)$n['uloge']), true)) { obavijesti_treneri($pdo, 'novost', 'Novost: ' . $n['naslov'], '', (int)$k['id']); }
            flash('Objavljeno.');
        }
    } elseif ($akcija === 'novost_dupliciraj') {
        $st = $pdo->prepare('SELECT * FROM novosti WHERE id = ?'); $st->execute([$id]);
        if ($n = $st->fetch()) {
            $pdo->prepare('INSERT INTO novosti (naslov, tekst, oznaka, publika, uloge, prikvaceno, skica, anketa, autor_id, kreirano) VALUES (?,?,?,?,?,0,1,?,?,?)')
                ->execute([$n['naslov'] . ' (kopija)', $n['tekst'], $n['oznaka'], $n['publika'], $n['uloge'], $n['anketa'], $k['id'], date('Y-m-d H:i:s')]);
            flash('Napravljena je skica kopije.');
        }
    } elseif ($akcija === 'novost_brisi') {
        $st = $pdo->prepare('SELECT skica FROM novosti WHERE id = ?'); $st->execute([$id]); $sk = $st->fetchColumn();
        if ($sk === false) { preusmjeri($vrati); }
        if (!(int)$sk && empty($_POST['potvrda'])) { $g = 'Objavljena objava se briše samo uz potvrdu.'; }
        else {
            $pdo->prepare('DELETE FROM novosti_status WHERE novost_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM novosti WHERE id = ?')->execute([$id]);
            flash('Obrisano.');
        }
    } elseif ($akcija === 'chat_posalji') {
        $tekst = trim((string)($_POST['tekst'] ?? ''));
        if ($tekst === '' || mb_strlen($tekst) > 2000) { $g = 'Poruka je prazna ili preduga.'; }
        else {
            $pdo->prepare('INSERT INTO chat_poruke (autor_id, tekst, kreirano) VALUES (?,?,?)')->execute([$k['id'], $tekst, date('Y-m-d H:i:s')]);
            foreach ($pdo->query('SELECT id, ime FROM osoblje WHERE aktivan = 1 AND (uloga_trener = 1 OR uloga_admin = 1)')->fetchAll() as $o) {
                if ((int)$o['id'] === (int)$k['id']) { continue; }
                $spomenut = stripos($tekst, '@' . $o['ime']) !== false;
                obavijesti_dodaj($pdo, 'osoblje', (int)$o['id'], 'chat', ($spomenut ? 'Chat: ' . $k['ime'] . ' te spominje' : 'Chat: ' . $k['ime']), $tekst, 'chat');
            }
        }
        $vrati = 'admin-novosti.php?tab=chat';
    }
    if ($g) { flash($g, true); }
    preusmjeri($vrati);
}

$tab = ($_GET['tab'] ?? '') === 'chat' ? 'chat' : 'novosti';
admin_zaglavlje('Novosti', $k, 'admin-novosti.php');
?>
<div class="page-head"><div><h1>Novosti</h1></div></div>
<nav class="anav baza-tabs"><a href="?tab=novosti"<?= $tab === 'novosti' ? ' class="on"' : '' ?>>Novosti i ankete</a><a href="?tab=chat"<?= $tab === 'chat' ? ' class="on"' : '' ?>>Chat osoblja</a></nav>

<?php if ($tab === 'chat'):
    $por = $pdo->query('SELECT c.*, o.ime FROM chat_poruke c JOIN osoblje o ON o.id = c.autor_id ORDER BY c.id DESC LIMIT 100')->fetchAll();
    $por = array_reverse($por);
    $clanovi = $pdo->query('SELECT ime FROM osoblje WHERE aktivan = 1 AND (uloga_trener = 1 OR uloga_admin = 1) ORDER BY ime')->fetchAll(PDO::FETCH_COLUMN);
?>
<p class="muted">Zajednički razgovor admina i trenera. Svatko dobiva obavijest; ako upišeš @Ime, ta osoba dobiva posebnu obavijest. Članovi: <?= e(implode(', ', $clanovi)) ?>.</p>
<div class="chat">
<?php if (!$por): ?><div class="muted">Još nema poruka.</div><?php endif; ?>
<?php foreach ($por as $p): $moja = (int)$p['autor_id'] === (int)$k['id']; ?>
  <div class="msg<?= $moja ? ' moja' : '' ?>"><?php if (!$moja): ?><strong><?= e($p['ime']) ?></strong><?php endif; ?><div><?= nl2br(e($p['tekst'])) ?></div><small><?= e(date('d.m. H:i', strtotime($p['kreirano']))) ?></small></div>
<?php endforeach; ?></div>
<form method="post" class="forma"><?= csrf_polje() ?><label>Nova poruka<textarea name="tekst" rows="2" maxlength="2000" required></textarea></label><button class="btn" name="akcija" value="chat_posalji" type="submit">Pošalji</button></form>

<?php else:
    $novosti = $pdo->query('SELECT n.*, (SELECT COUNT(*) FROM novosti_status s WHERE s.novost_id = n.id AND s.procitano IS NOT NULL) AS citalo, (SELECT COUNT(*) FROM novosti_status s2 WHERE s2.novost_id = n.id) AS ukupno FROM novosti n ORDER BY n.skica DESC, n.prikvaceno DESC, n.kreirano DESC')->fetchAll();
    $forma = function (?array $n, bool $anketa) use ($PUB): string { $n = $n ?? []; ob_start();
        $uO = isset($n['uloge']) && $n['uloge'] !== '' ? explode(',', $n['uloge']) : ['roditelji', 'igracice', 'treneri'];
        $ank = !empty($n['anketa']) ? json_decode($n['anketa'], true) : null; ?>
      <input type="hidden" name="id" value="<?= (int)($n['id'] ?? 0) ?>">
      <label>Naslov<input type="text" name="naslov" value="<?= e((string)($n['naslov'] ?? '')) ?>" required></label>
      <label><?= $anketa ? 'Opis (neobavezno)' : 'Tekst' ?><textarea name="tekst" rows="4"><?= e((string)($n['tekst'] ?? '')) ?></textarea></label>
      <div class="dva">
        <label>Grupa<select name="publika"><?php foreach ($PUB as $v => $t): ?><option value="<?= e($v) ?>"<?= ($n['publika'] ?? 'svi') === $v ? ' selected' : '' ?>><?= e($t) ?></option><?php endforeach; ?></select></label>
        <?php if (!$anketa): ?><label>Oznaka<select name="oznaka"><?php foreach (OZNAKE as $o): ?><option<?= ($n['oznaka'] ?? 'Klub') === $o ? ' selected' : '' ?>><?= $o ?></option><?php endforeach; ?></select></label><?php endif; ?>
      </div>
      <div class="kvacice"><strong>Tko dobiva:</strong> <?php foreach (ULOGE as $v => $t): ?><label><input type="checkbox" name="uloge[]" value="<?= $v ?>"<?= in_array($v, $uO, true) ? ' checked' : '' ?>> <?= $t ?></label><?php endforeach; ?></div>
      <?php if ($anketa): $nova = !$ank; $op = $ank['opcije'] ?? ['', '']; while (count($op) < 6) { $op[] = ''; } ?>
        <?php if ($nova || !empty($n['skica'])): ?>
        <div class="dva"><?php foreach ($op as $i => $o): ?><label>Odgovor <?= $i + 1 ?><input type="text" name="opcije[]" value="<?= e((string)$o) ?>"></label><?php endforeach; ?></div>
        <div class="dva"><label>Trajanje<select name="trajanje"><?php foreach (['1' => 'Dan', '2' => '2 dana', '7' => 'Tjedan dana'] as $v => $t): ?><option value="<?= $v ?>"<?= (string)($ank['dana'] ?? 2) === (string)$v ? ' selected' : '' ?>><?= $t ?></option><?php endforeach; ?></select></label></div>
        <div class="kvacice"><label><input type="checkbox" name="visestruko" value="1"<?= !empty($ank['visestruko']) ? ' checked' : '' ?>> Dopusti više odgovora</label><label><input type="checkbox" name="anonimno" value="1"<?= !empty($ank['anonimno']) ? ' checked' : '' ?>> Anonimno</label></div>
        <?php else: ?><p class="muted">Objavljena anketa: odgovori i trajanje se više ne mijenjaju.</p><?php endif; ?>
      <?php endif; ?>
      <div class="kvacice"><label><input type="checkbox" name="prikvaceno" value="1"<?= !empty($n['prikvaceno']) ? ' checked' : '' ?>> Prikvači</label><label><input type="checkbox" name="skica" value="1"<?= !empty($n['skica']) ? ' checked' : '' ?>> Spremi kao skicu (nije objavljena)</label></div>
    <?php return ob_get_clean(); };
?>
<details class="uredi"><summary>+ Nova objava</summary><form method="post" class="forma"><?= csrf_polje() ?><?= $forma(null, false) ?><button class="btn" name="akcija" value="novost_spremi" type="submit">Spremi</button></form></details>
<details class="uredi"><summary>+ Nova anketa</summary><form method="post" class="forma"><?= csrf_polje() ?><?= $forma(null, true) ?><button class="btn" name="akcija" value="anketa_spremi" type="submit">Spremi anketu</button></form></details>
<p class="muted">Skica nije objavljena: nitko je ne vidi i ne šalje se obavijest. Objavom (ili micanjem kvačice skice) objava postaje vidljiva. Oznake rezultata utakmica dolaze automatski u sloju aplikacije.</p>
<?php if (!$novosti): ?><div class="card muted">Još nema objava.</div><?php endif; ?>
<div class="nov-wrap"><div class="nov-gal">
<?php
$NOVSLIKA = ['Važno' => 'termin', 'Klub' => 'fotografiranje', 'Trening' => 'trening', 'Članarina' => 'clanarina', 'Škola košarke' => 'skola', 'Anketa' => 'anketa', 'Rezultat' => 'rezultat'];
foreach ($novosti as $n):
    $ank = $n['anketa'] ? json_decode($n['anketa'], true) : null;
    $slika = $NOVSLIKA[$ank ? 'Anketa' : $n['oznaka']] ?? 'fotografiranje';
    $postotak = (int)$n['ukupno'] > 0 ? min(100, (int)round(100 * (int)$n['citalo'] / (int)$n['ukupno'])) : 0;
?>
  <div class="nov-card nov-adm"<?= $n['skica'] ? ' style="border-style:dashed"' : '' ?>>
    <div class="nov-cover"><img src="assets/novosti/<?= e($slika) ?>.svg" alt="">
      <span class="tag nov-tag"><?= e($ank ? 'Anketa' : $n['oznaka']) ?></span><?php if ($n['skica']): ?><span class="nov-pin">Skica</span><?php elseif ($n['prikvaceno']): ?><span class="nov-pin"><?= ikona('pin', 12) ?> Prikvačeno</span><?php endif; ?></div>
    <div class="nov-body"><b><?= e($n['naslov']) ?></b>
      <small><?= e(datum_u_hr($n['kreirano'])) ?> · <?= e($PUB[$n['publika']] ?? $n['publika']) ?> · <?= e(implode(', ', array_map(fn($u) => ULOGE[$u] ?? $u, array_filter(explode(',', (string)$n['uloge']))))) ?></small>
      <?php if (!$n['skica']): ?><div class="nov-read"><i style="width:<?= $postotak ?>%"></i></div><small>Pročitalo <?= (int)$n['citalo'] ?><?= (int)$n['ukupno'] ? ' od ' . (int)$n['ukupno'] : '' ?></small><?php endif; ?>
      <?php if ($n['tekst']): ?><p class="nov-tekst"><?= nl2br(e($n['tekst'])) ?></p><?php endif; ?>
      <?php if ($ank): ?><ul><?php foreach ($ank['opcije'] as $o): ?><li><?= e($o) ?></li><?php endforeach; ?></ul>
        <small>Anketa · <?= $ank['visestruko'] ? 'više odgovora' : 'jedan odgovor' ?> · <?= $ank['anonimno'] ? 'anonimno' : 's imenima' ?> · traje <?= (int)$ank['dana'] ?> <?= e(brg((int)$ank['dana'], 'dan', 'dana', 'dana')) ?></small><?php endif; ?>
      <details class="uredi"><summary>Uredi</summary>
        <form method="post" class="forma"><?= csrf_polje() ?><?= $forma($n, (bool)$ank) ?><button class="btn sm" name="akcija" value="<?= $ank ? 'anketa_spremi' : 'novost_spremi' ?>" type="submit">Spremi</button></form>
        <form method="post" class="forma"><?= csrf_polje() ?><input type="hidden" name="id" value="<?= (int)$n['id'] ?>">
          <?php if ($n['skica']): ?><button class="btn sm" name="akcija" value="novost_objavi" type="submit">Objavi</button> <?php endif; ?>
          <button class="btn sm sv" name="akcija" value="novost_dupliciraj" type="submit">Dupliciraj kao skicu</button>
          <label class="kv"><input type="checkbox" name="potvrda" value="1"> Potvrđujem brisanje</label> <button class="btn sm crv" name="akcija" value="novost_brisi" type="submit">Obriši</button></form></details>
    </div>
  </div>
<?php endforeach; ?></div></div>
<?php endif; ?>
<?php podnozje(); ?>
