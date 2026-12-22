<?php
// Kopiraj u soko-config.php i stavi ga JEDNU razinu iznad mape poddomene:
//   /home4/bluerder/soko-config.php       (mapa poddomene je /home4/bluerder/soko.zkkfalcons.hr)
// Tako lozinka baze nikad nije dostupna preko weba.
return [
    'db_host' => 'localhost',
    'db_name' => 'bluerder_soko',        // ime baze kako ga pokazuje cPanel (s prefiksom)
    'db_user' => 'bluerder_soko',        // korisnik baze
    'db_pass' => 'OVDJE-LOZINKA-BAZE',   // upiši ti, ne šalji je nikome
    'setup_key' => 'IZMISLI-DUGACKI-NASUMICNI-NIZ-OD-BAREM-16-ZNAKOVA',
    // Mailovi: pošiljatelj no-reply. Zadani prijenos je poslužiteljski mail() (bez lozinke).
    // 'mail_od' => 'no-reply@zkkfalcons.hr',
    // 'mail_transport' => 'mail',          // 'mail' | 'smtp' | 'log'
    // za SMTP: 'smtp_host' => 'mail.zkkfalcons.hr', 'smtp_port' => 465, 'smtp_user' => 'no-reply@zkkfalcons.hr', 'smtp_pass' => '...',
];
