<?php
declare(strict_types=1);
require dirname(__DIR__) . '/lib/bootstrap.php';
header('Content-Type: application/json; charset=utf-8');
$k = korisnik();
if (!$k) { http_response_code(401); echo '{"ok":false}'; exit; }
$pdo = db(); $sad = date('Y-m-d H:i:s');
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_ok($_SERVER['HTTP_X_CSRF'] ?? null)) { http_response_code(403); echo '{"ok":false}'; exit; }
    $pise = date('Y-m-d H:i:s', time() + 5);
    $pdo->prepare('DELETE FROM chat_status WHERE osoblje_id = ?')->execute([$k['id']]);
    $pdo->prepare('INSERT INTO chat_status (osoblje_id, zadnje, pise_do) VALUES (?,?,?)')->execute([$k['id'], $sad, $pise]);
} else {
    $pdo->prepare('DELETE FROM chat_status WHERE osoblje_id = ? AND (pise_do IS NULL OR pise_do < ?)')->execute([$k['id'], $sad]);
    $pdo->prepare('INSERT INTO chat_status (osoblje_id, zadnje, pise_do) VALUES (?,?,NULL)')->execute([$k['id'], $sad]);
}
$gr = date('Y-m-d H:i:s', time() - 90);
$st = $pdo->prepare('SELECT o.id, o.ime, s.zadnje >= ? AS online, (s.pise_do IS NOT NULL AND s.pise_do >= ?) AS pise FROM osoblje o LEFT JOIN chat_status s ON s.osoblje_id = o.id WHERE o.aktivan = 1 AND (o.uloga_trener = 1 OR o.uloga_admin = 1) AND o.id <> ?');
$st->execute([$gr, $sad, $k['id']]);
$l = [];
foreach ($st->fetchAll() as $r) { $l[] = ['id' => (int)$r['id'], 'ime' => $r['ime'], 'online' => (bool)$r['online'], 'pise' => (bool)$r['pise']]; }
echo json_encode(['ok' => true, 'clanovi' => $l, 'zadnja' => (int)$pdo->query('SELECT COALESCE(MAX(id),0) FROM chat_poruke')->fetchColumn()], JSON_UNESCAPED_UNICODE);
