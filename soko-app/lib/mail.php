<?php
declare(strict_types=1);
/**
 * Slanje mailova iz reda (mail_red). Pošiljatelj je no-reply adresa.
 * Prijenos (soko-config.php 'mail_transport'): 'mail' (zadano, poslužiteljski mail(), bez lozinke),
 * 'smtp' (smtp_host, smtp_port, smtp_user, smtp_pass) ili 'log' (samo zapis u mail-log.txt, za testiranje).
 */

function mail_od(): string { return (string)cfg('mail_od', 'no-reply@zkkfalcons.hr'); }

function mail_predmet_enc(string $s): string { return '=?UTF-8?B?' . base64_encode($s) . '?='; }

/** Pošalji jedan mail. Vraća null kad je uspjelo, inače tekst greške. */
function mail_slanje(string $na, string $predmet, string $html): ?string
{
    $od = mail_od();
    $t = (string)cfg('mail_transport', 'mail');
    $zagl = [
        'From: SOKO <' . $od . '>',
        'Reply-To: ' . $od,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        'Auto-Submitted: auto-generated',
    ];
    if (!preg_match('/<(html|table|p|br|div)\b/i', $html)) { $html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">' . nl2br(htmlspecialchars($html, ENT_QUOTES, 'UTF-8')) . '</div>'; }
    $tijelo = chunk_split(base64_encode($html));
    if ($t === 'log') {
        file_put_contents(sys_get_temp_dir() . '/soko-mail-log.txt', "TO $na | $predmet\n", FILE_APPEND);
        return null;
    }
    if ($t === 'smtp') { return mail_smtp($na, $predmet, $zagl, $tijelo); }
    $ok = @mail($na, mail_predmet_enc($predmet), $tijelo, implode("\r\n", $zagl), '-f' . $od);
    return $ok ? null : 'mail() nije prihvatio poruku';
}

function mail_smtp(string $na, string $predmet, array $zagl, string $tijelo): ?string
{
    $host = (string)cfg('smtp_host', 'localhost');
    $port = (int)cfg('smtp_port', 465);
    $ssl = $port === 465;
    $s = @stream_socket_client(($ssl ? 'ssl://' : 'tcp://') . $host . ':' . $port, $en, $es, 15);
    if (!$s) { return "SMTP veza nije uspjela ($es)"; }
    stream_set_timeout($s, 15);
    $cit = function () use ($s): string {
        $o = '';
        while (($l = fgets($s, 515)) !== false) { $o .= $l; if (strlen($l) < 4 || $l[3] === ' ') { break; } }
        return $o;
    };
    $kom = function (string $c, string $ocek) use ($s, $cit): ?string {
        fwrite($s, $c . "\r\n");
        $r = $cit();
        return str_starts_with($r, $ocek) ? null : trim($r);
    };
    $cit();
    $domena = parse_url(base_url(), PHP_URL_HOST) ?: 'localhost';
    if ($g = $kom('EHLO ' . $domena, '250')) { return $g; }
    if (!$ssl && $port === 587) {
        if ($g = $kom('STARTTLS', '220')) { return $g; }
        if (!stream_socket_enable_crypto($s, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) { return 'STARTTLS nije uspio'; }
        if ($g = $kom('EHLO ' . $domena, '250')) { return $g; }
    }
    $u = (string)cfg('smtp_user', mail_od());
    $p = (string)cfg('smtp_pass', '');
    if ($p !== '') {
        if ($g = $kom('AUTH LOGIN', '334')) { return $g; }
        if ($g = $kom(base64_encode($u), '334')) { return $g; }
        if ($g = $kom(base64_encode($p), '235')) { return 'Prijava na SMTP nije uspjela'; }
    }
    if ($g = $kom('MAIL FROM:<' . mail_od() . '>', '250')) { return $g; }
    if ($g = $kom('RCPT TO:<' . $na . '>', '250')) { return $g; }
    if ($g = $kom('DATA', '354')) { return $g; }
    $poruka = implode("\r\n", $zagl) . "\r\nTo: <$na>\r\nSubject: " . mail_predmet_enc($predmet) . "\r\nDate: " . date('r') . "\r\n\r\n" . $tijelo;
    fwrite($s, $poruka . "\r\n.\r\n");
    $r = $cit();
    fwrite($s, "QUIT\r\n");
    fclose($s);
    return str_starts_with($r, '250') ? null : trim($r);
}

/** Pošalji mailove koji čekaju (najviše $limit). Vraća [poslano, neuspjelo]. */
function mail_red_posalji(PDO $pdo, int $limit = 30): array
{
    $r = $pdo->query("SELECT id, primatelj, predmet, tijelo FROM mail_red WHERE status = 'ceka' ORDER BY id LIMIT " . (int)$limit)->fetchAll();
    $ok = 0; $ne = 0;
    foreach ($r as $m) {
        $g = mail_slanje($m['primatelj'], $m['predmet'], $m['tijelo']);
        if ($g === null) {
            $pdo->prepare("UPDATE mail_red SET status='poslano', poslano=? WHERE id=?")->execute([date('Y-m-d H:i:s'), $m['id']]);
            $ok++;
        } else { $ne++; }
    }
    return [$ok, $ne];
}
