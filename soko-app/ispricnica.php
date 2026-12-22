<?php
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/layout.php';
require_once __DIR__ . '/lib/app.php';
require_once __DIR__ . '/lib/admin.php';
$k = trazi_app('roditelj');
$pdo = db();
$st = $pdo->prepare("SELECT d.* FROM dokumenti d JOIN clanice_roditelji cr ON cr.clanica_id = d.clanica_id AND cr.roditelj_id = ? WHERE d.id = ? AND d.vrsta = 'ispricnica' AND d.istice >= ?");
$st->execute([$k['id'], (int)($_GET['id'] ?? 0), date('Y-m-d')]);
$d = $st->fetch();
if (!$d) { http_response_code(404); exit('Dokument nije dostupan.'); }
$_GET['isp'] = (string)$d['id'];
$PRIKAZ_RODITELJ = true;
require __DIR__ . '/admin-dokumenti.php';
