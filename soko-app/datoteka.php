<?php
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';
require __DIR__ . '/lib/layout.php';
require __DIR__ . '/lib/app.php';

$pdo = db(); $os = korisnik(); $k = $os ? $os + ['tip' => 'osoblje'] : korisnik_app();
if (!$k) { http_response_code(403); exit('Prijava je potrebna.'); }
if (isset($_GET['osoblje'])) {
    if (($k['tip'] ?? '') !== 'osoblje') { http_response_code(404); exit('Nije pronađeno.'); }
    $q = $pdo->prepare('SELECT foto FROM osoblje WHERE id = ?'); $q->execute([(int)$_GET['osoblje']]); $fn = (string)$q->fetchColumn();
    $pf = dirname(__DIR__) . '/soko-uploads/osoblje/' . $fn;
    if (!preg_match('#^[a-f0-9]+\.jpg$#', $fn) || !is_file($pf)) { http_response_code(404); exit('Nije pronađeno.'); }
    header('Content-Type: image/jpeg'); header('Cache-Control: private, max-age=300'); header('X-Content-Type-Options: nosniff'); readfile($pf); exit;
}
$st = $pdo->prepare("SELECT * FROM dokumenti WHERE id = ? AND vrsta = 'lijecnicki' AND putanja IS NOT NULL"); $st->execute([(int)($_GET['id'] ?? 0)]); $d = $st->fetch();
$smije = false;
if ($d) {
    if (($k['tip'] ?? '') === 'osoblje') { $smije = !empty($k['uloga_admin']); }
    elseif (($k['tip'] ?? '') === 'roditelj') { $q = $pdo->prepare('SELECT COUNT(*) FROM clanice_roditelji WHERE clanica_id = ? AND roditelj_id = ?'); $q->execute([$d['clanica_id'], $k['id']]); $smije = (int)$q->fetchColumn() > 0; }
}
$f = dirname(__DIR__) . '/soko-uploads/' . ($d['putanja'] ?? '');
if (!$smije || !preg_match('#^lijecnicki/[a-f0-9]+\.jpg$#', (string)$d['putanja']) || !is_file($f)) { http_response_code(404); exit('Nije pronađeno.'); }
header('Content-Type: image/jpeg'); header('Cache-Control: private, no-store'); header('X-Content-Type-Options: nosniff');
readfile($f);
