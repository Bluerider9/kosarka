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

function lozinka_ok(string $l): ?string
{
    if (mb_strlen($l) < 10) {
        return 'Lozinka mora imati najmanje 10 znakova.';
    }
    if (!preg_match('/\p{Lu}/u', $l) || !preg_match('/\p{Ll}/u', $l) || !preg_match('/\d/', $l)) {
        return 'Lozinka treba veliko slovo, malo slovo i broj.';
    }
    return null;
}

function admin_zaglavlje(string $naslov, array $k, string $aktivno): void
{
    zaglavlje($naslov, $k, true);
    $stavke = ['admin.php' => 'Pregled', 'admin-clanice.php' => 'Članice', 'admin-clanarine.php' => 'Članarine', 'admin-klub.php' => 'Klub', 'admin-kalendar.php' => 'Kalendar', 'admin-novosti.php' => 'Novosti', 'admin-myfalko.php' => 'MyFalko', 'admin-webshop.php' => 'Webshop', 'admin-dokumenti.php' => 'Dokumenti', 'admin-grupe.php' => 'Trening grupe', 'admin-raspored.php' => 'Raspored', 'admin-osoblje.php' => 'Osoblje', 'admin-baza.php' => 'Baza'];
    echo '<nav class="anav">';
    foreach ($stavke as $url => $t) {
        echo '<a href="' . e($url) . '"' . ($url === $aktivno ? ' class="on"' : '') . '>' . e($t) . '</a>';
    }
    echo '<a href="index.php">Trenerski prikaz</a></nav>';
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
