<?php
declare(strict_types=1);
require dirname(__DIR__) . '/lib/bootstrap.php';
require dirname(__DIR__) . '/lib/push.php';
header('Content-Type: application/json; charset=utf-8');
$pdo = db();
$ko = korisnik(); $tip = 'osoblje'; $id = $ko ? (int)$ko['id'] : 0;
if (!$ko) { $ka = korisnik_app(); if ($ka) { $tip = (string)$ka['tip']; $id = (int)$ka['id']; } }
if (!$id) { http_response_code(401); echo '{"ok":false}'; exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { echo json_encode(['ok' => true, 'kljuc' => push_vapid($pdo)[0]]); exit; }
if (!csrf_ok($_SERVER['HTTP_X_CSRF'] ?? null)) { http_response_code(403); echo '{"ok":false}'; exit; }
$j = json_decode((string)file_get_contents('php://input'), true) ?: [];
$ep = (string)($j['endpoint'] ?? '');
if (!preg_match('~^https://~', $ep) || strlen($ep) > 500) { http_response_code(422); echo '{"ok":false}'; exit; }
$pdo->prepare('DELETE FROM push_pretplate WHERE endpoint = ?')->execute([$ep]);
if (($j['akcija'] ?? 'dodaj') === 'dodaj') {
    $p = (string)($j['keys']['p256dh'] ?? ''); $a = (string)($j['keys']['auth'] ?? '');
    if ($p === '' || $a === '') { http_response_code(422); echo '{"ok":false}'; exit; }
    $pdo->prepare('INSERT INTO push_pretplate (tip_korisnika, korisnik_id, endpoint, kljuc) VALUES (?,?,?,?)')->execute([$tip, $id, $ep, json_encode(['p256dh' => $p, 'auth' => $a])]);
}
echo '{"ok":true}';
