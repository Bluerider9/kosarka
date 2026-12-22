<?php
declare(strict_types=1);
require dirname(__DIR__) . '/lib/bootstrap.php';
require dirname(__DIR__) . '/lib/falcoini.php';

header('Content-Type: application/json; charset=utf-8');

function odgovor(int $kod, array $tijelo): never
{
    http_response_code($kod);
    echo json_encode($tijelo, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    odgovor(405, ['ok' => false, 'greska' => 'Metoda nije dopuštena.']);
}
$k = korisnik();
if (!$k) {
    odgovor(401, ['ok' => false, 'greska' => 'Nisi prijavljen/a.']);
}
if (!csrf_ok($_SERVER['HTTP_X_CSRF'] ?? null)) {
    odgovor(403, ['ok' => false, 'greska' => 'Sesija je istekla, osvježi stranicu.']);
}

$in = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($in)) {
    odgovor(400, ['ok' => false, 'greska' => 'Neispravan zahtjev.']);
}

$clanica = (int)($in['clanica_id'] ?? 0);
$grupa = (int)($in['grupa_id'] ?? 0);
$datum = (string)($in['datum'] ?? '');
$status = (string)($in['status'] ?? '');
$minute = isset($in['minute']) ? (int)$in['minute'] : null;
$razlog = isset($in['razlog']) ? trim((string)$in['razlog']) : null;

$dt = DateTime::createFromFormat('Y-m-d', $datum);
if (!$dt || $dt->format('Y-m-d') !== $datum) {
    odgovor(400, ['ok' => false, 'greska' => 'Neispravan datum.']);
}
if ($datum > date('Y-m-d')) {
    odgovor(422, ['ok' => false, 'greska' => 'Dolasci se ne mogu bilježiti unaprijed.']);
}
if ($datum < date('Y-m-d', strtotime('-14 days'))) {
    odgovor(422, ['ok' => false, 'greska' => 'Dolazak se može ispraviti do 14 dana unatrag.']);
}
if (!smije_grupu($k, $grupa)) {
    odgovor(403, ['ok' => false, 'greska' => 'Nemaš pristup ovoj grupi.']);
}
if (!in_array($status, ['', 'dosla', 'kasni', 'rano', 'nije'], true)) {
    odgovor(400, ['ok' => false, 'greska' => 'Nepoznat status.']);
}
if ($status === 'kasni' && ($minute === null || $minute < 1 || $minute > 120)) {
    odgovor(422, ['ok' => false, 'greska' => 'Upiši koliko minuta je kasnila (1–120).']);
}
if ($status === 'rano') {
    if ($razlog === null || $razlog === '') {
        odgovor(422, ['ok' => false, 'greska' => 'Razlog odlaska je obavezan.']);
    }
    $razlog = mb_substr($razlog, 0, 200);
}

$pdo = db();
$st = $pdo->prepare('SELECT 1 FROM clanice c JOIN clanice_grupe cg ON cg.clanica_id = c.id WHERE c.id = ? AND cg.grupa_id = ? AND c.aktivna = 1');
$st->execute([$clanica, $grupa]);
if (!$st->fetchColumn()) {
    odgovor(404, ['ok' => false, 'greska' => 'Igračica nije u ovoj grupi.']);
}

$pdo->beginTransaction();
try {
    if ($status === '') {
        $pdo->prepare('DELETE FROM dolasci WHERE clanica_id = ? AND grupa_id = ? AND datum = ?')->execute([$clanica, $grupa, $datum]);
    } else {
        $m = $status === 'kasni' ? $minute : null;
        $r = $status === 'rano' ? $razlog : null;
        $sad = date('Y-m-d H:i:s');
        $ima = $pdo->prepare('SELECT 1 FROM dolasci WHERE clanica_id = ? AND grupa_id = ? AND datum = ?');
        $ima->execute([$clanica, $grupa, $datum]);
        if ($ima->fetchColumn()) {
            $pdo->prepare('UPDATE dolasci SET status = ?, minute_kasnjenja = ?, razlog = ?, zabiljezio_id = ?, azurirano = ? WHERE clanica_id = ? AND grupa_id = ? AND datum = ?')
                ->execute([$status, $m, $r, $k['id'], $sad, $clanica, $grupa, $datum]);
        } else {
            $pdo->prepare('INSERT INTO dolasci (clanica_id, grupa_id, datum, status, minute_kasnjenja, razlog, zabiljezio_id, azurirano) VALUES (?,?,?,?,?,?,?,?)')
                ->execute([$clanica, $grupa, $datum, $status, $m, $r, $k['id'], $sad]);
        }
    }
    // Falcoini za dolazak: jednom po treningu; ispravak u izostanak ih oduzima.
    $kljuc = $clanica . '|' . $grupa . '|' . $datum;
    $pr = array_column(flc_pravila($pdo), 'iznos', 'kljuc');
    $nagrada = in_array($status, ['dosla', 'rano'], true) ? (float)($pr['trening'] ?? 0.05) : ($status === 'kasni' ? (float)($pr['trening_kasnjenje'] ?? 0.02) : 0.0);
    $st = $pdo->prepare("SELECT COALESCE(SUM(iznos),0) FROM falcoini WHERE clanica_id = ? AND izvor = 'trening' AND izvor_kljuc = ?");
    $st->execute([$clanica, $kljuc]);
    $dosad = round((float)$st->fetchColumn(), 2);
    $razl = round($nagrada - $dosad, 2);
    if (abs($razl) > 0.004) {
        $pdo->prepare('INSERT INTO falcoini (clanica_id, iznos, razlog, izvor, izvor_kljuc, kreirano) VALUES (?,?,?,?,?,?)')
            ->execute([$clanica, $razl, $razl > 0 ? 'Dolazak na trening ' . date('d.m.', strtotime($datum)) : 'Ispravak dolaska ' . date('d.m.', strtotime($datum)), 'trening', $kljuc, date('Y-m-d H:i:s')]);
    }
    $pdo->commit();
} catch (Throwable $ex) {
    $pdo->rollBack();
    odgovor(500, ['ok' => false, 'greska' => 'Spremanje nije uspjelo.']);
}

odgovor(200, ['ok' => true]);
