<?php
declare(strict_types=1);
require dirname(__DIR__) . '/lib/bootstrap.php';
require dirname(__DIR__) . '/lib/falcoini.php';
require dirname(__DIR__) . '/lib/qr.php';
require dirname(__DIR__) . '/lib/obavijesti.php';
require dirname(__DIR__) . '/lib/app.php';

header('Content-Type: application/json; charset=utf-8');
function odg(int $kod, array $t): never { http_response_code($kod); echo json_encode($t, JSON_UNESCAPED_UNICODE); exit; }
$pdo = db();

// Trener / admin: svjež kod za termin + broj skeniranih
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $k = korisnik();
    if (!$k) { odg(401, ['ok' => false]); }
    $id = (int)($_GET['termin'] ?? 0);
    $st = $pdo->prepare('SELECT id FROM qr_termini WHERE id = ?'); $st->execute([$id]);
    if (!$st->fetch()) { odg(404, ['ok' => false]); }
    $n = $pdo->prepare('SELECT COUNT(*) FROM qr_skenirano WHERE termin_id = ?'); $n->execute([$id]);
    odg(200, ['ok' => true, 'token' => qr_token($id), 'ostalo' => QR_TRAJANJE - (time() % QR_TRAJANJE), 'skenirano' => (int)$n->fetchColumn()]);
}

// Igračica: skeniranje
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { odg(405, ['ok' => false]); }
$k = korisnik_app();
if (!$k || $k['tip'] !== 'igracica') { odg(401, ['ok' => false, 'greska' => 'Skeniranje je samo za igračice.']); }
if (!csrf_ok($_SERVER['HTTP_X_CSRF'] ?? null)) { odg(403, ['ok' => false, 'greska' => 'Sesija je istekla, osvježi stranicu.']); }
$in = json_decode((string)file_get_contents('php://input'), true);
$id = qr_provjeri((string)($in['kod'] ?? ''));
if ($id === null) { odg(422, ['ok' => false, 'greska' => 'Kod je istekao, skeniraj ponovno.']); }
$st = $pdo->prepare('SELECT * FROM qr_termini WHERE id = ?'); $st->execute([$id]); $t = $st->fetch();
if (!$t) { odg(404, ['ok' => false, 'greska' => 'Nepoznat kod.']); }
if (strtotime((string)$t['kreirano']) < time() - 12 * 3600) { odg(422, ['ok' => false, 'greska' => 'Ovaj QR termin je završen.']); }
$cid = (int)$k['id'];
$dup = $pdo->prepare('SELECT 1 FROM qr_skenirano WHERE termin_id = ? AND clanica_id = ?'); $dup->execute([$id, $cid]);
if ($dup->fetch()) { odg(200, ['ok' => true, 'vec' => true, 'poruka' => 'Dolazak je već zabilježen.']); }
$pdo->prepare('INSERT INTO qr_skenirano (termin_id, clanica_id, vrijeme) VALUES (?,?,?)')->execute([$id, $cid, date('Y-m-d H:i:s')]);
if ($t['tip'] === 'utakmica') {
    $iz = 0.10;
    foreach (flc_pravila($pdo) as $p) { if ($p['kljuc'] === 'utakmica') { $iz = (float)$p['iznos']; } }
    flc_dodaj($pdo, $cid, $iz, 'Dolazak na seniorsku utakmicu', 'qr', (string)$id);
    $poruka = 'Dolazak je zabilježen: +' . flc($iz) . '.';
    obavijest_obitelji($pdo, $cid, '', 'falcoini', 'Dobila si +' . flc($iz), 'Dolazak na seniorsku utakmicu.');
} else {
    $poruka = 'Dolazak na „' . $t['naziv'] . '” je zabilježen. Klub će odrediti nagradu.';
}
odg(200, ['ok' => true, 'poruka' => $poruka]);
