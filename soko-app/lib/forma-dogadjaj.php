<?php
/** Zajednička forma za događaj. Očekuje $f (polja), $hid, $treneri. */
$novi = empty($f['id']);
$pubO = !empty($f['publika']) ? explode(',', $f['publika']) : ($novi ? ['roditelji', 'igracice'] : []);
?>
<form method="post" class="forma"><?= $hid() ?><input type="hidden" name="id" value="<?= (int)($f['id'] ?? 0) ?>">
  <div class="dva">
    <label>Vrsta<select name="vrsta"><?php foreach (VRSTE_DOG as $v => $n): ?><option value="<?= $v ?>"<?= ($f['vrsta'] ?? '') === $v ? ' selected' : '' ?>><?= $n ?></option><?php endforeach; ?></select></label>
    <label>Naslov<input type="text" name="naslov" value="<?= e((string)($f['naslov'] ?? '')) ?>" required></label>
    <label>Datum (dd.mm.gggg)<input type="text" name="datum_od" value="<?= e(datum_u_hr($f['datum_od'] ?? '')) ?>" required></label>
    <label>Do datuma (neobavezno)<input type="text" name="datum_do" value="<?= e(datum_u_hr($f['datum_do'] ?? '')) ?>"></label>
    <label>Od (hh:mm)<input type="text" name="vrijeme_od" value="<?= e((string)($f['vrijeme_od'] ?? '')) ?>"></label>
    <label>Do (hh:mm)<input type="text" name="vrijeme_do" value="<?= e((string)($f['vrijeme_do'] ?? '')) ?>"></label>
    <label>Mjesto<input type="text" name="mjesto" value="<?= e((string)($f['mjesto'] ?? '')) ?>"></label>
    <label>Polazak<input type="text" name="polazak" value="<?= e((string)($f['polazak'] ?? '')) ?>"></label>
    <label>Povratak<input type="text" name="povratak" value="<?= e((string)($f['povratak'] ?? '')) ?>"></label>
    <label>Smještaj<input type="text" name="smjestaj" value="<?= e((string)($f['smjestaj'] ?? '')) ?>"></label>
    <label>Odgovorni trener<select name="odgovorni"><option value="0">—</option><?php foreach ($treneri as $t): ?><option value="<?= (int)$t['id'] ?>"<?= (int)($f['odgovorni_id'] ?? 0) === (int)$t['id'] ? ' selected' : '' ?>><?= e($t['ime']) ?></option><?php endforeach; ?></select></label>
  </div>
  <label>Opis / napomena<textarea name="opis" rows="3"><?= e((string)($f['opis'] ?? '')) ?></textarea></label>
  <div class="kvacice"><strong>Za koga:</strong> <?php foreach (PUBLIKA as $v => $n): ?><label><input type="checkbox" name="publika[]" value="<?= $v ?>"<?= in_array($v, $pubO, true) ? ' checked' : '' ?>> <?= $n ?></label><?php endforeach; ?></div>
  <div class="kvacice"><label><input type="checkbox" name="obavijesti" value="1"<?= $novi ? ' checked' : '' ?>> Pošalji obavijest</label>
    <label><input type="checkbox" name="proslost" value="1"> Datum je u prošlosti i točan je</label></div>
  <button class="btn sm" name="akcija" value="<?= $novi ? 'dog_novi' : 'dog_uredi' ?>" type="submit"><?= $novi ? 'Dodaj događaj' : 'Spremi' ?></button>
</form>
