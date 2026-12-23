<?php
declare(strict_types=1);
require dirname(__DIR__) . '/lib/bootstrap.php';
require dirname(__DIR__) . '/lib/chat.php';
header('Content-Type: application/json; charset=utf-8');
$k = korisnik();
if (!$k) { http_response_code(401); echo '{"ok":false}'; exit; }
$pdo = db(); $sad = date('Y-m-d H:i:s');
$poslano = null;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_ok($_SERVER['HTTP_X_CSRF'] ?? null)) { http_response_code(403); echo '{"ok":false}'; exit; }
    if (isset($_POST['tekst'])) {
        // slanje poruke
        $poslano = chat_posalji($pdo, $k, (string)$_POST['tekst']);
        if (!$poslano) { http_response_code(422); echo '{"ok":false,"greska":"Poruka je prazna ili preduga."}'; exit; }
        $pise = null;
    } else {
        $pise = date('Y-m-d H:i:s', time() + 5); // javlja da tipka
    }
    $pdo->prepare('DELETE FROM chat_status WHERE osoblje_id = ?')->execute([$k['id']]);
    $pdo->prepare('INSERT INTO chat_status (osoblje_id, zadnje, pise_do) VALUES (?,?,?)')->execute([$k['id'], $sad, $pise]);
} else {
    // osvježi "zadnje viđen", ali ne briši aktivno "piše"
    $q = $pdo->prepare('UPDATE chat_status SET zadnje = ? WHERE osoblje_id = ?');
    $q->execute([$sad, $k['id']]);
    if ($q->rowCount() === 0) {
        $pdo->prepare('INSERT INTO chat_status (osoblje_id, zadnje, pise_do) VALUES (?,?,NULL)')->execute([$k['id'], $sad]);
    }
}
$gr = date('Y-m-d H:i:s', time() - 90);
$st = $pdo->prepare('SELECT o.id, o.ime, s.zadnje >= ? AS online, (s.pise_do IS NOT NULL AND s.pise_do >= ?) AS pise FROM osoblje o LEFT JOIN chat_status s ON s.osoblje_id = o.id WHERE o.aktivan = 1 AND (o.uloga_trener = 1 OR o.uloga_admin = 1) AND o.id <> ?');
$st->execute([$gr, $sad, $k['id']]);
$l = [];
foreach ($st->fetchAll() as $r) { $l[] = ['id' => (int)$r['id'], 'ime' => $r['ime'], 'online' => (bool)$r['online'], 'pise' => (bool)$r['pise']]; }
// nove poruke nakon zadnje koju klijent ima
$od = (int)($_GET['od'] ?? $_POST['od'] ?? 0);
$imena = array_column(chat_clanovi($pdo, 0), 'ime');
$q = $pdo->prepare('SELECT c.*, o.ime FROM chat_poruke c JOIN osoblje o ON o.id = c.autor_id WHERE c.id > ? ORDER BY c.id ASC LIMIT 100');
$q->execute([$od]);
$por = [];
foreach ($q->fetchAll() as $p) { $por[] = ['id' => (int)$p['id'], 'html' => chat_poruka_html($p, (int)$k['id'], $imena, $k['ime']), 'moja' => (int)$p['autor_id'] === (int)$k['id']]; }
if ($por) { chat_procitano($pdo, (int)$k['id']); }
echo json_encode(['ok' => true, 'clanovi' => $l, 'poruke' => $por, 'poslano' => $poslano], JSON_UNESCAPED_UNICODE);
