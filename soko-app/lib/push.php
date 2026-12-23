<?php
declare(strict_types=1);
// Web Push (RFC 8030 + RFC 8291 aes128gcm + VAPID RFC 8292) u čistom PHP-u, bez Composera.

function push_b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function push_b64u_dec(string $s): string { return (string)base64_decode(strtr($s, '-_', '+/') . str_repeat('=', (4 - strlen($s) % 4) % 4)); }

/** Surovi (nekomprimirani) javni EC točka 65 bajtova iz privatnog ključa. */
function push_javni_raw($pkey): string
{
    $d = openssl_pkey_get_details($pkey)['ec'];
    return "\x04" . str_pad($d['x'], 32, "\0", STR_PAD_LEFT) . str_pad($d['y'], 32, "\0", STR_PAD_LEFT);
}

/** Vraća [javni_b64url, privatni_pem]; ključ se napravi pri prvom korištenju. */
function push_vapid(PDO $pdo): array
{
    static $c = null;
    if ($c) { return $c; }
    $pdo->exec('CREATE TABLE IF NOT EXISTS push_vapid (id INT NOT NULL PRIMARY KEY, javni VARCHAR(120) NOT NULL, privatni TEXT NOT NULL)');
    $r = $pdo->query('SELECT javni, privatni FROM push_vapid WHERE id = 1')->fetch();
    if (!$r) {
        $key = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
        openssl_pkey_export($key, $pem);
        $pub = push_b64u(push_javni_raw($key));
        try { $pdo->prepare('INSERT INTO push_vapid (id, javni, privatni) VALUES (1,?,?)')->execute([$pub, $pem]); }
        catch (Throwable $e) { /* druga zahtjev je već upisao */ }
        $r = $pdo->query('SELECT javni, privatni FROM push_vapid WHERE id = 1')->fetch();
    }
    return $c = [$r['javni'], $r['privatni']];
}

/** DER ECDSA potpis -> sirovi r||s (64 bajta) za JWT ES256. */
function push_der_u_raw(string $der): string
{
    $o = 3; $lr = ord($der[$o]); $r = substr($der, $o + 1, $lr); $o += 1 + $lr + 1; $ls = ord($der[$o]); $s = substr($der, $o + 1, $ls);
    return str_pad(ltrim($r, "\0"), 32, "\0", STR_PAD_LEFT) . str_pad(ltrim($s, "\0"), 32, "\0", STR_PAD_LEFT);
}

function push_vapid_zaglavlje(PDO $pdo, string $endpoint): string
{
    [$pub, $pem] = push_vapid($pdo);
    $p = parse_url($endpoint);
    $aud = $p['scheme'] . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : '');
    $jwt = push_b64u(json_encode(['typ' => 'JWT', 'alg' => 'ES256'])) . '.' . push_b64u(json_encode(['aud' => $aud, 'exp' => time() + 12 * 3600, 'sub' => 'mailto:info@zkkfalcons.hr']));
    openssl_sign($jwt, $der, openssl_pkey_get_private($pem), OPENSSL_ALGO_SHA256);
    return 'vapid t=' . $jwt . '.' . push_b64u(push_der_u_raw($der)) . ', k=' . $pub;
}

/** Šifrira sadržaj za pretplatnika (RFC 8291). $p256dh i $auth su sirovi bajtovi. */
function push_sifriraj(string $sadrzaj, string $p256dh, string $auth): string
{
    $eph = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
    $asPub = push_javni_raw($eph);
    $spki = hex2bin('3059301306072a8648ce3d020106082a8648ce3d030107034200') . $p256dh;
    $uaPem = "-----BEGIN PUBLIC KEY-----\n" . chunk_split(base64_encode($spki), 64, "\n") . "-----END PUBLIC KEY-----\n";
    $ecdh = openssl_pkey_derive(openssl_pkey_get_public($uaPem), $eph, 32);
    if ($ecdh === false) { throw new RuntimeException('ECDH nije uspio'); }
    $ikm = hash_hkdf('sha256', $ecdh, 32, "WebPush: info\0" . $p256dh . $asPub, $auth);
    $salt = random_bytes(16);
    $cek = hash_hkdf('sha256', $ikm, 16, "Content-Encoding: aes128gcm\0", $salt);
    $nonce = hash_hkdf('sha256', $ikm, 12, "Content-Encoding: nonce\0", $salt);
    $tag = '';
    $ct = openssl_encrypt($sadrzaj . "\x02", 'aes-128-gcm', $cek, OPENSSL_RAW_DATA, $nonce, $tag, '', 16);
    return $salt . pack('N', 4096) . chr(65) . $asPub . $ct . $tag;
}

/** Red za slanje: šalje se na kraju zahtjeva (curl_multi), ne usporava odgovor korisniku. */
function push_u_red(PDO $pdo, string $tip, int $id, string $naslov, string $tekst, string $cilj = ''): void
{
    static $reg = false, $red = [];
    $GLOBALS['__push_red'][] = [$tip, $id, $naslov, $tekst, $cilj];
    if (!$reg) {
        $reg = true;
        register_shutdown_function(function () use ($pdo) {
            if (function_exists('fastcgi_finish_request')) { @fastcgi_finish_request(); } elseif (function_exists('litespeed_finish_request')) { @litespeed_finish_request(); }
            try { push_posalji_red($pdo, $GLOBALS['__push_red'] ?? []); } catch (Throwable $e) { error_log('push: ' . $e->getMessage()); }
        });
    }
}

function push_posalji_red(PDO $pdo, array $red): int
{
    if (!$red) { return 0; }
    $poslova = []; $mh = curl_multi_init();
    foreach ($red as [$tip, $id, $naslov, $tekst, $cilj]) {
        $st = $pdo->prepare('SELECT id, endpoint, kljuc FROM push_pretplate WHERE tip_korisnika = ? AND korisnik_id = ?');
        $st->execute([$tip, $id]);
        foreach ($st->fetchAll() as $pr) {
            $kl = json_decode((string)$pr['kljuc'], true);
            if (!$kl || empty($kl['p256dh']) || empty($kl['auth'])) { continue; }
            $dat = json_encode(['naslov' => $naslov, 'tekst' => mb_substr($tekst, 0, 160), 'cilj' => $cilj ?: 'index.php', 'tag' => $cilj ?: 'soko'], JSON_UNESCAPED_UNICODE);
            try { $tijelo = push_sifriraj($dat, push_b64u_dec($kl['p256dh']), push_b64u_dec($kl['auth'])); } catch (Throwable $e) { continue; }
            $ch = curl_init($pr['endpoint']);
            curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $tijelo, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 4,
                CURLOPT_HTTPHEADER => ['Content-Type: application/octet-stream', 'Content-Encoding: aes128gcm', 'TTL: 86400', 'Urgency: normal', 'Content-Length: ' . strlen($tijelo), 'Authorization: ' . push_vapid_zaglavlje($pdo, $pr['endpoint'])]]);
            curl_multi_add_handle($mh, $ch); $poslova[] = [$ch, (int)$pr['id']];
        }
    }
    $radi = 0; do { curl_multi_exec($mh, $radi); if ($radi) { curl_multi_select($mh, 1.0); } } while ($radi);
    $ok = 0;
    foreach ($poslova as [$ch, $pid]) {
        $kod = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        if ($kod >= 200 && $kod < 300) { $ok++; }
        elseif ($kod === 404 || $kod === 410) { $pdo->prepare('DELETE FROM push_pretplate WHERE id = ?')->execute([$pid]); }
        curl_multi_remove_handle($mh, $ch); curl_close($ch);
    }
    curl_multi_close($mh);
    return $ok;
}

/** Kartica "Obavijesti na mobitelu" (Opcije i profil trenera). */
function push_kartica(): string
{
    return '<div class="card stack" id="push-kartica" hidden><h3>Obavijesti na mobitelu</h3><div class="meta" id="push-status"></div><button type="button" class="btn" id="push-gumb">Uključi obavijesti</button></div>';
}
