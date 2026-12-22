<?php
declare(strict_types=1);
require_once __DIR__ . '/clanice.php';
require_once __DIR__ . '/clanarine.php';
require_once __DIR__ . '/obavijesti.php';

function base_url(): string { return rtrim((string)cfg('base_url', 'https://soko.zkkfalcons.hr'), '/'); }

/** Jednokratni token; u bazi je samo hash. Vraća čisti token za link. */
function token_izdaj(PDO $pdo, string $vrsta, string $tip, int $id, int $sati): string
{
    $t = bin2hex(random_bytes(24));
    $pdo->prepare('INSERT INTO pristupni_tokeni (vrsta, tip_korisnika, korisnik_id, token_hash, vrijedi_do, iskoristen) VALUES (?,?,?,?,?,0)')
        ->execute([$vrsta, $tip, $id, hash('sha256', $t), date('Y-m-d H:i:s', time() + $sati * 3600)]);
    return $t;
}

function token_dohvati(PDO $pdo, string $t, string $vrsta): ?array
{
    $st = $pdo->prepare('SELECT * FROM pristupni_tokeni WHERE token_hash = ? AND vrsta = ? AND iskoristen = 0 AND vrijedi_do > ?');
    $st->execute([hash('sha256', $t), $vrsta, date('Y-m-d H:i:s')]);
    return $st->fetch() ?: null;
}

/** HTML mail na klupskom predlošku (tablice s bgcolor, centrirano; emoji naslova na početku i kraju). */
function mail_html(string $naslov, string $tekst, ?string $gumb = null, ?string $url = null, string $napomena = '', string $emoji = ''): string
{
    $n = $emoji !== '' ? "$emoji " . e($naslov) . " $emoji" : e($naslov);
    $g = $gumb && $url ? '<table align="center" cellpadding="0" cellspacing="0" style="margin:22px auto"><tr><td bgcolor="#C04848" style="background-color:#C04848;border-radius:10px"><a href="' . e($url) . '" style="display:inline-block;padding:14px 26px;color:#ffffff;font-weight:700;text-decoration:none">' . e($gumb) . '</a></td></tr></table>' : '';
    $nap = $napomena !== '' ? '<p style="color:#6b7390;font-size:13px">' . e($napomena) . '</p>' : '';
    return '<table width="100%" cellpadding="0" cellspacing="0" bgcolor="#f2f4f8" style="background-color:#f2f4f8;font-family:Montserrat,Arial,sans-serif"><tr><td align="center" style="padding:20px">'
        . '<table width="560" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:100%;background-color:#ffffff;border-radius:14px"><tr><td bgcolor="#182454" style="background-color:#182454;padding:16px 22px;color:#ffffff;font-weight:900;font-size:20px;border-radius:14px 14px 0 0">SOKO <span style="float:right;font-size:11px;font-weight:500">Powered by ŽKK Falcons Zagreb</span></td></tr>'
        . '<tr><td align="center" style="padding:28px 26px;color:#182454"><h1 style="font-size:22px;margin:0 0 14px">' . $n . '</h1><div style="font-size:15px;line-height:1.5">' . $tekst . '</div>' . $g . $nap . '</td></tr>'
        . '<tr><td align="center" style="padding:14px;color:#6b7390;font-size:12px;border-top:1px solid #e3e7ef">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na info@zkkfalcons.hr.</td></tr></table></td></tr></table>';
}

function mail_posalji(PDO $pdo, string $na, string $predmet, string $naslov, string $tekst, ?string $gumb = null, ?string $url = null, string $napomena = '', string $emoji = ''): void
{
    mail_u_red($pdo, $na, $predmet, mail_html($naslov, $tekst, $gumb, $url, $napomena, $emoji));
}

/** Je li članica 18+ po sezoni (godište <= početak sezone − 18). */
function je_punoljetna_sezona(int $godiste): bool { return $godiste <= sezona_pocetak() - 18; }

function nadji_clanicu(PDO $pdo, string $ime, string $prezime, string $datumIso, string $oib): ?array
{
    $st = $pdo->prepare('SELECT c.* FROM clanice c JOIN clanice_podaci p ON p.clanica_id = c.id WHERE p.oib = ? AND p.datum_rodjenja = ? AND LOWER(c.ime) = ? AND LOWER(c.prezime) = ?');
    $st->execute([$oib, $datumIso, mb_strtolower($ime), mb_strtolower($prezime)]);
    return $st->fetch() ?: null;
}

function maskiraj_email(string $e): string
{
    [$a, $b] = array_pad(explode('@', $e, 2), 2, '');
    return mb_substr($a, 0, 1) . str_repeat('•', max(2, mb_strlen($a) - 1)) . '@' . $b;
}

/** Korisnik (roditelj, igračica, Fan) iz sesije: ['tip','id','ime','email'] ili null. */
function korisnik_app(): ?array
{
    $s = $_SESSION['app'] ?? null;
    if (!$s) { return null; }
    $pdo = db();
    if ($s['tip'] === 'roditelj') {
        $st = $pdo->prepare('SELECT id, ime, prezime, email, mobitel, spol FROM roditelji WHERE id = ? AND aktivan = 1');
    } elseif ($s['tip'] === 'igracica') {
        $st = $pdo->prepare('SELECT c.id, c.ime, c.prezime, r.email FROM igracice_racuni r JOIN clanice c ON c.id = r.clanica_id WHERE r.clanica_id = ? AND r.aktivan = 1');
    } else {
        $st = $pdo->prepare('SELECT id, ime, email, spol FROM fanovi WHERE id = ? AND potvrdjen = 1');
    }
    $st->execute([$s['id']]);
    $r = $st->fetch();
    if (!$r) { unset($_SESSION['app']); return null; }
    return $r + ['tip' => $s['tip']];
}

function trazi_app(string ...$tipovi): array
{
    $k = korisnik_app();
    if (!$k || ($tipovi && !in_array($k['tip'], $tipovi, true))) { preusmjeri('login.php'); }
    return $k;
}

/** Pokušaj prijave za roditelja/igračicu/Fana; vraća [tip,id] ili null. */
function app_prijava_provjeri(PDO $pdo, string $email, string $lozinka): ?array
{
    $q = [
        ['roditelj', 'SELECT id, lozinka_hash, aktivan FROM roditelji WHERE email = ?'],
        ['igracica', 'SELECT clanica_id AS id, lozinka_hash, aktivan FROM igracice_racuni WHERE email = ?'],
        ['fan', 'SELECT id, lozinka_hash, potvrdjen AS aktivan FROM fanovi WHERE email = ?'],
    ];
    $nadjen = null;
    foreach ($q as [$tip, $sql]) {
        $st = $pdo->prepare($sql); $st->execute([$email]); $r = $st->fetch();
        if ($r) { $nadjen = [$tip, $r]; break; }
    }
    $hash = $nadjen['1']['lozinka_hash'] ?? null;
    $ok = password_verify($lozinka, $hash ?: '$2y$10$NRmLDjmxiBXoOc6ODENXyuSQu3DHV9UVL7Dwzv1bA3NBnqZLv1ld.');
    if ($nadjen && $hash && $ok && $nadjen[1]['aktivan']) { return [$nadjen[0], (int)$nadjen[1]['id']]; }
    return null;
}

