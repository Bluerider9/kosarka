<?php
declare(strict_types=1);
require_once __DIR__ . '/push.php';

require_once __DIR__ . '/ikone.php';

/**
 * Ljuske (kao u prototipu):
 *  - 'adm': admin s bočnim izbornikom (admin_zaglavlje)
 *  - 'usr': mobilni okvir s navy zaglavljem i tab-trakom (app.php, trener)
 *  - bez ljuske: javne stranice (prijava, registracija)
 * Za 'usr' prije zaglavlja postavi $GLOBALS['APPHDR'] = ['naslov', 'podnaslov', 'html ikona'] i $GLOBALS['TABBAR'] = html.
 */
function zaglavlje(string $naslov, ?array $k = null, bool $sirok = false): void
{
    $shell = $GLOBALS['SHELL'] ?? '';
    ?><!DOCTYPE html>
<html lang="hr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#182454">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="assets/ikone/soko-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<?php if ($shell === 'usr'): ?><meta name="csrf" content="<?= e(csrf()) ?>">
<?php endif; ?><title><?= e($naslov) ?> · <?= e(APP_NAME) ?></title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&amp;display=swap">
<link rel="stylesheet" href="assets/tokens.css?v=<?= asset_v('tokens.css') ?>">
<link rel="stylesheet" href="assets/proto.css?v=<?= asset_v('proto.css') ?>">
<link rel="stylesheet" href="assets/app.css?v=<?= asset_v('app.css') ?>">
</head>
<body class="<?= e($shell) ?>">
<?php if ($shell === 'usr'): $h = $GLOBALS['APPHDR'] ?? [$naslov, '', '']; ?>
<div class="stage"><div class="device">
<div class="app-header"><div class="row"><div class="logo-badge"><img src="assets/falcons-emblem.svg" alt="ŽKK Falcons Zagreb"></div>
<div class="grow"><h1><?= e($h[0]) ?></h1><div class="sub"><?= !empty($h[3]) ? $h[1] : e($h[1]) ?></div></div><?= $h[2] ?></div></div>
<div class="app-body">
<?php elseif ($shell === 'adm'): ?>
<?php else: ?>
<?php if ($k): ?>
<header class="top">
  <a class="brand" href="index.php"><img src="assets/falcons-emblem.svg" alt="" width="34" height="34"><span><?= e(APP_NAME) ?></span></a>
  <div class="who"><span><?= e($k['ime']) ?></span>
    <form method="post" action="logout.php"><?= csrf_polje() ?><button class="link" type="submit">Odjava</button></form></div>
</header>
<?php endif; ?>
<main class="wrap<?= $sirok ? ' sirok' : '' ?>">
<?php endif;
}

function podnozje(string $skripta = ''): void
{
    $shell = $GLOBALS['SHELL'] ?? '';
    if ($shell === 'usr') {
        echo '</div>' . ($GLOBALS['TABBAR'] ?? '') . '</div></div>';
    } elseif ($shell === 'adm') {
        echo '</main></div>';
    } else {
        echo '</main>';
    }
    if ($shell === 'usr') { echo '<script src="assets/push.js?v=' . asset_v('push.js') . '" defer></script>'; }
    foreach (array_filter(explode(',', $skripta)) as $js) {
        echo '<script src="assets/' . e(trim($js)) . '?v=' . asset_v(trim($js)) . '" defer></script>';
    }
    echo '</body></html>';
}
