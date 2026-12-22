<?php
declare(strict_types=1);

const DANI_TJEDNA = [1 => 'Ponedjeljak', 2 => 'Utorak', 3 => 'Srijeda', 4 => 'Četvrtak', 5 => 'Petak', 6 => 'Subota', 7 => 'Nedjelja'];

function trazi_admina(): array
{
    $k = trazi_prijavu();
    if (!$k['uloga_admin']) {
        http_response_code(403);
        exit('Samo za administratore.');
    }
    return $k;
}

function flash(?string $poruka = null, bool $greska = false): ?array
{
    if ($poruka !== null) {
        $_SESSION['flash'] = ['t' => $poruka, 'g' => $greska];
        return null;
    }
    $f = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $f;
}

/** Na POST-u provjeri CSRF; vrati naziv akcije. */
function post_akcija(): ?string
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        return null;
    }
    if (!csrf_ok($_POST['csrf'] ?? null)) {
        flash('Istekla je sesija, pokušaj ponovno.', true);
        preusmjeri(basename($_SERVER['SCRIPT_NAME']));
    }
    return (string)($_POST['akcija'] ?? '');
}

const ADMIN_NAV = [
    ['admin.php', 'Pregled', 'grid', []],
    ['admin-clanice.php', 'Aktivni članovi', 'users', ['admin-clanica.php']],
    ['admin-registracije.php', 'Registracije', 'plus', []],
    ['admin-clanarine.php', 'Članarine', 'wallet', ['uplatnica.php']],
    ['admin-kalendar.php', 'Kalendar', 'cal', []],
    ['admin-novosti.php', 'Novosti', 'news', []],
    ['admin-myfalko.php', 'MyFalko', 'coin', []],
    ['admin-webshop.php', 'Webshop', 'bag', []],
    ['admin-dokumenti.php', 'Izrada dokumenta', 'file', []],
    ['admin-klub.php', 'Klub', 'home', ['admin-grupe.php', 'admin-raspored.php', 'admin-osoblje.php']],
    ['admin-baza.php', 'Baza', 'folder', []],
];
const ADMIN_SUB = [
    'admin-klub.php' => [['admin-klub.php', 'Klub'], ['admin-grupe.php', 'Trening grupe'], ['admin-raspored.php', 'Raspored treninga'], ['admin-osoblje.php', 'Osoblje']],
];

function admin_zaglavlje(string $naslov, array $k, string $aktivno): void
{
    if (isset($GLOBALS['PRIKAZ_RODITELJ'])) { zaglavlje($naslov, null, true); return; }
    $GLOBALS['SHELL'] = 'adm';
    zaglavlje($naslov, $k, true);
    $pdo = db();
    $br = function (string $q) use ($pdo): int { try { return (int)$pdo->query($q)->fetchColumn(); } catch (Throwable $e) { return 0; } };
    $bedz = [
        'admin-registracije.php' => $br("SELECT COUNT(*) FROM prijave WHERE status = 'ceka'"),
        'admin-webshop.php' => $br("SELECT COUNT(*) FROM ormar_narudzbe WHERE status = 'aktivna'"),
    ];
    echo '<div class="admin"><aside class="sidebar"><a class="logo" href="admin.php"><img src="assets/falcons-emblem.svg" alt=""><div><b>FALCONS</b><small>Administracija</small></div></a>';
    foreach (ADMIN_NAV as [$url, $t, $ik, $slicne]) {
        $on = $url === $aktivno || in_array($aktivno, $slicne, true);
        echo '<a class="nv' . ($on ? ' on' : '') . '" href="' . e($url) . '">' . ikona($ik, 20) . e($t) . (!empty($bedz[$url]) ? '<span class="badge">' . $bedz[$url] . '</span>' : '') . '</a>';
        if ($on && isset(ADMIN_SUB[$url])) {
            echo '<div class="sb-sub">';
            foreach (ADMIN_SUB[$url] as [$u2, $t2]) { echo '<a' . ($u2 === $aktivno ? ' class="on"' : '') . ' href="' . e($u2) . '">' . e($t2) . '</a>'; }
            echo '</div>';
        }
    }
    echo '<div class="sp"></div><a class="nv" href="index.php">' . ikona('user', 20) . 'Trenerski prikaz</a>';
    echo '<form method="post" action="logout.php">' . csrf_polje() . '<button class="nv" type="submit">' . ikona('lock', 20) . e($k['ime']) . ' · Odjava</button></form></aside><main class="main">';
    if ($f = flash()) {
        echo '<p class="poruka' . ($f['g'] ? ' err' : '') . '">' . e($f['t']) . '</p>';
    }
}

/** Ids grupa iz POST polja grupe[]; samo postojeće. */
function grupe_iz_posta(PDO $pdo): array
{
    $ids = array_map('intval', (array)($_POST['grupe'] ?? []));
    if (!$ids) {
        return [];
    }
    $in = implode(',', array_fill(0, count($ids), '?'));
    $st = $pdo->prepare("SELECT id FROM trening_grupe WHERE id IN ($in)");
    $st->execute($ids);
    return array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
}

function grupe_polja(array $sve, array $odabrane, string $ime = 'grupe[]', string $tip = 'checkbox'): string
{
    $h = '<div class="kvacice">';
    foreach ($sve as $g) {
        $h .= '<label><input type="' . e($tip) . '" name="' . e($ime) . '" value="' . (int)$g['id'] . '"' . (in_array((int)$g['id'], $odabrane, true) ? ' checked' : '') . '> ' . e($g['naziv']) . '</label>';
    }
    return $h . '</div>';
}
