<?php
declare(strict_types=1);
// cPanel → Cron Jobs, jednom dnevno (npr. 06:00):  php /home4/bluerder/soko.zkkfalcons.hr/cron-dnevno.php
// Ili preko weba: cron-dnevno.php?kljuc=<setup_key>
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/cron.php';
require __DIR__ . '/lib/mail.php';
if (PHP_SAPI !== 'cli') {
    $k = (string)cfg('setup_key', '');
    if ($k === '' || !hash_equals($k, (string)($_GET['kljuc'] ?? ''))) { http_response_code(403); exit('Zabranjeno'); }
    header('Content-Type: text/plain; charset=utf-8');
}
$pdo = db();
$danas = $argv[1] ?? date('Y-m-d');   // za test: php cron-dnevno.php 2026-12-05
$log = [];
cron_clanarine($pdo, $danas, $log);
cron_dugovanja($pdo, $danas, $log);
cron_bonus($pdo, $danas, $log);
cron_lijecnicki($pdo, $danas, $log);
[$ok, $ne] = mail_red_posalji($pdo, 200);
$log[] = "Mailovi: poslano $ok, neuspjelo $ne";
echo implode("\n", $log) . "\n";
