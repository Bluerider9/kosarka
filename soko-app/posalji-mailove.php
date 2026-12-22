<?php
declare(strict_types=1);
// Cron (cPanel → Cron Jobs, svake 5 minuta):  php /home4/bluerder/soko.zkkfalcons.hr/posalji-mailove.php
// Ili preko weba: posalji-mailove.php?kljuc=<setup_key>
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/clanarine.php';
require __DIR__ . '/lib/mail.php';
if (PHP_SAPI !== 'cli') {
    $k = (string)cfg('setup_key', '');
    if ($k === '' || !hash_equals($k, (string)($_GET['kljuc'] ?? ''))) { http_response_code(403); exit('Zabranjeno'); }
    header('Content-Type: text/plain; charset=utf-8');
}
[$ok, $ne] = mail_red_posalji(db(), 100);
echo "Poslano: $ok, neuspjelo: $ne\n";
