# SOKO backend (prvi sloj)

Čisti PHP 8.3 + MySQL. Prijava osoblja, početna trenera, bilježenje dolazaka.

## Postavljanje (staging: soko.zkkfalcons.hr)
1. Sadržaj ovog zipa raspakiraj u `/home4/bluerder/soko.zkkfalcons.hr/` (File Manager → Upload → Extract).
2. U `/home4/bluerder/` (jednu razinu IZNAD mape poddomene) napravi `soko-config.php` prema `config.sample.php`.
   Upiši ime baze, korisnika, lozinku baze i `setup_key` (izmisli niz od 16+ znakova).
3. Otvori `https://soko.zkkfalcons.hr/setup.php`, upiši ključ i podatke svog računa (lozinku biraš ti).
4. **Obriši `setup.php`** s poslužitelja.
5. Prijava: `https://soko.zkkfalcons.hr/login.php`.

Testni podaci (Testna grupa, 6 izmišljenih igračica, trening svaki dan) dodaju se kvačicom u setupu.
Stvarni podaci članova se NE unose dok se ne riješi hosting u EU i pravni dio.
