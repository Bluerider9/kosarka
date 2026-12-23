<?php
declare(strict_types=1);
// Zajednički chat admina i trenera: slanje, prikaz poruka i komponenta (trener.php i admin-novosti.php).
require_once __DIR__ . '/obavijesti.php';
require_once __DIR__ . '/mob.php';

function chat_clanovi(PDO $pdo, int $osim = 0): array
{
    $st = $pdo->prepare('SELECT id, ime, foto FROM osoblje WHERE aktivan = 1 AND (uloga_trener = 1 OR uloga_admin = 1) AND id <> ? ORDER BY ime');
    $st->execute([$osim]);
    return $st->fetchAll();
}

/** Sprema poruku i šalje obavijesti; vraća id nove poruke ili 0 ako je poruka neispravna. */
function chat_posalji(PDO $pdo, array $k, string $tekst): int
{
    $tekst = trim(str_replace("\r\n", "\n", $tekst));
    if ($tekst === '' || mb_strlen($tekst) > 2000) { return 0; }
    $pdo->prepare('INSERT INTO chat_poruke (autor_id, tekst, kreirano) VALUES (?,?,?)')->execute([$k['id'], $tekst, date('Y-m-d H:i:s')]);
    $id = (int)$pdo->lastInsertId();
    foreach (chat_clanovi($pdo, (int)$k['id']) as $o) {
        $sp = stripos($tekst, '@' . $o['ime']) !== false;
        obavijesti_dodaj($pdo, 'osoblje', (int)$o['id'], 'chat', ($sp ? 'Chat: ' . $k['ime'] . ' te spominje' : 'Chat: ' . $k['ime']), $tekst, 'chat');
    }
    chat_procitano($pdo, (int)$k['id']);
    return $id;
}

function chat_procitano(PDO $pdo, int $osobljeId): void
{
    $pdo->prepare("UPDATE obavijesti SET procitano = 1 WHERE tip_korisnika = 'osoblje' AND korisnik_id = ? AND vrsta = 'chat'")->execute([$osobljeId]);
}

/** Tekst poruke kao siguran HTML: nove linije i istaknute @oznake (moja = žuto). */
function chat_tekst_html(string $tekst, array $imena, string $mojeIme): string
{
    $h = e($tekst);
    if ($imena) {
        usort($imena, fn($a, $b) => mb_strlen($b) <=> mb_strlen($a));
        $re = '/@(' . implode('|', array_map(fn($i) => preg_quote(e($i), '/'), $imena)) . ')/iu';
        $h = preg_replace_callback($re, fn($m) => '<span class="chat-at' . (mb_strtolower($m[1]) === mb_strtolower(e($mojeIme)) ? ' ja' : '') . '">' . $m[0] . '</span>', $h);
    }
    return nl2br($h, false);
}

function chat_poruka_html(array $p, int $mojId, array $imena, string $mojeIme): string
{
    $ja = (int)$p['autor_id'] === $mojId;
    return '<div class="chat-m' . ($ja ? ' ja' : '') . '" data-id="' . (int)$p['id'] . '">'
        . ($ja ? '' : '<div class="chat-ko">' . e($p['ime']) . '</div>')
        . '<div class="chat-b">' . chat_tekst_html((string)$p['tekst'], $imena, $mojeIme) . '</div>'
        . '<div class="chat-vr">' . e(date('d.m. H:i', strtotime((string)$p['kreirano']))) . '</div></div>';
}

/** Cijela komponenta chata. $post = adresa na koju ide klasična forma (rezerva bez JS-a). */
function chat_komponenta(PDO $pdo, array $k, string $post): void
{
    chat_procitano($pdo, (int)$k['id']);
    $por = array_reverse($pdo->query('SELECT c.*, o.ime FROM chat_poruke c JOIN osoblje o ON o.id = c.autor_id ORDER BY c.id DESC LIMIT 100')->fetchAll());
    $lcl = chat_clanovi($pdo, (int)$k['id']);
    $imena = array_column(chat_clanovi($pdo, 0), 'ime');
    $zadnja = $por ? (int)end($por)['id'] : 0;
    ?>
<div class="card stack chat-wrap" id="chat-box">
<div class="chat-ppl" id="chat-ppl" data-csrf="<?= e(csrf()) ?>" data-zadnja="<?= $zadnja ?>" data-ja="<?= (int)$k['id'] ?>" data-moje="<?= e($k['ime']) ?>" data-imena="<?= e(json_encode(array_values($imena), JSON_UNESCAPED_UNICODE)) ?>" data-api="<?= e(preg_replace('~[^/]*$~', '', parse_url($post, PHP_URL_PATH) ?: '') . 'api/chat.php') ?>"><?php foreach ($lcl as $c): ?><span class="chat-p" data-id="<?= (int)$c['id'] ?>" title="<?= e($c['ime']) ?>"><?= $c['foto'] ? '<div class="avatar sm photo"><img src="datoteka.php?osoblje=' . (int)$c['id'] . '" alt=""></div>' : m_av(null, 'sm') ?></span><?php endforeach; ?></div>
<div class="meta">Upiši @Ime da netko dobije posebnu obavijest.</div>
<div class="chat-listwrap"><div class="chat-list" id="chat-list"><?php if (!$por): ?><div class="meta" id="chat-prazno">Još nema poruka.</div><?php endif; foreach ($por as $p) { echo chat_poruka_html($p, (int)$k['id'], $imena, $k['ime']); } ?></div>
<button type="button" class="chat-nova" id="chat-nova" hidden>Nova poruka ↓</button></div>
<div class="chat-pise" id="chat-pise"></div>
<form method="post" action="<?= e($post) ?>" class="chat-in" id="chat-form"><?= csrf_polje() ?><input type="hidden" name="akcija" value="chat_posalji"><div class="chat-sug" id="chat-sug" hidden></div><input class="input" name="tekst" maxlength="2000" placeholder="Poruka…" required autocomplete="off" id="chat-tekst"><button class="btn" type="submit">Pošalji</button></form>
</div>
<?php
}
