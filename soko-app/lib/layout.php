<?php
declare(strict_types=1);

function zaglavlje(string $naslov, ?array $k = null, bool $sirok = false): void
{
    ?><!DOCTYPE html>
<html lang="hr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#182454">
<title><?= e($naslov) ?> · <?= e(APP_NAME) ?></title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&amp;display=swap">
<link rel="stylesheet" href="assets/app.css">
</head>
<body>
<?php if ($k): ?>
<header class="top">
  <a class="brand" href="index.php"><img src="assets/falcons-emblem.svg" alt="" width="34" height="34"><span><?= e(APP_NAME) ?></span></a>
  <div class="who">
    <span><?= e($k['ime']) ?></span>
    <form method="post" action="logout.php"><?= csrf_polje() ?><button class="link" type="submit">Odjava</button></form>
  </div>
</header>
<?php endif; ?>
<main class="wrap<?= $sirok ? ' sirok' : '' ?>">
<?php
}

function podnozje(string $skripta = ''): void
{
    ?>
</main>
<?php foreach (array_filter(explode(',', $skripta)) as $js): ?><script src="assets/<?= e(trim($js)) ?>" defer></script><?php endforeach; ?>
</body>
</html>
<?php
}
