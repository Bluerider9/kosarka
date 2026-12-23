<?php
declare(strict_types=1);

const APP_NAME = 'SOKO';
const LOGIN_POKUSAJA = 5;        // pogrešnih pokušaja po e-mailu
const LOGIN_HLADENJE = 1200;     // 20 minuta (sekunde)
const LOGIN_POKUSAJA_IP = 30;    // pogrešnih pokušaja po IP adresi u istom razdoblju

// Konfiguracija je IZVAN javne mape (jedna razina iznad mape poddomene).
$cfgFile = getenv('SOKO_CONFIG') ?: dirname(__DIR__, 2) . '/soko-config.php';
if (!is_file($cfgFile)) {
    http_response_code(500);
    exit('Nedostaje soko-config.php (vidi README.md).');
}
$GLOBALS['CFG'] = require $cfgFile;

date_default_timezone_set('Europe/Zagreb');

function cfg(string $k, $zadano = null)
{
    return $GLOBALS['CFG'][$k] ?? $zadano;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo) {
        return $pdo;
    }
    $dsn = cfg('db_dsn');
    if (!$dsn) {
        $dsn = 'mysql:host=' . cfg('db_host', 'localhost') . ';dbname=' . cfg('db_name') . ';charset=utf8mb4';
    }
    $pdo = new PDO($dsn, cfg('db_user'), cfg('db_pass'), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function je_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'
        || str_contains($_SERVER['HTTP_CF_VISITOR'] ?? '', 'https');
}

function pokreni_sesiju(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('soko');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => je_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function sigurnosna_zaglavlja(): void
{
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
    header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; frame-ancestors 'none'");
    header('Cache-Control: no-store');
}

sigurnosna_zaglavlja();
pokreni_sesiju();

function e($s): string
{
    return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function csrf(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_polje(): string
{
    return '<input type="hidden" name="csrf" value="' . e(csrf()) . '">';
}

function csrf_ok(?string $t): bool
{
    return is_string($t) && !empty($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $t);
}

function preusmjeri(string $url): never
{
    header('Location: ' . $url);
    exit;
}

function korisnik(): ?array
{
    static $k = false;
    if ($k !== false) {
        return $k;
    }
    $id = $_SESSION['osoblje_id'] ?? null;
    if (!$id) {
        return $k = null;
    }
    $st = db()->prepare('SELECT id, ime, prezime, email, uloga_admin, uloga_trener, aktivan, foto FROM osoblje WHERE id = ?');
    $st->execute([$id]);
    $r = $st->fetch();
    if (!$r || !$r['aktivan'] || !($r['uloga_admin'] || $r['uloga_trener'])) {
        unset($_SESSION['osoblje_id']);
        return $k = null;
    }
    return $k = $r;
}

function trazi_prijavu(): array
{
    $k = korisnik();
    if (!$k) {
        preusmjeri('login.php');
    }
    return $k;
}

/** Grupe koje korisnik smije vidjeti: admin sve, trener svoje. */
function grupe_korisnika(array $k): array
{
    if ($k['uloga_admin']) {
        return db()->query('SELECT id, naziv FROM trening_grupe ORDER BY naziv')->fetchAll();
    }
    $st = db()->prepare('SELECT g.id, g.naziv FROM trening_grupe g JOIN osoblje_grupe og ON og.grupa_id = g.id WHERE og.osoblje_id = ? ORDER BY g.naziv');
    $st->execute([$k['id']]);
    return $st->fetchAll();
}

function smije_grupu(array $k, int $grupaId): bool
{
    foreach (grupe_korisnika($k) as $g) {
        if ((int)$g['id'] === $grupaId) {
            return true;
        }
    }
    return false;
}

function klijent_ip(): string
{
    // Iza Cloudflarea pravi IP je u CF-Connecting-IP.
    $ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return substr((string)$ip, 0, 45);
}

/** Pravilna množina uz brojeve: 1 utakmica, 2–4 utakmice, 5+ utakmica. */
function brg(int $n, string $jedan, string $nekoliko, string $mnogo): string
{
    $d = $n % 10;
    $s = $n % 100;
    if ($d === 1 && $s !== 11) {
        return $jedan;
    }
    if ($d >= 2 && $d <= 4 && ($s < 12 || $s > 14)) {
        return $nekoliko;
    }
    return $mnogo;
}

const DANI = [1 => 'Ponedjeljak', 2 => 'Utorak', 3 => 'Srijeda', 4 => 'Četvrtak', 5 => 'Petak', 6 => 'Subota', 7 => 'Nedjelja'];

function datum_hr(string $iso): string
{
    $t = strtotime($iso);
    return DANI[(int)date('N', $t)] . ' ' . date('j.n.Y.', $t);
}

/** Za sqlite (lokalni test) prilagodi MySQL shemu; na MySQL-u se ne mijenja. */
function schema_prilagodi(string $sql): string
{
    if (db()->getAttribute(PDO::ATTR_DRIVER_NAME) !== 'sqlite') {
        return $sql;
    }
    $sql = preg_replace('/INT UNSIGNED AUTO_INCREMENT PRIMARY KEY/i', 'INTEGER PRIMARY KEY AUTOINCREMENT', $sql);
    $sql = preg_replace('/\) ENGINE=[^;]*;/i', ');', $sql);
    $sql = str_ireplace(' UNSIGNED', '', $sql);
    return $sql;
}

/** Pravila lozinke: osoblje 10 znakova, ostali korisnici 8 (veliko, malo slovo, broj). */
function lozinka_ok(string $l, int $min = 10): ?string
{
    if (mb_strlen($l) < $min) {
        return "Lozinka mora imati najmanje $min znakova.";
    }
    if (!preg_match('/\p{Lu}/u', $l) || !preg_match('/\p{Ll}/u', $l) || !preg_match('/\d/', $l)) {
        return 'Lozinka treba veliko slovo, malo slovo i broj.';
    }
    return null;
}


/** Mobitel (po User-Agentu): admin na mobitelu ostaje u mobilnoj aplikaciji, na računalu ide u admin panel. */
function je_mobitel(): bool
{
    return (bool)preg_match('/Mobi|Android|iPhone|iPad|iPod/i', $_SERVER['HTTP_USER_AGENT'] ?? '');
}

/** Verzija datoteke u adresi (probija Cloudflare i preglednikov cache nakon svakog uploada). */
function asset_v(string $f): string
{
    $p = __DIR__ . '/../assets/' . $f;
    return is_file($p) ? (string)filemtime($p) : '0';
}
