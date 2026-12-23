<?php
declare(strict_types=1);
/** QR za dolazak: kod vrijedi QR_TRAJANJE sekundi (trenutni i prethodni prozor), potpisan je tajnom poslužitelja. */
const QR_TRAJANJE = 30;

function qr_tajna(): string
{
    $t = (string)cfg('qr_tajna', '');
    return $t !== '' ? $t : hash('sha256', (string)cfg('db_pass', '') . (string)cfg('db_name', '') . (string)cfg('db_dsn', '') . 'soko-qr');
}

function qr_token(int $terminId, ?int $prozor = null): string
{
    $w = $prozor ?? intdiv(time(), QR_TRAJANJE);
    return 'SQR1.' . $terminId . '.' . $w . '.' . substr(hash_hmac('sha256', $terminId . '.' . $w, qr_tajna()), 0, 16);
}

/** Vraća id termina ako je kod ispravan i svjež, inače null. */
function qr_provjeri(string $token): ?int
{
    $d = explode('.', trim($token));
    if (count($d) !== 4 || $d[0] !== 'SQR1' || !ctype_digit($d[1]) || !ctype_digit($d[2])) { return null; }
    $id = (int)$d[1]; $w = (int)$d[2];
    $sad = intdiv(time(), QR_TRAJANJE);
    if ($w > $sad || $w < $sad - 1) { return null; }
    return hash_equals(qr_token($id, $w), trim($token)) ? $id : null;
}
