// Klikabilni prototip — hash ruta: #uloga-ekran (npr. #trener-dolasci)
const $ = (s, r = document) => r.querySelector(s);
const ini = (ime) => ime.split(' ').map((p) => p[0]).slice(0, 2).join('');
const TODAY = 1; // utorak (indeks u DANI)

const ICON = {
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h14v4"/><path d="M3 7v11a2 2 0 0 0 2 2h16V9H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14.5" r="1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3.5-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2.2.6 4 2.2 4 5.2"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-6 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94M9.9 5.24A9.1 9.1 0 0 1 12 5c6 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12A3 3 0 1 1 9.88 9.88"/><path d="M2 2l20 20"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M10 16V8h5M10 12h4"/>',
  heart: '<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v1M14 20h3M20 18v3"/>',
  news: '<path d="M5 4h11a1 1 0 0 1 1 1v14H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h5"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  finger: '<path d="M12 11v3a8 8 0 0 1-1.5 4.7M7 11a5 5 0 0 1 10 0v2a13 13 0 0 1-1.2 5.4M3.5 9.5A9 9 0 0 1 20.5 9.5M12 15a17 17 0 0 1-1.2 4.7M7 14.5a21 21 0 0 1-.7 4"/>',
  cup: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M7 2v3M11 2v3M15 2v3"/>',
};
const ic = (n, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;
const LOGO = 'assets/falcons-logo.png';
const SEKCIJA_FALCOIN = 'MyFalko'; // naziv kategorije/taba s Falcoinima (valuta ostaje "Falcoin") — mijenja se samo ovdje
const LOZINKA_PRAVILO = 'Lozinka: najmanje 8 znakova, jedno veliko slovo, jedno malo slovo i jedan broj.';
const LOZ_PRAVILA = [['8 znakova ili više', (v) => v.length >= 8], ['Jedno veliko slovo', (v) => /[A-ZČĆŽŠĐ]/.test(v)], ['Jedno malo slovo', (v) => /[a-zčćžšđ]/.test(v)], ['Jedan broj', (v) => /\d/.test(v)]];
// prozor za postavljanje (link iz maila) ili zamjenu lozinke: pravilo se prikazuje samo ovdje
function zaboravljenaMail() {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Postavite novu lozinku za ${APP_NAME}</div>
    <h2>🔑 Zaboravili ste lozinku? 🔑</h2>
    <p>Primili smo zahtjev za novu lozinku za vaš ${APP_NAME} račun. Bez brige, postavite novu u nekoliko sekundi.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-loz="nova" data-zab="1" style="cursor:pointer">Postavi novu lozinku</span></p>
    <p style="font-size:12px;color:#6b7686">(link vrijedi 1 sat)</p>
    <p style="font-size:13px;margin-top:18px">Ako zahtjev niste poslali vi, zanemarite ovaj e-mail. Vaša lozinka ostaje ista.</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function zabSheet() {
  modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">Zaboravljena lozinka</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
    <p class="meta" style="text-align:left;margin-bottom:14px">Upiši e-mail svog računa. Poslat ćemo ti link za postavljanje nove lozinke.</p>
    <div class="field"><label>E-mail</label><input class="input" id="zabMail" type="email" autocomplete="username" value="${state.loginEmail || ''}"></div>
    <small class="err" id="zabErr" style="display:block;min-height:18px"></small>
    <button class="btn red block" data-zabposlji>Pošalji link</button>`);
}
// ---- dodatni mailovi (13.12.): blokada prijave, promjena e-maila, odbijen/istekao zahtjev igračice ----
function blokadaMail() {
  const d = new Date(), z = (n) => String(n).padStart(2, '0');
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Netko je pokušao ući u vaš ${APP_NAME} račun</div>
    <h2>🛡️ Pokušaj prijave u vaš račun 🛡️</h2>
    <p>${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()}. u ${z(d.getHours())}:${z(d.getMinutes())} zabilježeno je 5 pogrešnih lozinki zaredom pri prijavi u vaš ${APP_NAME} račun.</p>
    <p>Zbog sigurnosti je prijava privremeno blokirana na <b>20 minuta</b>.</p>
    <p>Ako ste to bili vi, pričekajte pa pokušajte ponovno. Ako ste zaboravili lozinku, možete postaviti novu.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-loz="nova" data-zab="1" style="cursor:pointer">Postavi novu lozinku</span></p>
    <p style="background:#fdeeee;border:1px solid #f0c6c6;color:#7a1f1f;border-radius:8px;padding:12px 14px;margin:18px 0 0">Ako niste vi, preporučujemo da lozinku odmah promijenite i javite nam se na <b>info@zkkfalcons.hr</b>.</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function emailNoviMail(novi) {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Potvrdite novi e-mail za ${APP_NAME}</div>
    <h2>✉️ Potvrdite novi e-mail ✉️</h2>
    <p>Klub je e-mail vašeg ${APP_NAME} računa promijenio na <b>${novi}</b>.</p>
    <p>Potvrdite da je ovo vaša adresa i da je želite koristiti za prijavu i obavijesti.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-emailpotvrdi style="cursor:pointer">Potvrdi e-mail</span></p>
    <p style="font-size:12px;color:#6b7686">(link vrijedi 7 dana)</p>
    <p style="font-size:13px;margin-top:14px">Dok ne potvrdite, prijavljujete se starom adresom. Ako ne prepoznajete ovu promjenu, zanemarite ovaj e-mail.</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function emailStariMail(stari, novi) {
  const mask = (x) => { const [a, b] = x.split('@'); return a[0] + '***@' + b; };
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: E-mail vašeg ${APP_NAME} računa je promijenjen</div>
    <h2>🔔 E-mail računa je promijenjen 🔔</h2>
    <p>E-mail vašeg ${APP_NAME} računa promijenjen je s <b>${stari}</b> na <b>${mask(novi)}</b>.</p>
    <p>Ako ste to tražili od kluba, ne trebate ništa poduzeti.</p>
    <p style="background:#fdeeee;border:1px solid #f0c6c6;color:#7a1f1f;border-radius:8px;padding:12px 14px;margin:18px 0 0">Ako niste vi, odmah nam se javite na <b>info@zkkfalcons.hr</b>.</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function igrOdbijenoMail(p, istekao) {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Tvoj zahtjev za ${APP_NAME} račun nije potvrđen</div>
    <h2>${istekao ? '⏳ Zahtjev je istekao ⏳' : 'Zahtjev nije potvrđen'}</h2>
    <p>${istekao ? 'Tvoj roditelj nije na vrijeme potvrdio tvoj zahtjev za vlastiti račun, pa je zahtjev istekao.' : 'Tvoj roditelj nije potvrdio tvoj zahtjev za vlastiti račun.'}</p>
    <p>Razgovaraj s roditeljem, a zatim možeš poslati novi zahtjev. Do tada sve pratiš preko računa svog roditelja.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-go="start-login" style="cursor:pointer">Pošalji novi zahtjev</span></p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function lozPromijenjenaMail() {
  const d = new Date(), z = (n) => String(n).padStart(2, '0');
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Lozinka za ${APP_NAME} je promijenjena</div>
    <h2>🔒 Lozinka je promijenjena 🔒</h2>
    <p>Lozinka za vaš ${APP_NAME} račun promijenjena je ${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()}. u ${z(d.getHours())}:${z(d.getMinutes())}.</p>
    <p>Ako ste to bili vi, ne trebate ništa poduzeti.</p>
    <p style="background:#fdeeee;border:1px solid #f0c6c6;color:#7a1f1f;border-radius:8px;padding:12px 14px;margin:18px 0 0">Ako niste vi, odmah nam se javite na <b>info@zkkfalcons.hr</b>.</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
const lozPromijenjenaModal = () => `${lozPromijenjenaMail()}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`;
function lozSheet(mod) {
  const zam = mod === 'zamjena'; state.lozMod = mod;
  const pw = (n, l, ac) => `<div class="field" style="margin-bottom:12px"><label>${l}</label><div class="pw"><input class="input" name="${n}" type="password" autocomplete="${ac}"><button type="button" class="eye" data-eye aria-label="Prikaži lozinku">${ic('eye', 20)}</button></div></div>`;
  modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">${zam ? 'Promjena lozinke' : 'Postavi lozinku'}</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
    <form id="lozForm" novalidate>${zam ? pw('stara', 'Trenutna lozinka', 'current-password') : '<p class="meta" style="text-align:left;margin-bottom:14px">Odaberi lozinku kojom ćeš se prijavljivati u aplikaciju.</p>'}
    ${pw('nova', 'Nova lozinka', 'new-password')}
    ${pw('nova2', 'Ponovi novu lozinku', 'new-password')}
    <ul class="loz-pravila">${LOZ_PRAVILA.map((r, i) => `<li data-lr="${i}">${r[0]}</li>`).join('')}<li data-lr="same">Obje lozinke su iste</li></ul>
    <button class="btn block" data-lozspremi disabled>Spremi lozinku</button></form>`);
}
const APP_VERZIJA = '2026-12-22.441'; // povećati pri svakoj objavi (mora se poklapati s verzija.json)
const APP_NAME = 'SOKO'; // radni naziv aplikacije — mijenja se samo ovdje
const BLUERIDER = 'assets/bluerider-lockup-light.svg';
const EMBLEM = 'assets/falcons-emblem.svg';
const badge = (cls = '') => `<div class="logo-badge ${cls}"><img src="${EMBLEM}" alt="ŽKK Falcons Zagreb"></div>`;
const FOTO = 'assets/primjer-igracica-kvadrat.png'; // u pravoj aplikaciji: fotografija svake igračice
const FALKO = 'assets/falko-avatar.jpg'; // zadana slika za članice bez učitane fotografije
const fotoIgr = (p) => (typeof state !== 'undefined' && state.fotoIgr && state.fotoIgr[p.id]) || (p.foto ? FOTO : null);
const av = (p, cls = '') => fotoIgr(p)
  ? `<div class="avatar ${cls} photo"><img src="${fotoIgr(p)}" alt="${p.ime}"></div>`
  : `<div class="avatar ${cls} photo falko"><img src="${FALKO}" alt="Falko"></div>`; // bez učitane fotografije: maskota Falko
const chip = (t, c = '') => `<span class="chip ${c}">${t}</span>`;
const clan = (k, p) => p && izuzCist(p) ? chip('Izuzeta', 'navy') : chip(CLANARINA[k].label, CLANARINA[k].cls);
/* točkica članarine: zeleno plaćeno / žuto čeka uplatu (dospijeće kraj mjeseca) / crveno dugovanje; hover = detalji */
const CLAN_IZNOS = 55;
const clanDetalj = (p) => p.clanarina === 'late'
  ? { naslov: 'Dugovanje', redci: [['Neplaćeno', 'Listopad, Studeni 2026.'], ['Iznos', fmt(2 * CLAN_IZNOS) + ' €'], ['Kasni', 'od 31.10.2026.']] }
  : p.clanarina === 'due' ? { naslov: 'Čeka uplatu', redci: [['Mjesec', 'Prosinac 2026.'], ['Iznos', fmt(CLAN_IZNOS) + ' €'], ['Dospijeva', '31.12.2026.']] }
  : { naslov: 'Plaćeno', redci: [['Zadnja uplata', 'Prosinac 2026.'], ['Dugovanja', 'nema']] };
const clDug = (p) => p.clanarina === 'ok' ? 0 : (p.clanarina === 'late' ? 2 * CLAN_IZNOS : 0) + (uplJeIzr(p.id) ? uplIznosP(p) : 0); // dug: kasneći mjeseci + tekući mjesec ako je račun izdan
const clanDot = (p) => { const k = p.clanarina, d = clanDetalj(p), c = { ok: 'ok', due: 'warn', late: 'danger' }[k];
  return `<span class="cdot ${c}" ${k === 'late' ? 'tabindex="0"' : ''} aria-label="${CLANARINA[k].label}"><i></i>${k === 'late' ? `<span class="cdot-tip"><b>${d.naslov}</b>${d.redci.map(([x, y]) => `<span><em>${x}</em>${y}</span>`).join('')}</span>` : ''}</span>`; };

/* ---------- prijave (javni obrazac -> admin) ---------- */
const GRUPE_PRIJAVA = ['Selekcija', 'Škola košarke – OŠ 1', 'Škola košarke – OŠ 2', 'Škola košarke – OŠ 3'];
const GRUPE_DODJELA = ['U12', 'U14', 'U16', 'SEN', 'Škola košarke – OŠ 1', 'Škola košarke – OŠ 2', 'Škola košarke – OŠ 3'];
const prijave = [
  { id: 101, dat: '24.11.2026.', ime: 'Dora', prezime: 'Šarić', rod: '2014-03-18', adresa: 'Ulica primjera 12', pbr: '10000', mjesto: 'Zagreb', oib: '54321098766', mob: '091 234 5678', spol: 'Ženski', email: 'roditelj.saric@example.com', emailR2: 'otac.saric@example.com', emailIgr: 'dora.saric@example.com', grupa: 'Selekcija', majica: '152', foto: true, status: 'ceka' },
  { id: 102, dat: '23.11.2026.', ime: 'Ema', prezime: 'Kovač', rod: '2016-09-02', adresa: 'Trg primjera 3', pbr: '10020', mjesto: 'Zagreb', oib: '87654321011', mob: '098 111 2233', spol: 'Ženski', email: 'kovac.ema.mama@example.com', grupa: 'Škola košarke – OŠ 1', majica: '128', foto: false, status: 'ceka', dup: true },
  { id: 100, dat: '20.11.2026.', ime: 'Tia', prezime: 'Lončar', rod: '2013-06-11', adresa: 'Cesta primjera 7', pbr: '10010', mjesto: 'Zagreb', oib: '11111111119', mob: '095 555 1212', spol: 'Ženski', email: 'loncar.tia@example.com', rod2email: 'loncar.marko@example.com', grupa: 'Selekcija', majica: '164', foto: true, status: 'odobreno', dodijeljeno: 'U14' },
];
const pending = () => prijave.filter((p) => p.status === 'ceka').length;
const STATUS_P = { roditelj: ['Čeka roditelja', 'navy'], ceka: ['Čeka potvrdu', 'warn'], odobreno: ['Odobreno', 'ok'], odbijeno: ['Odbijeno', 'danger'] };
const fmtDat = (iso) => iso ? iso.split('-').reverse().join('.') + '.' : '';
function oibOk(v) {
  if (!/^\d{11}$/.test(v)) return false;
  let a = 10;
  for (let i = 0; i < 10; i++) { a = (a + +v[i]) % 10; if (a === 0) a = 10; a = (a * 2) % 11; }
  const k = 11 - a === 10 ? 0 : 11 - a;
  return k === +v[10];
}
const MAJICE = ['116', '128', '140', '152', '164', 'XS', 'S', 'M', 'L', 'XL'];
const SAMPLE = { ime: 'Mila', prezime: 'Pavić', rod: '2014-05-20', adresa: 'Ulica primjera 5', pbr: '10000', mjesto: 'Zagreb', oib: '12345678903', mob: '091 000 1111', spol: 'Ženski', email: 'roditelj@example.com', grupa: 'Selekcija', majica: '152' };

function field(name, label, o = {}) {
  const { type = 'text', ph = 'obavezno', extra = '', opts } = o;
  const input = opts
    ? `<select class="input" name="${name}">${o.empty ? `<option value="">${o.empty}</option>` : ''}${opts.map((x) => `<option>${x}</option>`).join('')}</select>`
    : `<input class="input" name="${name}" type="${type}" placeholder="${ph}" ${extra}>`;
  return `<div class="field" data-field="${name}"><label>${label}</label>${input}<small class="err"></small></div>`;
}
function primljenoMail(p) {
  const dr = p.tip === 'r2';
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Zaprimili smo prijavu za ${p.ime} ${p.prezime}</div>
    <h2>🏀 Zaprimili smo vašu prijavu u ŽKK Falcons! 🏀</h2>
    <p>Hvala što ${dr ? 'ste se javili kao roditelj' : 'ste prijavili'} djevojčicu <b>${p.ime} ${p.prezime}</b> u ŽKK Falcons.</p>
    ${p.postojeci ? `<p>Klub pregledava prijavu. Djevojčica se dodaje na vaš postojeći račun, a obavijest stiže e-mailom. Lozinka ostaje ista.</p>` : `<p>Molimo vas pričekajte potvrdu kluba kako biste postavili svoju lozinku.</p>
    <p><b>Dok čekate, instalirajte ${APP_NAME} klupsku aplikaciju na svoj uređaj.</b></p>
    <p style="margin:20px 0 6px"><span class="mail-btn" data-statusmail="${p.id || ''}" style="cursor:pointer">Instaliraj ${APP_NAME}</span></p>`}
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja, kao i ako niste vi podnijeli ovu prijavu, pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function mailPreview(p) {
  if (p.postojeci) return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><h2>🏀 ${p.ime} je dodana na vaš račun 🏀</h2>
    <p>Klub je potvrdio prijavu za djevojčicu <b>${p.ime} ${p.prezime}</b>${p.dodijeljeno ? `, raspoređenu u grupu <b>${p.dodijeljeno}</b>` : ''}.</p>
    <p>Prijavite se postojećom lozinkom: u aplikaciji sada vidite oba profila.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-go="start-login" style="cursor:pointer">Otvori ${APP_NAME}</span></p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
  const glava = `<div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>`;
  const ig = p.tip === 'igr';
  return `<div class="mail">${glava}
    <div class="mail-body" style="text-align:center"><h2>✅ Prijava je potvrđena ✅</h2>
    <p>${ig ? `Tvoj račun u ${APP_NAME} app-u je kreiran te je vrijeme da postaviš svoju lozinku.` : `Vaš račun u ${APP_NAME} app-u je kreiran te je vrijeme da postavite svoju lozinku.`}</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-loz="nova" style="cursor:pointer">Postavi lozinku</span></p>
    <p style="font-size:12px;color:#6b7686">(link vrijedi 7 dana)</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function roditeljIgrMail(p) {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: ${p.ime} želi vlastiti ${APP_NAME} račun</div>
    <h2>🏀 ${p.ime} želi vlastiti račun 🏀</h2>
    <p><b>${p.ime} ${p.prezime}</b> zatražila je vlastiti račun u ${APP_NAME} app-u.</p>
    <p>Sa svojim računom sama javlja dolaske, prati raspored i sudjeluje u tjednim izazovima, skuplja Falcoine u MyFalku, te izabire želje iz klupskog Ormara. Vi i dalje vidite sve i dobivate sve obavijesti.</p>
    <p style="font-size:13px;color:#6b7686">E-mail za njezin račun: <b>${p.email}</b></p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-igrrodok="${p.id}" style="cursor:pointer">Potvrdi zahtjev</span></p>
    <p style="margin:0 0 8px"><span class="mail-btn" data-igrrodno="${p.id}" style="cursor:pointer;background:#fff;color:#C04848;border:2px solid #C04848">Odbij</span></p>
    <p style="font-size:12px;color:#6b7686">(zahtjev vrijedi 7 dana)</p>
    <p style="font-size:13px;margin-top:14px">Potvrdite li, zahtjev stiže klubu na odobrenje. Ako ne prepoznajete zahtjev, odbijte ga.</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function fanPotvrdaMail(ime, em) {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Potvrdi svoj e-mail</div>
    <h2>✉️ Potvrdi svoj e-mail ✉️</h2>
    <p>Bok${ime ? ', <b>' + ime + '</b>' : ''}! Još samo jedan korak do tvog ${APP_NAME} računa prijatelja kluba.</p>
    <p>Potvrdi da je ovo tvoja e-mail adresa.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-fanpotvrdi="${em}" style="cursor:pointer">Potvrdi e-mail</span></p>
    <p style="font-size:12px;color:#6b7686">(link vrijedi 24 sata)</p>
    <p style="font-size:13px;margin-top:14px">Ako registracija nije tvoja, zanemari ovaj e-mail.</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function fanPodsjetnikMail(ime, em) {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Tvoj ${APP_NAME} račun čeka potvrdu e-maila</div>
    <h2>⏳ Još samo potvrdi e-mail ⏳</h2>
    <p>Bok${ime ? ', <b>' + ime + '</b>' : ''}! Prošlo je nekoliko dana, a tvoj ${APP_NAME} račun prijatelja kluba još čeka potvrdu e-maila.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-fanpotvrdi="${em}" style="cursor:pointer">Potvrdi e-mail</span></p>
    <p style="font-size:12px;color:#6b7686">(link vrijedi još 4 dana)</p>
    <p style="font-size:13px;margin-top:14px">Ako ne potvrdiš, račun ćemo za 4 dana obrisati. Ako registracija nije tvoja, zanemari ovaj e-mail.</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function fanIstekloMail(ime) {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Tvoja ${APP_NAME} registracija je istekla</div>
    <h2>🗑️ Registracija je istekla 🗑️</h2>
    <p>Bok${ime ? ', <b>' + ime + '</b>' : ''}! Nismo dobili potvrdu e-maila u 7 dana, pa smo nepotvrđeni račun prijatelja kluba obrisali, zajedno sa svim podacima koje si upisao.</p>
    <p>Ako i dalje želiš pratiti klub, možeš se ponovno registrirati kad god želiš.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-go="start-login" style="cursor:pointer">Registriraj se ponovno</span></p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function fanMail(ime) {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Hvala što nas pratiš!</div>
    <h2>⭐ Hvala što nas pratiš! ⭐</h2>
    <p>Bok${ime ? ', <b>' + ime + '</b>' : ''}! Tvoj ${APP_NAME} račun prijatelja kluba je spreman.</p>
    <p>Prati novosti i rezultate ŽKK Falcons Zagreb, pogledaj kalendar utakmica, podrži klub donacijom i/ili naruči nešto iz klupskog Ormara.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-go="start-login" style="cursor:pointer">Otvori ${APP_NAME}</span></p>
    <div style="border-top:1px solid #e3e8f0;margin:22px 0 0;padding-top:18px"><h3 style="margin:0 0 8px;font-size:16px">Dodaj ${APP_NAME} na svoj mobitel</h3>
    <p style="font-size:13px;margin:0 0 10px">Da ti aplikacija bude pri ruci, dodaj je na početni zaslon.</p>
    <p style="font-size:13px;margin:0 0 6px"><b>Android</b><br>Otvori aplikaciju u Chromeu ili drugom pregledniku (npr. Samsung Internet), u izborniku ⋮ odaberi <b>Instaliraj aplikaciju</b> ili <b>Dodaj na početni zaslon</b>.</p>
    <p style="font-size:13px;margin:0"><b>iPhone</b><br>Otvori aplikaciju u <b>Safariju</b>, dodirni gumb Dijeli pa <b>Dodaj na početni zaslon</b>.</p></div>
    <p style="font-size:13px;margin-top:14px">Ako registracija nije tvoja, javi nam se na <b>info@zkkfalcons.hr</b>.</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
const odbijenoPrimatelji = (p) => (p.tip === 'igr' && p.mlada && p.roditelji && p.roditelji.length) ? p.roditelji.join(', ') : p.email;
function odbijenoMail(p) {
  const ig = p.tip === 'igr' && !p.mlada;
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><h2>${ig ? 'Tvoja' : 'Vaša'} prijava je odbijena!</h2>
    <p style="margin:0 0 6px"><b>Razlog odbijanja:</b></p>
    <div style="background:#fdeeee;border:1px solid #f0c6c6;color:#7a1f1f;border-radius:8px;padding:12px 14px;margin:0 0 18px">${p.razlog}</div>
    <p>${ig ? 'Ako misliš da ovaj razlog nije u redu, javi nam se prvo na' : 'Ukoliko mislite da ovaj razlog nije u redu, javite nam se prvo na'} <b>info@zkkfalcons.hr</b></p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function dobrodoslicaMail(p) {
  const pismo = !p.tip && !p.postojeci;
  const ig = p.tip === 'igr';
  const naslov = ig ? '🏀 Dobrodošla u Falcons obitelji! 🏀' : `🏀 ${p.ime} je dio Falcons obitelji! 🏀`;
  const uvod = ig
    ? `Lozinka je postavljena i tvoj je račun spreman. Drago nam je što si dio ŽKK Falcons Zagreb${p.dodijeljeno ? `, u grupi <b>${p.dodijeljeno}</b>` : ''}.`
    : `Lozinka je postavljena i račun je spreman. Veselimo se što <b>${p.ime}</b> od sada trenira i raste s nama u ŽKK Falcons Zagreb${p.dodijeljeno ? `, u grupi <b>${p.dodijeljeno}</b>` : ''}.`;
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body"><h2>${naslov}</h2>
    <p>${uvod}</p>
    ${pismo ? `<div style="margin:22px 0 4px;padding:18px 16px;border:1px solid #dde3ea;border-radius:12px;background:#f7f8fb;text-align:left;font-size:13px;line-height:1.55">
      <div style="text-align:center;font-weight:800;color:#C04848;letter-spacing:.5px">#zbognjih</div>
      <p style="text-align:center;font-weight:700;margin:8px 0 12px">Mi smo otvorili klub zbog njih.<br>A Vama veliko HVALA što vjerujete u nas!</p>
      <p style="margin:0 0 8px"><b>Dragi roditelji,</b></p>
      <p style="margin:0 0 8px">Iznimno nam je drago poželjeti Vam dobrodošlicu u našu Falcons obitelj.</p>
      <p style="margin:0 0 8px">Popunjavanjem upisnice pristali ste da vaše dijete bude članom ženskog košarkaškog kluba Falcons Zagreb. Samim time njihova košarkaška pustolovina tek počinje, a ono što ćemo im svakako pružiti na tom putu jest puno smijeha, suza radosnica, novih prijateljstava i putovanja.</p>
      <p style="margin:0 0 8px">Hvala Vam na ukazanom povjerenju!</p>
      <p style="margin:0 0 12px">U nadi da ćemo ostaviti trag u njihovom odrastanju, šaljemo Vam sportski pozdrav.</p>
      <p style="margin:0"><b>Mislav Kokotović</b><br>Predsjednik ŽKK Falcons Zagreb</p></div>` : ''}
    <p style="text-align:center;margin:22px 0 6px"><span class="mail-btn" data-go="start-login" style="cursor:pointer">Otvori ${APP_NAME}</span></p>
    <p style="font-size:12px;color:#6b7686;margin-top:18px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}

const MAIL_TXT_ZAD = {
  nova: { predmet: 'Članarina za {mjesec} {godina}. – {ime1}', ikona: '🧾', naslov: 'Članarina za {mjesec}', uvod: 'Uplatnica za članarinu za <b>{ime}</b> je spremna. Dospijeva {rok}', kraj: 'Svi podaci za uplatu su i u aplikaciji, u dijelu Članarina, a u privitku ovog e-maila je uplatnica u PDF-u.' },
  dug: { predmet: 'Neplaćena članarina – {ime1}', ikona: '⏰', naslov: 'Neplaćena članarina', uvod: 'Za <b>{ime}</b> nismo zaprimili uplatu članarine za sljedeće mjesece (ukupno <b>EUR {ukupno}</b>). Uz svaki mjesec je njegova uplatnica s 2D barkodom.', kraj: 'Ako ste članarinu u međuvremenu uplatili, zanemarite ovaj e-mail. Podaci su i u aplikaciji, u dijelu Članarina.' },
};
const MAIL_TXT = { nova: { ...MAIL_TXT_ZAD.nova }, dug: { ...MAIL_TXT_ZAD.dug } };
const mailTxt = (k, p, extra) => { const t = MAIL_TXT[k], v = { ime: p.ime, ime1: p.ime.split(' ')[0], mjesec: UPL_MJ.naziv, godina: UPL_MJ.god, rok: UPL_MJ.rok, ...extra };
  const ob = (x) => String(x).replace(/\{(\w+)\}/g, (m, a) => (a in v ? v[a] : m)); return { predmet: ob(t.predmet), ikona: t.ikona, naslov: ob(t.naslov), uvod: ob(t.uvod), kraj: ob(t.kraj) }; };
function uplatnicaMail(p) {
  const T = mailTxt('nova', p);
  const u = uplPodaci({ ...p, roditelj: p.roditelj }, uplIznosP(p));
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: ${T.predmet}</div>
    <h2>${T.ikona} ${T.naslov} ${T.ikona}</h2>
    <p>${T.uvod}</p>
    <table style="margin:14px auto;text-align:left;font-size:14px;border-collapse:collapse"><tr><td style="padding:4px 12px;color:#6b7686">Iznos</td><td><b>EUR ${fmt(u.iznos)}</b></td></tr><tr><td style="padding:4px 12px;color:#6b7686">Primatelj</td><td><b>${KLUB_PODACI.naziv}</b></td></tr><tr><td style="padding:4px 12px;color:#6b7686">IBAN</td><td><b>${KLUB_PODACI.iban}</b></td></tr><tr><td style="padding:4px 12px;color:#6b7686">Model i poziv na broj</td><td><b>${u.model} ${u.poziv}</b></td></tr><tr><td style="padding:4px 12px;color:#6b7686">Opis plaćanja</td><td><b>${u.opis}</b></td></tr></table>
    <div style="margin:14px auto;max-width:260px"><div style="font-size:12px;color:#6b7686;margin-bottom:6px">2D barkod za uplatu</div><div class="mail-bc" style="background:#fff;border:1px solid #e3e8ef;border-radius:10px;padding:10px;line-height:0">${uplBarkod(u)}</div><div style="font-size:11px;color:#6b7686;margin-top:6px;line-height:1.4">Skeniraj ga u aplikaciji svoje banke i uplata se popuni sama.</div></div>
    <p>${T.kraj}</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-go="start-login" style="cursor:pointer">Otvori ${APP_NAME}</span></p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
const DUG_MJ = [[10, 'Listopad', 2026, '31.10.2026.'], [11, 'Studeni', 2026, '30.11.2026.']]; // neplaćeni prethodni mjeseci (primjer)
function dugovanjeMail(p) {
  const iz = uplIznosP(p), T = mailTxt('dug', p, { ukupno: fmt(iz * DUG_MJ.length) }), blok = DUG_MJ.map(([m, n, g, rok]) => { const u = { ...uplPodaci(p, iz), poziv: `${p.sifra}-${g}-${String(m).padStart(2, '0')}`, opis: `Članarina za ${n}  Dospijeće: ${rok}` };
    return `<div style="border:1px solid #e3e8ef;border-radius:12px;padding:12px;margin:12px 0;text-align:left"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><b>${n} ${g}.</b><span style="color:#C04848;font-weight:700">dospjelo ${rok}</span></div>
      <table style="font-size:13px;border-collapse:collapse"><tr><td style="padding:2px 10px 2px 0;color:#6b7686">Iznos</td><td><b>EUR ${fmt(u.iznos)}</b></td></tr><tr><td style="padding:2px 10px 2px 0;color:#6b7686">Model i poziv na broj</td><td><b>${u.model} ${u.poziv}</b></td></tr><tr><td style="padding:2px 10px 2px 0;color:#6b7686">Opis plaćanja</td><td><b>${u.opis}</b></td></tr></table>
      <div style="margin:10px auto 0;max-width:240px;background:#fff;border:1px solid #e3e8ef;border-radius:10px;padding:8px;line-height:0">${uplBarkod(u)}</div></div>`; }).join('');
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: ${T.predmet}</div>
    <h2>${T.ikona} ${T.naslov} ${T.ikona}</h2>
    <p>${T.uvod}</p>
    ${blok}
    <p>${T.kraj}</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-go="start-login" style="cursor:pointer">Otvori ${APP_NAME}</span></p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function uplNezMail(p, tko, datum) {
  const ime1 = p.ime.split(' ')[0];
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Uplata nije zaprimljena – ${ime1}</div>
    <h2>⏰ Uplata nije zaprimljena ⏰</h2>
    <p>Uplatu članarine za <b>${p.ime}</b> (${UPL_MJ.naziv} ${UPL_MJ.god}.), koju je ${datum} ${spolTxt(tko, 'javio', 'javila')} <b>${tko}</b>, nismo zaprimili na izvodu banke u ${UPL_JAV_DANA} dana.</p>
    <p>Uplatnica je ponovno otvorena u aplikaciji, u dijelu Članarina. Ako ste uplatu izvršili, javite se klubu na <b>info@zkkfalcons.hr</b>.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-go="start-login" style="cursor:pointer">Otvori ${APP_NAME}</span></p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function podsjetnikMail(poz) {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Vaš ${APP_NAME} račun čeka lozinku</div>
    <h2>⏳ Vaš ${APP_NAME} račun čeka lozinku ⏳</h2>
    <p>Prošlo je nekoliko dana, a lozinka još nije postavljena. Postavite je u nekoliko sekundi i uđite u aplikaciju.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-loz="nova"${poz ? ' data-pozvan="1"' : ''} style="cursor:pointer">Postavi lozinku</span></p>
    <p style="font-size:12px;color:#6b7686">(link vrijedi još ${poz ? 27 : 4} dana)</p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function pozivDoMail() {
  const h = (t) => `<h3 style="margin:22px 0 6px;font-size:16px;text-align:center">${t}</h3>`;
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Dobro došli u ${APP_NAME} app!</div>
    <h2>Dobro došli u ${APP_NAME} app!</h2>
    <div style="text-align:left"><p>Lozinka za vaš ${APP_NAME} račun je postavljena. Ako to niste bili vi, odmah nam se javite na <b>info@zkkfalcons.hr</b>.</p>
    ${h('Provjerite podatke 👀')}
    <p style="margin:0">Podatke smo prenijeli iz Relaga, ali četiri oka vide više od dva. Zavirite u profil svog djeteta pa nam javite ako nešto ne štima.</p>
    ${h('Što vas očekuje u ' + APP_NAME + ' app-u')}
    <div style="text-align:left"><div style="display:flex;gap:10px;margin-bottom:6px"><span>📅</span><span>Raspored treninga i utakmica, na kojima jednim dodirom označavate dolazak</span></div><div style="display:flex;gap:10px;margin-bottom:6px"><span>💳</span><span>Sve vezano uz članarine</span></div><div style="display:flex;gap:10px;margin-bottom:6px"><span>📄</span><span>Potvrde: o treniranju, liječničke, ispričnice (kada su potrebne)</span></div><div style="display:flex;gap:10px;margin-bottom:6px"><span>🪙</span><span>MyFalko: skupljanje Falcoina za aktivnosti (dolasci, tjedni izazovi) i zamjena za klupske proizvode (roditelj prati, igračica skuplja)</span></div><div style="display:flex;gap:10px;margin-bottom:6px"><span>📣</span><span>Novosti</span></div><div style="display:flex;gap:10px;margin-bottom:6px"><span>🤝</span><span>Popis privilegija naših sponzora</span></div><div style="display:flex;gap:10px;margin-bottom:6px"><span>🛍️</span><span>Klupski webshop Ormar</span></div></div>
    ${h('Kome je ' + APP_NAME + ' namijenjen 🏀')}
    <p style="margin:0 0 8px">👨‍👩‍👧 <b>Roditelji</b> prate sve vezano uz klub i svoje djevojčice te imaju pristup klupskom Ormaru</p>
    <p style="margin:0 0 8px">🏀 <b>Igračice</b> skupljaju Falcoine u MyFalku, javljaju dolaske, prate raspored i imaju pristup klupskom Ormaru</p>
    <p style="margin:0 0 8px">📋 <b>Treneri</b> objavljuju obavijesti, označavaju dolaske na treninge i upisuju rezultate</p>
    <p style="margin:0 0 14px">⭐ <b>Prijatelji kluba</b> prate novosti i rezultate kluba, doniraju i imaju pristup klupskom Ormaru</p>
    <p style="margin:0">📲 ${APP_NAME} je za sve, zato pozovite sve da nam se pridruže, svatko u svojoj ulozi. Kod nas "pozovi obitelj" nije prijetnja, nego preporuka. 😉</p></div>
    <p style="margin:24px 0 6px"><span class="mail-btn" data-go="start-login" style="cursor:pointer">Otvori ${APP_NAME}</span></p>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
function pozivMail() {
  return `<div class="mail"><div class="mail-head"><img class="mail-logo" src="assets/soko-logo-light.svg" alt="${APP_NAME}"><span class="mail-pw">Powered by ŽKK Falcons Zagreb</span></div>
    <div class="mail-body" style="text-align:center"><div style="font-size:12px;color:#6b7686;margin-bottom:10px">Predmet: Prelazimo na ${APP_NAME} app!</div>
    <h2>Prelazimo na ${APP_NAME} app!</h2>
    <p>ŽKK Falcons od sada ima novu klupsku aplikaciju <b>${APP_NAME}</b>, koja zamjenjuje Relago i E-portal kluba.</p>
    <p>Vaš račun je spreman, a podaci o djetetu preneseni.</p>
    <p style="margin:22px 0 8px"><span class="mail-btn" data-loz="nova" data-pozvan="1" style="cursor:pointer">Postavi lozinku</span></p>
    <p style="font-size:12px;color:#6b7686">(link vrijedi 30 dana)</p>
    <div style="border-top:1px solid #e3e8f0;margin:22px 0 0;padding-top:18px"><h3 style="margin:0 0 8px;font-size:16px">Dodajte ${APP_NAME} na svoj mobitel</h3>
    <p style="font-size:13px;margin:0 0 10px">Nakon što postavite lozinku, dodajte aplikaciju na početni zaslon da je imate pri ruci.</p>
    <p style="font-size:13px;margin:0 0 6px"><b>Android</b><br>Otvorite aplikaciju u Chromeu ili drugom pregledniku (npr. Samsung Internet), u izborniku ⋮ odaberite <b>Instaliraj aplikaciju</b> ili <b>Dodaj na početni zaslon</b>.</p>
    <p style="font-size:13px;margin:0"><b>iPhone</b><br>Otvorite aplikaciju u <b>Safariju</b>, dodirnite gumb Dijeli pa <b>Dodaj na početni zaslon</b>.</p></div>
    <p style="font-size:12px;color:#6b7686;margin-top:22px">Ovo je automatski e-mail, molimo ne odgovarajte na njega.<br>Za sva pitanja pišite na <b>info@zkkfalcons.hr</b>.</p></div></div>`;
}
const POZ_GRUPE = ['U12', 'U14', 'U16', 'SEN', 'Škola'];
function pozBroj() { const g = state.pozG || POZ_GRUPE; return new Set(PLAYERS.filter((p) => p.grupe.some((x) => g.some((y) => x.startsWith(y)))).map((p) => p.roditelj)).size; }
function pozSheet() {
  const g = state.pozG || (state.pozG = [...POZ_GRUPE]);
  modal(`<div class="stack"><div class="row"><h2 class="grow" style="font-size:var(--fs-lg)">Pošalji pozive roditeljima</h2><button class="btn ghost sm" data-close>✕</button></div>
    <div class="meta">Roditelji koji su do sada bili u Relagu dobivaju e-mail s linkom za postavljanje lozinke. Odaberite grupe.</div>
    <div class="row" style="flex-wrap:wrap;gap:8px">${POZ_GRUPE.map((x) => `<label class="chip ${g.includes(x) ? 'on' : ''}" style="cursor:pointer"><input type="checkbox" class="pozg" value="${x}" ${g.includes(x) ? 'checked' : ''} hidden>${x}</label>`).join('')}</div>
    <div class="meta" id="pozN"><b>${pozBroj()}</b> roditelja će dobiti poziv</div>
    <button class="btn ghost block" data-pozmail>Pogledaj mail</button>
    <button class="btn red block" data-pozposlji>Pošalji pozive</button></div>`);
}
function modal(html) {
  const old = document.querySelector('.modal'); if (old) old.remove();
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="sheet">${html}</div>`; document.body.appendChild(m);
  // mobilni ekrani: prozor ostaje unutar okvira mobitela (ne preko cijelog zaslona), na admin desktopu je preko cijele stranice
  const dev = document.querySelector('.device'); if (dev) { const r = dev.getBoundingClientRect(); m.classList.add('modal-dev'); Object.assign(m.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', right: 'auto', bottom: 'auto', borderRadius: getComputedStyle(dev).borderRadius }); }
}
// publika objave: grupa (Svi / Selekcija / Škola košarke / pojedina grupa) + uloge (roditelj, igračica, trener)
const SELEKCIJA_GRUPE = ['U12', 'U14', 'U16', 'SEN'];
const NOV_MOM = 'Momčad: '; // momčadi su na istoj listi publike kao i trening grupe (npr. odgoda treninga zahvaća više trening grupa jedne momčadi)
const novGrupeSve = () => ['Svi', 'Selekcija', 'Škola košarke', ...SELEKCIJA_GRUPE, ...MOMCADI.map((m) => NOV_MOM + m.naziv)];
const NOV_ULOGE = [['roditelj', 'Roditelji'], ['igracica', 'Igračice'], ['trener', 'Treneri'], ['fan', 'Prijatelji kluba']];
const NOV_GRUPE_ULOGE = { fan: [], roditelj: ['U14'], get igracica() { return igrSen() ? ['SEN'] : ['U14']; }, trener: ['U12', 'U14'] }; // u prototipu: grupe prijavljene osobe
const novGrupaOpis = (g) => ({ Svi: 'Sve grupe', Selekcija: 'Selekcija (U12–SEN)', 'Škola košarke': 'Škole košarke' }[g] || g);
const NOV_MOMC_ULOGE = { fan: [], get roditelj() { return smijeIgrati(PLAYERS[0]).map((m) => m.id); }, get igracica() { return smijeIgrati(igrP()).map((m) => m.id); }, trener: ['u12', 'u13'] }; // u prototipu: momčadi prijavljene osobe (djevojčica po godištu, trener iz Osoblja)
const novGrupaPogodi = (g, grupe, mom = []) => g === 'Svi' || (g.startsWith(NOV_MOM) ? mom.includes((MOMCADI.find((m) => NOV_MOM + m.naziv === g) || {}).id) : false) || (g === 'Škola košarke' ? grupe.some(jeSkolaG) : g === 'Selekcija' ? grupe.some((x) => SELEKCIJA_GRUPE.includes(x)) : grupe.includes(g));
const novUloge = (n) => n.uloge || ['roditelj', 'igracica', 'trener'];
const novPublika = (n) => `${novGrupaOpis(n.grupa)} · ${novUloge(n).length === 3 && !novUloge(n).includes('fan') ? 'roditelji, igračice, treneri' : NOV_ULOGE.filter(([k]) => novUloge(n).includes(k)).map(([, l]) => l.toLowerCase()).join(', ')}`;
/* Push obavijest za novost: dobivaju je SVI u klubu kojima je objava namijenjena (Svi = svi; objava za određenu grupu ili skupinu = samo oni). Šalje se pri objavi, ne pri ispravku. */
const novPrimatelji = (n) => novUloge(n).filter((r) => (r === 'fan' ? n.grupa === 'Svi' : novGrupaPogodi(n.grupa, NOV_GRUPE_ULOGE[r] || [], NOV_MOMC_ULOGE[r] || [])));
const novPush = (n) => { const naslov = n.oznaka === 'Anketa' ? 'Nova anketa' : n.oznaka === 'Rezultat' ? 'Novi rezultat' : 'Nova novost'; const tekst = n.rez ? rezDomGost(n.rez) : n.naslov, nas = n.rez ? `${n.rez.liga.replace(/ liga$/i, '')} · ${n.rez.kolo}. kolo` : naslov; novPrimatelji(n).forEach((r) => { OBAVIJESTI[r] = OBAVIJESTI[r] || []; notify(r, nas, tekst, null, null, n.id); }); };
function novOd(g, uloge) { if (!uloge.includes('roditelj') && !uloge.includes('igracica')) return uloge.includes('trener') ? 3 : 0;
  const mm = MOMCADI.find((m) => NOV_MOM + m.naziv === g);
  const base = mm ? PLAYERS.filter((p) => !p.neaktivna && smijeIgrati(p).includes(mm)).length : g === 'Svi' ? 128 : g === 'Selekcija' ? GROUPS.filter((x) => SELEKCIJA_GRUPE.includes(x.ime)).reduce((a, x) => a + x.cl, 0) : g === 'Škola košarke' ? GROUPS.filter((x) => jeSkolaG(x.ime)).reduce((a, x) => a + x.cl, 0) : (GROUPS.find((x) => x.ime === g) || { cl: 0 }).cl;
  return base + (uloge.includes('trener') ? 3 : 0); }

/* ---------- ankete (objava s pitanjem i odgovorima) ---------- */
const ANKETA_DANAS = '24.11.2026.'; // "današnji dan" u prototipu
const datKljuc = (d) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(d || ''); return m ? m[3] + m[2] + m[1] : ''; };
const anketaRok = (dana) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})\.?$/.exec(ANKETA_DANAS), t = new Date(+m[3], +m[2] - 1, +m[1] + dana); return `${String(t.getDate()).padStart(2, '0')}.${String(t.getMonth() + 1).padStart(2, '0')}.${t.getFullYear()}.`; }; // rok = objava + trajanje (dan, 2 dana, tjedan dana)
const anketaIshod = (n, i) => { if (!anketaZatvorena(n)) return ''; const br = anketaBrojevi(n), mx = Math.max(...br); return mx > 0 && br[i] === mx ? ' win' : ' lose'; }; // nakon isteka: pobjednik (najviše glasova) u boji, ostalo sivo
const anketaZatvorena = (n) => !!n.anketa.rok && datKljuc(n.anketa.rok) < datKljuc(ANKETA_DANAS);
const glasKljuc = (n, ul) => `${n.id}|${ul}`;
const mojGlas = (n, ul = uloga()) => (state.glasovi && state.glasovi[glasKljuc(n, ul)]) || [];
const glasaci = (n) => Object.keys(state.glasovi || {}).filter((k) => k.startsWith(n.id + '|') && state.glasovi[k].length);
const anketaBrojevi = (n) => n.anketa.opcije.map((_, i) => (n.anketa.brojevi[i] || 0) + glasaci(n).filter((k) => state.glasovi[k].includes(i)).length);
const anketaOdg = (n) => n.anketa.odg + glasaci(n).length;
const anketaRokTekst = (a) => (a.rok ? (anketaZatvorena({ anketa: a }) ? `rok istekao ${a.rok}` : `do ${a.rok}`) : 'bez roka');
function anketaHtml(n, ul = uloga()) {
  const a = n.anketa, moj = mojGlas(n, ul), zat = anketaZatvorena(n), br = anketaBrojevi(n), odg = Math.max(1, anketaOdg(n)), vidi = ul === 'trener' || moj.length > 0 || zat; // rezultat: roditelj i igračica tek nakon vlastitog glasa, trener (i admin) uvijek
  return `<div class="news-poll poll" data-poll="${n.id}"><div class="meta poll-info">${a.visestruko ? 'Možeš odabrati više odgovora' : 'Odaberi jedan odgovor'} · ${a.anonimno ? 'anonimno' : 'vidi se tko je odgovorio'} · ${anketaRokTekst(a)}</div>
    ${a.opcije.map((o, i) => `<button type="button" class="poll-opt ${moj.includes(i) ? 'on' : ''}${anketaIshod(n, i)}" data-pollvote="${n.id}|${i}" ${zat ? 'disabled' : ''}>${vidi ? `<i style="width:${Math.round(br[i] / odg * 100)}%"></i>` : ''}<span class="po-t">${moj.includes(i) ? '✓ ' : ''}${o}</span>${vidi ? `<b>${Math.round(br[i] / odg * 100)}%</b>` : ''}</button>`).join('')}
    <div class="meta poll-foot">${zat ? 'Anketa je zatvorena. ' : moj.length ? 'Odgovor je spremljen, možeš ga promijeniti. ' : ''}Odgovorilo ${anketaOdg(n)} od ${n.od}</div></div>`;
}
const GLAS_IME = { roditelj: 'Roditelj (Ana H.)', igracica: 'Ana H.', trener: 'Trener Ivan' };
const IMENA_ANKETA = ['Mia K.', 'Lana B.', 'Petra Š.', 'Iva M.', 'Nika J.', 'Ema T.', 'Tara P.', 'Lea V.', 'Sara D.', 'Dora G.'];
function anketaAdmin(n) {
  const a = n.anketa, br = anketaBrojevi(n), odg = Math.max(1, anketaOdg(n)), zat = anketaZatvorena(n);
  return `<div class="poll admin-poll" style="margin-top:14px"><h3 style="font-size:var(--fs-md);margin-bottom:6px">Rezultati ankete</h3>
    <div class="meta">${a.visestruko ? 'Više odgovora' : 'Jedan odgovor'} · ${a.anonimno ? 'anonimno' : 's imenima'} · ${anketaRokTekst(a)}${zat ? ' · zatvorena' : ''}</div>
    ${a.opcije.map((o, i) => { const imena = glasaci(n).filter((k) => state.glasovi[k].includes(i)).map((k) => GLAS_IME[k.split('|')[1]]).concat(IMENA_ANKETA.slice(i * 3, i * 3 + 3));
      return `<div class="poll-res"><div class="poll-opt ro${anketaIshod(n, i)}"><i style="width:${Math.round(br[i] / odg * 100)}%"></i><span class="po-t">${o}</span><b>${br[i]} (${Math.round(br[i] / odg * 100)}%)</b></div>${a.anonimno ? '' : `<small class="meta">${imena.slice(0, 5).join(', ')}${br[i] > 5 ? ` + još ${br[i] - 5}` : ''}</small>`}</div>`; }).join('')}
    <div class="row spread" style="margin-top:10px"><b>Odgovorilo ${anketaOdg(n)} / ${n.od}</b>${zat ? '' : `<button class="btn ghost sm" data-pollpodsjeti="${n.id}">Podsjeti one koji nisu odgovorili</button>`}</div></div>`;
}
const novBrisi = (id) => { const i = NOVOSTI.findIndex((x) => x.id === id); if (i >= 0) NOVOSTI.splice(i, 1); };
const novZapisForm = (f) => { const d = readForm(f); return { pin: !!d.pin, oznaka: d.oznaka, grupa: d.grupa, uloge: [...f.querySelectorAll('[name=uloga]:checked')].map((x) => x.value), naslov: d.naslov, tekst: d.tekst || '' }; };
function novPuniForm(f, n) {
  const set = (k, v) => { const el = f.querySelector(`[name=${k}]`); if (el && v !== undefined) el.value = v; };
  set('naslov', n.naslov); set('tekst', n.tekst); set('grupa', n.grupa); if (n.oznaka !== 'Anketa') set('oznaka', n.oznaka);
  f.querySelectorAll('[name=uloga]').forEach((c) => { c.checked = novUloge(n).includes(c.value); });
  const p = f.querySelector('[name=pin]'); if (p) p.checked = !!n.pin;
  if (n.anketa) { const w = f.querySelector('#pollOpts'); n.anketa.opcije.forEach((o, i) => { let el = w.children[i]; if (!el) { el = document.createElement('input'); el.className = 'input'; el.name = 'opcija'; el.placeholder = 'Odgovor ' + (i + 1); w.appendChild(el); } el.value = o; });
    set('trajanje', String(n.anketa.trajanje || 2)); f.querySelector('[name=visestruko]').checked = !!n.anketa.visestruko; f.querySelector('[name=anonimno]').checked = !!n.anketa.anonimno; }
  const g = f.querySelector('[name=grupa]'); if (g) g.dispatchEvent(new Event('change', { bubbles: true }));
}
function pollSheet(draft) {
  state.novDraftId = draft ? draft.id : null;
  modal(`<div class="row spread" style="margin-bottom:12px"><h2 style="font-size:var(--fs-xl)">${draft ? 'Uredi skicu ankete' : 'Nova anketa'}</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
    <form id="anketaForm" class="stack" novalidate>
      ${field('naslov', 'Pitanje', { ph: 'npr. Dolazite li na fotografiranje u subotu?' })}
      <div class="field" data-field="tekst"><label>Dodatni opis (neobavezno)</label><textarea class="input" name="tekst" rows="2"></textarea></div>
      <div class="field"><label>Odgovori (2 do 6)</label><div class="poll-opts" id="pollOpts"><input class="input" name="opcija" placeholder="Odgovor 1"><input class="input" name="opcija" placeholder="Odgovor 2"></div>
        <button type="button" class="btn ghost sm" data-pollopt style="margin-top:8px">${ic('plus', 16)} Dodaj odgovor</button><small class="err" id="pollErr"></small></div>
      ${field('grupa', 'Grupa', { opts: novGrupeSve() })}
      <div class="field"><label>Tko dobiva anketu</label><div class="nov-uloge">${NOV_ULOGE.map(([k, l]) => `<label class="check"><input type="checkbox" name="uloga" value="${k}" ${k === 'fan' ? '' : 'checked'}><span>${l}</span></label>`).join('')}</div>
        <small class="err" id="novUlogeErr"></small><small class="meta" id="novPubInfo"></small></div>
      <div class="field"><label>Trajanje ankete</label><select class="input" name="trajanje"><option value="1">Dan</option><option value="2" selected>2 dana</option><option value="7">Tjedan dana</option></select><small class="meta">Anketa se sama zatvara po isteku; ranije se ne zatvara.</small></div>
      <label class="check"><input type="checkbox" name="visestruko"><span>Dopusti više odgovora</span></label>
      <label class="check"><input type="checkbox" name="anonimno"><span>Anonimno (admin ne vidi tko je što odgovorio)</span></label>
      <label class="check"><input type="checkbox" name="pin"><span>Prikvači na vrh</span></label>
      <div class="row" style="gap:10px"><button class="btn ghost grow" type="button" data-close>Odustani</button><button class="btn ghost grow" type="button" data-anskica>Spremi skicu</button><button class="btn red grow" type="submit">Objavi anketu</button></div>
    </form>`);
  if (draft) novPuniForm($('#anketaForm'), draft);
}
function newPostSheet(draft) {
  state.novFotoTmp = draft && draft.foto ? draft.foto : null; state.novDraftId = draft ? draft.id : null;
  modal(`<div class="row spread" style="margin-bottom:12px"><h2 style="font-size:var(--fs-xl)">${draft ? 'Uredi skicu' : 'Nova objava'}</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
    <form id="novostForm" class="stack" novalidate>
      ${field('naslov', 'Naslov')}
      <div class="field" data-field="tekst"><label>Tekst</label><textarea class="input" name="tekst" rows="5"></textarea><small class="err"></small></div>
      <div class="two">${field('grupa', 'Grupa', { opts: novGrupeSve() })}${field('oznaka', 'Oznaka', { opts: Object.keys(OZNAKE).filter((k) => k !== 'Anketa') })}</div>
      <div class="field"><label>Tko dobiva objavu</label><div class="nov-uloge">${NOV_ULOGE.map(([k, l]) => `<label class="check"><input type="checkbox" name="uloga" value="${k}" ${k === 'fan' ? '' : 'checked'}><span>${l}</span></label>`).join('')}</div>
        <small class="err" id="novUlogeErr"></small><small class="meta" id="novPubInfo"></small></div>
      <div class="field"><label>Fotografija (neobavezno)</label>
        <div class="nov-up"><div class="nov-prev" id="novPrev"><span>Bez fotografije: koristi se zadana ilustracija po oznaci</span></div>
        <label class="btn ghost sm" style="cursor:pointer">${ic('upload', 16)} Odaberi fotografiju<input type="file" id="novFoto" accept="image/*" hidden></label></div>
        <small class="meta" id="novFotoInfo">${NOV_FOTO_INFO}</small></div>
      <label class="check"><input type="checkbox" name="pin"><span>Prikvači na vrh</span></label>
      <div class="meta">Roditelji djevojčica u odabranoj grupi dobivaju objavu u aplikaciji.</div>
      <div class="row" style="gap:10px"><button class="btn ghost grow" type="button" data-close>Odustani</button><button class="btn ghost grow" type="button" data-novskica>Spremi skicu</button><button class="btn red grow" type="submit">Objavi</button></div>
    </form>`);
  if (draft) { novPuniForm($('#novostForm'), draft); if (draft.foto) { const p = $('#novPrev'); if (p) p.innerHTML = `<img src="${draft.foto}" alt="">`; } }
}
function privacySheet() {
  modal(`<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-xl)">Pravila privatnosti</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
    <div class="policy">
      <div class="meta">Nacrt teksta, složen prema klupskoj GDPR privoli — prije puštanja u rad pravno provjeriti i dopuniti rokove čuvanja.</div>
      <h4>Tko obrađuje podatke</h4><p>Voditelj obrade je Ženski košarkaški klub Falcons Zagreb, Drage Gervisa 32, 10 090 Zagreb, OIB 15228794007, <a class="link" href="mailto:info@zkkfalcons.hr">info@zkkfalcons.hr</a>, www.zkkfalcons.hr.</p>
      <h4>Koje podatke prikupljamo</h4><p>Podatke koje klub kao udruga mora voditi prema Zakonu o udrugama: ime i prezime, OIB, spol (u ženskom klubu upisuje se automatski), datum rođenja, prebivalište odnosno boravište, datum početka i prestanka članstva, e-mail i broj mobitela. Uz to: grupa, dolasci na treninge i utakmice, članarina, veličine odjeće te fotografije i video materijali, ako je dana privola.</p>
      <h4>Zašto ih obrađujemo</h4><p>Za članstvo u klubu: raspored u grupe i treninge, evidenciju dolazaka, naplatu i evidenciju članarine, izdavanje potvrda o članstvu te komunikaciju s roditeljima.</p>
      <h4>Tko ima pristup</h4><p>Samo ovlaštene osobe kluba (uprava i treneri, u opsegu potrebnom za njihov posao). Podaci se ne prodaju niti ustupaju trećim stranama, osim kad to nalaže zakon.</p>
      <h4>Koliko dugo čuvamo</h4><p>Dok traje članstvo, te nakon toga onoliko koliko propisi zahtijevaju (dopuniti rokove). Videozapisi i fotografije predani za tjedne izazove brišu se nakon 14 dana.</p>
      <h4>Vaša prava</h4><p>Imate pravo na pristup, ispravak i brisanje podataka, ograničenje obrade, prigovor te povlačenje privole u bilo kojem trenutku. Imate i pravo na prenosivost podataka. Zahtjev pošaljite klubu na info@zkkfalcons.hr. Imate i pravo podnošenja prigovora klubu i nadzornom tijelu, Agenciji za zaštitu osobnih podataka (AZOP).</p>
    </div>
    <button class="btn block" style="margin-top:14px" data-close>Razumijem</button>`);
}
const closeModal = () => { const m = document.querySelector('.modal'); if (m) m.remove(); document.body.classList.remove('upl-sve'); };

/* ---------- obavijesti (zvono) ---------- */
const OBAVIJESTI = {
  igracica: [{ naslov: 'Falcoini za dolazak', tekst: 'Dobila si +0,05 Falcoin za dolazak na trening U14 (20.11.).', vr: '20.11. 19:05', nova: false }],
  roditelj: [{ naslov: 'Ana je ispunila tjedni izazov', tekst: 'Trener je odobrio video. Ana je osvojila 2,00 FLC.', vr: '8.11. 18:00', nova: false, rad: { datoteka: 'sut_ana.mp4', tip: 'video', naslov: 'Snimi svoj šut', nagrada: 2, ok: true, dani: 18 } }], trener: [],
  admin: [{ naslov: 'Tjedni izazov', tekst: 'Planiraj tjedni izazov za idući tjedan najkasnije do nedjelje u 12:00.', vr: 'Danas 08:00', nova: true }, { naslov: 'Nove registracije', tekst: '2 nove registracije čekaju potvrdu.', vr: '23.11. 18:40', nova: true }],
};
const uloga = () => { const u = location.hash.slice(1).split('-')[0]; return u === 'seniorka' ? 'igracica' : u; }; // Seniorka je igračica bez članarine (21.12., v.330)
const notify = (za, naslov, tekst, narudzba, rad, novost, foto) => { OBAVIJESTI[za].unshift({ naslov, tekst, vr: 'Upravo sada', nova: true, narudzba, rad, novost, foto });
  if (za !== 'admin' && za === uloga()) setTimeout(() => pushBanner(naslov, tekst, OBAVIJESTI[za][0]), 60); }; // svaka obavijest igračici, treneru, roditelju (i Fanu) stiže i kao push na mobitelu (22.12.)
const novihObavijesti = (u = uloga()) => (OBAVIJESTI[u] || []).filter((n) => n.nova).length;
const bellBtn = (cls = '', attr = 'data-bell') => `<button class="cog bell ${cls}" ${attr} aria-label="Obavijesti">${ic('bell', 22)}${novihObavijesti() ? `<span class="nb">${novihObavijesti()}</span>` : ''}</button>`;
const notifNovost = (n) => { if (n.novost) return n.novost; if (!/^(nova novost|nova anketa|novi rezultat)/i.test(n.naslov)) return null; const x = NOVOSTI.find((v) => v.naslov === n.tekst && !v.draft); return x ? x.id : null; };
const notifCilj = (n, ul = uloga()) => {
  if (n.narudzba || n.rad || n.foto) return 'akcija';
  if (n.novost) { const r0 = { roditelj: 'roditelj', igracica: 'igracica', trener: 'trener' }[ul]; if (r0) return `${r0}-novosti`; }
  const t = `${n.naslov} ${n.tekst}`.toLowerCase(), r = { roditelj: 'roditelj', igracica: 'igracica', trener: 'trener' }[ul]; if (!r) return null;
  if (/^chat:/.test(n.naslov.toLowerCase())) return r === 'trener' ? 'trener-chat' : null;
  if (/^(nova novost|nova anketa|novi rezultat)/.test(n.naslov.toLowerCase())) return `${r}-novosti`;
  if (/^podsjetnik: potvrdi dolazak/.test(n.naslov.toLowerCase())) return r === 'trener' ? 'trener-danas' : null;
  if (/utakmica potvrđena|promjena utakmice/.test(n.naslov.toLowerCase()) && r === 'trener') return 'trener-utakmice';
  if (/ispričnic/.test(t)) return r === 'roditelj' ? 'roditelj-potvrde' : null;
  if (/liječnič/.test(t)) return r === 'roditelj' ? 'roditelj-potvrde' : null;
  if (/falcoin|izazov|milestone|rad nije|narudžb/.test(t)) return r === 'igracica' ? 'igracica-falcoini' : r === 'trener' ? 'trener-danas' : 'roditelj-pocetna';
  if (/rezultat|novost|anket/.test(t)) return `${r}-novosti`;
  if (/izostan|ispravak dolaska/.test(t)) return r === 'trener' ? 'trener-ekipa' : `${r}-raspored`;
  if (/utakmic|popis objavljen|događaj|trening|dolazak/.test(t)) return r === 'trener' ? 'trener-kalendar' : `${r}-raspored`;
  return null;
};
const bellList = () => { const l = OBAVIJESTI[uloga()] || []; return l.length ? `<div class="list">${l.map((n) => { const c = notifCilj(n); return `<div class="row notif ${n.nova ? 'new' : ''} ${c ? 'go' : ''}" ${c ? `data-notgo="${l.indexOf(n)}"` : ''}><div class="grow"><h3 style="font-size:var(--fs-sm)">${n.naslov}</h3><div class="meta" style="color:var(--text)">${n.tekst}</div><div class="n-vr">${n.vr}</div>${n.narudzba ? `<button class="btn sm" style="margin-top:8px" data-notord="${l.indexOf(n)}">Pogledaj</button>` : ''}${n.rad ? `<button class="btn sm" style="margin-top:8px" data-notrad="${l.indexOf(n)}">Pogledaj</button>` : ''}${n.foto ? `<button class="btn sm" style="margin-top:8px" data-notfoto="${n.foto}">Pogledaj</button>` : ''}${n.dok !== undefined ? `<button class="btn sm" style="margin-top:8px" data-dokvidi="${n.dok}">Preuzmi ispričnicu</button>` : ''}</div>${c ? `<span class="n-go">${ic('chev', 18)}</span>` : ''}</div>`; }).join('')}</div>` : '<p class="meta" style="text-align:center;padding:12px 0">Nema obavijesti.</p>'; };
const markRead = () => { (OBAVIJESTI[uloga()] || []).forEach((n) => (n.nova = false)); document.querySelectorAll('.bell .nb').forEach((x) => x.remove()); };
// QR dolasci na događaje (17.12.): za poseban trening/događaj FLC ne dodjeljuje sustav sam; admin dobiva popis skeniranih i sam određuje iznos.
const QR_DOGADAJI = [{ naziv: 'Turnir u Samoboru', dat: '15.11.', ids: [2, 3, 4, 5, 7], dodijeljeno: null }];
const QR_TIPOVI = [['utakmica', 'Seniorska utakmica'], ['dogadjaj', 'Događaj']]; // trening nema QR: dolasci se bilježe u Dolascima
const qrNaziv = () => (state.qrNaziv || '').trim() || 'Poseban trening / događaj';
const awarded = {}, awardedIznos = {}; // awardedIznos: koliko je dodijeljeno za dolazak (kašnjenje nosi manje)
// Automatski bonusi (17.12.): tjedan 0,10 i mjesec 1,00 za igračice bez izostanka; dodjeljuje se jednom po razdoblju.
// Prototip: izostanci ranijih tjedana u mjesecu su izmišljeni (MJ_IZOSTANCI); u pravoj aplikaciji to računa poslužitelj (nedjelja 23:59 / zadnji dan mjeseca).
const MJ_IZOSTANCI = { 3: 1 }; // Mia: jedan izostanak ranije u mjesecu
const bonusDano = { tjedan: {}, mjesec: {} };
const bezIzostankaTjedan = (p) => { if (p.id === IGR_ID) return !Object.keys(DOLAZAK_TJEDAN).some((k) => k.includes('-U14-') && DOLAZAK_TJEDAN[k] === 'ne') && ![0, 1, 2, 3, 4, 5, 6].some((i) => izPokriva(i) && (TRENINZI[i] || []).some((t) => t.g === 'U14')); return att[p.id] !== false; };
function zakljuciBonus(vrsta) {
  const k = vrsta === 'mjesec' ? 'mjesec' : 'tjedan', n = pravilo(k), lista = PLAYERS.slice(0, 8); let dano = 0, vecIma = 0, zbroj = 0;
  lista.forEach((p) => {
    const ok = bezIzostankaTjedan(p) && (k === 'tjedan' || !MJ_IZOSTANCI[p.id]);
    if (!ok) return; if (bonusDano[k][p.id]) { vecIma++; return; }
    bonusDano[k][p.id] = n; FALCOINI[p.id] = r2((FALCOINI[p.id] || 0) + n); dano++; zbroj = r2(zbroj + n);
    if (p.id === IGR_ID) { const tx = k === 'tjedan' ? 'Odrađen cijeli tjedan bez propuštanja treninga' : 'Odrađen cijeli mjesec treninga bez izostanka'; FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: tx, iznos: n });
      notify('igracica', k === 'tjedan' ? 'Bonus za cijeli tjedan' : 'Bonus za cijeli mjesec', `Nijedan izostanak ${k === 'tjedan' ? 'ovaj tjedan' : 'ovaj mjesec'}! Dobila si +${fmt(n)} ${FLC}. Novo stanje: ${fmt(saldo())}.`);
      notify('roditelj', k === 'tjedan' ? 'Bonus za cijeli tjedan' : 'Bonus za cijeli mjesec', `${p.ime} nije propustila nijedan trening ${k === 'tjedan' ? 'ovaj tjedan' : 'ovaj mjesec'} i dobila je +${fmt(n)} ${FLC}.`); }
  });
  return (dano ? `Bonus "${k === 'tjedan' ? 'cijeli tjedan' : 'cijeli mjesec'}": dodijeljeno ${fmt(zbroj)} ${FLC} za ${dano} ${dano === 1 ? 'igračicu' : 'igračica'}` : vecIma ? 'Bonus je već dodijeljen za to razdoblje' : 'Nitko nema bonus (svi imaju izostanak)');
}

/* ---------- početna igračice: današnji trening (dolazim / ne dolazim) i iduća utakmica ---------- */
const DANAS_TRENING = { grupa: 'U14', vrijeme: '17:30', dvorana: 'OŠ Ante Kovačića', dan: 'utorak 24.11.' };
const PROTO_SADA = '12:10'; // "trenutno vrijeme" u prototipu
const minuta = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
const rsvpRok = () => { const m = minuta(DANAS_TRENING.vrijeme) - 180; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const rsvpOtvoren = () => minuta(PROTO_SADA) <= minuta(rsvpRok());
const PROTIVNICI = PROTIVNICI_PODACI; // iz dumpa starog portala (migracija/lige_iz_dumpa.py)
const protLogo = (naziv, cls = '') => { const k = PROTIVNICI.find((x) => x.naziv === naziv); return k ? (k.logo ? `<img class="prot-logo ${cls}" src="${k.logo}" alt="${k.naziv}">` : `<span class="prot-logo ph ${cls}">${ini(k.naziv.replace('ŽKK ', ''))}</span>`) : ''; };
const UTAKMICA = { kolo: { liga: 'l4', k: 4 }, grupa: 'U14', natjecanje: 'Pretkadetska liga', protivnik: 'Medveščak', gost: false, zamjena: false, datum: 'Subota 28.11.2026.', dat: '28.11.2026.', vrijeme: '11:00', termin: false, dvorana: false, potvrdeno: false, dvoranaUnos: 'OŠ Ante Kovačića' };
const UTK_DVORANE = DVORANE_KLUB;
const DANI_HR = ['Nedjelja', 'Ponedjeljak', 'Utorak', 'Srijeda', 'Četvrtak', 'Petak', 'Subota'];
const utkDanIz = (dat) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})\.?$/.exec(dat.trim()); if (!m) return null; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? `${DANI_HR[d.getDay()]} ${m[1]}.${m[2]}.${m[3]}.` : null; };
// Individualni raspored treninga (v.262): zadano trening grupa članice; admin po treningu može dodati drugi trening ili ga preskočiti
const trKljuc = (i, t) => `${i}|${t.v}|${t.g}`;
const trOd = (p) => p.trOd || (p.trOd = { dodaj: [], preskoci: [] });
const jeSkolaG = (g) => /^(Škola|ŠK)/.test(g || ''), jeSkolaP = (p) => (p.grupe || []).some(jeSkolaG);
const trSen = (p) => (p.grupe || [])[0] === 'SEN'; // Seniorke treniraju samo u trening grupi SEN (21.12., v.333)
const trZa = (p, i, t) => { const o = trOd(p), k = trKljuc(i, t); if (trSen(p)) return t.g === 'SEN' && !o.preskoci.includes(k); return o.dodaj.includes(k) || (t.g === (p.grupe || [])[0] && !o.preskoci.includes(k)); };
const tjedanStavke = () => DANI.flatMap((d, i) => (TRENINZI[i] || []).filter((t) => trZa(igrP(), i, t)).map((t) => ({ d, i, t })));
// Dolasci: škola košarke ima ~8 treninga mjesečno, pa se umjesto tjedna prikazuje mjesec (v.319)
const MJ_ISHOD = { 9: 'ne', 16: 'kasni' }; // prototip: izmišljeni ishodi prošlih treninga u studenom
const mjesecStavke = (rod) => { const out = [], kv = { da: 'dot-yes', kasni: 'dot-late', rano: 'dot-rano', kr: 'dot-kr', ne: 'dot-no', cekaj: 'dot-wait' };
  const tx = { kr: rod ? 'Ana je kasnila i otišla ranije' : 'Kasnila si i otišla ranije', rano: rod ? 'Ana je otišla ranije' : 'Otišla si ranije', da: rod ? 'Ana je bila i odradila' : 'Bila i odradila', kasni: rod ? 'Ana je kasnila 7 minuta' : 'Kasnila 7 minuta', ne: rod ? 'Ana nije bila' : 'Nisi bila', cekaj: 'Još nije bio' };
  for (let d = 1; d <= 30; d++) { const i = (new Date(2026, 10, d).getDay() + 6) % 7; (TRENINZI[i] || []).filter((t) => trZa((rod && typeof rodDij === 'function') ? rodDij() : PLAYERS[0], i, t)).forEach((t) => { const st = d <= 23 ? (MJ_ISHOD[d] || 'da') : 'cekaj'; out.push({ cls: kv[st], naslov: `${DANI_PUNO[i]} ${d}.11. · ${t.v}–${t.do}`, tekst: tx[st] }); }); }
  return out; };
const dolStavke = (rod) => state.igrSkola ? mjesecStavke(rod) : tjedanStavke().map((x) => ({ cls: dotCls(x.i, x.t), naslov: `${DANI_PUNO[x.i]} ${23 + x.i}.11. · ${x.t.v}–${x.t.do}`, tekst: dolazakTekst(x.i, x.t, rod) }));
function tjedanKartica(rod) {
  return `<div class="card week-dots" data-tjedan><div class="wk-head"><h3>${state.igrSkola ? 'Treninzi ovaj mjesec' : 'Treninzi ovaj tjedan'}</h3><div class="wd-row">${dolStavke(rod).map((s) => `<i class="${s.cls}"></i>`).join('')}<span class="wd-chev">${ic('chev', 18)}</span></div></div>
    <div class="wk-detail"><div class="list">${dolStavke(rod).map((s) => `<div class="row"><i class="${s.cls} big"></i><div class="grow"><h3 style="font-size:var(--fs-sm)">${s.naslov}</h3><div class="meta">${s.tekst}</div></div></div>`).join('')}</div></div></div>`;
}
/* ---------- dulji izostanak (bolesna, izlet…) ---------- */
const IZ_RAZLOZI = ['Bolesna sam', 'Putovanje', 'Ozljeda', 'Loše ocjene', 'U kazni sam'];
const IZ_TRAJANJA = [{ k: 2, l: '2 dana' }, { k: 3, l: '3 dana' }, { k: 7, l: 'Tjedan dana' }, { k: 0, l: 'Dok ne deaktiviram' }];
const izPokriva = (i) => !!state.izostanak && i >= TODAY && (state.izostanak.do === null || i <= state.izostanak.do);
const izDo = (iz) => (iz.do === null ? 'dok ne deaktiviraš' : `do ${23 + iz.do}.11.`);
function izostanakKartica() {
  const iz = state.izostanak;
  return iz
    ? `<div class="card izostanak active"><div class="row spread"><div><div class="meta">Dulji izostanak je aktivan</div><h3>${iz.razlog} · ${izDo(iz)}</h3><div class="meta">Treninzi u tom razdoblju automatski su označeni kao opravdani izostanak.</div></div></div>
        <button class="btn ghost block sm" data-izend>Vratila sam se — završi izostanak</button></div>`
    : `<div class="card izostanak"><div class="row spread"><div><h3>Dulji izostanak</h3><div class="meta">Bolesna si ili te nema nekoliko dana? Javi jednom, ne za svaki trening.</div></div></div>
        <button class="btn navy block sm" data-izopen>Javi izostanak</button></div>`;
}
function izostanakSheet() {
  state.izForm = { razlog: IZ_RAZLOZI[0], dana: 3 };
  overlay(`<h2>Dulji izostanak</h2><div class="meta" style="margin-top:-4px">Razlog</div>
    <div class="sizes">${IZ_RAZLOZI.map((r, k) => `<button type="button" class="size ${k === 0 ? 'on' : ''}" data-izrazlog="${r}">${r}</button>`).join('')}</div>
    <div class="meta">Koliko dugo (od danas)</div>
    <div class="sizes">${IZ_TRAJANJA.map((t) => `<button type="button" class="size ${t.k === 3 ? 'on' : ''}" data-izdana="${t.k}">${t.l}</button>`).join('')}</div>
    <p class="meta" id="izNote">${izNote()}</p>
    <button class="btn red block" data-izsend>Javi izostanak</button><button class="btn ghost block" data-fxclose>Odustani</button>`);
}
const izNote = () => { const d = state.izForm.dana; return d === 0 ? 'Izostanak traje dok ga sama ne završiš. Trener i roditelj dobivaju obavijest.' : `Izostanak do ${23 + TODAY + d - 1}.11. Trener i roditelj dobivaju obavijest.`; };
function sutraRed() {
  const sutra = (TODAY + 1) % 7; const lista = (TRENINZI[sutra] || []).filter((t) => trZa(igrP(), sutra, t));
  let sljedeci = ''; if (!lista.length) { for (let k = 2; k < 8; k++) { const d = (TODAY + k) % 7; const t = (TRENINZI[d] || []).find((x) => trZa(igrP(), d, x)); if (t) { sljedeci = ` · sljedeći: ${DANI_PUNO[d].toLowerCase()} ${23 + d}.11. u ${t.v}`; break; } } }
  const tekst = lista.length ? lista.map((t) => `${t.v}–${t.do} · ${grupaLabel(t.g)} · ${t.d}`).join(', ') : `nema treninga${sljedeci}`;
  return `<div class="next-day"><b>Sutra, ${DANI_PUNO[sutra].toLowerCase()} ${23 + sutra}.11.</b><span>${tekst}${lista.length && izPokriva(sutra) ? ' · izostanak javljen' : ''}</span></div>`;
}
function treningKarticaOsn() {
  const iz = izPokriva(TODAY); const r = state.rsvp; const otv = rsvpOtvoren() && !iz;
  const poruka = iz ? `<div class="rsvp-msg no">Izostanak javljen: ${state.izostanak.razlog} (${izDo(state.izostanak)})</div>` : r === 'da' ? `<div class="rsvp-msg ok">${ic('check', 16)} ${state.rsvpTko === 'roditelj' ? 'Roditelj je javio da dolaziš.' : 'Javila si da dolaziš.'} Vidimo se!</div>`
    : r === 'ne' ? `<div class="rsvp-msg no">${state.rsvpTko === 'roditelj' ? 'Roditelj je javio da ne dolaziš.' : 'Javila si da ne dolaziš.'}</div>`
    : otv ? `<div class="rsvp-msg warn">Molim te budi odgovorna i javi na vrijeme.</div>`
    : `<div class="rsvp-msg warn">Prijave su zatvorene — nisi se javila.</div>`;
  return `<div class="card stack tight"><div class="row"><div class="time-block gold sm"><b>${DANAS_TRENING.vrijeme}</b><span>Danas</span></div><div class="grow"><div class="meta">Današnji trening</div><h3>${grupaLabel(DANAS_TRENING.grupa)} · ${DANAS_TRENING.dan}</h3><div class="meta">${DANAS_TRENING.dvorana}${iz ? '' : otv ? ` · javi se do ${rsvpRok()}` : ` · prijave zatvorene u ${rsvpRok()}`}</div></div></div>
    <div class="rsvp"><button class="${r === 'da' ? 'on yes' : ''}" data-rsvp="da" ${otv ? '' : 'disabled'}>${ic('check', 18)} Dolazim</button><button class="${r === 'ne' ? 'on no' : ''}" data-rsvp="ne" ${otv ? '' : 'disabled'}>${ic('x', 18)} Ne dolazim</button></div>
    ${poruka}${sutraRed()}</div>`;
}
// Današnji trening igračice čita se iz njezine trening grupe i individualnog rasporeda (v.322); bez treninga danas prikazuje sljedeći
function treningKartica(fiksno) {
  if (fiksno) return treningKarticaOsn();
  const n = rodTrNiz(igrP()), prvi = n[0];
  if (prvi && prvi.off === 0) {
    const sv = { ...DANAS_TRENING };
    Object.assign(DANAS_TRENING, { grupa: prvi.t.g, vrijeme: prvi.t.v, dvorana: prvi.t.d, dan: `${DANI_PUNO[prvi.d].toLowerCase()} ${rodTrDatum(0)}` });
    try { return treningKarticaOsn(); } finally { Object.assign(DANAS_TRENING, sv); }
  }
  if (!prvi) return `<div class="card stack tight"><div class="meta">Današnji trening</div><h3>Nema treninga</h3><div class="meta">Nisi prijavljena ni na jedan tjedni trening.</div></div>`;
  const dan = DANI_PUNO[prvi.d].toLowerCase();
  return `<div class="card stack tight"><div class="row"><div class="time-block gold sm"><b>${prvi.t.v}</b><span>${DANI[prvi.d]}</span></div><div class="grow"><div class="meta">Danas nema treninga · sljedeći</div><h3>${grupaLabel(prvi.t.g)} · ${dan} ${rodTrDatum(prvi.off)}</h3><div class="meta">${prvi.t.d || ''}</div></div></div></div>`;
}
// Treninzi djevojčice od danas nadalje (do 14 dana): danas ako ga ima, inače prvi sljedeći; ispod uvijek idući po redu
/* Postignuće pored imena igračice (Početna roditelja): jedan box, samo pohvala, bez usporedbe s drugima.
   Prioritet: rođendan (samo taj dan) > bez izostanaka prošli mjesec > niz treninga > dolaznost 90%+ > ispunjeni izazovi (3+) > staž (rezerva). Ništa ne vrijedi = box se ne prikazuje.
   Brojke su u prototipu izmišljene (POSTIGNUCE_DATA); u pravoj aplikaciji ih računa poslužitelj. */
const POSTIGNUCE_DATA = { izostanaka: 0, niz: 12, dolaznost: 94, izazova: 5, sezona: 3, rodjendan: false };
const POSTIGNUCA = ['rodjendan', 'mjesec', 'niz', 'dolaznost', 'izazovi', 'staz'];
const POSTIGNUCE_NAZ = { auto: 'automatski', mjesec: 'bez izostanaka', niz: 'niz treninga', dolaznost: 'dolaznost', izazovi: 'izazovi', rodjendan: 'rođendan', staz: 'staž', nista: 'ništa (skriveno)' };
function igrPostignuce(p) {
  const d = POSTIGNUCE_DATA, m = state.postignuce || 'auto';
  if (m === 'nista') return null;
  const tip = m !== 'auto' ? m : POSTIGNUCA.find((k) => ({ rodjendan: d.rodjendan, mjesec: d.izostanaka === 0, niz: d.niz >= 5, dolaznost: d.dolaznost >= 90, izazovi: d.izazova >= 3, staz: d.sezona >= 2 })[k]);
  if (!tip) return null;
  return { mjesec: { ik: 'check', v: 'Bez izostanaka', t: 'prošli mjesec' }, niz: { ik: 'check', v: `${d.niz} treninga`, t: 'zaredom' }, dolaznost: { ik: 'check', v: `${d.dolaznost}%`, t: 'dolaznost' }, izazovi: { ik: 'check', v: `${d.izazova} izazova`, t: 'ispunjeno' }, rodjendan: { ik: 'check', v: 'Rođendan!', t: 'Sretno, ' + p.ime.split(' ')[0] }, staz: { ik: 'check', v: `${d.sezona}. sezona`, t: 'u Falconsima' } }[tip];
}
/* Igračica: na mjestu "Dolaznost u sezoni" (zaglavlje Početne) stoji dolaznost, osim kad je obljetnica (rođendan, godišnjica članstva): tada pohvala. */
const IGR_OBLJETNICE = { rodjendan: { v: 'Rođendan!', t: 'Sretan ti dan, Ana' }, obljetnica: { v: 'Godišnjica!', t: '3 godine u Falconsima' } };
const IGR_OBL_NAZ = { auto: 'automatski (dolaznost)', rodjendan: 'rođendan', obljetnica: 'godišnjica članstva' };
/* ---------- Seniorka (18+, vlastiti račun bez roditelja) — prototipni prikaz (21.12., v.307) ---------- */
const SEN_ID = 12;
const igrSen = () => location.hash.slice(1).startsWith('seniorka');
const senPlayer = () => PLAYERS.find((x) => x.id === SEN_ID);
const igrP = () => igrSen() ? senPlayer() : PLAYERS[0]; // igračica čija se Početna/Raspored prikazuje
const senSwitch = () => '';
const SENIORKA_TABS = [['pocetna', 'Početna', 'home'], ['profil', 'Profil', 'file']];
function senClanarinaKartica() {
  const p = senPlayer(), iz = grIznos('SEN');
  return `<div class="card stack tight"><div class="row spread"><h3>Članarina</h3>${iz > 0 ? chip('Čeka uplatu', 'warn') : chip('Besplatno', 'ok')}</div>
    ${iz > 0 ? `<div class="meta">Uplatnica za ${UPL_MJ.naziv} ${UPL_MJ.god}.: <b style="color:var(--text)">${fmt(iz)} €</b>. Platiš je ti sama, uplatnica stiže na tvoj e-mail i ovdje.</div>${clKocke(p)}`
    : `<div class="meta">Seniorke (grupa SEN) trenutno ne plaćaju članarinu. Ako se to promijeni, uplatnica stiže tebi, ne roditelju.</div>`}</div>`;
}
function senDokumenti() {
  const p = senPlayer();
  return `<div class="card pf-sec"><h4>Moji dokumenti</h4>${kv('Potvrda o članstvu', '<a class="link" data-toast="U pravoj aplikaciji se preuzima PDF potvrde">Preuzmi PDF</a>')}
    ${kv('Liječnički pregled', `vrijedi do ${(detalji(p).lijecnicki) || '12.03.2027.'} · <a class="link" data-toast="Učitavanje liječničkog radi isto kao kod roditelja">Učitaj novi</a>`)}
    ${kv('Privole', 'pravila privatnosti i fotografije: dala sama')}</div>
  <div class="card pf-sec"><h4>Bez roditelja</h4><div class="meta">Račun je samo tvoj: sama javljaš dolaske, sama plaćaš i potvrđuješ narudžbe iz Ormara (bez odobrenja roditelja), a obavijesti stižu samo tebi.</div></div>`;
}
function senPocetna() {
  const sv = { ...DANAS_TRENING }; Object.assign(DANAS_TRENING, { grupa: 'SEN', vrijeme: '20:30' });
  let tk; try { tk = treningKartica(true); } finally { Object.assign(DANAS_TRENING, sv); }
  tk = tk.replace(/<div class="next-day">[\s\S]*?<\/div>/, '<div class="next-day"><b>Sutra, srijeda 25.11.</b><span>nema treninga · sljedeći četvrtak 20:30–22:00 · OŠ Ante Kovačića</span></div>');
  return tk + senClanarinaKartica() + `<div class="card stack tight"><h3>Iduća utakmica</h3><div class="meta">Seniorke · termin se potvrđuje</div></div>` + senSwitch();
}
function igrZaglavljeInfo() {
  const o = IGR_OBLJETNICE[state.postIgr || 'auto'];
  if (o) return `<div class="hdr-ach"><b>${o.v}</b><span>${o.t}</span></div>`;
  const d = POSTIGNUCE_DATA.dolaznost;
  return `<span class="hdr-att">Dolaznost u sezoni <b>${d}%</b></span><div class="hdr-prog"><i style="width:${d}%"></i></div>`;
}
const postignuceBox = (p) => { const x = igrPostignuce(p); return x ? `<div class="pc-ach"><b>${x.v}</b><span>${x.t}</span></div>` : ''; };
function rodTrNiz(p, danas = TODAY) {
  const r = [];
  for (let off = 0; off < 14; off++) { const d = (danas + off) % 7; (TRENINZI[d] || []).filter((t) => trZa(p, d, t)).sort((a, b) => a.v.localeCompare(b.v)).forEach((t) => r.push({ off, d, t })); }
  return r;
}
const rodTrDatum = (off) => { const dd = 24 + off; return dd <= 30 ? `${dd}.11.` : `${dd - 30}.12.`; };
const rodTrBox = (x) => `<div class="row" style="background:var(--silver-100);border-radius:var(--r-md);padding:12px">
  <div class="time-block gold"><b>${x.t.v}</b><span>${x.off === 0 ? 'Danas' : DANI[x.d]}</span><span style="display:block;font-size:10px;opacity:.8;margin-top:1px">${rodTrDatum(x.off)}</span></div>
  <div class="grow"><h3>${grupaLabel(x.t.g)}</h3><div class="meta" style="text-align:left">${x.t.d || ''}</div></div></div>`;
function rodTreningBlok(p, danas = TODAY) {
  const n = rodTrNiz(p, danas), prvi = n[0]; if (!prvi) return '';
  const danasnji = prvi.off === 0, drugi = n[1];
  return `<h3 style="margin:0">${danasnji ? 'Današnji trening' : 'Sljedeći trening'}</h3>${rodTrBox(prvi)}
    ${danasnji && p.id === IGR_ID ? roditeljTrening(p) : ''}
    ${drugi ? `<h3 style="margin:6px 0 0">${danasnji ? 'Sljedeći trening' : 'Nakon toga'}</h3>${rodTrBox(drugi)}` : ''}`;
}
function roditeljTrening(p) {
  const iz = izPokriva(TODAY); const r = state.rsvp; const otv = rsvpOtvoren() && !iz; const ime = p.ime.split(' ')[0];
  const poruka = iz ? `<div class="rsvp-msg no">Izostanak javljen: ${state.izostanak.razlog} (${izDo(state.izostanak)})</div>`
    : r ? `<div class="rsvp-msg ${r === 'da' ? 'ok' : 'no'}">${state.rsvpTko === 'roditelj' ? `Javio si da ${ime} ${r === 'da' ? 'dolazi' : 'ne dolazi'}.` : `${ime} je javila da ${r === 'da' ? 'dolazi' : 'ne dolazi'}.`}</div>`
    : otv ? `<div class="rsvp-msg warn">${ime} se još nije javila. Možeš javiti ti.</div>` : `<div class="rsvp-msg warn">Prijave su zatvorene.</div>`;
  return `<div class="par-train">${iz ? '' : otv ? `<div class="meta">Javi do ${rsvpRok()}</div>` : ''}
    <div class="rsvp"><button class="${r === 'da' ? 'on yes' : ''}" data-rsvpr="da" ${otv ? '' : 'disabled'}>${ic('check', 18)} Dolazi</button><button class="${r === 'ne' ? 'on no' : ''}" data-rsvpr="ne" ${otv ? '' : 'disabled'}>${ic('x', 18)} Ne dolazi</button></div>${poruka}</div>`;
}
/* ---------- potvrda dolaska na utakmicu ---------- */
const utkMinStr = (m) => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const utkDolazakZadano = () => { const m = utkMin(UTAKMICA.vrijeme); return m === null ? '' : utkMinStr(m - (['U11', 'U12'].includes(UTAKMICA.grupa) ? 45 : 60)); }; // 90% slučajeva sat ranije, U11/U12 45 min
const utkDolazak = () => state.utkDol || utkDolazakZadano();
const utkDolazakOk = (v) => { const m = utkMin(v); return m !== null && m < 1440 && /^\d{2}:\d{2}$/.test(v) && +v.slice(3) < 60; };
const utkOtvoreno2 = () => !!state.utkPopis2; // druga utakmica ima vlastiti popis (drugi trener)
const utkDolazak2 = (m) => state.utkDol2 || (utkMin(m.vrijeme) === null ? '' : utkMinStr(utkMin(m.vrijeme) - (['U11', 'U12'].includes(m.grupa) ? 45 : 60)));
const utkPot = () => UTAKMICA.potvrdeno || !!state.utkPopis; // objavljen popis podrazumijeva potvrđenu utakmicu
const utkOtvoreno = () => !!state.utkPopis; // potvrda dolaska otvara se kad trener objavi popis
const utkNaPopisu = () => !state.utkOtkaz; // roditelj može unaprijed otkazati igračicu
const UTK_NAPOMENA = () => `<div class="rsvp-msg warn">Trener još nije izabrao momčad.</div>`;
const utkOtkazTekst = (kao) => { const t = state.utkOtkazTko, rz = state.utkOtkazRazlog ? ` Razlog: ${state.utkOtkazRazlog}.` : '';
  return kao === 'roditelj' ? `${t === 'roditelj' ? 'Javio si' : 'Ana je javila'} da Ana ne može na utakmicu. Neće biti u sastavu.${rz}` : `${t === 'roditelj' ? 'Roditelj je javio da ne možeš na utakmicu' : 'Javila si da ne možeš na utakmicu'}. Nisi u sastavu.${rz}`; };
const UTK_KANDIDATI = PLAYERS.slice(0, 7); // igračice iz kojih trener slaže popis (izmišljeno)
/* igračica u dvije ekipe: druga utakmica istog dana (izmišljeno). Samo upozorenje, bez blokade; razmak manji od 3 h = "sukob". */
const DRUGE_UTAKMICE = [
  { grupa: 'U16', natjecanje: 'Kadetska liga', protivnik: 'Cibona', gost: true, dat: '28.11.2026.', vrijeme: '14:00', dvorana: 'Dvorana Cibone', ids: [1, 2] },
  { grupa: 'SEN', natjecanje: 'Seniorska liga', protivnik: 'Trešnjevka', gost: false, dat: '28.11.2026.', vrijeme: '12:30', dvorana: 'OŠ Ante Kovačića', ids: [3] },
];
const UTK_RAZMAK = 180; // minuta
const utkMin = (v) => { const m = /^(\d{1,2}):(\d{2})$/.exec((v || '').trim()); return m ? +m[1] * 60 + +m[2] : null; };
const utkDruge = (id, vr = UTAKMICA.vrijeme) => DRUGE_UTAKMICE.filter((m) => m.ids.includes(id) && m.dat === UTAKMICA.dat).map((m) => { const a = utkMin(vr), b = utkMin(m.vrijeme), razmak = a === null || b === null ? null : Math.abs(a - b); return { ...m, razmak, sukob: razmak !== null && razmak < UTK_RAZMAK }; });
const utkDvoje = (p) => utkDruge(p.id).map((m) => `<em class="utk-dup ${m.sukob ? 'bad' : ''}">igra i za ${m.grupa} · ${m.vrijeme}</em>`).join('');
const utkPot2 = () => utkPot() || !!state.utkPopis2;
const utkDrugaBlok = (kao) => utkDruge(IGR_ID).map((m) => { if (!utkPot2()) return `<div class="${kao === 'roditelj' ? 'par-train' : 'card stack tight'}"><div class="meta">Druga utakmica istog dana · ${m.grupa} · ${m.natjecanje}</div><div class="match-flags"><span>${ic('cal', 14)} Utakmica još nije potvrđena</span></div></div>`; const o = state.utkOdg2, ime = 'Ana', mj = `${m.gost ? 'gostovanje kod' : 'protiv'} ${m.protivnik}`, att = kao === 'roditelj' ? 'data-utkr2' : 'data-utk2';
  const upoz = `<div class="rsvp-msg ${m.sukob ? 'no' : 'warn'}">${kao === 'roditelj' ? `${ime} istog dana igra i za U14` : 'Istog dana igraš i za U14'} u ${UTAKMICA.vrijeme}.${m.sukob ? ' Razmak između utakmica je manji od 3 sata.' : ''}</div>`;
  const poruka = !utkOtvoreno2() ? `<div class="rsvp-msg warn">Popis još nije objavljen</div>` : !o ? `<div class="rsvp-msg warn">${kao === 'roditelj' ? `${ime} je pozvana, potvrdite njen dolazak.` : 'U ekipi si, potvrdi svoj dolazak.'}</div>`
    : `<div class="rsvp-msg ${o === 'da' ? 'ok' : 'no'}">${state.utkTko2 === 'roditelj' ? (kao === 'roditelj' ? `Javio si da ${ime} ${o === 'da' ? 'dolazi' : 'ne dolazi'}.` : `Roditelj je javio da ${o === 'da' ? 'dolaziš' : 'ne dolaziš'}.`) : (kao === 'roditelj' ? `${ime} je javila da ${o === 'da' ? 'dolazi' : 'ne dolazi'}.` : `Javila si da ${o === 'da' ? 'dolaziš' : 'ne dolaziš'}.`)}${o === 'ne' && state.utkRazlog2 ? ` Razlog: ${state.utkRazlog2}.` : ''}</div>`;
  return `<div class="${kao === 'roditelj' ? 'par-train' : 'card stack tight'}"><div class="meta">Druga utakmica istog dana · ${m.grupa}</div>
    <div class="utk-info"><div class="utk-vs"><span>${mj}</span></div><b>${m.natjecanje}</b><div>${m.dat} u ${m.vrijeme}</div>${utkOtvoreno2() ? `<div><b>Dolazak u ${utkDolazak2(m)}</b></div>` : ''}<div>${m.dvorana}</div></div>${upoz}
    ${utkOtvoreno2() ? `<div class="rsvp"><button class="${o === 'da' ? 'on yes' : ''}" ${att}="da">${ic('check', 18)} ${kao === 'roditelj' ? 'Dolazi' : 'Dolazim'}</button><button class="${o === 'ne' ? 'on no' : ''}" ${att}="ne">${ic('x', 18)} ${kao === 'roditelj' ? 'Ne dolazi' : 'Ne dolazim'}</button></div>` : ''}${poruka}</div>`; }).join('');
const utkWarnHtml = (vr) => { const l = UTK_KANDIDATI.flatMap((p) => utkDruge(p.id, vr).map((m) => ({ p, m }))); if (!l.length) return ''; const bad = l.some((x) => x.m.sukob);
      return `<div class="utk-warn ${bad ? 'bad' : ''}"><b>${l.length} ${l.length === 1 ? 'igračica igra' : 'igračice igraju'} i drugu utakmicu istog dana</b>${l.map(({ p, m }) => `<div>${p.ime}: ${m.grupa} · ${m.vrijeme}${m.gost ? ' · gostovanje' : ''}${m.sukob ? ` · <b>razmak ${m.razmak === null ? '' : Math.floor(m.razmak / 60) + ' h ' + (m.razmak % 60) + ' min'} (manje od 3 h)</b>` : ''}</div>`).join('')}<small>Samo upozorenje: termin možeš potvrditi svejedno.</small></div>`; };
const utkTrenerDvoje = () => { const l = utkPozvane().flatMap((p) => utkDruge(p.id).map((m) => ({ p, m })));
  return l.length ? `<div class="utk-skip"><b>Igraju i drugu utakmicu istog dana</b>${l.map(({ p, m }) => `<div class="utk-p"><span>${p.ime}</span><i class="utk-s ${m.sukob ? 'no' : 'wait'}">${m.grupa} · ${m.vrijeme}${m.sukob ? ' · preklapanje' : ''}</i></div>`).join('')}<div class="meta">Samo upozorenje: ti odlučuješ tko igra.</div></div>` : ''; };
const utkPozvane = () => UTK_KANDIDATI.filter((p) => p.id !== IGR_ID || utkNaPopisu()).concat(PLAYERS.filter((p) => (state.utkDodatne || []).includes(p.id)));
const UTK_VOZACI_BAZA = [{ ime: 'Tomislav Perić', dijete: 'Mia', mj: 2, dog: 1 }]; // izmišljeno: jedan drugi roditelj već je javio da vozi
const utkPrijevoz = () => !!(UTAKMICA.prijevoz && UTAKMICA.gost && UTAKMICA.auta);
const mjTxt = (n) => `${n} ${n === 1 ? 'mjesto' : n >= 2 && n <= 4 ? 'mjesta' : 'mjesta'}`;
const utkVozLista = () => UTK_VOZACI_BAZA.concat(state.utkVozim ? [{ ime: 'Marija Horvat', dijete: 'Ana', mj: (state.utkVoz || { mj: 3 }).mj, dog: (state.utkVoz || { dog: 0 }).dog, ja: true }] : []);
const utkVozaci = () => utkVozLista().length;
const utkVozMjesta = () => utkVozLista().reduce((a, v) => ({ mj: a.mj + v.mj, dog: a.dog + v.dog }), { mj: 0, dog: 0 });
const utkVozOpis = (v) => `${v.dijete} + ${mjTxt(v.mj)}${v.mj ? ` · ${v.dog} dogovoreno, ${v.mj - v.dog} slobodno` : ''}`;
const utkPrijevozTxt = () => `Za utakmicu je potreban prijevoz: traže se ${UTAKMICA.auta} ${UTAKMICA.auta === 1 ? 'vozač roditelj' : 'vozača roditelja'}.`;
const utkPrijevozBlok = () => { if (!utkPrijevoz() || !utkOtvoreno() || state.utkOtkaz) return ''; const n = UTAKMICA.auta, v = utkVozaci(), m = utkVozMjesta(), moj = utkVozLista().find((x) => x.ja);
  return `<div class="par-train"><div class="meta">Prijevoz na utakmicu</div><div class="rsvp-msg warn">${utkPrijevozTxt()}</div><div class="meta">Prijavljeno ${Math.min(v, n)} od ${n}${v >= n ? ' · popunjeno' : ''} · slobodno ${mjTxt(m.mj - m.dog)}</div>${utkVozLista().filter((x) => !x.ja).map((x) => `<div class="meta">${x.ime}: ${utkVozOpis(x)}</div>`).join('')}${moj ? `<div class="rsvp-msg ok">Voziš: ${utkVozOpis(moj)}</div><div class="row" style="gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn ghost sm" data-utkvozsheet>Uredi mjesta</button><button class="btn ghost sm" data-utkvozim="0">Ipak ne mogu voziti</button></div>` : `<div class="row" style="justify-content:center"><button class="btn" data-utkvozsheet>Mogu voziti</button></div>`}</div>`; };
const utkProtoPrijevoz = () => `<button class="btn ghost sm proto-only" data-utkprotoprij>Prototip: ${utkPrijevoz() ? 'isključi prijevoz' : 'gostovanje s prijevozom (2 vozača)'}</button>`;
function utkVozSheet() { const d = state.utkVozD = { ...(state.utkVoz || { mj: 3, dog: 0 }) };
  const red = (k, naslov, pod) => `<div class="field" style="text-align:center"><label>${naslov}</label><div class="row" style="gap:14px;align-items:center;justify-content:center"><button type="button" class="btn ghost sm" data-utkvm="${k}|-1" aria-label="Manje">−</button><b id="utkvm-${k}" style="min-width:28px;text-align:center;font-size:20px">${d[k]}</b><button type="button" class="btn ghost sm" data-utkvm="${k}|1" aria-label="Više">+</button></div><div class="meta">${pod}</div></div>`;
  modal(`<h2>Prijevoz: ${state.utkVozim ? 'uredi mjesta' : 'mogu voziti'}</h2><div class="meta" style="margin-top:-4px">Voziš Anu, a uz nju možeš povesti još igračica.</div>
    ${red('mj', 'Slobodna mjesta uz Anu', 'Koliko još igračica možeš povesti.')}${red('dog', 'Već dogovoreno', 'Koliko ti je od tih mjesta već dogovoreno s drugim roditeljima.')}
    <div class="rsvp-msg ok" id="utkvm-sazetak"></div>
    <button class="btn block" data-utkvozok>Spremi</button><button class="btn ghost block" data-close>Odustani</button>`); utkVozOsvjezi(); }
function utkVozOsvjezi() { const d = state.utkVozD; if (!d) return; d.dog = Math.min(d.dog, d.mj); ['mj', 'dog'].forEach((k) => { const n = $('#utkvm-' + k); if (n) n.textContent = d[k]; }); const z = $('#utkvm-sazetak'); if (z) z.textContent = `Ana + ${mjTxt(d.mj)}${d.mj ? ` · ${d.dog} dogovoreno, ${d.mj - d.dog} slobodno` : ''}`; }
const UTK_RAZLOZI = ['Bolesna sam', 'Ozljeda', 'Putovanje', 'Obiteljske obveze', 'Škola / ispit'];
const UTK_RAZLOG = { 4: 'Ozljeda' }; // razlozi ostalih pozvanih (izmišljeno)
const utkRazlogZa = (id) => (id === IGR_ID ? state.utkRazlog : UTK_RAZLOG[id]) || '';
const utkSlobodne = () => PLAYERS.filter((p) => !jeSkolaP(p) && !UTK_KANDIDATI.includes(p) && !(state.utkDodatne || []).includes(p.id));
function utkDodatneBlok() { const b = utkBrojevi(); if (!b.ne) return ''; const l = utkSlobodne();
  return `<div class="utk-skip"><b>${b.ne === 1 ? 'Jedna igračica odustaje' : b.ne + ' igračice odustaju'}: pozovi dodatne</b>${l.length ? l.map((p) => `<div class="utk-p"><span>${p.ime}<small class="utk-rz">${p.god}. · ${p.grupe.join(', ')}</small></span><button class="btn sm" data-utkpozovi="${p.id}">Pozovi</button></div>`).join('') : '<div class="meta">Nema slobodnih igračica.</div>'}<div class="meta">Igračice koje nisu na popisu. Pozvana igračica i roditelj potvrđuju dolazak.</div></div>`; }
function utkRazlogSheet(n, rod) { state.utkRz = { n, rod }; const ot = n === 'otkaz';
  modal(`<h2>${rod ? (ot ? 'Zašto Ana ne može doći?' : 'Zašto Ana ne dolazi?') : (ot ? 'Zašto ne možeš doći?' : 'Zašto ne dolaziš?')}</h2><div class="meta" style="margin-top:-4px">${ot ? 'Trener vidi razlog pa te neće birati u momčad.' : 'Trener vidi razlog i može pozvati drugu igračicu.'}</div>
    <div class="sizes">${UTK_RAZLOZI.map((r) => `<button type="button" class="size" data-utkrz="${r}">${r}</button>`).join('')}</div>
    <div class="field"><label>Razlog</label><input class="input" id="utkRazlogTxt" maxlength="80" placeholder="Upiši razlog" autocomplete="off"></div>
    <button class="btn red block" data-utkrazlogok>${ot ? 'Javi treneru' : 'Javi nedolazak'}</button><button class="btn ghost block" data-close>Odustani</button>`); }
function utkOdgovori(n, rod, val, razlog) { const d = val === 'da', rz = !d && razlog ? ` Razlog: ${razlog}.` : '', m = n === 2 ? (utkDruge(IGR_ID)[0] || {}) : UTAKMICA, kad = n === 2 ? `${m.grupa} u ${m.vrijeme}` : `${UTAKMICA.datum} u ${UTAKMICA.vrijeme}`;
  if (n === 2) { state.utkOdg2 = val; state.utkTko2 = rod ? 'roditelj' : 'igracica'; state.utkRazlog2 = d ? '' : razlog; } else { state.utkOdg = val; state.utkTko = rod ? 'roditelj' : 'igracica'; state.utkRazlog = d ? '' : razlog; }
  if (rod) notify('igracica', d ? 'Roditelj je javio dolazak' : 'Roditelj je javio nedolazak', `Roditelj je javio da ${d ? 'dolaziš' : 'ne dolaziš'} na utakmicu ${kad}.${rz}`);
  else notify('roditelj', d ? 'Ana dolazi na utakmicu' : 'Ana ne dolazi na utakmicu', `Ana je javila da ${d ? 'dolazi' : 'ne dolazi'} na utakmicu ${kad}.${rz}`);
  if (n === 1) { const b = utkBrojevi(); notify('trener', `Utakmica: ${b.da} ${brG(b.da, 'dolazi', 'dolaze', 'dolazi')}`, `Ana Horvat ${d ? 'dolazi' : 'ne dolazi'}.${rz} ${brG(b.da, 'Dolazi', 'Dolaze', 'Dolazi')} ${b.da}, ${brG(b.ne, 'ne dolazi', 'ne dolaze', 'ne dolazi')} ${b.ne}, čeka ${b.ceka}.`); }
  render(); toastIn(d ? 'Javljeno: dolazak na utakmicu' : 'Javljeno: nedolazak na utakmicu'); }
const UTK_ODG = { 2: 'da', 3: 'da', 4: 'ne', 5: 'da', 7: 'da' }; // odgovori ostalih pozvanih; Ana (IGR_ID) odgovara sama ili roditelj
const utkOdg = (id) => (id === IGR_ID ? state.utkOdg : UTK_ODG[id] || (state.utkPozOdg || {})[id]) || null;
const utkBrojevi = () => { const o = utkPozvane().map((p) => utkOdg(p.id)); return { ukupno: o.length, da: o.filter((x) => x === 'da').length, ne: o.filter((x) => x === 'ne').length, ceka: o.filter((x) => !x).length }; };
function utkPoruka(kao) { // kao: 'igracica' | 'roditelj'
  const r = state.utkOdg, tko = state.utkTko;
  if (!r) return `<div class="rsvp-msg warn">${kao === 'roditelj' ? 'Ana je pozvana, potvrdite njen dolazak.' : 'U ekipi si, potvrdi svoj dolazak.'}</div>`;
  const dolazi = r === 'da';
  if (kao === 'roditelj') return `<div class="rsvp-msg ${dolazi ? 'ok' : 'no'}">${tko === 'roditelj' ? `Javio si da Ana ${dolazi ? 'dolazi' : 'ne dolazi'} na utakmicu.` : `Ana je javila da ${dolazi ? 'dolazi' : 'ne dolazi'} na utakmicu.`}${!dolazi && state.utkRazlog ? ` Razlog: ${state.utkRazlog}.` : ''}</div>`;
  return `<div class="rsvp-msg ${dolazi ? 'ok' : 'no'}">${tko === 'roditelj' ? `Roditelj je javio da ${dolazi ? 'dolaziš' : 'ne dolaziš'} na utakmicu.` : `Javila si da ${dolazi ? 'dolaziš' : 'ne dolaziš'} na utakmicu.`}${!dolazi && state.utkRazlog ? ` Razlog: ${state.utkRazlog}.` : ''}</div>`;
}
const utkGumbi = (attr, da, ne) => `<div class="rsvp"><button class="${state.utkOdg === 'da' ? 'on yes' : ''}" ${attr}="da">${ic('check', 18)} ${da}</button><button class="${state.utkOdg === 'ne' ? 'on no' : ''}" ${attr}="ne">${ic('x', 18)} ${ne}</button></div>`;
function roditeljUtakmicaPuna(p) {
  const u = UTAKMICA; const ime = p.ime.split(' ')[0];
  let tijelo;
  if (state.utkOtkaz) tijelo = `<div class="rsvp-msg no">${utkOtkazTekst('roditelj')}</div><button class="btn ghost block sm" data-utkotkaz="0">Ipak može</button>`;
  else if (!utkOtvoreno()) tijelo = utkPot() ? `${UTK_NAPOMENA()}<button class="btn ghost block sm" data-utkotkaz="1">${ic('x', 16)} Javi unaprijed da ${ime} ne može doći</button>` : '';
  else tijelo = utkGumbi('data-utkr', 'Dolazi', 'Ne dolazi') + utkPoruka('roditelj');
  return `<div class="par-train"><div class="meta">Iduća utakmica</div>${utkFlags()}${tijelo}</div>${utkPrijevozBlok()}${utkProtoPrijevoz()}${utkDrugaBlok('roditelj')}`;
}
const utkProtoDruga = () => { const m = DRUGE_UTAKMICE[0]; return `<div class="card stack tight">${m.potvrdeno ? `<div class="meta">Druga utakmica istog dana · ${m.grupa} · ${m.gost ? 'gostovanje kod' : 'protiv'} ${m.protivnik} · ${m.vrijeme}</div>` : `<div style="text-align:center"><h3>Kadetska liga</h3><div class="meta"><b>${utkPar(m)}</b></div></div><div class="match-flags nepot"><span>${ic('cal', 14)} Utakmica još nije potvrđena</span></div>`}${utkOtvoreno2() ? `<div class="rsvp-msg ok">Popis objavljen · dolazak u ${utkDolazak2(m)}</div>` : `<div class="meta">Svaka utakmica ima svoj popis, a objavljuje ga trener te momčadi.</div>${m.potvrdeno ? '' : utkZeljaBlok(1)}<button class="proto-only" data-utkobjavi2 style="align-self:flex-start">Prototip: trener ${m.grupa} objavljuje popis (dolazak ${utkDolazak2(m)})</button>`}</div>`; };
function utkTrenerKartica() { return utkTrenerGlavna() + utkProtoDruga(); }
const utkOtkazTrener = () => `<div class="utk-p"><span>Ana Horvat<small class="utk-rz">Razlog: ${state.utkOtkazRazlog}</small></span><i class="utk-s no">Nije u sastavu · javila ${state.utkOtkazTko === 'roditelj' ? 'roditelj' : 'igračica'}</i></div>`;
const UTK_ZDANI = ['Petak 27.11.', 'Subota 28.11.', 'Nedjelja 29.11.'], UTK_ZDOBA = ['Prijepodne', 'Poslijepodne', 'Predvečer'];
const utkZ = (i) => (state.utkZ = state.utkZ || {})[i] = (state.utkZ || {})[i] || { dan: '', doba: '', must: false, poslano: false };
const utkPar = (u) => (u.gost ? `${u.protivnik} – Falcons` : `Falcons – ${u.protivnik}`);
function utkZeljaBlok(i) { const z = utkZ(i), sel = (arr, v, att, ph) => `<select class="input" ${att}="${i}"><option value="">${ph}</option>${arr.map((x) => `<option ${v === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
  if (z.poslano) return `<div class="utk-skip"><b>Tvoja želja za termin</b><div class="meta">${z.dan} · ${z.doba.toLowerCase()}</div>${z.must ? '<div class="meta"><b>Mora biti taj dan</b> zbog drugih obveza.</div>' : ''}<div class="meta">Poslano adminu. Konačni termin potvrđuje admin.</div><button class="btn ghost sm" data-zizm="${i}">Promijeni želju</button></div>`;
  return `<div class="utk-skip"><b>Kad želiš utakmicu?</b><div class="two" style="gap:8px;margin-top:4px"><div class="field" style="margin:0"><label>Dan</label>${sel(UTK_ZDANI, z.dan, 'data-zdan', 'Dan')}</div><div class="field" style="margin:0"><label>Doba dana</label>${sel(UTK_ZDOBA, z.doba, 'data-zdoba', 'Doba')}</div></div><label class="check" style="margin-top:8px"><input type="checkbox" data-zmust="${i}" ${z.must ? 'checked' : ''}> Mora biti taj dan (zbog drugih obveza)</label><button class="btn red block sm" data-zsave="${i}" ${z.dan && z.doba ? '' : 'disabled'} style="margin-top:8px">Pošalji želju adminu</button></div>`; }
function utkTrenerGlavna() {
  const b = utkBrojevi(); const u = UTAKMICA;
  if (!utkPot()) return `<div class="card stack tight"><div style="text-align:center"><h3>${u.natjecanje}</h3><div class="meta"><b>${utkPar(u)}</b></div></div><div class="match-flags nepot"><span>${ic('cal', 14)} Utakmica još nije potvrđena</span></div>${utkZeljaBlok(0)}</div>`;
  if (!utkOtvoreno()) return `<div class="card stack tight"><div class="row"><div class="time-block sm"><b>${u.vrijeme}</b><span>Sub</span></div><div class="grow"><div class="meta">Iduća utakmica · ${u.datum}</div><h3>${u.natjecanje}</h3></div></div>${utkFlags()}
    <div class="utk-skip"><b>Ne mogu na utakmicu</b>${state.utkOtkaz ? `${utkOtkazTrener()}<div class="meta">Ne možeš je izabrati u momčad.</div>` : '<div class="meta">Za sada nitko nije javio da ne može.</div>'}</div>
    ${utkTrenerDvoje()}<div class="field"><label>Dolazak na utakmicu (okupljanje)</label><div class="row" style="gap:8px"><input class="input" id="utkDol" data-maska="vr" inputmode="numeric" maxlength="5" placeholder="hh:mm" autocomplete="off" value="${utkDolazak()}" style="max-width:110px"><button class="btn ghost sm" data-utkdolb="60">1 sat ranije</button><button class="btn ghost sm" data-utkdolb="45">45 min ranije</button></div><div class="meta">Utakmica je u ${u.vrijeme}. Igračice i roditelji vide ovo vrijeme uz popis.</div></div>${utkPrijevoz() ? `<div class="meta">Prijevoz: roditeljima na popisu stiže zahtjev za ${UTAKMICA.auta} vozača.</div>` : ''}<button class="btn red block sm" data-utkobjavi>Objavi popis (${utkPozvane().length} igračica)</button><div class="meta">Kad objaviš popis, pozvane igračice i roditelji potvrđuju dolazak.</div></div>`;
  const st = (id) => { const o = utkOdg(id); return o === 'da' ? ['Dolazi', 'ok'] : o === 'ne' ? ['Ne dolazi', 'no'] : ['Čeka', 'wait']; };
  return `<div class="card stack tight utk-tr"><div class="row"><div class="time-block sm"><b>${u.vrijeme}</b><span>Sub</span></div><div class="grow"><div class="meta">Iduća utakmica · ${u.datum}</div><h3>${u.natjecanje}</h3></div></div>
    <div class="utk-count"><div class="ok"><b>${b.da}</b><span>${brG(b.da, 'dolazi', 'dolaze', 'dolazi')}</span></div><div class="no"><b>${b.ne}</b><span>${brG(b.ne, 'ne dolazi', 'ne dolaze', 'ne dolazi')}</span></div><div class="wait"><b>${b.ceka}</b><span>čeka</span></div></div>
    <div class="progress"><i style="width:${Math.round((b.da + b.ne) / b.ukupno * 100)}%"></i></div><div class="meta">Odgovorilo ${b.da + b.ne} od ${b.ukupno} pozvanih</div>
    <div class="utk-list">${utkPozvane().map((p) => { const [t, c] = st(p.id); return `<div class="utk-p"><span>${p.ime}${utkDvoje(p)}${(state.utkDodatne || []).includes(p.id) ? `<em class="utk-dup">pozvana naknadno</em>${c === 'wait' ? '<small class="utk-rz">Obavijest poslana igračici i roditelju · odgovor što prije</small><span class="row proto-only" style="gap:6px;margin-top:4px"><button class="btn ghost sm proto-only" data-utkpozodg="' + p.id + '|da">Prototip: potvrdila</button><button class="btn ghost sm proto-only" data-utkpozodg="' + p.id + '|ne">Prototip: ne može</button></span>' : ''}` : ''}${c === 'no' && utkRazlogZa(p.id) ? `<small class="utk-rz">Razlog: ${utkRazlogZa(p.id)}</small>` : ''}</span><i class="utk-s ${c}">${t}${p.id === IGR_ID && state.utkOdg && state.utkTko === 'roditelj' ? ' · roditelj' : ''}</i></div>`; }).join('')}</div>
    ${state.utkOtkaz ? `<div class="utk-skip"><b>Nije u sastavu</b>${utkOtkazTrener()}</div>` : ''}
    ${utkPrijevoz() ? `<div class="utk-skip"><b>Prijevoz</b><div class="utk-p"><span>Vozači roditelji</span><i class="utk-s ${utkVozaci() >= UTAKMICA.auta ? 'ok' : 'wait'}">${Math.min(utkVozaci(), UTAKMICA.auta)} od ${UTAKMICA.auta}</i></div>${utkVozLista().map((v) => `<div class="utk-p"><span>${v.ime}</span><i class="utk-s ok">${utkVozOpis(v)}</i></div>`).join('')}<div class="meta">Slobodno ukupno: ${mjTxt(utkVozMjesta().mj - utkVozMjesta().dog)}</div></div>` : ''}
    ${utkDodatneBlok()}
    ${b.ceka ? `${state.utk24 ? `<button class="btn ghost block sm" data-utkpodsjeti>${ic('bell', 16)} Pošalji podsjetnik onima koje čekaju (${b.ceka})</button>` : `<button class="btn ghost block sm" disabled>${ic('bell', 16)} Podsjetnik moguć nakon 24 sata${state.utkPodsjPoslan ? ' od zadnjeg' : ''}</button>`}<div class="meta">Ako nakon 24 sata netko još nije odgovorio, možeš ponovno poslati podsjetnik (${state.utkPodsjPoslan ? 'poslano ' + state.utkPodsjPoslan + '×' : 'još nije poslan'}).</div><button class="btn ghost sm proto-only" data-utk24>Prototip: ${state.utk24 ? 'vrati na manje od 24 sata' : 'prošlo je 24 sata'}</button>` : ''}</div>`;
}
const utkFlags = () => utkPot()
  ? `<div class="utk-info">${UTAKMICA.protivnik ? `<div class="utk-vs">${protLogo(UTAKMICA.protivnik)}<span>${UTAKMICA.gost ? 'gostovanje kod' : 'protiv'} <b>${UTAKMICA.protivnik}</b></span></div>` : ''}${UTAKMICA.zamjena ? '<div class="utk-zam">Zamjena domaćinstva</div>' : ''}<b>${UTAKMICA.natjecanje}</b><div>${UTAKMICA.datum} u ${UTAKMICA.vrijeme}</div>${utkOtvoreno() ? `<div><b>Dolazak u ${utkDolazak()}</b></div>` : ''}<div>${UTAKMICA.dvorana || UTAKMICA.dvoranaUnos}</div></div>`
  : `<div class="match-flags"><span>${ic('cal', 14)} Utakmica još nije potvrđena</span></div>`;
function utakmicaPuna() {
  const u = UTAKMICA;
  return `<div class="card stack tight"><div class="row"><div class="time-block sm"><b>${u.vrijeme}</b><span>Sub</span></div><div class="grow"><div class="meta">Iduća utakmica</div>${u.potvrdeno ? '' : `<h3>${u.natjecanje}</h3><div class="meta">${u.datum} u ${u.vrijeme}</div>`}</div></div>
    ${utkFlags()}
    ${state.utkOtkaz ? `<div class="rsvp-msg no">${utkOtkazTekst('igracica')}</div><button class="btn ghost block sm" data-utkotkaz="0">Ipak mogu</button>`
      : utkOtvoreno() ? `${utkGumbi('data-utk', 'Dolazim', 'Ne dolazim')}${utkPoruka('igracica')}` : utkPot() ? `${UTK_NAPOMENA()}<button class="btn ghost block sm" data-utkotkaz="1">${ic('x', 16)} Javi unaprijed da ne možeš doći</button>` : ''}</div>${utkDrugaBlok('igracica')}`;
}

/* ---------- Iduće utakmice: sažetak na ekranu + prozor s detaljima ---------- */
const utkStatus = (kao) => { const rod = kao === 'roditelj', o = state.utkOdg;
  if (state.utkOtkaz) return [rod ? 'Neće biti u sastavu' : 'Nisi u sastavu', 'no'];
  if (!utkOtvoreno()) return ['Trener još nije izabrao momčad', 'warn'];
  return o === 'da' ? [rod ? 'Dolazi' : 'Dolaziš', 'ok'] : o === 'ne' ? [rod ? 'Ne dolazi' : 'Ne dolaziš', 'no'] : ['Potvrdi dolazak', 'warn']; };
const utkStatus2 = (kao) => { const rod = kao === 'roditelj', o = state.utkOdg2; if (!utkOtvoreno2()) return ['Popis još nije objavljen', 'warn']; return o === 'da' ? [rod ? 'Dolazi' : 'Dolaziš', 'ok'] : o === 'ne' ? [rod ? 'Ne dolazi' : 'Ne dolaziš', 'no'] : ['Potvrdi dolazak', 'warn']; };
const utkSazetak = (kao, ime = 'Ana') => { const [t, c] = utkStatus(kao), dr = utkDruge(IGR_ID);
  const ime2 = kao === 'roditelj' ? 'Ana' : '', gumb = !utkPot() || utkOtvoreno() ? '' : state.utkOtkaz ? `<button type="button" class="btn ghost block sm" data-utkotkaz="0">${kao === 'roditelj' ? 'Ipak može' : 'Ipak mogu'}</button>` : `<button type="button" class="btn ghost block sm" data-utkotkaz="1">${ic('x', 16)} ${kao === 'roditelj' ? 'Javi unaprijed da Ana ne može doći' : 'Javi unaprijed da ne možeš doći'}</button>`;
  return `<div role="button" tabindex="0" class="utk-sum ${kao === 'roditelj' ? 'par-train' : 'card'}" data-utksheet="${kao}">
    <div class="row spread"><div class="meta">Iduće utakmice${dr.length ? ' · ' + (dr.length + 1) : ''}</div><span class="utk-open">Detalji ${ic('chev', 16)}</span></div>
    ${dr.length ? `<div class="meta" style="text-align:left;margin-top:6px">${UTAKMICA.grupa} · ${UTAKMICA.natjecanje}</div>` : ''}${utkFlags()}${utkPot() || state.utkOtkaz ? `<div class="rsvp-msg ${c}">${t}${state.utkOtkaz && state.utkOtkazRazlog ? ` · razlog: ${state.utkOtkazRazlog}` : ''}</div>` : ''}
    ${dr.map((m) => { if (!utkPot2()) return `<div class="utk-sum2"><div class="meta" style="text-align:left">${m.grupa} · ${m.natjecanje}</div><div class="match-flags"><span>${ic('cal', 14)} Utakmica još nije potvrđena</span></div></div>`; const [t2, c2] = utkStatus2(kao); return `<div class="utk-sum2"><div class="meta" style="text-align:left">${m.grupa} · ${m.natjecanje}</div><div class="utk-info"><div class="utk-vs"><span>${m.gost ? 'gostovanje kod' : 'protiv'} <b>${m.protivnik}</b></span></div><div>${m.dat} u ${m.vrijeme} · ${m.dvorana}</div></div><div class="rsvp-msg ${m.sukob && c2 === 'warn' ? 'no' : c2}">${t2}</div></div>`; }).join('')}${gumb ? `<div style="margin-top:8px">${gumb}</div>` : ''}</div>`; };
const utkSheet = (kao) => { state.utkSheet = kao; const rod = kao === 'roditelj';
  overlay(`<div class="row spread" style="margin-bottom:10px"><h2>Iduće utakmice:</h2><button class="btn ghost sm xbtn" data-utksheetx aria-label="Zatvori">${ic('x', 18)}</button></div>
    ${rod ? roditeljUtakmicaPuna(PLAYERS.find((x) => x.id === IGR_ID)) : utakmicaPuna()}`, 'news-sheet'); };
const utkTrSheet = (i) => { state.utkTrSheet = i; overlay(`<div class="utk-own"><div class="row spread utk-hd"><h2>Iduća utakmica</h2><button class="btn ghost sm xbtn" data-utksheetx aria-label="Zatvori">${ic('x', 18)}</button></div><div class="utk-in">${i === 1 ? utkProtoDruga() : utkTrenerGlavna()}</div></div>`, 'm-center'); };
const utakmicaKartica = () => igrSen() ? `<div class="card stack tight"><h3>Iduća utakmica</h3><div class="meta">Seniorke · termin se potvrđuje</div></div>` : utkSazetak('igracica');
const roditeljUtakmica = () => utkSazetak('roditelj');

/* ---------- mobilni zajednički dijelovi ---------- */
function mHeader(naslov, sub, foto = false, cog = true) {
  return `<div class="app-header ${foto ? 'hero' : ''}"><div class="row">${badge()}
    <div class="grow"><h1>${naslov}</h1><div class="sub">${sub}</div></div>
    ${cog && uloga() === 'trener' ? `<button class="cog qr" data-hdrchat aria-label="Chat">${ic('chat', 22)}${chatNova() ? '<span class="chat-dot"></span>' : ''}</button>` : cog && !igrSen() && !['roditelj', 'fan'].includes(uloga()) ? `<button class="cog qr" data-hdrqr aria-label="Skeniraj QR kod">${ic('qr', 22)}</button>` : ''}${cog ? bellBtn() : ''}${cog ? `<button class="cog" data-opt aria-label="Opcije">${ic('cog', 22)}</button>` : ''}</div>
    ${foto ? `<img class="hero-photo" src="${FOTO}" alt="">` : ''}</div>`;
}
function tabbar(uloga, tabs, aktivan) {
  if (igrSen()) tabs = tabs.filter(([id]) => id !== 'falcoini'); // Seniorke ne skupljaju Falcoine (v.331)
  return `<nav class="tabbar">${tabs.map(([id, label, icon]) =>
    `<button class="${id === aktivan ? 'on' : ''}" data-go="${uloga}-${id}"><span class="ico">${ic(icon, 22)}${id === 'novosti' && neprocitano(uloga) ? '<i class="tab-dot"></i>' : ''}</span>${label}</button>`).join('')}</nav>`;
}
function trenRow(t, extra = '') {
  return `<div class="row"><div class="time-block"><b>${t.v}</b><span>do ${t.do}</span></div>
    <div class="grow"><h3>${grupaLabel(t.g)}</h3><div class="meta">${t.d}</div></div>${extra}</div>`;
}
const grupaLabel = (g) => (g === 'U14' ? 'U14/U16/U18' : g); // zajednički trening
const DANI_PUNO = ['Ponedjeljak', 'Utorak', 'Srijeda', 'Četvrtak', 'Petak', 'Subota', 'Nedjelja'];
const RASPORED_NAPOMENA = `<div class="sched-note">${ic('cal', 16)}<span>Raspored za idući tjedan ažurira se <b>subotom</b>.</span></div>`;
// status dolaska po terminu: 'da' | broj minuta kašnjenja (dolazak, ali manje Falcoina) | 'ne'; bez zapisa = trening još nije bio
const DOLAZAK_TJEDAN = { '0-U14-17:30': 'da' }; // prototip: Ana je bila na ponedjeljkovom treningu
const dolazak = (i, t) => DOLAZAK_TJEDAN[`${i}-${t.g}-${t.v}`];
const dolazakStatus = (i, t) => { const v = dolazak(i, t); return v === undefined ? (i < TODAY ? 'ne' : 'cekaj') : v === 'da' ? 'da' : v === 'ne' ? 'ne' : v === 'rano' ? 'rano' : v === 'kr' ? 'kr' : 'kasni'; };
const dotCls = (i, t) => (dolazakStatus(i, t) === 'cekaj' && izPokriva(i) ? 'dot-exc' : ({ da: 'dot-yes', kasni: 'dot-late', rano: 'dot-rano', kr: 'dot-kr', ne: 'dot-no', cekaj: 'dot-wait' })[dolazakStatus(i, t)]);
const minute = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'minutu' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'minute' : 'minuta'}`;
const dolazakTekst = (i, t, rod) => { const s = dolazakStatus(i, t), v = dolazak(i, t); if (s === 'cekaj' && izPokriva(i)) return `Opravdani izostanak: ${state.izostanak.razlog}`; return { da: rod ? 'Ana je bila i odradila' : 'Bila si i odradila', kasni: `${rod ? 'Ana je kasnila' : 'Kasnila'} ${minute(v)}`, ne: rod ? 'Ana nije bila' : 'Nisi bila', cekaj: 'Još nije bio trening' }[s]; };
// utakmice igračice: 'igrala' (odigrane) i 'pozvana' (na popisu za iduću) — izmišljeni podaci
const UTAKMICE_IGR = [
  { dat: 'Sub 28.11.', vr: '11:00', opis: 'Pretkadetska liga · Medveščak', st: 'pozvana', nap: 'termin nije potvrđen' },
  { dat: 'Sub 14.11.', vr: '', opis: 'Pretkadetska liga · Trešnjevka 2009', st: 'igrala', kolo: 'l4-3' },
  { dat: 'Sub 17.10.', vr: '', opis: 'Pretkadetska liga · Studio Zagreb', st: 'igrala', kolo: 'l4-2' },
];
const ANA_ID = 1; // igračica u prototipu
const UTK_NIJE_IGRALA = { 'l4-2': 'ozljeda gležnja' }; // razlog koji je igračica/roditelj javio unaprijed
const UTK_NIJE_U_SASTAVU = ['l4-3']; // trener je nije izabrao, a nije javila nedolazak (bez razloga)
const utkIshod = (u) => { const k = u.kolo ? keloKolo(u.kolo).k : null; if (!k || k.rez === undefined) return { rez: '', linija: 'Rezultat još nije upisan' };
  const mine = (k.strijelci || []).find((x) => x.id === ANA_ID), ime = PLAYERS.find((p) => p.id === ANA_ID).ime.split(' ')[0], rod = uloga() === 'roditelj';
  const nije = UTK_NIJE_IGRALA[u.kolo]; const kos = !nije && UTK_NIJE_U_SASTAVU.includes(u.kolo) ? `<span class="mt-nz">${rod ? ime + ' nije bila' : 'Nisi bila'} u sastavu</span>` : nije ? `<span class="mt-nz">${rod ? ime + ' nije igrala' : 'Nisi igrala'} zbog: ${nije}</span>` : mine && mine.k ? `${rod ? ime + ' je zabila' : 'Zabila si'} <b>${mine.k}</b> ${mine.k === 1 ? 'koš' : 'koševa'}` : `${rod ? ime + ' nije zabila koš' : 'Nisi zabila koš'}`; return { rez: k.rez, linija: kos }; };
const utkIgrRedovi = () => `${UTAKMICE_IGR.map((u) => `<div class="mt"><div class="mt-d"><b>${u.st === 'pozvana' && UTAKMICA.potvrdeno ? UTAKMICA.datum.split(' ')[0].slice(0, 3) + ' ' + UTAKMICA.dat.slice(0, 6) : u.dat}</b><span>${u.st === 'pozvana' && UTAKMICA.potvrdeno ? UTAKMICA.vrijeme : (u.vr || 'odigrano')}</span></div>
  <div class="mt-o"><b>${protLogo((u.opis.split(' · ')[1]) || UTAKMICA.protivnik, 'sm')} ${u.opis}</b>${u.st === 'pozvana' ? (UTAKMICA.potvrdeno ? `<small>${UTAKMICA.dvorana}</small>` : `<small>${u.nap}</small>`) : `<small class="mt-k">${utkIshod(u).linija}</small>`}</div>
  ${u.st === 'pozvana' ? (state.utkOtkaz ? chip('Nije u sastavu', 'danger') : !utkOtvoreno() ? chip('Čeka popis') : state.utkOdg ? chip(state.utkOdg === 'da' ? 'Dolaziš' : 'Ne dolaziš', state.utkOdg === 'da' ? 'ok' : 'danger') : chip('Potvrdi dolazak', 'warn')) : (utkIshod(u).rez ? `<span class="mt-r ${+utkIshod(u).rez.split(' : ')[0] > +utkIshod(u).rez.split(' : ')[1] ? 'w' : 'l'}">${utkIshod(u).rez}</span>` : '<span class="mt-r">odigrano</span>')}</div>`).join('')}`;
const utakmiceIgr = () => `<div class="card sched-matches"><h3>Utakmice</h3>${utkIgrRedovi()}</div>`;
/* Događaji i utakmice momčadi na Rasporedu roditelja i igračice (15.12.) */
const dgKey = (i) => dKey(2026, 10, 23 + i);
const dgZaUlogu = (ul, key, p) => DOGADAJI.filter((x) => x.d === key && (x.v === 'dg' ? skolaVidi(x, ul) : x.v === 'tr' ? p.grupe.includes(x.grupa) : smijeIgrati(p).some((m) => m.naziv === x.grupa)));
const rodMomId = (p) => { const ml = igraLige(p).map((l) => ligaMomcad(l).id); return state.rodMom && ml.includes(state.rodMom) ? state.rodMom : 'ana'; };
function utkMomcadiKartica() {
  const p = igrP(), ime = p.ime.split(' ')[0], sel = rodMomId(p), kratko = (iso) => fanDan(iso).replace(/^(\S{3})\S*/, '$1');
  const lige = igraLige(p), danas = dKey(2026, 10, 24), sve = lige.filter((l) => sel === 'ana' || ligaMomcad(l).id === sel).map((l) => l.kola.map((k) => ({ l, k })));
  // iduća utakmica u svakoj kategoriji (najranija neodigrana), pa sve odigrane od najnovije prema najstarijoj
  const iduce = sve.map((ks) => ks.filter((q) => !q.k.rez && q.k.d >= danas).sort((a, b) => a.k.d.localeCompare(b.k.d))[0]).filter(Boolean).sort((a, b) => a.k.d.localeCompare(b.k.d)), odig = sve.flat().filter((q) => q.k.rez || q.k.d < danas).sort((a, b) => b.k.d.localeCompare(a.k.d)), x = [...iduce, ...odig];
  const red = ({ l, k }) => { const gl = fanGlavna({ l, k }), pot = gl ? UTAKMICA.potvrdeno : k.potvrdeno, ish = k.rez ? utkIshod({ kolo: l.id + '-' + k.k }) : null;
    const proslo = !k.rez && k.d < dKey(2026, 10, 24), vr = k.rez || proslo ? 'odigrano' : gl && UTAKMICA.potvrdeno ? UTAKMICA.vrijeme : k.potvrdeno && k.vr ? k.vr : '';
    const desno = k.rez ? `<span class="mt-r ${+k.nasi > +k.njihovi ? 'w' : 'l'}">${k.nasi} : ${k.njihovi}</span>` : proslo ? '<span class="mt-r">odigrano</span>' : gl ? (state.utkOtkaz ? chip('Nije u sastavu', 'danger') : !utkOtvoreno() ? chip('Čeka popis') : state.utkOdg ? chip(state.utkOdg === 'da' ? 'Dolaziš' : 'Ne dolaziš', state.utkOdg === 'da' ? 'ok' : 'danger') : chip('Potvrdi dolazak', 'warn')) : chip(pot ? 'Potvrđeno' : 'Termin se potvrđuje');
    return `<div class="mt"><div class="mt-d"><b>${kratko(k.d)}</b><span>${vr}</span></div><div class="mt-o"><b>${protLogo(k.prot, 'sm')} ${k.gost ? 'gostovanje kod ' : 'protiv '}${k.prot}</b><small>${l.naziv}${!k.rez && pot ? ' · ' + fanTermin({ l, k }) : ''}</small>${ish ? `<small class="mt-k">${ish.linija}</small>` : ''}</div>${desno}</div>`; };
  const kaps = [['ana', uloga() === 'roditelj' ? ime : 'Sve'], ...lige.map((l) => [ligaMomcad(l).id, ligaMomcad(l).naziv])];
  return `<div class="card sched-matches"><h3>Utakmice</h3>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">${kaps.map(([id, n]) => `<button type="button" class="chip-btn ${id === sel ? 'on' : ''}" data-rodmom="${id}">${n}</button>`).join('')}</div>
    <div id="rodMomList">${x.length ? x.map(red).join('') : '<div class="meta">Još nema utakmica.</div>'}</div></div>`;
}
/* Kalendar kod roditelja (21.12., samo roditelj; igračica ga nema): utakmice momčadi u kojima igra, turniri, putovanja i događaji unaprijed */
const RK_VRSTE = [['ut', 'Utakmice'], ['tu', 'Turniri'], ['pu', 'Putovanja'], ['dg', 'Događaji']];
function rodKalStavke(key) {
  const p = igrSen() ? senPlayer() : PLAYERS[0], ul = igrSen() ? 'igracica' : 'roditelj', st = [];
  if (!state.igrSkola) igraLige(p).forEach((l) => l.kola.filter((k) => k.d === key).forEach((k) => { const gl = fanGlavna({ l, k }), pot = gl ? UTAKMICA.potvrdeno : k.potvrdeno;
    st.push({ k: 'ut', gl: !!gl && !k.rez, naslov: `${k.gost ? 'Gostovanje kod' : 'Protiv'} ${k.prot}`, vr: k.rez ? 'odigrano' : pot ? (gl ? UTAKMICA.vrijeme : k.vr) : '', sub: [l.naziv, k.rez ? `Falcons ${k.nasi} : ${k.njihovi}` : pot ? fanTermin({ l, k }) : 'Termin se potvrđuje'] }); }));
  if (state.igrSkola) senDoma().filter((x) => x.d === key).forEach((x) => st.push({ k: 'ut', naslov: x.naziv, vr: x.vr, sub: [x.mjesto, 'Pozvani ste gledati Seniorke'] }));
  DOGADAJI.filter((x) => dgNa(x, key)).forEach((x) => {
    if (x.v === 'tp' && skolaVidi(x, ul)) st.push({ k: x.tip === 'putovanje' ? 'pu' : 'tu', naslov: x.naziv, vr: x.vr, raspon: x.d2 && x.d2 !== x.d ? `${fanDan(x.d)} – ${fanDan(x.d2)}` : fanDan(x.d), sub: [x.mjesto && 'Mjesto: ' + x.mjesto, x.vr && 'Polazak / početak: ' + x.vr, x.povratak && 'Povratak: ' + x.povratak, x.smjestaj && 'Smještaj: ' + x.smjestaj, x.opis] });
    else if ((x.v === 'dg' || (x.v === 'ut' && state.igrSkola)) && skolaVidi(x, ul)) st.push({ k: 'dg', naslov: x.naziv, vr: x.vr, sub: [x.mjesto, x.opis] });
    else if (!state.igrSkola && x.v === 'ut' && smijeIgrati(p).some((m) => m.naziv === x.grupa)) st.push({ k: 'ut', naslov: x.naziv, vr: x.vr, sub: [x.mjesto] });
    else if (!state.igrSkola && x.v === 'tr' && p.grupe.includes(x.grupa)) st.push({ k: 'dg', naslov: x.naziv, vr: x.vr, sub: [x.mjesto] }); });
  return st;
}
/* Škola košarke (21.12., odluka Mislava): igračica i roditelj iz škole nemaju "Iduće utakmice"; kad admin u Kalendaru napravi događaj (Za koga: Škola košarke ili roditelji/igračice), vide karticu i prozor događaja */
const skolaVidi = (x, ul) => { const pub = x.pub || []; return state.igrSkola ? pub.includes('skola') : pub.includes(ul === 'roditelj' ? 'roditelji' : 'igracice'); };
// Seniorke doma: škola je pozvana da dođe gledati (v.320, odluka Mislava); termini dolaze iz liga Seniorki, ne unose se ručno
const senDoma = () => LIGE.filter((l) => l.grupa === 'Seniorke').flatMap((l) => l.kola.filter((k) => k.d && !k.gost && !k.rez).map((k) => ({ id: `sen-${l.id}-${k.k}`, v: 'dg', sen: true, naziv: `Dođi navijati: Seniorke – ${k.prot}`, d: k.d, vr: k.vr, mjesto: k.mjesto, opis: `Seniorke igraju kod kuće (${l.naziv}). Pozivamo te da dođeš gledati i podržati ih!`, pub: ['skola'] })));
const skolaDogadaji = (ul) => { const danas = dKey(2026, 10, 24); return DOGADAJI.concat(state.igrSkola ? senDoma() : []).filter((x) => (x.v === 'dg' || x.v === 'tp' || x.v === 'ut') && skolaVidi(x, ul) && (x.d2 || x.d) >= danas).sort((a, b) => a.d.localeCompare(b.d)); };
function skolaDogKartica(ul) { const l = skolaDogadaji(ul), vid = state.skolaVid || {};
  const red = (x) => `<div class="rk-sl rk-k-${x.v === 'tp' ? (x.tip === 'putovanje' ? 'pu' : 'tu') : 'dg'}" data-skoladog="${x.id}" role="button" tabindex="0"><div class="rk-sl-d"><b>${fanDan(x.d).split(' ')[0]}</b><span>${fanDan(x.d).split(' ')[1]}</span></div><div class="grow"><h3>${x.naziv}${vid[x.id] ? '' : ' ' + chip('Novo', 'warn')}</h3>${skolaOdgChip(x)}<div class="meta" style="text-align:left">${[x.d2 && x.d2 !== x.d ? `do ${fanDan(x.d2)}` : '', x.vr, x.mjesto].filter(Boolean).join(' · ')}</div></div>${ic('chev', 16)}</div>`;
  return `<div class="card stack"><div class="row spread"><h3>Događaji</h3>${state.igrSkola ? '<span class="meta">škola košarke</span>' : ''}</div>${l.length ? l.slice(0, 3).map(red).join('') : '<div class="meta">Nema najavljenih događaja. Kad klub objavi novi događaj ili druženje, pojavit će se ovdje.</div>'}</div>`; }
// Škola košarke: za druženja, turnire i utakmice dolazak se obavezno potvrđuje (Dolazim / Ne dolazim); za navijanje (pozivi na utakmice Seniorki) nema potvrde (v.323)
const skolaTrebaOdg = (x) => !x.sen;
// Odgovorni trener događaja: njemu stižu odgovori (v.339); admin i trener vide popis tko dolazi / ne dolazi / čeka
const dgRoster = (x) => PLAYERS.filter((p) => !p.neaktivna && ((x.pub || []).includes('skola') && jeSkolaP(p) || (x.pub || []).includes('igracice') && !jeSkolaP(p))).slice(0, 14);
const dgOdgZa = (x, p) => { const r = ((state.dgOdg || {})[x.id] || {})[p.id]; if (r) return r; if (p.id === IGR_ID || p.id === SEN_ID) return null; const k = (p.id * 7 + x.id * 3) % 6; return k === 0 ? { v: 'ne', razlog: ['Bolesna sam', 'Ozljeda', 'Obiteljske obveze', 'Škola / ispit'][p.id % 4] } : k === 1 ? null : { v: 'da', razlog: '' }; }; // prototip: izmišljeni odgovori ostalih
const dgOdgBr = (x) => { const l = dgRoster(x).map((p) => dgOdgZa(x, p)); return { da: l.filter((o) => o && o.v === 'da').length, ne: l.filter((o) => o && o.v === 'ne').length, ceka: l.filter((o) => !o).length }; };
const dgOdgLinija = (x) => { if (!x.odg && !((x.pub || []).some((k) => k === 'igracice' || k === 'skola') && x.v !== 'tr')) return ''; const b = dgOdgBr(x); return `<div class="dg-odg"><span class="meta">Odgovorni trener: <b>${x.odg || 'nije određen'}</b></span>${dgRoster(x).length && x.v !== 'tr' ? `<button class="btn ghost sm" data-dgodg="${x.id}">${b.da} ${brG(b.da, 'dolazi', 'dolaze', 'dolazi')} · ${b.ne} ${brG(b.ne, 'ne dolazi', 'ne dolaze', 'ne dolazi')} · ${b.ceka} čeka</button>` : ''}</div>`; };
function dgOdgSheet(id) { const x = DOGADAJI.find((q) => q.id === id); if (!x) return; const b = dgOdgBr(x), l = dgRoster(x);
  const red = (p) => { const o = dgOdgZa(x, p); return `<div class="row" style="gap:8px;padding:6px 0;border-bottom:1px solid var(--line)"><span class="grow"><b>${p.ime}</b>${o && o.v === 'ne' && o.razlog ? `<div class="meta">Razlog: ${o.razlog}</div>` : ''}</span>${o ? (o.v === 'da' ? chip('Dolazi', 'ok') : chip('Ne dolazi', 'danger')) : chip('Čeka', 'warn')}</div>`; };
  modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">${x.naziv}</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
    <div class="meta">${fanDan(x.d)}${x.d2 && x.d2 !== x.d ? ' – ' + fanDan(x.d2) : ''} · odgovorni trener: <b>${x.odg || 'nije određen'}</b></div>
    <div class="row" style="gap:8px;margin:10px 0">${chip(b.da + ' ' + brG(b.da, 'dolazi', 'dolaze', 'dolazi'), 'ok')}${chip(b.ne + ' ' + brG(b.ne, 'ne dolazi', 'ne dolaze', 'ne dolazi'), 'danger')}${chip(b.ceka + ' čeka', 'warn')}</div>
    <div style="max-height:46vh;overflow:auto">${l.map(red).join('')}</div>
    <button class="btn block" data-fxmodal style="margin-top:12px">U redu</button>`); }
/* Admin vidi tko je od trenera odgovorio na događaj (22.12., v.422); podsjetnik neodgovorenima svakih 24 h */
const dgTrRoster = (x) => posTreneri().filter((o) => !(x.autor && (x.autor.ime === o.ime || (x.autor.uloga === 'admin' && o.ime === 'Mislav Kokotović'))));
const dgTrOdgZa = (x, o) => { if (o.ime === TR_IME) return trDgOdg(x.id); const k = (o.ime.length * 3 + x.id) % 4; return k === 0 ? null : k === 1 ? { v: 'ne', razlog: '' } : { v: 'da', razlog: '' }; }; // prototip: odgovori ostalih trenera izmišljeni
const dgTrBr = (x) => { const l = dgTrRoster(x).map((o) => dgTrOdgZa(x, o)); return { da: l.filter((o) => o && o.v === 'da').length, ne: l.filter((o) => o && o.v === 'ne').length, ceka: l.filter((o) => !o).length }; };
const dgTrLinija = (x) => { if (!(x.pub || []).includes('treneri') || !dgTrRoster(x).length) return ''; const b = dgTrBr(x); return `<div class="dg-odg"><span class="meta">Treneri:</span><button class="btn ghost sm" data-dgtr="${x.id}">${b.da} ${brG(b.da, 'dolazi', 'dolaze', 'dolazi')} · ${b.ne} ${brG(b.ne, 'ne dolazi', 'ne dolaze', 'ne dolazi')} · ${b.ceka} čeka</button></div>`; };
function dgTrSheet(id) { const x = DOGADAJI.find((q) => q.id === id); if (!x) return; const b = dgTrBr(x), l = dgTrRoster(x), pod = (state.dgTrPod || {})[id] || 0;
  const red = (o) => { const r = dgTrOdgZa(x, o); return `<div class="row" style="gap:8px;padding:6px 0;border-bottom:1px solid var(--line)"><span class="grow"><b>${o.ime}</b>${r && r.v === 'ne' && r.razlog ? `<div class="meta">Razlog: ${r.razlog}</div>` : ''}</span>${r ? (r.v === 'da' ? chip('Dolazi', 'ok') : chip('Ne dolazi', 'danger')) : chip('Čeka', 'warn')}</div>`; };
  modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">${x.naziv}</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
    <div class="meta">${fanDan(x.d)}${x.d2 && x.d2 !== x.d ? ' – ' + fanDan(x.d2) : ''}${x.vr ? ' · ' + x.vr : ''} · dolazak trenera</div>
    <div class="row" style="gap:8px;margin:10px 0">${chip(b.da + ' ' + brG(b.da, 'dolazi', 'dolaze', 'dolazi'), 'ok')}${chip(b.ne + ' ' + brG(b.ne, 'ne dolazi', 'ne dolaze', 'ne dolazi'), 'danger')}${chip(b.ceka + ' čeka', 'warn')}</div>
    <div>${l.map(red).join('')}</div>
    ${b.ceka ? `<div class="meta" style="margin-top:10px">Treneri koji nisu odgovorili automatski dobivaju podsjetnik (obavijest i push) svakih 24 sata, dok ne odgovore.${pod ? ` Do sada poslano: ${pod}×.` : ''}</div><button class="btn ghost sm proto-only" data-dgtr24="${id}" style="margin-top:8px">Prototip: prošlo je 24 sata</button>` : ''}
    <button class="btn block" data-fxmodal style="margin-top:12px">U redu</button>`); }
function dgTrPodsjeti(id) { const x = DOGADAJI.find((q) => q.id === id); if (!x) return; const b = dgTrBr(x); if (!b.ceka) return;
  (state.dgTrPod = state.dgTrPod || {})[id] = ((state.dgTrPod || {})[id] || 0) + 1;
  if (!dgTrOdgZa(x, { ime: TR_IME })) notify('trener', 'Podsjetnik: potvrdi dolazak', `Još nisi javio dolaziš li: ${x.naziv} (${fanDan(x.d)}${x.vr ? ' u ' + x.vr : ''}).`);
  render(); dgTrSheet(id); toastIn(`Podsjetnik poslan: ${b.ceka} ${brG(b.ceka, 'treneru', 'trenera', 'trenera')}`); }
const skolaOdg = (id) => (state.skolaOdg || {})[id] || null;
const skolaOdgChip = (x) => { if (!skolaTrebaOdg(x)) return ''; const o = skolaOdg(x.id); return `<div style="margin-top:4px">${o ? (o.v === 'da' ? chip('Dolazi', 'ok') : chip('Ne dolazi', 'danger')) : chip('Potvrdi dolazak', 'warn')}</div>`; };
function skolaOdgBlok(x) {
  if (!skolaTrebaOdg(x)) return `<div class="meta" style="margin-top:12px">Dođi navijati! Dolazak ne trebaš potvrđivati.</div>`;
  const rod = uloga() === 'roditelj', o = skolaOdg(x.id), ime = 'Ana';
  const poruka = o ? `<div class="rsvp-msg ${o.v === 'da' ? 'ok' : 'no'}">${o.tko === 'roditelj' ? (rod ? `Javio si da ${ime} ${o.v === 'da' ? 'dolazi' : 'ne dolazi'}.` : `Roditelj je javio da ${o.v === 'da' ? 'dolaziš' : 'ne dolaziš'}.`) : (rod ? `${ime} je javila da ${o.v === 'da' ? 'dolazi' : 'ne dolazi'}.` : `Javila si da ${o.v === 'da' ? 'dolaziš' : 'ne dolaziš'}.`)}${o.v === 'ne' && o.razlog ? ' Razlog: ' + o.razlog + '.' : ''}</div>` : `<div class="rsvp-msg warn">${rod ? `${ime} se još nije javila. Potvrdi dolazak što prije.` : 'Potvrdi svoj dolazak što prije.'}</div>`;
  return `<div style="margin-top:14px"><div class="meta" style="margin-bottom:6px"><b>${rod ? 'Dolazi li ' + ime + '?' : 'Dolaziš li?'}</b></div><div class="rsvp"><button class="${o && o.v === 'da' ? 'on yes' : ''}" data-skoodg="${x.id}|da">${ic('check', 18)} ${rod ? 'Dolazi' : 'Dolazim'}</button><button class="${o && o.v === 'ne' ? 'on no' : ''}" data-skoodg="${x.id}|ne">${ic('x', 18)} ${rod ? 'Ne dolazi' : 'Ne dolazim'}</button></div>${poruka}</div>`;
}
function skolaNeSheet(id) { const rod = uloga() === 'roditelj'; state.skolaRz = id;
  modal(`<h2>${rod ? 'Zašto Ana ne dolazi?' : 'Zašto ne dolaziš?'}</h2><div class="meta" style="margin-top:-4px">Klub vidi razlog.</div>
    <div class="sizes">${UTK_RAZLOZI.map((r) => `<button type="button" class="size" data-utkrz="${r}">${r}</button>`).join('')}</div>
    <div class="field"><label>Razlog</label><input class="input" id="utkRazlogTxt" maxlength="80" placeholder="Upiši razlog" autocomplete="off"></div>
    <button class="btn red block" data-skorzok>Javi nedolazak</button><button class="btn ghost block" data-close>Odustani</button>`); }
function skolaOdgovori(id, val, razlog) { const x = DOGADAJI.concat(senDoma()).find((q) => String(q.id) === String(id)); if (!x) return; const rod = uloga() === 'roditelj', d = val === 'da';
  (state.skolaOdg = state.skolaOdg || {})[id] = { v: val, tko: rod ? 'roditelj' : 'igracica', razlog: d ? '' : razlog };
  const pid = igrSen() ? SEN_ID : IGR_ID; ((state.dgOdg = state.dgOdg || {})[id] = state.dgOdg[id] || {})[pid] = { v: val, razlog: d ? '' : razlog };
  notify('admin', d ? 'Igračica dolazi' : 'Igračica ne dolazi', `${PLAYERS.find((q) => q.id === pid).ime} ${d ? 'dolazi' : 'ne dolazi'}: ${x.naziv} (${fanDan(x.d)}).${!d && razlog ? ' Razlog: ' + razlog + '.' : ''}`);
  if (x.odg === TR_IME) notify('trener', d ? 'Potvrđen dolazak' : 'Igračica ne dolazi', `${PLAYERS.find((q) => q.id === pid).ime} ${d ? 'dolazi' : 'ne dolazi'}: ${x.naziv} (${fanDan(x.d)}).${!d && razlog ? ' Razlog: ' + razlog + '.' : ''}`);
  const rz = !d && razlog ? ` Razlog: ${razlog}.` : '';
  if (rod) notify('igracica', d ? 'Roditelj je javio dolazak' : 'Roditelj je javio nedolazak', `Roditelj je javio da ${d ? 'dolaziš' : 'ne dolaziš'}: ${x.naziv} (${fanDan(x.d)}).${rz}`);
  else if (!igrSen()) notify('roditelj', d ? 'Ana dolazi' : 'Ana ne dolazi', `Ana je javila da ${d ? 'dolazi' : 'ne dolazi'}: ${x.naziv} (${fanDan(x.d)}).${rz}`);
  render(); toastIn(d ? 'Javljeno: dolazak' : 'Javljeno: nedolazak'); }
function skolaDogSheet(id) { const x = DOGADAJI.concat(senDoma()).find((q) => String(q.id) === String(id)); if (!x) return; (state.skolaVid = state.skolaVid || {})[id] = true; render();
  const red = (l, v) => v ? `<div class="row" style="gap:10px;align-items:flex-start;margin-top:8px"><b style="min-width:92px">${l}</b><span class="grow">${v}</span></div>` : '';
  modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">${x.naziv}</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
    ${red('Kada', x.d2 && x.d2 !== x.d ? `${fanDan(x.d)} – ${fanDan(x.d2)}` : fanDan(x.d))}${red(x.v === 'tp' ? 'Polazak' : 'Vrijeme', x.vr ? x.vr + (x.do ? '–' + x.do : '') : '')}${red('Mjesto', x.mjesto)}${red('Povratak', x.povratak)}${red('Smještaj', x.smjestaj)}${red('Napomena', x.opis)}${skolaOdgBlok(x)}
    <button class="btn block" data-fxmodal style="margin-top:16px">U redu</button>`); }
const rodSljedece = () => { if (state.igrSkola) return skolaDogKartica('roditelj'); const danas = dKey(2026, 10, 24), rows = [];
  for (let i = 0; i <= 10; i++) { const d = new Date(2026, 10, 24 + i), key = dKey(d.getFullYear(), d.getMonth(), d.getDate());
    rodKalStavke(key).forEach((x) => { if (!rows.some((r) => r.x.naslov === x.naslov && r.x.raspon && r.x.raspon === x.raspon)) rows.push({ key, x }); }); }
  const lista = rows.map(({ key, x }) => { const [ut, uc] = x.gl ? utkStatus('roditelj') : ['', ''], sub = (x.sub || []).filter(Boolean).slice(0, 2).join(' · '), vr = x.vr && x.vr !== 'odigrano' ? x.vr : '';
    return `<div class="rk-sl rk-k-${x.k}" ${x.gl ? 'data-utksheet="roditelj"' : `data-rodsljedece="${key}"`} role="button" tabindex="0"><div class="rk-sl-d"><b>${fanDan(key).split(' ')[0]}</b><span>${fanDan(key).split(' ')[1]}</span></div><div class="grow"><h3>${x.naslov}</h3><div class="meta" style="text-align:left">${[x.raspon, vr, sub].filter(Boolean).join(' · ')}</div>${ut ? `<div class="rsvp-msg ${uc}" style="margin-top:6px">${ut}</div>` : ''}</div>${ic('chev', 16)}</div>`; }).join('');
  return `<div class="card stack"><div class="row spread"><h3>Sljedeće na rasporedu</h3><span class="meta">idućih 10 dana</span></div>${lista || '<div class="meta">Nema događanja u idućih 10 dana.</div>'}</div>`; };
function rodKalendar() {
  const { y, m } = state.rodKMj || (state.rodKMj = { y: 2026, m: 10 }), skr = state.rodKF || (state.rodKF = {}), danas = dKey(2026, 10, 24), vid = (key) => rodKalStavke(key).filter((x) => !skr[x.k]);
  let sel = state.rodKDan; if (!sel) { for (let i = 0; i < 120 && !sel; i++) { const d = new Date(2026, 10, 24 + i), key = dKey(d.getFullYear(), d.getMonth(), d.getDate()); if (rodKalStavke(key).length) sel = key; } state.rodKDan = sel = sel || danas; }
  const off = (new Date(y, m, 1).getDay() + 6) % 7, dani = new Date(y, m + 1, 0).getDate(), cells = [];
  for (let i = 0; i < off; i++) cells.push(null); for (let d = 1; d <= dani; d++) cells.push(d); while (cells.length % 7) cells.push(null);
  const grid = cells.map((d) => { if (!d) return '<i class="fk-c empty"></i>'; const key = dKey(y, m, d), u = vid(key);
    return `<button type="button" class="fk-c ${key === danas ? 'today' : ''} ${key === sel ? 'sel' : ''} ${u.length ? 'has' : ''}" data-rodkdan="${key}"><span>${d}</span><span class="fk-t">${[...new Set(u.map((x) => x.k))].map((k) => `<i class="k-${k}"></i>`).join('')}</span></button>`; }).join('');
  const [sy, sm, sd] = sel.split('-').map(Number), du = vid(sel);
  const buduci = DOGADAJI.filter((x) => x.v === 'tp' && (x.pub || []).includes(igrSen() ? 'igracice' : 'roditelji') && (x.d2 || x.d) >= danas && !skr[x.tip === 'putovanje' ? 'pu' : 'tu']).sort((a, b) => a.d.localeCompare(b.d));
  const kar = (x) => `<div class="card fan-utk rk-k-${x.k}"><div class="row spread"><div class="meta">${x.raspon || (x.vr && x.vr !== 'odigrano' ? x.vr : x.vr || '')}</div>${chip({ ut: 'Utakmica', tu: 'Turnir', pu: 'Putovanje', dg: 'Događaj' }[x.k], x.k === 'ut' ? 'danger' : x.k === 'tu' ? 'warn' : x.k === 'pu' ? 'navy' : 'ok')}</div><div class="utk-vs"><span><b>${x.naslov}</b></span></div>${x.sub.filter(Boolean).map((t) => `<div class="meta">${t}</div>`).join('')}</div>`;
  return `<div class="fk-bar"><button class="btn ghost sm" data-rodkmj="-1" aria-label="Prethodni mjesec">‹</button><h3>${MJESECI[m]} ${y}.</h3><button class="btn ghost sm" data-rodkmj="1" aria-label="Sljedeći mjesec">›</button></div>
    <div class="card fk-card"><div class="fk-head">${DANI.map((x) => `<span>${x}</span>`).join('')}</div><div class="fk-grid">${grid}</div>
      <div class="fk-leg">${RK_VRSTE.map(([k, l]) => `<button type="button" class="rk-leg ${skr[k] ? 'off' : ''}" data-rodkf="${k}"><i class="k-${k}"></i>${l}</button>`).join('')}</div></div>
    <div class="section-title">${sd}. ${MJ_GEN[sm - 1]}</div>${du.map(kar).join('') || '<div class="meta">Nema ničega ovaj dan.</div>'}
    ${buduci.length ? `<div class="section-title">Turniri i putovanja koji slijede</div><div class="card">${buduci.map((x) => `<div class="mt" data-rodkdan="${x.d}" role="button" tabindex="0" style="cursor:pointer"><div class="mt-d"><b>${fanDan(x.d)}</b><span>${x.d2 && x.d2 !== x.d ? '– ' + fanDan(x.d2) : ''}</span></div><div class="mt-o"><b>${x.naziv}</b><small>${x.mjesto || ''}</small></div>${chip(x.tip === 'putovanje' ? 'Putovanje' : 'Turnir', x.tip === 'putovanje' ? 'navy' : 'warn')}</div>`).join('')}</div>` : ''}`;
}
function rasporedScreen(filterGrupe, tocke = false, tockeGrupe = [], ulogaDg = null) {
  const PR0 = igrSen() ? senPlayer() : PLAYERS[0];
  const redovi = DANI_PUNO.map((ime, i) => {
    const lista = (TRENINZI[i] || []).filter((t) => ulogaDg ? trZa(PR0, i, t) : (!filterGrupe || filterGrupe.includes(t.g)));
    return `<div class="sd ${i === TODAY ? 'today' : ''} ${i < TODAY ? 'past' : ''}"><div class="sd-day"><b>${DANI[i]}</b><span>${23 + i}.11.</span></div>
      <div class="sd-list">${lista.length || (ulogaDg && dgZaUlogu(ulogaDg, dgKey(i), PR0).length) ? (ulogaDg ? dgZaUlogu(ulogaDg, dgKey(i), PR0).map((x) => `<div class="sd-t"><b>${x.vr}${x.do ? '–' + x.do : ''}</b><span>${x.naziv}</span><small>${x.mjesto || ''}</small></div>`).join('') : '') + lista.map((t) => { const pok = (tocke || tockeGrupe.includes(t.g)) && (i < TODAY || dolazak(i, t) || izPokriva(i)), dc = pok ? dotCls(i, t) : ''; return `<div class="sd-t ${dc ? 'r-' + dc.slice(4) : ''}"><b>${t.v}–${t.do}</b><span>${grupaLabel(t.g)}</span><small>${t.d}</small>${dc ? `<i class="${dc}"></i>` : ''}</div>`; }).join('') : '<div class="sd-none">—</div>'}</div></div>`;
  }).join('');
  if (ulogaDg === 'roditelj' || (ulogaDg === 'igracica' && igrSen())) { const pr = state.rodPrik || 'tjedan', tg = `<div class="row rk-tog" style="gap:6px;margin:18px 0 12px;justify-content:center">${[['tjedan', 'Tjedan'], ['kalendar', 'Kalendar']].map(([k, l]) => `<button type="button" class="chip-btn ${pr === k ? 'on' : ''}" data-rodprik="${k}">${l}</button>`).join('')}</div>`; if (pr === 'kalendar') return tg + rodKalendar(); return `${tg}${RASPORED_NAPOMENA}<div class="card sched-week">${redovi}</div>${state.igrSkola ? '' : utkMomcadiKartica()}`; }
  return `${RASPORED_NAPOMENA}<div class="card sched-week">${redovi}</div>${state.igrSkola ? '' : tocke ? izostanakKartica() + utkMomcadiKartica() : tockeGrupe.length ? utkMomcadiKartica() : ''}`;
}

/* ---------- PROFIL IGRAČICE (isti sadržaj, vidljivost po ulozi) ---------- */
const MAJICA = ['140', '152', '164', '152', '140', '128', '152', '164', '164', '164', 'M', '116'];
// Momčadi za natjecanje (13.12.): smije igrati tko je rođena u rasponu godišta [star = najstarije, mlad = najmlađe]; null = bez granice. Škola košarke nije ni u jednom sastavu.
// SEZONA (14.12.): službeno počinje 1.7.; godišta se računaju iz dobi na početku sezone, pa se SAMA pomiču svake godine 1.7. (nema ručnog podešavanja).
const _danas = new Date(), SEZONA_POC = _danas.getMonth() >= 6 ? _danas.getFullYear() : _danas.getFullYear() - 1;
const SEZONA_NAT = `${SEZONA_POC}./${String((SEZONA_POC + 1) % 100).padStart(2, '0')}.`;
// Šifra člana (iz Relaga): godina sezone upisa + neprekidni redni broj (2026303 = 303. član, upisana u sezoni 2026./27.); nova sezona počinje 1.7.
const sifraSeq = (p) => 302 - (PLAYERS.length - p.id), sifraGod = (p) => (p.id <= 8 ? 2024 : p.id <= 16 ? 2025 : 2026);
PLAYERS.forEach((p) => { if (!p.sifra) p.sifra = `${sifraGod(p)}${String(sifraSeq(p)).padStart(3, '0')}`; });
const sifraSlj = () => { const mx = Math.max(...PLAYERS.map((p) => +String(p.sifra).slice(4)), ...PRIJAVE_SIFRE.map((x) => +String(x).slice(4))); return `${SEZONA_POC}${String(mx + 1).padStart(3, '0')}`; };
const PRIJAVE_SIFRE = [];

/* ---------- Uplatnice (izgled kao u Relagu; 2D barkod HUB3 / PDF417) ---------- */
const KLUB_PODACI = { naziv: 'Ženski košarkaški klub Falcons Zagreb', adresa: 'Drage Gervaisa 32', grad: '10000 Zagreb', oib: '00000000000', iban: 'HR1210010051863000160' }; // izmišljeno; u pravoj aplikaciji iz postavki kluba
const UPL_MJ = { god: 2026, mj: 12, naziv: 'Prosinac', rok: '31.12.2026.' };
const rodDij = () => { const d = rodDjeca(); return d.find((x) => x.id === state.clDijete) || d[0]; };
const rodPrekidac = (p) => rodDjeca().length > 1 ? `<div class="row rod-dij" style="gap:8px;margin-top:14px">${rodDjeca().map((d) => `<button class="btn ${d.id === p.id ? '' : 'ghost'} sm grow" data-cldij="${d.id}" style="display:flex;align-items:center;justify-content:center;gap:8px">${av(d, 'sm')}${d.ime.split(' ')[0]}</button>`).join('')}</div>` : '';
const rodDjeca = () => (state.rodDvoje ? [PLAYERS[0], PLAYERS.find((x) => x.id === 11)] : [PLAYERS[0]]); // roditelj u prototipu: jedno dijete (Ana); prekidač za primjer s dvoje djece
const platiteljTxt = (p) => { const r = (p.roditelj || '').split(' '); return r.length > 1 ? `${r.slice(1).join(' ')} ${r[0]}` : (p.roditelj || ''); }; // "Prezime Ime" kao u Relagu
const GR_IZNOS_ZAD = { 'U12': 55, 'U14': 55, 'U16': 55, 'SEN': 0, 'Škola košarke': 40 };
const grIznosMap = () => (state.grIznos = state.grIznos || { ...GR_IZNOS_ZAD });
const grIznos = (g) => { const m = grIznosMap(); const k = Object.keys(m).find((x) => (g || '').startsWith(x)); return k ? m[k] : CLAN_IZNOS; };
const sibGratis = (p) => { if (!p.roditelj || p.roditelj === '—' || p.neaktivna) return false; const br = PLAYERS.filter((x) => x.roditelj === p.roditelj && !x.neaktivna).sort((x, y) => x.id - y.id); const ix = br.findIndex((x) => x.id === p.id); return ix >= 2 && (ix + 1) % 3 === 0; }; // svako treće dijete istog roditelja je besplatno
// Upisnina (v.258): jednokratna, 30 €, plaća se treneru na ruke (izvan uplatnica); bilježi trener (admin do tada ručno); članice preuzete iz Relaga su označene kao plaćene
const UPISNINA = 30;
const upisInfo = (p) => p.upisnina || { placena: true, migr: true };
const upisPlacena = (p) => !!upisInfo(p).placena;
const IZUZ_RAZLOZI = ['Odluka kluba', 'Ugovor o sportskom usavršavanju', 'Sponzorstvo'];
// Izuzeće od članarine (najviši prioritet, ne plaća se nigdje): ručno (p.izuzece + neobavezno p.izuzeceDo "vrijedi do") ili automatski za svako treće dijete istog roditelja (v.257)
const _dDat = (x) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})\.?$/.exec(String(x || '').trim()); if (!m) return null; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 ? d : null; };
const izuzDo18 = (p) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(detalji(p).rod || ''); return m ? `${m[1]}.${m[2]}.${+m[3] + 18}` : ''; }; // dan kad igračica navrši 18 godina
const izuzIstekao = (p) => { if (!p.izuzece || !p.izuzeceDo) return false; const d = _dDat(p.izuzeceDo), t = new Date(); t.setHours(0, 0, 0, 0); return !!d && d < t; };
// izuzeće važi samo unaprijed: stari dug ostaje i mora se podmiriti (v.259)
const izuzCist = (p) => izuz(p) && p.clanarina !== 'late';
const izuzRazlog = (p) => (p.izuzece && !izuzIstekao(p)) ? p.izuzece : sibGratis(p) ? 'Treće dijete u klubu' : '';
const izuz = (p) => !!izuzRazlog(p);
const uplIznosP = (p) => izuz(p) ? 0 : (state.uplIznos || {})[p.id] ?? (sibGratis(p) ? 0 : grIznos(p.grupe[0]));
const uplPodaci = (p, iznos) => ({ platitelj: platiteljTxt(p), iznos, model: 'HR00', poziv: `${p.sifra}-${UPL_MJ.god}-${String(UPL_MJ.mj).padStart(2, '0')}`, opis: `Članarina za ${UPL_MJ.naziv}  Dospijeće: ${UPL_MJ.rok}` });
const hub3 = (u) => ['HRVHUB30', 'EUR', String(Math.round(u.iznos * 100)).padStart(15, '0'), u.platitelj, '', '', KLUB_PODACI.naziv, KLUB_PODACI.adresa, KLUB_PODACI.grad, KLUB_PODACI.iban, u.model, u.poziv, 'OTHR', u.opis, ''].join('\n');
const uplBarkod = (u) => { try { return window.bwipjs.toSVG({ bcid: 'pdf417', text: hub3(u), eclevel: 4, columns: 9, rowmult: 5, scale: 2 }); } catch (e) { return '<small>Barkod nije dostupan</small>'; } };


/* ---------- Članarine (admin): Pregled / Izrada / Dugovanja ---------- */
const CL_MJESECI = ['Listopad', 'Studeni', 'Prosinac'];
const clMj = (p) => p.clanarina === 'late' ? ['late', 'late', 'open'] : p.clanarina === 'due' ? ['ok', 'ok', 'open'] : ['ok', 'ok', 'ok']; // stanje po mjesecima (prototip)
const SEZ_MJ = [['Rujan', 'R'], ['Listopad', 'L'], ['Studeni', 'S'], ['Prosinac', 'P'], ['Siječanj', 'S'], ['Veljača', 'V'], ['Ožujak', 'O'], ['Travanj', 'T'], ['Svibanj', 'S'], ['Lipanj', 'L']]; // članarina se plaća 10 mjeseci: od rujna do lipnja (sezona službeno počinje 1.7., ali srpanj i kolovoz se ne plaćaju)
const clKocke = (p) => { if (izuzCist(p)) return `<div class="cl-kocke">${SEZ_MJ.map(([n], i) => `${i === 4 ? '<b class="cl-god"></b>' : ''}<i class="ck ex" title="${n}: izuzeta od članarine"></i>`).join('')}</div>`; const m = clMj(p), st = (i) => i < 1 ? 'ok' : i < 4 ? m[i - 1] : UPLATE.some((u) => u.st === 'pre' && u.clan === p.ime && u.mj === i) ? 'ok' : 'fut'; // Ruj plaćeno, Lis–Pro iz stanja, ostalo još nije
  return `<div class="cl-kocke">${SEZ_MJ.map(([n], i) => { const x = st(i); return `${i === 4 ? '<b class="cl-god"></b>' : ''}<i class="ck ${x}" title="${n}: ${{ ok: 'plaćeno', late: 'dugovanje', open: 'čeka uplatu', fut: 'još nije' }[x]}"></i>`; }).join('')}</div>`; };
const clMjChip = (x) => x === 'ok' ? chip('Plaćeno', 'ok') : x === 'late' ? chip('Dugovanje', 'danger') : chip('Čeka', 'warn');
const izvIznos = (l) => l.reduce((z, u) => z + (+u.iznos || 0), 0);
const izvStavke = (br) => UPLATE.filter((u) => String(u.izv) === String(br));
const izvRev = (br) => izvStavke(br).filter((u) => u.st === 'review').length;
const izvStatus = (br) => { const n = izvRev(br); return n ? chip(`Za pregled (${n})`, 'warn') : chip('Obrađen', 'ok'); }; // zeleno: sve sparene; žuto: treba pomoć
// Treća osoba (v.252): platitelj uplate nije roditelj na profilu članice (baka, sponzor, račun na drugo ime); samo informacija adminu, ne blokira sparivanje
const _nrm = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toUpperCase().replace(/[^A-Z ]/g, '').trim();
const DRUGI_ROD = { 1: ['Tomislav Horvat'] };
// Spol roditelja (upisuje se pri registraciji, 'Ž' / 'M'): aplikacija piše u muškom ili ženskom rodu. Nepoznat spol: oblik s kosom crtom.
const RODITELJI_SPOL = { 'Marija Horvat': 'Ž', 'Tomislav Horvat': 'M' };
const spolTxt = (ime, m, z) => { const s = RODITELJI_SPOL[ime]; return s === 'M' ? m : s === 'Ž' ? z : `${m} / ${z}`; };
function trecaOsoba(u) {
  if (u.st !== 'ok' && u.st !== 'pre') return false;
  const p = PLAYERS.find((x) => x.ime === u.clan); if (!p) return false;
  const pl = _nrm(u.platitelj).split(' ').filter(Boolean); if (!pl.length) return false;
  return ![p.roditelj, ...(DRUGI_ROD[p.id] || [])].filter(Boolean).some((r) => { const t = _nrm(r).split(' '); const pr = t[t.length - 1], im = t[0]; return pl.includes(pr) && pl.some((w) => w === im || (w.length === 1 && w === im[0])); });
}
const trecaChip = (u) => trecaOsoba(u) ? ` <span class="chip warn" title="Platitelj nije roditelj na profilu članice">Treća osoba</span>` : '';
const izvStChip = (u) => u.st === 'ok' ? chip('Spareno', 'ok') : u.st === 'pre' ? `<span class="row" style="gap:6px;flex-wrap:wrap">${chip('Preplata', 'warn')}<span class="meta">prebačeno na ${u.prenos}</span></span>` : u.st === 'review' ? `<span class="row" style="gap:8px;flex-wrap:nowrap">${chip('Za pregled', 'warn')}<button class="btn red sm" data-izvrev="${UPLATE.indexOf(u)}">Pregledaj</button></span>` : chip('Preskočeno');
const izvRevSheet = (u) => { const kand = u.kand || [], ostale = PLAYERS.filter((p) => !p.neaktivna && !kand.some((k) => k.ime === p.ime));
  return `<div class="row spread" style="margin-bottom:8px"><h3 style="margin:0">Pregled uplate</h3><button class="btn ghost" data-close>Zatvori</button></div>
  <div class="card" style="padding:12px;margin-bottom:12px"><div class="row spread"><b>${u.platitelj}</b><b>${fmt(u.iznos)} €</b></div><div class="meta">Datum uplate ${u.dat} · izvod br. ${u.izv}</div><div class="meta">Opis: ${u.opis}</div><div class="meta">Poziv na broj: nije prepoznat</div></div>
  <div class="section-title" style="padding:0 0 6px">Spari s članicom</div>
  ${kand.map((k, i) => `<label class="row" style="gap:8px;padding:8px 0;border-bottom:1px solid #eef1f5"><input type="radio" name="izvk" value="${k.ime}" ${i === 0 ? 'checked' : ''}><span class="grow"><b>${k.ime}</b><span class="meta"> · članarina ${fmt(k.iznos)} €</span></span>${k.iznos === u.iznos ? chip('Iznos se podudara', 'ok') : chip('Iznos se razlikuje', 'warn')}</label>`).join('')}
  <div style="margin:10px 0 14px"><div class="meta" style="margin-bottom:4px">Druga članica:</div><input class="input" id="izvkQ" data-izvq placeholder="Počni upisivati ime ili prezime…" autocomplete="off"><div id="izvkRes" style="margin-top:6px"></div></div>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn red grow" data-izvspari="${UPLATE.indexOf(u)}">Spari s članicom</button><button class="btn ghost" data-izvnije="${UPLATE.indexOf(u)}">Nije članarina</button><button class="btn ghost" data-close>Odgodi</button></div>`; };
// Kad se uplata premjesti, promijeni ili obriše: članica kojoj više nijedna uplata nije sparena vraća se u "Čeka uplatu" (v.255)
const izvOsvjezi = (ime) => { const p = PLAYERS.find((x) => x.ime === ime); if (!p || p.clanarina !== 'ok') return false; if (UPLATE.some((u) => u.clan === ime && (u.st === 'ok' || u.st === 'pre'))) return false; p.clanarina = 'due'; return true; };
// Uređivanje pojedine stavke izvoda (v.254): datum, platitelj, opis, iznos i sparena članica
const izvUredSheet = (u) => { const i = UPLATE.indexOf(u), cl = PLAYERS.filter((p) => !p.neaktivna || p.ime === u.clan), sel = u.st === 'review' ? 'review' : u.st === 'none' ? 'none' : u.clan;
  return `<div class="row spread" style="margin-bottom:10px"><h3 style="margin:0">Uredi uplatu</h3><button class="btn ghost" data-close>Zatvori</button></div>
  <div class="meta" style="margin-bottom:10px">Izvod br. ${u.izv}. Izmjena vrijedi samo za ovu stavku.</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label>Datum uplate</label><input class="input" id="uvDat" value="${u.dat}" placeholder="dd.mm."></div><div class="field"><label>Iznos (€)</label><input class="input" id="uvIzn" inputmode="decimal" value="${String(u.iznos).replace('.', ',')}"></div></div>
  <div class="field"><label>Platitelj</label><input class="input" id="uvPl" value="${u.platitelj}"></div>
  <div class="field"><label>Opis</label><input class="input" id="uvOp" value="${u.opis}"></div>
  <div class="field"><label>Sparena članica</label><select class="input" id="uvCl"><option value="review" ${sel === 'review' ? 'selected' : ''}>Nije sparena (za pregled)</option><option value="none" ${sel === 'none' ? 'selected' : ''}>Nije članarina</option>${cl.map((p) => `<option value="${p.ime}" ${sel === p.ime ? 'selected' : ''}>${p.ime}</option>`).join('')}</select></div>
  <small class="err" id="uvErr" style="display:block;min-height:18px;margin-bottom:6px"></small>
  <div class="row" style="gap:8px"><button class="btn red grow" data-uplred2="${i}">Spremi</button><button class="btn ghost" data-close>Odustani</button><button class="btn ghost" data-uplbris="${i}" style="color:var(--red)">Obriši</button></div>`; };
const izvTablica = (iz) => { const st = izvStavke(iz.br); return `<div class="meta" style="margin-bottom:10px">Datum izvoda ${iz.dat} · učitan ${iz.ucit}</div>${st.length ? `<table class="tbl"><thead><tr><th>Datum</th><th>Platitelj</th><th>Opis</th><th>Iznos</th><th>Sparena članica</th><th>Status</th><th></th></tr></thead><tbody>${st.map((u) => `<tr><td>${u.dat}</td><td><b>${u.platitelj}</b>${trecaChip(u)}</td><td>${u.opis}</td><td>${fmt(u.iznos)} €</td><td>${u.clan}</td><td>${izvStChip(u)}</td><td style="text-align:right"><button type="button" class="btn ghost sm" title="Uredi uplatu" aria-label="Uredi uplatu" data-uplred="${UPLATE.indexOf(u)}">${ic('edit', 16)}</button></td></tr>`).join('')}</tbody></table>` : '<div class="meta" style="padding:18px 0">Na ovom izvodu nema uplata.</div>'}`; };
const clanUplatePopis = () => { const br = state.izvBr && IZVODI.some((x) => String(x.br) === String(state.izvBr)) ? state.izvBr : (IZVODI[0] || {}).br, iz = IZVODI.find((x) => String(x.br) === String(br)), st = iz ? izvStavke(iz.br) : [];
  return `<div class="dropzone mini"><span style="color:var(--navy);display:flex">${ic('upload', 24)}</span>
      <div class="grow"><b style="color:var(--text)">Povuci Erste izvod (WRI) ovdje</b></div>
      <button class="btn sm" data-toast="U pravoj aplikaciji se ovdje učitava izvod">Odaberi datoteku</button></div>
    <div class="izv-grid"><div class="card izv-list"><div class="section-title" style="padding:0 0 8px">Povijest izvoda</div>${IZVODI.map((x) => { const l = izvStavke(x.br); return `<button type="button" class="izv-it ${String(x.br) === String(br) ? 'on' : ''}" data-izv="${x.br}"><div class="row spread"><b>Izvod br. ${x.br}</b><span class="meta">${x.dat}</span></div><div class="row spread" style="margin-top:4px"><span class="meta">${l.length} uplata · ${fmt(izvIznos(l))} €</span>${izvStatus(x.br)}</div></button>`; }).join('')}</div>
    <div class="card fill izv-det" style="padding:0">${iz ? `<div class="izv-h"><div><b style="font-size:16px">Izvod br. ${iz.br}</b><div class="meta">${iz.dat} · učitan ${iz.ucit}</div></div><div style="text-align:right"><div class="meta">${st.length} uplata</div><b>${fmt(izvIznos(st))} €</b></div></div>${st.length ? `<table class="tbl"><thead><tr><th>Datum</th><th>Platitelj</th><th>Opis</th><th>Iznos</th><th>Sparena članica</th><th>Status</th><th></th></tr></thead><tbody>${st.map((u) => `<tr><td>${u.dat}</td><td><b>${u.platitelj}</b>${trecaChip(u)}</td><td>${u.opis}</td><td>${fmt(u.iznos)} €</td><td>${u.clan}</td><td>${izvStChip(u)}</td><td style="text-align:right"><button type="button" class="btn ghost sm" title="Uredi uplatu" aria-label="Uredi uplatu" data-uplred="${UPLATE.indexOf(u)}">${ic('edit', 16)}</button></td></tr>`).join('')}</tbody></table>` : '<div class="meta" style="padding:18px">Na ovom izvodu nema uplata.</div>'}` : ''}</div></div>`; };
const clanUplate = () => clanUplatePopis();
const uplPoslano = () => { if (!state.uplPos) state.uplPos = new Set(PLAYERS.filter((p) => p.clanarina !== 'due').map((p) => p.id)); return state.uplPos; }; // kome je uplatnica za mjesec već poslana (prototip: ok i kasne; "čeka" još ne)
const clKockeZagl = () => `<div class="cl-kocke cl-zagl"><div class="cl-gr"><b class="cl-god-l">${SEZONA_POC}</b><div class="cl-kocke">${SEZ_MJ.slice(0, 4).map(([n, k]) => `<span title="${n}">${k}</span>`).join('')}</div></div><b class="cl-god"></b><div class="cl-gr"><b class="cl-god-l">${SEZONA_POC + 1}</b><div class="cl-kocke">${SEZ_MJ.slice(4).map(([n, k]) => `<span title="${n}">${k}</span>`).join('')}</div></div></div>`;
// Pregled članarina = sve izrađene i poslane članarine (uplatnice) sa statusom
const uplStatus = (p) => !uplPoslano().has(p.id) ? ['izr', 'Izrađena', 'navy'] : p.clanarina === 'ok' ? ['pl', 'Plaćeno', 'ok'] : p.clanarina === 'late' ? ['kas', 'Dugovanje', 'danger'] : ['pos', 'Čeka uplatu', 'warn'];
const CL_ROKOVI = [[9, 'Rujan', 2026, '30.09.2026.'], [10, 'Listopad', 2026, '31.10.2026.'], [11, 'Studeni', 2026, '30.11.2026.'], [12, 'Prosinac', 2026, '31.12.2026.']]; // mjeseci za koje su uplatnice poslane (prototip)
const clanRedovi = () => { const l = PLAYERS.filter((p) => (!p.neaktivna || p.clanarina === 'late') && uplPoslano().has(p.id)), r = [];
  l.forEach((p) => { const m = clMj(p); CL_ROKOVI.forEach((x, i) => { const sv = i === 0 ? 'ok' : m[i - 1]; let k = sv === 'ok' ? ['pl', 'Plaćeno', 'ok'] : sv === 'late' ? ['kas', 'Dugovanje', 'danger'] : ['pos', 'Čeka uplatu', 'warn']; const j = i === CL_ROKOVI.length - 1 ? uplJav(p.id) : null; if (j && !j.istek && !(state.uplPl || {})[p.id] && k[0] !== 'kas') k = ['jav', 'Javljena uplata', 'warn']; r.push({ p, x, i, k, j: k[0] === 'jav' ? j : null }); }); });
  return r.sort((a, b) => b.i - a.i || a.p.ime.localeCompare(b.p.ime, 'hr')); };
const clanPregledTablica = () => { const sve = clanRedovi(), mf = state.clMjF || 'sve', l = sve.filter((r) => mf === 'sve' || String(r.x[0]) === mf), F = [['sve', 'Sve'], ['pos', 'Čeka uplatu'], ['jav', 'Javljena uplata'], ['pl', 'Plaćeno'], ['kas', 'Dugovanje']], f = state.clF || 'sve', br = (k) => k === 'sve' ? l.length : l.filter((r) => r.k[0] === k).length, vid = l.filter((r) => f === 'sve' || r.k[0] === f);
  return `<div class="cl-legenda cl-leg-gore" style="gap:8px;align-items:center">${F.map(([k, n]) => `<button type="button" class="chip ${f === k ? 'on' : ''}" data-clf="${k}">${n} ${br(k)}</button>`).join('')}<span class="meta" style="margin-left:auto">Mjesec:</span><select class="input" data-clmjsel style="width:auto;min-width:160px;padding:7px 34px 7px 12px;font-size:13px;font-weight:600"><option value="sve" ${mf === 'sve' ? 'selected' : ''}>Svi mjeseci</option>${CL_ROKOVI.slice().reverse().map((x) => `<option value="${x[0]}" ${mf === String(x[0]) ? 'selected' : ''}>${x[1]} ${x[2]}.</option>`).join('')}</select></div>
  <div class="card fill" style="padding:0"><table class="tbl"><thead><tr><th>Šifra</th><th>Članica</th><th>Platitelj (roditelj)</th><th>Trening grupa</th><th>Mjesec</th><th>Iznos</th><th>Poziv na broj</th><th>Dospijeće</th><th>Status</th><th></th></tr></thead><tbody>${vid.length ? vid.map(({ p, x, k, j }) => `<tr><td class="cl-navy">${p.sifra}</td><td class="cl-navy"><b>${p.ime}</b></td><td>${platiteljTxt(p)}</td><td>${p.grupe.map(grupaLabel).join(', ')}</td><td style="white-space:nowrap">${x[1]} ${x[2]}.</td><td style="white-space:nowrap"><b>${fmt(uplIznosP(p))} €</b></td><td>${p.sifra}-${x[2]}-${String(x[0]).padStart(2, '0')}</td><td>${x[3]}</td><td>${chip(k[1], k[2])}${j ? `<div class="meta" style="font-size:11px;margin-top:3px;white-space:nowrap">${j.tko} · ${j.datum}<br>čeka izvod do ${j.rok}</div>` : ''}</td><td><button class="btn ghost sm" data-uplatnica="${p.id}" data-uplmj="${x[0]}">Uplatnica</button></td></tr>`).join('') : '<tr><td colspan="10" style="text-align:center;padding:28px;color:#6b7686">Nema članarina s ovim filtrom.</td></tr>'}</tbody></table></div>`; };
const clanPregled = () => { const akt = PLAYERS.filter((p) => (!p.neaktivna || p.clanarina === 'late') && uplPoslano().has(p.id)), br = (st) => akt.filter((p) => clMj(p)[2] === st).length, kasni = akt.filter((p) => p.clanarina === 'late');
  const ukupnoDug = kasni.reduce((z, p) => z + 2 * uplIznosP(p), 0);
  const stM = (p) => { const m = clMj(p); return SEZ_MJ.map((_, i) => i < 1 ? 'ok' : i < 4 ? m[i - 1] : 'fut'); }, st = akt.map((p) => ({ p, s: stM(p), iz: uplIznosP(p) }));
  const pos = SEZ_MJ.map((_, i) => st.filter((x) => x.s[i] !== 'fut').length), ukup = SEZ_MJ.map((_, i) => st.reduce((z, x) => z + (x.s[i] !== 'fut' ? x.iz : 0), 0)), upl = SEZ_MJ.map((_, i) => st.reduce((z, x) => z + (x.s[i] === 'ok' ? x.iz : 0), 0));
  const nDug = st.filter((x) => x.s.includes('late')).length;
  const ceka = st.reduce((z, x) => z + x.s.filter((y) => y === 'open').length * x.iz, 0);
  const dug = st.reduce((z, x) => z + x.s.filter((y) => y === 'late').length * x.iz, 0);
  const graf = (serije, fm, W = 460, tip) => { const H = 118, mx = Math.max(1, ...serije.flatMap((x) => x.v)), gw = W / 10, bw = Math.min(W < 400 ? 22 : 16, (gw - 8) / serije.length);
    return `<svg class="cl-graf" viewBox="0 0 ${W} ${H + 16}" preserveAspectRatio="xMidYMid meet">${SEZ_MJ.map(([n, k], i) => { const x0 = i * gw + (gw - bw * serije.length) / 2; return serije.map((se, q) => { const v = se.v[i], h = v ? Math.max(3, (v / mx) * (H - 16)) : 0; return `<g><title>${n}: ${se.n} ${fm(v)}</title>${v ? `<rect x="${x0 + q * bw}" y="${H - h}" width="${bw - 1.5}" height="${h}" rx="2.5" fill="${se.c}"/><text x="${x0 + q * bw + (bw - 1.5) / 2}" y="${H - h - 3}" text-anchor="middle" class="cl-gv">${fm(v)}</text>` : `<rect x="${x0 + q * bw}" y="${H - 2}" width="${bw - 1.5}" height="2" rx="1" fill="#e6e9f0"/>`}</g>`; }).join('') + `<text x="${i * gw + gw / 2}" y="${H + 12}" text-anchor="middle" class="cl-gm">${n.slice(0, 3)}</text>`; }).join('')}${tip ? SEZ_MJ.map(([n], i) => { const t = tip(i), tw = 128, tx = Math.min(Math.max(i * gw + gw / 2 - tw / 2, 2), W - tw - 2); return `<g class="cl-hit"><rect class="cl-hl" x="${i * gw + 1}" y="0" width="${gw - 2}" height="${H + 16}" rx="4"/><g class="cl-tt"><rect x="${tx}" y="2" width="${tw}" height="30" rx="6"/><text x="${tx + tw / 2}" y="13" text-anchor="middle" class="cl-tt1">${n}</text><text x="${tx + tw / 2}" y="26" text-anchor="middle" class="cl-tt2 ${t.c}">stanje ${t.t}</text></g></g>`; }).join('') : ''}</svg>`; };
  // Iznosi: jedan stupac po mjesecu (siva = ukupni iznos, zelena unutra = uplaćeno), oznaka "uplaćeno/ukupno" samo kad se razlikuju (v.253)
  const grafUkl = (W = 460, tip) => { const H = 118, mx = Math.max(1, ...ukup), gw = W / 10, bw = gw - 14;
    return `<svg class="cl-graf" viewBox="0 0 ${W} ${H + 16}" preserveAspectRatio="xMidYMid meet">${SEZ_MJ.map(([n], i) => { const x0 = i * gw + 7, u = ukup[i], z = upl[i], hu = u ? Math.max(3, (u / mx) * (H - 16)) : 0, hz = z ? Math.max(3, (z / mx) * (H - 16)) : 0;
      return `<g><title>${n}: uplaćeno ${fmt(z)} od ${fmt(u)} €</title>${u ? `<rect x="${x0}" y="${H - hu}" width="${bw}" height="${hu}" rx="3" fill="#B4C0CC"/>${hz ? `<rect x="${x0}" y="${H - hz}" width="${bw}" height="${hz}" rx="3" fill="#3fae6e"/>` : ''}<text x="${x0 + bw / 2}" y="${H - hu - 3}" text-anchor="middle" class="cl-gv">${z === u ? Math.round(u) : Math.round(z) + '/' + Math.round(u)}</text>` : `<rect x="${x0}" y="${H - 2}" width="${bw}" height="2" rx="1" fill="#e6e9f0"/>`}</g><text x="${i * gw + gw / 2}" y="${H + 12}" text-anchor="middle" class="cl-gm">${n.slice(0, 3)}</text>`; }).join('')}${SEZ_MJ.map(([n], i) => { const t = tip(i), tw = 128, tx = Math.min(Math.max(i * gw + gw / 2 - tw / 2, 2), W - tw - 2); return `<g class="cl-hit"><rect class="cl-hl" x="${i * gw + 1}" y="0" width="${gw - 2}" height="${H + 16}" rx="4"/><g class="cl-tt"><rect x="${tx}" y="2" width="${tw}" height="30" rx="6"/><text x="${tx + tw / 2}" y="13" text-anchor="middle" class="cl-tt1">${n}</text><text x="${tx + tw / 2}" y="26" text-anchor="middle" class="cl-tt2 ${t.c}">stanje ${t.t}</text></g></g>`; }).join('')}</svg>`; };
  const gl = (n, c) => `<span><i style="background:${c}"></i>${n}</span>`;
  const grafGore = `<div class="cl-stat cl-grafovi"><div class="card"><div class="cl-gh"><b>Poslano članarina po mjesecima</b></div>${graf([{ n: 'poslano', v: pos, c: '#182454' }], (v) => v, 300)}</div>
    <div class="card"><div class="cl-gh"><b>Iznosi članarina po mjesecima</b><div class="cl-gl">${gl('Ukupni iznos', '#B4C0CC')}${gl('Uplaćeno', '#3fae6e')}</div></div>${grafUkl(460, (i) => { const d = upl[i] - ukup[i]; return { t: (d < 0 ? '−' : '') + fmt(Math.abs(d)) + ' €', c: d < 0 ? 'neg' : 'nula' }; })}</div>
    <div class="card cl-dugkart"><div class="meta">Ukupno dugovanje</div><b class="${dug > 0 ? '' : 'nula'}">${fmt(dug)} €</b><div class="cl-dugn">${dug > 0 ? `${nDug} ${nDug === 1 ? 'igračica duguje' : 'igračica duguju'}` : 'Nema dugovanja'}</div><div class="meta cl-ceka">Tekući mjesec: ${ceka ? `${fmt(ceka)} € čeka uplatu` : 'sve je plaćeno'}</div><button type="button" class="btn sm cl-dugbtn" data-cltab="dugovanja">Dugovanja</button></div></div>`;
  return `${grafGore}
    <div class="cl-dva cl-jedan"><div class="cl-l">${clanPregledTablica()}</div></div>`; };
const dugovanjaAdmin = () => { const l = PLAYERS.filter((p) => p.clanarina === 'late'), uk = l.reduce((z, p) => z + 2 * uplIznosP(p), 0);
  return `<div class="row spread" style="margin-bottom:14px;flex-wrap:wrap;gap:10px"><div><div class="meta">Ukupno dugovanje</div><b style="font-size:22px">${fmt(uk)} €</b> <span class="meta">· ${l.length} ${l.length === 1 ? 'članica' : 'članica'}</span></div>
    <button class="btn red" data-dugpodsj="sve" ${l.length ? '' : 'disabled'}>${ic('bell', 18)} Pošalji podsjetnik svima (${l.length})</button></div>
    ${l.length ? `<div class="card fill" style="padding:0"><table class="tbl"><thead><tr><th>Šifra</th><th>Članica</th><th>Roditelj</th><th>Neplaćeno</th><th>Iznos</th><th>Kasni od</th><th>Dana</th><th></th></tr></thead><tbody>${l.map((p) => `<tr><td>${p.sifra}</td><td><b>${p.ime}</b>${p.neaktivna ? ' ' + chip('neaktivna') : ''}</td><td>${platiteljTxt(p)}</td><td>Listopad, Studeni 2026.</td><td><b>${fmt(2 * uplIznosP(p))} €</b></td><td>31.10.2026.</td><td>${chip('24', 'danger')}</td><td style="white-space:nowrap"><button class="btn ghost sm" data-uplatnica="${p.id}">Uplatnica</button> <button class="btn ghost sm" data-dugpodsj="${p.id}">Podsjeti</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="card"><div class="meta">Nema dugovanja. 🎉</div></div>'}
    <div class="meta" style="margin-top:12px">Podsjetnik stiže roditelju kao obavijest u aplikaciji i e-mailom, s uplatnicom.</div>`; };

/* Novi član usred mjeseca: admin bira kako se računa članarina za tekući mjesec */
const UPL_POL = [['cijeli', 'Cijeli mjesec'], ['pola', 'Pola mjeseca'], ['preskoci', 'Preskoči tekući mjesec']];
const uplPolIznos = (k, iznos) => k === 'pola' ? Math.round(iznos * 50) / 100 : k === 'preskoci' ? 0 : iznos;
const uplPolBlok = (p) => { if (p.veza || p.postojeci || p.tip === 'r2') return ''; const iz = (p.grupa || '').startsWith('Škola') ? grIznos('Škola') : CLAN_IZNOS;
  return `<div class="field" style="margin-top:16px"><label>Članarina za tekući mjesec (${UPL_MJ.naziv})</label><div class="stack" style="gap:6px">${UPL_POL.map(([k, l], i) => `<label class="row" style="gap:8px;align-items:center;font-weight:500"><input type="radio" name="uplpol" value="${k}" ${i === 0 ? 'checked' : ''}> ${l} <span class="meta">${k === 'preskoci' ? '(prva uplatnica stiže idući mjesec)' : '(' + fmt(uplPolIznos(k, iz)) + ' €)'}</span></label>`).join('')}</div><div class="meta" style="margin-top:4px">Uplatnica se šalje odmah nakon potvrde; od idućeg mjeseca redovito 5. u mjesecu.</div></div>`; };

const uplAutoCfg = () => (state.uplCfg = state.uplCfg || { on: true, d1: 5, d2: 25 });
const sljDatum = (dan, od) => { const d = new Date(od.getFullYear(), od.getMonth(), dan); if (d <= od) d.setMonth(d.getMonth() + 1); return d; };
const fmtD = (d) => `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}.`;
// Javljena uplata (roditelj pritisne "Uplatio/la sam"): uplatnica je kod oba roditelja "na čekanju" do potvrde banke (Erste izvod); ako se ne potvrdi u UPL_JAV_DANA dana, vraća se u neplaćeno i stiže obavijest.
const UPL_JAV_DANA = 7;
const uplJav = (id) => (state.uplJav || {})[id] || null;
const uplAuto = () => { const c = uplAutoCfg(), dr = state.uplDraft || c, t = new Date(_danas.getFullYear(), _danas.getMonth(), _danas.getDate()), d1 = sljDatum(c.d1, t), d2 = sljDatum(c.d2, t), mjN = ['Siječanj', 'Veljača', 'Ožujak', 'Travanj', 'Svibanj', 'Lipanj', 'Srpanj', 'Kolovoz', 'Rujan', 'Listopad', 'Studeni', 'Prosinac'][d1.getMonth()],
    br = PLAYERS.filter((p) => !p.neaktivna && !izuz(p)).length, dug = PLAYERS.filter((p) => p.clanarina === 'late').length, bez = [6, 7].includes(d1.getMonth()) ? ' (srpanj i kolovoz se ne šalju)' : '';
  return `<div class="card stack" style="margin-bottom:14px"><div class="row spread"><b>Automatsko slanje</b><label class="row" style="gap:8px;align-items:center"><input type="checkbox" data-uplauto ${dr.on ? 'checked' : ''}> Uključeno</label></div>
    <div class="meta">Uplatnice za tekući mjesec šalju se <input class="upl-dan" type="number" min="1" max="28" data-uplcfg="d1" value="${dr.d1}">. u mjesecu svim aktivnim članicama. Dugovanja za <b>prethodne</b> mjesece šalju se <input class="upl-dan" type="number" min="1" max="28" data-uplcfg="d2" value="${dr.d2}">. u mjesecu (jedan mail s popisom mjeseci, uz svaki mjesec njegova uplatnica). Članarina se plaća rujan–lipanj.</div>
    ${c.on ? `<div class="row" style="gap:16px;flex-wrap:wrap"><div class="chip navy">${fmtD(d1 < d2 ? d1 : d2)} · ${d1 < d2 ? `uplatnice za ${mjN}: ${br} članica` + bez : `dugovanja: ${dug} članica`}</div><div class="chip">${fmtD(d1 < d2 ? d2 : d1)} · ${d1 < d2 ? `dugovanja: ${dug} članica` : `uplatnice za ${mjN}: ${br} članica` + bez}</div></div>` : '<div class="meta">Automatsko slanje je isključeno: uplatnice se šalju samo ručno.</div>'}
    <div class="row" style="gap:10px;align-items:center"><button class="btn" data-uplspremi ${state.uplDraft && JSON.stringify(state.uplDraft) !== JSON.stringify(c) ? '' : 'disabled'}>Spremi postavke</button><span class="meta" data-uplspinfo>${state.uplDraft && JSON.stringify(state.uplDraft) !== JSON.stringify(c) ? 'Imaš nespremljene izmjene.' : 'Sve je spremljeno.'}</span></div></div>`; };
const uplIzr = () => (state.uplIzr = state.uplIzr || new Set());
const uplJeIzr = (id) => uplIzr().has(id) || uplPoslano().has(id);
const uplIzbor = () => { const aktivne = PLAYERS.filter((p) => !p.neaktivna && !izuz(p)); if (!state.uplSel) state.uplSel = new Set(aktivne.filter((p) => !uplPoslano().has(p.id)).map((p) => p.id)); return aktivne.filter((p) => !uplPoslano().has(p.id)); }; // u Izradi ostaju samo još neposlane (poslane su u Pregledu članarina)
const UPL_MJ_LISTA = [[9, 'Rujan'], [10, 'Listopad'], [11, 'Studeni'], [12, 'Prosinac'], [1, 'Siječanj'], [2, 'Veljača'], [3, 'Ožujak'], [4, 'Travanj'], [5, 'Svibanj'], [6, 'Lipanj']];
const uplGodMj = (m) => m >= 9 ? SEZONA_POC : SEZONA_POC + 1;
const uplZadnji = (m, g) => new Date(g, m, 0).getDate();
const uplRokovi = (m, g) => { const z = uplZadnji(m, g), pad = (n) => String(n).padStart(2, '0'); return [...[5, 10, 15, 20, 25].map((d) => ({ v: d, t: `${pad(d)}.${pad(m)}.${g}.` })), { v: z, t: `${pad(z)}.${pad(m)}.${g}. (zadnji dan u mjesecu)`, k: `${pad(z)}.${pad(m)}.${g}.` }]; };
const uplPostaviMj = (m) => { const g = uplGodMj(m); Object.assign(UPL_MJ, { god: g, mj: m, naziv: UPL_MJ_LISTA.find((x) => x[0] === m)[1], rok: `${uplZadnji(m, g)}.${String(m).padStart(2, '0')}.${g}.` }); };
const uplAdmin = () => { const sve = uplIzbor(), sel = state.uplSel, odabrane = sve.filter((p) => sel.has(p.id)), zbroj = odabrane.reduce((z, p) => z + uplIznosP(p), 0), nIzr = odabrane.filter((p) => uplJeIzr(p.id)).length, grupe = ['U12', 'U14', 'U16', 'SEN', 'Škola košarke – OŠ A. Kovačić'], gf = state.uplGr || 'sve', vidljive = sve.filter((p) => gf === 'sve' || p.grupe.includes(gf)),
    rokovi = uplRokovi(UPL_MJ.mj, UPL_MJ.god), rokTrenutni = rokovi.find((r) => (r.k || r.t) === UPL_MJ.rok) || rokovi[rokovi.length - 1];
  return `<div class="card stack" style="margin-bottom:12px"><div class="row" style="gap:16px;flex-wrap:wrap;align-items:flex-end">
    <div class="field" style="margin:0"><label>Mjesec</label><select class="input" data-uplmj>${UPL_MJ_LISTA.map(([m, n]) => `<option value="${m}" ${m === UPL_MJ.mj ? 'selected' : ''}>${n} ${uplGodMj(m)}.</option>`).join('')}</select></div>
    <div class="field" style="margin:0"><label>Datum dospijeća</label><select class="input" data-upldosp>${rokovi.map((r) => `<option value="${r.v}" ${r === rokTrenutni ? 'selected' : ''}>${r.t}</option>`).join('')}</select></div>
    <div class="field" style="margin:0"><label>Grupa</label><select class="input" data-uplgrsel><option value="sve" ${gf === 'sve' ? 'selected' : ''}>Sve</option>${grupe.map((g) => `<option value="${g}" ${gf === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
    <div class="grow"></div><div style="text-align:right"><div class="meta">Odabrano</div><b>${odabrane.length} od ${sve.length} članica · ${fmt(zbroj)} €</b></div></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><span class="meta">Brzi odabir:</span><button class="chip" data-uplgr="neplacene">Neplaćene</button><button class="chip" data-uplgr="nitko">Poništi</button></div>
    <div class="row" style="gap:8px;flex-wrap:wrap">${nIzr < odabrane.length ? `<button class="btn" data-uplizradi>${ic('check', 18)} Izradi članarine (${odabrane.length - nIzr})</button>` : ''}<button class="btn ghost" data-uplsve ${nIzr ? '' : 'disabled'}>${ic('download', 18)} Preuzmi uplatnice (PDF)</button><button class="btn red" data-uplposalji ${nIzr ? '' : 'disabled'}>${ic('bell', 18)} Pošalji roditeljima (${nIzr})</button><span class="meta">${odabrane.length ? (nIzr === odabrane.length ? 'Sve odabrane su izrađene: pošalji ih roditeljima.' : '1. Izradi članarine, 2. pošalji roditeljima (e-mail i/ili aplikacija).') : 'Odaberi članice.'}</span></div></div>
  <div class="card fill" style="padding:0"><table class="tbl"><thead><tr><th></th><th>Šifra</th><th>Članica</th><th>Platitelj (roditelj)</th><th>Trening grupa</th><th>Iznos</th><th>Poziv na broj</th><th>Uplatnica</th><th></th></tr></thead><tbody>${vidljive.length ? '' : `<tr><td colspan="9" style="text-align:center;padding:28px;color:#6b7686">Nema članica za izradu: sve su članarine poslane. Pogledaj ih u Pregledu članarina.</td></tr>`}${vidljive.map((p) => `<tr><td><input type="checkbox" data-uplsel="${p.id}" ${sel.has(p.id) ? 'checked' : ''}></td><td>${p.sifra}</td><td><b>${p.ime}</b></td><td>${platiteljTxt(p)}</td><td>${p.grupe.map(grupaLabel).join(', ')}</td><td><input class="upl-iz" data-upliz="${p.id}" value="${fmt(uplIznosP(p))}" inputmode="decimal"> €</td><td>${uplPodaci(p, uplIznosP(p)).poziv}</td><td>${uplPoslano().has(p.id) ? chip('Poslana', 'ok') : uplIzr().has(p.id) ? chip('Izrađena', 'navy') : chip('Nije izrađena', 'warn')}</td><td>${uplJeIzr(p.id) ? `<button class="btn ghost sm" data-uplatnica="${p.id}">Uplatnica</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`; };
/* Memorandum kluba (18.12.): svi dokumenti koje klub izrađuje idu na ovom predlošku (A4: logo + naziv + #zbognjih gore, podaci kluba dolje; izgled iz Word predloška kluba) */
const MEMO_OIB = '15228794007', MEMO_IBAN = 'HR8724020061101027808'; // stvarni podaci kluba s memoranduma (uplatnice u prototipu i dalje koriste izmišljene KLUB_PODACI)
const memorandum = (tijelo) => `<div class="memo"><img class="memo-logo" src="assets/memorandum-logo.png" alt=""><div class="memo-t1">ŽENSKI KOŠARKAŠKI KLUB FALCONS ZAGREB</div><div class="memo-t2">#zbognjih</div><i class="memo-red"></i>
  <div class="memo-tijelo">${tijelo}</div><i class="memo-plava"></i>
  <div class="memo-fl"><b>Ženski košarkaški klub Falcons Zagreb</b><br>${KLUB_PODACI.adresa}, 10 090 Zagreb<br><u>info@zkkfalcons.hr</u><br><u>tajnik@zkkfalcons.hr</u></div>
  <div class="memo-fd"><u>www.zkkfalcons.hr</u><br>facebook i instagram: @falconszg<br>OIB: ${MEMO_OIB}<br>IBAN: ${MEMO_IBAN}</div></div>`;
/* Izrada dokumenta → Ispričnica (18.12.): tekst iz Word predloška kluba, na memorandumu; mijenjaju se učenica (akuzativ), datum (jedan dan ili od–do) i razlog */
const DOK_DANI_ACC = ['nedjelju', 'ponedjeljak', 'utorak', 'srijedu', 'četvrtak', 'petak', 'subotu'], DOK_DANI_GEN = ['nedjelje', 'ponedjeljka', 'utorka', 'srijede', 'četvrtka', 'petka', 'subote'];
const DOK_MJ_GEN = ['siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'];
const DOK_RAZLOZI = ['obveza prema klubu', 'utakmice', 'turnira', 'putovanja na utakmicu'];
const dokEsc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dokAkuz = (t) => String(t).split(/(\s+|-)/).map((r) => (/^[A-ZČĆŽŠĐa-zčćžšđ]+a$/.test(r) ? r.slice(0, -1) + 'u' : r)).join(''); // Dorotea Brkičić → Doroteu Brkičić (provjeriti ručno, polje je uredljivo)
const dokDat = (t) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})\.?$/.exec((t || '').trim()); if (!m) return null; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? d : null; };
const dokDatTxt = (d, gen) => `${gen ? DOK_DANI_GEN[d.getDay()] : DOK_DANI_ACC[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}. ${DOK_MJ_GEN[d.getMonth()]} ${d.getFullYear()}.`;
const dokDef = () => ({ tip: 'ispricnica', igr: '', q: '', ime: '', dat: dTxt(new Date()), dat2: '', razlog: DOK_RAZLOZI[0] });
const DOK_DANA = 7; // poslani dokument ostaje u roditeljevim Dokumentima 7 dana
const DOK_POSLANI = []; // {id, igr, ime, naziv, tijelo, poslano (ms)}
const dokOstalo = (x) => Math.ceil((x.poslano + DOK_DANA * 864e5 - Date.now()) / 864e5);
const dokNorm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const dokRez = (q) => { const k = dokNorm(q).trim().split(/\s+/).filter(Boolean); if (!k.length) return ''; const r = PLAYERS.filter((p) => !p.neaktivna && k.every((w) => dokNorm(p.ime).includes(w))).slice(0, 6); return r.length ? r.map((p) => `<button type="button" class="dok-rez-i" data-dokigr="${p.id}">${av(p)}<span>${p.ime}</span><span class="meta">${(p.grupe || []).join(', ')}</span></button>`).join('') : '<div class="meta" style="padding:8px 10px">Nema članice s tim imenom.</div>'; };
const ispricnicaTijelo = (d) => {
  const a = dokDat(d.dat), b = dokDat(d.dat2);
  const kada = !a ? '[datum]' : b && b > a ? `od ${dokDatTxt(a, true)} do ${dokDatTxt(b, true)}` : `u ${dokDatTxt(a, false)}`;
  return `<div class="dok-naslov">ISPRIČNICA</div><p class="dok-p">Kojom želimo ispričati vašu učenicu ${dokEsc(d.ime || '[ime i prezime]')} za izostanak sa nastave ${kada} zbog ${dokEsc(d.razlog || '[razlog]')}.</p><p class="dok-p">&nbsp;</p><p class="dok-p">Unaprijed Vam zahvaljujemo.</p>`;
};
const dokRodKartica = (p) => { const l = DOK_POSLANI.filter((x) => x.igr === p.id && dokOstalo(x) > 0).reverse(); if (!l.length) return ''; return `<div class="card stack"><h4 style="margin:0">Dokumenti od kluba</h4><div class="meta">Dokument je vidljiv 7 dana od slanja.</div>${l.map((x) => `<div class="lij-row"><div class="grow"><b>${x.tip}</b><div class="meta">Poslano ${x.dan} · još ${dokOstalo(x)} ${dokOstalo(x) === 1 ? 'dan' : 'dana'}</div></div><button class="btn sm" data-dokvidi="${DOK_POSLANI.indexOf(x)}">Otvori</button></div>`).join('')}<button class="proto-only" data-dokistek style="align-self:flex-start">Prototip: prođi 7 dana</button></div>`; };
const dokNazivDat = (d) => `Ispričnica_${d.ime || 'dokument'}_${(d.dat || '').replace(/\.$/, '')}`.replace(/\s+/g, ' ');
const dokForma = (d) => {
  return `<div class="card dok-forma"><h3 style="margin-bottom:10px">Ispričnica</h3>
    <div class="field dok-trazi"><label>Učenica (članica kluba)</label><input class="input" data-dokf="trazi" placeholder="Počni upisivati ime ili prezime…" value="${dokEsc(d.q)}" autocomplete="off">${d.igr ? `<div class="meta" style="margin-top:4px;color:var(--ok,#1f8a4c)">✓ Odabrana članica</div>` : ''}<div class="dok-rez" id="dokRez"></div></div>
    <div class="field"><label>Ime i prezime u tekstu (akuzativ, npr. Doroteu Brkičić)</label><input class="input" data-dokf="ime" value="${dokEsc(d.ime)}" autocomplete="off"></div>
    <div class="row" style="gap:10px"><div class="field grow"><label>Datum izostanka</label><input class="input" data-dokf="dat" data-maska="dat" inputmode="numeric" maxlength="10" placeholder="dd.mm.gggg" value="${d.dat}" autocomplete="off"></div>
    <div class="field grow"><label>Do datuma (neobavezno)</label><input class="input" data-dokf="dat2" data-maska="dat" inputmode="numeric" maxlength="10" placeholder="dd.mm.gggg" value="${d.dat2}" autocomplete="off"></div></div>
    <div class="field"><label>Razlog: „zbog …“</label><input class="input" data-dokf="razlog" value="${dokEsc(d.razlog)}" autocomplete="off"><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${DOK_RAZLOZI.map((r) => `<button type="button" class="chip" data-dokrazlog="${r}">${r}</button>`).join('')}</div></div>
    <div class="meta" style="margin-top:6px">Dan u tjednu i mjesec pišu se sami iz datuma. Roditelj dobiva dokument u Dokumentima (7 dana), igračica obavijest.</div>
    <div class="row" style="gap:8px;margin-top:14px"><button class="btn" data-doksalji>${ic('bell', 18)} Pošalji roditelju i igračici</button></div></div>`;
};
const dokEditor = (d) => `<div class="page-head"><div><button class="btn ghost sm" data-dokback>‹ Dokumenti</button><h1 style="margin-top:6px">Ispričnica</h1><div class="sub">Izmijeni podatke, pregled se osvježava uživo</div></div></div>
  <div class="dok-grid">${dokForma(d)}<div class="dok-pregled"><div class="memo-wrap" id="dokPregled">${memorandum(ispricnicaTijelo(d))}</div></div></div>`;
const uplatnicaHtml = (p) => { const u = uplPodaci(p, uplIznosP(p)), k = KLUB_PODACI, i = fmt(u.iznos);
  return `<div class="upl" id="uplPrint">
    <div class="upl-head"><img src="assets/falcons-emblem.svg" alt=""><div>${k.naziv}<br>${k.adresa}<br>${k.grad}<br>OIB: ${k.oib}</div></div>
    <table class="upl-tab"><tr><th colspan="2">Podaci o dugovanju</th></tr>
      <tr><td>Iznos:</td><td>EUR ${i}</td></tr><tr><td>Platitelj:</td><td>${u.platitelj}</td></tr>
      <tr><td>Model i poziv na broj:</td><td>${u.model} &nbsp; ${u.poziv}</td></tr><tr><td>Opis plaćanja:</td><td>${u.opis}</td></tr>
      <tr><td>Broj računa:</td><td>${k.iban}</td></tr></table>
    <div class="upl-slip"><div class="us-l"><div class="us-pl">${u.platitelj}</div><div class="us-pr">${k.naziv}, ${k.adresa}, ${k.grad}</div><div class="us-bc">${uplBarkod(u)}</div><img class="us-logo" src="assets/falcons-emblem.svg" alt=""></div>
      <div class="us-m"><div class="us-cur">EUR</div><div class="us-iz">${i}</div><div class="us-iban">${k.iban}</div><div class="us-poz"><span>${u.model}</span>${u.poziv}</div><div class="us-opis">${u.opis}</div></div>
      <div class="us-r"><div class="us-iz2">EUR ${i}</div><div>${u.platitelj}</div><div class="us-iban2">${k.iban}</div><div>${u.model} &nbsp; ${u.poziv}</div><div class="us-opis2">${u.opis}</div><img class="us-logo" src="assets/falcons-emblem.svg" alt=""></div></div></div>`; };
const uplSheet = (id) => { const p = PLAYERS.find((x) => x.id === id); if (!p) return; document.body.classList.remove('upl-sve'); modal(`<div class="row spread" style="margin-bottom:12px"><h3 style="margin:0">Uplatnica · ${p.ime}</h3><div class="row" style="gap:8px"><button class="btn" data-uplprint>${ic('download', 18)} Preuzmi / isprintaj PDF</button><button class="btn ghost" data-close>Zatvori</button></div></div><div class="meta" style="margin-bottom:10px">Izgled kao u Relagu. Barkod je 2D (HUB3, PDF417): u bankarskoj aplikaciji se skenira i popunjava uplatu. Poziv na broj = šifra člana - godina - mjesec. <span class="proto-only">Prototip: izmišljeni IBAN, OIB i iznos.</span></div>${uplatnicaHtml(p)}`); const m = document.querySelector('.modal .sheet'); if (m) m.style.maxWidth = '900px'; };
const gd = (dob) => SEZONA_POC - dob; // godište osobe koja na početku sezone ima `dob` godina (po godištu: siječanj–prosinac)
const LIJ_PREGLEDI = []; // baza liječničkih pregleda: {igr, ime, dat, naziv, url, ucitao, ucitano}
const lijValjan = (t) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t); if (!m) return false; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getFullYear() === +m[3] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] && d <= new Date() && +m[3] >= 2000; };
const lijSama = (p) => p.id === senPlayer().id; // odrasla igračica (Seniorka) sama učitava svoj liječnički
const lijNaziv = (p, dat) => `${p.ime}_${dat || 'dd.mm.gggg'}.jpg`;
const lijZa = (p) => LIJ_PREGLEDI.filter((x) => x.igr === p.id).sort((a, b) => dKey2(b.dat).localeCompare(dKey2(a.dat)));
const dKey2 = (t) => t.slice(6) + t.slice(3, 5) + t.slice(0, 2);
const lijRedovi = (p, admin) => { const l = lijZa(p); return l.length ? l.map((x) => `<div class="lij-row"><div class="grow"><b>${x.dat}. · ${x.ucitao}</b><div class="meta">Učitano: ${x.ucitano}.${x.st === 'odb' && x.razlog ? ' Razlog odbijanja: ' + x.razlog : ''}</div></div>${lijStChip(x)}${admin && x.st === 'ceka' ? `<button class="btn sm" data-lijrev="${LIJ_PREGLEDI.indexOf(x)}">Pregledaj</button>` : ''}<button class="btn ghost sm" data-lijdl="${LIJ_PREGLEDI.indexOf(x)}" aria-label="Preuzmi">${ic('download', 16)}</button></div>`).join('') : '<div class="meta">Još nije učitan nijedan pregled.</div>'; };
const dPlus = (d, n) => { const x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; };
const dParse = (t) => new Date(+t.slice(6), +t.slice(3, 5) - 1, +t.slice(0, 2));
const lijDoGodina = (dat) => { const dd = +dat.slice(0, 2), mm = +dat.slice(3, 5), g = +dat.slice(6) + 1; const x = new Date(g, mm - 1, dd); return dTxt(x.getMonth() !== mm - 1 ? new Date(g, mm - 1, dd - 1) : x); }; // pregled vrijedi točno godinu dana
const LIJ_DANI = 30;
const lijIstek = () => { lijSeedF(); const dan = new Date(); dan.setHours(0, 0, 0, 0); const sve = PLAYERS.filter((p) => !p.neaktivna && !jeSkolaP(p) && p.lijecnicki).map((p) => ({ p, do: p.lijecnicki, d: Math.round((dParse(p.lijecnicki) - dan) / 864e5) })); return { uskoro: sve.filter((x) => x.d >= 0 && x.d <= LIJ_DANI).sort((a, b) => a.d - b.d), isteklo: sve.filter((x) => x.d < 0).sort((a, b) => b.d - a.d) }; };
let lijSeed = false; const lijSeedF = () => { if (lijSeed) return; lijSeed = true; const z = [12, -6, 27, 44, 190], ig = PLAYERS.filter((p) => p.id !== PLAYERS[0].id && !p.neaktivna && !jeSkolaP(p)); ig.slice(0, z.length).forEach((p, i) => { if (!p.lijecnicki) p.lijecnicki = dTxt(dPlus(new Date(), z[i])); }); if (!PLAYERS[0].lijecnicki) PLAYERS[0].lijecnicki = dTxt(dPlus(new Date(), 25)); lijPodsjetnici(); }; // prototip: izmišljeni rokovi liječničkih
// automatski podsjetnik (u pravoj aplikaciji dnevni posao): kad liječnički ističe za <= 30 dana, roditelji i igračica dobivaju obavijest (jednom po roku)
const lijPodsjetnici = () => { const dan = new Date(); dan.setHours(0, 0, 0, 0); const p = PLAYERS[0]; const kljuc = p.lijecnicki || 'nema'; if (p.lijPods === kljuc) return; const d = p.lijecnicki ? Math.round((dParse(p.lijecnicki) - dan) / 864e5) : null;
  if (d !== null && d > LIJ_DANI) return; p.lijPods = kljuc;
  const ime = p.ime.split(' ')[0];
  if (d === null) { notify('roditelj', 'Liječnički pregled nije učitan', `Za ${ime} nema učitanog liječničkog pregleda. Učitaj ga u Dokumentima.`); notify('igracica', 'Podsjeti roditelja na liječnički', 'Tvoj liječnički pregled nije učitan. Podsjeti roditelja da ga učita u Dokumentima (učitava samo roditelj).'); }
  else if (d < 0) { notify('roditelj', 'Liječnički pregled je istekao', `Liječnički pregled za ${ime} istekao je ${p.lijecnicki}. Učitaj novi u Dokumentima.`); notify('igracica', 'Podsjeti roditelja na liječnički', `Tvoj liječnički pregled istekao je ${p.lijecnicki}. Podsjeti roditelja da učita novi (učitava samo roditelj).`); }
  else { notify('roditelj', `Liječnički pregled ističe za ${d} d`, `Liječnički pregled za ${ime} vrijedi do ${p.lijecnicki}. Učitaj novi pregled u Dokumentima.`); notify('igracica', `Liječnički pregled ističe za ${d} d`, `Tvoj liječnički pregled vrijedi do ${p.lijecnicki}. Podsjeti roditelja da učita novi (učitava samo roditelj).`); } };
const lijRok = (p, l) => { const box = (bg, c, t) => `<div style="background:${bg};color:${c};border-radius:10px;padding:10px 12px;font-weight:800;font-size:var(--fs-md)">${t}</div>`; if (!p.lijecnicki) return box('#fdecea', 'var(--red)', 'Nema važećeg liječničkog pregleda'); const d = Math.round((dParse(p.lijecnicki) - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5); return d < 0 ? box('#fdecea', 'var(--red)', `Istekao ${p.lijecnicki}.`) : d <= LIJ_DANI ? box('#fff4d6', '#8a5a00', `Vrijedi do ${p.lijecnicki}. · ističe za ${d} d`) : box('#e6f4ea', '#1e6b34', `Vrijedi do ${p.lijecnicki}.`); };
const lijGumb = (p, l) => { const d = p.lijecnicki ? Math.round((dParse(p.lijecnicki) - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5) : -1; if (l.some((x) => x.st === 'ceka')) return ''; if (d >= 0 && d > LIJ_DANI) return ''; return `<button class="btn red block" data-lijnovi="${p.id}">${ic('upload', 18)} Učitaj ${d >= 0 ? 'novi ' : ''}liječnički pregled</button>`; }; // gumb: bez važećeg pregleda ili kad ističe za ${LIJ_DANI} d ili manje (kad stiže podsjetnik)
const lijStChip = (x) => x.st === 'ceka' ? chip('Čeka potvrdu kluba', 'warn') : x.st === 'odb' ? chip('Odbijen', 'danger') : chip('Potvrđen', 'ok');
const lijCeka = () => LIJ_PREGLEDI.map((x, i) => ({ x, i })).filter((o) => o.x.st === 'ceka');
const lijAlert = () => lijCeka().map(({ x, i }) => `<div class="admin-alert">${ic('bell', 20)}<div class="grow"><b>Liječnički pregled čeka potvrdu</b><div>${x.ucitao} je ${spolTxt(x.ucitao, 'učitao', 'učitala')} pregled za ${x.ime} (pregled obavljen ${x.dat}.).</div></div><button class="btn ghost sm" data-lijrev="${i}">Pregledaj</button></div>`).join('');
const MOMCADI = [
  { id: 'sen', naziv: 'Seniorke', lige: ['Prva liga', 'Kup R. M. Rimac'], star: null, mlad: gd(14) },
  { id: 'jun', naziv: 'U18', lige: ['Juniorska liga'], star: gd(17), mlad: null },
  { id: 'kad', naziv: 'U16', lige: ['Kadetska liga'], star: gd(15), mlad: null },
  { id: 'pre', naziv: 'U14', lige: ['Pretkadetska liga'], star: gd(13), mlad: null },
  { id: 'u13', naziv: 'U13', lige: ['U13 liga'], star: gd(12), mlad: null },
  { id: 'u12', naziv: 'U12', lige: ['U12 liga'], star: gd(11), mlad: null },
  { id: 'u11', naziv: 'U11', lige: ['U11 liga'], star: gd(10), mlad: null },
];
/* matična momčad = najmlađa momčad u kojoj smije igrati po godištu (škole: —) */
const matMomcad = (p) => { const m = smijeIgrati(p); return m.length ? m[m.length - 1].naziv : '—'; };
const smijeIgrati = (p) => jeSkolaP(p) ? [] : MOMCADI.filter((s) => (s.star == null || p.god >= s.star) && (s.mlad == null || p.god <= s.mlad));
// SMIJE igrati = izračunato iz godišta; IGRA = samo ako je na popisu natjecanja koji admin učita (Klub → Natjecanja → "Učitaj popis igračica", `l.popis` = ids). Ništa se ne upisuje automatski.
const ligaMomcad = (l) => MOMCADI.find((s) => s.lige.includes(l.naziv));
const igraLige = (p) => LIGE.filter((l) => (l.popis || []).includes(p.id) && smijeIgrati(p).includes(ligaMomcad(l)));
const rasponTxt = (s) => s.star != null && s.mlad != null ? `${s.star}.–${s.mlad}.` : s.star != null ? `${s.star}. i mlađe` : s.mlad != null ? `${s.mlad}. i starije` : 'sva godišta';
const kategorija = (p) => jeSkolaP(p) ? 'škola košarke' : p.god >= gd(12) ? 'U12' : p.god >= gd(14) ? 'U14' : p.god >= gd(16) ? 'U16' : 'SEN';
function detalji(p) {
  const i = p.id;
  return { rod: `${String((i * 3) % 27 + 1).padStart(2, '0')}.${String((i * 5) % 12 + 1).padStart(2, '0')}.${p.god}.`,
    oib: `5432109876${i % 10}`, adresa: `Ulica primjera ${i + 3}, 10000 Zagreb`, mob: `09${i % 9 + 1} ${100 + i * 7} ${1000 + i * 13}`,
    email: `${p.roditelj.split(' ').pop().toLowerCase().replace(/[čćž]/g, 'c')}@example.com`, majica: MAJICA[(i - 1) % MAJICA.length],
    dolaznost: i === 1 ? 91 : 70 + (i * 7) % 28, treninga: 36 + (i * 5) % 20, od: i % 3 === 0 ? '2024.' : '2023.', zadnjaUplata: '24.11.2026.',
    ...((typeof state !== 'undefined' && state.pe && state.pe[i]) || {}) };
}
const kv = (k, v) => `<div class="pf-kv"><span>${k}</span><b>${v}</b></div>`;
const NOGE = Array.from({ length: 20 }, (_, k) => String(28 + k)); // 28–47
const velOd = (p) => { state.vel = state.vel || {}; return state.vel[p.id] || (state.vel[p.id] = { majica: null, noga: null }); };
/* ---------- računi u obitelji: drugi roditelj i igračica ---------- */
const obt = (id) => { state.obitelj = state.obitelj || { 1: { ig: { email: 'ana.horvat@example.com', st: 'aktivan' } } }; return (state.obitelj[id] = state.obitelj[id] || {}); };
const obtRed = (naslov, o, tip, id, uloga) => { const dugme = (t) => `<button class="btn ghost sm" data-obt="${id}|${tip}">${t}</button>`;
  const stat = !o ? '<span class="meta">još se nije registrirao/la</span>' : chip('Račun aktivan', 'ok');
  return `<div class="obt-red"><div class="obt-t"><b>${naslov}</b>${o ? `<div class="meta">${o.email}</div>` : ''}</div><div class="obt-s">${stat}${o && uloga === 'admin' ? dugme('Promijeni e-mail') : ''}</div></div>`; };
const obiteljKartica = (p, uloga) => { const o = obt(p.id), d = detalji(p);
  return `<div class="card pf-sec wide"><h4>Računi u obitelji</h4>${obtRed('Roditelj 1', { email: d.email || 'marija.horvat@example.com', st: 'aktivan' }, 'r1', p.id, uloga)}${obtRed('Roditelj 2', o.r2, 'r2', p.id, uloga)}${obtRed(p.ime.split(' ')[0], o.ig, 'ig', p.id, uloga)}
    <div class="meta" style="margin-top:8px">Svatko se registrira sam i ima svoj e-mail i lozinku. Oba roditelja vide isto i oboje dobivaju obavijesti.</div></div>`; };
function obtSheet(id, tip) { const p = PLAYERS.find((x) => x.id === +id), cur = (obt(p.id)[tip] || {}).email || '';
  modal(`<div class="row spread" style="margin-bottom:6px"><h2>Promijeni e-mail</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
    <div class="field"><label>E-mail</label><input class="input" id="obtMail" type="email" value="${cur}"></div>
    <div class="err" id="obtErr" style="color:var(--red);font-size:var(--fs-sm)"></div>
    <button class="btn block" data-obtposalji="${p.id}|${tip}">Spremi</button>`); }
function profilBody(p, uloga) {
  const nU = igraLige(p).reduce((n, l) => n + l.kola.filter((k) => k.rez).length, 0);
  const d = detalji(p); const vl = velOd(p); const admin = uloga === 'admin', trener = uloga === 'trener', roditelj = uloga === 'roditelj';
  const natrag = { admin: ['admin-clanovi', 'Aktivni članovi'], trener: ['trener-ekipa', 'Ekipa'], roditelj: ['roditelj-pocetna', 'Početna'] }[uloga];
  const hero = `${natrag ? `<a class="link back pf-back" data-go="${natrag[0]}">← ${natrag[1]}</a>` : ''}
    <div class="card pf-hero">${(fotoIgr(p) || admin || uloga === 'igracica') ? `<div class="pf-av" data-fotoview="${p.id}" data-fotoul="${uloga}" role="button" aria-label="Fotografija">${av(p, 'xl')}${(admin || uloga === 'igracica') ? `<i class="pf-pen">${ic('edit', 16)}</i>` : ''}</div>` : av(p, 'xl')}<h2>${p.ime}</h2>
      <div class="row" style="justify-content:center;flex-wrap:wrap;gap:6px">${p.grupe.map((x) => chip(grupaLabel(x), 'navy')).join('')}</div>
      ${trener ? `<div class="meta" style="margin-top:6px">Treninzi ovaj tjedan</div><div class="ek-wk" style="justify-content:center;margin:6px 0 0">${ekipaDolasci(p).tj.map((x) => `<i class="${x.cls}"></i>`).join('') || '<span class="meta">Nema treninga</span>'}</div>` : `<div class="meta">Članica od ${d.od} · kategorija ${kategorija(p)}</div>`}</div>
    <div class="pf-stats${uloga === 'igracica' ? ' dva' : ''}"><div class="card"><b>${d.dolaznost}%</b><span>Dolaznost</span></div><div class="card"><b>${d.treninga}</b><span>${trener ? brG(d.treninga, 'Trening', 'Treninga', 'Treninga') : 'Treninga'}</span></div>${trener ? `<div class="card"><b>${nU}</b><span>${brG(nU, 'Utakmica', 'Utakmice', 'Utakmica')}</span></div>` : uloga === 'igracica' ? '' : `<div class="card">${clan(p.clanarina)}<span>Članarina</span></div>`}</div>`;
  const osobno = `<div class="card pf-sec"><h4>Osobni podaci</h4>${kv('Datum rođenja', d.rod)}
    ${(admin || roditelj) ? kv('Adresa', d.adresa) : ''}${admin ? kv('OIB', d.oib) : ''}${admin ? kv('Šifra člana', p.sifra) : ''}</div>`;
  const nedostaje = !vl.majica || !vl.noga;
  const velicine = (roditelj || (uloga === 'igracica' && !igrSen())) ? `<div class="card pf-sec vel-card ${nedostaje ? 'missing' : ''}"><button class="vel-edit" data-velopen="${p.id}" aria-label="Uredi veličine">${ic('edit', 18)}</button><h4>Moje veličine</h4>
    <div class="vel-line"><span>Veličina majice</span><b class="${vl.majica ? '' : 'vel-empty'}">${vl.majica || '??'}</b></div>
    <div class="vel-line"><span>Veličina noge</span><b class="${vl.noga ? '' : 'vel-empty'}">${vl.noga || '??'}</b></div>
    <div class="vel-help"><b>Veličine odjevnih predmeta iz Ormara</b><div>Majice: 116–128 = Kids XS · 140 = Kids M · 152 = Kids L · 164 = Kids XL · XS–XL = odrasle</div><div>Čarape: 37–41 ili 42–46 (prema veličini noge)</div></div></div>` : '';
  const velRO = '';
  const treninzi = trener ? '' : `<div class="card pf-sec"><h4>Grupe i treninzi</h4>${p.grupe.map((g) => { const gr = GROUPS.find((x) => x.ime === g); return kv(g, gr ? gr.raspored : ''); }).join('')}</div>`;
  const clanarina = (admin || roditelj) ? `<div class="card pf-sec"><h4>Članarina</h4>${kv('Status', clan(p.clanarina, p))}${kv('Zadnja uplata', d.zadnjaUplata)}
    ${admin ? `<button class="btn ghost block" data-toast="Povijest uplata — sljedeći korak">Povijest uplata</button>` : ''}</div>` : '';
  const nat = smijeIgrati(p), igra = igraLige(p);
  const natjTijelo = jeSkolaP(p) ? kv('Utakmice', 'škola košarke: bez natjecanja')
    : `${admin ? kv('Smije igrati u momčadi', nat.map((x) => chip(x.naziv)).join(' ') || '—') : ''}${kv('Igra za', igra.map((x) => chip(x.naziv, 'navy')).join(' ') || '—')}${admin && p.hks ? kv('HKS iskaznica', p.hks) : ''}${admin && p.lijecnicki ? kv('Liječnički pregled do', p.lijecnicki) : ''}`;
  const natj = trener ? '' : `<div class="card pf-sec"><h4>Natjecanja</h4>${natjTijelo}</div>`;
  const falco = (trener || igrSen()) ? '' : `<div class="card pf-sec"><h4>Falcoini</h4>${kv('Stanje', fc(FALCOINI[p.id] || 0))}</div>`;
  const kontakt = (admin || trener) ? `<div class="card pf-sec"><h4>Roditelji / kontakt</h4>${[[p.roditelj, d.mob], ...(DRUGI_ROD[p.id] || []).map((n) => [n, String(d.mob).replace(/\d{4}$/, (m) => String((+m + 4321) % 10000).padStart(4, '0'))])].map(([n, m], i) => `${i ? '<div style="height:10px"></div>' : ''}${kv('Ime', n)}${kv('Mobitel', `<a class="tel-link" href="tel:${String(m).replace(/[^\d+]/g, '')}">${ic('phone', 16)} ${m}</a>`)}`).join('')}${admin ? kv('E-mail', d.email) : ''}</div>` : '';
  const potvrde = (admin || roditelj) ? `<div class="card pf-sec"><h4>Potvrde i privole</h4>${kv('Potvrda 2026/27', `kategorija ${kategorija(p)}`)}${kv('Pravila privatnosti', 'prihvaćeno 2023.')}${kv('Fotografija', p.foto ? 'dopuštena' : 'dopuštena, fotografija još nije dodana')}
    ${admin ? `<button class="btn ghost block" data-toast="U pravoj aplikaciji se ovdje preuzima PDF potvrde">Preuzmi potvrdu (PDF)</button>` : ''}</div>` : '';
  const akcije = admin ? `<div class="pf-actions"><button class="btn" data-toast="Uređivanje profila — sljedeći korak">Uredi podatke</button><button class="btn ghost" data-toast="Učitavanje fotografije — sljedeći korak">${ic('upload', 18)} Fotografija</button><button class="btn ghost" data-toast="Promjena grupe — sljedeći korak">Promijeni grupu</button></div>` : '';
  const POV_RAZ = ['Bolesna', 'Ozljeda', 'Škola / ispit', 'Obiteljske obveze', 'Putovanje'];
  const izRazlog = (p, x) => x.st === 'rano' || x.st === 'kr' ? `<small>Razlog: ${x.d === 24 && rano[p.id] ? rano[p.id] : POV_RAZ[(p.id + x.d) % 5]}</small>` : x.st === 'exc' ? `<small>Razlog: ${POV_RAZ[(p.id + x.d) % 5]}</small>` : x.st === 'ne' ? ((p.id + x.d) % 3 === 0 ? `<small>Najavila nedolazak · razlog: ${POV_RAZ[(p.id * 2 + x.d) % 5]}</small>` : '<small>Neopravdani izostanak</small>') : '';
  const stTxt = { da: 'Bila', kasni: 'Kasnila', rano: 'Otišla ranije', kr: 'Kasnila i otišla ranije', ne: 'Nije bila', exc: 'Opravdano', cekaj: '' };
  const povChips = () => `<div class="row" style="gap:8px;margin:2px 0 8px;justify-content:center">${[['tr','Trening'],['ut','Utakmice']].map(([id,n]) => `<button type="button" class="chip-btn ${(state.povF || 'tr') === id ? 'on' : ''}" data-povf="${id}">${n}</button>`).join('')}</div>`;
  const povT = trener && (state.povF || 'tr') === 'tr' ? (() => {
    const MJN = { 8: 'Rujan', 9: 'Listopad', 10: 'Studeni' }, L = [];
    ekipaDolasci(p).mj.filter((x) => x.st !== 'cekaj').reverse().forEach((x) => L.push({ ...x, m: 10 }));
    [9, 8].forEach((m) => { const br = new Date(2026, m + 1, 0).getDate(), K = []; for (let d = 1; d <= br; d++) { const i = (new Date(2026, m, d).getDay() + 6) % 7; (TRENINZI[i] || []).filter((t) => trZa(p, i, t)).forEach((t) => { const v = (p.id * 7 + d * 13 + m) % 17; const st = v === 0 ? 'ne' : v === 1 ? 'kasni' : v === 2 ? 'exc' : v === 3 ? 'rano' : v === 4 ? 'kr' : 'da'; K.push({ d, m, st, cls: { da: 'dot-yes', kasni: 'dot-late', rano: 'dot-rano', kr: 'dot-kr', ne: 'dot-no', exc: 'dot-exc' }[st], v: t.v, g: t.g }); }); } L.push(...K.reverse()); });
    const kraj = (m) => L.reduce((n, x, i) => (x.m === m ? i + 1 : n), 0), rez = [10, kraj(10), kraj(9), L.length].filter((c, i, a) => c <= L.length && (i === 0 || c > a[i - 1]));
    const lv = Math.min(state.povN || 0, rez.length - 1), vis = L.slice(0, rez[lv]);
    let zad = -1; const red = vis.map((x) => { const h = x.m !== zad ? `<div class="pov-mj">${MJN[x.m]} 2026.</div>` : ''; zad = x.m; return h + `<div class="pov-r"><i class="${x.cls}"></i><span>${DANI_HR[new Date(2026, x.m, x.d).getDay()]} ${String(x.d).padStart(2, '0')}.${String(x.m + 1).padStart(2, '0')}. · ${x.v}${izRazlog(p, x)}</span><b>${stTxt[x.st]}</b></div>`; }).join('');
    return `<div class="card pf-sec pov-card"><h4>Povijest</h4>${povChips()}<div class="pov-list">${red || '<div class="meta">Nema treninga.</div>'}</div>${lv < rez.length - 1 ? '<div style="text-align:center;margin-top:14px"><button type="button" class="btn ghost sm" data-povvise>Prikaži više</button></div>' : ''}</div>`; })() : '';
  const povU = trener && state.povF === 'ut' ? (() => { const L = []; igraLige(p).forEach((l) => l.kola.forEach((k) => { if (k.rez) L.push({ l, k }); })); L.sort((a, b) => (a.k.d < b.k.d ? 1 : -1));
    return `<div class="card pf-sec pov-card"><h4>Povijest</h4>${povChips()}<div class="pov-list">${L.map(({ l, k }) => { const kos = ((k.strijelci || []).find((x) => x.id === p.id) || {}).k || 0, pob = +k.nasi > +k.njihovi;
      return `<div class="pov-r"><i class="${pob ? 'dot-yes' : +k.nasi < +k.njihovi ? 'dot-no' : 'dot-wait'}"></i><span>${fanDan(k.d)} · ${k.gost ? '@ ' : ''}${k.prot}<small>${l.naziv} · ${k.k}. kolo · koševa: ${kos}</small></span><b>${k.rez}</b></div>`; }).join('') || '<div class="meta">Nema odigranih utakmica.</div>'}</div></div>`; })() : '';
  return hero + `<div class="pf-grid">${osobno}${velicine}${velRO}${treninzi}${natj}${falco}${clanarina}${kontakt}${admin ? obiteljKartica(p, uloga) : ''}${potvrde}${povT}${povU}</div>${akcije}`;
}


/* ---------- admin profil: uređivanje po karticama (18.12.) ---------- */
const dTxt = (d = new Date()) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
const gKey = (t) => t.slice(6) + t.slice(3, 5) + t.slice(0, 2);
const grpP = (p) => { if (!p.grpP) { const od = '01.09.' + ((detalji(p).od || '').match(/\d{4}/) || ['2023'])[0]; p.grpP = (p.grupe || []).map((g) => ({ g, od, do: null })); if (p.ime === 'Ana Horvat') p.grpP.unshift({ g: 'Škola košarke – OŠ A. Kovačić', od: '01.09.2022', do: '30.06.2023' }); /* prototip: Ana je prije U14 bila u školi košarke */ } return p.grpP; }; // povijest trening grupa: {g, od, do (null = još aktivna)}
const momIgra = (p) => [...new Set(igraLige(p).map((l) => ligaMomcad(l).naziv))]; // momčadi za koje igra (iz popisa natjecanja)
const grpSync = (p) => { p.grupe = GROUPS.map((x) => x.ime).filter((n) => grpP(p).some((e) => e.g === n && !e.do)); };
const grpZatvori = (p, ime, dat) => grpP(p).forEach((e) => { if (e.g === ime && !e.do) e.do = dat; });
const grpDodaj = (p, ime, dat) => { if (!grpP(p).some((e) => e.g === ime && !e.do)) { grpP(p).forEach((e) => { if (!e.do && e.g !== ime) e.do = dat; }); grpP(p).push({ g: ime, od: dat, do: null }); } }; // samo jedna aktivna trening grupa: nova zatvara prethodnu
const APF_POLJA = (p) => {
  const d = detalji(p), vl = velOd(p), pe = (state.pe && state.pe[p.id]) || {};
  return [
    { naslov: 'Osobni podaci', polja: [['sifra', 'Šifra člana', p.sifra, 'sif'], ['od', 'Članica od (godina)', d.od.replace(/\.$/, ''), 'god'], ['rod', 'Datum rođenja', d.rod.replace(/\.$/, ''), 'dat'], ['oib', 'OIB', d.oib, 'oib'], ['adresa', 'Adresa', d.adresa]], nota: 'Šifra ima 7 znamenki (godina sezone upisa + redni broj) i mora biti jedinstvena. Mijenja se samo iznimno: poziv na broj na uplatnicama prati novu šifru.' },
    { naslov: 'Roditelj / kontakt', polja: [['roditelj', 'Ime i prezime roditelja', p.roditelj], ['mob', 'Mobitel', d.mob], ['email', 'E-mail', d.email, 'mail']] },
    { naslov: 'Veličine (Ormar)', izbor: true },
    { naslov: 'Potvrde i privole', polja: [['privatnost', 'Pravila privatnosti prihvaćena (godina)', pe.privatnost || '2023', 'god']], privola: true },
    { naslov: 'Trening grupe', grupe: true },
    { naslov: 'Natjecateljske grupe (momčadi)', momcadi: true },
    { naslov: 'HKS i liječnički pregled', polja: [['hks', 'Broj HKS iskaznice', p.hks || ''], ['lijecnicki', 'Liječnički pregled vrijedi do (dd.mm.gggg)', p.lijecnicki || '', 'dat']] },
  ];
};
const apfGrRed = (e) => `<div class="apf-grrow"><select class="input g">${GROUPS.map((x) => `<option ${x.ime === e.g ? 'selected' : ''}>${x.ime}</option>`).join('')}</select><input class="input od" value="${e.od || ''}" inputmode="numeric" maxlength="10" data-maska="dat" placeholder="dd.mm.gggg" autocomplete="off"><input class="input do" value="${e.do || ''}" inputmode="numeric" maxlength="10" data-maska="dat" placeholder="još aktivna" autocomplete="off"><button type="button" class="apf-grdel" data-grdel aria-label="Ukloni redak">${ic('trash', 16)}</button></div>`;
function apfEditSheet(p, k) {
  const f = APF_POLJA(p)[k], vl = velOd(p), pe = (state.pe && state.pe[p.id]) || {};
  let tijelo = '';
  if (f.polja) tijelo += '<div class="apf-grid">' + f.polja.map(([n, l, v, t]) => `<div class="field ${['adresa', 'roditelj', 'email', 'hks', 'lijecnicki', 'privatnost'].includes(n) || (f.polja.length % 2 && n === f.polja[f.polja.length - 1][0]) ? 'apf-w' : ''}"><label>${l}</label><input class="input" id="apf_${n}" value="${String(v).replace(/"/g, '&quot;')}" ${t === 'dat' ? 'inputmode="numeric" maxlength="10" data-maska="dat" placeholder="dd.mm.gggg"' : ''} ${t === 'oib' || t === 'god' || t === 'sif' ? 'inputmode="numeric"' : ''} ${t === 'sif' ? 'maxlength="7"' : ''} autocomplete="off"></div>`).join('') + '</div>';
  if (f.izbor) tijelo += `<label class="vel-row"><span>Veličina majice</span><select id="apf_majica"><option value="">Nije upisana</option>${MAJICE.map((m) => `<option ${m === vl.majica ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
    <label class="vel-row"><span>Veličina noge</span><select id="apf_noga"><option value="">Nije upisana</option>${NOGE.map((m) => `<option ${m === vl.noga ? 'selected' : ''}>${m}</option>`).join('')}</select></label>`;
  if (f.privola) tijelo += `<label class="row" style="gap:10px;margin:6px 0 10px"><input type="checkbox" id="apf_foto" ${pe.fotoPrivola === false ? '' : 'checked'}> <span>Privola za objavu fotografija i videa</span></label>`;
  if (f.momcadi) tijelo += `<div class="meta" style="margin-bottom:8px">Označi momčadi za koje igra. Moguće su samo momčadi u kojima smije igrati po godištu (${p.god}.). Označavanjem je upisuješ na popis igračica natjecanja te momčadi.</div>` + MOMCADI.map((m) => { const sm = smijeIgrati(p).includes(m); return `<label class="row" style="gap:10px;padding:8px 0;border-bottom:1px solid var(--silver-100);${sm ? '' : 'opacity:.5'}"><input type="checkbox" name="apf_mom" value="${m.naziv}" ${momIgra(p).includes(m.naziv) ? 'checked' : ''} ${sm ? '' : 'disabled'}> <span class="grow"><b>${m.naziv}</b><span class="meta"> · ${m.lige.join(', ')}${sm ? '' : ' · godište ne dopušta'}</span></span></label>`; }).join('');
  if (f.grupe) { tijelo += `<div class="meta" style="margin-bottom:10px">Svaka grupa u kojoj je članica bila ima svoj redak. Prazno polje „Do“ znači da je još aktivna. Za prebacivanje iz grupe u grupu upiši datum završetka stare i dodaj novu.</div><div class="apf-grh"><span>Grupa</span><span>Od</span><span>Do</span><span></span></div><div id="apfGr">${grpP(p).slice().sort((a, b) => gKey(a.od).localeCompare(gKey(b.od))).map(apfGrRed).join('')}</div><button type="button" class="btn ghost sm" data-gradd style="margin:8px 0 4px">+ Dodaj grupu</button>`; }
  modal(`<h2>${f.naslov}</h2><div class="meta" style="margin-top:-4px;margin-bottom:10px">${p.ime}</div>${tijelo}${f.nota ? `<div class="meta" style="margin:6px 0 10px">${f.nota}</div>` : ''}<div id="apfErr" class="meta" style="color:#C04848;min-height:18px"></div>
    <div class="apf-akc"><button class="btn red block" data-apfsave="${p.id}|${k}">Spremi</button><button class="btn ghost block" data-close>Odustani</button></div>`);
}
function apfSpremi(p, k) {
  const f = APF_POLJA(p)[k], v = (n) => ($('#apf_' + n) ? $('#apf_' + n).value.trim() : ''), err = (m) => { $('#apfErr').textContent = m; return false; };
  const pe = (state.pe = state.pe || {})[p.id] = (state.pe[p.id] || {});
  const dOk = (x) => /^\d{2}\.\d{2}\.\d{4}$/.test(x);
  if (k === 0) {
    if (!/^\d{7}$/.test(v('sifra'))) return err('Šifra mora imati 7 znamenki.');
    const dup = PLAYERS.find((x) => x.id !== p.id && x.sifra === v('sifra'));
    if (dup) return err(`Šifra ${v('sifra')} već pripada članici ${dup.ime}. Šifra mora biti jedinstvena.`);
    if (v('sifra') !== p.sifra && PRIJAVE_SIFRE.includes(v('sifra'))) return err(`Šifra ${v('sifra')} već je dodijeljena novoj prijavi.`);
    if (!dOk(v('rod'))) return err('Datum rođenja upiši kao dd.mm.gggg.');
    if (!/^\d{11}$/.test(v('oib'))) return err('OIB mora imati 11 znamenki.');
    if (!/^\d{4}$/.test(v('od'))) return err('Godinu upiši s 4 znamenke.');
    if (!v('adresa')) return err('Upiši adresu.');
    p.sifra = v('sifra'); p.god = +v('rod').slice(6); Object.assign(pe, { rod: v('rod') + '.', oib: v('oib'), adresa: v('adresa'), od: v('od') + '.' });
  } else if (k === 1) {
    if (!v('roditelj')) return err('Upiši ime roditelja.');
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) return err('E-mail nije ispravan.');
    p.roditelj = v('roditelj'); Object.assign(pe, { mob: v('mob'), email: v('email') });
  } else if (k === 2) { const vl = velOd(p); vl.majica = v('majica') || null; vl.noga = v('noga') || null; }
  else if (k === 3) { if (!/^\d{4}$/.test(v('privatnost'))) return err('Godinu upiši s 4 znamenke.'); pe.privatnost = v('privatnost'); pe.fotoPrivola = $('#apf_foto').checked; }
  else if (k === 4) { const red = [...document.querySelectorAll('#apfGr .apf-grrow')].map((r) => ({ g: r.querySelector('.g').value, od: r.querySelector('.od').value.trim(), do: r.querySelector('.do').value.trim() || null }));
    for (const e of red) { if (!dOk(e.od)) return err(`Grupa ${e.g}: „Od“ upiši kao dd.mm.gggg.`); if (e.do && !dOk(e.do)) return err(`Grupa ${e.g}: „Do“ upiši kao dd.mm.gggg ili ostavi prazno.`); if (e.do && gKey(e.do) < gKey(e.od)) return err(`Grupa ${e.g}: završetak ne može biti prije početka.`); }
    for (const n of GROUPS.map((x) => x.ime)) { if (red.filter((e) => e.g === n && !e.do).length > 1) return err(`Grupa ${n} ima više aktivnih redaka.`); }
    if (red.filter((e) => !e.do).length > 1) return err('Članica može biti u samo jednoj aktivnoj trening grupi. Na prethodnoj grupi upiši datum „Do“.');
    if (!red.some((e) => !e.do) && !p.neaktivna) return err('Aktivna članica mora biti barem u jednoj trening grupi (jedan redak bez datuma „Do“).');
    p.grpP = red; grpSync(p); }
  else if (k === 5) { const m = [...document.querySelectorAll('input[name=apf_mom]:checked')].map((x) => x.value);
    LIGE.forEach((l) => { const mm = ligaMomcad(l); if (!mm) return; l.popis = l.popis || []; const ima = l.popis.includes(p.id); if (m.includes(mm.naziv) && !ima) l.popis.push(p.id); else if (!m.includes(mm.naziv) && ima) l.popis = l.popis.filter((x) => x !== p.id); }); }
  else if (k === 6) { if (v('lijecnicki') && !dOk(v('lijecnicki'))) return err('Datum upiši kao dd.mm.gggg.'); p.hks = v('hks') || undefined; p.lijecnicki = v('lijecnicki') || undefined; }
  closeModal(); render(); toast(`Spremljeno: ${f.naslov}`); return true;
}
/* ---------- admin profil igračice (posebna stranica, 18.12.) ---------- */
function trAdminTab(p) {
  const o = trOd(p), g = (p.grupe || [])[0], skola = (g || '').startsWith('Škola');
  const red = (i, t) => { const k = trKljuc(i, t), on = trZa(p, i, t), svoj = t.g === g, tag = on && !svoj ? chip('uz grupu', 'navy') : !on && svoj ? chip('preskače', 'warn') : '';
    return `<label class="aktiv-chk tr-red"><input type="checkbox" data-trk="${p.id}" data-trkey="${k}" ${on ? 'checked' : ''} ${trSen(p) && t.g !== 'SEN' ? 'disabled' : ''}><b>${t.v}–${t.do}</b><span>${grupaLabel(t.g)}</span><small class="meta">${t.d}</small>${tag}</label>`; };
  const dani = DANI_PUNO.map((ime, i) => (TRENINZI[i] || []).length ? `<div class="tr-dan"><div class="tr-dh">${ime}</div>${TRENINZI[i].map((t) => red(i, t)).join('')}</div>` : '').join('');
  const n = DANI.reduce((a, _, i) => a + (TRENINZI[i] || []).filter((t) => trZa(p, i, t)).length, 0);
  return `<div class="card pf-sec apf-k" style="grid-column:1/-1"><h4>Raspored treninga</h4>${trSen(p) ? '<div class="meta" style="margin-bottom:8px">Seniorke treniraju samo u trening grupi SEN.</div>' : ''}${dani}<div class="row" style="margin-top:12px;gap:8px"><button class="btn ghost sm" data-trreset="${p.id}" ${o.dodaj.length || o.preskoci.length ? '' : 'disabled'}>Vrati na trening grupu</button></div></div>`;
}
function adminProfil(p) {
  const d = detalji(p), vl = velOd(p), dug = clDug(p), nat = smijeIgrati(p), igra = igraLige(p), skola = jeSkolaP(p);
  const EDIT_K = ['Osobni podaci', 'Roditelj / kontakt', 'Veličine (Ormar)', 'Potvrde i privole', 'Trening grupe', 'Natjecateljske grupe (momčadi)', 'HKS i liječnički pregled'];
  const kart = (naslov, tijelo, extra = '') => `<div class="card pf-sec apf-k${naslov === 'Povijest uplata' ? ' apf-wide' : ''}">${EDIT_K.includes(naslov) ? `<button type="button" class="apf-ed" aria-label="Uredi" data-apfedit="${p.id}|${EDIT_K.indexOf(naslov)}">${ic('edit', 16)}</button>` : ''}<h4>${naslov}</h4>${tijelo}${extra}</div>`;
  const clanTxt = p.clanarina === 'ok' ? 'Plaćeno' : p.clanarina === 'late' ? 'Dugovanje' : 'Čeka uplatu';
  const hero = `<a class="link back pf-back" data-go="admin-clanovi">← Aktivni članovi</a>
  <div class="card apf-hero"><div class="pf-av" data-fotoview="${p.id}" data-fotoul="admin" role="button" aria-label="Fotografija">${av(p, 'xl')}<i class="pf-pen">${ic('edit', 16)}</i></div>
    <div class="apf-id"><h2>${p.ime}</h2><div class="row" style="gap:6px;flex-wrap:wrap">${p.grupe.map((x) => chip(grupaLabel(x), 'navy')).join('')}${chip(`Šifra ${p.sifra}`)}</div><div class="meta">Članica od ${d.od} · kategorija ${kategorija(p)} · godište ${p.god}.</div></div>
    <div class="apf-stats"><div><b>${d.dolaznost}%</b><span>Dolaznost</span></div><div><b>${d.treninga}</b><span>Treninga</span></div><div><b class="${dug > 0 ? 'apf-dug' : ''}">${fmt(dug)} €</b><span>Stanje dugovanja</span></div><div><b>${fmt(FALCOINI[p.id] || 0)}</b><span>FLC</span></div><div class="apf-akt ${p.neaktivna ? 'off' : ''}"><label class="aktiv-chk"><input type="checkbox" data-aktivna="${p.id}" ${p.neaktivna ? '' : 'checked'}><b>Aktivna igračica</b></label><span>${p.neaktivna ? (dug > 0 ? `Neaktivna: bez novih uplatnica; dug ${fmt(dug)} € ostaje u Dugovanjima` : 'Neaktivna: bez uplatnica i podsjetnika') : 'Dobiva uplatnice i podsjetnike'}</span></div></div>
</div>`;
  const osn = kart('Osobni podaci', kv('Datum rođenja', d.rod) + kv('Adresa', d.adresa) + kv('OIB', d.oib) + kv('Šifra člana', p.sifra) + kv('Članica od', d.od))
    + kart('Roditelj / kontakt', kv('Ime', p.roditelj) + kv('Mobitel', d.mob) + kv('E-mail', d.email))
    + obiteljKartica(p, 'admin').replace('pf-sec wide', 'pf-sec apf-k');
  const ost = kart('HKS i liječnički pregled', kv('HKS iskaznica', p.hks || '—') + kv('Liječnički pregled do', p.lijecnicki || '—'))
    + kart('Veličine (Ormar)', kv('Veličina majice', vl.majica || '—') + kv('Veličina noge', vl.noga || '—'))
    + kart('Potvrde i privole', kv('Potvrda 2026/27', `kategorija ${kategorija(p)}`) + kv('Pravila privatnosti', `prihvaćeno ${(((state.pe || {})[p.id] || {}).privatnost) || '2023'}.`) + kv('Privola za fotografije', (((state.pe || {})[p.id] || {}).fotoPrivola) === false ? 'nije dana' : (p.foto ? 'dopuštena' : 'dopuštena, fotografija još nije dodana')) + `<div class="apf-sub">Liječnički pregled (učitao roditelj)</div><div class="lij-list">${lijRedovi(p, true)}</div>`, `<div class="apf-btns"><button class="btn ghost sm" data-toast="U pravoj aplikaciji se ovdje preuzima PDF potvrde">Preuzmi potvrdu (PDF)</button></div>`)
    + kart('Falcoini', kv('Stanje', fc(FALCOINI[p.id] || 0)) + (p.id === IGR_ID ? FALCOIN_POVIJEST.slice(0, 8).map((t) => kv(`${t.dat} · ${t.opis}`, `${t.iznos > 0 ? '+' : ''}${fmt(t.iznos)} FLC`)).join('') : kv('Povijest', 'nema zapisa u prototipu')));
  const grpRed = grpP(p).map((e, ix) => ({ e, ix })).sort((a, b) => (a.e.do ? 1 : 0) - (b.e.do ? 1 : 0) || gKey(b.e.do || '01.01.1900').localeCompare(gKey(a.e.do || '01.01.1900')) || gKey(b.e.od).localeCompare(gKey(a.e.od)));
  const grp = kart('Trening grupe', (grpRed.length ? grpRed.map(({ e, ix }) => { const gr = GROUPS.find((x) => x.ime === e.g); return `<div class="grp-row ${e.do ? 'off' : ''}"><label class="aktiv-chk" title="Aktivna u grupi"><input type="checkbox" data-grpakt="${p.id}|${ix}" ${e.do ? '' : 'checked'}></label><div class="grow"><b>${e.g}</b><div class="meta">od ${e.od}. ${e.do ? 'do ' + e.do + '.' : '— još je aktivna'}${gr && !e.do ? ' · ' + gr.raspored : ''}</div></div>${e.do ? chip('Završeno') : chip('Aktivna', 'ok')}</div>`; }).join('') : '<div class="meta">Nije ni u jednoj trening grupi.</div>') + (p.grupe.length ? kv('Trener', (GROUPS.find((x) => x.ime === p.grupe[0]) || {}).trener || '—') : ''))
    + kart('Natjecateljske grupe (momčadi)', skola ? kv('Utakmice', 'škola košarke: bez natjecanja') : kv('Kategorija po godištu', kategorija(p)) + kv('Smije igrati u momčadi', nat.map((x) => chip(x.naziv)).join(' ') || '—') + kv('Igra za momčadi', momIgra(p).map((x) => chip(x, 'navy')).join(' ') || 'nije ni u jednoj momčadi'));
  const man = !!p.izuzece, izuzTxt = izuzIstekao(p) ? `Izuzeće je isteklo ${p.izuzeceDo}. Članica ponovno plaća članarinu.` : man ? 'Ne dobiva uplatnice ni podsjetnike, nije u Izradi članarina i nema dugovanja. Ima prednost nad iznosom grupe i popustom.' : sibGratis(p) ? 'Automatski izuzeta: treće dijete istog roditelja u klubu ne plaća članarinu (nema uplatnica). Ručno izuzeće ima prednost.' : 'Kad je uključeno, članica ne plaća članarinu nigdje (najviši prioritet).';
  const izuzKart = `<div class="card pf-sec apf-k"><h4>Izuzeće od članarine</h4><label class="aktiv-chk" style="margin-bottom:10px"><input type="checkbox" data-izuz="${p.id}" ${man ? 'checked' : ''}><b>Izuzeta od članarine</b></label><div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end"><div class="field" style="min-width:230px;flex:1;margin:0"><label>Razlog</label><select class="input" data-izuzr="${p.id}" ${man ? '' : 'disabled'}>${IZUZ_RAZLOZI.map((r) => `<option ${p.izuzece === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div><div class="field" style="width:170px;margin:0"><label>Vrijedi do (neobavezno)</label><input class="input" data-izuzdo="${p.id}" data-maska="dat" inputmode="numeric" maxlength="10" placeholder="dd.mm.gggg" value="${man ? (p.izuzeceDo || '') : ''}" ${man ? '' : 'disabled'}></div></div><div class="meta" style="margin-top:10px">${izuzTxt}</div>${man && p.izuzece === IZUZ_RAZLOZI[1] ? `<div class="meta" style="margin-top:4px">Ugovor o sportskom usavršavanju: datum je automatski dan kad navrši 18 godina (${izuzDo18(p)}), može se promijeniti.</div>` : ''}</div>`;
  const cl = kart('Članarina', kv('Status', clan(p.clanarina, p)) + kv('Stanje dugovanja', dug > 0 ? `<span class="apf-dug">${fmt(dug)} €</span>` : '0,00 €') + kv('Zadnja uplata', d.zadnjaUplata)
      + `<div class="apf-kock">${clKockeZagl()}${clKocke(p)}</div>`, `<div class="apf-btns"><button class="btn ghost sm" data-uplatnica="${p.id}">Uplatnica</button></div>`)
    + kart('Povijest uplata', (() => { const u = UPLATE.filter((x) => x.clan === p.ime && x.st === 'ok'); return u.length ? u.slice().reverse().map((x) => kv(`${x.opis.replace(/ - .*/, '')} · ${x.platitelj.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())} · uplaćeno ${x.dat}2026.`, `<span class="apf-plus">${fmt(x.iznos)} €</span>`)).join('') : kv('Uplate', 'nema uplata u prototipu'); })());
  const tab = state.apfTab || 'osnovno', TB = [['osnovno', 'Osnovno'], ['clanarina', 'Članarina'], ['grupe', 'Grupe'], ['treninzi', 'Raspored treninga'], ['ostalo', 'Ostalo']];
  const ui = upisInfo(p), primaoci = ['Admin', ...posTreneri().map((o) => o.ime)];
  const upisKart = `<div class="card pf-sec apf-k"><h4>Upisnina</h4><label class="aktiv-chk" style="margin-bottom:10px"><input type="checkbox" data-upis="${p.id}" ${ui.placena ? 'checked' : ''}><b>Upisnina plaćena (${fmt(UPISNINA)} €)</b></label>${ui.placena && !ui.migr ? `<div class="row" style="gap:10px;flex-wrap:wrap"><div class="field" style="width:170px;margin:0"><label>Datum primitka</label><input class="input" data-upisd="${p.id}" data-maska="dat" inputmode="numeric" maxlength="10" placeholder="dd.mm.gggg" value="${ui.datum || ''}"></div><div class="field" style="min-width:200px;flex:1;margin:0"><label>Primio</label><select class="input" data-upisp="${p.id}"><option value="">—</option>${primaoci.map((x) => `<option ${ui.primio === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>` : ''}<div class="meta" style="margin-top:10px">${ui.migr ? 'Preneseno iz Relaga: upisnina je plaćena.' : ui.placena ? 'Upisnina je plaćena jednom i ne ponavlja se.' : 'Jednokratna upisnina plaća se treneru na ruke, izvan uplatnica. Trener bilježi primitak; do tada je admin može označiti ovdje.'}</div></div>`;
  const tijelo = { osnovno: osn, clanarina: izuzKart + upisKart + cl, grupe: grp, treninzi: trAdminTab(p), ostalo: ost }[tab];
  return hero + `<div class="baza-tabs apf-tabs">${TB.map(([k, n]) => `<button type="button" class="${tab === k ? 'on' : ''}" data-apftab="${k}">${n}</button>`).join('')}</div><div class="apf-cols">${tijelo}</div>`;
}
const profilIgr = () => PLAYERS.find((x) => x.id === state.profil) || PLAYERS[0];
/* ---------- NOVOSTI ---------- */
const OZNAKE = { 'Rezultat': 'ok', 'Važno': 'danger', 'Klub': 'navy', 'Trening': 'ok', 'Članarina': 'warn', 'Škola košarke': 'navy', 'Anketa': 'ok' };
const novostiRoditelj = (ul = 'roditelj') => NOVOSTI.filter((n) => !n.draft && novUloge(n).includes(ul) && novGrupaPogodi(n.grupa, NOV_GRUPE_ULOGE[ul] || [], NOV_MOMC_ULOGE[ul] || []))
  .sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0));
// Novosti vide svi: roditelj, igračica (grupa U14 + Svi) i trener (njegove grupe + Svi); pročitano se pamti po ulozi
const novostiZa = (ul = uloga()) => novostiRoditelj(ul);
const NOV_AUTO_CITANO = []; // automatske novosti o rezultatima koje su u prototipu već pročitane
const citanoSet = (ul = uloga()) => (state.citanoPo[ul] = state.citanoPo[ul] || new Set([3, 4, ...NOV_AUTO_CITANO]));
const neprocitano = (ul = uloga()) => novostiZa().filter((n) => !citanoSet(ul).has(n.id)).length;
const novostiTeaser = (ul) => `<div class="card news-teaser" data-go="${ul}-novosti"><div class="row spread"><div class="row" style="gap:8px"><span class="pin">${ic('news', 14)}</span><h3>Novosti</h3></div>${neprocitano() ? chip(neprocitano() + ' novo', 'warn') : ''}</div>
  <div class="meta" style="margin-top:6px">${(novostiZa()[0] || { naslov: 'Nema novosti' }).naslov}</div></div>`;
const novostiScreen = (ul, tabs) => ({
  header: mHeader('Novosti', neprocitano() ? `${neprocitano()} nepročitano` : 'Sve pročitano'),
  tabs, body: novostiZa().map(novostCard).join(''),
});
function novostCard(n) {
  const nova = !citanoSet().has(n.id), sl = novostSlika(n);
  return `<div class="card news ${nova ? 'unread' : ''}" data-news="${n.id}">
    <div class="news-img"><img src="${sl}" alt=""></div>
    <div class="news-info"><div class="row" style="gap:8px">${n.pin ? `<span class="pin">${ic('pin', 14)}</span>` : ''}${chip(n.oznaka, OZNAKE[n.oznaka] || 'navy')}${n.grupa !== 'Svi' ? chip(novGrupaOpis(n.grupa)) : ''}</div>
      <h3>${nova ? '<i class="dot"></i>' : ''}${n.naslov}</h3>${novPodn(n)}<span class="meta">${n.dat}</span>
      <span class="more">${n.anketa ? 'Odgovori na anketu' : 'Otvori'} ›</span></div></div>`;
}
/* ---------- FALCOINI I ORMAR ---------- */
const coinSvg = (s = 18) => `<svg class="fcoin" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#F0B64E"/><circle cx="12" cy="12" r="8.6" fill="none" stroke="#C98A1B" stroke-width="1.3"/><text x="12" y="16.4" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="12.5" fill="#182454">F</text></svg>`;
const FLC = 'FLC'; // kratica valute Falcoin
const r2 = (n) => Math.round(n * 100) / 100;
const fmt = (n) => r2(n).toFixed(2).replace('.', ',');
const fc = (n, s = 16) => `<span class="fc">${coinSvg(s)}<b>${typeof n === 'number' ? fmt(n) : n}</b><small class="flc">${FLC}</small></span>`;
const IGR_ID = 1; // prototip: prijavljena igračica je Ana Horvat
const saldo = () => FALCOINI[IGR_ID];
const plus = (n) => `<b class="amt ${n < 0 ? 'neg' : 'pos'}">${n > 0 ? '+' : ''}${fmt(n)} ${FLC}</b>`;
const pravilo = (k) => FALCOIN_PRAVILA.find((r) => r.k === k).iznos;
const toastIn = (msg) => { const t = $('#toastIn'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); };
let NEXT_PANEL = null;
/* Ikone u zaglavlju (chat, zvono, zupčanik, QR) su prekidači: ista ikona zatvara svoj panel, druga ga zamjenjuje (22.12.) */
const hdrToggle = (tip) => { const ov = document.querySelector('.m-overlay.m-top:not(.closing)'); if (ov && ov.dataset.panel === tip) { closeOverlay(); return true; } NEXT_PANEL = tip; return false; };
function overlay(html, cls = '') {
  const dev = $('.device'); if (!dev) return;
  const old = dev.querySelector('.m-overlay.fx'); if (old) old.remove();
  const o = document.createElement('div'); o.className = `m-overlay fx ${cls}`; if (NEXT_PANEL) { o.dataset.panel = NEXT_PANEL; NEXT_PANEL = null; } o.innerHTML = `<div class="m-sheet">${html}</div>`; dev.appendChild(o);
  if (cls.includes('m-top')) { const hd = dev.querySelector('.app-header'); if (hd) o.style.top = (hd.getBoundingClientRect().bottom - dev.getBoundingClientRect().top) + 'px'; }
}
const closeOverlay = () => { const o = document.querySelector('.m-overlay.fx'); if (!o) return; if (o.classList.contains('m-top')) { if (!o.classList.contains('closing')) { o.classList.add('closing'); setTimeout(() => o.remove(), 480); } } else o.remove(); };
function scanSheet() {
  overlay(`<div class="viewfinder"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><div class="laser"></div>${ic('qr', 54)}</div>
    <h2>Skeniraj QR kod</h2><p>Usmjeri kameru na QR kod koji prikazuje trener.</p>
    <button class="btn red block" data-scanok>Simuliraj skeniranje</button><button class="btn ghost block" data-fxclose>Odustani</button>
    <small class="proto-only">Samo u prototipu: u pravoj aplikaciji se ovdje otvara kamera.</small>`, 'm-top');
}
function scanResult() {
  const tip = state.qrTip || 'utakmica';
  if (tip === 'dogadjaj') {
    const nz = qrNaziv(); let d = QR_DOGADAJI.find((x) => x.naziv === nz && x.dodijeljeno === null);
    if (d && d.ids.includes(IGR_ID)) { overlay(`<div class="scan-res warn">${ic('check', 34)}</div><h2>Već si evidentirana</h2><p>Dolazak na „${nz}“ je već spremljen.</p><button class="btn block" data-fxclose>U redu</button>`, 'm-top'); return; }
    if (!d) { d = { naziv: nz, dat: 'Danas', ids: [], dodijeljeno: null }; QR_DOGADAJI.unshift(d); }
    d.ids.push(IGR_ID);
    overlay(`<div class="scan-res">${ic('check', 34)}</div><h2>Dolazak spremljen!</h2><p>${nz}<br>Bodove za ovaj događaj naknadno dodjeljuje admin.</p><button class="btn red block" data-fxclose>Super</button>`, 'm-top'); return;
  }
  if (state.skenUtk) { overlay(`<div class="scan-res warn">${ic('check', 34)}</div><h2>Već si evidentirana</h2><p>Dolazak za ovu utakmicu je već spremljen.</p><button class="btn block" data-fxclose>U redu</button>`, 'm-top'); return; }
  const n = pravilo('utakmica'); state.skenUtk = true; FALCOINI[IGR_ID] = r2(FALCOINI[IGR_ID] + n); FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: 'Dolazak na seniorsku utakmicu', iznos: n });
  overlay(`<div class="scan-res">${coinSvg(64)}</div><h2>Dolazak spremljen!</h2><div class="scan-plus">+${fmt(n)} ${FLC}</div><p>Seniorska utakmica<br>Novo stanje: <b>${fmt(saldo())} ${FLC}</b></p><button class="btn red block" data-fxclose>Super</button>`, 'm-top');
}
const notifyRodZadatak = (n, v) => notify('roditelj', 'Ana je ispunila tjedni izazov', `${jeRad(IZAZOV) ? `Trener je odobrio ${IZAZOV.vrsta === 'foto' ? 'fotografiju' : 'video'}. ` : ''}Ana je osvojila ${fmt(n)} ${FLC}.`, null, jeRad(IZAZOV) && v ? { datoteka: v.datoteka, tip: IZAZOV.vrsta, naslov: IZAZOV.naslov, nagrada: n, ok: true } : null);
const notifyRodNeuspjeh = (v) => notify('roditelj', 'Ana nije ispunila tjedni izazov', `Trener nije odobrio ${IZAZOV.vrsta === 'foto' ? 'fotografiju' : 'video'}, pa je izazov zaključan do idućeg tjedna.`, null, v ? { datoteka: v.datoteka, tip: IZAZOV.vrsta, naslov: IZAZOV.naslov, ok: false } : null);
const cekaRoditelja = () => NARUDZBE.map((n, i) => ({ n, i })).filter(({ n }) => n.st === 'čeka roditelja');
function narudzbaKartica({ n, i }, rod) {
  const a = ORMAR.find((x) => x.ime === n.artikl);
  return `<div class="card narudzba-ceka">${a ? `<div class="row" style="gap:12px">${itemTile(a, 'sm')}<div class="grow"><b>${n.artikl}</b><div class="meta">veličina ${n.velicina}${n.pre ? ' · predbilježba' : ''}</div></div></div>` : `<b>${n.artikl}</b>`}
    <div class="meta" style="margin-top:8px">Cijena ${fmt(n.cijena)} ${FLC} · ${n.f > 0 ? `plaća se <b>${fmt(n.f)} ${FLC}</b>` : ''}${n.f > 0 && n.gotovina > 0 ? ' + ' : ''}${n.gotovina > 0 ? `<b>${fmt(n.gotovina)} €</b> gotovinom pri preuzimanju` : ''}</div>
    ${rod === 'dijete' ? `<div class="meta" style="margin-top:8px">Mama ili tata želi ovo platiti tvojim Falcoinima. Ti odlučuješ.</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn red grow" data-dijok="${i}">Odobri</button><button class="btn ghost grow" data-dijno="${i}">Odbij</button></div>` : rod ? `<div class="row" style="gap:8px;margin-top:10px"><button class="btn red grow" data-rodok="${i}">Odobri</button><button class="btn ghost grow" data-rodno="${i}">Odbij</button></div>` : `<div class="vid-state wait" style="margin-top:10px"><span class="vs-t">${ic('clock', 16)} ${n.st === 'čeka djevojčicu' ? 'Čeka odobrenje Ane (plaćanje njezinim Falcoinima)' : 'Čeka odobrenje roditelja'}</span></div>`}</div>`;
}
function redeemSheet(id) {
  if (uloga() === 'roditelj' || uloga() === 'fan') return redeemRoditelj(id);
  const a = ORMAR.find((x) => x.id === id); const max = r2(Math.min(a.cijena, saldo()));
  const prva = a.velicine.find((v) => v.v === velOdabrana(a)) || a.velicine[0];
  state.redeem = { id, f: max, size: prva.v };
  overlay(`${itemTile(a, 'big')}<h2>${a.ime}</h2>${a.opis ? `<div class="meta" style="margin-top:-4px">${a.opis}</div>` : ''}
    <div class="sizes">${a.velicine.map((v) => `<button type="button" class="size ${v.v === prva.v ? 'on' : ''} ${!(v.n > 0) ? 'pre' : ''}" data-size="${v.v}">${v.v}<small>${!(v.n > 0) ? 'predbilježba' : `${v.n} kom`}</small></button>`).join('')}</div>
    <div class="meta">Cijena <b>${fmt(a.cijena)} ${FLC}</b> (1 ${FLC} = 1 €)</div>
    <div class="split"><div class="split-row"><span>Plaćam Falcoinima</span><b id="rdF">${fmt(max)} ${FLC}</b></div>
      <input type="range" class="slider" min="0" max="${max}" step="0.01" value="${max}" data-fcslider ${max === 0 ? 'disabled' : ''}>
      <div class="split-row cash"><span>Doplaćujem gotovinom</span><b id="rdC">${fmt(a.cijena - max)} €</b></div></div>
    <p id="rdNote">${rdNote(a, max)}</p>
    <button class="btn red block" id="rdBtn" data-redeemok="${id}">${rdBtn(a, max, prva.v)}</button><button class="btn ghost block" data-fxclose>Odustani</button>`);
}
function redeemRoditelj(id) {
  const fan = uloga() === 'fan';
  const a = ORMAR.find((x) => x.id === id); const prva = fan ? (a.velicine.find((v) => v.n > 0) || a.velicine[0]) : (a.velicine.find((v) => v.v === velOdabrana(a)) || a.velicine[0]);
  state.redeem = { id, f: 0, size: prva.v };
  overlay(`${itemTile(a, 'big')}<h2>${a.ime}</h2>${a.opis ? `<div class="meta" style="margin-top:-4px">${a.opis}</div>` : ''}
    <div class="sizes">${a.velicine.map((v) => `<button type="button" class="size ${v.v === prva.v ? 'on' : ''} ${!(v.n > 0) ? 'pre' : ''}" data-size="${v.v}">${v.v}<small>${!(v.n > 0) ? 'predbilježba' : `${v.n} kom`}</small></button>`).join('')}</div>
    <div class="meta">Cijena <b>${fmt(a.cijena)} €</b></div>
    <div class="join-note" style="background:#eef2f7;color:var(--navy)">${fan ? 'Plaćaš <b>gotovinom pri preuzimanju</b> kod kluba (dogovor o preuzimanju stiže e-mailom). Falcoini su samo za članice.' : 'Naručuješ za Anu kao <b>iznenađenje</b>: ona neće dobiti nikakvu obavijest, a Falcoini se ne troše. Plaćaš <b>gotovinom pri preuzimanju</b> kod trenera.'}</div>
    ${fan ? '' : `<label class="row" style="gap:8px;margin:10px 0;align-items:flex-start"><input type="checkbox" id="rdFalc" style="margin-top:3px"> <span class="meta">Plaćam <b>Falcoinima Ane</b> (do ${fmt(Math.min(saldoOd(IGR_ID), a.cijena))} ${FLC}). Ana mora to <b>odobriti</b>, pa više nije iznenađenje.</span></label>`}
    <button class="btn red block" data-redeemok="${id}">${fan ? 'Naruči' : 'Naruči za Anu'}</button><button class="btn ghost block" data-fxclose>Odustani</button>`);
}
const saldoOd = (id) => FALCOINI[id] || 0;
const rdBtn = (a, f, vel) => { const v = a.velicine.find((x) => x.v === vel) || {}; return !(v.n > 0) ? 'Predbilježi' : f >= a.cijena - 0.004 ? 'Zamijeni' : 'Zamijeni + doplati'; };
const rdNote = (a, f) => { const v = a.velicine.find((x) => x.v === (state.redeem || {}).size) || {}; return `Stanje nakon narudžbe: <b>${fmt(saldo() - f)} ${FLC}</b><br>${!(v.n > 0) ? 'Predbilježba: javimo ti kad artikl stigne. ' : ''}${a.cijena - f > 0.004 ? 'Gotovinu doplaćuješ pri preuzimanju kod trenera.' : 'Artikl preuzimaš kod trenera na treningu.'}`; };
function falcoiniHistory() {
  return `<div class="card"><div class="list">${FALCOIN_POVIJEST.map((t) => `<div class="row"><div class="grow"><h3 style="font-size:var(--fs-sm)">${t.opis}</h3><div class="meta">${t.dat}</div></div>${plus(t.iznos)}</div>`).join('')}</div></div>`;
}
const zaliha = (a) => a.velicine.reduce((s, v) => s + (v.n || 0), 0);
const imaPre = (a) => a.velicine.some((v) => v.n === null);
const itemTile = (a, cls = '', nota = '') => `<div class="item-tile ${cls}">${a.ime.replace(/[^A-Za-zČĆŠŽĐčćšžđ]/g, '').charAt(0)}<img class="tile-main" src="${a.slika}" alt="" loading="lazy" onerror="this.remove()">${a.novo && cls !== 'sm' ? '<span class="tile-flag">Novo</span>' : ''}${a.oznaka && cls === 'big' ? `<span class="tile-flag b2">${a.oznaka}</span>` : ''}${nota ? `<span class="tile-note">${nota}</span>` : ''}${cls === 'big' && a.slike && a.slike.length > 1 ? `<span class="tile-thumbs">${a.slike.map((u, i) => `<img src="${u}" alt="" class="${i ? '' : 'on'}" onclick="var t=this.closest('.item-tile');t.querySelector('.tile-main').src=this.src;t.querySelectorAll('.tile-thumbs img').forEach(function(x){x.classList.toggle('on',x===this)}.bind(this))">`).join('')}</span>` : ''}</div>`;
const cijenaHtml = (a, s = 16) => `<span class="price">${a.staraCijena ? `<s>${fmt(a.staraCijena)}</s>` : ''}${fc(a.cijena, s)}</span>`;
/* moja veličina iz profila → veličina u Ormaru (dječje brojeve mapiramo na Kids veličine) */
const KIDS = { '116': 'Kids XS', '128': 'Kids XS', '140': 'Kids M', '152': 'Kids L', '164': 'Kids XL' };
const mojaVel = (a) => { const vl = velOd(PLAYERS[0]); const noga = +vl.noga;
  return a.velicine.find((v) => { const r = v.v.match(/^(\d+)[–-](\d+)$/); if (r) return noga >= +r[1] && noga <= +r[2]; if (v.v === 'Jedna veličina') return true; return v.v === (KIDS[vl.majica] || vl.majica); }); };
const jednaVel = (a) => a.velicine.length === 1 && a.velicine[0].v === 'Jedna veličina';
const mojaNaStanju = (a) => jednaVel(a) || (() => { const v = mojaVel(a); return !!v && v.n > 0; })();
const velOdabrana = (a) => (state.ormarVel && state.ormarVel[a.id]) || (mojaVel(a) || a.velicine.find((v) => v.n > 0) || a.velicine[0]).v;
const IZ_RASPON = ['23.11. - 29.11.', '30.11. - 06.12.', '07.12. - 13.12.', '14.12. - 20.12.', '21.12. - 27.12.', '28.12. - 03.01.'];
const IZ_TJEDNI = [['23.–29.11.', '29.11.'], ['30.11.–6.12.', '6.12.'], ['7.–13.12.', '13.12.'], ['14.–20.12.', '20.12.'], ['21.–27.12.', '27.12.'], ['28.12.–3.1.', '3.1.']];
// planer izazova: indeks 0 = aktivni tjedan (isti objekt kao IZAZOV), ostalo unaprijed planirano (null = nije planirano)
let IZ_PLAN = [];
const IZ_PLAN_SKOLE = [{ nagrada: 1.5, prikljuci: true, vrsta: 'foto', naslov: 'Slikaj se sa svojom loptom', opis: 'Pošalji fotografiju sebe s loptom.', cilj: 3, odradeno: 0, do: 'nedjelje 29.11. u 12:00' }, null, { nagrada: 1.0, prikljuci: true, vrsta: 'dolasci', naslov: 'Tjedan bez izostanka', opis: 'Dođi na sve treninge ovaj tjedan.', cilj: 2, odradeno: 0, do: 'nedjelje 13.12. u 12:00' }, null, null, null];
const IZ_PUBLIKE = [['selekcija', 'Selekcija'], ['skole', 'Škole košarke']];
const izPlan = () => (state.izPubl === 'skole' ? IZ_PLAN_SKOLE : IZ_PLAN);
const VRSTE_ZADATKA = { dolasci: 'Dolasci na treninge', video: 'Video izazov', foto: 'Fotografija' };
const jeRad = (z) => z.vrsta === 'video' || z.vrsta === 'foto';
const MAPE_STARE = [
  { naziv: 'Tjedni - 16.11 - 22.11', radovi: [{ igr: 'Ana Horvat', datoteka: 'dres_ana.jpg', st: 'odobreno', tip: 'foto', dani: 9 }, { igr: 'Lea Kovač', datoteka: 'dres_lea.jpg', st: 'odobreno', tip: 'foto', dani: 9 }, { igr: 'Ema Jurić', datoteka: 'dres_ema.heic', st: 'odbijeno', tip: 'foto', dani: 9 }] },
  { naziv: 'Tjedni - 09.11 - 15.11', radovi: [{ igr: 'Mia Babić', datoteka: 'sut_mia.mp4', st: 'odobreno', tip: 'video', dani: 13 }, { igr: 'Nika Pavlić', datoteka: 'sut_nika.mov', st: 'odobreno', tip: 'video', dani: 13 }] },
];
const VIDEA = [{ igr: 'Mia Kovač', datoteka: 'trica_mia.mp4', st: 'čeka', tip: 'video' }, { igr: 'Lana Babić', datoteka: 'zabijanje_lana.mov', st: 'čeka', tip: 'video' }, { igr: 'Nika Pavlić', datoteka: 'dres_nika.jpg', st: 'čeka', tip: 'foto' }]; // prototip: predani videi
const mapeSve = () => [{ naziv: `Tjedni - ${IZ_RASPON[0].replace(/\.( |$)/g, '$1')}`, radovi: VIDEA, aktivna: true }, ...MAPE_STARE];
function radoviMape() {
  const m = mapeSve(); if (state.admMapa === undefined) state.admMapa = 0;
  return `<div class="meta" style="margin-bottom:8px">Mape se automatski brišu nakon 14 dana ili ih admin briše ručno.</div>` + m.map((f, mi) => {
    const open = state.admMapa === mi, cek = f.radovi.filter((r) => r.st === 'čeka').length;
    return `<div class="mapa${open ? ' open' : ''}"><button type="button" class="mapa-h" data-mapa="${mi}"><span class="mapa-ic">${ic('folder', 18)}</span><span class="grow"><b>${f.naziv}</b><span class="meta">${f.radovi.length} ${f.radovi.length === 1 ? 'rad' : 'radova'}${cek ? ` · ${cek} čeka odobrenje` : ''}</span></span><span class="mapa-chev">${open ? '▾' : '▸'}</span></button>
      ${open ? `<div class="mapa-b">${f.radovi.length ? f.radovi.map((v, i) => `<div class="rad-row"><span class="rad-ic">${ic(v.tip === 'foto' ? 'image' : 'play', 18)}</span><span class="rad-t"><b>${v.igr}</b><span class="meta">${v.datoteka} · briše se za ${14 - (v.dani || 2)} dana</span></span>
        <span class="rad-st">${v.st === 'čeka' ? `<button class="btn sm" data-vidok="${i}">Odobri</button><button class="btn ghost sm" data-vidno="${i}">Odbij</button>` : chip(v.st, v.st === 'odobreno' ? 'ok' : 'danger')}</span>
        <button class="btn ghost sm rad-b" data-vidskini="${mi}:${i}" aria-label="Preuzmi rad">${ic('download', 16)}</button><button class="btn ghost sm rad-b" data-vidbrisi="${mi}:${i}" aria-label="Obriši rad">${ic('trash', 16)}</button></div>`).join('') : '<div class="meta" style="padding:8px">Mapa je prazna.</div>'}
        <button class="btn ghost block sm" style="margin-top:8px" data-vidskini="${mi}:sve">${ic('download', 16)} Preuzmi cijelu mapu (ZIP)</button></div>` : ''}</div>`;
  }).join('');
}
const IZAZOV = { nagrada: 3.0, prikljuci: true, vrsta: 'dolasci', naslov: 'Tjedan bez izostanka', opis: 'Dođi na sva 3 treninga ovaj tjedan.', cilj: 3, odradeno: 1, do: 'nedjelje 29.11. u 12:00' }; // prototip: admin postavlja izazov tjedna
IZ_PLAN = [IZAZOV, null, { nagrada: 2.0, prikljuci: true, vrsta: 'foto', naslov: 'Fotografiraj svoj Falcons dres', opis: 'Pošalji fotografiju sebe u dresu ispred koša.', cilj: 3, odradeno: 0, do: 'nedjelje 13.12. u 12:00' },  { nagrada: 5.0, prikljuci: true, vrsta: 'video', naslov: 'Snimi kako zabijaš tricu', opis: 'Snimi 3 pokušaja trice i pošalji najbolji.', cilj: 3, odradeno: 0, do: 'nedjelje 20.12. u 12:00' }, null, null];
const zeljaArtikli = () => state.zelje.map((id) => ORMAR.find((a) => a.id === id)).filter(Boolean);
function zeljaKartica() {
  const lista = zeljaArtikli();
  if (!lista.length) return `<div class="card wish empty" data-go="igracica-ormar"><div class="row" style="gap:12px"><span class="wish-heart">♡</span><div class="grow"><h3>Omiljeno</h3><div class="meta">Označi srcem artikle u Ormaru i prati koliko ti još fali.</div></div></div></div>`;
  return `<div class="card wish"><div class="row spread"><h3 style="margin:0">Omiljeno</h3><span class="meta">${lista.length} ${lista.length === 1 ? 'artikl' : lista.length < 5 ? 'artikla' : 'artikala'}</span></div>
    ${lista.map((a) => { const fali = r2(Math.max(0, a.cijena - saldo())); const pct = Math.min(100, Math.round(saldo() / a.cijena * 100));
      return `<div class="wish-item"><div class="row" style="gap:12px">${itemTile(a, 'sm')}<div class="grow"><b>${a.ime}</b>
        <div class="wish-line">${fali > 0 ? `Još ti fali <b>${fmt(fali)} ${FLC}</b>` : `<b class="ok">Imaš dovoljno ${FLC}!</b>`}</div></div>
        <button type="button" class="wish-x" data-zelja="${a.id}" aria-label="Makni iz favorita">×</button></div>
        <div class="progress" style="margin-top:10px"><i style="width:${pct}%"></i></div>
        <div class="row spread" style="margin-top:6px"><span class="meta">${fmt(saldo())} / ${fmt(a.cijena)} ${FLC}</span><span class="meta">${pct}%</span></div>
        ${fali > 0 ? '' : `<button class="btn red block sm" style="margin-top:10px" data-redeem="${a.id}">Zamijeni</button>`}</div>`; }).join('')}</div>`;
}
/* milestones: bez bodova; skriveni dok ih igračica ne ostvari */
const MILESTONES = [
  { id: 'prvi', glif: '1', naslov: 'Prvi trening', opis: 'Došla si na svoj prvi trening u klubu.', dat: '09.09.2026.' },
  { id: 'utk1', glif: '★', naslov: 'Prva utakmica', opis: 'Nastupila si na svojoj prvoj utakmici.', dat: '03.10.2026.' },
  { id: 'tr10', glif: '10', naslov: '10 treninga', opis: 'Deset dolazaka na trening.', dat: '17.10.2026.' },
  { id: 'pobjeda', glif: '✓', naslov: 'Prva pobjeda', opis: 'Tvoja ekipa je pobijedila dok si bila na popisu.', dat: '22.11.2026.' },
  { id: 'ormar', glif: 'F', naslov: 'Prva zamjena u Ormaru', opis: 'Zamijenila si FLC za svoj prvi artikl.', dat: '14.11.2026.' },
  { id: 'izazov', glif: '!', naslov: 'Izazov ispunjen', opis: 'Ispunila si svoj prvi izazov tjedna.', dat: null },
  { id: 'tr25', glif: '25', naslov: '25 treninga', opis: 'Dvadeset i pet dolazaka na trening.', dat: null },
  { id: 'tr50', glif: '50', naslov: '50 treninga', opis: 'Pedeset dolazaka na trening.', dat: null },
  { id: 'turnir', glif: 'T', naslov: 'Prvi turnir', opis: 'Nastupila si na svom prvom turniru.', dat: null },
  { id: 'flc100', glif: '100', naslov: '100 FLC skupljeno', opis: 'Ukupno si skupila 100 FLC.', dat: null },
  { id: 'sezona', glif: '★', naslov: 'Sezona bez izostanka', opis: 'Cijeli mjesec bez nenajavljenog izostanka.', dat: null },
  { id: 'veteran', glif: '∞', naslov: 'Falcon godinu dana', opis: 'Godinu dana si u klubu.', dat: null },
];
const odkrij = (id, dat = 'Danas') => { const m = MILESTONES.find((x) => x.id === id); if (m && !m.dat) { m.dat = dat; notify('igracica', 'Novi milestone!', m.naslov); notify('roditelj', 'Novi milestone', `Ana je otkrila milestone: ${m.naslov}`); } };
function milestoneKartica() {
  const otk = MILESTONES.filter((m) => m.dat).length;
  return `<div class="card miles"><div class="row spread"><h3>Milestones</h3><span class="meta">${otk} od ${MILESTONES.length} otkriveno</span></div>
    <div class="mile-grid">${MILESTONES.map((m) => m.dat ? `<button type="button" class="mile on" data-mile="${m.id}"><span class="mile-b">${m.glif}</span><b>${m.naslov}</b></button>`
      : `<button type="button" class="mile off" data-mile="${m.id}"><span class="mile-b">?</span><b>Skriveno</b></button>`).join('')}</div>
    <div class="meta" style="margin-top:10px">Milestones ne nose bodove. Otkrivaju se tek kad ih ostvariš.</div></div>`;
}
const MF_TABOVI = [['izazov', 'Izazov'], ['zelja', 'Želja'], ['mile', 'Milestones'], ['povijest', 'Povijest']];
const mfMenu = () => `<div class="mf-menu" role="tablist">${MF_TABOVI.map(([k, l]) => `<button type="button" role="tab" class="${state.mfTab === k ? 'on' : ''}" data-mftab="${k}">${l}${k === 'mile' ? `<small>${MILESTONES.filter((m) => m.dat).length}/${MILESTONES.length}</small>` : ''}</button>`).join('')}</div>`;
const mfSadrzaj = () => ({ izazov: izazovKartica, zelja: zeljaKartica, mile: milestoneKartica, povijest: falcoiniHistory })[state.mfTab]();
const ZADACI_POVIJEST = [
  { tjedan: '16.–22.11.', naslov: 'Pet minuta slobodnih bacanja', st: 'uspješno', nagrada: 2.5 },
  { tjedan: '9.–15.11.', naslov: 'Tjedan bez izostanka', st: 'neuspješno', nagrada: 3 },
  { tjedan: '2.–8.11.', naslov: 'Snimi kako vodiš loptu lijevom', st: 'nije sudjelovala', nagrada: 4 },
  { tjedan: '26.10.–1.11.', naslov: 'Dođi na sva 3 treninga', st: 'uspješno', nagrada: 3 },
];
const rezChip = (st) => chip(st === 'uspješno' ? 'Uspješno' : st === 'neuspješno' ? 'Neuspješno' : 'Nisi sudjelovala', st === 'uspješno' ? 'ok' : st === 'neuspješno' ? 'danger' : '');
const prosliTekst = (st, n) => st === 'uspješno' ? `Prošli tjedan je bio <b>uspješan</b>${n ? ` (+${fmt(n)} ${FLC})` : ''}` : st === 'neuspješno' ? 'Prošli tjedan je bio <b>neuspješan</b>' : 'Prošli tjedan <b>nisi sudjelovala</b>';
// ishod tjedna koji se upravo zatvara (nedjelja 12:01) — za igračicu u prototipu
const ovajTjedanRez = () => (!state.izPrikl ? 'nije sudjelovala' : (jeRad(IZAZOV) ? (state.video && state.video.st === 'odobreno') : IZAZOV.odradeno >= IZAZOV.cilj) ? 'uspješno' : 'neuspješno');
function zadatakPovijestSheet() {
  const sud = ZADACI_POVIJEST.filter((x) => x.st !== 'nije sudjelovala').length, usp = ZADACI_POVIJEST.filter((x) => x.st === 'uspješno').length;
  overlay(`<h2>Povijest izazova</h2><div class="meta">Sudjelovala u ${sud} od ${ZADACI_POVIJEST.length} tjedana · uspješno ${usp}</div>
    <div class="zh-list">${ZADACI_POVIJEST.map((x) => `<div class="zh-row"><div class="grow"><b>${x.naslov}</b><div class="meta">${x.tjedan}</div></div><div class="zh-r">${rezChip(x.st)}${x.st === 'uspješno' ? `<small>+${fmt(x.nagrada)} ${FLC}</small>` : ''}</div></div>`).join('')}</div>
    <button class="btn block" data-fxclose>Zatvori</button>`);
}
/* Statusna traka tjednog izazova na Početnoj igračice (21.12., v.277): samo kad je izazov otkriven (priključena) */
function izazovTraka() {
  if (igrSen()) return "";
  const z = IZAZOV; if (!state.izPrikl || state.zadFaza !== 'aktivan') return '';
  const rad = jeRad(z), st = state.video ? state.video.st : 'nista', foto = z.vrsta === 'foto';
  const pct = rad ? (st === 'odobreno' ? 100 : st === 'čeka' ? 66 : st === 'odbijeno' ? 0 : 33) : Math.min(100, Math.round(z.odradeno / z.cilj * 100));
  const tekst = rad ? (st === 'odobreno' ? `Ispunjeno · +${fmt(z.nagrada)} ${FLC}` : st === 'čeka' ? 'Čeka odobrenje trenera' : st === 'odbijeno' ? 'Zaključano' : foto ? 'Pošalji fotografiju' : 'Pošalji video') : z.odradeno >= z.cilj ? `Ispunjeno · +${fmt(z.nagrada)} ${FLC}` : `${z.odradeno} od ${z.cilj} treninga`;
  return `<div class="card iz-traka ${pct >= 100 ? 'gotovo' : st === 'odbijeno' ? 'no' : ''}" data-go="igracica-falcoini" role="button" tabindex="0"><div class="row spread"><b>Tjedni izazov · ${z.naslov}</b><span>${tekst}</span></div><div class="iz-bar"><i style="width:${pct}%"></i></div><small>Rok: ${z.do}</small></div>`;
}
// izazov igračice ovisi o njezinoj trening grupi: Selekcija (U12–SEN) ili Škola košarke (v.309)
let _izSelekcija = null;
let _anaGrupe = null; /* prototip: u školskom prikazu Ana je u grupi Škola košarke – OŠ A. Kovačić */
function izSkolaPrebaci() {
  if (!state.igrSkola) { _izSelekcija = { ...IZAZOV }; Object.assign(IZAZOV, IZ_PLAN_SKOLE[0]); }
  else { Object.keys(IZAZOV).forEach(k => delete IZAZOV[k]); Object.assign(IZAZOV, _izSelekcija); }
  state.igrSkola = !state.igrSkola; if (state.igrSkola) { _anaGrupe = PLAYERS[0].grupe.slice(); PLAYERS[0].grupe = ['Škola košarke – OŠ A. Kovačić']; } else if (_anaGrupe) { PLAYERS[0].grupe = _anaGrupe; _anaGrupe = null; } state.video = null; state.izPrikl = false; state.zadFaza = 'aktivan'; render();
}
const izSkolaPrekidac = (dom) => `<button class="btn ghost sm proto-only" data-izskola style="margin-top:10px">Prototip: ${dom ? 'dijete' : 'igračica'} iz ${state.igrSkola ? 'Škole košarke → prikaži Selekciju (U14)' : 'Selekcije (U14) → prikaži Školu košarke'}</button>`;
function izazovKartica() {
  const z = IZAZOV; const faza = state.zadFaza; const sat = `<button type="button" class="zhist-btn" data-zhist aria-label="Povijest izazova">${ic('clock', 18)}</button>`;
  const nagr = `<div class="row" style="gap:8px;margin-right:34px">${fc(z.nagrada, 16)}${sat}</div>`; const zq = '<button type="button" class="fc-help zq" data-zhelp aria-label="Što je tjedni izazov?">?</button>';
  const proto = (k, t) => `<button type="button" class="proto-link" data-zfaza="${k}">Prototip: ${t}</button>`;
  if (faza === 'cekanje') {  // nedjelja 12:01 → ponedjeljak 00:01: izazov je završen, novi još nije otkriven, priključivanje je otvoreno
    const prosli = ovajTjedanRez();
    return `<div class="card challenge mystery">${zq}<div class="row spread"><div><h3>Tjedni izazov</h3><div class="meta">${IZ_RASPON[1]} · otkriva se u ponedjeljak u 00:01</div></div><span style="margin-right:34px">${sat}</span></div>
      <div class="prosli ${prosli}">${prosliTekst(prosli, prosli === 'uspješno' ? z.nagrada : 0)}</div>
      ${state.izPriklIduci ? `<div class="joined" style="margin-top:12px">${ic('check', 14)} Priključena — izazov se otkriva u ponedjeljak u 00:01</div>` : `<div class="join-note">Priključivanje je otvoreno. Priključi se već sada pa u ponedjeljak u 00:01 odmah vidiš izazov.</div><button class="btn red block" style="margin-top:10px" data-izprikl2>Priključi se idućem izazovu</button>`}
      ${proto('aktivan', 'vrati na utorak')}</div>`;
  }
  const head = `<div class="row spread"><div><h3>Tjedni izazov</h3><div class="meta">${IZ_RASPON[0]}</div></div>${nagr}</div><h3 style="margin-top:20px;text-align:center">${z.naslov}</h3><div class="meta" style="margin-top:4px;text-align:center">${z.opis}</div>`;
  const pc = (g, v, t, on) => `<button type="button" class="pp-chip${on ? ' on' : ''}" data-zproto="${g}:${v}">${t}</button>`;
  const stV = state.video ? state.video.st : 'nista';
  const prek = state.izPrikl ? `<div class="proto-sw"><div><span>Prototip · vrsta</span>${pc('vrsta', 'dolasci', 'Dolasci', z.vrsta === 'dolasci')}${pc('vrsta', 'video', 'Video', z.vrsta === 'video')}${pc('vrsta', 'foto', 'Foto', z.vrsta === 'foto')}</div>${z.vrsta !== 'dolasci' ? `<div><span>Prototip · ishod</span>${pc('ishod', 'nista', 'Nije poslano', stV === 'nista')}${pc('ishod', 'čeka', 'Čeka', stV === 'čeka')}${pc('ishod', 'odobreno', 'Odobreno', stV === 'odobreno')}${pc('ishod', 'odbijeno', 'Odbijeno', stV === 'odbijeno')}</div>` : ''}</div>` : '';
  const kraj = prek + proto('cekanje', 'pogledaj nedjelju 12:01');
  if (z.prikljuci && !state.izPrikl) return `<div class="card challenge mystery">${zq}<div class="row spread"><div><h3>Tjedni izazov</h3><div class="meta">${IZ_RASPON[0]}</div></div><span style="margin-right:34px">${sat}</span></div>
    <button class="btn red block" style="margin-top:10px" data-izprikl>Priključi se i otkrij izazov</button>${kraj}</div>`;
  if (jeRad(z)) {
    const v = state.video; const foto = z.vrsta === 'foto';
    const dno = !v ? `<button class="btn red block" style="margin-top:12px" data-vidopen>${ic(foto ? 'image' : 'upload', 18)} ${foto ? 'Slikaj ili dodaj fotografiju' : 'Snimi ili dodaj video'}</button>`
      : v.st === 'čeka' ? `<div class="vid-state wait"><span class="vs-t">${ic('check', 16)} ${foto ? 'Fotografija poslana' : 'Video poslan'}: ${v.datoteka}</span><small>Čeka odobrenje trenera. Izazov je ispunjen tek kad ga trener potvrdi.</small></div>`
      : v.st === 'odobreno' ? `<div class="vid-state ok"><span class="vs-t">${ic('check', 16)} Čestitam! Osvojila si ${fmt(z.nagrada)} ${FLC}-a</span></div>`
      : `<div class="vid-state no"><span class="vs-t">${ic('lock', 16)} Izazov je zaključan</span><small>Trener ${foto ? 'fotografiju' : 'video'} nije odobrio, pa se izazov ovaj tjedan više ne može ispuniti. Novi izazov stiže u ponedjeljak u 00:01.</small></div>`;
    return `<div class="card challenge">${zq}${head}${dno}${kraj}</div>`;
  }
  const gotovo = z.odradeno >= z.cilj;
  return `<div class="card challenge">${zq}${head}
    <div class="streak-dots">${Array.from({ length: z.cilj }, (_, i) => `<span class="${i < z.odradeno ? 'on' : ''}">${i < z.odradeno ? '✓' : i + 1}</span>`).join('')}</div>
    <div class="meta" style="margin-top:8px;text-align:center">${gotovo ? 'Izazov ispunjen — nagrada je tvoja!' : `${z.odradeno} od ${z.cilj} · još ${z.cilj - z.odradeno} do nagrade`}</div>${kraj}</div>`;
}
const dgIzmjeneAlert = () => DG_IZMJENE.map((q) => `<div class="admin-alert">${ic('bell', 20)}<div class="grow"><b>${q.naslov || 'Izmjena događaja'}</b><div>${q.tekst}</div></div><button class="btn ghost sm" data-dgizm="${q.id}">Pregledano</button></div>`).join('');
const adminKartica = (naslov, tekst, gumb, attr) => `<div class="admin-alert">${ic('bell', 20)}<div class="grow"><b>${naslov}</b><div>${tekst}</div></div><button class="btn ghost sm" ${attr}>${gumb}</button></div>`;
const utkZaPotvrdu = () => {
  const red = (i, m, par, btn) => { const z = (state.utkZ || {})[i]; const zelja = z && z.poslano ? `<div class="meta">Želja trenera: <b>${z.dan}, ${z.doba.toLowerCase()}</b>${z.must ? ' · ' + chip('mora biti taj dan', 'warn') : ''}</div>` : '<div class="meta">Trener još nije poslao želju.</div>'; return `<div class="list-row" style="display:block;padding:10px 0;border-top:1px solid var(--line,#e6e9f0)"><div class="row" style="gap:8px"><div class="grow"><b>${m.natjecanje}</b><div class="meta">${par} · ${m.datum || m.dat}</div></div>${btn}</div>${zelja}</div>`; };
  const r = [];
  if (!utkPot()) r.push(red(0, UTAKMICA, utkPar(UTAKMICA), `<button class="btn ghost sm" data-koloedit="${UTAKMICA.kolo.liga}-${UTAKMICA.kolo.k}">Potvrdi termin</button>`));
  if (!utkPot2()) { const m = DRUGE_UTAKMICE[0]; r.push(red(1, m, utkPar(m), `<button class="btn ghost sm" data-go="admin-lige">Potvrdi termin</button>`)); }
  return `<div class="card stack"><h3>Utakmice za potvrdu termina</h3>${r.join('') || '<div class="meta">Svi termini su potvrđeni.</div>'}</div>`;
};
const pregledAkcije = () => {
  const o = [], reg = prijave.filter((p) => p.status === 'ceka').length, rad = VIDEA.filter((v) => v.st === 'čeka').length, nar = novihNarudzbi(), izv = UPLATE.filter((u) => u.st === 'review').length;
  if (reg) o.push(adminKartica('Nove registracije', `${reg} ${brG(reg, 'prijava čeka', 'prijave čekaju', 'prijava čeka')} potvrdu.`, 'Otvori', 'data-go="admin-clanovi"'));
  if (rad) o.push(adminKartica('Radovi tjednog izazova čekaju odobrenje', `${rad} ${brG(rad, 'rad', 'rada', 'radova')} (video i fotografije).`, 'Pregledaj', 'data-go="admin-zadatak"'));
  if (nar) o.push(adminKartica('Nove narudžbe u Webshopu', `${nar} ${brG(nar, 'narudžba čeka', 'narudžbe čekaju', 'narudžbi čeka')} izdavanje.`, 'Otvori', 'data-go="admin-ormar"'));
  if (izv) o.push(adminKartica('Uplate za pregled', `${izv} ${brG(izv, 'stavka izvoda čeka', 'stavke izvoda čekaju', 'stavki izvoda čeka')} ručno sparivanje.`, 'Otvori', 'data-cltabgo="uplate"'));
  (state.admUplNez || []).forEach((q) => o.push(adminKartica('Uplata nije zaprimljena', q.tekst, 'Pregledano', `data-uplnezok="${q.id}"`)));
  return o.join('');
};
const izazovPodsjetnik = () => { const fali = IZ_PUBLIKE.filter(([k]) => !(k === 'skole' ? IZ_PLAN_SKOLE : IZ_PLAN)[1]); if (!fali.length) return '';
  return `<div class="admin-alert">${ic('bell', 20)}<div class="grow"><b>Tjedni izazov za idući tjedan (30.11.–6.12.) još nije planiran: ${fali.map(([, t]) => t).join(', ')}</b><div>Planiraj ga najkasnije u <b>nedjelju 29.11. do 12:00</b> (za 5 dana), kad se objavljuje i raspored.</div></div><button class="btn sm" data-izuredi="1" data-izp="${fali[0][0]}">Planiraj izazov</button></div>`; };
function videoSheet() {
  const foto = IZAZOV.vrsta === 'foto';
  overlay(`<div style="display:flex;justify-content:center">${coinSvg(48)}</div><h2>${IZAZOV.naslov}</h2><p>${IZAZOV.opis}</p>
    <label class="btn ghost block vid-pick">${ic(foto ? 'image' : 'upload', 18)} <span id="vidName">${foto ? 'Odaberi ili slikaj fotografiju' : 'Odaberi ili snimi video'}</span><input type="file" id="vidFile" accept="${foto ? 'image/*' : 'video/*'}" capture="environment" hidden></label>
    <button class="btn red block" data-vidsend>${foto ? 'Pošalji fotografiju' : 'Pošalji video'}</button><button class="btn ghost block" data-fxclose>Odustani</button>
    <small>${foto ? 'Fotografiju' : 'Video'} vidi samo trener. Nakon slanja čeka se odobrenje trenera: kad ${foto ? 'je' : 'ga'} potvrdi, izazov je ispunjen i dobivaš nagradu; ako ${foto ? 'je' : 'ga'} odbije, izazov se zaključava. (Prototip: datoteka se ne učitava stvarno.)</small>`);
}
function ormarVelStrip() { const vl = velOd(PLAYERS[0]); const nema = !vl.majica || !vl.noga;
  return `<div class="card row spread ormar-vel ${nema ? 'missing' : ''}"><div class="grow"><div class="meta">${uloga() === 'roditelj' ? 'Veličine: Ana' : 'Moje veličine'}</div><div class="ov-vals"><span>Majica <b class="${vl.majica ? '' : 'vel-empty'}">${vl.majica || '??'}</b></span><span>Noga <b class="${vl.noga ? '' : 'vel-empty'}">${vl.noga || '??'}</b></span></div></div>
    <button class="vel-edit static" data-velopen="${PLAYERS[0].id}" aria-label="Uredi veličine">${ic('edit', 18)}</button></div>`; }
function ormarGrid() {
  const kat = state.ormarKat || 'Sve';
  const cats = `<div class="cats">${ORMAR_KATEGORIJE.map((k) => `<button class="${k === kat ? 'on' : ''}" data-okat="${k}">${k}</button>`).join('')}</div>`;
  return cats + `<div class="ormar-grid">${ORMAR.filter((a) => kat === 'Sve' || a.kat === kat).map((a, i) => ({ a, i })).sort((x, y) => (uloga() === 'fan' ? 0 : mojaNaStanju(y.a) - mojaNaStanju(x.a)) || (x.i - y.i)).map(({ a }) => { const puno = saldo() >= a.cijena; const sv = velOdabrana(a);
    const v = a.velicine.find((x) => x.v === sv) || a.velicine[0]; const ima = v.n > 0; const jedna = jednaVel(a); const moja = uloga() !== 'fan' && (jedna || (mojaVel(a) && mojaVel(a).v === v.v && ima));
    return `<div class="card item ${ima || jedna ? '' : 'dim'} ${moja ? 'mine' : ''}">${uloga() !== 'igracica' ? '' : `<button type="button" class="heart ${state.zelje.includes(a.id) ? 'on' : ''}" data-zelja="${a.id}" aria-label="Omiljeno">${state.zelje.includes(a.id) ? '♥' : '♡'}</button>`}${moja ? `<span class="mine-badge">${uloga() === 'roditelj' ? (jedna ? 'Odgovara Ani' : 'Anina veličina') : (jedna ? 'Odgovara ti' : 'Tvoja veličina')}</span>${a.novo ? '<span class="mine-badge mine-novo">Novo</span>' : ''}` : ''}${itemTile(a, '', ima || jedna ? '' : 'nema veličine')}<h3>${a.ime}</h3>${cijenaHtml(a)}
      <div class="stock">${uloga() === 'fan' ? (zaliha(a) > 0 ? 'dostupno · izaberi veličinu' : 'predbilježba') : jedna ? (ima ? `na stanju ${v.n}` : 'predbilježba') : moja ? `Tvoja veličina ${v.v} · na stanju ${v.n}` : ima ? 'dostupno · izaberi veličinu' : 'nema tvoje veličine · predbilježba'}</div>
      <button class="btn ${ima ? 'red' : 'ghost'} sm block" data-redeem="${a.id}">Izaberi</button></div>`; }).join('')}</div>`;
}
/* ---------- TRENER ---------- */
// Ekipa: dolasci igračice u studenom (prototip, izmišljeni ishodi prošlih treninga; današnji trening čita stvarne dolaske iz Dolasci)
function ekipaDolasci(p) {
  const kv = { da: 'dot-yes', kasni: 'dot-late', rano: 'dot-rano', kr: 'dot-kr', ne: 'dot-no', exc: 'dot-exc', cekaj: 'dot-wait' }, mj = [];
  for (let d = 1; d <= 30; d++) { const i = (new Date(2026, 10, d).getDay() + 6) % 7;
    (TRENINZI[i] || []).filter((t) => trZa(p, i, t)).forEach((t) => { let st;
      if (d > 24) st = 'cekaj';
      else if (d === 24) st = (t.g === DANAS_TRENING.grupa && t.v === DANAS_TRENING.vrijeme && PLAYERS.slice(0, 8).some((q) => q.id === p.id)) ? (att[p.id] ? (kasn[p.id] && rano[p.id] ? 'kr' : kasn[p.id] ? 'kasni' : rano[p.id] ? 'rano' : 'da') : 'ne') : 'cekaj';
      else { const v = (p.id * 7 + d * 13) % 17; st = v === 0 ? 'ne' : v === 1 ? 'kasni' : v === 2 ? 'exc' : v === 3 ? 'rano' : v === 4 ? 'kr' : 'da'; }
      mj.push({ d, st, cls: kv[st], v: t.v, g: t.g }); }); }
  const gl = mj.filter((x) => x.st !== 'cekaj' && x.st !== 'exc'), pct = gl.length ? Math.round((gl.filter((x) => x.st !== 'ne').length / gl.length) * 100) : 0;
  return { mj, tj: mj.filter((x) => x.d >= 23 && x.d <= 29), pct };
}
const TRENER_TABS = [['danas', 'Početna', 'home'], ['ekipa', 'Ekipa', 'users'], ['utakmice', 'Utakmice', 'cup'], ['kalendar', 'Kalendar', 'cal'], ['novosti', 'Novosti', 'news']];
const autoSpremi = () => setTimeout(() => { const b = document.querySelector('[data-attsave]'); if (b) b.click(); }, 0);
const brG = (n, a, b, c) => { const m = n % 100, d = n % 10; return d === 1 && m !== 11 ? a : d >= 2 && d <= 4 && (m < 12 || m > 14) ? b : c; };
const najavljeno = (p) => p.id === IGR_ID && state.rsvp === 'ne';
// najave dolaska za trenera: Ana prati stvarni odgovor, ostale su izmišljene (prototip)
const DOL_NAJAVE = { 2: ['da'], 3: ['da'], 4: ['ne', 'Bolesna'], 5: ['da'], 6: ['ne', 'Škola / ispit'], 7: ['da'], 8: [] };
const dolNajave = (t, kad) => { const lista = PLAYERS.slice(0, 8), da = [], ne = [], ceka = [];
  lista.forEach((p) => { let n = DOL_NAJAVE[p.id]; if (p.id === IGR_ID) n = kad === 'danas' ? (state.rsvp ? [state.rsvp, state.rsvpTko === 'roditelj' ? 'roditelj javio' : ''] : []) : []; if (kad === 'sutra' && p.id === 5) n = ['ne', 'Putovanje'];
    if (!n || !n[0]) ceka.push(p); else (n[0] === 'da' ? da : ne).push({ p, razlog: n[1] || '' }); });
  return { da, ne, ceka, uk: lista.length }; };
function trDolBar(key) { const [dk, vr, g] = key.split('|'), [yy, mm, dd] = dk.split('-').map(Number), wd = (new Date(yy, mm - 1, dd).getDay() + 6) % 7, t = (TRENINZI[wd] || []).find((x) => x.g === g && x.v === vr); if (!t) return '';
  const L = PLAYERS.filter((p) => !p.neaktivna && trZa(p, wd, t)); if (!L.length) return '<div class="meta" style="margin-top:4px">Nema igračica</div>';
  const buduce = dd > 24; let da = 0, ne = 0, cek = 0;
  L.forEach((p) => { if (buduce) { const n = DOL_NAJAVE[p.id]; if (!n || !n[0]) cek++; else if (n[0] === 'da') da++; else ne++; } else { const x = ekipaDolasci(p).mj.find((q) => q.d === dd && q.v === vr && q.g === g); if (x && x.st !== 'cekaj' && x.st !== 'ne' && x.st !== 'exc') da++; else ne++; } });
  const pc = Math.round(da / L.length * 100), w = (n) => (n / L.length * 100).toFixed(1);
  return `<div class="dol-bar-w"><div class="dol-bar"><i style="width:${w(da)}%;background:#2e9e5b"></i><i style="width:${w(ne)}%;background:#d9534f"></i><i style="width:${w(cek)}%;background:#cfd5e0"></i></div><div class="meta"><b>${da}/${L.length}</b> ${buduce ? 'najavilo dolazak' : 'dolaznost'} <b>${pc}%</b></div></div>`; }
function trDolKal(key) { const [dk, vr, g] = key.split('|'), [yy, mm, dd] = dk.split('-').map(Number), wd = (new Date(yy, mm - 1, dd).getDay() + 6) % 7, t = (TRENINZI[wd] || []).find((x) => x.g === g && x.v === vr); if (!t) return;
  const L = PLAYERS.filter((p) => !p.neaktivna && trZa(p, wd, t)), buduce = dd > 24, nl = { da: ['Bila', 'ok'], kasni: ['Kasnila', 'warn'], rano: ['Otišla ranije', 'navy'], kr: ['Kasnila i otišla ranije', 'warn'], ne: ['Nije bila', 'danger'], exc: ['Opravdano', 'danger'], cekaj: ['Nije javila', 'warn'] };
  const R = L.map((p) => { let st; if (buduce) { const n = DOL_NAJAVE[p.id]; st = !n || !n[0] ? 'cekaj' : n[0] === 'da' ? 'da' : 'ne'; } else { const x = ekipaDolasci(p).mj.find((q) => q.d === dd && q.v === vr && q.g === g); st = x && x.st !== 'cekaj' ? x.st : 'ne'; } return { p, st }; });
  const nd = R.filter((o) => o.st === 'da').length, dol = R.filter((o) => ['da', 'kasni', 'rano', 'kr'].includes(o.st)).length, ne = R.filter((o) => o.st === 'ne' || o.st === 'exc').length, cek = R.filter((o) => o.st === 'cekaj').length;
  modal(`<h2>${grupaLabel(g)} – ${dd}.${mm}.</h2><div class="meta" style="margin-top:-4px">${t.v}–${t.do} · ${t.d}</div>
    <div class="row" style="gap:8px;margin:12px 0;flex-wrap:wrap">${buduce ? chip(nd + ' ' + brG(nd, 'dolazi', 'dolaze', 'dolazi'), 'ok') + chip(ne + ' ' + brG(ne, 'ne dolazi', 'ne dolaze', 'ne dolazi'), 'danger') + chip(cek + ' ' + brG(cek, 'nije javila', 'nisu javile', 'nije javilo'), 'warn') : chip(dol + ' ' + brG(dol, 'dolazi', 'dolaze', 'dolazi'), 'ok') + chip(ne + ' ' + brG(ne, 'ne dolazi', 'ne dolaze', 'ne dolazi'), 'danger')}</div>
    <div class="list">${R.map(({ p, st }) => { const [l, c] = buduce ? (st === 'da' ? ['Dolazi', 'ok'] : st === 'ne' ? ['Ne dolazi', 'danger'] : ['Nije javila', 'warn']) : nl[st]; return `<div class="row">${av(p, 'sm')}<div class="grow"><h3 class="att-name">${p.ime}</h3></div>${chip(l, c)}</div>`; }).join('') || '<div class="meta">Nema igračica u ovoj grupi.</div>'}</div>
    <button class="btn ghost block" data-dolx style="margin-top:14px">Zatvori</button>`); }
function dolSheet(key) { state.dolSheet = key; const [kad, vr] = key.split('|'), t = (TRENINZI[kad === 'danas' ? TODAY : (TODAY + 1) % 7] || []).find((x) => TR_GRUPE.includes(x.g) && x.v === vr), b = dolNajave(t, kad), ime = (o) => o.p.ime.split(' ')[0];
  modal(`<h2>${grupaLabel(t.g)} – ${kad === 'danas' ? '24.11.' : '25.11.'}</h2><div class="meta" style="margin-top:-4px">${t.v}–${t.do} · ${t.d}</div>
    <div class="row" style="gap:8px;margin:12px 0;flex-wrap:wrap">${kad === 'danas' ? (() => { const L = PLAYERS.slice(0, 8), d = L.filter((p) => att[p.id]).length, k = L.filter((p) => att[p.id] && kasn[p.id]).length; return chip(d + ' ' + brG(d, 'dolazi', 'dolaze', 'dolazi'), 'ok') + (k ? chip(k + ' ' + brG(k, 'kasni', 'kasne', 'kasni'), 'warn') : '') + chip((L.length - d) + ' ' + brG(L.length - d, 'ne dolazi', 'ne dolaze', 'ne dolazi'), 'danger'); })() : chip(b.da.length + ' ' + brG(b.da.length, 'dolazi', 'dolaze', 'dolazi'), 'ok') + chip(b.ne.length + ' ' + brG(b.ne.length, 'ne dolazi', 'ne dolaze', 'ne dolazi'), 'danger') + chip(b.ceka.length + ' ' + brG(b.ceka.length, 'nije javila', 'nisu javile', 'nije javilo'), 'warn')}</div>
    ${b.ne.length ? `<div class="meta" style="margin-bottom:10px"><b>${kad === 'danas' ? 'Javili nedolazak' : 'Ne dolaze'}:</b>${b.ne.map((o) => `<div style="margin-top:4px">${ime(o)}${o.razlog ? ' (' + o.razlog + ')' : ''}</div>`).join('')}</div>` : ''}
    ${kad === 'danas' ? SCREENS['trener-dolasci']().body : `<div class="list">${[...b.da.map((o) => [o, 'ok', 'dolazi']), ...b.ne.map((o) => [o, 'danger', 'ne dolazi']), ...b.ceka.map((p) => [{ p, razlog: '' }, 'warn', 'nije javila'])].map(([o, c, l]) => `<div class="row">${av(o.p, 'sm')}<div class="grow"><h3 class="att-name">${o.p.ime}</h3>${o.razlog ? `<div class="meta">${o.razlog}</div>` : ''}</div>${chip(l, c)}</div>`).join('')}</div>`}
    <button class="btn ghost block" data-dolx style="margin-top:14px">Zatvori</button>`); }
const attSt = (p) => (att[p.id] ? (kasn[p.id] && rano[p.id] ? 'st-kr' : kasn[p.id] ? 'st-late' : rano[p.id] ? 'st-rano' : 'st-ok') : p.id === IGR_ID && izPokriva(TODAY) ? 'st-exc' : najavljeno(p) ? 'st-ann' : 'st-abs');
const attSeg = (p) => { const on = (k) => att[p.id] ? (k === 'kasni' ? !!kasn[p.id] : k === 'rano' ? !!rano[p.id] : k === 'da' ? !kasn[p.id] && !rano[p.id] : false) : k === 'ne';
  return `<div class="seg3" role="group" aria-label="Dolazak">${[['ne', '✕', 'Nije došla'], ['kasni', ic('clock', 16), 'Kasni'], ['rano', '!', 'Otišla ranije'], ['da', '✓', 'Došla']].map(([k, g, l]) => `<button type="button" class="s3 s3-${k} ${on(k) ? 'on' : ''}" data-st="${k}" data-id="${p.id}" aria-label="${l}">${g}</button>`).join('')}</div>`; };
const prevAtt = {};
const attSwipe = (p) => { const s = attSt(p), pr = prevAtt[p.id]; prevAtt[p.id] = s; return pr && pr !== s ? ` swipe" style="--prev: var(--g-${pr.slice(3)})` : ''; };
const kasn = {};
const rano = {}; // id → razlog: odradila trening, ali otišla ranije
const RANO_RAZLOZI = ['Ozljeda', 'Bolesna', 'Škola / obveze', 'Obiteljski razlog'];
const attRuc = {}; let attRsvpApplied = null; // trener je ručno promijenio / najava već primijenjena
/* što više minuta, to jača žuta (svijetla → zlatna → tamna jantarna) */
const kasnBoja = (m) => { const t = Math.max(0, Math.min(1, ((+m || 0) - 1) / 14)); return `hsl(${Math.round(46 - 8 * t)} ${Math.round(90 + 5 * t)}% ${Math.round(88 - 38 * t)}%)`; };
function kasnjenjeSheet(id) {
  const p = PLAYERS.find((x) => x.id === id);
  overlay(`<h2>Kasni</h2><div class="meta" style="margin-top:-4px">${p.ime} · koliko minuta kasni?</div>
    <input id="kasnMin" class="kasn-input" style="background:${kasnBoja(kasn[id] || 5)}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" value="${kasn[id] || 5}" aria-label="Minute kašnjenja">
    <div class="sizes">${[3, 6, 9, 10].map((m) => `<button type="button" class="size kasn-chip" style="background:${kasnBoja(m)}" data-kmin="${m}">${m} min</button>`).join('')}</div>
    <button class="btn navy block" data-ksave="${id}">Spremi</button><button class="btn ghost block" data-fxclose>Odustani</button>`);
  setTimeout(() => { const i = $('#kasnMin'); if (i) { i.focus(); i.select(); } }, 50);
}
function ranoSheet(id) {
  const p = PLAYERS.find((x) => x.id === id);
  overlay(`<h2>Otišla ranije</h2><div class="meta" style="margin-top:-4px">${p.ime} · odradila je trening, ali je otišla ranije. Upiši razlog.</div>
    <div class="sizes">${RANO_RAZLOZI.map((m) => `<button type="button" class="size" data-rrazl="${m}">${m}</button>`).join('')}</div>
    <input id="ranoRaz" class="input" style="margin:10px 0" type="text" maxlength="80" placeholder="Razlog" value="${(rano[id] || '').replace(/"/g, '&quot;')}">
    <div class="err" id="ranoErr" style="color:var(--red);font-size:var(--fs-sm);min-height:18px"></div>
    <button class="btn navy block" data-rsave="${id}">Spremi</button><button class="btn ghost block" data-fxclose>Odustani</button>`);
}
const att = {}; PLAYERS.slice(0, 8).forEach((p, i) => (att[p.id] = i !== 4 && i !== 7));
const SCREENS = {
  'trener-danas': () => ({
    header: mHeader('Bok, Ivane', 'Utorak, 24. studenoga'),
    tabs: tabbar('trener', TRENER_TABS, 'danas'),
    body: (() => { const n = trRadovi().filter(({ v }) => v.st === 'čeka').length; return n ? `<div class="card stack tight trrad-card" data-trrad role="button" tabindex="0" style="cursor:pointer;margin-bottom:14px"><div class="row spread"><div><h3>Tjedni izazov</h3><div class="meta">${n} ${brG(n, 'rad čeka', 'rada čekaju', 'radova čeka')} pregled</div></div><span class="link">Pregledaj ›</span></div></div>` : ''; })() + `<div class="section-title">Danas</div>` +
      (TRENINZI[TODAY].filter((t) => TR_GRUPE.includes(t.g)).map((t) => `<div class="card stack">${trenRow(t, chip('8 igračica', 'navy'))}
        <div class="row" style="gap:10px"><button class="btn grow" data-dolsheet="danas|${t.v}">${ic('check', 18)} Dolasci</button></div></div>`).join('') || '<div class="card"><div class="meta">Danas nemaš treninga.</div></div>') +
      (() => { const su = (TODAY + 1) % 7, L = (TRENINZI[su] || []).filter((t) => TR_GRUPE.includes(t.g));
        return `<div class="next-day" style="margin-top:14px"><b>Sutra, ${DANI_PUNO[su].toLowerCase()} ${23 + su}.11.</b>${L.length ? L.map((t) => { const b = dolNajave(t, 'sutra'); return `<span data-dolsheet="sutra|${t.v}" role="button" tabindex="0" style="cursor:pointer">${t.v}–${t.do} · ${grupaLabel(t.g)} · ${t.d} · javilo da ne ${brG(b.ne.length, 'dolazi', 'dolaze', 'dolazi')}: <b>${b.ne.length}</b> od ${b.uk} ›</span>`; }).join('') : '<span>nema treninga tvojih grupa</span>'}</div>`; })() +
      (() => { const L = []; for (let i = 0; i <= 10; i++) { const d = new Date(2026, 10, 24 + i), key = dKey(d.getFullYear(), d.getMonth(), d.getDate());
          DOGADAJI.filter((x) => (x.pub || []).includes('treneri') && dgNa(x, key) && !L.some((q) => q.x.id === x.id)).forEach((x) => L.push({ key, x })); }
        return L.length ? `<div class="section-title">Događaji</div>` + L.map(({ key, x }) => `<div class="card stack tight"><div class="row spread"><h3>${x.naziv}</h3>${chip(fanDan(key), 'navy')}</div><div class="meta">${x.vr}${x.do ? '–' + x.do : ''}${x.mjesto ? ' · ' + x.mjesto : ''}</div>${x.opis ? `<div class="meta">${x.opis}</div>` : ''}${trDgTreba(x) ? trDgRsvp(x) : ''}</div>`).join('') : ''; })() +
      `<div class="section-title">Iduće utakmice</div>` + [{ ...UTAKMICA, potvrdeno: UTAKMICA.termin && UTAKMICA.dvorana }, { ...DRUGE_UTAKMICE[0], natjecanje: 'Kadetska liga', datum: UTAKMICA.datum, potvrdeno: false }].map((u, ui) => `<div class="card stack tight" data-utktr="${ui}" role="button" tabindex="0"><div class="row spread"><div><h3>${u.natjecanje}</h3><div class="meta">${u.gost ? 'Gostovanje kod' : 'Doma protiv'} ${u.protivnik}</div><div class="meta">${u.potvrdeno ? `${u.datum} · ${u.vrijeme}` : `${u.datum.replace(/\.\d{4}\.$/, '.')} · termin se potvrđuje`}</div></div><span class="link">Otvori ›</span></div></div>`).join('')
  }),
  'trener-chat': () => { setTimeout(() => { location.hash = 'trener-danas'; setTimeout(chatOverlay, 350); }, 0); return SCREENS['trener-danas'](); }, // chat je panel odozgo, nema zasebnog ekrana (22.12.)
  'trener-novosti': () => novostiScreen('trener', tabbar('trener', TRENER_TABS, 'novosti')),
  'igracica-novosti': () => novostiScreen('igracica', tabbar('igracica', IGRACICA_TABS, 'novosti')),
  'trener-qr': () => { setTimeout(() => { location.hash = 'trener-danas'; setTimeout(qrOverlay, 350); }, 0); return SCREENS['trener-danas'](); }, // QR je panel odozgo s X (22.12.)
  'trener-utakmice': () => ({
    header: mHeader('Utakmice', 'Popis, dolazak i prijevoz'),
    tabs: tabbar('trener', TRENER_TABS, 'utakmice'),
    body: utkTrenerKartica(),
  }),
  'trener-ekipa': () => ({
    header: mHeader('Ekipa', 'Igračice po trening grupama'),
    tabs: tabbar('trener', TRENER_TABS, 'ekipa'),
    body: (TR_GRUPE.length > 1 ? `<div class="row" style="gap:8px;flex-wrap:wrap;justify-content:center;margin:14px 0 16px">${[['sve', 'Sve'], ...TR_GRUPE.map((g) => [g, grupaLabel(g)])].map(([id, n]) => `<button type="button" class="chip-btn ${(state.ekipaF || 'sve') === id ? 'on' : ''}" data-ekipaf="${id}">${n}</button>`).join('')}</div>` : '') + TR_GRUPE.filter((g) => !state.ekipaF || state.ekipaF === 'sve' || state.ekipaF === g).map((g) => { const L = PLAYERS.filter((p) => p.grupe.includes(g) && !p.neaktivna);
      return `<div class="card"><div class="row spread"><h3>Trening grupa ${grupaLabel(g)}</h3><span class="meta">${L.length} ${brG(L.length, 'igračica', 'igračice', 'igračica')}</span></div>
        <div class="list" style="margin-top:8px">${L.map((p) => { const dl = ekipaDolasci(p), op = (state.ekipaOpen || {})[p.id];
          return `<div class="ek-p ${op ? 'open' : ''}"><div class="row" style="gap:10px"><div class="row click grow" data-profil="${p.id}" style="gap:10px">${av(p, 'sm')}<div class="grow"><h3 class="att-name">${p.ime}</h3><div class="meta">${p.god}. · Dolaznost u mjesecu ${dl.pct}%</div></div></div><button type="button" class="ek-chev" data-ekipaop="${p.id}" aria-label="Cijeli mjesec">${ic('chev', 18)}</button></div>
          <div class="ek-wk">${dl.tj.map((x) => `<i class="${x.cls}"></i>`).join('') || '<span class="meta">Nema treninga ovaj tjedan</span>'}</div>
          ${op ? `<div class="ek-mj"><div class="ek-h">${['P','U','S','Č','P','S','N'].map((x) => `<span>${x}</span>`).join('')}</div>${[26,2,9,16,23,30].map((w) => `<div class="ek-w">${[0,1,2,3,4,5,6].map((k) => { const dn = w + k, dm = dn > 30 ? 0 : dn < 1 ? 0 : dn; const dd = w === 26 ? (k === 6 ? 1 : 0) : dn; const L = dd >= 1 && dd <= 30 ? dl.mj.filter((x) => x.d === dd) : []; return `<div class="ek-d"><span>${dd >= 1 && dd <= 30 ? dd + '.' : ''}</span><div class="ek-c">${L.map((x) => `<i class="${x.cls}"></i>`).join('')}</div></div>`; }).join('')}</div>`).join('')}</div>` : ''}</div>`; }).join('') || '<div class="meta">Nema igračica.</div>'}</div></div>`; }).join(''),
  }),
  'trener-dolasci': () => {
    const lista = PLAYERS.slice(0, 8);
    if (izPokriva(TODAY)) { att[IGR_ID] = false; kasn[IGR_ID] = 0; }
    else if ((state.rsvp === 'da' || state.rsvp === 'ne') && !attRuc[IGR_ID] && attRsvpApplied !== state.rsvp) { att[IGR_ID] = state.rsvp === 'da'; kasn[IGR_ID] = 0; attRsvpApplied = state.rsvp; }
    const n = lista.filter((p) => att[p.id]).length;
    return {
      header: mHeader('Ekipa', 'Dolasci · U14 · Uto 24.11. · 17:30'),
      tabs: tabbar('trener', TRENER_TABS, 'ekipa'),
      body: `<div class="card"><div class="row spread"><h3>Prisutno</h3><b id="attN" style="font-weight:900">${n} / ${lista.length}</b></div>
        <div class="progress" style="margin-top:10px"><i id="attBar" style="width:${(n / lista.length) * 100}%"></i></div></div>
        <div class="card"><div class="att-legend"><span class="al-name">Igračica</span><span class="al-tog">Dolazak</span></div><div class="list">${lista.map((p) => `<div class="row attend ${att[p.id] ? 'on' : ''} ${attSt(p)}${attSwipe(p)}">
          ${av(p, 'sm')}<div class="grow"><h3 class="att-name">${p.ime}</h3>${p.id === IGR_ID && state.rsvp === 'da' && !izPokriva(TODAY) && !kasn[p.id] ? `<span class="rsvp-chip ${state.rsvp}">${state.rsvp === 'da' ? (state.rsvpTko === 'roditelj' ? 'roditelj najavio dolazak' : 'najavila dolazak') : (state.rsvpTko === 'roditelj' ? 'roditelj najavio nedolazak' : 'najavila nedolazak')}</span>` : ''}${att[p.id] ? (kasn[p.id] ? `<span class="late-chip" style="background:${kasnBoja(kasn[p.id])}">kasni ${kasn[p.id]} min</span>` : '') + (rano[p.id] ? `<span class="rano-chip">otišla ranije · ${rano[p.id]}</span>` : '') : p.id === IGR_ID && izPokriva(TODAY) ? `<span class="abs-chip soft">Opravdani izostanak</span>` : najavljeno(p) ? `<span class="abs-chip ann">${state.rsvpTko === 'roditelj' ? 'Roditelj javio' : 'Najavljeno'}</span>` : '<span class="abs-chip hard">Nenajavljeno</span>'}</div>${attSeg(p)}</div>`).join('')}</div></div>
        <button hidden data-attsave></button><div style="height:6px"></div>`,
    };
  },
  'trener-raspored': () => ({
    header: mHeader('Raspored', 'Tjedan 23. – 29. 11.'),
    tabs: tabbar('trener', TRENER_TABS, 'kalendar'),
    body: rasporedScreen(['U12', 'U14']),
  }),
  'trener-profil': () => { const o = KLUB_OSOBLJE.find((x) => x.ime === TR_IME) || {}, ph = state.fotoTr,
      av2 = ph ? `<div class="avatar xl photo"><img src="${ph}" alt="${TR_IME}"></div>` : `<div class="avatar xl">IP</div>`;
    return { header: mHeader('Profil', 'Trener'), tabs: tabbar('trener', TRENER_TABS, 'profil'),
    body: `<div class="card pf-hero"><div class="pf-av" data-fototr role="button" aria-label="Fotografija">${av2}<i class="pf-pen">${ic('edit', 16)}</i></div><h2>${TR_IME}</h2>
        <div class="meta" style="margin-top:2px">${o.kontakt || ''}</div><div class="meta">${o.uloga || 'Trener'}</div>
        <div class="meta" style="margin-top:12px">Zadužen za:</div><div class="row" style="justify-content:center;flex-wrap:wrap;gap:6px;margin-top:6px">${(o.momcadi || []).map((id) => { const m = MOMCADI.find((x) => x.id === id); return m ? chip(m.naziv, 'navy') : ''; }).join('') || '<span class="meta">—</span>'}</div></div>
      <div class="section-title">Sigurnost</div>
      <div class="opt-list">${optRed('Promijeni lozinku', '', 'data-loz="zamjena"')}
        <div class="opt-row attend ${state.bio ? 'on' : ''}" data-optbio><span class="grow">Brza prijava<small>Otisak prsta / Face ID</small></span><div class="toggle"></div></div></div>
      <button class="btn ghost block" data-go="start-login">Odjava</button>` }; },

  /* ---------- RODITELJ ---------- */
  'roditelj-pocetna': () => ({
    header: mHeader('Bok, Marijo', rodDjeca().length > 1 ? 'Tvoje igračice' : 'Tvoja igračica'),
    tabs: tabbar('roditelj', RODITELJ_TABS, 'pocetna'),
    body: rodPrekidac(rodDij()) + [rodDij()].map((p) => `<div class="card stack pcard" style="margin-top:14px">
        <div class="row pc-top" style="gap:12px">${av(p, 'lg')}<div class="grow"><div class="pc-name">${p.ime}</div><div class="meta">${p.grupe.join(', ')}</div></div>${postignuceBox(p)}</div>
        ${true ? `<div class="ph-info"><div class="ph-r"><span>Članarina</span>${clKocke(p)}</div><div class="week-dots ph-wk" data-tjedan><div class="ph-r wk-head"><span>${state.igrSkola ? 'Dolasci ovaj mjesec' : 'Dolasci ovaj tjedan'}</span><div class="wd-row">${dolStavke(true).map((x) => `<i class="${x.cls}"></i>`).join('')}<span class="wd-chev">${ic('chev', 16)}</span></div></div><div class="wk-detail"><div class="list">${dolStavke(true).map((x) => `<div class="row"><i class="${x.cls} big"></i><div class="grow"><h3 style="font-size:var(--fs-sm)">${x.naslov}</h3><div class="meta">${x.tekst}</div></div></div>`).join('')}</div></div></div></div>` : `<div style="margin-top:8px">${clan(p.clanarina)}</div>`}
        ${rodTreningBlok(p)}
        <button class="btn ghost block" data-profil="${p.id}">Profil ${ic('chev', 16)}</button><button class="btn ghost sm proto-only" data-postig>Prototip: postignuće · ${POSTIGNUCE_NAZ[state.postignuce || 'auto']}</button></div>`).join('') +
      `       ${rodSljedece()}${izSkolaPrekidac(true)}<button class="btn ghost sm proto-only" data-uplvise style="margin-top:8px">Prototip: roditelj s dvoje djece (Ana i Lea) · ${state.rodDvoje ? 'uključeno' : 'isključeno'}</button>
       ${Object.keys(state.fotoCeka || {}).map((id) => `<div class="card row ceka-od" data-notfoto="${id}" style="cursor:pointer"><span class="mapa-ic">${ic('image', 18)}</span><div class="grow"><h3>Nova fotografija čeka odobrenje</h3><div class="meta">${PLAYERS.find((x) => String(x.id) === id).ime.split(' ')[0]} je izabrala novu profilnu fotografiju. Dodirni za pregled.</div></div>${ic('chev', 16)}</div>`).join('')}
       <div class="card row ${cekaRoditelja().length ? 'ceka-od' : ''}" data-go="roditelj-ormar" style="cursor:pointer"><span class="mapa-ic">${ic('bag', 18)}</span><div class="grow"><h3>Ormar</h3><div class="meta">${cekaRoditelja().length ? `<b style="color:var(--red)">Ana je izabrala artikl — čeka tvoje odobrenje (${cekaRoditelja().length})</b>` : 'Naruči artikl za Anu kao iznenađenje'}</div></div>${ic('chev', 16)}</div>`,
  }),
  'roditelj-novosti': () => novostiScreen('roditelj', tabbar('roditelj', RODITELJ_TABS, 'novosti')),
  'roditelj-raspored': () => ({
    header: mHeader('Raspored', 'Ana · U14'),
    tabs: tabbar('roditelj', RODITELJ_TABS, 'raspored'),
    body: rasporedScreen(['U14'], false, ['U14'], 'roditelj'),
  }),
  'roditelj-clanarina': () => { const djeca = rodDjeca(), p = djeca.find((x) => x.id === state.clDijete) || djeca[0], placeno = !!(state.uplPl || {})[p.id], jav = uplJav(p.id), EUR_ = (v) => `EUR ${fmt(v)}`, iznos = uplIznosP(p), u = uplPodaci({ ...p, roditelj: PLAYERS[0].roditelj }, iznos), k = KLUB_PODACI, ime1 = p.ime.split(' ')[0];
    if (izuzCist(p)) return { header: mHeader('Članarina', 'Uplatnice i povijest'), tabs: tabbar('roditelj', RODITELJ_TABS, 'clanarina'), body: `${rodDjeca().length > 1 ? `<div class="row" style="gap:8px;margin-bottom:12px">${rodDjeca().map((d) => `<button class="btn ${d.id === p.id ? '' : 'ghost'} sm" data-cldij="${d.id}">${d.ime.split(' ')[0]}</button>`).join('')}</div>` : ''}<div class="card"><div class="row" style="gap:12px;align-items:flex-start">${ic('check', 24)}<div><b>${ime1} je izuzeta od članarine</b><div class="meta">Razlog: <b>${izuzRazlog(p)}</b>${p.izuzece && p.izuzeceDo && !izuzIstekao(p) ? ` · vrijedi do ${p.izuzeceDo}.` : ''}.</div><div class="meta" style="margin-top:4px">Za nju ne dolaze uplatnice ni podsjetnici i ništa se ne plaća.</div></div></div></div>` };
    const povijest = [...(placeno ? [[`${UPL_MJ.naziv} ${UPL_MJ.god}.`, jav ? jav.tko : 'Marija Horvat', jav ? jav.datum : '03.12.2026.']] : []), ['Studeni 2026.', 'Marija Horvat', '02.11.2026.'], ['Listopad 2026.', 'Tomislav Horvat', '05.10.2026.']];
    return {
    header: mHeader('Članarina', 'Uplatnice i povijest'),
    tabs: tabbar('roditelj', RODITELJ_TABS, 'clanarina'),
    body: `<button class="btn ghost sm proto-only" data-uplpl style="margin-bottom:6px">Prototip: ${placeno ? 'prikaži neplaćeno' : 'prikaži plaćeno'}</button><button class="btn ghost sm proto-only" data-uplkoj style="margin-bottom:6px">Prototip: uplatu javlja ${state.uplKoJ === 'Tomislav Horvat' ? 'Tomislav (drugi roditelj)' : 'Marija (ti)'}</button>${jav && !jav.istek && !placeno ? `<button class="btn ghost sm proto-only" data-uplistek="${p.id}" style="margin-bottom:6px">Prototip: prošlo ${UPL_JAV_DANA} dana bez uplate</button>` : ''}<button class="btn ghost sm proto-only" data-uplvise style="margin-bottom:10px">Prototip: ${state.rodDvoje ? 'roditelj s jednim djetetom' : 'roditelj s dvoje djece'}</button>`
      + (djeca.length > 1 ? `<div class="cl-djeca">${djeca.map((d) => `<button type="button" class="${d.id === p.id ? 'on' : ''}" data-cldij="${d.id}">${av(d, 'sm')}<span>${d.ime.split(' ')[0]}</span>${(state.uplPl || {})[d.id] ? '' : '<i class="cl-dot"></i>'}</button>`).join('')}</div>` : '')
      + (!placeno && jav && !jav.istek ? `<div class="card stack upl-cek"><div class="row spread"><div class="section-title" style="padding:0">Uplatnica · ${UPL_MJ.naziv} ${UPL_MJ.god}.</div>${chip('Čeka potvrdu banke', 'warn')}</div>
        <div>${jav.tko === 'Marija Horvat' ? `<b>Javila si uplatu</b> ${jav.datum}` : `<b>${jav.tko}</b> je ${spolTxt(jav.tko, 'javio', 'javila')} uplatu ${jav.datum}`}</div>
        <div class="meta">${EUR_(u.iznos)} · poziv na broj ${u.poziv}. Uplata se potvrđuje kad stigne na izvod banke, a ako ne stigne do ${jav.rok} vratit će se u neplaćeno. <b>Ne uplaćuj ponovno.</b></div></div>` : '')
      + (placeno || (jav && !jav.istek) ? '' : `<div class="card stack"><div class="row spread"><div class="section-title" style="padding:0">Uplatnica · ${UPL_MJ.naziv} ${UPL_MJ.god}.</div>${clan('due')}</div>
        ${jav && jav.istek ? `<div class="upl-nez">Uplata nije zaprimljena: javljena ${jav.datum} (${jav.tko}), ali nije stigla na izvod u ${UPL_JAV_DANA} dana. Ako je uplaćeno, javi se klubu na info@zkkfalcons.hr.</div>` : ''}
        <div class="meta">${p.ime} · dospijeva ${UPL_MJ.rok}</div>
        <div class="upl-m"><div><span>Iznos</span><b>EUR ${fmt(u.iznos)}</b></div><div><span>Primatelj</span><b>${k.naziv}</b></div><div><span>IBAN</span><b>${k.iban}</b></div><div><span>Model i poziv na broj</span><b>${u.model} ${u.poziv}</b></div><div><span>Opis plaćanja</span><b>${u.opis}</b></div></div>
        <div class="upl-bc">${uplBarkod(u)}<small>2D barkod: skeniraj u bankarskoj aplikaciji (s računala ili ispisa)</small></div>
        <button class="btn block" data-toast="U pravoj aplikaciji se ovdje preuzima PDF uplatnice">${ic('download', 18)} Preuzmi uplatnicu (PDF)</button>
        <button class="btn ghost block" data-uplbc="${p.id}">${ic('download', 18)} Preuzmi 2D barkod (slika)</button>
        <button class="btn red block" data-uplav="${p.id}">${spolTxt(state.uplKoJ || 'Marija Horvat', 'Uplatio sam', 'Uplatila sam')}</button></div>`)
      + `<div class="section-title">Povijest${djeca.length > 1 ? ` · ${ime1}` : ''}</div>
      <div class="card"><div class="list">${povijest.map(([m, pl, dat]) =>
        `<div class="row"><div class="grow"><h3 style="font-size:var(--fs-sm)">${m}</h3><div class="meta">${pl} · uplaćeno ${dat}</div></div><b>${iznos} €</b>${clan('ok')}<button class="btn ghost sm rad-b" data-toast="U pravoj aplikaciji se ovdje preuzima PDF uplatnice" aria-label="Preuzmi uplatnicu">${ic('download', 16)}</button></div>`).join('')}</div></div>`,
  }; },
  'roditelj-potvrde': () => ({
    header: mHeader('Dokumenti', 'Potvrde, privole i liječnički pregled'),
    tabs: tabbar('roditelj', RODITELJ_TABS, 'potvrde'),
    body: rodPrekidac(rodDij()) + [rodDij()].map((p) => { const l = lijZa(p); return `<div class="card stack"><div class="row">${av(p)}
      <div class="grow"><h3>${p.ime}</h3><div class="meta">Sezona 2026./2027.</div></div></div>
      <h4 style="margin:4px 0 0">Potvrda o članstvu</h4>
      <button class="btn block" data-toast="U pravoj aplikaciji se ovdje preuzima PDF">${ic('download', 18)} Preuzmi potvrdu (PDF)</button></div>
    ${dokRodKartica(p)}
    <div class="card stack"><h4 style="margin:0">Liječnički pregled</h4>${lijRok(p, l)}
      ${lijGumb(p, l)}
      ${l.length ? `<div class="lij-list">${lijRedovi(p)}</div>` : ''}</div>
    <div class="card stack"><h4 style="margin:0">Privole</h4>${kv('Pravila privatnosti', 'prihvaćeno 2023.')}${kv('Privola za fotografije', p.foto ? 'dopuštena' : 'dopuštena')}</div>`; }).join(''),
  }),

  /* ---------- POČETNA (prijava) ---------- */
  'start-login': () => ({
    bare: true,
    body: `<div class="login">
      <div class="login-top"><img class="login-logo soko" src="assets/soko-logo-light.svg" alt="${APP_NAME}"></div>
      <div class="login-card">
        <h2 class="login-h">Prijava</h2>
        <form id="loginForm" class="stack" novalidate>
          <div class="field" data-field="email"><label>E-mail</label><input class="input" name="email" type="email" autocomplete="username webauthn" value="${state.loginEmail || ''}"><small class="err"></small></div>
          <div class="field" data-field="lozinka"><label>Lozinka</label><div class="pw"><input class="input" name="lozinka" type="password" autocomplete="current-password"><button type="button" class="eye" data-eye aria-label="Prikaži lozinku">${ic('eye', 20)}</button></div><small class="err"></small></div>
          <div class="row spread"><label class="check" style="align-items:center"><input type="checkbox" name="zapamti" checked><span>Zapamti me</span></label><a class="link" data-zab>Zaboravljena lozinka?</a></div>
          <div class="login-msg" id="loginMsg" hidden></div>
          <button class="btn red block" type="submit">Prijavi se</button>
        </form>
        <div class="noacc">Nemaš račun? <a class="link" data-regizbor>Registriraj se</a></div>
        
      </div>
      <div class="madeby">
          <span>Made by lots of <span class="cup">${ic('cup', 16)}</span> by</span>
          <a class="bluerider" href="https://bluerider.hr" target="_blank" rel="noopener" title="Bluerider Design — bluerider.hr">BLUE RIDER DESIGN</a>
        </div>
      </div>`,
  }),

  /* ---------- JAVNA PRIJAVA ---------- */
  'prijava-forma': () => ({
    header: mHeader(state.prijavaIgr ? 'Registracija igračice' : 'Prijava nove članice', `${APP_NAME} · ŽKK Falcons Zagreb`, false, false),
    tabs: '',
    body: `<a class="link back" data-go="start-login">← Imam račun, prijavi me</a>
      <form id="prijavaForm" novalidate data-step="1">
      <div class="card wiz">
        <div class="wiz-top"><div><div class="wiz-step" id="wizStep">1/3</div><h3 id="wizTitle">${state.prijavaIgr ? 'Tvoji podaci' : 'Podaci o djevojčici'}</h3></div></div>
        <div class="wiz-bar"><i id="wizBar" style="width:33%"></i></div>

        <div class="step stack" data-stepbox="1">
          <div class="two">${field('ime', 'Ime')}${field('prezime', 'Prezime')}</div>
          ${field('rod', 'Datum rođenja', { ph: 'dd.mm.gggg', extra: 'inputmode="numeric" maxlength="10" autocomplete="off"' })}
          ${field('oib', 'OIB', { ph: '11 znamenki', extra: 'inputmode="numeric" maxlength="11"' })}
          ${state.prijavaIgr ? `<div class="meta">Vlastiti račun mogu imati članice koje u tekućoj sezoni imaju 18 ili više godina (računa se po godištu, ne po datumu rođenja). Mlađu djevojčicu upisuje roditelj.</div>` : ''}
        </div>

        <div class="step stack" data-stepbox="2" hidden>
          ${field('adresa', 'Adresa')}
          <div class="two" style="grid-template-columns:1fr 1.4fr">${field('pbr', 'Poštanski broj', { extra: 'inputmode="numeric" maxlength="5"' })}${field('mjesto', 'Mjesto')}</div>
        </div>

        <div class="step stack" data-stepbox="3" hidden>
          <div class="sub-title">${state.prijavaIgr ? 'Tvoj kontakt' : 'Kontakt roditelja'}</div>
          ${state.prijavaIgr ? '' : `${field('spol', 'Spol roditelja', { opts: ['Ženski', 'Muški'], empty: 'Odaberi spol' })}
          <div class="meta" style="margin-top:-6px">Služi da te aplikacija oslovljava u ispravnom rodu (npr. uplatio / uplatila).</div>`}
          ${field('mob', 'Mobitel', { type: 'tel' })}${field('email', state.prijavaIgr ? 'Tvoj e-mail' : 'E-mail roditelja', { type: 'email' })}
          <div class="meta">Na ovu adresu stiže potvrda prijave i link za postavljanje lozinke.</div>
          
          <div class="sub-title">Grupa</div>
          ${state.prijavaIgr ? `<input type="hidden" name="grupa" value="SEN"><div class="field"><label>Grupa</label><div class="input" style="display:flex;align-items:center;background:var(--bg-soft,#f3f5f9)">Seniorke (SEN)</div></div><div class="meta">Igračice s vlastitim računom treniraju u grupi SEN i igraju za momčad Seniorke.</div>` : `${field('grupa', 'Grupa', { opts: GRUPE_PRIJAVA })}
          <div class="meta">Ako se prijavljujete u selekciju, trener određuje u koju točno spada.</div>`}
          ${field('majica', 'Veličina majice za nošenje', { opts: MAJICE, empty: 'Odaberi veličinu' })}
          <div class="meta">Dječje veličine označene su visinom u cm. Ako ste između dvije, odaberite veću.</div>
          <div class="sub-title">Privole</div>
          <label class="check"><input type="checkbox" name="privola"><span>${state.prijavaIgr ? 'Suglasna sam da ŽKK Falcons Zagreb obrađuje moje osobne podatke' : 'Kao roditelj/skrbnik djevojčice suglasan sam da ŽKK Falcons Zagreb obrađuje njezine i moje osobne podatke'} koje klub kao udruga mora voditi (ime i prezime, OIB, datum rođenja, prebivalište, e-mail, mobitel, datum početka i prestanka članstva), u skladu sa Zakonom o udrugama, Općom uredbom (EU) o zaštiti podataka i <a class="link" data-privacy>pravilima privatnosti</a>, u kojima su opisana i moja prava (pristup, ispravak, prenosivost, brisanje, povlačenje privole).</span></label><small class="err" data-err="privola"></small>
          <label class="check"><input type="checkbox" name="fotoPrivola"><span>${state.prijavaIgr ? 'Dopuštam objavu svojih fotografija i video materijala na službenim internet i društvenim stranicama kluba te korištenje moje fotografije unutar klupske aplikacije.' : 'Kao roditelj/skrbnik dopuštam objavu fotografija i video materijala djevojčice na službenim internet i društvenim stranicama kluba te korištenje njezine fotografije unutar klupske aplikacije.'}</span></label><small class="err" data-err="fotoPrivola"></small>
          <div class="meta">Privolu možete povući u svakom trenutku obraćanjem klubu.</div>
        </div>

        <div class="wiz-nav">
          <button class="btn ghost" type="button" data-prev hidden>Natrag</button>
          <button class="btn red grow" type="button" data-next>Dalje</button>
          <button class="btn red grow" type="submit" hidden>Pošalji prijavu</button>
        </div>
      </div></form><div style="height:6px"></div>`,
  }),
  'start-status': () => {
    const p = prijave.find((x) => x.id === state.statusId) || prijave[0];
    let ikona = '⏳', naslov, tekst, gumbi = '', kor = '';
    const st = (n, t) => `<div class="row"><span class="chip navy">${n}</span><div class="grow meta">${t}</div></div>`;
    if (p.status === 'roditelj') { naslov = 'Čekamo potvrdu roditelja'; tekst = `Poslali smo e-mail na <b style="color:var(--text)">${p.roditelji.map(maskMail).join(', ')}</b>. Kad roditelj potvrdi, zahtjev stiže klubu.`;
      kor = st(1, 'Roditelj potvrđuje tvoj račun iz e-maila.') + st(2, 'Klub provjerava zahtjev.') + st(3, `Stiže e-mail s linkom za lozinku na ${p.email}.`);
      gumbi = `<button class="btn red block" data-toast="Poslali smo podsjetnik roditelju">Pošalji roditelju ponovno</button>`; }
    else if (p.status === 'odbijeno') { ikona = '✖️'; naslov = 'Prijava nije prihvaćena'; tekst = `Prijava za ${p.ime} ${p.prezime} nije prihvaćena.`;
      kor = `<div class="alert" style="background:#fdeeee;border-color:#f0c6c6;color:#7a1f1f"><b>Razlog:</b> ${p.razlog || 'klub nije naveo razlog.'}</div><div class="meta" style="text-align:left">Možeš ispraviti podatke i poslati novu prijavu ili se javiti klubu odgovorom na e-mail.</div>`;
      gumbi = '<button class="btn red block" data-regizbor>Pošalji novu prijavu</button>'; }
    else { naslov = 'Prijava čeka potvrdu kluba'; tekst = p.tip === 'r2' ? `Klub provjerava tvoj zahtjev za povezivanje s profilom djevojčice ${p.ime}.` : p.tip === 'igr' ? 'Klub provjerava tvoj zahtjev za račun igračice.' : `Klub pregledava prijavu za ${p.ime} ${p.prezime} i dodjeljuje grupu.`;
      kor = st(1, 'Klub provjerava prijavu.') + st(2, `Stiže e-mail s linkom za postavljanje lozinke na ${p.email}.`);
      gumbi = ''; }
    return { header: mHeader('Status prijave', `${APP_NAME} · ŽKK Falcons Zagreb`, false, false), tabs: '',
      body: `<a class="link back" data-go="start-login">← Natrag na prijavu</a>
        <div class="card stack" style="text-align:center;padding:28px 20px"><div style="font-size:42px">${ikona}</div><h2 style="font-size:var(--fs-xl)">${naslov}</h2><div class="meta">${tekst}</div><div class="meta">Još se ne možeš prijaviti u aplikaciju.</div></div>
        <div class="card stack"><h3>${p.status === 'odbijeno' ? 'Što dalje?' : 'Kako teče prijava'}</h3>${kor}</div>${p.status === 'odbijeno' || p.postojeci ? '' : `<div class="card stack"><h3>Dodaj ${APP_NAME} na mobitel</h3><div class="meta">Dodaj aplikaciju na početni zaslon da je imaš pri ruci čim klub potvrdi prijavu.</div>
          <b style="font-size:13px">Android</b>${st(1, 'Otvori ovu stranicu u Chromeu ili drugom pregledniku (npr. Samsung Internet)')}${st(2, 'U izborniku ⋮ odaberi <b>Instaliraj aplikaciju</b> ili <b>Dodaj na početni zaslon</b>')}
          <b style="font-size:13px">iPhone</b>${st(1, 'Otvori ovu stranicu u <b>Safariju</b> (ne u mail aplikaciji)')}${st(2, 'Dodirni gumb Dijeli pa <b>Dodaj na početni zaslon</b>')}</div>`}${gumbi}`, };
  },
  'prijava-poslano': () => {
    const p = state.zadnja || SAMPLE;
    return {
      header: mHeader('Prijava poslana', 'Hvala!', false, false),
      tabs: '',
      body: p.postojeci ? `<div class="card stack" style="text-align:center;padding:28px 20px"><div style="font-size:42px">✅</div><h2 style="font-size:var(--fs-xl)">Primili smo prijavu</h2>
        <div class="meta">Potvrdu šaljemo na <b style="color:var(--text)">${p.email}</b>.</div></div>
        <div class="card stack"><h3>Što dalje?</h3>
        <div class="row"><span class="chip navy">1</span><div class="grow meta">Klub pregledava prijavu i dodjeljuje grupu.</div></div>
        <div class="row"><span class="chip navy">2</span><div class="grow meta">Djevojčica ${p.ime} dodaje se na tvoj postojeći račun. Prijavljuješ se istom lozinkom, nova ti ne treba.</div></div></div>
        ` : p.tip === 'igr' ? `<div class="card stack" style="text-align:center;padding:28px 20px"><div style="font-size:42px">✅</div><h2 style="font-size:var(--fs-xl)">${p.status === 'roditelj' ? 'Zahtjev je poslan roditelju' : 'Zahtjev je poslan klubu'}</h2>
        <div class="meta">${p.status === 'roditelj' ? `Poslali smo ga na: <b style="color:var(--text)">${p.roditelji.map(maskMail).join(', ')}</b>.` : `Javit ćemo se na <b style="color:var(--text)">${p.email}</b>.`}</div></div>
        <div class="card stack"><h3>Što dalje?</h3>
        ${p.status === 'roditelj' ? `<div class="row"><span class="chip navy">1</span><div class="grow meta">${p.roditelji.length > 1 ? 'Jedan od roditelja potvrđuje' : 'Roditelj potvrđuje'} tvoj račun iz e-maila.</div></div>` : ''}
        <div class="row"><span class="chip navy">${p.status === 'roditelj' ? 2 : 1}</span><div class="grow meta">Klub provjerava zahtjev.</div></div>
        <div class="row"><span class="chip navy">${p.status === 'roditelj' ? 3 : 2}</span><div class="grow meta">Stiže e-mail s linkom za postavljanje lozinke na ${p.email}.</div></div></div>
        ${p.status === 'roditelj' ? `` : ``}` : p.tip === 'r2' ? `<div class="card stack" style="text-align:center;padding:28px 20px"><div style="font-size:42px">✅</div><h2 style="font-size:var(--fs-xl)">Zahtjev je poslan klubu</h2>
        <div class="meta">Javit ćemo se na <b style="color:var(--text)">${p.email}</b>.</div></div>
        <div class="card stack"><h3>Što dalje?</h3>
        <div class="row"><span class="chip navy">1</span><div class="grow meta">Klub provjerava da si roditelj djevojčice ${p.ime}.</div></div>
        <div class="row"><span class="chip navy">2</span><div class="grow meta">Nakon potvrde stiže e-mail s linkom za postavljanje lozinke.</div></div>
        <div class="row"><span class="chip navy">3</span><div class="grow meta">Vidiš njezin profil, raspored i obavijesti, kao i prvi roditelj.</div></div></div>
        ` : `<div class="card stack" style="text-align:center;padding:28px 20px"><div style="font-size:42px">✅</div><h2 style="font-size:var(--fs-xl)">Primili smo prijavu za ${p.ime}</h2>
        <div class="meta">Potvrdu smo poslali na <b style="color:var(--text)">${p.email}</b>.</div></div>
        <div class="card stack"><h3>Što dalje?</h3>
        <div class="row"><span class="chip navy">1</span><div class="grow meta">Klub pregleda prijavu i dodjeljuje grupu.</div></div>
        <div class="row"><span class="chip navy">2</span><div class="grow meta">Dobit ćete e-mail s linkom za postavljanje lozinke i uputama za instalaciju aplikacije.</div></div>
        <div class="row"><span class="chip navy">3</span><div class="grow meta">Fotografiju djevojčice dodaje klub nakon potvrde.</div></div></div>
        `,
    };
  },

  /* ---------- IGRAČICA ---------- */
  'igracica-pocetna': () => ({
    header: mHeader('Bok, Ana', igrZaglavljeInfo()),
    tabs: tabbar('igracica', IGRACICA_TABS, 'pocetna'),
    body: tjedanKartica() + izazovTraka() + treningKartica() + (state.igrSkola ? skolaDogKartica('igracica') : utakmicaKartica() + (igrSen() ? skolaDogKartica('igracica') : '')) + izSkolaPrekidac(true) + `<button class="btn ghost sm proto-only" data-postigr style="margin-top:10px">Prototip: postignuće u zaglavlju · ${IGR_OBL_NAZ[state.postIgr || 'auto']}</button>` + senSwitch(),
  }),
  'igracica-falcoini': () => ({
    header: mHeader(SEKCIJA_FALCOIN, 'Skupljaj Falcoine i mijenjaj ih u Ormaru'),
    tabs: tabbar('igracica', IGRACICA_TABS, 'falcoini'),
    body: `<div class="card fc-hero compact"><button type="button" class="fc-help" data-flchelp aria-label="Što je FLC?">?</button><div class="fc-top">${coinSvg(36)}<div class="fc-main"><div class="fc-line"><div class="fc-num">${fmt(saldo())}</div><span class="fc-cur">${FLC}</span></div><small class="fc-eur2">= ${fmt(saldo())} € u Ormaru</small></div><button type="button" class="fc-ormar" data-go="igracica-ormar" aria-label="Uđi u klupski Ormar">${ic('bag', 24)}<span>Ormar</span></button></div></div>
      ${izazovKartica()}${izSkolaPrekidac()}${zeljaKartica()}
      <div class="section-title">Povijest zarađenih FLC-a</div>${falcoiniHistory()}`,
  }),
  'igracica-ormar': () => ({
    header: mHeader('Ormar', 'Zamijeni Falcoine za artikle'),
    tabs: tabbar('igracica', IGRACICA_TABS, 'falcoini'),
    body: `<button class="btn ghost block sm" data-go="igracica-falcoini">‹ ${SEKCIJA_FALCOIN}</button><div class="card row spread"><span class="meta">Tvoje stanje</span>${fc(saldo(), 20)}</div>${NARUDZBE.map((n, i) => ({ n, i })).filter(({ n }) => n.st === 'čeka djevojčicu').map((x) => `<div class="section-title">Čeka tvoje odobrenje</div>${narudzbaKartica(x, 'dijete')}`).join('')}${NARUDZBE.map((n, i) => ({ n, i })).filter(({ n }) => n.st === 'čeka roditelja' && n.izvor !== 'roditelj').map((x) => narudzbaKartica(x, false)).join('')}${ormarVelStrip()}${ormarGrid()}`,
  }),
  'igracica-profil': () => ({
    header: mHeader('Moj profil', 'Ana Horvat'),
    tabs: tabbar('igracica', IGRACICA_TABS, 'profil'),
    body: profilBody(igrSen() ? senPlayer() : PLAYERS[0], 'igracica') + senSwitch(),
  }),
  'roditelj-ormar': () => ({
    header: mHeader('Ormar', 'Narudžbe za Anu'),
    tabs: tabbar('roditelj', RODITELJ_TABS, 'pocetna'),
    body: `<button class="btn ghost block sm" data-go="roditelj-pocetna">‹ Početna</button>
      ${cekaRoditelja().length ? `<div class="section-title">Čeka tvoje odobrenje</div>${cekaRoditelja().map((x) => narudzbaKartica(x, true)).join('')}` : ''}
      <div class="card" style="background:#eef2f7;box-shadow:none"><b>Iznenađenje za Anu</b><div class="meta">Možeš naručiti artikl za Anu kao iznenađenje (bez obavijesti, gotovinom pri preuzimanju kod trenera) ili ga platiti njezinim Falcoinima, ali tada ona mora odobriti.</div></div>
      ${ormarVelStrip()}${ormarGrid()}`,
  }),
  'roditelj-profil': () => ({
    header: mHeader('Moj profil', 'Marija Horvat'),
    tabs: tabbar('roditelj', RODITELJ_TABS, ''),
    body: `<div class="card stack"><div class="row"><div class="avatar">MH</div><div class="grow"><h3>Marija Horvat</h3><div class="meta">Roditelj</div></div></div>
      <div class="meta">E-mail<br><b>marija.horvat@example.com</b></div><div class="meta">Mobitel<br><b>091 234 5678</b></div></div>
      <div class="card stack"><h3>Djevojčica</h3><div class="row"><div class="grow"><b>Ana Horvat</b><div class="meta">Trening grupa U14</div></div><button class="btn ghost sm" data-go="roditelj-igracica">Profil</button></div></div>`,
  }),
  'fan-profil': () => ({
    header: mHeader('Moj profil', FANOVI[0] ? FANOVI[0].ime : ''),
    tabs: tabbar('fan', FAN_TABS, ''),
    body: `<div class="card stack"><div class="row"><div class="avatar">${FANOVI[0] ? FANOVI[0].ime.trim().split(/\\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase() : ''}</div><div class="grow"><h3>${FANOVI[0] ? FANOVI[0].ime : ''}</h3><div class="meta">Prijatelj kluba</div></div></div>
      <div class="meta">E-mail<br><b>${FANOVI[0] ? FANOVI[0].email : ''}</b></div></div>`,
  }),
  'roditelj-igracica': () => ({
    header: mHeader('Profil', profilIgr().ime),
    tabs: tabbar('roditelj', RODITELJ_TABS, 'pocetna'),
    body: profilBody(profilIgr(), 'roditelj'),
  }),
  'trener-igracica': () => ({
    header: mHeader('Profil', profilIgr().ime),
    tabs: tabbar('trener', TRENER_TABS, 'ekipa'),
    body: profilBody(profilIgr(), 'trener'),
  }),
  'igracica-raspored': () => ({
    header: mHeader('<span class="h1-sm">Treninzi i utakmice</span>', ''),
    tabs: tabbar('igracica', IGRACICA_TABS, 'raspored'),
    body: rasporedScreen(['U14'], true, [], 'igracica'),
  }),
};
const RODITELJ_TABS = [['pocetna', 'Početna', 'home'], ['raspored', 'Raspored', 'cal'], ['novosti', 'Novosti', 'news'], ['clanarina', 'Članarina', 'wallet'], ['potvrde', 'Dokumenti', 'file']];
/* ---------- FAN (navijač): novosti za fanove, raspored i rezultati kluba, Ormar uz plaćanje gotovinom ---------- */
const FAN_TABS = [['pocetna', 'Početna', 'home'], ['kalendar', 'Kalendar', 'cal'], ['podrska', 'Podrži', 'heart'], ['ormar', 'Ormar', 'bag']];
const fanIme = () => (FANOVI[0] ? FANOVI[0].ime.trim().split(/\s+/)[0] : '');  /* ime prijatelja kluba (u prototipu: zadnje registrirani) */
const fanDan = (iso) => { const d = new Date(iso + 'T12:00:00'); return `${DANI_HR[d.getDay()]} ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.`; };
const fanSve = () => LIGE.flatMap((l) => l.kola.map((k) => ({ l, k })));
const fanGlavna = ({ l, k }) => UTAKMICA.kolo.liga === l.id && UTAKMICA.kolo.k === k.k;
const fanTermin = (x) => { const { k } = x; if (fanGlavna(x)) return UTAKMICA.potvrdeno ? `${UTAKMICA.vrijeme} · ${UTAKMICA.dvoranaUnos || ''}` : 'termin i dvorana još nisu potvrđeni';
  return k.potvrdeno && k.vr ? `${k.vr}${k.dvorana ? ' · ' + k.dvorana : ''}` : 'termin i dvorana još nisu potvrđeni'; };
const fanUtkKartica = (x) => { const { l, k } = x; return `<div class="card fan-utk"><div class="row spread"><div class="meta">${fanDan(k.d)} · ${l.naziv}</div>${k.rez ? '' : chip(fanGlavna(x) && UTAKMICA.potvrdeno || k.potvrdeno ? 'Potvrđeno' : 'Termin se potvrđuje', fanGlavna(x) && UTAKMICA.potvrdeno || k.potvrdeno ? 'ok' : 'warn')}</div>
  <div class="utk-vs">${protLogo(k.prot)}<span>${k.gost ? 'Gostujemo kod' : 'Doma protiv'} <b>${k.prot}</b></span></div>
  ${k.rez ? `<div class="fan-rez ${+k.nasi > +k.njihovi ? 'w' : +k.nasi < +k.njihovi ? 'l' : ''}"><b>Falcons ${k.nasi} : ${k.njihovi}</b> ${+k.nasi > +k.njihovi ? 'pobjeda' : +k.nasi < +k.njihovi ? 'poraz' : 'neriješeno'}</div>` : `<div class="meta">${fanTermin(x)}</div>`}</div>`; };
const fanNadolazece = () => fanSve().filter((x) => !x.k.rez && x.k.d >= '2026-11-26').sort((a, b) => a.k.d.localeCompare(b.k.d));
const fanDog = (key) => DOGADAJI.filter((x) => dgNa(x, key) && x.v !== 'tp' && (x.v === 'ut' || (x.v === 'dg' && (x.pub || []).includes('fanovi'))));
const fanOdigrane = () => fanSve().filter((x) => x.k.rez).sort((a, b) => b.k.d.localeCompare(a.k.d));
SCREENS['fan-pocetna'] = () => { const n = fanNadolazece(), vijesti = novostiZa('fan').slice(0, 3);
  return { header: mHeader(`Bok, ${fanIme()}!`, 'Hvala ti što nas pratiš.'), tabs: tabbar('fan', FAN_TABS, 'pocetna'),
    body: `<div class="row spread"><div class="section-title">Novosti</div><button class="btn ghost sm" data-go="fan-novosti">Sve novosti ›</button></div>
      ${vijesti.map(novostCard).join('') || '<div class="card"><div class="meta">Još nema novosti.</div></div>'}
      ${n[0] ? `<div class="row spread"><div class="section-title">Iduća utakmica</div><button class="btn ghost sm" data-go="fan-kalendar">Kalendar ›</button></div>${fanUtkKartica(n[0])}` : ''}
      <button class="card ormar-ulaz" data-go="fan-ormar"><div class="row spread"><div class="grow" style="text-align:left"><h3>Klupski Ormar</h3><div class="meta">Dresovi, majice, čarape i torbe. Plaćanje gotovinom pri preuzimanju.</div></div>${ic('chev', 18)}</div></button>` }; };
/* Fan kalendar: mjesečni prikaz utakmica (točka: navy = predstoji, zeleno = pobjeda, crveno = poraz); dodir na dan otvara utakmice tog dana */
SCREENS['fan-kalendar'] = () => {
  const { y, m } = state.fanMj || (state.fanMj = { y: 2026, m: 10 }), sve = fanSve(), po = {}; sve.forEach((x) => { (po[x.k.d] = po[x.k.d] || []).push(x); });
  const sel = state.fanDan || (state.fanDan = (fanNadolazece()[0] || { k: { d: '2026-11-24' } }).k.d);
  const off = (new Date(y, m, 1).getDay() + 6) % 7, dani = new Date(y, m + 1, 0).getDate(), danas = dKey(2026, 10, 24), cells = [];
  for (let i = 0; i < off; i++) cells.push(null); for (let d = 1; d <= dani; d++) cells.push(d); while (cells.length % 7) cells.push(null);
  const tocka = (x) => (x.k.rez ? (+x.k.nasi > +x.k.njihovi ? 'w' : +x.k.nasi < +x.k.njihovi ? 'l' : 'n') : x.k.d < '2026-11-26' ? 'n' : 'p');
  const grid = cells.map((d) => { if (!d) return '<i class="fk-c empty"></i>'; const key = dKey(y, m, d), u = po[key] || [];
    return `<button type="button" class="fk-c ${key === danas ? 'today' : ''} ${key === sel ? 'sel' : ''} ${u.length ? 'has' : ''}" data-fandan="${key}"><span>${d}</span><span class="fk-t">${u.map((x) => `<i class="${tocka(x)}"></i>`).join('')}${fanDog(key).length ? '<i class="d"></i>' : ''}</span></button>`; }).join('');
  const [sy, sm, sd] = sel.split('-').map(Number), du = po[sel] || [];
  return { header: mHeader('Kalendar', 'Utakmice i rezultati'), tabs: tabbar('fan', FAN_TABS, 'kalendar'),
    body: `<div class="fk-bar"><button class="btn ghost sm" data-fanmj="-1" aria-label="Prethodni mjesec">‹</button><h3>${MJESECI[m]} ${y}.</h3><button class="btn ghost sm" data-fanmj="1" aria-label="Sljedeći mjesec">›</button></div>
      <div class="card fk-card"><div class="fk-head">${DANI.map((x) => `<span>${x}</span>`).join('')}</div><div class="fk-grid">${grid}</div>
        <div class="fk-leg"><span><i class="p"></i>Predstoji</span><span><i class="w"></i>Pobjeda</span><span><i class="l"></i>Poraz</span><span><i class="d"></i>Događaj</span></div></div>
      <div class="section-title">${sd}. ${MJ_GEN[sm - 1]}</div>${fanDog(sel).map((x) => `<div class="card fan-utk"><div class="row spread"><div class="meta">${x.vr}${x.do ? '–' + x.do : ''}${x.mjesto ? ' · ' + x.mjesto : ''}</div>${chip(x.v === 'ut' ? 'Utakmica' : 'Događaj', x.v === 'ut' ? 'navy' : '')}</div><div class="utk-vs"><span><b>${x.naziv}</b></span></div>${x.opis ? `<div class="meta">${x.opis}</div>` : ''}</div>`).join('')}${du.map(fanUtkKartica).join('') || (fanDog(sel).length ? '' : '<div class="meta">Nema utakmica ni događaja ovaj dan.</div>')}` }; };
/* Kalendar trenera (14.12.): mjesečni kalendar — treninzi njegovih grupa, utakmice, događaji za trenere i zadaci; trener dodaje i uređuje svoje događaje */
const TR_GRUPE = ['U12', 'U14'], TR_IME = 'Ivan Petrović', TR_LIGE = ['Pretkadetska liga', 'U13 liga', 'U12 liga', 'U11 liga']; // lige momčadi koje vodi trener
/* Događaj za trenere: trener potvrđuje dolazak (22.12.) */
const trDgTreba = (x) => (x.pub || []).includes('treneri') && !(x.autor && x.autor.ime === TR_IME);
const trDgOdg = (id) => (state.trDg || {})[id] || null;
const trDgRsvp = (x) => { const o = trDgOdg(x.id);
  return `<div class="trdg-rsvp"><div class="meta" style="margin-bottom:6px"><b>Dolaziš li?</b></div><div class="rsvp"><button class="${o && o.v === 'da' ? 'on yes' : ''}" data-trdg="${x.id}|da">${ic('check', 18)} Dolazim</button><button class="${o && o.v === 'ne' ? 'on no' : ''}" data-trdg="${x.id}|ne">${ic('x', 18)} Ne dolazim</button></div>${o ? `<div class="rsvp-msg ${o.v === 'da' ? 'ok' : 'no'}">${o.v === 'da' ? 'Javio si da dolaziš.' : 'Javio si da ne dolaziš.'}${o.v === 'ne' && o.razlog ? ' Razlog: ' + o.razlog + '.' : ''}</div>` : '<div class="rsvp-msg warn">Potvrdi svoj dolazak što prije.</div>'}</div>`; };
function trDgNeSheet(id) { state.trDgRz = id;
  modal(`<h2>Zašto ne dolaziš?</h2><div class="meta" style="margin-top:-4px">Klub vidi razlog.</div>
    <div class="sizes">${UTK_RAZLOZI.map((r) => `<button type="button" class="size" data-utkrz="${r}">${r}</button>`).join('')}</div>
    <div class="field"><label>Razlog</label><input class="input" id="utkRazlogTxt" maxlength="80" placeholder="Upiši razlog" autocomplete="off"></div>
    <button class="btn red block" data-trdgrzok>Javi nedolazak</button><button class="btn ghost block" data-close>Odustani</button>`); }
function trDgOdgovori(id, v, razlog) { const x = DOGADAJI.find((q) => q.id === id); if (!x) return; (state.trDg = state.trDg || {})[id] = { v, razlog: v === 'da' ? '' : razlog };
  notify('admin', v === 'da' ? 'Trener dolazi' : 'Trener ne dolazi', `${TR_IME} ${v === 'da' ? 'dolazi' : 'ne dolazi'}: ${x.naziv} (${fanDan(x.d)}).${v === 'ne' && razlog ? ' Razlog: ' + razlog + '.' : ''}`);
  closeModal(); render(); toastIn(v === 'da' ? 'Javljeno: dolazak' : 'Javljeno: nedolazak'); setTimeout(() => { const b = document.querySelector(`[data-trdan="${state.trDan}"]`); if (b) b.click(); }, 60); }
/* Chat admina i trenera (22.12.) */
const CHAT = [
  { ko: 'Mislav Kokotović', tekst: '@Maja @Ivan podsjetnik: u četvrtak do 12:00 pošaljite popis igračica za vikend utakmice.', vr: '09:12' },
  { ko: 'Maja Šimić', tekst: 'Popis U16 šaljem danas.', vr: '09:40' },
  { ko: 'Ivan Petrović', tekst: 'Za U14 isto, imamo dvije igračice na pitanju zbog ozljede.', vr: '09:52' },
];
const chatNepA = () => state.chatNepA === undefined ? 2 : state.chatNepA; // prototip: admin ima 2 nepročitane poruke trenera
const CHAT_CLANOVI = () => KLUB_OSOBLJE.filter((o) => o.status === 'aktivan' && (o.prava.includes('admin') || o.prava.includes('trener')));
const CHAT_ONLINE = { 'Mislav Kokotović': true, 'Maja Šimić': true, 'Ivan Petrović': true, 'Luka Barić': false, 'Petra Horvat': false }; // prototip: tko je trenutno online
const CHAT_PISE = [[], ['Maja Šimić'], ['Maja Šimić', 'Luka Barić']]; // prototip: tko trenutno piše
const chatJa = () => (uloga() === 'trener' ? TR_IME : 'Mislav Kokotović');
const chatIme1 = (n) => n.split(' ')[0];
const chatInic = (n) => n.split(' ').map((x) => x[0]).join('');
const chatAv = (o, sm) => { const on = !!CHAT_ONLINE[o.ime] || o.ime === chatJa(), ph = o.ime === TR_IME && state.fotoTr;
  return `<span class="chat-av ${on ? 'on' : ''} ${sm ? 'sm' : ''}" title="${o.ime}${on ? ' · online' : ''}">${ph ? `<img src="${state.fotoTr}" alt="">` : `<b>${chatInic(o.ime)}</b>`}</span>`; };
const chatOn = (o) => !!CHAT_ONLINE[o.ime];
const chatHead = () => { const L = CHAT_CLANOVI().filter((o) => o.ime !== chatJa()); return `<div class="chat-head"><div class="chat-on">${L.filter(chatOn).map((o) => chatAv(o, true)).join('')}</div><div class="chat-off">${L.filter((o) => !chatOn(o)).map((o) => chatAv(o, true)).join('')}</div></div>`; };
let PUSH_N = null;
/* Push obavijest na mobitelu (prototip: traka na vrhu okvira; u pravoj aplikaciji je to sistemski push, 22.12.) */
function pushBanner(naslov, tekst, n) { PUSH_N = n || null; const dev = $('.device'); if (!dev) return; dev.querySelectorAll('.push-ban').forEach((x) => x.remove());
  const b = document.createElement('div'); b.className = 'push-ban'; b.dataset.pushchat = /^chat:/i.test(naslov) ? '1' : '0'; b.innerHTML = `<div class="pb-ic"><img src="assets/soko-o-light.svg" alt="SOKO"></div><div class="pb-t"><b>SOKO · ${naslov}</b><span>${chatEsc(tekst)}</span><small class="proto-t">Prototip: push na mobitelu</small></div>`; dev.appendChild(b); setTimeout(() => b.classList.add('show'), 30); setTimeout(() => { b.classList.remove('show'); setTimeout(() => b.remove(), 400); }, 4500); }
const chatEsc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const chatTekst = (t) => { const ja1 = chatIme1(chatJa()), re = new RegExp('@(' + CHAT_CLANOVI().map((o) => chatIme1(o.ime)).join('|') + ')(?![\\wčćžšđČĆŽŠĐ])', 'g');
  return chatEsc(t).replace(re, (m, n) => `<span class="chat-tag ${n === ja1 ? 'me' : ''}">${m}</span>`); };
const chatTko = () => (CHAT_PISE[state.chatPise || 0] || []).filter((n) => n !== chatJa());
const chatPiseTxt = () => { const l = chatTko().map(chatIme1); if (!l.length) return ''; return l.length === 1 ? `${l[0]} piše` : `${l.slice(0, -1).join(', ')} i ${l[l.length - 1]} pišu`; };
const chatNova = () => CHAT.length > (state.chatSeen || 0) && CHAT[CHAT.length - 1].ko !== chatJa();
const chatHtml = () => { state.chatSeen = CHAT.length; const pt = chatPiseTxt();
  return `<div class="chat-list">${CHAT.map((m) => { const ja = m.ko === chatJa(); return `<div class="chat-m ${ja ? 'ja' : ''}">${ja ? '' : `<div class="chat-ko">${m.ko}</div>`}<div class="chat-b">${chatTekst(m.tekst)}</div><div class="chat-vr">${m.vr}</div></div>`; }).join('')}${pt ? `<div class="chat-typing"><span class="td"><i></i><i></i><i></i></span>${pt}…</div>` : ''}</div>
  <div class="row chat-pt" style="gap:8px;justify-content:center"><button class="btn ghost sm proto-only" data-chatpise>Prototip: tko piše (${(state.chatPise || 0) + 1}/3)</button><button class="btn ghost sm proto-only" data-chatdolazi>Prototip: stiže poruka</button><button class="btn ghost sm proto-only" data-chatpush>Prototip: push</button></div>
  <div class="chat-sug" id="chatSug" hidden></div>
  <div class="chat-in"><input class="input" id="chatTxt" maxlength="500" placeholder="Napiši poruku, @ za oznaku" autocomplete="off"><button class="btn" data-chatsend aria-label="Pošalji">${ic('chev', 18)}</button></div>
  <img alt="" style="display:none" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" onload="var l=document.querySelector('.chat-list');if(l)l.scrollTop=l.scrollHeight">`; };
const chatPanel = () => `<div class="row" style="margin-bottom:10px;gap:12px;align-items:center"><h2 data-chatpanel>Chat</h2>${chatHead()}<button class="btn ghost sm xbtn" style="margin-left:auto" data-fxclose aria-label="Zatvori">${ic('x', 18)}</button></div><div class="chat-ov">${chatHtml()}</div>`;
function chatKbd() { const o = document.querySelector('.m-overlay.chat-full'), vv = window.visualViewport; if (!o || !vv) return; const dev = document.querySelector('.device'); if (!dev) return;
  const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop), r = dev.getBoundingClientRect(), dolje = Math.max(0, r.bottom - window.innerHeight); o.style.bottom = (kb ? kb + dolje : 0) + 'px'; const l = o.querySelector('.chat-list'); if (l && kb) l.scrollTop = l.scrollHeight; }
const chatDolje = () => { const f = () => document.querySelectorAll('.chat-list').forEach((l) => { l.scrollTop = l.scrollHeight; }); f(); requestAnimationFrame(f); setTimeout(f, 80); };
function chatOverlay() { overlay(chatPanel(), 'm-top chat-full'); chatDolje(); if (window.visualViewport) { window.visualViewport.removeEventListener('resize', chatKbd); window.visualViewport.addEventListener('resize', chatKbd); } }
function chatRefresh(clr) { const sh = document.querySelector('.m-overlay.m-top:not(.closing) [data-chatpanel]'); if (sh) { const v = clr ? '' : (($('#chatTxt') || {}).value || ''); sh.closest('.m-sheet').innerHTML = chatPanel(); const i = $('#chatTxt'); if (i) { i.value = v; i.focus(); } chatDolje(); } else { render(); chatDolje(); } }
function chatSug() { const i = $('#chatTxt'), bx = $('#chatSug'); if (!i || !bx) return; const m = i.value.match(/@([^\s@]*)$/);
  if (!m) { bx.hidden = true; return; } const q = m[1].toLowerCase();
  const L = CHAT_CLANOVI().filter((o) => o.ime !== chatJa() && (o.ime.toLowerCase().startsWith(q) || chatIme1(o.ime).toLowerCase().startsWith(q) || o.ime.toLowerCase().split(' ')[1].startsWith(q)));
  if (!L.length) { bx.hidden = true; return; }
  bx.innerHTML = L.map((o) => `<button class="chat-sg" data-chattag="${chatIme1(o.ime)}">${chatAv(o, true)}<span><b>${o.ime}</b><small>${o.prava.includes('admin') ? 'Admin' : 'Trener'}</small></span></button>`).join(''); bx.hidden = false; }
function chatPosalji() { const n = $('#chatTxt'), t = n ? n.value.trim() : ''; if (!t) return; const ja = chatJa();
  CHAT.push({ ko: ja, tekst: t, vr: '10:05' });
  const oz = CHAT_CLANOVI().filter((o) => o.ime !== ja && new RegExp('@' + chatIme1(o.ime) + '(?![\\wčćžšđČĆŽŠĐ])').test(t));
  const drugi = uloga() === 'trener' ? 'admin' : 'trener';
  if (drugi === 'admin') state.chatNepA = (state.chatNepA === undefined ? 2 : state.chatNepA) + 1;
  notify(drugi, `Chat: ${ja}${oz.length ? ' te spominje' : ''}`, t); // druga strana dobiva i push na mobitelu
  chatRefresh(true); }
/* Tjedni izazov: trener pregledava radove svojih igračica (22.12.) */
const trRadovi = () => VIDEA.map((v, i) => ({ v, i })).filter(({ v }) => { const p = PLAYERS.find((q) => q.ime === v.igr); return p && p.grupe[0] && TR_GRUPE.includes(p.grupe[0]); });
function trRadSheet() { const L = trRadovi().filter(({ v }) => v.st === 'čeka');
  modal(`<div class="trrad"><div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">Tjedni izazov</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
    <div class="meta" style="margin-bottom:10px">${IZAZOV.naslov} · nagrada ${fmt(IZAZOV.nagrada)} ${FLC}</div>
    ${L.length ? L.map(({ v, i }) => `<div class="card stack tight" style="margin-bottom:10px"><div class="row spread"><b>${v.igr}</b>${chip(v.tip === 'foto' ? 'Fotografija' : 'Video', 'navy')}</div>
      <div class="trrad-pv">${ic(v.tip === 'foto' ? 'image' : 'play', 34)}<span>${v.datoteka}</span></div>
      <div class="row" style="gap:10px"><button class="btn grow" data-vidok="${i}">${ic('check', 18)} Odobri</button><button class="btn ghost grow" data-vidno="${i}">${ic('x', 18)} Odbij</button></div></div>`).join('') : '<div class="card"><div class="meta">Nema radova koji čekaju pregled.</div></div>'}
    <div class="meta proto-only" style="margin-top:6px">Samo u prototipu: pregled je zamjenski prikaz datoteke.</div>${L.length ? `<button class="btn ghost sm proto-only" style="margin-top:8px" data-trradadm="${L[0].i}">Prototip: admin je upravo odobrio prvi rad</button>` : ''}</div>`); }
function trStavke(y, m, d) {
  const wd = (new Date(y, m, d).getDay() + 6) % 7, key = dKey(y, m, d), st = [];
  (TRENINZI[wd] || []).filter((t) => TR_GRUPE.includes(t.g)).forEach((t) => st.push({ t: 'tr', g: t.g, vr: t.v, label: grupaLabel(t.g), det: `${t.v}–${t.do} · ${t.d}` }));
  admUtakmice().filter((u) => u.d === key).forEach((u) => st.push({ t: 'ut', vr: u.vr, label: 'Utakmica', det: `${u.vr} · ${u.opis}`, moja: TR_LIGE.includes(u.lg.naziv), glavna: u.glavna, lid: u.lg.id, kn: u.ko.k, ko: u.ko, odigrana: !!u.ko.rez }));
  DOGADAJI.filter((x) => dgNa(x, key) && ((x.autor && x.autor.ime === TR_IME) || x.v !== 'dg' || (x.pub || []).includes('treneri'))).forEach((x) => st.push({ t: 'dg', vr: x.vr, label: x.naziv, det: `${x.vr}${x.do ? '–' + x.do : ''}${x.mjesto ? ' · ' + x.mjesto : ''}`, dg: x }));
  POSLOVI.filter((p) => p.za !== 'admin' && (p.rep ? p.dan === wd : p.d === key)).forEach((p) => st.push({ t: 'zd', vr: '', label: p.naziv, det: 'Zadatak' }));
  return st.sort((a, b) => (a.vr || '99').localeCompare(b.vr || '99'));
}
SCREENS['trener-kalendar'] = () => {
  const { y, m } = state.trMj || (state.trMj = { y: 2026, m: 10 }), sel = state.trDan || (state.trDan = '2026-11-24');
  const off = (new Date(y, m, 1).getDay() + 6) % 7, dani = new Date(y, m + 1, 0).getDate(), danas = dKey(2026, 10, 24), cells = [];
  for (let i = 0; i < off; i++) cells.push(null); for (let d = 1; d <= dani; d++) cells.push(d); while (cells.length % 7) cells.push(null);
  const grid = cells.map((d) => { if (!d) return '<i class="fk-c empty"></i>'; const key = dKey(y, m, d), t = [...new Set(trStavke(y, m, d).map((x) => x.t))];
    return `<button type="button" class="fk-c ${key === danas ? 'today' : ''} ${key === sel ? 'sel' : ''} ${t.length ? 'has' : ''}" data-trdan="${key}"><span>${d}</span><span class="fk-t">${t.map((x) => `<i class="t-${x}"></i>`).join('')}</span></button>`; }).join('');
  const [sy, sm, sd] = sel.split('-').map(Number), du = trStavke(sy, sm - 1, sd);
  const MOM_LIGA = { 'Juniorska liga': 'U18', 'Kadetska liga': 'U16', 'Pretkadetska liga': 'U14', 'Prva liga': 'Seniorke', 'Kup R. M. Rimac': 'Seniorke', 'U13 liga': 'U13', 'U12 liga': 'U12', 'U11 liga': 'U11' };
  const redUt = (x) => { const nm = x.lg ? x.lg.naziv : (LIGE.find((q) => q.id === x.lid) || {}).naziv, mom = MOM_LIGA[nm] || nm, k = x.ko, par = k.gost ? `${k.prot} vs Falcons` : `Falcons vs ${k.prot}`;
    return `<div class="cal-row ut utk-red ${x.moja ? 'ut-moja' : 'ut-tuda'}"${x.odigrana || !x.moja ? ` data-utkrez="${x.lid}|${x.kn}"` : x.glavna ? ' data-trutk' : ''} role="button" tabindex="0" style="cursor:pointer"><div class="utk-mom">${mom}</div><div class="utk-nas"><b>${k.k}. kolo</b> · ${par}</div><div class="utk-rez">${x.odigrana ? koloChip(k) : (x.moja ? chip('Tvoja utakmica', 'ok') : chip('Predstoji', 'warn'))}</div></div>`; };
  const red0 = (x) => x.t === 'ut' ? redUt(x) : `<div class="cal-row ${x.t}${x.t === 'ut' ? (x.moja ? ' ut-moja' : ' ut-tuda') : ''}"${x.t === 'ut' && (x.odigrana || !x.moja) ? ` data-utkrez="${x.lid}|${x.kn}" role="button" tabindex="0" style="cursor:pointer"` : x.t === 'ut' && x.moja && x.glavna ? ' data-trutk role="button" tabindex="0" style="cursor:pointer"' : ''}${x.t === 'tr' ? ` data-trdol="${sel}|${x.vr}|${x.g}" role="button" tabindex="0" style="cursor:pointer"` : ''}><b>${x.vr || (x.t === 'zd' ? '' : '')}</b><span>${x.t === 'tr' ? `${x.label} · ${x.det.split(' · ')[1]}${trDolBar(`${sel}|${x.vr}|${x.g}`)}` : x.t === 'dg' ? x.label + (x.dg.opis ? ` <small>· ${x.dg.opis}</small>` : '') : x.t === 'ut' ? x.det.split(' · ').slice(1).join(' · ') : x.label}</span>${x.t === 'ut' && x.moja ? chip('Tvoja utakmica', 'ok') : ''}${x.t === 'ut' && x.odigrana ? koloChip(x.ko) : ''}${x.t === 'dg' ? chip(({ tr: 'Trening', ut: 'Utakmica', dg: 'Događaj', tp: x.dg.tip === 'putovanje' ? 'Putovanje' : 'Turnir' })[x.dg.v], x.dg.v === 'dg' ? '' : 'navy') + '' + (x.dg.odg === TR_IME ? chip('Ti si odgovoran', 'ok') : '') : x.t === 'zd' ? chip('Zadatak', 'warn') : ''}${x.t === 'dg' && x.dg.odg === TR_IME ? dgOdgLinija(x.dg) : ''}</div>`;
  const red = (x) => x.t === 'dg' && trDgTreba(x.dg) ? red0(x) + trDgRsvp(x.dg) : red0(x);
  const trP = state.trPrik || 'mjesec', trTog = `<div class="row rk-tog" style="gap:6px;margin:4px 0 12px;justify-content:center">${[['tjedan', 'Tjedan'], ['mjesec', 'Mjesec']].map(([k, l]) => `<button type="button" class="chip-btn ${trP === k ? 'on' : ''}" data-trprik="${k}">${l}</button>`).join('')}</div>`;
  if (trP === 'tjedan') return { header: mHeader('Kalendar', 'Tjedan 23. – 29. 11.'), tabs: tabbar('trener', TRENER_TABS, 'kalendar'), body: trTog + rasporedScreen(['U12', 'U14']) };
  return { header: mHeader('Kalendar', 'Treninzi, utakmice i događaji'), tabs: tabbar('trener', TRENER_TABS, 'kalendar'),
    body: trTog + `<div class="fk-bar"><button class="btn ghost sm" data-trmj="-1" aria-label="Prethodni mjesec">‹</button><h3>${MJESECI[m]} ${y}.</h3><button class="btn ghost sm" data-trmj="1" aria-label="Sljedeći mjesec">›</button></div>
      <div class="card fk-card"><div class="fk-head">${DANI.map((x) => `<span>${x}</span>`).join('')}</div><div class="fk-grid">${grid}</div>
        <div class="fk-leg"><span><i class="t-tr"></i>Trening</span><span><i class="t-ut"></i>Utakmica</span><span><i class="t-dg"></i>Događaj</span><span><i class="t-zd"></i>Zadatak</span></div></div>
      <div id="trdan-src" data-naslov="${sd}. ${MJ_GEN[sm - 1]}" hidden><div class="list utk-list">${du.map(red).join('') || '<div class="meta">Nema ničega ovaj dan.</div>'}</div></div>
      ` }; };
SCREENS['fan-novosti'] = () => novostiScreen('fan', tabbar('fan', FAN_TABS, 'pocetna')); // novosti se otvaraju s Početne (nema svog taba)
/* Fan: sponzorstvo i donacije (prototip: iznosi i paketi su izmišljeni; plaćanje i ugovori dolaze u pravoj aplikaciji) */
const FAN_DON = [5, 10, 20, 50];
const FAN_SPON = [['Podupiratelj kluba', 'od 100 € / sezona', 'Naziv na popisu podupiratelja kluba na web stranici.'], ['Sponzor ekipe', 'od 500 € / sezona', 'Logotip na dresu ili majici za zagrijavanje jedne ekipe i objave na društvenim mrežama.'], ['Glavni sponzor', 'po dogovoru', 'Logotip na svim dresovima, u dvorani i na aplikaciji, uz zajedničke objave.']];
SCREENS['fan-podrska'] = () => ({ header: mHeader('Podrži klub', 'Sponzorstvo i donacije'), tabs: tabbar('fan', FAN_TABS, 'podrska'),
  body: `<div class="card"><h3>Doniraj klubu</h3><div class="meta">Donacija ide izravno za dvorane, opremu i putovanja djevojčica. Možeš odabrati iznos ili upisati svoj.</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:12px 0">${FAN_DON.map((n) => `<button class="btn ghost sm" data-fandon="${n}">${n} €</button>`).join('')}<button class="btn ghost sm" data-fandon="0">Drugi iznos</button></div>
    <small class="meta">Za potvrdu donacije trebat ćeš ostaviti ime i e-mail.</small></div>
    <div class="section-title">Postani sponzor</div>
    ${FAN_SPON.map(([n, c, o], i) => `<div class="card"><div class="row spread"><h3>${n}</h3>${chip(c, 'navy')}</div><div class="meta" style="margin:6px 0 10px">${o}</div><button class="btn ghost sm" data-fanspon="${i}">Zanima me</button></div>`).join('')}
    <div class="meta" style="text-align:center">Pitanja? Javi se na <b>info@zkkfalcons.hr</b></div>` });
SCREENS['fan-ormar'] = () => ({ header: mHeader('Ormar', 'Klupska roba za navijače'), tabs: tabbar('fan', FAN_TABS, 'ormar'),
  body: `<div class="card" style="background:#eef2f7;box-shadow:none"><b>Podrži klub</b><div class="meta">Naruči klupsku robu: plaća se gotovinom pri preuzimanju. Falcoini su samo za članice.</div></div>${ormarGrid()}` });
const REG_IZBOR = [['rod', 'Roditelj', 'Upiši svoju djevojčicu u klub. Obrazac se sastoji od tri koraka. Kad klub potvrdi prijavu, stiže e-mail s linkom za lozinku.'],
  ['igr', 'Igračica', 'Članica si kluba i želiš vlastiti račun? Upiši podatke. Ako imaš manje od 18 godina, prvo potvrđuje roditelj, a zatim klub; od 18 godina odlučuje samo klub. Nakon toga stiže ti link za lozinku.'],
  ['fan', 'Prijatelj', 'Želiš pratiti klub? Postani prijatelj kluba!']];
// klizač s tri položaja: izbor pomiče pločicu; tekst ispod se mijenja bez ponovnog crtanja prozora (da se vidi animacija)
function regIzborSheet(sel) { sel = sel || 'rod'; state.regIzbor = sel; const i = REG_IZBOR.findIndex((x) => x[0] === sel);
  modal(`<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-lg)">Želim se registrirati kao:</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
  <div class="reg-seg" style="--i:${i}"><i class="reg-thumb"></i>${REG_IZBOR.map(([k, n]) => `<button type="button" class="${k === sel ? 'on' : ''}" data-regopt="${k}">${n}</button>`).join('')}</div>
  <div class="reg-info" id="regInfo">${REG_IZBOR[i][2]}</div>
  <button class="btn red block" data-regok>Potvrdi odabir</button>`); }
function regIzborOdaberi(k) { state.regIzbor = k; const i = REG_IZBOR.findIndex((x) => x[0] === k), sg = document.querySelector('.reg-seg'); if (!sg) return;
  sg.style.setProperty('--i', i); sg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.regopt === k)); document.getElementById('regInfo').textContent = REG_IZBOR[i][2]; }
function igrRegSheet() { modal(`<div class="row spread" style="margin-bottom:6px"><h2>Registracija igračice</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
  <p class="meta" style="text-align:left;margin-bottom:6px">Ako imaš <b style="color:var(--text)">manje od 18 godina</b>, zahtjev prvo ide e-mailom tvom roditelju na potvrdu, pa tek onda klubu. Ako imaš <b style="color:var(--text)">18 ili više</b>, ide izravno klubu.</p>
  
  <div class="two"><div class="field"><label>Ime</label><input class="input" id="igIme"></div><div class="field"><label>Prezime</label><input class="input" id="igPrez"></div></div>
  <div class="field"><label>Datum rođenja</label><input class="input" id="igRod" inputmode="numeric" maxlength="10" placeholder="dd.mm.gggg"></div>
  <div class="field"><label>OIB</label><input class="input" id="igOib" inputmode="numeric" maxlength="11" placeholder="11 znamenki"></div>
  <div class="field"><label>Tvoj e-mail</label><input class="input" id="igMail" type="email"></div>
  <div class="err" id="igErr" style="color:var(--red);font-size:var(--fs-sm)"></div>
  <button class="btn red block" data-igrposalji>Pošalji zahtjev</button>`); }
// godine na današnji dan iz dd.mm.gggg
function godine(rod) { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(rod); const t = new Date(); let g = t.getFullYear() - +m[3]; if (t.getMonth() + 1 < +m[2] || (t.getMonth() + 1 === +m[2] && t.getDate() < +m[1])) g--; return g; }
const maskMail = (e) => e.replace(/^(.).*(@.*)$/, '$1***$2');
// e-mailovi roditelja koji imaju račun na profilu djevojčice (prvi roditelj + potvrđeni drugi roditelji)
const roditeljiProfila = (t) => [t.email, ...prijave.filter((x) => x.tip === 'r2' && x.status === 'odobreno' && x.veza === t.id).map((x) => x.email)];
function igrPosalji() {
  const v = (id) => ($('#' + id).value || '').trim(), er = $('#igErr'), rod = v('igRod'), rm = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(rod);
  const dOk = rm && +rm[2] >= 1 && +rm[2] <= 12 && +rm[1] >= 1 && +rm[1] <= 31 && +rm[3] >= 1950 && new Date(+rm[3], +rm[2] - 1, +rm[1]) <= new Date();
  const g = !v('igIme') || !v('igPrez') ? 'Upiši ime i prezime.' : !dOk ? 'Datum rođenja upiši kao dd.mm.gggg.' : !oibOk(v('igOib')) ? 'OIB nije ispravan.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('igMail')) ? 'Upiši ispravan svoj e-mail.' : '';
  if (g) { er.textContent = g; return; }
  const n = (x) => (x || '').trim().toLowerCase(), mlada = +rm[3] > SEZONA_POC - 18;
  const t = prijave.find((x) => !x.tip && x.status === 'odobreno' && x.oib === v('igOib') && n(x.ime) === n(v('igIme')) && n(x.prezime) === n(v('igPrez')) && x.rod === datIso(rod));
  if (mlada && !t) { er.textContent = 'Ne nalazimo te u klubu. Mlađe od 18 godina upisuje roditelj: neka se registrira kao Roditelj.'; return; }
  if (!mlada && !t) { state.igrPre = { ime: v('igIme'), prezime: v('igPrez'), rod, oib: v('igOib'), email: v('igMail') }; state.prijavaIgr = true; closeModal(); if (location.hash.slice(1) === 'prijava-forma') render(); else location.hash = 'prijava-forma'; setTimeout(() => { const f = $('#prijavaForm'), x = state.igrPre; if (f && x) ['ime', 'prezime', 'rod', 'oib', 'email'].forEach((k) => { if (f.elements[k]) f.elements[k].value = x[k]; }); }, 120); return; }
  if (t && roditeljiProfila(t).some((m) => m.toLowerCase() === v('igMail').toLowerCase())) { er.textContent = 'Ta je adresa račun roditelja. Igračica treba svoju adresu.'; return; }
  const p = { id: Date.now(), dat: '24.11.2026.', tip: 'igr', ime: v('igIme'), prezime: v('igPrez'), rod: datIso(rod), oib: v('igOib'), email: v('igMail'), mlada, veza: t ? t.id : null, roditelji: t ? roditeljiProfila(t) : [], grupa: 'Igračica', foto: t ? t.foto : false, status: mlada ? 'roditelj' : 'ceka' };
  prijave.unshift(p); state.zadnja = p; closeModal(); location.hash = 'prijava-poslano';
}
function fanRegSheet() { modal(`<div class="row spread" style="margin-bottom:6px"><h2>Postani prijatelj kluba</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
  <p class="meta" style="text-align:left">Prati utakmice, rezultate i novosti ŽKK Falcons Zagreb te naruči klupsku robu. Ne trebaju ti podaci o djevojčicama ni članstvo.</p>
  <div class="field"><label>Ime</label><input class="input" id="fanIme" placeholder="Tvoje ime"></div>
  <div class="field"><label>Spol</label><select class="input" id="fanSpol"><option value="">Odaberi spol</option><option>Ženski</option><option>Muški</option></select></div>
  <div class="field"><label>E-mail</label><input class="input" id="fanMail" type="email"></div>
  <form id="fanForm" novalidate onsubmit="return false">
  <div class="field" style="margin-bottom:12px"><label>Lozinka</label><div class="pw"><input class="input" name="nova" type="password" autocomplete="new-password"><button type="button" class="eye" data-eye aria-label="Prikaži lozinku">${ic('eye', 20)}</button></div></div>
  <div class="field" style="margin-bottom:12px"><label>Ponovi lozinku</label><div class="pw"><input class="input" name="nova2" type="password" autocomplete="new-password"><button type="button" class="eye" data-eye aria-label="Prikaži lozinku">${ic('eye', 20)}</button></div></div>
  <ul class="loz-pravila">${LOZ_PRAVILA.map((r, i) => `<li data-lr="${i}">${r[0]}</li>`).join('')}<li data-lr="same">Obje lozinke su iste</li></ul></form>
  <label class="check"><input type="checkbox" id="fanPriv"><span>Pristajem na obradu e-maila i imena u svrhu praćenja kluba, u skladu s <a class="link" data-privacy>pravilima privatnosti</a>.</span></label>
  <div class="err" id="fanErr" style="color:var(--red);font-size:var(--fs-sm)"></div>
  <button class="btn red block" data-fanposalji disabled>Registriraj se</button>`); }
const IGRACICA_TABS = [['pocetna', 'Početna', 'home'], ['raspored', 'Raspored', 'cal'], ['novosti', 'Novosti', 'news'], ['falcoini', SEKCIJA_FALCOIN, 'coin']];

/* ---------- ADMIN (desktop) ---------- */
const ORD_ST = { 'čeka': ['Prednaručeno', 'warn'], naruceno: ['Naručeno', 'warn'], 'naruceno-dio': ['Naručeno samo dio artikala', 'warn'], dio: ['Izdano samo dio artikala', 'navy'], izdano: ['Izdano', 'navy'], 'placeno-izdano': ['Plaćeno i izdano', 'ok'], placeno: ['Plaćeno', 'ok'], odbijena: ['Odbijeno', 'danger'], otkazano: ['Otkazano', 'danger'] };
const ORD_IZBOR = ['čeka', 'dio', 'izdano', 'placeno-izdano', 'placeno', 'odbijena'];
const ordStavke = (n) => n.stavke || (n.stavke = [{ artikl: n.artikl, velicina: n.velicina, pre: n.pre, cijena: n.cijena, izdano: n.st === 'izdano' || n.st === 'placeno-izdano' }]);
const ordVrati = (n) => { if (n.vraceno) return; n.vraceno = true; ordStavke(n).forEach((x) => { const a = ORMAR.find((o) => o.ime === x.artikl); const vv = a && a.velicine.find((y) => y.v === x.velicina); if (vv && vv.n !== null && !x.pre && !x.izdano) vv.n++; }); const pl = PLAYERS.find((p) => p.ime === n.igr); if (pl) { FALCOINI[pl.id] = r2(FALCOINI[pl.id] + n.f); if (pl.id === IGR_ID && n.f > 0) FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: `Povrat: ${n.artikl} (odbijeno)`, iznos: n.f }); } };
const ordSheet = (i) => { const n = NARUDZBE[i]; if (!n) return; const zak = n.st === 'odbijena' || n.st === 'otkazano';
  modal(`<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-xl)">Narudžba · ${n.igr}</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
  <div class="row" style="gap:8px;margin-bottom:12px">${ordChip(n)}</div>
  <div style="display:flex;gap:22px;align-items:center;margin:0 0 12px;font-weight:700"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-ordplac="${i}"${n.plac ? ' checked' : ''}${zak ? ' disabled' : ''}> Plaćeno</label></div>
  <label class="meta">Artikli</label>${ordStavke(n).map((x, j) => `<div style="display:flex;gap:12px;align-items:flex-start;margin:8px 0"><span style="flex:1">${x.artikl}<div class="meta">veličina ${x.velicina}${x.pre ? ' · predbilježba' : ''} · cijena ${fmt(x.cijena)}</div></span><label style="display:flex;gap:6px;align-items:center;font-weight:600"><input type="checkbox" data-ordnar="${i}|${j}"${x.nar || x.izdano ? ' checked' : ''}${zak || x.izdano ? ' disabled' : ''}> Naručeno</label><label style="display:flex;gap:6px;align-items:center;font-weight:600"><input type="checkbox" data-ordizd="${i}|${j}"${x.izdano ? ' checked' : ''}${zak ? ' disabled' : ''}> Izdano</label></div>`).join('')}
  <div style="margin-top:14px">${n.st === 'odbijena' ? `<button class="btn ghost sm" data-ordodbij="${i}">Vrati narudžbu</button>` : n.st === 'otkazano' ? '' : `<button class="btn ghost sm" data-ordodbij="${i}">Odbij narudžbu</button>`}</div>`); };
const ordSync = (n) => { const st = ordStavke(n), br = st.filter((x) => x.izdano).length, plac = !!n.plac; if (br === st.length) n.st = plac ? 'placeno-izdano' : 'izdano'; else if (br > 0) n.st = 'dio'; else { const nb = st.filter((x) => x.nar).length; n.st = plac ? 'placeno' : nb === st.length ? 'naruceno' : nb > 0 ? 'naruceno-dio' : 'čeka'; } };
const ordChip = (n) => { const x = ORD_ST[n.st] || ORD_ST.otkazano; return chip(x[0], x[1]); };
const ordNaplatiti = (n) => (n.st === 'čeka' || n.st === 'naruceno' || n.st === 'naruceno-dio' || n.st === 'dio' || n.st === 'izdano') && n.gotovina > 0;
const novihNarudzbi = () => NARUDZBE.filter((n) => n.st === 'čeka').length;
const ADMIN_NAV = [['pregled', 'Pregled', 'grid'], ['clanovi', 'Aktivni članovi', 'users'], ['clanarine', 'Članarine', 'wallet'], ['raspored', 'Kalendar', 'cal'], ['novosti', 'Novosti', 'news'], ['chat', 'Chat', 'chat'], ['falcoini', SEKCIJA_FALCOIN, 'coin'], ['zadatak', 'Tjedni izazovi', 'check'], ['ormar', 'Webshop', 'bag'], ['dokumenti', 'Izrada dokumenta', 'file'], ['klub', 'Klub', 'home'], ['baza', 'Baza', 'folder']];
const memberRows = (q = '', g = 'Sve') => PLAYERS.filter((p) =>
  (g === 'Sve' || p.grupe.some((x) => x.startsWith(g))) && p.ime.toLowerCase().includes(q.toLowerCase()))
  .map((p) => `<tr class="click" data-profil="${p.id}"><td><div class="who">${av(p, 'sm')}${p.ime}</div></td><td>${p.god}.</td>
    <td>${p.grupe.map((x) => chip(grupaLabel(x), 'navy')).join(' ')}</td><td>${p.roditelj}</td><td>${clan(p.clanarina)}</td></tr>`).join('');


/* ---------- ADMIN KALENDAR (treninzi, utakmice, izazovi) ---------- */
const MJESECI = ['Siječanj', 'Veljača', 'Ožujak', 'Travanj', 'Svibanj', 'Lipanj', 'Srpanj', 'Kolovoz', 'Rujan', 'Listopad', 'Studeni', 'Prosinac'];
const MJ_GEN = ['siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'];
const pad2 = (n) => String(n).padStart(2, '0');
const dKey = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;
// Lige (kategorije utakmica): cijela liga po kolima (subota/nedjelja), protivnik je zadan jednom po kolu
const LIGE = LIGE_PODACI.map((l) => ({ ...l, kola: l.kola.map((k) => ({ ...k, vr: k.vr || undefined })) }));
// Prototip: Ana je na popisu Pretkadetske (U14) i Kadetske (U16, igra gore) lige
['l4', 'l3'].forEach((id) => { const l = LIGE.find((x) => x.id === id); if (l && !(l.popis || []).includes(1)) l.popis = [...(l.popis || []), 1]; });
// rezultat i strijelci (admin upisuje): k.nasi, k.njihovi, k.rez = 'nasi : njihovi', k.strijelci = [{ id: igračica, k: koševi }] — izmišljeni primjeri
(() => { const l = LIGE.find((x) => x.id === 'l4'); const pod = (br, n, nj, str) => { const k = l.kola.find((x) => x.k === br); if (k) { k.nasi = n; k.njihovi = nj; k.rez = n + ' : ' + nj; k.strijelci = str; } };
  pod(2, 52, 38, [{ id: 2, k: 16 }, { id: 3, k: 14 }, { id: 4, k: 12 }, { id: 5, k: 10 }]); pod(3, 41, 44, [{ id: 2, k: 14 }, { id: 3, k: 12 }, { id: 4, k: 15 }]); })();
const koloChip = (k) => (k.rez ? chip('Rezultat ' + k.rez + (+k.nasi > +k.njihovi ? ' · pobjeda' : +k.nasi < +k.njihovi ? ' · poraz' : ' · neriješeno'), +k.nasi > +k.njihovi ? 'ok' : +k.nasi < +k.njihovi ? 'danger' : 'navy') : k.d < '2026-11-26' ? chip('Odigrano · rezultat nije upisan', 'warn') : chip('Predstoji', 'warn'));
const strChip = (k) => (k.nasi !== undefined ? chip(`Strijelci ${strZbroj(k)} od ${k.nasi}`, strZbroj(k) === +k.nasi ? 'ok' : 'warn') : '');
/* Rezultat utakmice → automatska novost (admin ne piše ništa): nastaje čim su upisana oba rezultata, mijenja se s ispravkom, nestaje ako se rezultat obriše.
   Vide je svi (Svi grupe; roditelj, igračica, trener i Fan); bez imena strijelkinja jer Fan ne smije vidjeti djevojčice. */
const novDatKljuc = (d) => d.split('.').slice(0, 3).reverse().join('-');
const rezKat = (l) => l.naziv.replace(/ liga$/i, '').replace(/\s+/g, '');
const rezTag = (t) => String(t).replace(/^ŽKK\s+/, '');
const rezLigaGen = (n) => /^(.*)a liga$/i.test(n) ? n.replace(/a liga$/i, 'e lige') : n;
// prva rečenica se slaže sama; drugu (komentar utakmice) piše onaj tko upisuje rezultat (k.komentar)
const rezRecenica = (l, k, ishod) => `U ${k.k}. kolu ${rezLigaGen(l.naziv)} upisali smo ${ishod === 'Pobjeda' ? 'pobjedu' : ishod === 'Poraz' ? 'poraz' : 'neriješeno'} ${ishod === 'Neriješeno' ? 'protiv' : 'od'} ekipe ${rezTag(k.prot)}.`;
const novPodn = (n) => n.rez ? `<div class="nov-podn">${rezDomGost(n.rez)}</div>` : '';
const REZ_PRIJEDLOG = 'Zašto? Jesu li se trudile, je li protivnik bio bolji, treba li istaknuti neku igračicu?';
const rezDomGost = (z) => z.gost ? `${z.prot} ${z.njihovi} : ${z.nasi} Falcons` : `Falcons ${z.nasi} : ${z.njihovi} ${z.prot}`;
function rezNovost(l, k) {
  const id = 1000 + LIGE.indexOf(l) * 100 + k.k, i = NOVOSTI.findIndex((n) => n.id === id);
  if (k.nasi === undefined || k.njihovi === undefined || k.nasi === '' || k.njihovi === '') { if (i >= 0) NOVOSTI.splice(i, 1); return; }
  const w = +k.nasi > +k.njihovi, lo = +k.nasi < +k.njihovi, ishod = w ? 'Pobjeda' : lo ? 'Poraz' : 'Neriješeno';
  const n = { id, auto: true, oznaka: 'Rezultat', grupa: 'Svi', uloge: ['roditelj', 'igracica', 'trener', 'fan'], dat: isoDat(k.d), citalo: 0, od: 128,
    rez: { nasi: k.nasi, njihovi: k.njihovi, prot: k.prot, ishod, liga: l.naziv, kolo: k.k, gost: !!k.gost, kat: rezKat(l) },
    naslov: `${l.naziv.replace(/ liga$/i, '')} · ${k.k}. kolo`,
    tekst: `${rezRecenica(l, k, ishod)}${k.komentar && k.komentar.trim() ? ' ' + k.komentar.trim() : ''}` };
  if (i >= 0) { Object.assign(NOVOSTI[i], n, { citalo: NOVOSTI[i].citalo }); return; }
  NOVOSTI.push(n); NOVOSTI.sort((a, b) => novDatKljuc(b.dat).localeCompare(novDatKljuc(a.dat))); novPush(n);
}
const novSviRez = () => { LIGE.forEach((l) => l.kola.forEach((k) => rezNovost(l, k))); const a = NOVOSTI.filter((n) => n.auto); a.slice(1).forEach((n) => NOV_AUTO_CITANO.push(n.id)); };
const keloKolo = (key) => { const [lid, br] = key.split('-'); const l = LIGE.find((x) => x.id === lid); return l ? { l, k: l.kola.find((x) => x.k === +br) } : {}; };
const igrOpt = (sel) => PLAYERS.map((p) => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${p.ime}</option>`).join('');
const strZbroj = (k) => (k.strijelci || []).reduce((a, x) => a + (+x.k || 0), 0);
const kolo_PRED = '2026-11-26'; // prototipni "danas": kolo na ili nakon tog datuma bez rezultata je iduće
// Popis igračica za natjecanje (14.12.): admin učitava datoteku (CSV/TXT) ili lijepi imena; sustav ih sparuje s članicama i provjerava godište. Ništa se ne upisuje automatski.
const popisNorm = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
function popisProvjeri(l, tekst) {
  const idx = new Map(); PLAYERS.forEach((p) => { const n = popisNorm(p.ime), pr = n.split(' '); idx.set(n, p); idx.set([...pr.slice(-1), ...pr.slice(0, -1)].join(' '), p); idx.set([...pr.slice(1), pr[0]].join(' '), p); });
  const sast = ligaMomcad(l), red = [], vidjeno = new Set(); let zad = null, pend = '';
  // zaglavlje i naslov (npr. "POPIS JUNIORKI", "Broj registracijske iskaznice HKS", "u natjecateljskoj sezoni 2026/27") ne smiju postati redovi
  const naslov = /(popis|registracijsk|iskaznic|redni|lijecnick|pregled|natjecatelj|sezon|pravo igranja|klub|datum|rodenja|ime i prezime|^br$|^hks$)/;
  tekst.split(/\r?\n/).forEach((ln) => {
    const dat = ln.match(/\b\d{1,2}\.\s?\d{1,2}\.\s?\d{4}/g) || [], hks = (ln.match(/(?:^|[\s;\t,|])(\d{4,6})(?=$|[\s;\t,|])/) || [])[1];
    const cells = ln.split(/[;\t,|]/).map((c) => popisNorm(c.replace(/^\s*\d+[.)]?\s+/, ''))).filter((c) => /[a-z]/.test(c));
    if (!cells.length) { if (hks) pend = hks; if (zad && dat[0]) { if (!zad.rod) zad.rod = dat[0].replace(/\s/g, ''); else if (!zad.lij) zad.lij = dat[0].replace(/\s/g, ''); } return; } // redovi bez imena (npr. "45326" ili datum u zasebnom retku) dopunjuju zadnju igračicu
    if (naslov.test(popisNorm(ln))) return;
    const kand = [...cells, ...cells.slice(0, -1).map((c, i) => c + ' ' + cells[i + 1]), popisNorm(ln.replace(/^\s*\d+[.)]?\s+/, '').replace(/\d/g, ''))]; let p = null; for (const c of kand) { if (idx.has(c)) { p = idx.get(c); break; } }
    if (!p) { if (cells.join(' ').split(' ').length <= 4) red.push({ st: 'nema', txt: ln.trim().slice(0, 60) }); zad = null; return; } if (vidjeno.has(p.id)) { zad = null; return; } vidjeno.add(p.id);
    zad = { p, hks: hks || pend, rod: dat[0] ? dat[0].replace(/\s/g, '') : '', lij: dat[1] ? dat[1].replace(/\s/g, '') : '' }; pend = ''; red.push(zad); });
  red.forEach((x) => { if (!x.p) return; const g = x.rod ? +x.rod.split('.')[2] : null; x.st = jeSkolaP(x.p) ? 'skola' : g && g !== x.p.god ? 'razlika' : smijeIgrati(x.p).includes(sast) ? 'ok' : 'godiste'; });
  return red; }
function popisTijelo() { const e = state.popis, l = LIGE.find((x) => x.id === e.lid), sast = ligaMomcad(l), tr = l.popis || [], r = e.red;
  const nm = (id) => (PLAYERS.find((p) => p.id === id) || {}).ime || '?';
  return `<div class="row spread" style="margin-bottom:8px"><h2 style="font-size:var(--fs-xl)">${l.naziv}: popis igračica</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
    <div class="meta" style="margin-bottom:8px">Momčad: <b>${sast ? sast.naziv : '—'}</b>${sast ? ' · smije igrati ' + rasponTxt(sast) + ' (sezona ' + SEZONA_NAT + ')' : ''}. Učitani popis zamjenjuje postojeći.</div>
    ${tr.length ? `<div class="card" style="box-shadow:none;border:1px solid var(--silver-100);padding:10px;margin-bottom:10px"><b>Trenutni popis (${tr.length})</b><div class="meta" style="margin-top:4px">${tr.map(nm).join(', ')}</div><button class="btn ghost sm" style="margin-top:8px" data-popis-prazni>Isprazni popis</button></div>` : ''}
    <div class="field"><label>Datoteka (CSV ili TXT, jedno ime po retku)</label><input class="input" type="file" accept=".csv,.txt,.tsv,text/plain,text/csv" data-popisfile></div>
    <div class="field"><label>Zalijepi popis (npr. tablica iz Worda: redni broj, HKS iskaznica, ime i prezime, datum rođenja)</label><textarea class="input" id="popisTxt" rows="6" style="min-height:120px" placeholder="Kopiraj tablicu iz Worda ili Excela i zalijepi je ovdje (ili jedno ime po retku)">${e.tekst || ''}</textarea></div>
    <button class="btn block" data-popis-prov>Provjeri popis</button>
    ${r ? `<div style="margin-top:12px"><div class="row" style="gap:8px;flex-wrap:wrap">${chip(r.filter((x) => x.st === 'ok').length + ' će biti upisano', 'ok')}${r.some((x) => ['godiste', 'skola', 'razlika'].includes(x.st)) ? chip(r.filter((x) => ['godiste', 'skola', 'razlika'].includes(x.st)).length + ' ne ulazi', 'warn') : ''}${r.some((x) => x.st === 'nema') ? chip(r.filter((x) => x.st === 'nema').length + ' nije pronađeno', 'dan') : ''}</div>
      <table class="tbl" style="margin-top:8px"><thead><tr><th>Igračica</th><th>HKS</th><th>Rođena</th><th></th></tr></thead><tbody>${r.map((x) => `<tr><td>${x.p ? x.p.ime : x.txt}</td><td>${x.hks || '—'}</td><td>${x.rod || '—'}</td><td>${x.st === 'ok' ? chip('Na popisu', 'ok') : x.st === 'godiste' ? chip('Godište ' + x.p.god + '. ne dopušta', 'warn') : x.st === 'razlika' ? chip('Datum ne odgovara (u klubu ' + x.p.god + '.)', 'warn') : x.st === 'skola' ? chip('Škola košarke', 'warn') : chip('Nije u klubu / drugačije ime', 'dan')}</td></tr>`).join('')}</tbody></table>
      <button class="btn block" style="margin-top:12px" data-popis-spremi ${r.some((x) => x.st === 'ok') ? '' : 'disabled'}>Spremi popis (${r.filter((x) => x.st === 'ok').length} igračica)</button></div>` : ''}`; }
const popisOsvjezi = () => { const b = document.getElementById('popisBody'); if (b) b.innerHTML = popisTijelo(); };
function popisSheet(lid) { state.popis = { lid, tekst: '', red: null }; modal(`<div id="popisBody">${popisTijelo()}</div>`); }
const strSheet = (key) => { const { l, k } = keloKolo(key), st = k.strijelci || []; state.strSheet = key;
  modal(`<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-xl)">${l.naziv} · ${k.k}. kolo: rezultat i strijelci</h2><button class="btn ghost sm xbtn" data-strx aria-label="Zatvori">${ic('x', 18)}</button></div>
    <div class="two" style="margin-bottom:12px"><div class="field"><label>Falcons</label><input class="input" type="number" min="0" inputmode="numeric" data-rez="${key}|nasi" value="${k.nasi ?? ''}"></div><div class="field"><label>${k.prot}</label><input class="input" type="number" min="0" inputmode="numeric" data-rez="${key}|njihovi" value="${k.njihovi ?? ''}"></div></div>
    <div class="field" style="margin-bottom:12px"><label>Tekst objave (2 rečenice)</label><div class="rez-auto" data-rezauto="${key}">${rezRecenica(l, k, k.nasi === undefined || k.njihovi === undefined || k.nasi === '' ? 'Pobjeda' : +k.nasi > +k.njihovi ? 'Pobjeda' : +k.nasi < +k.njihovi ? 'Poraz' : 'Neriješeno')}</div><textarea class="input rez-kom" rows="3" data-rezkom="${key}" placeholder="${REZ_PRIJEDLOG}">${(k.komentar || '').replace(/</g, '&lt;')}</textarea><small class="meta">Prva rečenica se slaže sama, a drugu napiši ti. Neobavezno.</small></div>
    <table class="tbl"><thead><tr><th>Igračica</th><th>Koševi</th><th></th></tr></thead><tbody>${st.map((x, i) => `<tr><td><select class="input" data-strigr="${key}|${i}">${igrOpt(x.id)}</select></td><td><input class="input str-k" type="number" min="0" inputmode="numeric" data-strkos="${key}|${i}" value="${x.k}" aria-label="Koševi" style="width:80px"></td><td><button class="btn ghost sm" data-strdel="${key}|${i}" aria-label="Ukloni strijelca">${ic('trash', 16)}</button></td></tr>`).join('') || '<tr><td colspan="3" class="meta">Još nema strijelaca.</td></tr>'}</tbody></table>
    <div class="row" style="gap:8px;align-items:center;margin-top:12px"><button class="btn ghost sm" data-stradd="${key}">${ic('plus', 16)} Dodaj strijelca</button><span data-strsum2="${key}">${strChip(k)}</span><div class="grow"></div><button class="btn" data-strx>Gotovo</button></div>`); };
const rezUnos = (l, k) => { const key = `${l.id}-${k.k}`, st = k.strijelci || [], zb = strZbroj(k), ima = k.nasi !== undefined && k.nasi !== '';
  return `<div class="rez-box"><div class="rez-h">Rezultat i strijelci</div><div class="two"><div class="field"><label>Falcons</label><input class="input" type="number" min="0" inputmode="numeric" data-rez="${key}|nasi" value="${k.nasi ?? ''}"></div><div class="field"><label>${k.prot}</label><input class="input" type="number" min="0" inputmode="numeric" data-rez="${key}|njihovi" value="${k.njihovi ?? ''}"></div></div>
    ${st.map((x, i) => `<div class="str-row"><select class="input" data-strigr="${key}|${i}">${igrOpt(x.id)}</select><input class="input str-k" type="number" min="0" inputmode="numeric" data-strkos="${key}|${i}" value="${x.k}" aria-label="Koševi"><button class="btn ghost sm" data-strdel="${key}|${i}" aria-label="Ukloni strijelca">${ic('trash', 16)}</button></div>`).join('')}
    <div class="row" style="gap:8px;align-items:center"><button class="btn ghost sm" data-stradd="${key}">${ic('plus', 16)} Dodaj strijelca</button><span data-strsum="${key}">${strChip(k)}</span></div></div>`; };
const isoDat = (iso) => { const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}.`; };
novSviRez();
// izmišljeni rezultati i strijelci za sva odigrana kola bez upisa (da se u prototipu vidi popis igračica i koševa)
(() => { let h = 7; LIGE.forEach((l) => l.kola.forEach((k) => { if (k.rez || !(k.d < '2026-11-26')) return; h = (h * 31 + k.k * 17 + l.id.length) % 97; const n = 38 + (h % 25), nj = 30 + ((h * 3) % 24), ids = PLAYERS.filter((p) => !p.neaktivna).map((p) => p.id), br = 4; let ost = n; k.nasi = n; k.njihovi = nj; k.rez = n + ' : ' + nj; k.strijelci = []; for (let i = 0; i < br; i++) { const v = i === br - 1 ? ost : Math.max(2, Math.round(n / (br + 1)) + ((h + i * 5) % 5) - 2); if (v <= 0) break; ost -= v; k.strijelci.push({ id: ids[(h + i * 3) % ids.length], k: v }); } })); })();
const isoDan = (iso) => { const [y, m, d] = iso.split('-').map(Number); const wd = new Date(y, m - 1, d).getDay(); return `${DANI_HR[wd]} ${isoDat(iso)}`; };
const jeVikend = (iso) => { const [y, m, d] = iso.split('-').map(Number); return [0, 6].includes(new Date(y, m - 1, d).getDay()); };
const glavnoKolo = () => { const l = LIGE.find((x) => x.id === UTAKMICA.kolo.liga); return { liga: l, kolo: l.kola.find((x) => x.k === UTAKMICA.kolo.k) }; };
// Rezultat odigrane utakmice (samo čitanje): rezultat + igračice s koševima; za trenera i admina (Fan ne vidi igračice)
const utkRezSheet = (lid, kn) => { const l = LIGE.find((x) => x.id === lid), k = l.kola.find((x) => String(x.k) === String(kn)), st = [...(k.strijelci || [])].sort((a, b) => b.k - a.k), adm = uloga() === 'admin', moja = uloga() === 'trener' && TR_LIGE.includes(l.naziv);
  modal(`<div class="${moja ? 'utk-own' : 'utk-oth'}"><div class="row spread utk-hd"><h2 class="utk-h2">${l.naziv} · ${k.k}. kolo</h2><button class="btn ghost sm xbtn" data-utkrezx aria-label="Zatvori">${ic('x', 18)}</button></div><div class="utk-in">
    <div style="margin-bottom:10px"><div class="muted">${isoDan(k.d)}</div><div style="font-weight:800;font-size:var(--fs-md,15px);margin-top:2px">${k.gost ? `${k.prot} – Falcons` : `Falcons – ${k.prot}`}</div></div>
    ${k.rez ? '' : `<div class="muted" style="margin-bottom:8px">${UTAKMICA.kolo.liga === l.id && UTAKMICA.kolo.k === k.k ? (UTAKMICA.termin && UTAKMICA.dvorana ? `${UTAKMICA.vrijeme} · ${UTAKMICA.dvorana}` : 'Termin se potvrđuje') : (k.potvrdeno ? `${k.vr || ''}${k.dvorana ? ' · ' + k.dvorana : ''}` : 'Termin se potvrđuje')}</div>`}
    <div style="margin-bottom:12px">${koloChip(k) || chip('Utakmica još nije odigrana', 'warn')}</div>
    ${k.rez ? `<div class="section-title small" style="margin-top:0">Igračice i koševi</div>${st.length ? `<div class="list">${st.map((x) => { const p = PLAYERS.find((q) => q.id === x.id); return p ? `<div class="row spread" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${p.ime}</span><b>${x.k} ${brG(+x.k, 'koš', 'koša', 'koševa')}</b></div>` : ''; }).join('')}</div><div class="muted" style="margin-top:8px">Ukupno ${strZbroj(k)} ${brG(strZbroj(k), 'koš', 'koša', 'koševa')}</div>` : '<div class="muted">Strijelci još nisu upisani.</div>'}` : ''}
    ${adm ? `<button class="btn ghost" style="margin-top:14px;width:100%" data-utkrezedit="${lid}-${k.k}">Uredi rezultat i strijelce</button>` : ''}</div></div>`); const mm = document.querySelector('.modal'); if (mm) mm.classList.add('mc'); };
const admUtakmice = () => LIGE.flatMap((l) => l.kola.map((k) => { const glavna = UTAKMICA.kolo.liga === l.id && UTAKMICA.kolo.k === k.k;
  return { d: k.d, vr: glavna ? UTAKMICA.vrijeme : (k.vr || '11:00'), opis: `${l.naziv} · ${k.k}. kolo · ${k.gost ? 'gostovanje kod ' : ''}${k.prot}`, rez: k.rez, kolo: (k.rez || k.d < '2026-11-26') ? k : null, glavna, lg: l, ko: k, nepotvrdeno: !k.rez && !glavna }; }));
// Tjedni zadaci osoblja (14.12.): podsjetnici za admina i trenere koji se postavljaju u Kalendar; uređuju se u Bazi → Tjedni zadaci
const POSLOVI_ZA = { admin: 'Admin', trener: 'Trener', oba: 'Admin i trener' };
let POSLOVI = [
  { id: 1, dan: 0, naziv: 'Objavi rezultate mlađih kategorija na društvenim mrežama', rep: true, za: 'admin' },
  { id: 2, dan: 0, naziv: 'Provjeri je li tjedni izazov otkriven igračicama', rep: true, za: 'admin' },
  { id: 3, dan: 3, naziv: 'Objavi raspored utakmica za vikend na društvenim mrežama', rep: true, za: 'admin' },
  { id: 4, dan: 4, naziv: 'Javi treneru popis igračica za vikend utakmice', rep: true, za: 'admin' },
  { id: 5, dan: 5, naziv: 'Objavi raspored treninga za idući tjedan', rep: true, za: 'admin' },
  { id: 6, dan: 6, naziv: 'Planiraj tjedni izazov za idući tjedan (do 12:00)', rep: true, za: 'admin' },
  { id: 7, dan: 4, naziv: 'Pošalji treneru plan treninga za idući tjedan', rep: true, za: 'admin' },
  { id: 10, dan: 3, naziv: 'Objavi popis igračica za vikend utakmice', rep: true, za: 'trener' },
  { id: 8, dan: null, d: '2026-12-21', naziv: 'Božićna čestitka klubu na društvenim mrežama', rep: false, za: 'admin' },
];
const poslovDan = (p) => (p.rep ? DANI_PUNO[p.dan] : isoDat(p.d));
// Tjedna checklista (Kalendar): zadaci osoblja iz Baze za tjedan odabranog dana; kvačica po zadatku i datumu (`state.posDone`)
const posTreneri = () => KLUB_OSOBLJE.filter((o) => o.status === 'aktivan' && (o.prava || []).includes('trener'));
const posInic = (ime) => { const r = ime.trim().split(/\s+/); return (r[0][0] + (r.length > 1 ? r[r.length - 1][0] : '')).toUpperCase(); };
const posTrenerKey = (p, key, i) => `${p.id}|${key}|t${i}`;
const posGotov = (p, key) => { const dn = state.posDone || {}; return p.za === 'trener' ? posTreneri().every((_, i) => dn[posTrenerKey(p, key, i)]) : !!dn[`${p.id}|${key}`]; };
const tjednaChecklista = (sel, danas, fil) => {
  const [y, m, d] = sel.split('-').map(Number); const dt = new Date(y, m - 1, d); const mon = new Date(y, m - 1, d - ((dt.getDay() + 6) % 7));
  const dani = [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i); const key = dKey(x.getFullYear(), x.getMonth(), x.getDate());
    return { i, key, dat: `${x.getDate()}.${x.getMonth() + 1}.`, l: POSLOVI.filter((p) => (fil === 'sve' || p.za === 'oba' || p.za === fil) && (p.rep ? p.dan === i : p.d === key)) }; });
  const done = state.posDone || (state.posDone = {}); const sve = dani.flatMap((x) => x.l.map((p) => ({ p, key: x.key })));
  const gotovo = sve.filter((x) => posGotov(x.p, x.key)).length; const pct = sve.length ? Math.round((gotovo / sve.length) * 100) : 0;
  const kasni = sve.filter((x) => x.key < danas && !posGotov(x.p, x.key)).length;
  const treneri = posTreneri(); const imaTr = sve.some((x) => x.p.za !== 'admin');
  return `<div class="card posl-check"><div class="row spread"><div><h3>Tjedna checklista</h3><div class="meta">${mon.getDate()}.${mon.getMonth() + 1}. – ${new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6).getDate()}.${new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6).getMonth() + 1}. · tjedan odabranog dana · zadaci iz Baze → Tjedni zadaci</div></div>
    <div class="posl-fil">${[['sve', 'Svi'], ['admin', 'Admin'], ['trener', 'Trener']].map(([k, l]) => `<button type="button" class="${fil === k ? 'on' : ''}" data-pzfil="${k}">${l}</button>`).join('')}</div></div>
    <div class="posl-prog"><div class="bar"><i style="width:${pct}%"></i></div><span>${gotovo} od ${sve.length} odrađeno${kasni ? ` · <b class="kasni">${kasni} kasni</b>` : ''}</span></div>
    ${imaTr ? '<div class="meta proto-only" style="margin-bottom:6px">Prototip: klik na inicijale trenera simulira da je trener izvršio zadatak (u pravoj aplikaciji trener kvači sam u svojoj aplikaciji).</div>' : ''}
    ${sve.length ? dani.filter((x) => x.l.length).map((x) => `<div class="posl-dan ${x.key === danas ? 'today' : ''}"><div class="pd-h">${DANI_PUNO[x.i]} <small>${x.dat}</small></div>${x.l.map((p) => { const k = `${p.id}|${x.key}`; const ok = posGotov(p, x.key); const ks = !ok && x.key < danas; const trZa = p.za !== 'admin';
      const bdg = trZa ? `<span class="posl-tr">${treneri.map((t, i) => { const tk = posTrenerKey(p, x.key, i); const dn = !!done[tk]; return `<button type="button" class="posl-av ${dn ? 'on' : ''}" data-pztr="${tk}" title="${t.ime} · ${dn ? 'izvršeno' : 'nije izvršeno'}">${posInic(t.ime)}</button>`; }).join('')}</span>` : '';
      return `<div class="posl-it ${ok ? 'ok' : ''} ${ks ? 'late' : ''}"><label class="posl-lbl"><input type="checkbox" data-pzdone="${k}" ${ok ? 'checked' : ''} ${p.za === 'trener' ? 'disabled' : ''}><span class="grow">${p.naziv}${p.rep ? '' : ' <small>(jednokratno)</small>'}</span></label>${bdg}${chip(POSLOVI_ZA[p.za], p.za === 'trener' ? '' : 'warn')}</div>`; }).join('')}</div>`).join('') : '<div class="meta">Nema zadataka za ovaj tjedan. Dodaj ih u Bazi → Tjedni zadaci.</div>'}</div>`;
};
const danStavke = (y, m, d) => {
  const dt = new Date(y, m, d); const wd = (dt.getDay() + 6) % 7; const key = dKey(y, m, d); const st = [];
  (TRENINZI[wd] || []).forEach((t) => st.push({ t: 'tr', vr: t.v, label: grupaLabel(t.g), det: `${t.v}–${t.do} · ${t.d}` }));
  admUtakmice().filter((u) => u.d === key).forEach((u) => st.push({ t: 'ut', vr: u.vr, label: 'Utakmica', det: `${u.vr} · ${u.opis}`, u }));
  const wk = Math.floor((dt - new Date(2026, 10, 23)) / 604800000);
  if (wk >= 0 && wk < IZ_PLAN.length && IZ_PLAN[wk]) { if (wd === 0) st.push({ t: 'iz', vr: '', label: IZ_PLAN[wk].naslov, det: `Tjedni izazov · ${({ video: 'video izazov', foto: 'fotografija' })[IZ_PLAN[wk].vrsta] || 'dolasci'}`, wk }); if (wd === 6) st.push({ t: 'iz', vr: '', label: 'Rok izazova', det: `Rok: ${IZ_PLAN[wk].naslov}`, wk, rok: true }); }
  if (wk >= 0 && wk < IZ_PLAN_SKOLE.length && IZ_PLAN_SKOLE[wk]) { if (wd === 0) st.push({ t: 'iz', vr: '', label: `Škole: ${IZ_PLAN_SKOLE[wk].naslov}`, det: `Tjedni izazov (škole košarke) · ${({ video: 'video izazov', foto: 'fotografija' })[IZ_PLAN_SKOLE[wk].vrsta] || 'dolasci'}`, wk }); if (wd === 6) st.push({ t: 'iz', vr: '', label: 'Rok izazova (škole)', det: `Rok: ${IZ_PLAN_SKOLE[wk].naslov}`, wk, rok: true }); }
  POSLOVI.filter((p) => (p.rep ? p.dan === wd : p.d === key)).forEach((p) => st.push({ t: 'zd', vr: '', label: p.naziv, det: POSLOVI_ZA[p.za], p }));
  DOGADAJI.filter((x) => dgNa(x, key)).forEach((x) => st.push({ t: 'dg', vr: x.vr, label: x.naziv, det: `${x.vr}${x.do ? '–' + x.do : ''}${x.mjesto ? ' · ' + x.mjesto : ''}`, dg: x }));
  return st;
};
// JEDINI prozor za iduću utakmicu (14.12.): datum, protivnik, doma/gost, zamjena domaćinstva, vrijeme, dvorana + potvrda termina i obavijest. Otvara se iz Lige (olovka) i iz Kalendara (klik na utakmicu).
const koloGlavno = (lid, k) => UTAKMICA.kolo.liga === lid && UTAKMICA.kolo.k === k.k;
const koloIduce = (k) => !k.rez && k.d >= kolo_PRED;
const koloTermin = (lid, k) => (koloGlavno(lid, k) ? (UTAKMICA.potvrdeno ? { vr: UTAKMICA.vrijeme, dv: UTAKMICA.dvorana } : null) : k.potvrdeno ? { vr: k.vr, dv: k.dvorana } : null);
function ueZelja(lid, k) {
  const i = koloGlavno(lid, k) ? 0 : (DRUGE_UTAKMICE[0] && (LIGE.find((x) => x.id === lid) || {}).naziv === DRUGE_UTAKMICE[0].natjecanje ? 1 : -1); if (i < 0) return '';
  const z = (state.utkZ || {})[i];
  return z && z.poslano ? `<div class="card" style="padding:10px 12px;margin-bottom:10px;background:#fff4d6;border:1px solid #f0b64e"><div class="meta">Želja trenera</div><b>${z.dan}, ${z.doba.toLowerCase()}</b>${z.must ? ' ' + chip('mora biti taj dan', 'warn') : ''}</div>` : `<div class="meta" style="margin-bottom:8px">Trener još nije poslao želju za termin.</div>`;
}
function ueTijelo() { const e = state.ue, l = LIGE.find((x) => x.id === e.lid), k = l.kola.find((x) => x.k === e.kn), ef = e.gost !== e.zam, dv = utkDvorane(ef, e.prot), ig = koloIduce(k), pot = !!koloTermin(e.lid, k);
  return `<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-xl)">${l.naziv} · ${k.k}. kolo</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
    ${ig && !pot ? ueZelja(e.lid, k) : ''}
    ${ig ? (pot ? `<div class="row" style="gap:8px;margin-bottom:8px">${chip('Termin potvrđen', 'ok')}<span class="meta">${koloTermin(e.lid, k).vr} · ${koloTermin(e.lid, k).dv}</span></div>` : `<div class="meta" style="margin-bottom:8px">Upiši vrijeme i dvoranu pa potvrdi. Igračicama i roditeljima tada nestaje poruka "nije potvrđeno".</div>`) : ''}
    <div class="two"><div class="field"><label>Datum (dd.mm.gggg)</label><input class="input" data-ue="d" inputmode="numeric" placeholder="dd.mm.gggg" value="${e.d}"></div>
    <div class="field"><label>Vrijeme (hh:mm)</label><input class="input" data-ue="vr" inputmode="numeric" placeholder="11:00" value="${e.vr}"></div></div>
    <div class="two"><div class="field"><label>Protivnik</label><select class="input" data-ue="prot">${PROTIVNICI.map((p) => `<option ${p.naziv === e.prot ? 'selected' : ''}>${p.naziv}</option>`).join('')}</select></div>
    <div class="field"><label>Igra se</label><select class="input" data-ue="gost"><option value="0" ${!e.gost ? 'selected' : ''}>Doma</option><option value="1" ${e.gost ? 'selected' : ''}>Gostujemo</option></select></div></div>
    <label class="zamjena"><input type="checkbox" data-ue="zam" ${e.zam ? 'checked' : ''}><span><b>Zamjena domaćinstva</b><small>${e.gost ? 'Po rasporedu gostujemo, ali igramo u našoj dvorani.' : 'Po rasporedu smo domaćini, ali igramo u dvorani protivnika.'}</small></span></label>
    <div class="field"><label>Dvorana${ef ? ' (protivnika)' : ''}</label><select class="input" data-ue="dv">${dv.map((x) => `<option ${x === e.dv ? 'selected' : ''}>${x}</option>`).join('') || '<option value="">— protivnik nema upisanu dvoranu —</option>'}</select></div>
    ${ef ? `<label class="zamjena"><input type="checkbox" data-ue="prij" ${e.prij ? 'checked' : ''}><span><b>Potrebna vožnja roditelja</b><small>Utakmica je u gostima: traže se roditelji vozači.</small></span></label>${e.prij ? `<div class="field"><label>Potreban broj automobila</label><input class="input" data-ue="auta" type="number" min="1" max="9" inputmode="numeric" value="${e.auta}" style="max-width:110px"></div>` : ''}` : ''}
    ${koloGlavno(e.lid, k) ? `<div id="ueWarn">${utkWarnHtml(e.vr)}</div>` : ''}
    ${ig ? `<label class="opt-row" style="margin-top:6px"><input type="checkbox" data-ue="obav" ${e.obav ? 'checked' : ''}> <span class="grow">Obavijesti igračice, roditelje i trenere<small>Šalje se pri potvrdi termina i pri svakoj kasnijoj promjeni (push i zvono).</small></span></label>` : `<div class="meta">Utakmica je odigrana ili ima rezultat: obavijest se ne šalje.</div>`}
    <div class="err" id="ueErr" style="color:var(--red);font-size:var(--fs-sm)"></div>
    <div class="row" style="gap:8px;margin-top:14px">${ig && pot ? '<button class="btn ghost grow" data-uepon>Poništi potvrdu</button>' : ''}<button class="btn grow" data-ueok>${ig ? (pot ? 'Spremi promjene' : 'Potvrdi termin i spremi') : 'Spremi'}</button></div>`; }
function utkUredi(lid, kn) {
  const l = LIGE.find((x) => x.id === lid), k = l && l.kola.find((x) => String(x.k) === String(kn)); if (!k) return;
  const g = koloGlavno(lid, k), zam = g ? !!UTAKMICA.zamjena : !!k.zamjena, dv0 = utkDvorane(k.gost !== zam, k.prot);
  state.ue = { lid, kn: k.k, d: isoDat(k.d), vr: g ? UTAKMICA.vrijeme : (k.vr || '11:00'), prot: k.prot, gost: !!k.gost, zam, dv: (g ? UTAKMICA.dvoranaUnos : k.dvorana) && dv0.includes(g ? UTAKMICA.dvoranaUnos : k.dvorana) ? (g ? UTAKMICA.dvoranaUnos : k.dvorana) : (dv0[0] || ''), obav: true, prij: !!(g ? UTAKMICA.prijevoz : k.prijevoz), auta: (g ? UTAKMICA.auta : k.auta) || 3 };
  modal(`<div id="ueBody">${ueTijelo()}</div>`);
}

/* ---------- Novi događaj (Kalendar, +): dodatni trening, utakmica/turnir, događaj, zadatak osoblja ---------- */
let DOGADAJI = [{ id: 1, v: 'dg', d: '2026-11-26', vr: '18:00', do: '19:00', naziv: 'Sastanak trenera', mjesto: 'Online (Meet)', opis: '', grupa: '', pub: ['treneri'], autor: { ime: 'Admin', uloga: 'admin' }, e: { v: 'dg', d: '26.11.2026.', vr: '18:00', do: '19:00', naziv: 'Sastanak trenera', mjesto: 'Online (Meet)', opis: '', pub: ['treneri'] } }];
const dgNa = (x, key) => x.d === key || (!!x.d2 && key >= x.d && key <= x.d2); /* događaj koji traje više dana (turnir, putovanje) vrijedi svaki dan od x.d do x.d2 */
DOGADAJI.push(
  { id: 2, v: 'tp', tip: 'turnir', d: '2026-12-03', d2: '2026-12-04', vr: '08:00', do: '', naziv: 'Turnir u Karlovcu', mjesto: 'Karlovac, Sportska dvorana', opis: 'Utakmice oba dana, raspored po skupinama stiže tjedan prije.', povratak: 'Nedjelja oko 18:00', smjestaj: 'Bez noćenja, svaki dan vožnja', grupa: '', pub: ['roditelji', 'igracice', 'treneri'], odg: 'Ivan Petrović', autor: { ime: 'Admin', uloga: 'admin' }, e: { v: 'tp', tip: 'turnir', odg: 'Ivan Petrović', d: '05.12.2026.', d2: '06.12.2026.', vr: '08:00', naziv: 'Turnir u Karlovcu', mjesto: 'Karlovac, Sportska dvorana', opis: 'Utakmice oba dana, raspored po skupinama stiže tjedan prije.', povratak: 'Nedjelja oko 18:00', smjestaj: 'Bez noćenja, svaki dan vožnja', pub: ['roditelji', 'igracice', 'treneri'] } },
  { id: 3, v: 'tp', tip: 'putovanje', d: '2026-12-12', d2: '2026-12-13', vr: '06:00', do: '', naziv: 'Putovanje na turnir u Ljubljanu', mjesto: 'Ljubljana, Slovenija', opis: 'Autobus kreće ispred dvorane. Ponijeti putovnicu ili osobnu iskaznicu.', povratak: 'Nedjelja oko 21:00', smjestaj: 'Hostel, jedno noćenje (cijena se javlja naknadno)', grupa: '', pub: ['roditelji', 'igracice', 'treneri'], odg: 'Maja Šimić', autor: { ime: 'Admin', uloga: 'admin' }, e: { v: 'tp', tip: 'putovanje', odg: 'Maja Šimić', d: '12.12.2026.', d2: '13.12.2026.', vr: '06:00', naziv: 'Putovanje na turnir u Ljubljanu', mjesto: 'Ljubljana, Slovenija', opis: 'Autobus kreće ispred dvorane. Ponijeti putovnicu ili osobnu iskaznicu.', povratak: 'Nedjelja oko 21:00', smjestaj: 'Hostel, jedno noćenje (cijena se javlja naknadno)', pub: ['roditelji', 'igracice', 'treneri'] } },
  { id: 4, v: 'dg', d: '2026-12-20', vr: '17:00', do: '19:00', naziv: 'Božićno druženje kluba', mjesto: 'Klupska dvorana', opis: 'Za sve članice i roditelje.', grupa: '', pub: ['roditelji', 'igracice', 'treneri'], autor: { ime: 'Admin', uloga: 'admin' }, e: { v: 'dg', d: '20.12.2026.', vr: '17:00', do: '19:00', naziv: 'Božićno druženje kluba', mjesto: 'Klupska dvorana', opis: 'Za sve članice i roditelje.', pub: ['roditelji', 'igracice', 'treneri'] } });
let DG_IZMJENE = []; /* izmjene događaja koje nije napravio admin: admin ih vidi na Pregledu */
const DG_VRSTE = [['tr', 'Trening'], ['ut', 'Utakmica'], ['dg', 'Događaj'], ['tp', 'Turnir / putovanje'], ['zd', 'Zadatak']];
const DG_PUBLIKA = [['roditelji', 'Roditelji'], ['igracice', 'Igračice'], ['treneri', 'Treneri'], ['skola', 'Škola košarke'], ['fanovi', 'Prijatelji kluba']];
const dgTreneri = () => KLUB_OSOBLJE.filter((o) => (o.prava || []).includes('trener') && o.status === 'aktivan').map((o) => o.ime);
function dgNovi(dat) { return { v: 'tr', tip: 'turnir', d2: '', povratak: '', smjestaj: '', d: dat ? isoDat(dat) : '', vr: '18:00', do: '19:30', naziv: '', mjesto: DVORANE_KLUB[0], grupa: GROUPS[0].ime, trener: (uloga() === 'trener' ? 'Ivan Petrović' : dgTreneri()[0]) || '', prot: PROTIVNICI[0] ? PROTIVNICI[0].naziv : '', gost: false, odg: (uloga() === 'trener' ? 'Ivan Petrović' : ''), za: 'admin', pub: ['roditelji', 'igracice', 'treneri'], opis: '', obav: true }; }
const dgProslostTxt = (d) => { const m = (d || '').trim().match(/^(\d{2})\.(\d{2})\.(\d{4})/); if (!m) return ''; const key = `${m[3]}-${m[2]}-${m[1]}`; return key < dKey(2026, 10, 24) ? '⚠️ Datum je u prošlosti (danas je 24.11.2026.). Provjeri je li točan.' : ''; };
function dgTijelo() {
  const e = state.dg, v = e.v, sel = (k, opts, val) => `<select class="input" data-dg="${k}">${opts.map((o) => { const [a, b] = Array.isArray(o) ? o : [o, o]; return `<option value="${a}" ${String(a) === String(val) ? 'selected' : ''}>${b}</option>`; }).join('')}</select>`;
  const vrijeme = v === 'zd' ? '' : `<div class="two"><div class="field"><label>${v === 'ut' ? 'Vrijeme (hh:mm)' : v === 'tp' ? 'Polazak / početak (hh:mm)' : 'Od (hh:mm)'}</label><input class="input" data-dg="vr" inputmode="numeric" placeholder="18:00" value="${e.vr}"></div>${v === 'ut' || v === 'tp' ? '<div></div>' : `<div class="field"><label>Do (hh:mm)</label><input class="input" data-dg="do" inputmode="numeric" placeholder="19:30" value="${e.do}"></div>`}</div>`;
  let polja = '';
  if (v === 'tr') polja = `<div class="two"><div class="field"><label>Trening grupa</label>${sel('grupa', GROUPS.map((g) => g.ime), e.grupa)}</div><div class="field"><label>Trener</label>${sel('trener', dgTreneri(), e.trener)}</div></div>
    <div class="field"><label>Dvorana</label>${sel('mjesto', DVORANE_KLUB, e.mjesto)}</div>`;
  if (v === 'ut') polja = `<div class="field"><label>Naziv (npr. prijateljska utakmica, turnir)</label><input class="input" data-dg="naziv" placeholder="Prijateljska utakmica" value="${e.naziv}"></div>
    <div class="two"><div class="field"><label>Protivnik</label>${sel('prot', PROTIVNICI.map((p) => p.naziv), e.prot)}</div><div class="field"><label>Igra se</label>${sel('gost', [['0', 'Doma'], ['1', 'Gostujemo']], e.gost ? '1' : '0')}</div></div>
    <div class="two"><div class="field"><label>Momčad</label>${sel('grupa', MOMCADI.map((m) => m.naziv), e.grupa)}</div><div class="field"><label>Dvorana / mjesto</label><input class="input" data-dg="mjesto" value="${e.mjesto}"></div></div>
    <div class="field"><label>Škola košarke</label><div class="dg-pub"><label class="chip-cb"><input type="checkbox" data-dgpub="skola" ${e.pub.includes('skola') ? 'checked' : ''}><span>Utakmica škole košarke</span></label></div></div>`;
  if (v === 'dg') polja = `<div class="field"><label>Naziv (npr. sastanak trenera, turnir, druženje)</label><input class="input" data-dg="naziv" value="${e.naziv}"></div>
    <div class="field"><label>Mjesto</label><input class="input" data-dg="mjesto" value="${e.mjesto}"></div>
    <div class="field"><label>Za koga</label><div class="dg-pub">${DG_PUBLIKA.map(([k, l]) => `<label class="chip-cb"><input type="checkbox" data-dgpub="${k}" ${e.pub.includes(k) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>`;
  if (v === 'tp') polja = `<div class="field"><label>Vrsta</label>${sel('tip', [['turnir', 'Turnir'], ['putovanje', 'Putovanje']], e.tip)}</div>
    <div class="field"><label>Naziv</label><input class="input" data-dg="naziv" placeholder="Turnir u Karlovcu" value="${e.naziv}"></div>
    <div class="two"><div class="field"><label>Do datuma (dd.mm.gggg)</label><input class="input" data-dg="d2" inputmode="numeric" placeholder="dd.mm.gggg" value="${e.d2}"></div><div class="field"><label>Mjesto</label><input class="input" data-dg="mjesto" value="${e.mjesto}"></div></div>
    <div class="field"><label>Povratak (neobavezno)</label><input class="input" data-dg="povratak" placeholder="Nedjelja oko 18:00" value="${e.povratak}"></div>
    <div class="field"><label>Smještaj / dogovor (neobavezno)</label><input class="input" data-dg="smjestaj" placeholder="Bez noćenja" value="${e.smjestaj}"></div>
    <div class="field"><label>Za koga</label><div class="dg-pub">${DG_PUBLIKA.map(([k, l]) => `<label class="chip-cb"><input type="checkbox" data-dgpub="${k}" ${e.pub.includes(k) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>`;
  if (v === 'zd') polja = `<div class="field"><label>Naziv zadatka</label><input class="input" data-dg="naziv" value="${e.naziv}"></div>
    <div class="field"><label>Za koga</label>${sel('za', Object.entries(POSLOVI_ZA), e.za)}</div>`;
  const odgSel = (v === 'ut' || v === 'dg' || v === 'tp') ? `<div class="field"><label>Odgovorni trener${v === 'dg' ? ' (neobavezno)' : ''}</label><select class="input" data-dg="odg"><option value="">${v === 'dg' ? 'Nije određen' : 'Odaberi trenera'}</option>${dgTreneri().map((t) => `<option ${t === e.odg ? 'selected' : ''}>${t}</option>`).join('')}</select><div class="meta" style="margin-top:4px">Njemu stižu sve informacije: tko je potvrdio i tko ne dolazi (s razlogom).</div></div>` : '';
  const opis = v === 'zd' ? '' : `<div class="field"><label>Napomena (neobavezno)</label><textarea class="input" rows="2" data-dg="opis">${e.opis}</textarea></div>`;
  const obavTxt = { tr: 'Obavijesti igračice grupe, roditelje i trenera', ut: 'Obavijesti igračice momčadi, roditelje i trenere', dg: 'Pošalji obavijest odabranima (push i zvono)', tp: 'Pošalji obavijest odabranima (push i zvono)' }[v];
  const jeTr = uloga() === 'trener', ur = !!e.id, ox = ur ? DOGADAJI.find((x) => x.id === e.id) : null, tuđi = !jeTr && ur && ox && ox.autor && ox.autor.uloga !== 'admin';
  return `<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-xl)">${ur ? 'Uredi događaj' : 'Novi događaj'}</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
    ${ur ? `<div class="meta" style="margin-bottom:8px">Autor: <b>${ox && ox.autor ? ox.autor.ime : 'Admin'}</b> · mijenjati ga mogu autor i admin.</div>` : ''}
    ${tuđi ? `<div class="proto-only" style="margin-bottom:8px">Samo u prototipu: tko mijenja <select class="input" data-dg="kao" style="display:inline;width:auto"><option value="admin" ${e.kao === 'admin' ? 'selected' : ''}>Admin</option><option value="autor" ${e.kao === 'autor' ? 'selected' : ''}>Autor (${ox.autor.ime})</option></select></div>` : ''}
    ${ur ? '' : `<div class="dg-seg" role="tablist">${DG_VRSTE.filter(([k]) => !(uloga() === 'trener' && k === 'zd')).map(([k, l]) => `<button type="button" class="${v === k ? 'on' : ''}" data-dgv="${k}">${l}</button>`).join('')}</div>`}
    <div class="field" style="margin-top:12px"><label>Datum (dd.mm.gggg)</label><input class="input" data-dg="d" inputmode="numeric" placeholder="dd.mm.gggg" value="${e.d}"><div class="dg-prosl" id="dgProsl" style="color:#8a5a00;background:#fff4d6;border-radius:8px;padding:6px 10px;font-size:var(--fs-sm);margin-top:6px;${dgProslostTxt(e.d) ? '' : 'display:none'}">${dgProslostTxt(e.d)}</div></div>
    ${vrijeme}${polja}${odgSel}${opis}
    ${v === 'zd' ? '<div class="meta">Zadatak se pojavljuje u Kalendaru i tjednoj checklisti samo taj dan (jednokratno).</div>' : `<label class="opt-row"><input type="checkbox" data-dg="obav" ${e.obav ? 'checked' : ''}> <span class="grow">${obavTxt}</span></label>`}
    <div class="err" id="dgErr" style="color:var(--red);font-size:var(--fs-sm)"></div>
    <div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost grow" data-fxmodal>Odustani</button><button class="btn grow" data-dgok>${ur ? 'Spremi izmjene' : 'Dodaj u kalendar'}</button></div>`;
}
function dgUredi(id) { const x = DOGADAJI.find((q) => q.id === id); if (!x) return; state.dg = Object.assign(dgNovi(), x.e, { id: x.id, kao: 'admin', obav: true }); modal(`<div id="dgBody">${dgTijelo()}</div>`); }
function dgSheet() { state.dg = dgNovi(uloga() === 'trener' ? state.trDan : state.admDan); modal(`<div id="dgBody">${dgTijelo()}</div>`); }
const dgOsvjezi = () => { const b = document.getElementById('dgBody'); if (b) b.innerHTML = dgTijelo(); };
function dgSpremi() {
  const e = state.dg, err = $('#dgErr'), dm = utkDanIz(e.d); if (!dm) { err.textContent = 'Upiši datum u obliku dd.mm.gggg.'; return; }
  const vrOk = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test((x || '').trim());
  if (e.v !== 'zd' && !vrOk(e.vr)) { err.textContent = 'Upiši vrijeme u obliku hh:mm.'; return; } if ((e.v === 'tr' || e.v === 'dg') && e.do.trim() && !vrOk(e.do)) { err.textContent = 'Upiši "do" u obliku hh:mm ili ga ostavi praznim.'; return; }
  if ((e.v === 'dg' || e.v === 'tp' || e.v === 'zd') && !e.naziv.trim()) { err.textContent = 'Upiši naziv.'; return; } if (e.v === 'tp' && e.d2.trim()) { const m2 = /^(\d{2})\.(\d{2})\.(\d{4})\.?$/.exec(e.d2.trim()), mm = e.d.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})/); if (!m2 || !utkDanIz(e.d2)) { err.textContent = 'Upiši "do datuma" u obliku dd.mm.gggg.'; return; } if (`${m2[3]}-${m2[2]}-${m2[1]}` < `${mm[3]}-${mm[2]}-${mm[1]}`) { err.textContent = '"Do datuma" ne može biti prije početka.'; return; } }
  if ((e.v === 'tp' || e.v === 'ut') && !e.odg) { err.textContent = 'Odaberi odgovornog trenera.'; return; }
  if ((e.v === 'dg' || e.v === 'tp') && !e.pub.length) { err.textContent = 'Odaberi barem jednu skupinu.'; return; }
  const m = e.d.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})/), key = `${m[3]}-${m[2]}-${m[1]}`;
  if (dgProslostTxt(e.d) && e.prosPot !== key) { e.prosPot = key; err.textContent = 'Datum je u prošlosti. Ako je točan, pritisni gumb ponovno.'; return; }
  if (e.v === 'zd') POSLOVI.push({ id: Date.now(), dan: null, d: key, naziv: e.naziv.trim(), rep: false, za: e.za });
  else {
    const naziv = e.v === 'tp' ? e.naziv.trim() : e.v === 'tr' ? `Dodatni trening · ${e.grupa}` : (e.naziv.trim() || 'Prijateljska utakmica') + (e.v === 'ut' ? ` · ${e.gost ? 'gostovanje kod ' : 'protiv '}${e.prot}` : '');
    const zapis = { id: e.id || Date.now(), v: e.v, d: key, vr: e.vr.trim(), do: e.v === 'ut' || e.v === 'tp' ? '' : e.do.trim(), naziv, tip: e.tip, d2: e.v === 'tp' && e.d2.trim() ? e.d2.trim().replace(/^(\d{2})\.(\d{2})\.(\d{4})\.?$/, '$3-$2-$1') : '', povratak: e.povratak, smjestaj: e.smjestaj, mjesto: e.mjesto, opis: e.opis.trim(), grupa: e.grupa, odg: e.odg || '', pub: e.pub.slice(), e: { v: e.v, tip: e.tip, odg: e.odg || '', d2: e.d2, povratak: e.povratak, smjestaj: e.smjestaj, d: e.d, vr: e.vr, do: e.do, naziv: e.naziv, mjesto: e.mjesto, opis: e.opis, grupa: e.grupa, trener: e.trener, prot: e.prot, gost: e.gost, pub: e.pub.slice() } };
    const stari = e.id ? DOGADAJI.find((x) => x.id === e.id) : null;
    zapis.autor = stari ? stari.autor : uloga() === 'trener' ? { ime: 'Ivan Petrović', uloga: 'trener' } : { ime: 'Admin', uloga: 'admin' };
    if (uloga() === 'trener') e.kao = 'autor';
    if (stari) DOGADAJI[DOGADAJI.indexOf(stari)] = zapis; else DOGADAJI.push(zapis);
    if (!stari && zapis.autor.uloga === 'trener') { const tx = `${zapis.autor.ime} je dodao događaj „${naziv}” (${isoDan(key)} u ${e.vr.trim()}).`; DG_IZMJENE.unshift({ id: Date.now() + 1, tekst: tx, naslov: 'Novi događaj trenera' }); notify('admin', 'Novi događaj trenera', tx); }
    if (stari && e.kao === 'autor' && zapis.autor.uloga !== 'admin') { const tx = `${zapis.autor.ime} je izmijenio događaj „${naziv}” (${isoDan(key)} u ${e.vr.trim()}).`; DG_IZMJENE.unshift({ id: Date.now(), tekst: tx }); notify('admin', 'Izmjena događaja', tx); }
    if (stari && e.kao !== 'autor' && zapis.autor.uloga === 'trener' && !e.obav) notify('trener', 'Admin je izmijenio vaš događaj', `„${naziv}”: ${isoDan(key)} u ${e.vr.trim()}${e.mjesto ? ', ' + e.mjesto : ''}.`);
    if (zapis.odg && (!stari || stari.odg !== zapis.odg) && zapis.odg === TR_IME && zapis.autor.uloga !== 'trener') notify('trener', 'Postavljen si za odgovornog trenera', `„${naziv}” (${isoDan(key)} u ${e.vr.trim()}): tebi stižu sve informacije i odgovori igračica.`);
    if (e.obav) { const t = `${naziv}: ${isoDan(key)} u ${e.vr.trim()}${e.mjesto ? ', ' + e.mjesto : ''}.${e.opis.trim() ? ' Napomena: ' + (e.opis.trim().length > 100 ? e.opis.trim().slice(0, 100).trimEnd() + '…' : e.opis.trim()) : ''}`; const n = stari ? 'Promjena događaja' : e.v === 'tp' ? (e.tip === 'putovanje' ? 'Novo putovanje' : 'Novi turnir') : e.v === 'tr' ? 'Dodatni trening' : e.v === 'ut' ? 'Nova utakmica' : 'Novi događaj';
      if (e.v !== 'dg' && e.v !== 'tp') { notify('igracica', n, t); notify('roditelj', n, t); notify('trener', n, t); } else { if (e.pub.includes('igracice') || e.pub.includes('skola')) notify('igracica', n, t); if (e.pub.includes('roditelji') || e.pub.includes('skola')) notify('roditelj', n, t); if (e.pub.includes('treneri')) notify('trener', n, t); } }
  }
  state.admDan = key; state.admMj = { y: +m[3], m: +m[2] - 1 }; state.trDan = key; state.trMj = { y: +m[3], m: +m[2] - 1 }; state.dg = null; closeModal(); render(); toastIn(e.v === 'zd' ? 'Zadatak je dodan u kalendar' : e.id ? 'Izmjene su spremljene' : 'Događaj je dodan u kalendar');
}
const ueOsvjezi = () => { const b = document.getElementById('ueBody'); if (b) b.innerHTML = ueTijelo(); };
function adminKalendar() {
  const { y, m } = state.admMj; const sel = state.admDan; const prvi = new Date(y, m, 1); const off = (prvi.getDay() + 6) % 7; const dani = new Date(y, m + 1, 0).getDate(); const danas = dKey(2026, 10, 24);
  const cells = []; for (let i = 0; i < off; i++) cells.push(null); for (let d = 1; d <= dani; d++) cells.push(d); while (cells.length % 7) cells.push(null);
  const grid = cells.map((d) => { if (!d) return '<div class="cal-cell empty"></div>'; const key = dKey(y, m, d); const st = danStavke(y, m, d); const wd = (new Date(y, m, d).getDay() + 6) % 7;
    const tipovi = ['tr', 'ut', 'iz', 'zd', 'dg'].filter((t) => !(state.kalSkr || { tr: true })[t] && st.some((x) => x.t === t));
    return `<button type="button" class="cal-cell ${key === danas ? 'today' : ''} ${key === sel ? 'sel' : ''} ${key < danas ? 'past' : ''} ${wd > 4 ? 'we' : ''}" data-admdan="${key}"><span class="cal-d">${d}</span><span class="cal-dots">${tipovi.map((t) => `<i class="${t}"></i>`).join('')}</span></button>`; }).join('');
  const [sy, sm, sd] = sel.split('-').map(Number); const sst = danStavke(sy, sm - 1, sd); const sdt = new Date(sy, sm - 1, sd);
  const detalj = `<div class="cal-detail card"><h3>${DANI_PUNO[(sdt.getDay() + 6) % 7]}, ${sd}. ${MJ_GEN[sm - 1]}</h3>
    ${['tr', 'ut', 'dg', 'iz', 'zd'].map((tip) => { const l = sst.filter((x) => x.t === tip); if (!l.length) return ''; const nas = { tr: 'Treninzi', ut: 'Utakmice', dg: 'Događaji', iz: 'Tjedni izazov', zd: 'Zadaci osoblja' }[tip];
      return `<div class="section-title small">${nas}</div>${l.map((x) => `<div class="cal-row ${x.t}" ${x.t === 'ut' ? `${x.u.ko.rez ? 'data-utkrez' : 'data-utkuredi'}="${x.u.lg.id}|${x.u.ko.k}" role="button" tabindex="0" title="${x.u.ko.rez ? 'Rezultat i strijelci' : 'Uredi termin'}"` : ''}><b>${x.t === 'iz' || x.t === 'zd' ? x.label : x.det.split(' · ')[0]}</b><span>${x.t === 'tr' ? `${x.label} · ${x.det.split(' · ')[1]}` : x.t === 'ut' ? x.u.opis : x.t === 'zd' ? '' : x.t === 'dg' ? x.label + (x.dg.opis ? ` <small>· ${x.dg.opis}</small>` : '') : x.det}</span>${x.t === 'dg' ? chip(({ tr: 'Trening', ut: 'Utakmica', dg: 'Događaj', tp: x.dg.tip === 'putovanje' ? 'Putovanje' : 'Turnir' })[x.dg.v], x.dg.v === 'dg' ? '' : 'navy') + (x.dg.autor && x.dg.autor.uloga !== 'admin' ? `<small class="meta">Autor: ${x.dg.autor.ime}</small>` : '') + `<button class="btn ghost sm" data-dgedit="${x.dg.id}" aria-label="Uredi događaj">${ic('edit', 16)}</button><button class="btn ghost sm" data-dgdel="${x.dg.id}" aria-label="Obriši događaj">${ic('trash', 16)}</button>` : ''}${x.t === 'zd' ? chip(x.det, x.p.za === 'trener' ? '' : 'warn') : ''}
        ${x.t === 'dg' ? dgOdgLinija(x.dg) + dgTrLinija(x.dg) : ''}
        ${x.t === 'ut' ? (x.u.kolo ? koloChip(x.u.kolo) : x.u.glavna ? (UTAKMICA.termin && UTAKMICA.dvorana ? chip('Potvrđeno', 'ok') : chip('Čeka potvrdu', 'warn')) : (x.u.d < '2026-11-26' ? chip('Odigrano') : x.u.ko.potvrdeno ? chip('Potvrđeno', 'ok') : chip('Nije potvrđeno', 'warn'))) : ''}
        ${x.t === 'ut' ? `<span class="cal-edit">${ic('edit', 16)}</span>` : ''}
        ${x.t === 'iz' ? `<button class="btn ghost sm" data-izuredi="${x.wk}">Uredi</button>` : ''}</div>`).join('')}`; }).join('') || '<div class="meta">Nema termina ovaj dan.</div>'}
    </div>`;
  return `<div class="page-head"><div><h1>Kalendar</h1><div class="sub">Utakmice, tjedni izazovi i treninzi · pritisni dan za detalje</div></div><div class="grow"></div>
      <button class="btn cal-plus" data-dgsheet title="Novi događaj" aria-label="Novi događaj">${ic('plus', 22)}</button></div>
    <div class="cal-rokovi">${ic('cal', 16)}<ul>
      <li><b>Subota:</b> objavi raspored treninga za idući tjedan</li>
      <li><b>Nedjelja do 12:00:</b> zatvara se tjedni izazov, a idući mora biti planiran</li>
      <li><b>Ponedjeljak 00:01:</b> otvara se novi tjedni izazov</li></ul></div>
    <div class="cal-bar"><button class="btn ghost sm" data-admmj="-1" aria-label="Prethodni mjesec">‹</button><h2>${MJESECI[m]} ${y}.</h2><button class="btn ghost sm" data-admmj="1" aria-label="Sljedeći mjesec">›</button>
      <button class="btn ghost sm" data-admmj="0">Danas</button></div>
    <div class="cal-wrap"><div class="cal-main"><div class="cal-head">${DANI.map((d) => `<div>${d}</div>`).join('')}</div><div class="cal-grid">${grid}</div>
      <div class="cal-legs">${[['ut', 'Utakmice'], ['iz', 'Tjedni izazovi'], ['zd', 'Zadaci osoblja'], ['dg', 'Događaji'], ['tr', 'Treninzi']].map(([t, l]) => `<button type="button" class="cal-leg ${(state.kalSkr || { tr: true })[t] ? 'off' : ''}" data-kaltip="${t}"><i class="${t}"></i>${l}</button>`).join('')}</div></div><div class="cal-side">${detalj}${tjednaChecklista(sel, danas, state.pzFil || 'sve')}</div></div>`;
}
const utkDvorane = (gost, prot) => { if (!gost) return UTK_DVORANE; const k = PROTIVNICI.find((x) => x.naziv === prot); return k ? k.dvorane.filter(Boolean) : []; };
/* ---------- Pogled (admin): kartice / popis / tablica + polja, sortiranje, grupiranje ---------- */
// cfg: { cols:[{id,label,val(r),html?(r)}], rows, title: colId, attr?(r), hidden?:[ids], empty }
const pogSt = (key, cfg) => { state.pog = state.pog || {}; if (cfg.samoKartice && state.pog[key]) state.pog[key].v = 'kartice'; return state.pog[key] || (state.pog[key] = { v: cfg.pocetni || 'tablica', skriveno: cfg.hidden || [], sort: '', dir: 1, grupa: '' }); };
/* Lepeza (coverflow): jedna glavna kartica u sredini, po 2 sa svake strane izlaze iz zamućenja prema sredini / odlaze u zamućenje */
const lepSt = (key, n) => { state.lep = state.lep || {}; const c = state.lep[key] || 0; return (state.lep[key] = Math.max(0, Math.min(n - 1, c))); };
function lepPostavi(box, c) {
  const cards = box.querySelectorAll('.lep-card'); c = Math.max(0, Math.min(cards.length - 1, c)); state.lep = state.lep || {}; state.lep[box.dataset.lep] = c;
  cards.forEach((el, i) => { const d = i - c, a = Math.abs(d); el.style.setProperty('--d', d); el.style.setProperty('--a', a); el.classList.toggle('far', a > 2); el.classList.toggle('main', a === 0); });
  const pos = box.closest('.lepeza-wrap').querySelector('.lepeza-pos'); if (pos) pos.textContent = (c + 1) + ' / ' + cards.length;
}
function lepezaHtml(items, naslov, key) {
  if (!items.length) return '';
  key = key || naslov || 'lep'; const n = items.length, c = lepSt(key, n);
  return `<div class="lepeza-wrap"><div class="lepeza-h"><b>${naslov || 'Pregled'}</b><span class="lepeza-pos">${c + 1} / ${n}</span></div>
    <div class="lepeza-cf"><button type="button" class="lep-nav l" data-lepnav="${key}|-1" aria-label="Prethodna">‹</button><div class="lepeza" data-lep="${key}">${items.map((it, i) => { const d = i - c, a = Math.abs(d);
    return `<div class="lep-card ${it.attr ? 'click' : ''} ${a > 2 ? 'far' : ''} ${a === 0 ? 'main' : ''}" data-lepi="${key}|${i}" ${it.attr || ''} style="--d:${d};--a:${a}">${it.av || ''}<b>${it.t}</b>${it.s ? `<small>${it.s}</small>` : ''}${it.chip || ''}</div>`; }).join('')}</div><button type="button" class="lep-nav r" data-lepnav="${key}|1" aria-label="Sljedeća">›</button></div></div>`;
}
function pogled(key, cfg) {
  const st = pogSt(key, cfg); if (cfg.samoTablica) { st.v = 'tablica'; st.sort = ''; st.grupa = ''; st.skriveno = []; } if (cfg.bezPrikaza) st.v = 'tablica';
  const cols = cfg.cols, vis = cols.filter((c) => !st.skriveno.includes(c.id)), tit = cols.find((c) => c.id === cfg.title) || cols[0];
  let rows = cfg.rows.slice();
  const sc = cols.find((c) => c.id === st.sort);
  if (sc) rows.sort((a, b) => { const x = sc.val(a), y = sc.val(b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'hr')) * st.dir; });
  const gc = cols.find((c) => c.id === st.grupa);
  const grupe = gc ? [...new Set(rows.map((r) => String(gc.val(r))))].sort((x, y) => x.localeCompare(y, 'hr', { numeric: true })).map((g) => [g, rows.filter((r) => String(gc.val(r)) === g)]) : [['', rows]];
  const cell = (c, r) => (c.html ? c.html(r) : bazaVal(c.val(r)));
  const at = (r) => (cfg.attr ? cfg.attr(r) : '');
  const prikaz = (rs) => {
    if (!rs.length) return `<div class="pog-empty meta">${cfg.empty || 'Nema stavki.'}</div>`;
    if (st.v === 'tablica') return `<div class="baza-wrap"><table class="baza"><thead><tr>${vis.map((c) => `<th>${c.th || c.label}</th>`).join('')}</tr></thead><tbody>${rs.map((r) => `<tr class="${cfg.attr ? 'click' : ''}" ${at(r)}>${vis.map((c) => `<td>${cell(c, r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (st.v === 'popis') return `<div class="pog-list">${rs.map((r) => `<div class="pog-row ${cfg.attr ? 'click' : ''}" ${at(r)}><div class="pog-t">${cell(tit, r)}</div><div class="pog-vals">${vis.filter((c) => c !== tit).map((c) => `<span><small>${c.label}</small>${cell(c, r)}</span>`).join('')}</div></div>`).join('')}</div>`;
    return `<div class="pog-cards">${rs.map((r) => `<div class="card pog-card ${cfg.attr ? 'click' : ''}" ${at(r)}><div class="pog-t">${cell(tit, r)}</div>${vis.filter((c) => c !== tit).map((c) => `<div class="pog-f"><small>${c.label}</small><div>${cell(c, r)}</div></div>`).join('')}</div>`).join('')}</div>`;
  };
  const lep = cfg.lepeza === false ? '' : lepezaHtml(rows.map((r) => { const o = vis.find((c) => c !== tit); return { attr: at(r), av: cfg.lav ? cfg.lav(r) : '', t: bazaVal(tit.val(r)), s: cfg.lsub ? cfg.lsub(r) : (o ? bazaVal(o.val(r)) : ''), chip: cfg.lchip ? cfg.lchip(r) : '' }; }), cfg.lnaslov, key);
  if (cfg.samoTablica) return `${lep}${prikaz(rows)}`;
  return `${lep}<div class="pog-bar"><div class="seg" role="tablist" ${cfg.samoKartice || cfg.bezPrikaza ? 'hidden' : ''}>${[['tablica', 'Tablica'], ['popis', 'Popis'], ['kartice', 'Kartice']].map(([v, t]) => `<button type="button" class="${st.v === v ? 'on' : ''}" data-pogv="${key}|${v}">${t}</button>`).join('')}</div>
    <label class="pog-sel">Sortiraj<select data-pogsort="${key}"><option value="">—</option>${cols.map((c) => `<option value="${c.id}" ${st.sort === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>
    ${st.sort ? `<button type="button" class="btn ghost sm" data-pogdir="${key}">${st.dir > 0 ? '↑ uzlazno' : '↓ silazno'}</button>` : ''}
    <label class="pog-sel">Grupiraj<select data-pogrup="${key}"><option value="">Bez grupiranja</option>${cols.filter((c) => c !== tit).map((c) => `<option value="${c.id}" ${st.grupa === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>
    <div class="pog-fields"><span class="meta">Prikaži:</span>${cols.filter((c) => c !== tit).map((c) => `<button type="button" class="chip ${st.skriveno.includes(c.id) ? '' : 'on'}" data-pogcol="${key}|${c.id}">${c.label}</button>`).join('')}</div></div>
    ${gc ? '<div class="pog-grupe">' : ''}${grupe.map(([g, rs]) => `${gc ? `<div class="pog-gh"><b>${g || '—'}</b><span>${rs.length}</span></div>` : ''}${prikaz(rs)}`).join('')}${gc ? '</div>' : ''}`;
}

/* ---------- Klub (admin): dvorane, osoblje, inventar ---------- */
const trendStr = (sad, prije, velik, mali, tekst) => { const d = sad - prije, pr = prije ? d / prije * 100 : 0, m = pr; const k = m >= velik ? 2 : m >= mali ? 1 : m <= -velik ? -2 : m <= -mali ? -1 : 0; const boje = { 2: '#14953f', 1: '#6fbf73', 0: '#e0a800', '-1': '#e8868a', '-2': '#c62828' }, kut = { 2: -90, 1: -45, 0: 0, '-1': 45, '-2': 90 }, opis = { 2: 'jako porasla', 1: 'blago porasla', 0: 'otprilike ista', '-1': 'blago pala', '-2': 'jako pala' }; return `<span class="trend" title="${tekst}: ${opis[k]} (${d > 0 ? '+' : ''}${d.toLocaleString('hr-HR', { maximumFractionDigits: 1 })} u odnosu na ${prije})" style="color:${boje[k]}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${kut[k]}deg)"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>`; };
const KLUB_TABOVI = [['grupe', 'Trening grupe', () => GROUPS.length], ['momcadi', 'Momčadi', () => MOMCADI.length], ['treninzi', 'Raspored treninga', () => Object.values(TRENINZI).reduce((a, l) => a + l.length, 0)], ['dvorane', 'Dvorane kluba', () => DVORANE_KLUB.length], ['osoblje', 'Osoblje kluba', () => KLUB_OSOBLJE.length], ['inventar', 'Inventar kluba', () => KLUB_INVENTAR.length], ['lige', 'Natjecanja', () => LIGE.length], ['protivnici', 'Protivnici', () => PROTIVNICI.length], ['mailovi', 'E-mailovi', () => MAIL_PREDLOSCI.length]];
const KLUB_PROSTORI = ['Skladište', ...DVORANE_KLUB];
const invUk = (r) => Object.values(r.kol).reduce((a, b) => a + (+b || 0), 0);
const STANJE_INV = { dobro: ['dobro', 'ok'], istrošeno: ['istrošeno', 'warn'], 'za zamjenu': ['za zamjenu', 'danger'] };
function treningTablica() {
  const redovi = DANI.flatMap((d, i) => (TRENINZI[i] || []).map((t) => ({ dan: d, i, vr: t.v + '–' + t.do, g: t.g, dv: t.d, tr: (GROUPS.find((x) => x.ime === t.g) || {}).trener || '—' })));
  return pogled('klub-treninzi', { lepeza: false, samoTablica: true, lnaslov: 'Treninzi', title: 'dan', empty: 'Nema termina.', rows: redovi, lsub: (r) => r.vr + ' · ' + r.g, lchip: (r) => chip(r.dv, ''),
    cols: [{ id: 'dan', label: 'Dan', val: (r) => r.dan, html: (r) => `<b>${r.dan}</b>` }, { id: 'vr', label: 'Vrijeme', val: (r) => r.vr }, { id: 'g', label: 'Trening grupa', val: (r) => r.g, html: (r) => chip(grupaLabel(r.g), 'navy') },
      { id: 'dv', label: 'Dvorana', val: (r) => r.dv }, { id: 'tr', label: 'Trener', val: (r) => r.tr }] });
}
// E-mailovi (admin, Klub → E-mailovi): popis svih automatskih mailova s pregledom; tekst je za sada samo za čitanje (uređivanje dolazi s pravom aplikacijom)
const MAIL_PRIM = { ...SAMPLE, ime: 'Tia', prezime: 'Lončar', email: 'loncar.tia@example.com', dodijeljeno: 'U14', status: 'odobreno', roditelji: ['loncar.tia@example.com'], emailIgr: 'tia.loncar@example.com', razlog: 'Duplikat prijave' };
const MAIL_IGR = { ...MAIL_PRIM, tip: 'igr', email: 'tia.loncar@example.com' };
const MAIL_PREDLOSCI = [
  { sk: 'Članarina', naziv: 'Uplatnica za članarinu', kada: 'Kad admin pošalje uplatnice za mjesec (jedan mail po djetetu, PDF u privitku)', tko: 'Roditelji', ured: 'nova', fn: () => uplatnicaMail(PLAYERS[0]) },
  { sk: 'Članarina', naziv: 'Neplaćena članarina (dugovanje)', kada: '25. u mjesecu ili ručno iz Dugovanja: jedan mail s popisom neplaćenih mjeseci i uplatnicom za svaki', tko: 'Roditelji', ured: 'dug', fn: () => dugovanjeMail(PLAYERS.find((p) => p.clanarina === 'late') || PLAYERS[0]) },
  { sk: 'Članarina', naziv: 'Uplata nije zaprimljena', kada: 'Javljena uplata nije stigla na izvod u 7 dana: uplatnica se vraća u neplaćeno', tko: 'Roditelji', fn: () => uplNezMail(PLAYERS[0], 'Marija Horvat', '11.12.2026.') },
  { sk: 'Registracija roditelja', naziv: 'Zaprimili smo prijavu', kada: 'Odmah nakon slanja javnog obrasca', tko: 'Roditelj', fn: () => primljenoMail(MAIL_PRIM) },
  { sk: 'Registracija roditelja', naziv: 'Prijava je potvrđena', kada: 'Admin potvrdi prijavu (novi roditelj); link vrijedi 7 dana', tko: 'Roditelj', fn: () => mailPreview(MAIL_PRIM) },
  { sk: 'Registracija roditelja', naziv: 'Djevojčica dodana na postojeći račun', kada: 'Admin potvrdi prijavu za roditelja koji već ima račun', tko: 'Roditelj 1 i roditelj 2', fn: () => mailPreview({ ...MAIL_PRIM, postojeci: true }) },
  { sk: 'Registracija roditelja', naziv: 'Dobrodošli u Falcons obitelj', kada: 'Roditelj postavi lozinku (s pismom predsjednika samo novom roditelju)', tko: 'Roditelj', fn: () => dobrodoslicaMail(MAIL_PRIM) },
  { sk: 'Registracija roditelja', naziv: 'Prijava odbijena', kada: 'Admin odbije prijavu (uz razlog); za mlađu igračicu ide roditeljima, za 18+ igračici', tko: 'Roditelj (ili igračica 18+)', fn: () => odbijenoMail(MAIL_PRIM) },
  { sk: 'Registracija roditelja', naziv: 'Poziv postojećim roditeljima', kada: 'Admin pošalje pozive (Članovi → Pošalji pozive); link vrijedi 30 dana', tko: 'Postojeći roditelj', fn: () => pozivMail() },
  { sk: 'Registracija roditelja', naziv: 'Dobro došli u SOKO (pozvani roditelj)', kada: 'Pozvani roditelj postavi lozinku', tko: 'Postojeći roditelj', fn: () => pozivDoMail() },
  { sk: 'Registracija roditelja', naziv: 'Podsjetnik: lozinka nije postavljena', kada: '3 dana nakon potvrde ili poziva (jednom)', tko: 'Roditelj', fn: () => podsjetnikMail(false) },
  { sk: 'Registracija igračice', naziv: 'Igračica želi vlastiti račun', kada: 'Mlađa igračica pošalje zahtjev; potvrđuje roditelj (rok 7 dana)', tko: 'Roditelj', fn: () => roditeljIgrMail(MAIL_IGR) },
  { sk: 'Registracija igračice', naziv: 'Zahtjev nije potvrđen', kada: 'Roditelj odbije zahtjev igračice', tko: 'Igračica', fn: () => igrOdbijenoMail(MAIL_IGR, false) },
  { sk: 'Registracija igračice', naziv: 'Zahtjev je istekao', kada: 'Roditelj ne odgovori u 7 dana', tko: 'Igračica', fn: () => igrOdbijenoMail(MAIL_IGR, true) },
  { sk: 'Račun i sigurnost', naziv: 'Zaboravljena lozinka', kada: 'Korisnik zatraži novu lozinku; link vrijedi 1 sat', tko: 'Vlasnik računa', fn: () => zaboravljenaMail() },
  { sk: 'Račun i sigurnost', naziv: 'Lozinka je promijenjena', kada: 'Nakon svake promjene lozinke', tko: 'Vlasnik računa', fn: () => lozPromijenjenaMail() },
  { sk: 'Račun i sigurnost', naziv: 'Pokušaj prijave (blokada)', kada: '5 pogrešnih lozinki zaredom', tko: 'Vlasnik računa', fn: () => blokadaMail() },
  { sk: 'Račun i sigurnost', naziv: 'Potvrdite novi e-mail', kada: 'Admin promijeni e-mail računa; link vrijedi 7 dana', tko: 'Nova adresa', fn: () => emailNoviMail('nova.adresa@example.com') },
  { sk: 'Račun i sigurnost', naziv: 'E-mail računa je promijenjen', kada: 'Admin promijeni e-mail računa', tko: 'Stara adresa', fn: () => emailStariMail('stara.adresa@example.com', 'nova.adresa@example.com') },
  { sk: 'Prijatelji kluba', naziv: 'Potvrdi svoj e-mail', kada: 'Odmah nakon registracije Fana; link vrijedi 24 sata', tko: 'Prijatelj kluba', fn: () => fanPotvrdaMail('Ivo', 'ivo.matic@example.com') },
  { sk: 'Prijatelji kluba', naziv: 'Hvala što nas pratiš', kada: 'Fan potvrdi e-mail', tko: 'Prijatelj kluba', fn: () => fanMail('Ivo') },
  { sk: 'Prijatelji kluba', naziv: 'Podsjetnik: potvrdi e-mail', kada: '3 dana nakon registracije bez potvrde (jednom)', tko: 'Prijatelj kluba', fn: () => fanPodsjetnikMail('Ivo', 'ivo.matic@example.com') },
  { sk: 'Prijatelji kluba', naziv: 'Registracija je istekla', kada: '7 dana bez potvrde; račun se briše', tko: 'Prijatelj kluba', fn: () => fanIstekloMail('Ivo') },
];
const mailPredmet = (h) => { const m = /Predmet:\s*([^<]*)/.exec(h); return m ? m[1].trim() : '—'; };
const mailSkupine = () => [...new Set(MAIL_PREDLOSCI.map((m) => m.sk))];
const mailChips = () => { const sel = state.mailSk || 'sve'; return `<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px">${['sve', ...mailSkupine()].map((g) => `<button type="button" class="chip-btn${sel === g ? ' on' : ''}" data-mailsk="${g}">${g === 'sve' ? 'Sve' : g} <span style="opacity:.6">${g === 'sve' ? MAIL_PREDLOSCI.length : MAIL_PREDLOSCI.filter((m) => m.sk === g).length}</span></button>`).join('')}</div>`; };
const mailovi_Tablica = () => mailChips() + pogled('klub-mailovi', { lepeza: false, samoTablica: true, lnaslov: 'E-mailovi', title: 'naziv', empty: 'Nema mailova.', rows: MAIL_PREDLOSCI.filter((m) => !state.mailSk || state.mailSk === 'sve' || m.sk === state.mailSk), lsub: (r) => r.tko,
  cols: [{ id: 'naziv', label: 'E-mail', val: (r) => r.naziv, html: (r) => `<b>${r.naziv}</b>` }, { id: 'sk', label: 'Skupina', val: (r) => r.sk, html: (r) => chip(r.sk, 'navy') },
    { id: 'tko', label: 'Primatelj', val: (r) => r.tko },
    { id: 'pred', label: 'Predmet', val: (r) => { try { return mailPredmet(r.fn()); } catch (x) { return '—'; } } },
    { id: 'pr', label: '', val: () => '', html: (r) => `<button type="button" class="btn ghost sm" data-mailpred="${MAIL_PREDLOSCI.indexOf(r)}">Pogledaj</button>` }] });
function klubScreen() {
  const t = state.klubTab || 'grupe', nov = { grupe: 'Nova trening grupa', momcadi: 'Nova momčad', treninzi: 'Novi termin treninga', dvorane: 'Nova dvorana', osoblje: 'Nova osoba', inventar: 'Nova stavka', protivnici: 'Novi klub', mailovi: 'Novi e-mail' }[t];
  const tijelo = t === 'lige' ? ligeTijelo() : t === 'protivnici' ? ADMIN.__protTijelo() : t === 'grupe' ? ADMIN.__grupeTijelo() : t === 'mailovi' ? mailovi_Tablica() : t === 'momcadi' ? momcadiTablica() : t === 'treninzi' ? treningTablica() : t === 'dvorane' ? pogled('klub-dvorane', { lepeza: false, samoTablica: true, lnaslov: 'Dvorane', title: 'naziv', empty: 'Nema dvorana.', lsub: (r) => r.vrsta, rows: DVORANE_KLUB.map((n) => ({ naziv: n, vrsta: /^OŠ/.test(n) ? 'Školska dvorana' : 'Klupska dvorana', adresa: '—', cijena: '—', kontakt: '—' })),
      cols: [{ id: 'naziv', label: 'Dvorana', val: (r) => r.naziv, html: (r) => `<b>${r.naziv}</b>` }, { id: 'vrsta', label: 'Vrsta', val: (r) => r.vrsta, html: (r) => chip(r.vrsta, 'navy') }, { id: 'adresa', label: 'Adresa', val: (r) => r.adresa },
        { id: 'cijena', label: 'Cijena najma / sat', val: (r) => r.cijena }, { id: 'kontakt', label: 'Kontakt dvorane', val: (r) => r.kontakt }] })
    : t === 'osoblje' ? pogled('klub-osoblje', { lepeza: false, samoTablica: true, lnaslov: 'Osoblje', title: 'ime', empty: 'Nema osoblja.', lav: (r) => `<span class="lep-ini">${ini(r.ime)}</span>`, lsub: (r) => r.uloga, lchip: (r) => chip(r.status, r.status === 'aktivan' ? 'ok' : 'warn'), rows: KLUB_OSOBLJE,
      cols: [{ id: 'ime', label: 'Ime', val: (r) => r.ime, html: (r) => `<div class="who"><span class="lep-ini sm">${ini(r.ime)}</span><b>${r.ime}</b></div>` }, { id: 'uloga', label: 'Funkcija u klubu', val: (r) => r.uloga }, { id: 'prava', label: 'Uloga u aplikaciji', val: (r) => (r.prava || []).join(', '), html: (r) => `<span class="osb-prava">${[['admin', 'Admin'], ['trener', 'Trener']].map(([k, l]) => `<label class="osb-ul ${(r.prava || []).includes(k) ? 'on' : ''}"><input type="checkbox" data-osbul="${KLUB_OSOBLJE.indexOf(r)}|${k}" ${(r.prava || []).includes(k) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</span>` }, { id: 'grupe', label: 'Trening grupe', val: (r) => r.grupe.join(', ') || '—', html: (r) => r.grupe.map((x) => chip(x, 'navy')).join(' ') || '—' },
        { id: 'momcadi', label: 'Momčadi', val: (r) => (r.momcadi || []).join(', ') || '—', html: (r) => (r.momcadi || []).map((id) => chip(MOMCADI.find((x) => x.id === id).naziv, 'warn')).join(' ') || '—' },
        { id: 'kontakt', label: 'Kontakt', val: (r) => r.kontakt }, { id: 'status', label: 'Status', val: (r) => r.status, html: (r) => chip(r.status, r.status === 'aktivan' ? 'ok' : 'warn') },
        { id: 'uredi', label: '', val: () => '', html: (r) => `<button type="button" class="icon-btn" data-osbed="${KLUB_OSOBLJE.indexOf(r)}" aria-label="Uredi grupe" title="Dodijeli grupe">${ic('edit', 18)}</button>` }] })
    : pogled('klub-inventar', { lepeza: false, samoTablica: true, lnaslov: 'Inventar', title: 'naziv', empty: 'Nema stavki.', rows: KLUB_INVENTAR, lsub: (r) => invUk(r) + ' kom ukupno', lchip: (r) => chip(...STANJE_INV[r.stanje]),
      cols: [{ id: 'naziv', label: 'Stavka', val: (r) => r.naziv, html: (r) => `<b>${r.naziv}</b>` }, { id: 'kat', label: 'Kategorija', val: (r) => r.kat, html: (r) => chip(r.kat, 'navy') },
        { id: 'uk', label: 'Ukupno u klubu', val: (r) => invUk(r), html: (r) => `<b class="inv-uk" data-invtot="${KLUB_INVENTAR.indexOf(r)}">${invUk(r)}</b> kom` },
        { id: 'stanje', label: 'Stanje', val: (r) => r.stanje, html: (r) => chip(...STANJE_INV[r.stanje]) },
        ...KLUB_PROSTORI.map((p) => ({ id: 'p_' + p, label: p.replace(/^OŠ /, ''), val: (r) => r.kol[p] || 0, html: (r) => `<input class="input inv-in" type="number" min="0" step="1" inputmode="numeric" value="${r.kol[p] || 0}" data-inv="${KLUB_INVENTAR.indexOf(r)}|${p}" aria-label="${p}">` }))] });
  return `<div class="page-head"><div><h1>Klub</h1><div class="sub">Grupe, raspored treninga, dvorane, osoblje, inventar, natjecanja, protivnici i e-mailovi</div></div><div class="grow"></div>${t === 'mailovi' ? '' : t === 'lige' ? `<button class="btn ghost" data-ligasnova>${ic('plus', 18)} Novo natjecanje</button><button class="btn" data-ligakolo style="margin-left:10px">${ic('plus', 18)} Dodaj kolo</button>` : `<button class="btn" ${t === 'inventar' ? 'data-invnova' : t === 'protivnici' ? 'data-protnovi' : `data-toast="${nov} — sljedeći korak"`}>${ic('plus', 18)} ${nov}</button>`}</div>
    ${tijelo}`;
}

function ligeTijelo() {
  const l = LIGE.find((x) => x.id === (state.ligaTab || LIGE[0].id)) || LIGE[0];
  return `<div class="baza-tabs" role="tablist">${LIGE.map((x) => `<button type="button" role="tab" class="${x.id === l.id ? 'on' : ''}" data-ligatab="${x.id}">${x.naziv}<span>${x.kola.length}</span></button>`).join('')}</div>
    ${pogled('klub-lige-' + l.id, { lepeza: false, samoTablica: true, lnaslov: 'Kola', title: 'k', attr: (k) => `data-strsheet="${l.id}-${k.k}"`, empty: 'Još nema kola. Dodaj prvo kolo.', rows: l.kola, lsub: (k) => k.prot,
      cols: [{ id: 'k', label: 'Kolo', val: (k) => k.k, html: (k) => `<b>${k.k}. kolo</b>` },
        { id: 'd', label: 'Datum', val: (k) => k.d, html: (k) => `${isoDan(k.d)}${jeVikend(k.d) ? '' : ' <span class="chip warn">nije vikend</span>'}` },
        { id: 'prot', label: 'Protivnik', val: (k) => k.prot, html: (k) => `<div class="who">${protLogo(k.prot)}<span><b>${k.prot}</b></span></div>` },
        { id: 'gost', label: 'Igra se', val: (k) => (k.gost ? 1 : 0), html: (k) => `${chip(k.gost ? 'Gostujemo' : 'Doma', k.gost ? '' : 'navy')}${k.zamjena ? ' ' + chip('Zamjena domaćinstva', 'warn') : ''}` },
        { id: 'term', label: 'Termin', val: (k) => (koloTermin(l.id, k) || {}).vr || '', html: (k) => { const t = koloTermin(l.id, k); return t ? `${t.vr} · ${t.dv}` : koloIduce(k) ? chip('Nije potvrđeno', 'warn') : '—'; } },
        { id: 'st', label: 'Rezultat', val: (k) => k.rez || '', html: (k) => `<span data-kolochip="${l.id}-${k.k}">${koloChip(k)}</span> <span data-strsum="${l.id}-${k.k}">${strChip(k)}</span>` },
        { id: 'akc', label: '', val: () => '', html: (k) => `<div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn ghost sm" data-koloedit="${l.id}-${k.k}" aria-label="Uredi kolo">${ic('edit', 16)}</button><button class="btn ghost sm" data-kolouk="${l.id}-${k.k}" aria-label="Ukloni kolo">${ic('trash', 16)}</button></div>` }] })}`;
}
const momcadiTablica = () => pogled('klub-momcadi', { lepeza: false, samoTablica: true, lnaslov: 'Momčadi', title: 'naziv', empty: 'Nema momčadi.', rows: MOMCADI, lsub: (m) => m.lige.join(', '),
  cols: [{ id: 'naziv', label: 'Momčad', val: (m) => m.naziv, html: (m) => `<b>${m.naziv}</b>` }, { id: 'lige', label: 'Natjecanja', val: (m) => m.lige.join(', '), html: (m) => m.lige.map((x) => chip(x, 'warn')).join(' ') },
    { id: 'god', label: `Smije igrati (sezona ${SEZONA_NAT})`, val: (m) => rasponTxt(m), html: (m) => rasponTxt(m) }, { id: 'n', label: 'Članica koje smiju', val: (m) => PLAYERS.filter((p) => smijeIgrati(p).includes(m)).length, html: (m) => chip(PLAYERS.filter((p) => smijeIgrati(p).includes(m)).length + ' članica', 'navy') },
    { id: 'tr', label: 'Treneri', val: (m) => KLUB_OSOBLJE.filter((o) => (o.momcadi || []).includes(m.id)).map((o) => o.ime).join(', ') || '—' }] });
// Baza (admin): jedna tablica s više tabova; svaki tab = jedna tablica u pravoj MySQL bazi
const FANOVI = [{ id: 1, ime: 'Ivo Matić', email: 'ivo.matic@example.com', dat: '12.11.2026.' }, { id: 2, ime: 'Baka Ruža', email: 'ruza.k@example.com', dat: '18.11.2026.' }, { id: 3, ime: 'Marko Perić', email: 'marko.peric@example.com', dat: '21.11.2026.' }];
const BAZA = [
  ['clanovi', 'Svi članovi', ['id', 'sifra_clana', 'ime_prezime', 'aktivna', 'godina_rodenja', 'trening_grupe', 'momcadi_smije', 'roditelj', 'clanarina', 'upisnina_placena', 'falcoini'], () => PLAYERS.map((p) => [p.id, p.sifra, p.ime, p.neaktivna ? 'ne' : 'da', p.god, p.grupe.join(', '), smijeIgrati(p).map((m) => m.naziv).join(', '), p.roditelj, { ok: 'plaćeno', due: 'dospjela', late: 'kasni' }[p.clanarina] || p.clanarina, upisPlacena(p) ? 'da' : 'ne', FALCOINI[p.id] ?? 0])],
  ['lijecnicki', 'Liječnički pregledi', ['id', 'igracica', 'datum_pregleda', 'naziv_datoteke', 'ucitao', 'ucitano', 'status'], () => LIJ_PREGLEDI.map((x, i) => [i + 1, x.ime, x.dat + '.', x.naziv, x.ucitao, x.ucitano + '.', { ceka: 'čeka potvrdu', ok: 'potvrđen', odb: 'odbijen' }[x.st]])],
  ['trening_grupe', 'Trening grupe', ['id', 'naziv', 'treneri', 'clanova', 'raspored'], () => GROUPS.map((g) => [g.id, g.ime, g.trener, g.cl, g.raspored])],
  ['momcadi', 'Momčadi', ['id', 'naziv', 'natjecanja', 'najstarije_godiste', 'najmlade_godiste'], () => MOMCADI.map((m) => [m.id, m.naziv, m.lige.join(', '), m.star ?? '', m.mlad ?? ''])],
  ['osoblje', 'Osoblje', ['ime_prezime', 'funkcija', 'uloga_admin', 'uloga_trener', 'trening_grupe', 'momcadi', 'status'], () => KLUB_OSOBLJE.map((o) => [o.ime, o.uloga, (o.prava || []).includes('admin') ? 'da' : 'ne', (o.prava || []).includes('trener') ? 'da' : 'ne', o.grupe.join(', '), (o.momcadi || []).map((id) => MOMCADI.find((m) => m.id === id).naziv).join(', '), o.status])],
  ['uplate', 'Uplate', ['datum', 'platitelj', 'opis', 'iznos_eur', 'status', 'clan'], () => UPLATE.map((u) => [u.dat, u.platitelj, u.opis, u.iznos, { ok: 'sparena', review: 'za pregled', none: 'nije članarina' }[u.st] || u.st, u.clan])],
  ['falcoini', 'Falcoini', ['datum', 'opis', 'iznos_flc'], () => FALCOIN_POVIJEST.map((f) => [f.dat, f.opis, f.iznos])],
  ['ormar', 'Ormar', ['id', 'naziv', 'kategorija', 'cijena_flc', 'zaliha_ukupno'], () => ORMAR.map((o) => [o.id, o.ime, o.kat, o.cijena, o.velicine.reduce((t, v) => t + (v.n || 0), 0)])],
  ['narudzbe', 'Narudžbe', ['datum', 'igracica', 'artikl', 'velicina', 'cijena', 'flc', 'gotovina', 'status'], () => NARUDZBE.map((n) => [n.dat, n.igr, n.artikl, n.velicina, n.cijena, n.f, n.gotovina, n.st])],
  ['novosti', 'Novosti', ['id', 'datum', 'naslov', 'oznaka', 'publika', 'procitalo', 'od'], () => NOVOSTI.map((n) => [n.id, n.dat, n.naslov, n.oznaka, n.grupa, n.citalo, n.od])],
  ['fanovi', 'Prijatelji kluba', ['id', 'ime', 'spol', 'email', 'registriran'], () => FANOVI.map((f) => [f.id, f.ime, f.spol || '—', f.email, f.dat])],
  ['zadaci', 'Tjedni zadaci', ['dan', 'naziv_zadatka', 'ponavljanje', 'za_koga'], () => POSLOVI.map((p) => [p.id, poslovDan(p), p.naziv, p.rep ? 'da' : 'ne', POSLOVI_ZA[p.za]])],
  ['izazovi', 'Tjedni izazovi', ['tjedan', 'publika', 'vrsta', 'naslov', 'nagrada_flc'], () => IZ_PUBLIKE.flatMap(([k, pl]) => (k === 'skole' ? IZ_PLAN_SKOLE : IZ_PLAN).map((z, i) => z && [IZ_TJEDNI[i][0], pl, z.vrsta, z.naslov, z.nagrada]).filter(Boolean))],
];
const poslSort = () => POSLOVI.slice().sort((a, b) => (a.rep ? a.dan : 7) - (b.rep ? b.dan : 7) || (a.d || '').localeCompare(b.d || '') || a.id - b.id);
const poslovTablica = (q) => `<div class="tbl-wrap"><table class="baza posl"><thead><tr><th>dan</th><th>naziv zadatka</th><th>ponavljanje</th><th>za koga</th><th></th></tr></thead><tbody>
  ${poslSort().filter((p) => !q || p.naziv.toLowerCase().includes(q)).map((p) => `<tr>
    <td>${p.rep ? `<select class="input" data-pz="dan" data-id="${p.id}">${DANI_PUNO.map((d, i) => `<option value="${i}" ${p.dan === i ? 'selected' : ''}>${d}</option>`).join('')}</select>` : `<input class="input" data-pz="d" data-id="${p.id}" value="${isoDat(p.d).replace(/\.$/, '')}" placeholder="dd.mm.gggg" inputmode="numeric" maxlength="10">`}</td>
    <td><input class="input" data-pz="naziv" data-id="${p.id}" value="${p.naziv.replace(/"/g, '&quot;')}"></td>
    <td><label class="aktiv-chk ${p.rep ? '' : 'off'}"><input type="checkbox" data-pz="rep" data-id="${p.id}" ${p.rep ? 'checked' : ''}><span>${p.rep ? 'svaki tjedan' : 'jednokratno'}</span></label></td>
    <td><select class="input" data-pz="za" data-id="${p.id}">${Object.entries(POSLOVI_ZA).map(([k, l]) => `<option value="${k}" ${p.za === k ? 'selected' : ''}>${l}</option>`).join('')}</select></td>
    <td><button type="button" class="icon-btn" data-pzdel="${p.id}" aria-label="Obriši">${ic('trash', 18)}</button></td></tr>`).join('') || '<tr><td colspan="5" class="meta">Nema zadataka.</td></tr>'}</tbody></table></div>
  <div class="meta" style="margin-top:8px">Zadaci se sami pojavljuju u Kalendaru (zelena točka, "Zadaci osoblja"): tjedni na odabrani dan svaki tjedan, jednokratni na upisani datum.</div>`;
const bazaVal = (v) => (typeof v === 'number' && !Number.isInteger(v) ? fmt(v) : v ?? '');
function bazaScreen() {
  const t = BAZA.find((x) => x[0] === (state.bazaTab || 'clanovi')) || BAZA[0], q = (state.bazaQ || '').toLowerCase();
  const rows = t[3]().filter((r) => !q || r.join(' ').toLowerCase().includes(q));
  return `<div class="page-head"><div><h1>Baza</h1><div class="sub">Sve tablice na jednom mjestu — svaki tab je jedna tablica u bazi</div></div><div class="grow"></div>
    <button class="btn ghost" data-bazacsv>${ic('file', 18)} Izvezi CSV</button><button class="btn" ${t[0] === 'zadaci' ? 'data-pznovi' : 'data-toast="Novi redak — sljedeći korak"'}>${ic('plus', 18)} Novi redak</button></div>
    <div class="baza-bar"><input class="input" id="bazaQ" placeholder="Traži u tablici ${t[1]}…" value="${state.bazaQ || ''}"><span class="meta">${rows.length} redaka · tablica <b>${t[0]}</b></span></div>
    ${t[0] === 'zadaci' ? poslovTablica(q) : pogled('baza-' + t[0], { lepeza: false, cols: t[2].map((c, ci) => ({ id: c, label: c.replace(/_/g, ' '), val: (r) => r[ci], ...(c === 'naziv_datoteke' ? { html: (r) => `<a href="#" class="lij-link" data-lijopen="${r[0] - 1}" title="Otvori sliku">${r[ci]}</a>` } : {}), ...(c === 'aktivna' ? { html: (r) => `<label class="aktiv-chk ${r[ci] === 'da' ? '' : 'off'}"><input type="checkbox" data-aktivna="${r[0]}" ${r[ci] === 'da' ? 'checked' : ''}><span>${r[ci] === 'da' ? 'aktivna' : 'neaktivna'}</span></label>` } : {}) })), rows, lnaslov: t[1], title: t[2][t[2][0] === 'id' ? 1 : 0], empty: 'Nema redaka.' })}`;
}
/* Nove registracije (javni obrazac) stoje na vrhu Članova dok ne budu potvrđene; nakon potvrde nestaju i članica je u tablici */
const regTraka = () => {
  const l = prijave.filter((p) => p.status === 'ceka');
  if (!l.length) return '';
  return `<div class="reg-traka"><div class="row spread"><b>Nove registracije <span class="chip warn">${l.length}</span></b><button class="btn ghost sm" data-go="prijava-forma">Otvori javni obrazac</button></div>
    <div class="reg-list">${l.map((p) => `<button type="button" class="reg-kartica" data-open="${p.id}">${av(p, 'sm')}<div class="grow"><b>${p.ime} ${p.prezime}</b><small>${p.grupa} · ${p.rod.slice(0, 4)}. · ${p.dat}</small></div>${p.tip === 'r2' ? chip('Drugi roditelj', 'warn') : p.postojeci ? chip('Postojeći roditelj', 'warn') : p.tip === 'igr' ? chip(p.mlada ? 'Igračica · roditelj potvrdio' : 'Igračica 18+', 'warn') : p.dup ? chip('Moguća dvostruka', 'danger') : ''}<span class="meta">Pregledaj ›</span></button>`).join('')}</div></div>`;
};
/* generička naslovnica novosti (po oznaci) — kasnije se može zamijeniti pravom fotografijom */
const NOV_SLIKA = { 'Važno': 'termin', 'Klub': 'fotografiranje', 'Trening': 'trening', 'Članarina': 'clanarina', 'Škola košarke': 'skola', 'Anketa': 'anketa', 'Rezultat': 'rezultat' }; // izvor: migracija/novosti_naslovnice.py
/* Naslovnica automatskog rezultata (14.12.): emblem Falconsa · rezultat · logotip protivnika (inicijali dok ga nema), složeno kao SVG i ugrađeno u sliku; mijenja se sama pri ispravku rezultata ili novom logotipu */
let EMBLEM_DATA = '';
fetch(EMBLEM).then((r) => r.text()).then((t) => { EMBLEM_DATA = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(t))); setTimeout(() => { try { render(); } catch (e) {} }, 0); }).catch(() => {});
const rezXml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const rezSlikaCache = {};
function rezSlika(z, sredina) {
  const pr = PROTIVNICI.find((x) => x.naziv === z.prot), logo = pr && pr.logo, boja = z.ishod === 'Pobjeda' ? '#3FA66B' : z.ishod === 'Poraz' ? '#C04848' : '#B4C0CC';
  const kljuc = [z.nasi, z.njihovi, z.prot, z.ishod, z.liga, z.kolo, logo ? logo.length + logo.slice(-24) : '', EMBLEM_DATA ? 1 : 0, sredina ? 'c' : ''].join('|');
  if (rezSlikaCache[kljuc]) return rezSlikaCache[kljuc];
  const ini = z.prot.split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 3).toUpperCase(), nm = z.prot.length > 16 ? 19 : z.prot.length > 12 ? 22 : 26;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1280 720"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f1838"/><stop offset="1" stop-color="#26376f"/></linearGradient></defs>
<rect width="1280" height="720" fill="url(#b)"/><rect y="700" width="1280" height="20" fill="${boja}"/><g transform="translate(${sredina ? -192 : 0} 0)">
<text x="820" y="255" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="800" font-size="30" letter-spacing="9" fill="${boja}">${rezXml(z.ishod.toUpperCase())}</text>
<text x="820" y="370" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="900" font-size="100" fill="#fff">${z.gost ? +z.njihovi : +z.nasi} : ${z.gost ? +z.nasi : +z.njihovi}</text>
<text x="820" y="425" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="600" font-size="26" fill="#B4C0CC">${rezXml(z.liga)} · ${z.kolo}. kolo</text>
<g transform="translate(${z.gost ? 625 : 0} 0)"><circle cx="520" cy="340" r="95" fill="#fff"/>${EMBLEM_DATA ? `<image x="440" y="260" width="160" height="160" preserveAspectRatio="xMidYMid meet" xlink:href="${EMBLEM_DATA}" href="${EMBLEM_DATA}"/>` : ''}<text x="520" y="487" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="800" font-size="26" fill="#fff">ŽKK FALCONS</text></g>
<g transform="translate(${z.gost ? -625 : 0} 0)"><circle cx="1145" cy="340" r="95" fill="#fff"/>${logo ? `<image x="1073" y="268" width="144" height="144" preserveAspectRatio="xMidYMid meet" xlink:href="${logo}" href="${logo}"/>` : `<text x="1145" y="372" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="900" font-size="72" fill="#182454">${rezXml(ini)}</text>`}<text x="1145" y="487" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="800" font-size="${nm}" fill="#fff">${rezXml(z.prot.toUpperCase())}</text></g></g></svg>`;
  return (rezSlikaCache[kljuc] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}
// sredina = otvorena objava (naslovnica centrirana); na kartici u popisu sadržaj je pomaknut udesno jer se topi u bijelu podlogu
const novostSlika = (n, sredina) => n.foto || (n.rez ? rezSlika(n.rez, sredina) : `assets/novosti/${NOV_SLIKA[n.oznaka] || 'fotografiranje'}${sredina ? '-c' : ''}.svg`);
const NOV_FOTO_INFO = 'Preporučeno 1280 × 720 px (omjer 16:9), JPG ili PNG. Fotografija se sama izreže na taj omjer i smanji na 1280 × 720 px.';
// učitava sliku, izreže na 16:9 i smanji na 1280×720 (JPEG); cb(dataUrl, izvornaŠirina, izvornaVisina)
function novFotoObradi(file, cb) { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => {
  const W = 1280, H = 720, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  cb(c.toDataURL('image/jpeg', 0.82), im.width, im.height); }; im.src = r.result; }; r.readAsDataURL(file); }
const novostCover = (n) => `<div class="nov-cover"><img src="${novostSlika(n, true)}" alt=""></div>`;
const novostKartica = (n) => `<button type="button" class="card news nov-adm ${n.draft ? 'nov-draft' : ''}" data-novotv="${n.id}">${n.auto ? '' : `<span class="nov-dup" role="button" tabindex="0" title="Dupliciraj kao skicu" aria-label="Dupliciraj kao skicu" data-novdup="${n.id}">${ic('copy', 16)}</span>`}<span class="nov-dup nov-del ${n.auto ? 'first' : ''}" role="button" tabindex="0" title="Obriši objavu" aria-label="Obriši objavu" data-novbrisi="${n.id}">${ic('trash', 16)}</span><div class="news-img"><img src="${novostSlika(n)}" alt=""></div>
  <div class="news-info"><div class="row" style="gap:8px">${n.draft ? chip('Skica', 'warn') : ''}${n.pin ? `<span class="pin">${ic('pin', 14)}</span>` : ''}${chip(n.oznaka, OZNAKE[n.oznaka] || 'navy')}${n.grupa !== 'Svi' && novGrupaOpis(n.grupa).slice(0, 4).toLowerCase() !== String(n.oznaka).slice(0, 4).toLowerCase() ? chip(novGrupaOpis(n.grupa)) : ''}</div>
  <h3>${n.naslov}</h3>${novPodn(n)}<span class="meta">${n.dat} · ${novPublika(n)}</span>
  <div class="nov-read"><i style="width:${n.od ? Math.round((n.anketa ? anketaOdg(n) : n.citalo) / n.od * 100) : 0}%"></i></div><small>${n.draft ? 'Skica · još nije objavljeno, nitko je ne vidi' : n.anketa ? `Anketa · odgovorilo ${anketaOdg(n)} / ${n.od}` : n.citalo ? `Pročitalo ${n.citalo} / ${n.od}` : 'Još nitko nije pročitao'}</small></div></button>`;

const ADMIN = {
  baza: () => bazaScreen(),
  lige: () => { state.klubTab = 'lige'; return klubScreen(); },
  klub: () => klubScreen(),
  protivnici: () => { state.klubTab = 'protivnici'; return klubScreen(); },
  __protTijelo: () => pogled('klub-protivnici', { lepeza: false, samoTablica: true, lnaslov: 'Klubovi', title: 'naziv', empty: 'Nema klubova.', rows: PROTIVNICI, lsub: (k) => k.grad,
    cols: [{ id: 'naziv', label: 'Klub', val: (k) => k.naziv, html: (k) => `<div class="who">${protLogo(k.naziv, 'lg')}<b>${k.naziv}</b></div>` }, { id: 'grad', label: 'Grad', val: (k) => k.grad },
      ...[0, 1, 2].map((i) => ({ id: 'dv' + i, label: 'Dvorana ' + (i + 1), val: (k) => (k.dvorane && k.dvorane[i]) || '', html: (k) => `<input class="input" data-protdv="${k.id}-${i}" placeholder="Dvorana ${i + 1}" value="${(k.dvorane && k.dvorane[i]) || ''}" style="min-width:140px">` })),
      { id: 'logo', label: 'Logotip', val: (k) => (k.logo ? 1 : 0), html: (k) => `<div class="row" style="gap:6px"><label class="btn ghost sm">${ic('upload', 16)} ${k.logo ? 'Promijeni' : 'Učitaj'}<input type="file" accept="image/*" hidden data-protlogo="${k.id}"></label>${k.logo ? `<button class="btn ghost sm" data-protukloni="${k.id}">Ukloni</button>` : ''}</div>` }] }),
  prijave: () => ADMIN.clanovi(),
  pregled: () => `<div class="page-head"><div><h1>Pregled</h1><div class="sub">Utorak, 24. studenoga 2026.</div></div><div class="grow"></div><button class="btn ghost sm proto-only" data-simsve>Prototip: simuliraj sve obavijesti</button></div>${lijAlert()}${dgIzmjeneAlert()}${izazovPodsjetnik()}${pregledAkcije()}
    <div class="stats">
      <div class="stat"><div class="lbl">Ukupno članova</div><div class="val">${PLAYERS.length} ${trendStr(PLAYERS.length, PLAYERS.length - 1, 10, 3, 'Ukupno članova')}</div><div class="hint">${PLAYERS.filter((p) => !p.neaktivna).length} aktivnih</div></div>
      <div class="stat silver"><div class="lbl">Dolaznost (tjedan)</div><div class="val">84% ${trendStr(84, 82, 5, 2, 'Dolaznost')}</div><div class="hint">prosjek svih grupa</div></div>
      <div class="stat ${PLAYERS.some((p) => p.clanarina === 'late') ? 'red' : 'gold'}"><div class="lbl">Dugovanja</div><div class="val">${PLAYERS.filter((p) => p.clanarina === 'late').length}</div><div class="hint">${fmt(PLAYERS.filter((p) => p.clanarina === 'late').reduce((z, p) => z + 2 * uplIznosP(p), 0))} € ukupno</div></div>
      <div class="stat ${lijIstek().isteklo.length ? 'red' : 'gold'} stat-btn" data-lijist role="button" tabindex="0"><div class="lbl">Liječnički ističu (${LIJ_DANI} dana)</div><div class="val">${lijIstek().uskoro.length}</div><div class="hint">${lijIstek().isteklo.length ? lijIstek().isteklo.length + ' već isteklo · ' : ''}klikni za popis</div></div></div>
    <div class="grid-2">
      <div class="card"><h3 style="margin-bottom:16px">Današnji treninzi</h3><div class="list">${TRENINZI[TODAY].map((t) => trenRow(t, chip('trener: ' + GROUPS.find((g) => g.ime === t.g).trener.split(' ')[0], ''))).join('')}</div></div>
      ${utkZaPotvrdu()}</div>`,
  clanovi: () => `<div class="page-head"><div><h1>Aktivni članovi</h1><div class="sub">${PLAYERS.filter((p) => !p.neaktivna).length} aktivnih · neaktivne i svi ostali podaci su u Bazi → Svi članovi</div></div><div class="grow"></div>
      <button class="btn ghost" data-pozivi>Pošalji pozive</button>
      <button class="btn" data-toast="Obrazac za novu članicu — sljedeći korak">${ic('plus', 18)} Nova članica</button></div>
    ${regTraka()}
    <div class="toolbar"><label class="search">${ic('search', 18)}<input id="q" placeholder="Pretraži…" value="${state.clQ || ''}"></label><div class="cl-legenda" style="margin-left:auto"><span><i class="ck ok"></i> Plaćeno</span><span><i class="ck open"></i> Čeka uplatu</span><span><i class="ck late"></i> Dugovanje</span><span><i class="ck fut"></i> Još nije</span></div></div>
    ${pogled('clanovi', { lepeza: false, bezPrikaza: true, lnaslov: 'Igračice', lav: (p) => av(p, 'sm'), lsub: (p) => p.grupe.join(' · ') + ' · ' + p.god + '.', lchip: (p) => clan(p.clanarina), title: 'ime', attr: (p) => `data-profil="${p.id}"`, empty: 'Nema članica za ovaj filter.',
      rows: PLAYERS.filter((p) => !p.neaktivna && [p.ime, p.sifra, p.god, matMomcad(p), (p.grupe || []).join(' ')].join(' ').toLowerCase().includes((state.clQ || '').trim().toLowerCase())),
      cols: [{ id: 'sifra', label: 'Šifra', val: (p) => p.sifra, html: (p) => `<span class="meta">${p.sifra}</span>` }, { id: 'ime', label: 'Ime', val: (p) => p.ime, html: (p) => `<div class="who">${av(p, 'sm')}${p.ime}</div>` }, { id: 'god', label: 'Godište', val: (p) => p.god, html: (p) => `${p.god}.` },
        { id: 'grupe', label: 'Trening grupa', val: (p) => p.grupe.join(', '), html: (p) => p.grupe.map((x) => chip(grupaLabel(x), 'navy')).join(' ') }, { id: 'momcad', label: 'Momčad', val: (p) => matMomcad(p), html: (p) => matMomcad(p) === '—' ? '—' : chip(matMomcad(p), 'navy') }, { id: 'dug', label: 'Stanje dugovanja', val: (p) => clDug(p), html: (p) => clDug(p) > 0 ? `<b style="color:#C04848">${fmt(clDug(p))} €</b>` : '<span class="meta">0,00 €</span>' },
        { id: 'clan', label: 'Članarina', th: clKockeZagl(), val: (p) => CLANARINA[p.clanarina].label, html: (p) => clKocke(p) }] })}`,
  profil: () => adminProfil(profilIgr()),
  zadatak: () => `<div class="page-head"><div><h1>Tjedni izazovi</h1><div class="sub">Planiranje izazova i odobravanje videa i fotografija</div></div></div>${izazovPodsjetnik()}
    <div class="pf-grid">
      <div class="card pf-sec"><h4>Planer tjednih izazova</h4>
        <div class="plan-list">${IZ_TJEDNI.map(([t], i) => { const z = izPlan()[i]; return `<div class="plan-row ${state.izTjedan === i ? 'sel' : ''} ${i === 0 ? 'now' : ''}"><div class="plan-wk"><b>${t}</b><span>${i === 0 ? 'ovaj tjedan' : i === 1 ? 'idući tjedan' : ''}</span></div>
          <div class="grow">${z ? `<b>${z.naslov}</b><div class="meta">${z.vrsta === 'dolasci' ? `Dolasci na ${z.cilj} treninga` : VRSTE_ZADATKA[z.vrsta]} ${i === 0 && z.prikljuci && state.izPubl !== 'skole' ? ` · priključeno ${9 + (state.izPrikl ? 1 : 0)} igračica` : ''}</div>` : '<span class="meta">Nije planirano</span>'}</div>
          ${z ? `<span class="plan-rew">${fc(z.nagrada, 14)}</span>` : ''}${z ? chip(i === 0 ? 'aktivan' : 'planirano', i === 0 ? 'ok' : 'navy') : (i === 1 ? chip('treba objaviti', 'warn') : '')}
          <button class="btn ghost sm" data-izuredi="${i}">${z ? 'Uredi' : 'Dodaj'}</button></div>`; }).join('')}</div>
        ${(() => { const i = state.izTjedan; if (i === undefined || i === null) return '<div class="meta" style="margin-top:10px">Odaberi tjedan za planiranje (Dodaj / Uredi).</div>'; const z = izPlan()[i] || { vrsta: 'dolasci', naslov: '', opis: '', cilj: 3 };
          return `<div class="plan-form"><h4 style="margin:0">Tjedan ${IZ_TJEDNI[i][0]} · ${state.izPubl === 'skole' ? 'Škole košarke' : 'Selekcija'}</h4>
        <div class="field"><label>Vrsta</label><select class="input" id="izVrsta"><option value="dolasci" ${z.vrsta === 'dolasci' ? 'selected' : ''}>Dolasci na treninge</option><option value="video" ${z.vrsta === 'video' ? 'selected' : ''}>Video izazov (igračica šalje video)</option><option value="foto" ${z.vrsta === 'foto' ? 'selected' : ''}>Fotografija (igračica šalje fotografiju)</option></select></div>
        <div class="field"><label>Naslov</label><input class="input" id="izNaslov" value="${z.naslov}" placeholder="npr. Snimi kako zabijaš tricu"></div>
        <div class="field"><label>Opis izazova</label><input class="input" id="izOpis" value="${z.opis}"></div>
        <div class="field"><label>Broj treninga (za dolaske)</label><input class="input" id="izCilj" type="number" min="1" max="7" value="${z.cilj}"></div>
        <div class="field"><label>Nagrada za ovaj izazov (FLC)</label><input class="input" id="izNagrada" type="number" min="0" step="0.01" inputmode="decimal" value="${(z.nagrada ?? 3).toFixed(2)}"></div>
        <label class="izsame"><input type="checkbox" id="izObje"> <span>Isti izazov za <b>Selekciju i Škole košarke</b> (spremi u oba plana)</span></label>
        <div class="meta">Nagrada se upisuje za svaki izazov posebno. Izazov se otkriva priključenim igračicama u <b>ponedjeljak u 00:01</b> i traje do <b>nedjelje u 12:00</b>. Priključivanje se otvara u nedjelju u 12:01 (prije otkrivanja novog izazova).</div>
        <div class="row" style="gap:10px"><button class="btn grow" data-izspremi="${i}">Spremi izazov</button>${izPlan()[i] && i > 0 ? `<button class="btn ghost" data-izbrisi="${i}">Obriši</button>` : ''}</div></div>`; })()}</div>
      <div class="card pf-sec"><h4>Predani radovi (video i fotografije)</h4>${radoviMape()}</div>
    </div>`,
  falcoini: () => `<div class="page-head"><div><h1>${SEKCIJA_FALCOIN}</h1><div class="sub">Pravila bodovanja i ljestvica</div></div></div>
    <div class="pf-grid pf-3">
      <div class="card pf-sec"><h4>Pravila bodovanja</h4>${FALCOIN_PRAVILA.map((r) => `<div class="pf-kv"><span>${r.label}</span><span class="row" style="gap:8px">${coinSvg(18)}<input class="input fc-in" type="number" min="0" step="0.01" inputmode="decimal" value="${r.iznos.toFixed(2)}" data-rule="${r.k}">${r.vlastito ? `<button class="btn ghost sm xbtn" data-pravilobrisi="${r.k}" aria-label="Obriši pravilo">${ic('x', 16)}</button>` : ''}</span></div>`).join('')}
        <div class="row" style="gap:10px"><button class="btn ghost" data-toast="Pravila spremljena (prototip)">Spremi pravila</button><button class="btn ghost" data-pravilonovo>${ic('plus', 16)} Novo pravilo</button></div></div>
      <div class="card pf-sec"><h4>Ljestvica sezone</h4>${PLAYERS.slice().sort((a, b) => FALCOINI[b.id] - FALCOINI[a.id]).slice(0, 6).map((p, i) => `<div class="pf-kv"><span class="row" style="gap:10px"><b style="width:18px;color:var(--muted)">${i + 1}.</b>${av(p, 'sm')}<span style="color:var(--text)">${p.ime}</span></span>${fc(FALCOINI[p.id])}</div>`).join('')}</div>
      <div class="card pf-sec"><h4>Ručno dodjeljivanje</h4>
        <div class="field"><label>Igračica</label><select class="input" id="fcWho">${PLAYERS.map((p) => `<option value="${p.id}">${p.ime}</option>`).join('')}</select></div>
        <div class="two"><div class="field"><label>Razlog</label><input class="input" id="fcWhy" placeholder="npr. pomoć na turniru"></div><div class="field"><label>Iznos</label><input class="input" id="fcAmt" type="number" min="0" step="0.01" inputmode="decimal" value="1.50"></div></div>
        <div class="row" style="gap:10px"><button class="btn grow" data-fcgive="1">Dodijeli</button><button class="btn ghost grow" data-fcgive="-1">Oduzmi</button></div>
        <small class="err" id="fcErr" style="color:var(--navy)">${(() => { const m = state.fcMsg || ''; state.fcMsg = ''; return m; })()}</small></div>
      <div class="card pf-sec"><h4>Dolasci na događaje (QR)</h4>${(() => { const l = QR_DOGADAJI; return l.length ? l.map((d, i) => `<div style="margin-bottom:14px"><div class="row spread"><b>${d.naziv}</b><span class="meta">${d.dat} · skenirano ${d.ids.length}</span></div>
          <div class="row" style="flex-wrap:wrap;gap:6px;margin:8px 0">${d.ids.map((id) => `<span class="chip">${(PLAYERS.find((p) => p.id === id) || { ime: '?' }).ime}</span>`).join('')}</div>
          ${d.dodijeljeno === null ? `<div class="row" style="gap:8px">${coinSvg(18)}<input class="input fc-in" type="number" min="0" step="0.01" inputmode="decimal" value="0.50" id="dogAmt${i}"><button class="btn sm" data-dogdodijeli="${i}">Dodijeli svima</button></div>` : `<div class="meta">Dodijeljeno ${fmt(d.dodijeljeno)} ${FLC} svakoj od ${d.ids.length} igračica.</div>`}</div>`).join('') : '<div class="meta">Još nema skeniranih događaja.</div>'; })()}
        <div class="meta" style="line-height:1.6">Trener pri izradi QR-a izabere "Događaj" i upiše naziv. Sustav ne dodjeljuje bodove sam; ovdje vidiš tko je skenirao i sam upišeš iznos.</div></div>
      <div class="card pf-sec"><h4>Kako se bilježi dolazak</h4>
        <div class="meta" style="line-height:1.6">Dolazak na trening trener bilježi u Dolascima i bodovi se dodjeljuju sami. QR kod služi samo za seniorsku utakmicu i događaje: trener ga otvori u svojoj aplikaciji, igračice ga skeniraju u svojoj, a bodove po terminu dobiju jednom.</div>
        <div class="meta" style="line-height:1.6;margin-top:8px"><b>Tjedni i mjesečni bonus dodjeljuju se sami:</b> na kraju tjedna (nedjelja) odnosno mjeseca sustav provjeri izostanke i svakoj igračici bez izostanka upiše bonus; po razdoblju samo jednom. Svaki izostanak prekida niz, i kraći i dulji, pa i opravdani.</div>
        <div class="row proto-only" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn ghost sm proto-only" data-bonus="tjedan">Prototip: zaključi tjedan</button><button class="btn ghost sm proto-only" data-bonus="mjesec">Prototip: zaključi mjesec</button></div></div>
    </div>`,
  ormar: () => `<div class="page-head"><div><h1>Webshop</h1><div class="sub">Artikli za zamjenu i narudžbe</div></div><div class="grow"></div>
      <button class="btn" data-toast="Novi artikl — sljedeći korak">${ic('plus', 18)} Novi artikl</button></div>
    <div class="card row spread" style="margin-bottom:12px;padding:12px 18px"><div><h3>Za naplatiti gotovinom</h3><div class="meta">${NARUDZBE.filter(ordNaplatiti).length} ${brG(NARUDZBE.filter(ordNaplatiti).length, 'narudžba čeka', 'narudžbe čekaju', 'narudžbi čeka')} naplatu doplate</div></div>
      <b style="font-size:var(--fs-xl);font-weight:900">${fmt(NARUDZBE.filter(ordNaplatiti).reduce((s, n) => s + n.gotovina, 0))} €</b></div>
    <div class="baza-tabs" style="margin-bottom:10px"><button type="button" class="${state.ormTab === 'artikli' ? '' : 'on'}" data-ormtab="narudzbe">Narudžbe</button><button type="button" class="${state.ormTab === 'artikli' ? 'on' : ''}" data-ormtab="artikli">Artikli</button></div>
    ${state.ormTab === 'artikli' ? '' : pogled('ormar-narudzbe', { lepeza: false, lnaslov: 'Narudžbe', title: 'igr', empty: 'Nema narudžbi.', rows: NARUDZBE.map((n, i) => ({ n, i })).filter(({ n }) => n.st !== 'čeka roditelja' && n.st !== 'čeka djevojčicu' && n.st !== 'odbijeno'),
      lsub: ({ n }) => n.artikl + ' · ' + n.velicina, lchip: ({ n }) => ordChip(n),
      cols: [{ id: 'igr', label: 'Igračica', val: ({ n }) => n.igr, html: ({ n }) => `<b>${n.igr}</b>${n.izvor === 'fan' ? '<div class="meta">Prijatelj kluba — naplatiti gotovinom</div>' : ''}${n.izvor === 'roditelj' ? '<div class="meta">Iznenađenje roditelja — ne najavljivati</div>' : ''}` },
        { id: 'artikl', label: 'Artikl', val: ({ n }) => n.artikl, html: ({ n }) => ordStavke(n).map((x) => `<div style="line-height:1.3">${x.artikl} <span class="meta">· ${x.velicina}${x.pre ? ' · predbilježba' : ''}</span>${x.izdano ? ' ' + chip('Izdano', 'ok') : ''}</div>`).join('') },
        { id: 'f', label: 'Falcoini', val: ({ n }) => n.f, html: ({ n }) => fc(n.f) }, { id: 'got', label: 'Gotovina', val: ({ n }) => n.gotovina, html: ({ n }) => (n.gotovina > 0 ? `<b>${fmt(n.gotovina)} €</b>` : '—') },
        { id: 'dat', label: 'Datum', val: ({ n }) => n.dat }, { id: 'st', label: 'Status', val: ({ n }) => n.st, html: ({ n, i }) => `<button class="btn ghost sm" data-ordopen="${i}" style="padding:2px 4px;border:0" title="Promijeni status">${ordChip(n)}</button>` }] })}
    ${state.ormTab !== 'artikli' ? '' : pogled('ormar-artikli', { lepeza: false, lnaslov: 'Artikli', title: 'ime', empty: 'Nema artikala.', rows: ORMAR, lav: (a) => itemTile(a, 'sm'), lsub: (a) => fmt(a.cijena) + ' FLC · ' + (zaliha(a) ? zaliha(a) + ' kom' : 'predbilježba'),
      cols: [{ id: 'ime', label: 'Artikl', val: (a) => a.ime, html: (a) => `<div class="who">${itemTile(a, 'sm')}<span>${a.ime}</span></div>` }, { id: 'kat', label: 'Kategorija', val: (a) => a.kat, html: (a) => chip(a.kat, 'navy') },
        { id: 'cij', label: 'Cijena (FLC = €)', val: (a) => a.cijena, html: (a) => cijenaHtml(a) }, { id: 'zal', label: 'Zaliha', val: (a) => zaliha(a), html: (a) => `${zaliha(a) ? `${zaliha(a)} kom` : '—'}${imaPre(a) ? ` ${chip('predbilježba', 'warn')}` : ''}` }] })}`,
  novosti: () => `<div class="page-head"><div><h1>Novosti</h1><div class="sub">Objave za roditelje, igračice i trenere</div></div><div class="grow"></div>
      <button class="btn ghost" data-newpoll>${ic('plus', 18)} Nova anketa</button><button class="btn" data-newpost style="margin-left:10px">${ic('plus', 18)} Nova objava</button></div>
    <div class="nov-gal">${NOVOSTI.slice().sort((a, b) => (b.draft ? 2 : b.pin ? 1 : 0) - (a.draft ? 2 : a.pin ? 1 : 0)).map(novostKartica).join('') || '<div class="meta">Nema objava.</div>'}</div>`,
  grupe: () => { state.klubTab = 'grupe'; return klubScreen(); },
  __grupeTijelo: () => `${pogled('grupe', { lepeza: false, samoTablica: true, lnaslov: 'Trening grupe', title: 'ime', empty: 'Nema trening grupa.', rows: GROUPS, lsub: (g) => g.trener + ' · ' + g.cl + ' članica', lchip: (g) => chip(g.raspored, ''),
      cols: [{ id: 'ime', label: 'Trening grupa', val: (g) => g.ime, html: (g) => `<b>${grupaLabel(g.ime)}</b>` }, { id: 'trener', label: 'Trener', val: (g) => g.trener }, { id: 'cl', label: 'Članica', val: (g) => g.cl, html: (g) => chip(g.cl + ' članica', 'navy') }, { id: 'rasp', label: 'Raspored', val: (g) => g.raspored }, { id: 'clnr', label: 'Članarina (€ / mjesec)', val: (g) => grIznos(g.ime), html: (g) => `<span class="row" style="gap:6px;align-items:center"><input class="upl-iz" data-grizn="${g.ime}" value="${fmt(grIznos(g.ime))}" inputmode="decimal"> €</span>` }] })}`,
  raspored: () => adminKalendar(),
  chat: () => { state.chatNepA = 0; return `<div class="page-head"><div><h1>Chat</h1><div class="sub">${chatHead()}</div></div></div><div class="card fill chat-adm">${chatHtml()}</div>`; },
  dokumenti: () => { if (state.dok) return dokEditor(state.dok); return `<div class="page-head"><div><h1>Izrada dokumenta</h1><div class="sub">Dokumenti koje klub izrađuje i šalje igračicama i roditeljima</div></div></div>
    <div class="card"><div class="row" style="gap:12px;align-items:flex-start">${ic('file', 24)}<div><b>Potvrda o članstvu</b><div class="meta">Izrađuje se automatski za sve članice; roditelj je preuzima u Dokumentima. Ne treba je ručno izrađivati.</div></div></div></div>
    <div class="card" style="margin-top:12px"><div class="row spread"><div class="row" style="gap:12px;align-items:flex-start">${ic('file', 24)}<div><b>Ispričnica</b><div class="meta">Ispričnica za školu: učenica, datum izostanka i razlog.</div></div></div><button class="btn sm" data-dokotvori="ispricnica">Izradi</button></div></div>
    <div class="card" style="margin-top:12px"><div class="row spread"><div><b>Memorandum kluba</b><div class="meta">Svi dokumenti koje klub izrađuje idu na memorandumu (logo, naziv i #zbognjih gore, podaci kluba dolje).</div></div><button class="btn ghost sm" data-memoprev>Pogledaj predložak</button></div></div>
    ${DOK_POSLANI.length ? `<h3 style="margin:18px 0 8px">Poslano</h3><div class="card">${DOK_POSLANI.slice().reverse().map((x) => `<div class="lij-row"><div class="grow"><b>${x.naziv}</b><div class="meta">Poslano ${x.dan} · roditelj je vidi ${dokOstalo(x) > 0 ? 'još ' + dokOstalo(x) + ' d' : '— rok od 7 dana je istekao'}</div></div>${chip(dokOstalo(x) > 0 ? 'Poslano' : 'Isteklo', dokOstalo(x) > 0 ? 'ok' : '')}</div>`).join('')}</div>` : ''}`; },
  clanarine: () => { const t = state.clTab || 'pregled', nazivi = { pregled: ['Pregled članarina', 'Sve izrađene i poslane članarine sa statusom (status po mjesecima je u Aktivnim članovima)'], uplate: ['Izvodi', 'Uvezeni Erste izvodi po broju izvoda'], izrada: ['Izrada članarina', 'Uplatnice za mjesec: odabir članica, preuzimanje i slanje roditeljima'], dugovanja: ['Dugovanja', 'Tko kasni s članarinom i koliko'], postavke: ['Postavke članarina', 'Automatsko slanje uplatnica i dugovanja'] }[t];
    return `<div class="page-head"><div><h1>${nazivi[0]}</h1><div class="sub">${nazivi[1]}</div></div></div>` + (t === 'izrada' ? uplAdmin() : t === 'uplate' ? `<div class="cl-up">${clanUplate()}</div>` : t === 'dugovanja' ? dugovanjaAdmin() : t === 'postavke' ? uplAuto() : clanPregled()); },
};

/* ---------- usmjeravanje i prikaz ---------- */
const ROLES = [['start', 'Početna'], ['prijava', 'Javna prijava'], ['trener', 'Trener'], ['roditelj', 'Roditelj'], ['igracica', 'Igračica'], ['seniorka', 'Seniorka'], ['fan', 'Prijatelj kluba'], ['admin', 'Admin (desktop)']];
const SKRIVENO = ['start', 'prijava', 'roditelj', 'igracica']; // gotovo (13.12.): Početna i Javna prijava skrivene iz prototipne trake; ekrani i kod ostaju (odjava, linkovi iz mailova)
const GOTOVO = ['start', 'prijava']; // gotovi ekrani: zeleni tabovi u prototipnoj traci (privremeno)
const DEFAULT_SCREEN = { start: 'login', trener: 'danas', roditelj: 'pocetna', igracica: 'pocetna', seniorka: 'pocetna', fan: 'pocetna', prijava: 'forma', admin: 'pregled' };
const state = { dan: TODAY, bio: false, citanoPo: {}, zelje: [(ORMAR.find((a) => a.ime.startsWith('Ruksak')) || {}).id].filter(Boolean), izPrikl: false, izPriklIduci: false, zadFaza: 'aktivan', izTjedan: null, mfTab: 'izazov', admMj: { y: 2026, m: 10 }, admDan: '2026-11-24', skenirano: false, qrTip: 'utakmica' };
let toastT;

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800);
}

/* QR koda za dolazak: u prototipu je uzorak izmišljen (nije čitljiv QR); u pravoj aplikaciji je to potpisani token (termin + vrijeme isteka) */
const QR_TRAJANJE = 30; // sekundi do novog koda
const qrSvg = (seed) => { const N = 25; let x = (seed * 2654435761) >>> 0; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  const fin = (a, b) => a < 7 && b < 7 || a > N - 8 && b < 7 || a < 7 && b > N - 8; let r = '';
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { if (fin(i, j)) continue; if (rnd() > 0.52) r += `<rect x="${j}" y="${i}" width="1" height="1"/>`; }
  const f = (x0, y0) => `<path d="M${x0} ${y0}h7v7h-7z M${x0 + 1} ${y0 + 1}v5h5v-5z" fill-rule="evenodd"/><rect x="${x0 + 2}" y="${y0 + 2}" width="3" height="3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${N + 2} ${N + 2}" class="qr-svg"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" fill="#fff"/><g fill="#182454">${r}${f(0, 0)}${f(N - 7, 0)}${f(0, N - 7)}</g></svg>`; };
const qrBody = () => { const tipovi = QR_TIPOVI, tip = state.qrTip || 'utakmica';
  return `<div class="seg2">${tipovi.map(([k, l]) => `<button type="button" class="${tip === k ? 'on' : ''}" data-qrtip="${k}">${l}</button>`).join('')}</div>
        ${tip === 'dogadjaj' ? `<div class="field"><label>Naziv događaja</label><input class="input" data-qrnaziv placeholder="npr. Turnir u Samoboru" value="${(state.qrNaziv || '').replace(/"/g, '&quot;')}"></div>` : ''}
        <div class="card qr-card"><div class="qr-frame" id="qrKod" data-qrstart>${qrSvg(qrBr)}</div>
          <div class="qr-timer"><svg width="34" height="34" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="none" stroke="var(--silver-100)" stroke-width="3"/><circle id="qrArc" cx="18" cy="18" r="16" fill="none" stroke="var(--gold)" stroke-width="3" stroke-dasharray="100.5" stroke-dashoffset="${(1 - qrOstalo / QR_TRAJANJE) * 100.5}" transform="rotate(-90 18 18)" stroke-linecap="round" style="transition:stroke-dashoffset 1s linear"/></svg><span>Novi kod za <b id="qrOdb">${qrOstalo}</b> s</span></div>
          <div class="meta">Igračice skeniraju kod u aplikaciji. Kod se sam mijenja svakih ${QR_TRAJANJE} sekundi.</div>
          ${tip === 'dogadjaj' ? '<div class="meta">Bodove za događaj naknadno dodjeljuje admin, na temelju popisa skeniranih.</div>' : `<div class="fc-badge">${fc('+' + fmt(pravilo(tip)), 18)}<span>po igračici</span></div>`}</div>
        <div class="card"><div class="row spread"><h3>Skenirano</h3><b id="qrN" style="font-weight:900">5 / 8</b></div><div class="progress" style="margin-top:10px"><i style="width:62%"></i></div>
          <div class="meta" style="margin-top:10px">Kod vrijedi samo za ovaj termin. Tko nema mobitel, označi ga ručno u Dolascima.</div></div>`; };
const qrPanel = () => { const tip = state.qrTip || 'utakmica'; return `<div class="row spread" style="margin-bottom:6px"><div><h2>QR za dolazak</h2><div class="meta" style="text-align:left">${tip === 'utakmica' ? 'Seniorska utakmica' : ((state.qrNaziv || '').trim() || 'Događaj')}</div></div><button class="btn ghost sm xbtn" data-fxclose aria-label="Zatvori">${ic('x', 18)}</button></div><div class="qr-pan" style="text-align:left">${qrBody()}</div>`; };
function qrOverlay() { NEXT_PANEL = 'qr'; overlay(qrPanel(), 'm-top chat-full'); }
let qrBr = 1, qrOstalo = QR_TRAJANJE, qrTimer = null;
function qrTik() { qrOstalo--; const box = $('#qrKod'); if (!box) { if (qrOstalo <= 0) { qrBr++; qrOstalo = QR_TRAJANJE; } return; }
  if (qrOstalo <= 0) { qrBr++; qrOstalo = QR_TRAJANJE; box.innerHTML = qrSvg(qrBr); }
  const t = $('#qrOdb'), a = $('#qrArc'); if (t) t.textContent = qrOstalo; if (a) a.style.strokeDashoffset = (1 - qrOstalo / QR_TRAJANJE) * 100.5; }
qrTimer = setInterval(qrTik, 1000); // kod se mijenja svake sekunde-brojača, i dok trener nije na ekranu
/* Traka "Dostupna je nova verzija": aplikacija povremeno pita poslužitelj za verzija.json; ako se verzija razlikuje od APP_VERZIJA, pokaže traku s gumbom Osvježi */
const updTraka = () => (state.noviUpdate ? '<div class="upd-bar" role="status"><span>Dostupna je nova verzija aplikacije.</span><button type="button" data-osvjezi>Osvježi</button></div>' : '');
function updPrikazi(da) { state.noviUpdate = da; const d = $('.device'); if (!d) return; const t = d.querySelector('.upd-bar'); if (da && !t) d.insertAdjacentHTML('afterbegin', updTraka()); else if (!da && t) t.remove(); }
async function provjeriVerziju() { try { const r = await fetch('verzija.json?' + Date.now(), { cache: 'no-store' }); const j = await r.json(); if (j && j.verzija && j.verzija !== APP_VERZIJA) updPrikazi(true); } catch (e) { /* bez mreže: tiho preskoči */ } }
setInterval(provjeriVerziju, 5 * 60 * 1000);
document.addEventListener('input', (e) => {
  const f = e.target.closest && e.target.closest('#lozForm, #fanForm'); if (!f) return;
  const v = f.elements.nova.value, v2 = f.elements.nova2.value;
  const ok = LOZ_PRAVILA.map((r, i) => { const g = r[1](v); f.querySelector(`[data-lr="${i}"]`).classList.toggle('ok', g); return g; });
  const same = !!v && v === v2; f.querySelector('[data-lr="same"]').classList.toggle('ok', same);
  const star = !f.elements.stara || !!f.elements.stara.value;
  const gum = f.id === 'fanForm' ? document.querySelector('[data-fanposalji]') : f.querySelector('[data-lozspremi]');
  gum.disabled = !(ok.every(Boolean) && same && star);
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') provjeriVerziju(); });
provjeriVerziju();

// Podmeni admin izbornika (17.12.): podrubrike su u bočnom izborniku; podmeni se otvara kad je stavka odabrana, a prva podrubrika se prikaže sama
const CL_TABOVI = [['pregled', 'Pregled članarina'], ['izrada', 'Izrada članarina'], ['uplate', 'Izvodi'], ['dugovanja', 'Dugovanja'], ['postavke', 'Postavke članarina']];
const ADMIN_SUB = {
  clanarine: { atr: 'cltab', stavke: () => CL_TABOVI.map(([k, l]) => [k, l, k === 'dugovanja' ? PLAYERS.filter((p) => p.clanarina === 'late').length : null]), tren: () => state.clTab || 'pregled', prvi: () => { state.clTab = 'pregled'; } },
  klub: { atr: 'klubtab', stavke: () => KLUB_TABOVI.map(([k, l, n]) => [k, l, n()]), tren: () => state.klubTab || 'grupe', prvi: () => { state.klubTab = KLUB_TABOVI[0][0]; } },
  baza: { atr: 'bazatab', stavke: () => BAZA.map((x) => [x[0], x[1], x[3]().length]), tren: () => state.bazaTab || BAZA[0][0], prvi: () => { state.bazaTab = BAZA[0][0]; state.bazaQ = ''; } },
  zadatak: { atr: 'izpubl', stavke: () => IZ_PUBLIKE.map(([k, t]) => [k, t]), tren: () => state.izPubl || 'selekcija', prvi: () => { state.izPubl = 'selekcija'; state.izTjedan = null; } },
};
const adminNavAktivan = (id, a) => id === a || (a === 'profil' && id === 'clanovi') || (['grupe', 'lige', 'protivnici'].includes(a) && id === 'klub');
const adminSubHtml = (id) => { const c = ADMIN_SUB[id]; return c ? `<div class="sb-sub">${c.stavke().map(([k, l, n]) => `<button type="button" class="${c.tren() === k ? 'on' : ''}" data-${c.atr}="${k}">${l}${n != null ? `<span>${n}</span>` : ''}</button>`).join('')}</div>` : ''; };
// Ponovno crtanje istog ekrana (klik na gumb, kvačicu...) ne smije vratiti stranicu na vrh: pamtimo položaj svih elemenata koji se skrolaju
let _renderHash = null;
function render() {
  { const h = location.hash.slice(1); if (h.startsWith('seniorka-')) state.sen = true; else if (h.startsWith('igracica-') && state.sen) { location.replace('#seniorka-' + h.slice(9)); return; } else if (!h.startsWith('igracica-')) state.sen = false; }
  document.body.dataset.uloga = uloga();
  const hash0 = location.hash.slice(1) || 'trener-danas', app0 = document.getElementById('app'); let skrol = null;
  if (app0 && _renderHash === hash0) { skrol = []; app0.querySelectorAll('*').forEach((el, i) => { if (el.scrollTop > 0) skrol.push([i, el.scrollTop]); }); }
  _renderHash = hash0; _render();
  if (skrol && skrol.length) { const all = app0.querySelectorAll('*'); skrol.forEach(([i, t]) => { if (all[i]) { all[i].style.scrollBehavior = 'auto'; all[i].scrollTop = t; } }); }
}
function _render() {
  const hash = location.hash.slice(1) || 'trener-danas';
  const [uloga, ...r] = hash.split('-'); const ekran = r.join('-');
  const app = $('#app'); const stage = $('#stage');
  $('#roleSeg').innerHTML = ROLES.filter(([id]) => !SKRIVENO.includes(id)).map(([id, l]) => `<button class="${id === uloga ? 'on' : ''} ${GOTOVO.includes(id) ? 'gotovo' : ''}" data-go="${id}-${DEFAULT_SCREEN[id]}">${l}</button>`).join('');
  if (uloga === 'admin') {
    stage.className = 'stage admin-stage';
    const a = ekran in ADMIN ? ekran : 'pregled';
    app.innerHTML = `<div class="admin"><aside class="sidebar"><div class="logo">${badge('lg')}<div><b>FALCONS</b><small>Administracija</small></div></div>
      ${ADMIN_NAV.map(([id, l, i]) => `<button class="${adminNavAktivan(id, a) ? 'on' : ''}" ${ADMIN_SUB[id] ? `data-anav="${id}"` : `data-go="admin-${id}"`}>${ic(i, 20)}${l}${id === 'clanovi' && pending() ? `<span class="badge">${pending()}</span>` : ''}${id === 'zadatak' && VIDEA.filter((v) => v.st === 'čeka').length ? `<span class="badge">${VIDEA.filter((v) => v.st === 'čeka').length}</span>` : ''}${id === 'chat' && a !== 'chat' && chatNepA() ? `<span class="badge">${chatNepA()}</span>` : ''}${id === 'ormar' && novihNarudzbi() ? `<span class="badge">${novihNarudzbi()}</span>` : ''}</button>${adminNavAktivan(id, a) ? adminSubHtml(id) : ''}`).join('')}<div class="sp"></div>
      <button>${ic('user', 20)}Mislav</button></aside><main class="main"><button class="cog admin-cog" data-opt-admin aria-label="Opcije">${ic('cog', 22)}</button>${ADMIN[a]()}</main></div>`;
    return;
  }
  stage.className = 'stage';
  let s;
  if (uloga === 'seniorka' && /^(falcoini|ormar)$/.test(ekran)) { location.replace('#seniorka-pocetna'); return; }
  if (uloga === 'seniorka') { const ig = (SCREENS[`igracica-${ekran}`] || SCREENS['igracica-pocetna'])(), sen = (t) => typeof t === 'string' ? t.replace(/igracica-/g, 'seniorka-').replace(/Ana Horvat/g, 'Tena Perić').replace(/\bAna\b/g, 'Tena') : t; s = { ...ig, header: sen(ig.header), body: sen(ig.body), tabs: sen(ig.tabs) }; if (!ig.bare) s.header = s.header.replace('SEN', 'SEN'); }
  else s = (SCREENS[`${uloga}-${ekran}`] || SCREENS['start-login'])();
  app.innerHTML = s.bare
    ? `<div class="device">${updTraka()}${s.body}<div class="toast" id="toastIn"></div></div>`
    : `<div class="device">${updTraka()}${s.header}<div class="app-body">${s.body}</div>${s.tabs}<div class="toast" id="toastIn"></div></div>`;
  if (state.utkSheet && /^(igracica|roditelj)-/.test(hash)) utkSheet(state.utkSheet); else state.utkSheet = null;
  if (state.utkTrSheet !== undefined && state.utkTrSheet !== null && (hash === 'trener-danas' || hash === 'trener-kalendar')) utkTrSheet(state.utkTrSheet); else state.utkTrSheet = null;
  if (state.dolSheet && state.dolSheet !== 'kasn' && hash === 'trener-danas') { const om = document.querySelector('.modal'), os = om && om.querySelector('.sheet'), t1 = om ? om.scrollTop : 0, t2 = os ? os.scrollTop : 0; dolSheet(state.dolSheet); const nm = document.querySelector('.modal'), ns = nm && nm.querySelector('.sheet'); if (nm) nm.scrollTop = t1; if (ns) ns.scrollTop = t2; } else if (state.dolSheet !== 'kasn') state.dolSheet = null;
}

function bioSheet() {
  const dev = $('.device'); if (!dev) return;
  const o = document.createElement('div'); o.className = 'm-overlay';
  o.innerHTML = `<div class="m-sheet"><div class="bio-ico">${ic('finger', 34)}</div>
    <h2>Uključi brzu prijavu?</h2>
    <p>Sljedeći put se prijavi otiskom prsta ili Face ID-jem, bez upisivanja lozinke.</p>
    <button class="btn red block" data-bio="yes">Uključi</button>
    <button class="btn ghost block" data-bio="no">Ne sada</button>
    <small>Možeš ga uključiti i kasnije u Profilu.</small></div>`;
  dev.appendChild(o);
}
const optRow = (label, extra = '', attrs = '') => `<div class="opt-row ${attrs}">${label}${extra}</div>`;
const OPT_STEP = (n, t) => `<div class="row"><span class="chip navy">${n}</span><div class="grow meta">${t}</div></div>`;
const optRed = (label, extra, attrs = '') => `<div class="opt-row" ${attrs}><span class="grow">${label}</span>${extra || ic('chev', 18)}</div>`;
function optHtml(v = 'main') {
  const X = `<button class="btn ghost sm xbtn" data-fxclose aria-label="Zatvori">${ic('x', 18)}</button>`;
  if (v === 'main') {
    const u = uloga();
    return `<div class="row spread" style="margin-bottom:6px"><h2>Opcije</h2>${X}</div>
    <div class="opt-list">
      ${u === 'trener' ? optRed('Kreiranje QR koda', '', 'data-qrpanel') : ''}
      ${optRed('Moj profil', '', `data-go="${u}-profil"`)}
      ${u === 'trener' ? '' : optRed('Sigurnost', '', 'data-optv="sig"')}
      ${optRed('Upute za instalaciju app-a', '', 'data-optv="upute"')}
      ${igrSen() ? optRed('Liječnički pregled', '', 'data-optv="lij"') : ''}
      ${u === 'trener' ? '' : optRed('Pravila privatnosti', '', 'data-privacy')}
      <div class="opt-row danger" data-go="start-login"><span class="grow">Odjava</span></div>
    </div>`;
  }
  const naslov = v === 'sig' ? 'Sigurnost' : v === 'lij' ? 'Liječnički pregled' : 'Upute za instalaciju app-a';
  const tijelo = v === 'lij' ? (() => { const p = senPlayer(), l = lijZa(p); return `<div class="stack" style="gap:10px">${lijRok(p, l)}${lijGumb(p, l)}${l.length ? `<div class="lij-list">${lijRedovi(p)}</div>` : ''}</div>`; })() : v === 'sig'
    ? `<div class="opt-list">
        ${optRed('Promijeni lozinku', '', 'data-loz="zamjena"')}
        <div class="opt-row attend ${state.bio ? 'on' : ''}" data-optbio><span class="grow">Brza prijava<small>Otisak prsta / Face ID</small></span><div class="toggle"></div></div>
      </div>`
    : `<div class="stack" style="gap:10px"><div class="meta">Dodaj ${APP_NAME} na početni zaslon pa se otvara kao obična aplikacija.</div>
        <b style="font-size:13px">Android</b>${OPT_STEP(1, 'Otvori aplikaciju u Chromeu ili drugom pregledniku (npr. Samsung Internet)')}${OPT_STEP(2, 'U izborniku ⋮ odaberi <b>Instaliraj aplikaciju</b> ili <b>Dodaj na početni zaslon</b>')}
        <b style="font-size:13px">iPhone</b>${OPT_STEP(1, 'Otvori aplikaciju u <b>Safariju</b> (ne u drugom pregledniku)')}${OPT_STEP(2, 'Dodirni gumb Dijeli pa <b>Dodaj na početni zaslon</b>')}</div>`;
  return `<div class="row spread" style="margin-bottom:6px"><button class="btn ghost sm" data-optv="main">‹ Opcije</button>${X}</div><h2 style="margin-bottom:8px">${naslov}</h2>${tijelo}`;
}
function optSheet() {
  const dev = $('.device'); if (!dev) return;
  overlay(optHtml('main'), 'm-top');
  const sh = dev.querySelector('.m-overlay.m-top .m-sheet'); if (sh) sh.classList.add('opts');
}
function optAdminHtml(v = 'main') {
  const X = `<button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button>`;
  if (v === 'main') {
    return `<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">Opcije</h2>${X}</div>
    <div class="opt-list">
      ${optRed('Moj profil', '', 'data-optva="profil"')}
      ${optRed('Sigurnost', '', 'data-optva="sig"')}
      ${optRed('Upute za instalaciju app-a', '', 'data-optva="upute"')}
      ${optRed('Pravila privatnosti', '', 'data-privacy')}
      <div class="opt-row danger" data-go="start-login"><span class="grow">Odjava</span></div>
    </div>`;
  }
  const naslov = { profil: 'Moj profil', sig: 'Sigurnost', upute: 'Upute za instalaciju app-a' }[v];
  const tijelo = v === 'profil'
    ? `<div class="card stack" style="box-shadow:none;background:#f4f6fb"><div class="row"><div class="avatar">MK</div><div class="grow"><h3>Mislav Kokotović</h3><div class="meta">Administrator i trener</div></div></div>
        <div class="meta">E-mail<br><b>mislav.kokotovic@example.com</b></div></div>`
    : v === 'sig'
      ? `<div class="opt-list">${optRed('Promijeni lozinku', '', 'data-loz="zamjena"')}
          <div class="opt-row attend ${state.bio ? 'on' : ''}" data-optbio><span class="grow">Brza prijava<small>Otisak prsta / Face ID</small></span><div class="toggle"></div></div></div>`
      : `<div class="stack" style="gap:10px"><div class="meta">Dodaj ${APP_NAME} na početni zaslon pa se otvara kao obična aplikacija.</div>
          <b style="font-size:13px">Android</b>${OPT_STEP(1, 'Otvori aplikaciju u Chromeu ili drugom pregledniku (npr. Samsung Internet)')}${OPT_STEP(2, 'U izborniku ⋮ odaberi <b>Instaliraj aplikaciju</b> ili <b>Dodaj na početni zaslon</b>')}
          <b style="font-size:13px">iPhone</b>${OPT_STEP(1, 'Otvori aplikaciju u <b>Safariju</b> (ne u drugom pregledniku)')}${OPT_STEP(2, 'Dodirni gumb Dijeli pa <b>Dodaj na početni zaslon</b>')}</div>`;
  return `<div class="row spread" style="margin-bottom:6px"><button class="btn ghost sm" data-optva="main">‹ Opcije</button>${X}</div><h2 style="font-size:var(--fs-xl);margin-bottom:8px">${naslov}</h2>${tijelo}`;
}
function optAdmin() { modal(optAdminHtml('main')); }
// prijava: 5 pogrešnih lozinki = hlađenje 20 minuta (po e-mailu; poruka je ista bez obzira postoji li račun)
const LOGIN_POKUSAJA = 5, LOGIN_HLADENJE = 20 * 60 * 1000;
function loginMsg(html, proto) { const m = $('#loginMsg'); if (!m) return; m.hidden = !html; m.innerHTML = html || ''; clearInterval(state.lockT); }
function loginLockUi(info) {
  const m = $('#loginMsg'); if (!m) return; m.hidden = false;
  const tik = () => { const r = info.do - Date.now(); if (r <= 0) { clearInterval(state.lockT); m.hidden = true; return; }
    m.innerHTML = `Previše pogrešnih pokušaja. Zbog sigurnosti prijava je privremeno blokirana. Pokušaj ponovno za <b>${String(Math.floor(r / 60000)).padStart(2, '0')}:${String(Math.floor(r / 1000) % 60).padStart(2, '0')}</b>. `; };
  clearInterval(state.lockT); tik(); state.lockT = setInterval(tik, 1000);
}
function loginProvjera(em, lozinka) {
  const z = (state.zakl = state.zakl || {}), info = z[em] || (z[em] = { n: 0, do: 0 });
  if (info.do > Date.now()) { loginLockUi(info); return; }
  const tocna = state.lozinke && state.lozinke[em]; // u prototipu: postavljena lozinka ili bilo koja osim "kriva"
  if (tocna ? lozinka !== tocna : lozinka === 'kriva') {
    info.n++;
    if (info.n >= LOGIN_POKUSAJA) { info.n = 0; info.do = Date.now() + LOGIN_HLADENJE; loginLockUi(info); setTimeout(() => modal(`${blokadaMail()}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`), 600); return; }
    loginMsg(`E-mail ili lozinka nisu ispravni.${info.n >= 3 ? ` Preostalo pokušaja: <b>${LOGIN_POKUSAJA - info.n}</b>.` : ''}`); return; }
  const fn = FANOVI.find((x) => x.email.toLowerCase() === em && x.potvrdjen === false);
  if (fn) { info.n = 0; loginMsg('Prvo potvrdi e-mail: link smo ti poslali na adresu računa. <a class="link" data-fanponovo>Pošalji ponovno</a>'); return; }
  info.n = 0; loginMsg(''); bioSheet();
}
function showErr(form, name, msg) {
  const f = form.querySelector(`[data-field="${name}"]`);
  if (f) { f.querySelector('.input').classList.toggle('bad', !!msg); f.querySelector('.err').textContent = msg || ''; }
}
// datum rođenja: upis dd.mm.gggg (točke se dodaju same), u podacima se čuva kao gggg-mm-dd
function datOk(s) {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s); if (!m) return false;
  const [d, mo, y] = [+m[1], +m[2], +m[3]]; const t = new Date(y, mo - 1, d);
  return t.getFullYear() === y && t.getMonth() === mo - 1 && t.getDate() === d && y >= 2000 && t <= new Date();
}
const datIso = (s) => s.split('.').reverse().join('-');
function readForm(form) { const d = {}; new FormData(form).forEach((v, k) => (d[k] = v.toString().trim())); return d; }
const STEP1 = ['ime', 'prezime', 'rod', 'oib'];
const STEP2 = ['adresa', 'pbr', 'mjesto'];
const STEP3 = ['spol', 'mob', 'email', 'majica'];
function validate(form, step) {
  const d = readForm(form); let ok = true;
  const need = (step === 1 ? STEP1 : step === 2 ? STEP2 : step === 3 ? STEP3 : [...STEP1, ...STEP2, ...STEP3]).filter((k) => !(state.prijavaIgr && k === 'spol'));
  need.forEach((k) => { const bad = !d[k]; showErr(form, k, bad ? (k === 'majica' ? 'Odaberi veličinu' : k === 'spol' ? 'Odaberi spol' : 'Obavezno polje') : ''); if (bad) ok = false; });
  if (need.includes('rod') && d.rod && !datOk(d.rod)) { showErr(form, 'rod', 'Upiši datum kao dd.mm.gggg'); ok = false; }
  if (state.prijavaIgr && need.includes('rod') && d.rod && datOk(d.rod) && +d.rod.slice(6) > SEZONA_POC - 18) { showErr(form, 'rod', `Vlastiti račun mogu imati članice koje u sezoni ${SEZONA_NAT} imaju 18 ili više godina (rođene ${SEZONA_POC - 18}. i ranije). Mlađu djevojčicu upisuje roditelj.`); ok = false; }
  if (need.includes('oib') && d.oib && !oibOk(d.oib)) { showErr(form, 'oib', 'OIB nije ispravan'); ok = false; }
  if (need.includes('email') && d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) { showErr(form, 'email', 'Unesi ispravan e-mail'); ok = false; }
  if (need.includes('email') && d.emailIgr) { const em = d.emailIgr.toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.emailIgr)) { showErr(form, 'emailIgr', 'Unesi ispravan e-mail'); ok = false; } else if (em === (d.email || '').toLowerCase() || em === (d.emailR2 || '').toLowerCase()) { showErr(form, 'emailIgr', 'Djevojčica treba svoju adresu, različitu od adresa roditelja'); ok = false; } }
  if (need.includes('email') && d.emailR2) { if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.emailR2)) { showErr(form, 'emailR2', 'Unesi ispravan e-mail'); ok = false; } else if (d.emailR2.toLowerCase() === (d.email || '').toLowerCase()) { showErr(form, 'emailR2', 'Drugi roditelj treba svoju adresu, različitu od vaše'); ok = false; } }
  if (need.includes('email')) {
    [['privola', 'Privola je obavezna za prijavu'], ['fotoPrivola', 'Privola za fotografiju je obavezna']].forEach(([k, msg]) => { form.querySelector(`[data-err="${k}"]`).textContent = d[k] ? '' : msg; if (!d[k]) ok = false; });
  }
  return ok ? d : null;
}
// korak 1/3: ako se ime, prezime, datum rođenja i OIB podudaraju s već upisanom djevojčicom, ne otvara se nova prijava nego prozor za drugog roditelja
// Primatelji maila "X je dodana na račun": roditelj 1 i, ako već ima račun, roditelj 2 (bilo koje dijete na računu).
const obiteljMailovi = (p) => {
  const m = (p.email || '').trim().toLowerCase(), dj = prijave.filter((x) => x.status === 'odobreno' && x.tip !== 'igr' && x.tip !== 'r2' && (x.email || '').toLowerCase() === m);
  const r2 = [];
  dj.forEach((d) => { if (d.rod2email) r2.push(d.rod2email); prijave.filter((x) => x.tip === 'r2' && x.status === 'odobreno' && x.veza === d.id).forEach((x) => r2.push(x.email)); });
  return [...new Set([p.email, ...r2].filter(Boolean))];
};
const postojeciRoditelj = (mail) => { const m = (mail || '').trim().toLowerCase(); return m ? prijave.find((x) => x.status === 'odobreno' && x.tip !== 'igr' && (x.email || '').toLowerCase() === m) : null; };
function drugoDijeteSheet() {
  modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">Ovaj e-mail već ima račun</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
  <p class="meta" style="text-align:left;margin-bottom:14px">E-mail koji si upisao već je u klubu. Upisuješ li <b style="color:var(--text)">drugo dijete</b>? Tada prijavu povezujemo s tvojim postojećim računom: adresu i mobitel preuzimamo s računa, a novu lozinku ne trebaš postavljati.</p>
  <div class="stack"><button class="btn block" data-drugodok>Da, upisujem drugo dijete</button><button class="btn ghost block" data-drugone>Ne, promijenit ću e-mail</button></div>`);
}
function poznataDjevojcica(d) {
  const n = (x) => (x || '').trim().toLowerCase();
  const t = prijave.find((x) => !x.tip && x.status === 'odobreno' && x.oib === d.oib && n(x.ime) === n(d.ime) && n(x.prezime) === n(d.prezime) && x.rod === datIso(d.rod));
  if (!t) return null; if (state.prijavaIgr) { igrVezaSheet(t, d); return t; } state.r2Djev = t; r2Sheet(); return t;
}
function igrVezaSheet(t, d) { state.igrVeza = { t, d };
  modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">Već si u klubu</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
  <p class="meta" style="text-align:left;margin-bottom:14px">Tvoj profil <b style="color:var(--text)">${t.ime} ${t.prezime}</b> već je upisao roditelj. Upiši svoj e-mail: klub će na njega povezati tvoj vlastiti račun. Roditelj i dalje vidi sve i dobiva obavijesti.</p>
  <div class="field"><label>Tvoj e-mail</label><input class="input" id="igvMail" type="email"></div>
  <div class="err" id="igvErr" style="color:var(--red);font-size:var(--fs-sm);margin-top:8px"></div>
  <button class="btn red block" style="margin-top:12px" data-igvposalji>Pošalji klubu na potvrdu</button>`); }
function igrVezaPosalji() {
  const { t, d } = state.igrVeza, m = ($('#igvMail').value || '').trim(), er = $('#igvErr');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { er.textContent = 'Upiši ispravan e-mail.'; return; }
  if (roditeljiProfila(t).some((x) => x.toLowerCase() === m.toLowerCase())) { er.textContent = 'Ta je adresa račun roditelja. Igračica treba svoju adresu.'; return; }
  const p = { id: Date.now(), dat: '24.11.2026.', tip: 'igr', ime: t.ime, prezime: t.prezime, rod: t.rod, oib: t.oib, email: m, mlada: false, veza: t.id, roditelji: roditeljiProfila(t), grupa: 'Igračica', foto: t.foto, status: 'ceka' };
  prijave.unshift(p); state.zadnja = p; closeModal(); location.hash = 'prijava-poslano';
}
function r2Sheet() { const t = state.r2Djev;
  modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">Djevojčica je već u klubu</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
  <p class="meta" style="text-align:left;margin-bottom:14px"><b style="color:var(--text)">${t.ime} ${t.prezime}</b> već je upisana u klub. Ako si njezin roditelj ili skrbnik, upiši svoje podatke: klub će tvoj račun povezati s njezinim profilom, a prvi roditelj ne mora ništa potvrđivati.</p>
  <div class="two"><div class="field"><label>Tvoje ime</label><input class="input" id="r2Ime"></div><div class="field"><label>Tvoje prezime</label><input class="input" id="r2Prez"></div></div>
  <div class="field"><label>Tvoj e-mail</label><input class="input" id="r2Mail" type="email"></div>
  <div class="field"><label>Spol</label><select class="input" id="r2Spol"><option value="">Odaberi spol</option><option>Ženski</option><option>Muški</option></select></div>
  <div class="field"><label>Mobitel</label><input class="input" id="r2Mob" type="tel"></div>
  <label class="check"><input type="checkbox" id="r2Priv"><span>Kao roditelj/skrbnik dajem privolu za obradu osobnih podataka u svrhu članstva, u skladu s <a class="link" data-privacy>pravilima privatnosti</a>.</span></label>
  <div class="err" id="r2Err" style="color:var(--red);font-size:var(--fs-sm);margin-top:8px"></div>
  <button class="btn red block" style="margin-top:12px" data-r2posalji>Pošalji klubu na potvrdu</button>`); }
function r2Posalji() {
  const v = (id) => ($('#' + id).value || '').trim(), t = state.r2Djev, er = $('#r2Err');
  const g = !v('r2Ime') || !v('r2Prez') ? 'Upiši svoje ime i prezime.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('r2Mail')) ? 'Upiši ispravan e-mail.' : !v('r2Spol') ? 'Odaberi spol.' : !v('r2Mob') ? 'Upiši mobitel.' : v('r2Mail').toLowerCase() === (t.email || '').toLowerCase() ? 'Ta je adresa već račun prvog roditelja. Svaki roditelj treba svoju adresu.' : !$('#r2Priv').checked ? 'Privola je obavezna.' : '';
  if (g) { er.textContent = g; return; }
  const p = { id: Date.now(), dat: '24.11.2026.', tip: 'r2', ime: t.ime, prezime: t.prezime, rod: t.rod, oib: t.oib, roditelj: `${v('r2Ime')} ${v('r2Prez')}`, email: v('r2Mail'), spol: v('r2Spol'), mob: v('r2Mob'), grupa: 'Drugi roditelj', status: 'ceka', foto: t.foto, veza: t.id };
  prijave.unshift(p); state.zadnja = p; closeModal(); location.hash = 'prijava-poslano';
}
function goStep(form, n) {
  form.dataset.step = n;
  form.querySelectorAll('[data-stepbox]').forEach((b) => (b.hidden = +b.dataset.stepbox !== n));
  $('#wizStep').textContent = `${n}/3`; $('#wizTitle').textContent = [state.prijavaIgr ? 'Tvoji podaci' : 'Podaci o djevojčici', 'Adresa', 'Kontakt i grupa'][n - 1];
  $('#wizBar').style.width = ['33%', '67%', '100%'][n - 1];
  form.querySelector('[data-prev]').hidden = n === 1; form.querySelector('[data-next]').hidden = n === 3; form.querySelector('[type=submit]').hidden = n !== 3;
  const body = form.closest('.app-body'); if (body) body.scrollTo({ top: 0, behavior: 'smooth' });
}
document.addEventListener('submit', (e) => {
  if (e.target.id === 'anketaForm') {
    e.preventDefault(); const f = e.target, d = readForm(f); let ok = true;
    showErr(f, 'naslov', d.naslov ? '' : 'Obavezno polje'); if (!d.naslov) ok = false;
    const opcije = [...f.querySelectorAll('[name=opcija]')].map((x) => x.value.trim()).filter(Boolean), er = $('#pollErr');
    if (opcije.length < 2) { er.textContent = 'Upiši barem dva odgovora'; ok = false; } else if (new Set(opcije.map((x) => x.toLowerCase())).size !== opcije.length) { er.textContent = 'Odgovori se ne smiju ponavljati'; ok = false; } else er.textContent = '';
    if (!ok) return;
    const uloge = [...f.querySelectorAll('[name=uloga]:checked')].map((x) => x.value);
    if (!uloge.length) { $('#novUlogeErr').textContent = 'Odaberi barem jednu skupinu'; return; }
    if (state.novDraftId) { novBrisi(state.novDraftId); state.novDraftId = null; }
    NOVOSTI.unshift({ id: Date.now(), pin: !!d.pin, oznaka: 'Anketa', grupa: d.grupa, uloge, dat: ANKETA_DANAS, naslov: d.naslov, tekst: d.tekst || '', citalo: 0, od: novOd(d.grupa, uloge),
      anketa: { opcije, brojevi: opcije.map(() => 0), odg: 0, visestruko: !!d.visestruko, anonimno: !!d.anonimno, rok: anketaRok(+d.trajanje || 2) } });
    novPush(NOVOSTI[0]); closeModal(); render(); toastIn('Anketa objavljena, push obavijest je poslana'); return;
  }
  if (e.target.id === 'novostForm') {
    e.preventDefault(); const f = e.target; const d = readForm(f); let ok = true;
    ['naslov', 'tekst'].forEach((k) => { const bad = !d[k]; showErr(f, k, bad ? 'Obavezno polje' : ''); if (bad) ok = false; });
    if (!ok) return;
    const uloge = [...f.querySelectorAll('[name=uloga]:checked')].map((x) => x.value);
    if (!uloge.length) { const er = $('#novUlogeErr'); if (er) er.textContent = 'Odaberi barem jednu skupinu'; return; }
    if (state.novDraftId) { novBrisi(state.novDraftId); state.novDraftId = null; }
    NOVOSTI.unshift({ id: Date.now(), pin: !!d.pin, oznaka: d.oznaka, grupa: d.grupa, uloge, dat: '24.11.2026.', naslov: d.naslov, tekst: d.tekst, foto: state.novFotoTmp || undefined, citalo: 0, od: novOd(d.grupa, uloge) });
    novPush(NOVOSTI[0]); closeModal(); render(); toastIn('Novost objavljena, push obavijest je poslana'); return;
  }
  if (e.target.id === 'loginForm') {
    e.preventDefault(); const f = e.target; const d = readForm(f); let ok = true;
    showErr(f, 'email', d.email ? '' : 'Upiši e-mail'); showErr(f, 'lozinka', d.lozinka ? '' : 'Upiši lozinku');
    if (!d.email || !d.lozinka) ok = false;
    if (ok) { const em = d.email.toLowerCase(), moje = prijave.filter((x) => (x.email || '').toLowerCase() === em); if (moje.length && !moje.some((x) => x.status === 'odobreno')) { state.statusId = moje[0].id; location.hash = 'start-status'; return; } loginProvjera(em, d.lozinka); } // u pravoj aplikaciji: uloga dolazi iz računa; prijedlog se nudi samo ako uređaj to podržava
    return;
  }
  if (e.target.id !== 'prijavaForm') return; e.preventDefault();
  const cs = +e.target.dataset.step; if (cs < 3) { if (validate(e.target, cs)) { if (cs === 1 && poznataDjevojcica(readForm(e.target))) return; goStep(e.target, cs + 1); } return; }
  const d = validate(e.target); if (!d) { if (!validate(e.target, 1)) { goStep(e.target, 1); return; } if (!validate(e.target, 2)) { goStep(e.target, 2); return; } const b = e.target.querySelector('.bad, .err:not(:empty)'); if (b) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  if (state.prijavaIgr) {
    const dupI = prijave.some((p) => p.oib === d.oib), p = { id: Date.now(), dat: '24.11.2026.', ...d, tip: 'igr', rod: datIso(d.rod), foto: false, status: 'ceka', dup: dupI, mlada: false, veza: null, roditelji: [], grupa: 'SEN' };
    prijave.unshift(p); state.zadnja = p; location.hash = 'prijava-poslano'; return;
  }
  const pr = postojeciRoditelj(d.email), em = (d.email || '').trim().toLowerCase();
  if (pr && state.drugoDijete !== em) { drugoDijeteSheet(); return; }
  const post = pr && state.drugoDijete === em; state.drugoDijete = null;
  const dup = prijave.some((p) => p.oib === d.oib); // u pravoj aplikaciji: i provjera protiv postojećih članica
  const p = { id: Date.now(), dat: '24.11.2026.', ...d, rod: datIso(d.rod), foto: false, status: 'ceka', dup, ...(post ? { postojeci: true, adresa: pr.adresa, pbr: pr.pbr, mjesto: pr.mjesto, mob: pr.mob } : {}) };
  prijave.unshift(p); state.zadnja = p; location.hash = 'prijava-poslano';
});
document.addEventListener('input', (e) => { const t = e.target; if (t.dataset && t.dataset.qrnaziv !== undefined) state.qrNaziv = t.value; });
document.addEventListener('input', (e) => { const t = e.target; if (t.dataset && t.dataset.protdv) { const [id, i] = t.dataset.protdv.split('-'); PROTIVNICI.find((k) => k.id === +id).dvorane[+i] = t.value.trim(); } });
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-dgsheet]')) { dgSheet(); return; }
  const v = e.target.closest('[data-dgv]'); if (v && state.dg) { const n = dgNovi(); const o = state.dg; state.dg = Object.assign(n, { d: o.d, v: v.dataset.dgv, obav: o.obav, opis: o.opis }); dgOsvjezi(); return; }
  if (e.target.closest('[data-dgok]')) { dgSpremi(); return; }
  const iz = e.target.closest('[data-izlaz]'); if (iz) { const [id, ch] = iz.dataset.izlaz.split('|'); const p = PLAYERS.find((x) => x.id === +id); if (p) { closeModal(); izlazDeakt(p, ch); } return; }
  const de = e.target.closest('[data-dgedit]'); if (de) { dgUredi(+de.dataset.dgedit); return; }
  const di = e.target.closest('[data-dgizm]'); if (di) { DG_IZMJENE = DG_IZMJENE.filter((q) => q.id !== +di.dataset.dgizm); render(); return; }
  const dO = e.target.closest('[data-dgodg]'); if (dO) { dgOdgSheet(+dO.dataset.dgodg); return; }
  const dT = e.target.closest('[data-dgtr]'); if (dT) { dgTrSheet(+dT.dataset.dgtr); return; }
  const dT24 = e.target.closest('[data-dgtr24]'); if (dT24) { dgTrPodsjeti(+dT24.dataset.dgtr24); return; }
  const dd = e.target.closest('[data-dgdel]'); if (dd) { DOGADAJI = DOGADAJI.filter((x) => x.id !== +dd.dataset.dgdel); render(); toastIn('Događaj je obrisan'); }
});
document.addEventListener('input', (e) => { const t = e.target; if (!state.dg || !t.dataset) return; if (t.dataset.dg !== undefined && t.type !== 'checkbox' && t.tagName !== 'SELECT') state.dg[t.dataset.dg] = t.value; if (t.dataset.dg === 'd') { const w = document.getElementById('dgProsl'), x = dgProslostTxt(t.value); if (w) { w.textContent = x; w.style.display = x ? '' : 'none'; } } });
document.addEventListener('change', (e) => { const t = e.target; if (t.dataset && (t.dataset.zdan !== undefined || t.dataset.zdoba !== undefined) && t.tagName === 'SELECT') { const z = utkZ(t.dataset.zdan !== undefined ? t.dataset.zdan : t.dataset.zdoba); if (t.dataset.zdan !== undefined) z.dan = t.value; else z.doba = t.value; render(); } });
document.addEventListener('change', (e) => { const t = e.target; if (!state.dg || !t.dataset) return;
  if (t.dataset.dgpub) { const p = state.dg.pub, k = t.dataset.dgpub; state.dg.pub = t.checked ? [...new Set([...p, k])] : p.filter((x) => x !== k); return; }
  if (t.dataset.dg === undefined) return; const k = t.dataset.dg; state.dg[k] = t.type === 'checkbox' ? t.checked : k === 'gost' ? t.value === '1' : t.value; });
document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset || t.dataset.ue === undefined || !state.ue) return; const u = state.ue, k = t.dataset.ue;
  if (k === 'zam' || k === 'obav' || k === 'prij') u[k] = t.checked; else if (k === 'auta') u.auta = Math.max(1, Math.min(9, parseInt(t.value, 10) || 1)); else if (k === 'gost') u.gost = t.value === '1'; else u[k] = t.value;
  if (k === 'prot' || k === 'gost' || k === 'zam' || k === 'prij') { if (k !== 'prij') u.dv = utkDvorane(u.gost !== u.zam, u.prot)[0] || ''; ueOsvjezi(); } else if (k === 'vr') { const w = $('#ueWarn'); if (w) w.innerHTML = utkWarnHtml(u.vr); } });
document.addEventListener('change', (e) => { const t = e.target; if (t.dataset && t.dataset.ordst !== undefined && NARUDZBE[+t.dataset.ordst]) { const n = NARUDZBE[+t.dataset.ordst], pr = n.st; n.st = t.value; n.plac = t.value === 'placeno' || t.value === 'placeno-izdano'; if (t.value === 'odbijena') ordVrati(n); else { if (pr === 'odbijena') n.vraceno = false; if (t.value === 'izdano' || t.value === 'placeno-izdano') ordStavke(n).forEach((x) => { x.izdano = true; }); else if (t.value === 'čeka' || t.value === 'placeno') ordStavke(n).forEach((x) => { x.izdano = false; }); } render(); ordSheet(+t.dataset.ordst); toast('Status: ' + ORD_ST[t.value][0]); }
  if (t.dataset && t.dataset.ordnar !== undefined) { const [a, b] = t.dataset.ordnar.split('|').map(Number), n = NARUDZBE[a]; if (n) { ordStavke(n)[b].nar = t.checked; ordSync(n); render(); ordSheet(a); toast('Status: ' + ORD_ST[n.st][0]); } }
  if (t.dataset && t.dataset.ordplac !== undefined) { const n = NARUDZBE[+t.dataset.ordplac]; if (n) { n.plac = t.checked; ordSync(n); render(); ordSheet(+t.dataset.ordplac); toast('Status: ' + ORD_ST[n.st][0]); } }
  if (t.dataset && t.dataset.ordizd !== undefined) { const [a, b] = t.dataset.ordizd.split('|').map(Number), n = NARUDZBE[a]; if (n) { ordStavke(n)[b].izdano = t.checked; if (t.checked) ordStavke(n)[b].nar = true; ordSync(n); render(); ordSheet(a); toast('Status: ' + ORD_ST[n.st][0]); } } });
document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset || t.dataset.grizn === undefined) return; const v = parseFloat(String(t.value).replace(',', '.')); if (!(v >= 0)) { toast('Upiši ispravan iznos.'); render(); return; } grIznosMap()[t.dataset.grizn] = Math.round(v * 100) / 100; render(); toast(`Iznos za grupu ${t.dataset.grizn}: ${fmt(v)} €`); });
document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset) return;
  if (t.dataset.trk !== undefined) { const p = PLAYERS.find((x) => x.id === +t.dataset.trk); if (!p) return; const o = trOd(p), k = t.dataset.trkey, svoj = k.split('|')[2] === (p.grupe || [])[0], rm = (a) => { const j = a.indexOf(k); if (j >= 0) a.splice(j, 1); };
    if (svoj) { rm(o.preskoci); if (!t.checked) o.preskoci.push(k); } else { rm(o.dodaj); if (t.checked) o.dodaj.push(k); }
    render(); toast(t.checked ? `${p.ime}: prijavljena na trening` : `${p.ime}: odjavljena s treninga`); return; }
  if (t.dataset.upis !== undefined) { const p = PLAYERS.find((x) => x.id === +t.dataset.upis); if (!p) return; const d = new Date(); p.upisnina = t.checked ? { placena: true, datum: [d.getDate(), d.getMonth() + 1].map((n) => String(n).padStart(2, '0')).join('.') + '.' + d.getFullYear(), primio: 'Admin' } : { placena: false }; render(); toast(t.checked ? `${p.ime}: upisnina je zabilježena kao plaćena` : `${p.ime}: upisnina nije plaćena`); return; }
  if (t.dataset.upisd !== undefined) { const p = PLAYERS.find((x) => x.id === +t.dataset.upisd); if (!p) return; const v = t.value.trim(), dd = _dDat(v); if (v && !dd) { toast('Datum upiši kao dd.mm.gggg.'); return; } if (dd && dd > new Date()) { toast('Datum ne smije biti u budućnosti.'); return; } p.upisnina = { ...upisInfo(p), datum: v }; render(); return; }
  if (t.dataset.upisp !== undefined) { const p = PLAYERS.find((x) => x.id === +t.dataset.upisp); if (!p) return; p.upisnina = { ...upisInfo(p), primio: t.value }; render(); return; }
  if (t.dataset.izuz !== undefined) { const p = PLAYERS.find((x) => x.id === +t.dataset.izuz); if (!p) return;
    if (t.checked) { p.izuzece = p.izuzece || IZUZ_RAZLOZI[0]; p.izuzeceDo = p.izuzece === IZUZ_RAZLOZI[1] ? izuzDo18(p) : undefined; uplPoslano().delete(p.id); uplIzr().delete(p.id); if (state.uplSel) state.uplSel.delete(p.id); }
    else { p.izuzece = undefined; p.izuzeceDo = undefined; if (p.clanarinaPrije) { p.clanarina = p.clanarinaPrije; p.clanarinaPrije = undefined; } if (state.uplSel && !p.neaktivna && !izuz(p)) state.uplSel.add(p.id); }
    render(); toast(t.checked ? `${p.ime}: izuzeta od članarine ${p.clanarina === 'late' ? '(stari dug ostaje i treba se podmiriti) ' : ''}(${p.izuzece}${p.izuzeceDo ? ', do ' + p.izuzeceDo + '.' : ''})` : `${p.ime}: izuzeće ukinuto`); return; }
  if (t.dataset.izuzr !== undefined) { const p = PLAYERS.find((x) => x.id === +t.dataset.izuzr); if (p) { p.izuzece = t.value; if (t.value === IZUZ_RAZLOZI[1]) p.izuzeceDo = izuzDo18(p); render(); toast(`Razlog izuzeća: ${t.value}${t.value === IZUZ_RAZLOZI[1] && p.izuzeceDo ? ` · vrijedi do ${p.izuzeceDo}.` : ''}`); } return; }
  if (t.dataset.izuzdo !== undefined) { const p = PLAYERS.find((x) => x.id === +t.dataset.izuzdo); if (!p) return; const v = t.value.trim(); if (!v) { p.izuzeceDo = undefined; render(); toast('Izuzeće je bez roka'); return; } const d = _dDat(v), td = new Date(); td.setHours(0, 0, 0, 0); if (!d) { toast('Datum upiši kao dd.mm.gggg.'); return; } if (d < td) { toast('Datum ne smije biti u prošlosti.'); t.value = p.izuzeceDo || ''; return; } p.izuzeceDo = v; render(); toast(`Izuzeće vrijedi do ${v}.`); return; }
});
const izlazDeakt = (p, izbor) => { const gr = (p.grupe || []).slice(), dat = dTxt(); gr.forEach((n) => grpZatvori(p, n, dat)); grpSync(p); p.neaktivna = true;
  if (izbor === 'nista') { uplPoslano().delete(p.id); uplIzr().delete(p.id); } else if (izbor === 'cijeli') { uplPoslano().add(p.id); }
  render();
  modal(`<h2>Članica je označena kao neaktivna</h2><div class="meta" style="margin:-4px 0 12px">${p.ime} · šifra ${p.sifra}</div><div class="potv-list">${[[1, gr.length ? `U povijesti grupa označeno je da je bila aktivna u: <b>${gr.join(', ')}</b> do <b>${dat}.</b>` : 'Nije bila ni u jednoj trening grupi.'], [1, 'Više ne dobiva nove uplatnice i nije na popisu Aktivnih članova.'], izbor === 'nista' ? [1, `Tekući mjesec (${UPL_MJ.naziv}) se ne naplaćuje; uplatnica je povučena.`] : izbor === 'cijeli' ? [0, `Tekući mjesec (${UPL_MJ.naziv}) se naplaćuje u cijelosti: <b>${fmt(uplIznosP(p))} €</b>.`] : [1, 'Tekući mjesec je plaćen.'], p.clanarina === 'late' ? [0, `Dug ostaje u Dugovanjima i u podsjetnicima za dugovanja (<b>${fmt(clDug(p))} €</b>).`] : [1, 'Nema starih dugovanja.']].map(([ok, t]) => `<div class="potv-row"><span class="potv-ic ${ok ? 'ok' : 'w'}">${ok ? '✓' : '!'}</span><span>${t}</span></div>`).join('')}</div><div class="apf-akc"><button class="btn red block" data-close>U redu</button></div>`); };
document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset) return;
  if (t.dataset.aktivna !== undefined) { const p = PLAYERS.find((x) => x.id === +t.dataset.aktivna); if (p) {
    const potv = (naslov, stavke, extra = '') => modal(`<h2>${naslov}</h2><div class="meta" style="margin:-4px 0 12px">${p.ime} · šifra ${p.sifra}</div><div class="potv-list">${stavke.map(([ok, t]) => `<div class="potv-row"><span class="potv-ic ${ok ? 'ok' : 'w'}">${ok ? '✓' : '!'}</span><span>${t}</span></div>`).join('')}</div><div class="apf-akc">${extra}<button class="btn red block" data-close>U redu</button></div>`);
    if (!t.checked && p.clanarina !== 'ok') { render(); modal(`<h2>Tekući mjesec: ${UPL_MJ.naziv}</h2><div class="meta" style="margin:-4px 0 12px">${p.ime} · šifra ${p.sifra}</div><p style="margin:0 0 14px;font-size:14px">Članarina za tekući mjesec još nije plaćena. Što s njom kad članica izlazi?</p><div class="apf-akc"><button class="btn red block" data-izlaz="${p.id}|cijeli" style="margin-bottom:8px">Cijeli mjesec (${fmt(uplIznosP(p))} €)</button><button class="btn ghost block" data-izlaz="${p.id}|nista" style="margin-bottom:8px">Ništa (ne naplaćuje se)</button><button class="btn ghost block" data-close>Odustani</button></div>`); return; }
    if (!t.checked) { izlazDeakt(p); }
    else {
      p.neaktivna = false; grpSync(p);
      if (p.clanarina !== 'late') { uplPoslano().delete(p.id); uplIzr().delete(p.id); if (state.uplSel) state.uplSel.add(p.id); }
      render();
      potv('Članica je opet aktivna', [[0, 'Nije ni u jednoj trening grupi: dodijeli joj grupu (olovka u kartici Trening grupe, tab Grupe).'], p.clanarina === 'late' ? [0, 'Dug ostaje u Dugovanjima dok se ne podmiri.'] : [1, 'Članarina se može izraditi u Izradi članarina (već je označena).']], `<button class="btn ghost block" data-apfedit="${p.id}|4" style="margin-bottom:10px">Dodijeli trening grupu</button>`); }
    } return; }
  if (t.dataset.grpakt !== undefined) { const [id, ix] = t.dataset.grpakt.split('|').map(Number), p = PLAYERS.find((x) => x.id === id), e = p && grpP(p)[ix]; if (e) { const dat = dTxt(); if (t.checked) { if (e.do) grpDodaj(p, e.g, dat); } else if (!e.do) e.do = dat; grpSync(p); render(); toastIn(t.checked ? `${p.ime}: opet u grupi ${e.g} od ${dat}.` : `${p.ime}: grupa ${e.g} završena ${dat}.`); } return; }
  if (t.dataset.pogsort !== undefined) { state.pog[t.dataset.pogsort].sort = t.value; render(); }
  if (t.dataset.pogrup !== undefined) { state.pog[t.dataset.pogrup].grupa = t.value; render(); }
  const f = (a) => { const [li, ki] = a.split('-'); return LIGE.find((x) => x.id === li).kola.find((x) => x.k === +ki); };
  if (t.dataset.kolodat) { const k = f(t.dataset.kolodat), m = /^(\d{2})\.(\d{2})\.(\d{4})\.?$/.exec(t.value.trim()); if (!m || !utkDanIz(t.value)) { toastIn('Upiši datum u obliku dd.mm.gggg'); render(); return; } k.d = `${m[3]}-${m[2]}-${m[1]}`; render(); if (!jeVikend(k.d)) toastIn('Pažnja: to nije subota ni nedjelja'); }
  if (t.dataset.koloprot) { f(t.dataset.koloprot).prot = t.value; render(); }
  if (t.dataset.kologost) { f(t.dataset.kologost).gost = t.value === '1'; render(); } });
// fotografije igračica su uvijek kvadratne: uzima se sredina slike (600 × 600), u krugu se vidi samo sredina
const kvadratSlika = (url, cb) => { const im = new Image(); im.onload = () => { const m = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 600; c.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, 600, 600); cb(c.toDataURL('image/jpeg', 0.9)); }; im.onerror = () => cb(url); im.src = url; };
const citajSliku = (f, cb) => { if (!f) return; const r = new FileReader(); r.onload = () => cb(r.result); r.readAsDataURL(f); };
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset && t.dataset.fototrfile !== undefined) citajSliku(t.files[0], (u0) => kvadratSlika(u0, (u) => { state.fotoTr = u; closeModal(); render(); toastIn('Fotografija spremljena'); }));
  if (t.dataset && t.dataset.fotoigr) citajSliku(t.files[0], (u0) => kvadratSlika(u0, (u) => { state.fotoIgr = state.fotoIgr || {}; const id = t.dataset.fotoigr;
    if (uloga() === 'igracica') { (state.fotoCeka = state.fotoCeka || {})[id] = u; notify('roditelj', 'Ana želi novu profilnu fotografiju', 'Nova fotografija vidljiva je drugima tek kad je ti odobriš. Pogledaj i odobri.', null, null, null, id); closeModal(); render(); toastIn('Poslano roditelju na odobrenje'); return; }
    state.fotoIgr[id] = u; closeModal(); render(); toastIn('Fotografija spremljena'); }));
  if (t.dataset && t.dataset.protlogo) citajSliku(t.files[0], (u) => { PROTIVNICI.find((k) => k.id === +t.dataset.protlogo).logo = u; render(); toastIn('Logotip spremljen'); });
  if (t.dataset && t.dataset.protnovilogo !== undefined) citajSliku(t.files[0], (u) => { state.protNoviLogo = u; const pv = $('#protPrev'); if (pv) pv.innerHTML = `<img class="prot-logo lg" src="${u}">`; });
});
document.addEventListener('change', (e) => { if (e.target.id === 'lijDatK') { const v = e.target.value, h = $('#lijDat'); h.value = v ? v.slice(8, 10) + '.' + v.slice(5, 7) + '.' + v.slice(0, 4) : ''; h.dispatchEvent(new Event('input', { bubbles: true })); } });
document.addEventListener('input', (e) => { if (e.target.id === 'lijDat') { const v = e.target.value.trim(), n = $('#lijNaziv'); if (n) n.textContent = lijNaziv(PLAYERS.find((x) => x.id === +document.querySelector('[data-lijsave]').dataset.lijsave) || PLAYERS[0], /^\d{2}\.\d{2}\.\d{4}$/.test(v) ? v : ''); } });
document.addEventListener('change', (e) => { const t = e.target, file = t.files && t.files[0]; if (!file) return;
  if (t.id === 'lijFile') { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(im, 0, 0, c.width, c.height); state.lijTmp = c.toDataURL('image/jpeg', 0.85); $('#lijPrev').innerHTML = `<img src="${state.lijTmp}" alt="">`; $('#lijImeF').textContent = file.name; }; im.src = r.result; }; r.readAsDataURL(file); return; }
  if (t.id === 'novFoto') novFotoObradi(file, (url, w, h) => { state.novFotoTmp = url; const p = $('#novPrev'), i = $('#novFotoInfo');
    if (p) p.innerHTML = `<img src="${url}" alt="">`; if (i) i.innerHTML = `Učitano: ${w} × ${h} px, izrezano na 1280 × 720 px (16:9).${w < 1280 || h < 720 ? ' <b style="color:var(--red)">Slika je manja od preporučene pa može biti mutna.</b>' : ''}`; });
  if (t.dataset && t.dataset.novfoto) novFotoObradi(file, (url) => { const n = NOVOSTI.find((x) => x.id === +t.dataset.novfoto); if (n) { n.foto = url; closeModal(); render(); toastIn('Fotografija objave spremljena'); } }); });
document.addEventListener('change', (e) => { const f = e.target.closest && e.target.closest('#novostForm, #anketaForm'); if (!f) return;
  const g = f.querySelector('[name=grupa]').value, u = [...f.querySelectorAll('[name=uloga]:checked')].map((x) => x.value), i = $('#novPubInfo'), er = $('#novUlogeErr');
  if (er) er.textContent = ''; if (i) i.textContent = u.length ? `Objavu će vidjeti oko ${novOd(g, u)} osoba (${novGrupaOpis(g)}). Push obavijest stiže svima kojima je objava namijenjena.` : ''; });
document.addEventListener('change', (e) => { const c = e.target; if (c.classList && c.classList.contains('pozg')) { state.pozG = [...document.querySelectorAll('.pozg:checked')].map((x) => x.value); c.closest('label').classList.toggle('on', c.checked); const n = $('#pozN'); if (n) n.innerHTML = `<b>${pozBroj()}</b> roditelja će dobiti poziv`; } });
document.addEventListener('change', (e) => { if (e.target.id === 'vidFile') { const n = $('#vidName'); if (n && e.target.files[0]) n.textContent = e.target.files[0].name; } });
document.addEventListener('input', (e) => { const t = e.target; if (!t.dataset || !t.dataset.rezkom) return; const { l, k } = keloKolo(t.dataset.rezkom); k.komentar = t.value; rezNovost(l, k); });
document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset) return; let key;
  if (t.dataset.rez) { const [kk, f] = t.dataset.rez.split('|'), { k } = keloKolo(kk); key = kk; k[f] = t.value === '' ? undefined : Math.max(0, parseInt(t.value, 10) || 0); k.rez = k.nasi !== undefined && k.njihovi !== undefined ? k.nasi + ' : ' + k.njihovi : undefined; }
  else if (t.dataset.strigr) { const [kk, i] = t.dataset.strigr.split('|'); key = kk; keloKolo(kk).k.strijelci[+i].id = +t.value; }
  else if (t.dataset.strkos) { const [kk, i] = t.dataset.strkos.split('|'); key = kk; keloKolo(kk).k.strijelci[+i].k = Math.max(0, parseInt(t.value, 10) || 0); }
  if (key) { const { l, k } = keloKolo(key); if (t.dataset.rez) { rezNovost(l, k); const a = document.querySelector(`[data-rezauto="${key}"]`); if (a) a.textContent = rezRecenica(l, k, k.nasi === undefined || k.njihovi === undefined ? 'Pobjeda' : +k.nasi > +k.njihovi ? 'Pobjeda' : +k.nasi < +k.njihovi ? 'Poraz' : 'Neriješeno'); } } if (key) { const { k } = keloKolo(key), c = document.querySelector(`[data-kolochip="${key}"]`), z = document.querySelector(`[data-strsum="${key}"]`), z2 = document.querySelector(`[data-strsum2="${key}"]`); if (c) c.innerHTML = koloChip(k); if (z) z.innerHTML = strChip(k); if (z2) z2.innerHTML = strChip(k); } });
document.addEventListener('input', (e) => { const t = e.target; if (!t.dataset || t.dataset.inv === undefined) return; const [ix, pr] = t.dataset.inv.split('|'), r = KLUB_INVENTAR[+ix]; r.kol[pr] = Math.max(0, parseInt(t.value, 10) || 0);
  document.querySelectorAll(`[data-invtot="${ix}"]`).forEach((el) => { el.textContent = invUk(r); }); });
document.addEventListener('input', (e) => { if (e.target.id === 'kasnMin') e.target.style.background = kasnBoja(parseInt(e.target.value, 10) || 0); });
document.addEventListener('wheel', (e) => { const b = e.target.closest && e.target.closest('.lepeza'); if (!b || Math.abs(e.deltaX) < Math.abs(e.deltaY) && !e.shiftKey) return; e.preventDefault(); const now = Date.now(); if (now - (b._w || 0) < 160) return; b._w = now; lepPostavi(b, (state.lep[b.dataset.lep] || 0) + ((e.deltaX || e.deltaY) > 0 ? 1 : -1)); }, { passive: false });
document.addEventListener('click', (e) => {
  const ln = e.target.closest('[data-lepnav]'); if (ln) { const [k, dd] = ln.dataset.lepnav.split('|'); const b = document.querySelector(`.lepeza[data-lep="${k}"]`); if (b) lepPostavi(b, (state.lep[k] || 0) + +dd); return; }
  const lc = e.target.closest('.lep-card'); if (lc) { const [k, ix] = lc.dataset.lepi.split('|'); if (+ix !== (state.lep[k] || 0)) { e.preventDefault(); lepPostavi(lc.parentNode, +ix); return; } }
  if (e.target.closest('[data-lockclear]')) { state.zakl = {}; loginMsg(''); toastIn('Blokada je uklonjena (samo u prototipu)'); return; }
  const nx = e.target.closest('[data-next]'); if (nx) { const f = nx.closest('form'), cur = +f.dataset.step; if (validate(f, cur)) { if (cur === 1 && poznataDjevojcica(readForm(f))) return; goStep(f, cur + 1); } else { const b = f.querySelector('.bad'); if (b) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); } return; }
  const pv = e.target.closest('[data-prev]'); if (pv) { const f = pv.closest('form'); goStep(f, Math.max(1, +f.dataset.step - 1)); return; }
  if (e.target.closest('[data-privacy]')) { e.preventDefault(); privacySheet(); return; }
  if (e.target.closest('[data-opt]')) { if (hdrToggle('opt')) return; optSheet(); return; }
  if (e.target.closest('[data-opt-admin]')) { optAdmin(); return; }
  if (e.target.closest('[data-optclose]') || e.target.classList.contains('opt')) { const o = document.querySelector('.m-overlay.opt'); if (o) o.remove(); return; }
  const ova = e.target.closest('[data-optva]'); if (ova) { const sh = document.querySelector('.modal .sheet'); if (sh) sh.innerHTML = optAdminHtml(ova.dataset.optva); return; }
  const ov = e.target.closest('[data-optv]'); if (ov) { const sh = document.querySelector('.m-overlay.m-top .m-sheet'); if (sh) sh.innerHTML = optHtml(ov.dataset.optv); return; }
  const ob = e.target.closest('[data-optbio]');
  if (ob) { state.bio = !state.bio; ob.classList.toggle('on', state.bio); return; }
  if (e.target.closest('[data-go]')) closeModal();
  if (e.target.closest('a[data-zab]')) { zabSheet(); return; }
  if (e.target.closest('[data-zabposlji]')) { const v = ($('#zabMail').value || '').trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { $('#zabErr').textContent = 'Upiši ispravan e-mail'; return; } state.loginEmail = v; closeModal(); modal(`<div class="stack" style="text-align:center"><div style="font-size:42px">📨</div><h2 style="font-size:var(--fs-xl)">Provjeri e-mail</h2><p class="meta">Ako za adresu <b>${v}</b> postoji račun, poslali smo link za novu lozinku. Link vrijedi 1 sat.</p></div>${zaboravljenaMail()}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); return; }
  const lz = e.target.closest('[data-loz]'); if (lz) { state.pozvan = !!lz.dataset.pozvan; state.zabReset = !!lz.dataset.zab; closeModal(); const o = document.querySelector('.m-overlay.m-top'); if (o) o.remove(); lozSheet(lz.dataset.loz); return; }
  if (e.target.closest('[data-lozspremi]')) { e.preventDefault(); const nvEl = document.querySelector('#lozForm [name=nova]'); if (state.lozMod === 'nova' && nvEl && state.loginEmail) (state.lozinke = state.lozinke || {})[state.loginEmail.toLowerCase()] = nvEl.value; closeModal(); if (state.lozMod === 'nova') { if (location.hash === '#start-login') render(); else location.hash = 'start-login'; setTimeout(() => toastIn('Lozinka je postavljena. Prijavi se svojim e-mailom.'), 150); const pm = prijave.find((x) => (x.email || '').toLowerCase() === (state.loginEmail || '').toLowerCase() && x.status === 'odobreno'); if (state.zabReset) { state.zabReset = false; setTimeout(() => modal(lozPromijenjenaModal()), 700); } else if (state.pozvan) { state.pozvan = false; setTimeout(() => modal(`${pozivDoMail()}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`), 600); } else if (pm) setTimeout(() => modal(`${dobrodoslicaMail(pm)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`), 600); return; } setTimeout(() => modal(lozPromijenjenaModal()), 700); const t = $('#toastIn'); if (t) { t.textContent = 'Lozinka je spremljena'; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); } return; }
  const eye = e.target.closest('[data-eye]');
  if (eye) { const i = eye.parentElement.querySelector('input'); const vidi = i.type === 'password'; i.type = vidi ? 'text' : 'password'; const sv = eye.querySelector('svg'); eye.innerHTML = ic(vidi ? 'eyeoff' : 'eye', sv ? +sv.getAttribute('width') || 20 : 20); eye.setAttribute('aria-label', vidi ? 'Sakrij lozinku' : 'Prikaži lozinku'); return; }
  const bio = e.target.closest('[data-bio]');
  if (bio) {
    if (bio.dataset.bio === 'yes') { const t = $('#toastIn'); t.textContent = 'Brza prijava uključena'; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); setTimeout(() => (location.hash = 'roditelj-pocetna'), 1100); }
    else location.hash = 'roditelj-pocetna';
    return;
  }
  if (e.target.closest('[data-pozivi]')) { pozSheet(); return; }
  if (e.target.closest('[data-pozmail]')) { modal(`<div class="meta" style="margin-bottom:10px">Ovaj e-mail dobivaju postojeći roditelji:</div>${pozivMail()}<button class="btn ghost block" style="margin-top:8px" data-pozivi>Natrag</button>`); return; }
  const ps = e.target.closest('[data-podsj]'); if (ps) { modal(`<div class="meta" style="margin-bottom:10px">Ako lozinka nije postavljena 3 dana nakon ${ps.dataset.podsj === 'poz' ? 'poziva' : 'potvrde'}, roditelj dobiva podsjetnik (jednom):</div>${podsjetnikMail(ps.dataset.podsj === 'poz')}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); return; }
  if (e.target.closest('[data-pozposlji]')) { const n = pozBroj(); closeModal(); toastIn(`Pozivi su poslani: ${n} roditelja`); return; }
  const sm = e.target.closest('[data-statusmail]'); if (sm) { const id = sm.dataset.statusmail; if (id) state.statusId = isNaN(+id) ? id : +id; closeModal(); location.hash = 'start-status'; return; }
  if (e.target.closest('[data-primljeno]')) { modal(`<div class="meta" style="margin-bottom:10px">Ovaj e-mail roditelj dobiva odmah nakon slanja prijave:</div>${primljenoMail(state.zadnja || SAMPLE)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); return; }
  if (e.target.closest('[data-drugodok]')) { const f = $('#prijavaForm'); state.drugoDijete = (f.elements.email.value || '').trim().toLowerCase(); closeModal(); f.requestSubmit(); return; }
  if (e.target.closest('[data-drugone]')) { closeModal(); const i = $('#prijavaForm [name=email]'); if (i) { i.focus(); i.select(); } return; }
  if (e.target.closest('[data-fill2]')) { const f = $('#prijavaForm'), t = prijave.find((x) => !x.tip && x.status === 'odobreno'); ['ime', 'prezime', 'oib'].forEach((k) => (f.elements[k].value = t[k])); f.elements.rod.value = t.rod.split('-').reverse().join('.'); return; }
  if (e.target.closest('[data-r2posalji]')) { r2Posalji(); return; }
  if (e.target.closest('[data-fill]')) {
    const f = $('#prijavaForm'); Object.entries(SAMPLE).forEach(([k, v]) => { const el = f.elements[k]; if (el) el.value = k === 'rod' ? v.split('-').reverse().join('.') : v; });
    f.elements.privola.checked = true; f.elements.fotoPrivola.checked = true; return;
  }
  const dsh = e.target.closest('[data-dolsheet]'); if (dsh) { dolSheet(dsh.dataset.dolsheet); return; }
  if (e.target.closest('[data-dolx]')) { state.dolSheet = null; closeModal(); return; }
  if ((state.dolSheet === 'kasn' || state.dolSheet === 'rano') && (e.target.closest('[data-close]') || e.target.classList.contains('modal'))) { const k = state.dolSheet0; state.dolSheet = k; closeModal(); dolSheet(k); return; }
  if (e.target.closest('[data-close]') || e.target.classList.contains('modal')) { state.dolSheet = null; closeModal(); return; }
  const op = e.target.closest('[data-open]');
  if (op) {
    const p = prijave.find((x) => x.id === +op.dataset.open);
    const red = (l, v) => `<div class="kv"><span>${l}</span><b>${v || '—'}</b></div>`;
    if (p.tip === 'igr') { modal(`<div class="row spread" style="margin-bottom:12px"><h2 style="font-size:var(--fs-xl)">Račun igračice</h2>${chip(STATUS_P[p.status][0], STATUS_P[p.status][1])}</div>
      <div class="alert" style="background:#eef2fb;border-color:#c9d4ee;color:var(--navy)">${p.veza ? `Račun se veže na postojeći profil <b>${p.ime} ${p.prezime}</b>.` : `Nova članica: <b>${p.ime} ${p.prezime}</b> još nije u klubu.`} ${p.mlada ? 'Mlađa je od 18 godina, roditelj je potvrdio e-mailom.' : 'Ima 18 ili više godina u sezoni, roditelj se ne pita. Trening grupa SEN i momčad Seniorke.'}</div>
      <div class="kvs">${red('Igračica', `${p.ime} ${p.prezime}`)}${red('Datum rođenja', fmtDat(p.rod))}${red('OIB', p.oib)}${red('E-mail igračice', p.email)}${red('Potvrdili roditelji', p.mlada ? p.roditelji.join(', ') : 'nije potrebno')}${p.veza ? '' : `${red('Mobitel', p.mob)}${red('Adresa', [p.adresa, [p.pbr, p.mjesto].filter(Boolean).join(' ')].filter(Boolean).join(', '))}${red('Veličina majice', p.majica)}`}</div>
      ${p.status === 'ceka' ? `${p.veza ? '' : `<div class="field" style="margin-top:16px"><label>Dodijeli grupu</label><select class="input" id="dodjela"><option>SEN</option></select></div>`}${uplPolBlok(p)}<div class="row" style="margin-top:16px;gap:8px"><button class="btn red grow" data-act="odobri" data-id="${p.id}">Potvrdi i pošalji link</button><button class="btn ghost" data-act="odbij" data-id="${p.id}">Odbij</button></div>` : `<div class="row" style="margin-top:16px;gap:8px"><button class="btn ghost grow" data-act="mail" data-id="${p.id}">Pogledaj welcome mail</button><button class="btn ghost" data-close>Zatvori</button></div>`}`); return; }
    if (p.tip === 'r2') { modal(`<div class="row spread" style="margin-bottom:12px"><h2 style="font-size:var(--fs-xl)">Drugi roditelj</h2>${chip(STATUS_P[p.status][0], STATUS_P[p.status][1])}</div>
      <div class="alert" style="background:#eef2fb;border-color:#c9d4ee;color:var(--navy)">Ne nastaje nova djevojčica: račun se veže na postojeći profil <b>${p.ime} ${p.prezime}</b>.</div>
      <div class="kvs">${red('Roditelj', p.roditelj)}${red('E-mail', p.email)}${red('Mobitel', p.mob)}${red('Djevojčica', `${p.ime} ${p.prezime}`)}${red('Datum rođenja', fmtDat(p.rod))}${red('OIB', p.oib)}</div>
      ${p.status === 'ceka' ? `<div class="row" style="margin-top:16px;gap:8px"><button class="btn red grow" data-act="odobri" data-id="${p.id}">Potvrdi i veži na profil</button><button class="btn ghost" data-act="odbij" data-id="${p.id}">Odbij</button></div>` : `<div class="row" style="margin-top:16px;gap:8px"><button class="btn ghost grow" data-act="mail" data-id="${p.id}">Pogledaj welcome mail</button><button class="btn ghost" data-close>Zatvori</button></div>`}
      <div class="meta" style="margin-top:12px">Prvi roditelj ne mora potvrđivati. Provjeri da je osoba doista roditelj/skrbnik.</div>`); return; }
    modal(`<div class="row spread" style="margin-bottom:12px"><h2 style="font-size:var(--fs-xl)">${p.ime} ${p.prezime}</h2>${chip(STATUS_P[p.status][0], STATUS_P[p.status][1])}</div>
      ${p.postojeci ? '<div class="alert">Roditelj već ima račun: adresa i mobitel preuzeti su s njegova računa. Potvrda dodaje djevojčicu na taj račun, bez novog maila za lozinku. Obavijest stiže oba roditelja ako su oba već u aplikaciji.</div>' : ''}
      ${p.dup && p.status === 'ceka' ? '<div class="alert">⚠ OIB se podudara s postojećom prijavom/članicom. Provjeri prije potvrde.</div>' : ''}
      <div class="kvs">${red('Datum rođenja', fmtDat(p.rod))}${red('OIB', p.oib)}${red('Adresa', `${p.adresa}, ${p.pbr} ${p.mjesto}`)}
      ${red('Mobitel', p.mob)}${red('E-mail roditelja', p.email)}${red('Zatražena grupa', p.grupa)}${red('Veličina majice', p.majica)}${red('Privola za fotografiju', p.foto ? 'Da' : 'Ne')}</div>
      ${p.status === 'ceka' ? `<div class="field" style="margin-top:16px"><label>Dodijeli grupu</label><select class="input" id="dodjela">${GRUPE_DODJELA.map((g) => `<option ${g === (p.grupa === 'Selekcija' ? 'U14' : p.grupa) ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
      ${uplPolBlok(p)}<div class="row" style="margin-top:16px;gap:8px"><button class="btn red grow" data-act="odobri" data-id="${p.id}">${p.postojeci ? 'Potvrdi i dodaj na račun' : 'Potvrdi i pošalji welcome mail'}</button><button class="btn ghost" data-act="odbij" data-id="${p.id}">Odbij</button></div>`
      : `<div class="row" style="margin-top:16px;gap:8px"><button class="btn ghost grow" data-act="mail" data-id="${p.id}">Pogledaj welcome mail</button><button class="btn ghost" data-close>Zatvori</button></div>`}
      <div class="meta" style="margin-top:12px">Fotografiju igračice dodaješ na njenom profilu nakon potvrde.</div>`);
    return;
  }
  const rz = e.target.closest('[data-razlog]');
  if (rz) { const t = $('#razlogTxt'); t.value = rz.dataset.razlog; document.querySelectorAll('[data-razlog]').forEach((b) => b.classList.toggle('on', b === rz)); t.focus(); return; }
  const act = e.target.closest('[data-act]');
  if (act) {
    const p = prijave.find((x) => x.id === +act.dataset.id);
    if (act.dataset.act === 'odobri') { if (!p.postojeci && p.tip !== 'r2' && !p.sifra) { p.sifra = sifraSlj(); PRIJAVE_SIFRE.push(p.sifra); p.upisnina = { placena: false }; const r = document.querySelector('input[name=uplpol]:checked'); p.uplPol = r ? r.value : 'cijeli'; } p.status = 'odobreno'; p.dodijeljeno = $('#dodjela') ? $('#dodjela').value : undefined; state.loginEmail = p.email; render(); modal(`<div class="meta" style="margin-bottom:10px">✓ Prijava potvrđena.${p.sifra ? ` Šifra člana: <b>${p.sifra}</b>.` : ''}${p.uplPol ? ` Članarina za ${UPL_MJ.naziv}: <b>${({ cijeli: 'cijeli mjesec', pola: 'pola mjeseca', preskoci: 'preskočena (prva uplatnica idući mjesec)' })[p.uplPol]}</b>${p.uplPol === 'preskoci' ? '' : ` (${fmt(uplPolIznos(p.uplPol, (p.grupa || '').startsWith('Škola') ? grIznos('Škola') : CLAN_IZNOS))} €, uplatnica poslana roditelju)`}.` : ''} Ovaj e-mail je poslan na ${p.postojeci ? obiteljMailovi(p).map((e) => `<b>${e}</b>`).join(' i ') : `<b>${p.email}</b>`}:</div>${mailPreview(p)}${p.postojeci ? '' : ''}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); }
    else if (act.dataset.act === 'odbij') {
      const RAZLOZI = ['Duplikat prijave', 'Nepotpuni ili neispravni podaci', 'Neispravan OIB', 'Nema slobodnih mjesta u grupi', 'Izvan dobne granice', 'Roditelj je odustao'];
      modal(`<h2 style="font-size:var(--fs-xl);margin-bottom:4px">Odbij registraciju</h2><div class="meta" style="margin-bottom:14px">${p.ime} ${p.prezime} · ${p.email}</div>
        <div class="field"><label>Razlog odbijanja</label><div class="razlozi">${RAZLOZI.map((r) => `<button type="button" class="chip" data-razlog="${r}">${r}</button>`).join('')}</div>
        <textarea class="input" id="razlogTxt" rows="3" placeholder="Odaberi razlog gore ili upiši svoj…" style="margin-top:10px"></textarea></div>
        <label class="row" style="gap:8px;margin:12px 0;align-items:center"><input type="checkbox" id="razlogMail" checked> <span class="meta">Pošalji razlog roditelju e-mailom</span></label>
        <div class="row" style="gap:8px"><button class="btn red grow" data-act="odbij-ok" data-id="${p.id}">Odbij registraciju</button><button class="btn ghost" data-close>Odustani</button></div>`);
    }
    else if (act.dataset.act === 'odbij-ok') {
      const r = ($('#razlogTxt').value || '').trim();
      if (!r) { toastIn('Odaberi ili upiši razlog odbijanja'); $('#razlogTxt').focus(); return; }
      p.status = 'odbijeno'; p.razlog = r; const mail = $('#razlogMail').checked; render(); closeModal();
      if (mail) modal(`<div class="meta" style="margin-bottom:10px">Registracija odbijena. Ovaj e-mail je poslan na <b>${odbijenoPrimatelji(p)}</b>${p.tip === 'igr' && p.mlada ? ' (roditelji; igračica je mlađa od 18 godina)' : ''}:</div>${odbijenoMail(p)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); else toastIn('Registracija odbijena');
    }
    else if (act.dataset.act === 'mail') { modal(`${mailPreview(p)}<button class="btn block" style="margin-top:14px" data-close>Zatvori</button>`); }
    return;
  }
  if (e.target.closest('[data-osvjezi]')) { location.reload(); return; }
  if (e.target.closest('[data-protoupd]')) { updPrikazi(!state.noviUpdate); return; }
  const anv = e.target.closest('[data-anav]'); if (anv) { const id = anv.dataset.anav, ho = location.hash.slice(1); ADMIN_SUB[id].prvi(); if (ho === 'admin-' + id) render(); else location.hash = 'admin-' + id; return; }
  if (e.target.closest('[data-hdrchat]')) { if (hdrToggle('chat')) return; chatOverlay(); return; }
  if (e.target.closest('[data-chatsend]')) { chatPosalji(); return; }
  const go = e.target.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
  const dan = e.target.closest('[data-dan]'); if (dan) { state.dan = +dan.dataset.dan; render(); return; }
  if (e.target.closest('[data-scan]')) { scanSheet(); return; }
  if (e.target.closest('[data-hdrqr]')) { if (hdrToggle('qr')) return; const u = uloga(); if (u === 'igracica') scanSheet(); else if (u === 'trener') location.hash = 'trener-qr'; return; }
  if (e.target.closest('[data-scanok]')) { scanResult(); return; }
  const us = e.target.closest('[data-utksheet]'); if (us && !e.target.closest('[data-utkotkaz]')) { utkSheet(us.dataset.utksheet); return; }
  const utr = e.target.closest('[data-utktr]'); if (utr) { utkTrSheet(+utr.dataset.utktr); return; }
  if (e.target.closest('[data-utksheetx]')) { state.utkSheet = null; state.utkTrSheet = null; closeOverlay(); return; }
  if (e.target.closest('[data-fxclose]')) { if ((state.dolSheet === 'kasn' || state.dolSheet === 'rano')) state.dolSheet = state.dolSheet0; if (document.querySelector('.m-overlay.fx.m-top')) { closeOverlay(); setTimeout(render, 490); return; } closeOverlay(); render(); return; }
  if (e.target.classList && e.target.classList.contains('m-top')) { closeOverlay(); return; }
  if (e.target.closest('[data-izprikl]')) { state.izPrikl = true; IZAZOV.odradeno = 0; render(); toastIn('Priključila si se izazovu'); notify('trener', 'Tjedni izazov', 'Ana Horvat se priključila izazovu: ' + IZAZOV.naslov); return; }
  if (e.target.closest('[data-zhist]')) { zadatakPovijestSheet(); return; }
  const zp = e.target.closest('[data-zproto]'); if (zp) {
    const [g, v] = zp.dataset.zproto.split(':');
    if (g === 'vrsta') {
      const def = { dolasci: ['Tjedan bez izostanka', 'Dođi na sva 3 treninga ovaj tjedan.'], video: ['Snimi kako zabijaš tricu', 'Snimi 3 pokušaja trice i pošalji najbolji.'], foto: ['Fotografiraj svoj Falcons dres', 'Pošalji fotografiju sebe u dresu ispred koša.'] }[v];
      IZAZOV.vrsta = v; IZAZOV.naslov = def[0]; IZAZOV.opis = def[1]; state.video = null;
    } else state.video = v === 'nista' ? null : { igr: 'Ana', datoteka: IZAZOV.vrsta === 'foto' ? 'dres.jpg' : 'trica.mp4', st: v, tip: IZAZOV.vrsta };
    if (g === 'ishod' && v === 'odobreno') notifyRodZadatak(IZAZOV.nagrada, state.video);
    if (g === 'ishod' && v === 'odbijeno') notifyRodNeuspjeh(state.video);
    render(); return; }
  const zf = e.target.closest('[data-zfaza]'); if (zf) { state.zadFaza = zf.dataset.zfaza;
    if (state.zadFaza === 'cekanje' && !state.notifPrikl) { state.notifPrikl = true; notify('igracica', 'Novi tjedni izazov kreće uskoro!', `Priključi se i ti u ${SEKCIJA_FALCOIN} appu.`); }
    render(); return; }
  if (e.target.closest('[data-izprikl2]')) { state.izPriklIduci = true; render(); toastIn('Priključena si idućem izazovu'); return; }
  const bt = e.target.closest('[data-bazatab]'); if (bt) { state.bazaTab = bt.dataset.bazatab; state.bazaQ = ''; render(); return; }
  if (e.target.closest('[data-bazacsv]')) { const t = BAZA.find((x) => x[0] === (state.bazaTab || 'clanovi')) || BAZA[0]; const csv = [t[2], ...t[3]()].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = t[0] + '.csv'; a.click(); toastIn('Preuzeta tablica ' + t[1]); return; }
  if (e.target.closest('[data-fototr]')) { const ima = !!state.fotoTr;
    modal(`<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-xl)">${TR_IME}</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
      <div class="foto-big">${ima ? `<img src="${state.fotoTr}" alt="${TR_IME}">` : `<div class="avatar xl">IP</div>`}</div>
      <div class="foto-act" style="margin-top:14px"><label class="btn block">${ic('image', 18)} ${ima ? 'Promijeni fotografiju' : 'Dodaj fotografiju'}<input type="file" accept="image/*" hidden data-fototrfile></label></div>${ima ? '<button class="btn ghost block" style="margin-top:8px" data-fototrukloni>Ukloni fotografiju</button>' : ''}`); return; }
  if (e.target.closest('[data-fototrukloni]')) { delete state.fotoTr; closeModal(); render(); return; }
  const fv = e.target.closest('[data-fotoview]');
  if (fv) {
    const q = PLAYERS.find((x) => String(x.id) === fv.dataset.fotoview); const moze = fv.dataset.fotoul === 'admin' || fv.dataset.fotoul === 'igracica'; const ima = !!fotoIgr(q);
    modal(`<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-xl)">${q.ime}</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
      <div class="foto-big">${ima ? `<img src="${fotoIgr(q)}" alt="${q.ime}">` : av(q, 'xl')}</div>
      ${moze && fv.dataset.fotoul === 'igracica' && (state.fotoCeka || {})[q.id] ? `<div style="margin-top:12px;text-align:center"><div class="foto-big" style="max-width:120px;margin:0 auto"><img src="${state.fotoCeka[q.id]}" alt="Nova"></div>${chip('Nova fotografija čeka odobrenje roditelja', 'warn')}<div class="meta" style="margin-top:4px">Drugi do odobrenja vide staru.</div></div>` : ''}
      ${moze ? `<div class="foto-act" style="margin-top:14px"><label class="btn block">${ic('image', 18)} ${ima ? 'Promijeni fotografiju' : 'Dodaj fotografiju'}<input type="file" accept="image/*" hidden data-fotoigr="${q.id}"></label></div>${state.fotoIgr && state.fotoIgr[q.id] ? `<button class="btn ghost block" style="margin-top:8px" data-fotoukloni="${q.id}">Ukloni fotografiju</button>` : ''}` : ''}`);
    return;
  }
  const fu = e.target.closest('[data-fotoukloni]'); if (fu) { delete state.fotoIgr[fu.dataset.fotoukloni]; closeModal(); render(); return; }
  const pu = e.target.closest('[data-protukloni]'); if (pu) { PROTIVNICI.find((k) => k.id === +pu.dataset.protukloni).logo = null; render(); return; }
  if (e.target.closest('[data-protnovi]')) { state.protNoviLogo = null; modal(`<h3>Novi klub</h3><div class="field"><label>Naziv kluba</label><input class="input" id="protNaziv" placeholder="ŽKK …"></div><div class="field"><label>Grad</label><input class="input" id="protGrad"></div>
    <div class="field"><label>Dvorane (do 3)</label>${[0, 1, 2].map((i) => `<input class="input protdvn" placeholder="Dvorana ${i + 1}" style="margin-bottom:6px">`).join('')}</div>
    <div class="prot-up"><div id="protPrev"><span class="prot-logo ph lg">?</span></div><label class="btn ghost sm">${ic('upload', 16)} Učitaj logotip<input type="file" accept="image/*" hidden data-protnovilogo></label></div>
    <button class="btn block" data-protspremi>Spremi klub</button><button class="btn ghost block" data-close>Odustani</button>`); return; }
  if (e.target.closest('[data-protspremi]')) { const n = $('#protNaziv').value.trim(); if (!n) { toastIn('Upiši naziv kluba'); return; } PROTIVNICI.push({ id: Date.now(), naziv: n, grad: $('#protGrad').value.trim() || '—', logo: state.protNoviLogo || null, dvorane: [...document.querySelectorAll('.protdvn')].map((x) => x.value.trim()) }); closeModal(); render(); toastIn('Klub dodan'); return; }
  const mailPogl = (i) => { const m = MAIL_PREDLOSCI[i]; modal(`<div class="meta" style="margin-bottom:10px"><b>${m.naziv}</b> · ${m.kada} · primatelj: ${m.tko}</div>${m.fn()}<div class="row" style="gap:8px;margin-top:14px">${m.ured ? `<button class="btn red grow" data-mailured="${i}">Uredi tekst</button>` : ''}<button class="btn ghost grow" data-close>Zatvori</button></div>`); };
  const msk = e.target.closest('[data-mailsk]'); if (msk) { state.mailSk = msk.dataset.mailsk; render(); return; }
  const mpr = e.target.closest('[data-mailpred]'); if (mpr) { mailPogl(+mpr.dataset.mailpred); return; }
  const mur = e.target.closest('[data-mailured]'); if (mur) { const i = +mur.dataset.mailured, k = MAIL_PREDLOSCI[i].ured, t = MAIL_TXT[k], fld = (id, l, v, ta) => `<label class="meta" style="display:block;margin:10px 0 4px">${l}</label>${ta ? `<textarea id="mu-${id}" class="input" rows="4" style="width:100%">${v.replace(/</g, '&lt;')}</textarea>` : `<input id="mu-${id}" class="input" style="width:100%" value="${v.replace(/"/g, '&quot;')}">`}`;
    modal(`<h3 style="margin:0 0 4px">Uredi: ${MAIL_PREDLOSCI[i].naziv}</h3><div class="meta">Mjesta koja se sama popune: {ime} {ime1} (samo ime) {mjesec} {godina} {rok}${k === 'dug' ? ' {ukupno}' : ''}. U tekstu se može koristiti <b>&lt;b&gt;podebljano&lt;/b&gt;</b>. Tablica s podacima i barkod ostaju uvijek isti.</div>${fld('predmet', 'Predmet', t.predmet)}${fld('ikona', 'Ikona (stoji na početku i na kraju naslova)', t.ikona)}${fld('naslov', 'Naslov', t.naslov)}${fld('uvod', 'Uvodni tekst', t.uvod, 1)}${fld('kraj', 'Završni tekst', t.kraj, 1)}<div class="row" style="gap:8px;margin-top:14px"><button class="btn red grow" data-mailspremi="${i}">Spremi</button><button class="btn ghost" data-mailzad="${i}">Vrati zadano</button><button class="btn ghost" data-mailpred="${i}">Odustani</button></div>`); return; }
  const msp = e.target.closest('[data-mailspremi]'); if (msp) { const i = +msp.dataset.mailspremi, k = MAIL_PREDLOSCI[i].ured; ['predmet', 'ikona', 'naslov', 'uvod', 'kraj'].forEach((id) => { MAIL_TXT[k][id] = document.getElementById('mu-' + id).value; }); toast('Tekst maila spremljen'); mailPogl(i); return; }
  const mzd = e.target.closest('[data-mailzad]'); if (mzd) { const i = +mzd.dataset.mailzad, k = MAIL_PREDLOSCI[i].ured; MAIL_TXT[k] = { ...MAIL_TXT_ZAD[k] }; toast('Vraćen zadani tekst'); mailPogl(i); return; }
  const ctgo = e.target.closest('[data-cltabgo]'); if (ctgo) { state.clTab = ctgo.dataset.cltabgo; location.hash = '#admin-clanarine'; render(); return; }
  const ctab = e.target.closest('[data-cltab]'); if (ctab) { state.clTab = ctab.dataset.cltab; render(); return; }
  const ktab = e.target.closest('[data-klubtab]'); if (ktab) { state.klubTab = ktab.dataset.klubtab; render(); return; }
  const ltab = e.target.closest('[data-ligatab]'); if (ltab) { state.ligaTab = ltab.dataset.ligatab; render(); return; }
  const lkb = e.target.closest('[data-kolouk]'); if (lkb) { const [li, ki] = lkb.dataset.kolouk.split('-'); const L = LIGE.find((x) => x.id === li); if (L.id === UTAKMICA.kolo.liga && +ki === UTAKMICA.kolo.k) { toastIn('Ovo kolo je povezano s idućom utakmicom'); return; } L.kola = L.kola.filter((x) => x.k !== +ki); render(); return; }
  if (e.target.closest('[data-ligakolo]')) { const L = LIGE.find((x) => x.id === (state.ligaTab || LIGE[0].id)) || LIGE[0]; const zad = L.kola[L.kola.length - 1]; const [y, m, d] = (zad ? zad.d : '2026-12-05').split('-').map(Number); const n = new Date(y, m - 1, d + 7);
    L.kola.push({ k: (zad ? zad.k : 0) + 1, d: `${n.getFullYear()}-${pad2(n.getMonth() + 1)}-${pad2(n.getDate())}`, prot: PROTIVNICI[0].naziv, gost: false }); render(); toastIn('Dodano kolo, odaberi protivnika'); return; }
  const sa = e.target.closest('[data-stradd]'); if (sa) { const { k } = keloKolo(sa.dataset.stradd); k.strijelci = k.strijelci || []; const slob = PLAYERS.find((p) => !k.strijelci.some((x) => x.id === p.id)); k.strijelci.push({ id: (slob || PLAYERS[0]).id, k: 0 }); render(); strSheet(sa.dataset.stradd); return; }
  const sd = e.target.closest('[data-strdel]'); if (sd) { const [key, i] = sd.dataset.strdel.split('|'); keloKolo(key).k.strijelci.splice(+i, 1); render(); strSheet(key); return; }
  const po = e.target.closest('[data-popis]'); if (po) { popisSheet(po.dataset.popis); return; }
  if (e.target.closest('[data-popis-prov]') && state.popis) { const l = LIGE.find((x) => x.id === state.popis.lid); state.popis.tekst = $('#popisTxt').value; state.popis.red = popisProvjeri(l, state.popis.tekst); popisOsvjezi(); return; }
  if (e.target.closest('[data-popis-spremi]') && state.popis && state.popis.red) { const l = LIGE.find((x) => x.id === state.popis.lid), ok = state.popis.red.filter((x) => x.st === 'ok'), ids = ok.map((x) => x.p.id); ok.forEach((x) => { if (x.hks) x.p.hks = x.hks; if (x.lij) x.p.lijecnicki = x.lij; }); l.popis = ids; state.popis = null; closeModal(); render(); toastIn(`Popis spremljen: ${ids.length} igračica (${l.naziv})`); return; }
  if (e.target.closest('[data-popis-prazni]') && state.popis) { const l = LIGE.find((x) => x.id === state.popis.lid); l.popis = []; state.popis.tekst = $('#popisTxt').value; popisOsvjezi(); render(); return; }
  const ke = e.target.closest('[data-koloedit]'); if (ke) { const [a, b] = ke.dataset.koloedit.split('-'); utkUredi(a, b); return; }
  if (e.target.closest('[data-uepon]')) { const e2 = state.ue, l = LIGE.find((x) => x.id === e2.lid), k = l.kola.find((x) => x.k === e2.kn); if (koloGlavno(e2.lid, k)) { UTAKMICA.potvrdeno = UTAKMICA.termin = false; UTAKMICA.dvorana = false; } k.potvrdeno = false; render(); ueOsvjezi(); toastIn('Potvrda termina je poništena'); return; }
  if (e.target.closest('[data-ueok]')) { const e2 = state.ue, l = LIGE.find((x) => x.id === e2.lid), k = l.kola.find((x) => x.k === e2.kn), err = $('#ueErr'), dm = /^(\d{2})\.(\d{2})\.(\d{4})\.?$/.exec(e2.d.trim());
    if (!dm || !utkDanIz(e2.d)) { err.textContent = 'Upiši datum u obliku dd.mm.gggg.'; return; } if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(e2.vr.trim())) { err.textContent = 'Upiši vrijeme u obliku hh:mm.'; return; } if (!e2.dv) { err.textContent = 'Odaberi dvoranu (protivnik je nema upisanu: dodaj je u Protivnici).'; return; }
    const ig = koloIduce(k), bio = !!koloTermin(e2.lid, k), g = koloGlavno(e2.lid, k), d = `${dm[3]}-${dm[2]}-${dm[1]}`, vr = e2.vr.trim();
    const promjena = k.d !== d || k.prot !== e2.prot || !!k.gost !== e2.gost || !!(g ? UTAKMICA.zamjena : k.zamjena) !== e2.zam || (k.vr || (g ? UTAKMICA.vrijeme : '')) !== vr || (g ? UTAKMICA.dvoranaUnos : k.dvorana) !== e2.dv;
    const ef2 = e2.gost !== e2.zam, prij = ef2 && !!e2.prij, auta = prij ? e2.auta : 0;
    Object.assign(k, { d, prot: e2.prot, gost: e2.gost, zamjena: e2.zam, vr, dvorana: e2.dv, potvrdeno: ig ? true : k.potvrdeno, prijevoz: prij, auta });
    if (g) Object.assign(UTAKMICA, { natjecanje: l.naziv, protivnik: k.prot, gost: k.gost !== e2.zam, zamjena: e2.zam, datum: isoDan(k.d), dat: isoDat(k.d), vrijeme: vr, dvorana: e2.dv, dvoranaUnos: e2.dv, termin: true, potvrdeno: true, prijevoz: prij, auta });
    state.admDan = d; const pr = d.split('-').map(Number); state.admMj = { y: pr[0], m: pr[1] - 1 }; state.ue = null; closeModal(); render();
    if (ig && (e2.obav || TR_LIGE.includes(l.naziv)) && (!bio || promjena)) { const efG = e2.gost !== e2.zam, t = `${l.naziv}, ${k.k}. kolo: ${efG ? 'gostovanje kod ' : 'doma protiv '}${k.prot}${e2.zam ? ' (zamjena domaćinstva)' : ''}, ${isoDan(d)} u ${vr}, ${e2.dv}.`, n = bio ? 'Promjena utakmice' : 'Utakmica potvrđena'; if (e2.obav) { notify('igracica', n, t); notify('roditelj', n, t); } notify('trener', n, t + (bio ? '' : ' Admin je potvrdio termin.')); toastIn(bio ? 'Promjena spremljena, obavijest poslana' : 'Termin i dvorana su potvrđeni'); }
    else toastIn(ig && !bio ? 'Termin i dvorana su potvrđeni' : promjena ? 'Promjena spremljena' : 'Nema promjena');
    if (promjena && !jeVikend(d)) setTimeout(() => toastIn('Pažnja: to nije subota ni nedjelja'), 1800); return; }
  const ss = e.target.closest('[data-strsheet]'); if (ss && !e.target.closest('input, select, label, a, button:not([data-strsheet])')) { strSheet(ss.dataset.strsheet); return; }
  if (e.target.closest('[data-strx]')) { state.strSheet = null; closeModal(); render(); return; }
  if (e.target.closest('[data-invnova]')) { modal(`<h3>Nova stavka inventara</h3><div class="field"><label>Naziv</label><input class="input" id="invNaziv" placeholder="npr. Lopte, veličina 7"></div>
    <div class="two"><div class="field"><label>Kategorija</label><input class="input" id="invKat" placeholder="npr. Lopte" value="Oprema"></div><div class="field"><label>Stanje</label><select class="input" id="invSt">${Object.keys(STANJE_INV).map((k) => `<option>${k}</option>`).join('')}</select></div></div>
    <div class="field"><label>Početna količina</label><div class="two"><select class="input" id="invPr">${KLUB_PROSTORI.map((p) => `<option>${p}</option>`).join('')}</select><input class="input" id="invKol" type="number" min="0" value="1" inputmode="numeric"></div></div>
    <button class="btn block" data-invspremi>Spremi stavku</button><button class="btn ghost block" data-close>Odustani</button>`); return; }
  if (e.target.closest('[data-invspremi]')) { const n = $('#invNaziv').value.trim(); if (!n) { toastIn('Upiši naziv stavke'); return; } KLUB_INVENTAR.push({ naziv: n, kat: $('#invKat').value.trim() || 'Oprema', stanje: $('#invSt').value, kol: { [$('#invPr').value]: Math.max(0, parseInt($('#invKol').value, 10) || 0) } }); closeModal(); render(); return; }
  if (e.target.closest('[data-ligasnova]')) { modal(`<h3>Nova liga</h3><div class="field"><label>Naziv (npr. Prvenstvo U12)</label><input class="input" id="ligaNaziv"></div><div class="field"><label>Grupa</label><select class="input" id="ligaGrupa">${GROUPS.map((g) => `<option>${g.ime}</option>`).join('')}</select></div>
    <button class="btn block" data-ligaspremi>Spremi ligu</button><button class="btn ghost block" data-close>Odustani</button>`); return; }
  if (e.target.closest('[data-ligaspremi]')) { const n = $('#ligaNaziv').value.trim(); if (!n) { toastIn('Upiši naziv lige'); return; } const id = 'l' + Date.now(); LIGE.push({ id, naziv: n, grupa: $('#ligaGrupa').value, kola: [] }); state.ligaTab = id; closeModal(); render(); return; }
  const mt = e.target.closest('[data-mftab]'); if (mt) { state.mfTab = mt.dataset.mftab; render(); return; }
  const ml = e.target.closest('[data-mile]');
  if (ml) { const m = MILESTONES.find((x) => x.id === ml.dataset.mile); if (m.dat) overlay(`<div class="mile-big">${m.glif}</div><h2>${m.naslov}</h2><p>${m.opis}</p><div class="meta">Otkriveno ${m.dat}</div><button class="btn block" data-fxclose>Super</button>`); else toastIn('Još je skriveno — otkrit će se kad ga ostvariš'); return; }
  const zl = e.target.closest('[data-zelja]'); if (zl) { const id = +zl.dataset.zelja, ima = state.zelje.includes(id); state.zelje = ima ? state.zelje.filter((x) => x !== id) : [...state.zelje, id]; render(); toastIn(ima ? 'Maknuto iz Omiljeno' : 'Dodano u Omiljeno'); return; }
  if (e.target.closest('[data-vidopen]')) { videoSheet(); return; }
  if (e.target.closest('[data-vidsend]')) { const f = $('#vidFile') && $('#vidFile').files[0]; const v = { igr: 'Ana Horvat', datoteka: f ? f.name : (IZAZOV.vrsta === 'foto' ? 'dres_ana.jpg' : 'trica_ana.mp4'), st: 'čeka', ana: true, tip: IZAZOV.vrsta };
    if (state.video) VIDEA.splice(VIDEA.indexOf(state.video), 1); VIDEA.unshift(v); state.video = v; closeOverlay(); render(); toastIn(IZAZOV.vrsta === 'foto' ? 'Fotografija poslana treneru' : 'Video poslan treneru');
    notify('admin', 'Novi rad za izazov', `Ana Horvat: ${v.datoteka}`); notify('trener', 'Novi rad za izazov', `Ana Horvat je poslala ${IZAZOV.vrsta === 'foto' ? 'fotografiju' : 'video'}: ${IZAZOV.naslov}`); return; }
  if (e.target.closest('[data-trrad]')) { trRadSheet(); return; }
  const tra = e.target.closest('[data-trradadm]'); if (tra) { const v = VIDEA[+tra.dataset.trradadm]; v.st = 'odobreno'; v.tko = 'admin'; const pl = PLAYERS.find((q) => q.ime === v.igr); if (pl) FALCOINI[pl.id] = r2(FALCOINI[pl.id] + IZAZOV.nagrada); toastIn('Admin je odobrio rad (popis još nije osvježen)'); return; }
  const mp = e.target.closest('[data-mapa]'); if (mp) { const k = +mp.dataset.mapa; state.admMapa = state.admMapa === k ? -1 : k; render(); return; }
  const vsk = e.target.closest('[data-vidskini]'); if (vsk) { const [mi, ri] = vsk.dataset.vidskini.split(':'); const f = mapeSve()[+mi]; toastIn(ri === 'sve' ? `Preuzimanje mape "${f.naziv}" (ZIP) — u prototipu se ne preuzima` : `Preuzimanje: ${f.radovi[+ri].datoteka} — u prototipu se ne preuzima`); return; }
  const vb = e.target.closest('[data-vidbrisi]'); if (vb) { const [mi, ri] = vb.dataset.vidbrisi.split(':'); mapeSve()[+mi].radovi.splice(+ri, 1); toastIn('Rad je obrisan iz mape'); render(); return; }
  const vk = e.target.closest('[data-vidok],[data-vidno]');
  if (vk) { const ok = vk.dataset.vidok !== undefined; const v = VIDEA[+(ok ? vk.dataset.vidok : vk.dataset.vidno)];
    if (v.st !== 'čeka') { toastIn(`Admin je već odlučio: ${v.st}. Ocjena admina vrijedi.`); closeModal(); render(); if (document.querySelector('.trrad') || uloga() === 'trener') trRadSheet(); return; }
    v.st = ok ? 'odobreno' : 'odbijeno'; v.tko = uloga() === 'trener' ? 'trener' : 'admin';
    const pl = PLAYERS.find((p) => p.ime === v.igr);
    if (ok && pl) { const n = IZAZOV.nagrada; FALCOINI[pl.id] = r2(FALCOINI[pl.id] + n); if (pl.id === IGR_ID) { FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: `Tjedni izazov: ${IZAZOV.naslov}`, iznos: n }); notify('igracica', 'Izazov odobren', `Dobila si +${fmt(n)} ${FLC} za tjedni izazov.`); notifyRodZadatak(n, v); } }
    else if (v.ana) { notify('igracica', 'Rad nije prihvaćen', 'Trener nije odobrio rad, pa je izazov zaključan do idućeg tjedna.'); notifyRodNeuspjeh(v); }
    render(); if (document.querySelector('.trrad')) trRadSheet(); return; }
  const am = e.target.closest('[data-admmj]');
  if (am) { const v = +am.dataset.admmj; if (v === 0) { state.admMj = { y: 2026, m: 10 }; state.admDan = '2026-11-24'; } else { let { y, m } = state.admMj; m += v; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } state.admMj = { y, m }; } render(); return; }
  if (e.target.closest('[data-pznovi]')) { POSLOVI.push({ id: Date.now(), dan: 0, naziv: 'Novi zadatak', rep: true, za: 'admin' }); render(); return; }
  const pzd = e.target.closest('[data-pzdel]'); if (pzd) { POSLOVI = POSLOVI.filter((p) => p.id !== +pzd.dataset.pzdel); toastIn('Zadatak je obrisan'); render(); return; }
  const pzf = e.target.closest('[data-pzfil]'); if (pzf) { state.pzFil = pzf.dataset.pzfil; render(); return; }
  const kt = e.target.closest('[data-kaltip]'); if (kt) { state.kalSkr = state.kalSkr || { tr: true }; state.kalSkr[kt.dataset.kaltip] = !state.kalSkr[kt.dataset.kaltip]; render(); return; }
  const fdo = e.target.closest('[data-fandon]'); if (fdo) { const n = +fdo.dataset.fandon; modal(`<div class="row spread" style="margin-bottom:6px"><h2>Donacija${n ? ' ' + n + ' €' : ''}</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
    <div class="field"><label>Ime</label><input class="input" id="fdIme" placeholder="Ime i prezime"></div><div class="field"><label>E-mail</label><input class="input" id="fdMail" type="email" placeholder="za potvrdu donacije"></div>
    ${n ? '' : '<div class="field"><label>Iznos (€)</label><input class="input" id="fdIzn" inputmode="numeric" placeholder="npr. 30"></div>'}
    <button class="btn red block" data-fandonok>Nastavi na plaćanje</button><small class="meta proto-only">Samo u prototipu: u pravoj aplikaciji se ovdje otvara plaćanje karticom.</small>`); return; }
  if (e.target.closest('[data-fandonok]')) { closeModal(); toastIn('Hvala na podršci! Poslat ćemo potvrdu na e-mail.'); return; }
  const fsp = e.target.closest('[data-fanspon]'); if (fsp) { modal(`<div class="row spread" style="margin-bottom:6px"><h2>${FAN_SPON[+fsp.dataset.fanspon][0]}</h2><button class="btn ghost sm xbtn" data-fxmodal aria-label="Zatvori">${ic('x', 18)}</button></div>
    <div class="field"><label>Ime / tvrtka</label><input class="input" placeholder="Naziv"></div><div class="field"><label>E-mail</label><input class="input" type="email" placeholder="za odgovor kluba"></div><div class="field"><label>Poruka (neobavezno)</label><textarea class="input" rows="3"></textarea></div>
    <button class="btn red block" data-fansponok>Pošalji upit</button>`); return; }
  if (e.target.closest('[data-fansponok]')) { closeModal(); toastIn('Upit je poslan. Klub će ti se javiti.'); return; }
  const tdg = e.target.closest('[data-trdg]'); if (tdg) { const [id, v] = tdg.dataset.trdg.split('|'); closeModal(); trDgOdgovori(+id, v, ''); return; }
  if (e.target.closest('[data-trdgrzok]')) { const n = $('#utkRazlogTxt'), t = n ? n.value.trim() : ''; if (t.length < 3) { toast('Upiši razlog nedolaska'); return; } trDgOdgovori(state.trDgRz, 'ne', t); return; }
  const sod = e.target.closest('[data-skoodg]'); if (sod) { const [id, v] = sod.dataset.skoodg.split('|'); closeModal(); if (v === 'ne') skolaNeSheet(id); else skolaOdgovori(id, 'da'); return; }
  if (e.target.closest('[data-skorzok]')) { const n = $('#utkRazlogTxt'), t = n ? n.value.trim() : ''; if (t.length < 3) { toast('Upiši razlog nedolaska'); return; } const id = state.skolaRz; closeModal(); skolaOdgovori(id, 'ne', t); return; }
  const sdg = e.target.closest('[data-skoladog]'); if (sdg) { skolaDogSheet(sdg.dataset.skoladog); return; }
  const rsl = e.target.closest('[data-rodsljedece]'); if (rsl) { state.rodPrik = 'kalendar'; state.rodKDan = rsl.dataset.rodsljedece; const [yy, mm] = rsl.dataset.rodsljedece.split('-').map(Number); state.rodKMj = { y: yy, m: mm - 1 }; location.hash = 'roditelj-raspored'; return; }
  const tp = e.target.closest('[data-trprik]'); if (tp) { state.trPrik = tp.dataset.trprik; render(); return; }
  const rp = e.target.closest('[data-rodprik]'); if (rp) { state.rodPrik = rp.dataset.rodprik; render(); return; }
  const rkm = e.target.closest('[data-rodkmj]'); if (rkm) { let { y, m } = state.rodKMj || { y: 2026, m: 10 }; m += +rkm.dataset.rodkmj; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } state.rodKMj = { y, m }; render(); return; }
  const rkd = e.target.closest('[data-rodkdan]'); if (rkd) { state.rodKDan = rkd.dataset.rodkdan; const [yy, mm] = rkd.dataset.rodkdan.split('-').map(Number); state.rodKMj = { y: yy, m: mm - 1 }; render(); return; }
  const rkf = e.target.closest('[data-rodkf]'); if (rkf) { const f = state.rodKF || (state.rodKF = {}); f[rkf.dataset.rodkf] = !f[rkf.dataset.rodkf]; render(); return; }
  const fm = e.target.closest('[data-fanmj]'); if (fm) { let { y, m } = state.fanMj || { y: 2026, m: 10 }; m += +fm.dataset.fanmj; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } state.fanMj = { y, m }; render(); return; }
  const tm = e.target.closest('[data-trmj]'); if (tm) { let { y, m } = state.trMj || { y: 2026, m: 10 }; m += +tm.dataset.trmj; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } state.trMj = { y, m }; render(); return; }
  const urz = e.target.closest('[data-utkrez]'); if (urz) { const [a, b] = urz.dataset.utkrez.split('|'); utkRezSheet(a, b); return; }
  if (e.target.closest('[data-utkrezx]')) { closeModal(); return; }
  const ure = e.target.closest('[data-utkrezedit]'); if (ure) { closeModal(); strSheet(ure.dataset.utkrezedit); return; }
  if (e.target.closest('[data-trutk]')) { closeModal(); utkTrSheet(0); return; }
  const tdl = e.target.closest('[data-trdol]'); if (tdl) { trDolKal(tdl.dataset.trdol); return; }
  const td = e.target.closest('[data-trdan]'); if (td) { state.trDan = td.dataset.trdan; render(); const src = document.getElementById('trdan-src'); if (src) modal(`<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-xl)">${src.dataset.naslov}</h2><button class="btn ghost sm xbtn" data-utkrezx aria-label="Zatvori">${ic('x', 18)}</button></div>${src.innerHTML}`); const mm = document.querySelector('.modal'); if (mm) mm.classList.add('mc'); return; }
  const eo = e.target.closest('[data-ekipaop]'); if (eo) { const m = state.ekipaOpen = state.ekipaOpen || {}; m[eo.dataset.ekipaop] = !m[eo.dataset.ekipaop]; render(); return; }
  if (e.target.closest('[data-povvise]')) { state.povN = (state.povN || 0) + 1; render(); return; }
  const pf = e.target.closest('[data-povf]'); if (pf) { state.povF = pf.dataset.povf; state.povN = 0; render(); return; }
  const ef = e.target.closest('[data-ekipaf]'); if (ef) { state.ekipaF = ef.dataset.ekipaf; render(); return; }
  const rm = e.target.closest('[data-rodmom]'); if (rm) { const ab = document.querySelector('.app-body'), st = ab ? ab.scrollTop : 0; state.rodMom = rm.dataset.rodmom; render(); const vr = () => { const nb = document.querySelector('.app-body'); if (nb) nb.scrollTop = st; }; vr(); setTimeout(vr, 0); return; }
  const fd = e.target.closest('[data-fandan]'); if (fd) { state.fanDan = fd.dataset.fandan; render(); return; }
  const ad = e.target.closest('[data-admdan]'); if (ad) { state.admDan = ad.dataset.admdan; render(); return; }
  const ipb = e.target.closest('[data-izpubl]'); if (ipb) { state.izPubl = ipb.dataset.izpubl; state.izTjedan = null; render(); return; }
  const iu = e.target.closest('[data-izuredi]');
  if (iu) { if (iu.dataset.izp) state.izPubl = iu.dataset.izp; state.izTjedan = +iu.dataset.izuredi; if (!location.hash.includes('admin-zadatak')) { location.hash = 'admin-zadatak'; } else render(); return; }
  const isp = e.target.closest('[data-izspremi]');
  if (isp) { const i = +isp.dataset.izspremi; const naslov = $('#izNaslov').value.trim(); if (!naslov) { toastIn('Upiši naslov izazova'); return; }
    const z = { vrsta: $('#izVrsta').value, naslov, opis: $('#izOpis').value.trim(), cilj: Math.max(1, Math.min(7, +$('#izCilj').value || 3)), prikljuci: true, nagrada: r2(Math.max(0, +$('#izNagrada').value || 0)), odradeno: 0, do: `nedjelje ${IZ_TJEDNI[i][1]} u 12:00` };
    if ($('#izObje') && $('#izObje').checked) { IZ_PLAN_SKOLE[i] = { ...z }; if (state.izPubl === 'skole') { IZ_PLAN[i] = { ...z }; if (i === 0) { Object.assign(IZAZOV, z); state.video = null; state.izPrikl = false; } } }
    if (i === 0 && state.izPubl === 'skole') IZ_PLAN_SKOLE[0] = z; else if (i === 0) { Object.assign(IZAZOV, z); state.video = null; state.izPrikl = false; notify('igracica', 'Novi tjedni izazov', 'Priključi se i otkrij što te čeka.'); notify('roditelj', 'Novi tjedni izazov', 'Za tvoju igračicu je objavljen novi tjedni izazov.'); } else izPlan()[i] = z;
    toastIn(i === 0 ? 'Izazov je objavljen' : 'Izazov je planiran'); render(); return; }
  const ib = e.target.closest('[data-izbrisi]'); if (ib) { izPlan()[+ib.dataset.izbrisi] = null; state.izTjedan = null; render(); return; }
  if (e.target.closest('[data-izskola]')) { izSkolaPrebaci(); return; }
  if (e.target.closest('[data-zhelp]')) { overlay(`<h2>Što je tjedni izazov?</h2>
    <p>Svaki tjedan, od <b>ponedjeljka u 00:01 do nedjelje u 12:00</b>, klub igračicama zadaje jedan izazov.</p>
    <p>Priključiti se možeš od nedjelje u 12:01 za idući tjedan, a izazov se priključenima otkriva u ponedjeljak u 00:01. <b>Izazov je tajna.</b> Naziv, opis i nagrada vide se tek kad se priključiš. Napredak se računa od trenutka priključivanja.</p>
    <p>Za ispunjen izazov dobivaš <b>dodatne Falcoine</b>, a iznos ovisi o težini izazova.</p>
    <p>Ako je izazov video ili fotografija, nakon uploada treba ga odobriti tvoj trener ili trenerica kako bi izazov bio u potpunosti izvršen.</p>
    <p>Video ili fotografiju možeš poslati <b>samo jednom tjedno</b>, zato pažljivo odaberi što šalješ.</p>
    <button class="btn block" data-fxclose>Razumijem</button>`); return; }
  if (e.target.closest('[data-flchelp]')) { overlay(`<div style="display:flex;justify-content:center">${coinSvg(56)}</div><h2>Što je FLC?</h2>
    <p><b>FLC</b> je kratica za <b>Falcoin</b>, virtualnu valutu kluba. Skupljaš ih dolascima na treninge i utakmice te bonusima, a mijenjaš ih za artikle u Ormaru.</p>
    <p><b>1 FLC = 1 €.</b> Ako ti Falcoina nema dovoljno za artikl, ostatak doplaćuješ gotovinom pri preuzimanju kod trenera.</p>
    <p>Falcoine možeš dobiti i <b>donacijom klubu</b> kod bilo kojeg trenera ili trenerice te osvajanjem u našim nagradnim igrama, online, na utakmicama i na događanjima.</p>
    <div class="section-title small" style="margin:6px 0 4px">Kako zarađuješ</div>
    <div class="card earn" style="box-shadow:none;border:1px solid var(--silver-100)"><div class="list">${FALCOIN_PRAVILA.map((r) => `<div class="row spread"><span style="font-size:var(--fs-sm)">${r.label}</span>${fc(r.iznos)}</div>`).join('')}</div></div>
    <button class="btn block" data-fxclose>Razumijem</button>`); return; }
  const rd = e.target.closest('[data-redeem]'); if (rd) { redeemSheet(+rd.dataset.redeem); return; }
  const sz = e.target.closest('[data-size]');
  if (sz && state.redeem) { state.redeem.size = sz.dataset.size; document.querySelectorAll('.sizes .size').forEach((b) => b.classList.toggle('on', b === sz)); const a = ORMAR.find((x) => x.id === state.redeem.id); $('#rdNote').innerHTML = rdNote(a, state.redeem.f); $('#rdBtn').textContent = rdBtn(a, state.redeem.f, state.redeem.size); return; }
  const vo = e.target.closest('[data-velopen]'); if (vo) { const p = PLAYERS.find((x) => x.id === +vo.dataset.velopen), vl = velOd(p);
    overlay(`<h2>Moje veličine</h2><div class="meta" style="margin-top:-4px">Za odjevne predmete iz Ormara. Možeš ih promijeniti kad god želiš.</div>
      <label class="vel-row"><span>Veličina majice</span><select id="velMajica"><option value="">Odaberi</option>${MAJICE.map((m) => `<option ${m === vl.majica ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      <label class="vel-row"><span>Veličina noge</span><select id="velNoga"><option value="">Odaberi</option>${NOGE.map((m) => `<option ${m === vl.noga ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      <button class="btn red block" data-velsave="${p.id}">Spremi</button><button class="btn ghost block" data-fxclose>Odustani</button>`); return; }
  const vs = e.target.closest('[data-velsave]'); if (vs) { const p = PLAYERS.find((x) => x.id === +vs.dataset.velsave), vl = velOd(p); vl.majica = $('#velMajica').value || null; vl.noga = $('#velNoga').value || null; closeOverlay(); render(); toastIn('Veličine su spremljene'); return; }
  const ts = e.target.closest('[data-tsize]'); if (ts) { (state.ormarVel = state.ormarVel || {})[+ts.dataset.aid] = ts.dataset.tsize; render(); return; }
  const ok = e.target.closest('[data-okat]'); if (ok) { state.ormarKat = ok.dataset.okat; render(); return; }
  const rk = e.target.closest('[data-redeemok]');
  if (rk) { const a = ORMAR.find((x) => x.id === +rk.dataset.redeemok); const v = a.velicine.find((x) => x.v === state.redeem.size); const fanK = uloga() === 'fan', rod = uloga() === 'roditelj' || fanK;
    const rodF = uloga() === 'roditelj' && $('#rdFalc') && $('#rdFalc').checked;
    const f = rodF ? r2(Math.min(saldoOd(IGR_ID), a.cijena)) : rod ? 0 : r2(Math.min(state.redeem.f || 0, saldo(), a.cijena)); const cash = r2(a.cijena - f); const pre = !(v.n > 0);
    if (rodF) { if (!pre) v.n--; const nv = { igr: 'Ana Horvat', artikl: a.ime, velicina: v.v, pre, cijena: a.cijena, f, gotovina: cash, dat: '26.11.2026.', st: 'čeka djevojčicu', izvor: 'roditelj' }; NARUDZBE.unshift(nv); notify('igracica', 'Roditelj želi platiti tvojim Falcoinima', `${a.ime} (${v.v}): ${fmt(f)} ${FLC}${cash > 0 ? ` + ${fmt(cash)} € gotovinom` : ''}. Ti odlučuješ: odobri ili odbij.`, nv); closeOverlay(); render(); toastIn('Poslano Ani na odobrenje'); return; }
    if (!rod) FALCOINI[IGR_ID] = r2(FALCOINI[IGR_ID] - f); if (!pre) v.n--;
    const senO = igrSen() && !rod; const nov = { igr: fanK ? 'Prijatelj kluba' : senO ? 'Tena Perić' : 'Ana Horvat', artikl: a.ime, velicina: v.v, pre, cijena: a.cijena, f, gotovina: cash, dat: '26.11.2026.', st: rod || senO ? 'čeka' : 'čeka roditelja', izvor: fanK ? 'fan' : rod ? 'roditelj' : 'igracica' }; NARUDZBE.unshift(nov);
    if (fanK) { notify('admin', 'Nova narudžba u Webshopu (Prijatelj kluba)', `${a.ime} (${v.v}) · naplatiti ${fmt(cash)} € gotovinom pri preuzimanju`); closeOverlay(); render(); toastIn('Narudžba poslana — klub će se javiti e-mailom'); return; }
    if (rod) { notify('admin', 'Nova narudžba u Webshopu (roditelj)', `Ana Horvat: ${a.ime} (${v.v}) · iznenađenje, ne najavljivati igračici · naplatiti ${fmt(cash)} €`); closeOverlay(); render(); toastIn('Narudžba poslana — Ana ne zna'); return; }
    if (f > 0) FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: `Rezervirano: ${a.ime} (${v.v})`, iznos: -f });
    if (senO) { notify('admin', 'Nova narudžba u Webshopu', `Tena Perić: ${a.ime} (${v.v})${cash > 0 ? ` · naplatiti ${fmt(cash)} €` : ''}`); closeOverlay(); render(); toastIn('Narudžba poslana klubu (bez odobrenja roditelja)'); return; }
    notify('roditelj', 'Ana je izabrala artikl u Ormaru', `${a.ime} (${v.v}), ${fmt(a.cijena)}${cash > 0 ? ` · doplata ${fmt(cash)} €` : ''}. Pogledaj i odobri.`, nov);
    closeOverlay(); render(); toastIn('Poslano roditelju na odobrenje'); return; }
  const ng = e.target.closest('[data-notgo]'); if (ng && !e.target.closest('button')) { const l = OBAVIJESTI[uloga()] || [], n = l[+ng.dataset.notgo]; if (n) { n.nova = false; const b = ng.querySelector('[data-notord],[data-notrad],[data-notfoto],[data-dokvidi]'); if (b) { b.click(); return; } const c = notifCilj(n); if (c && c !== 'akcija') { const nid = notifNovost(n); closeOverlay(); if (c === 'trener-chat') { setTimeout(chatOverlay, 490); return; } setTimeout(() => { if (location.hash.slice(1) === c) render(); else location.hash = c; if (nid) setTimeout(() => { const kt = document.querySelector(`[data-news="${nid}"]`); if (kt) kt.click(); }, 200); }, 490); } } return; }
  const nr = e.target.closest('[data-notrad]');
  if (nr) { const r = (OBAVIJESTI[uloga()] || [])[+nr.dataset.notrad].rad; const foto = r.tip === 'foto';
    overlay(`${r.ok ? `<div style="display:flex;justify-content:center">${coinSvg(48)}</div><h2>Izazov ispunjen!</h2><div class="meta" style="text-align:center">${r.naslov} · Ana je osvojila ${fmt(r.nagrada)} ${FLC}</div>` : `<h2>Izazov nije ispunjen</h2><div class="meta" style="text-align:center">${r.naslov} · trener nije odobrio ${foto ? 'fotografiju' : 'video'}</div>`}
      <button class="btn red block" data-roddl="${r.datoteka}" data-dani="${r.dani || 0}" data-tip="${r.tip}">${ic('download', 18)} Preuzmi ${foto ? 'fotografiju' : 'video'}</button><button class="btn ghost block" data-fxclose>Zatvori</button>`); return; }
  const rdl = e.target.closest('[data-roddl]'); if (rdl && +rdl.dataset.dani > 14) { const foto = rdl.dataset.tip === 'foto';
    overlay(`<h2>Datoteka je izbrisana</h2><p style="text-align:center">${foto ? 'Ova fotografija je izbrisana' : 'Ovaj video je izbrisan'} iz Arhive nakon isteka 14 dana od uploada.</p><button class="btn block" data-fxclose>Razumijem</button>`); return; }
  if (rdl) { toastIn(`Preuzimanje: ${rdl.dataset.roddl} — u prototipu se ne preuzima`); return; }
  const nfo = e.target.closest('[data-notfoto]');
  if (nfo) { const id = nfo.dataset.notfoto, u = (state.fotoCeka || {})[id], q = PLAYERS.find((x) => String(x.id) === String(id));
    overlay(u ? `<h2>Nova fotografija: ${q.ime.split(' ')[0]}</h2><div class="meta" style="text-align:center;margin-bottom:8px">Ako odobriš, vidjet će je klub, treneri i ostali. Do tada svi vide staru.</div><div class="foto-big"><img src="${u}" alt="${q.ime}"></div><div class="row" style="gap:8px;margin-top:12px"><button class="btn red grow" data-fotook="${id}">Odobri</button><button class="btn ghost grow" data-fotono="${id}">Odbij</button></div>` : `<h2>Fotografija</h2><p style="text-align:center">Ovaj zahtjev je već riješen ili ga je ${q.ime.split(' ')[0]} zamijenila novijim.</p><button class="btn ghost block" data-fxclose>Zatvori</button>`); return; }
  const fok = e.target.closest('[data-fotook],[data-fotono]');
  if (fok) { const ok = fok.dataset.fotook !== undefined, id = ok ? fok.dataset.fotook : fok.dataset.fotono, u = (state.fotoCeka || {})[id]; if (u) { if (ok) { (state.fotoIgr = state.fotoIgr || {})[id] = u; notify('igracica', 'Fotografija je odobrena', 'Roditelj je odobrio tvoju novu profilnu fotografiju. Sad je vide svi.'); } else notify('igracica', 'Roditelj nije odobrio fotografiju', 'Tvoja nova profilna fotografija nije odobrena. Ostaje prijašnja.'); delete state.fotoCeka[id]; }
    closeOverlay(); render(); toastIn(ok ? 'Fotografija odobrena' : 'Fotografija odbijena'); return; }
  const no = e.target.closest('[data-notord]');
  if (no) { const nt = (OBAVIJESTI[uloga()] || [])[+no.dataset.notord]; const o = nt && nt.narudzba; const i = NARUDZBE.indexOf(o);
    overlay(`<h2>Narudžba iz Ormara</h2>${o.st === 'čeka djevojčicu' ? narudzbaKartica({ n: o, i }, uloga() === 'igracica' ? 'dijete' : false) : o.st === 'čeka roditelja' ? narudzbaKartica({ n: o, i }, true) : `${narudzbaKartica({ n: o, i }, false).replace(/<div class="vid-state[\s\S]*$/, '')}<div class="vid-state ${o.st === 'odbijeno' ? 'no' : 'ok'}"><span class="vs-t">${o.st === 'odbijeno' ? 'Odbijeno' : 'Već odobreno'}</span></div></div>`}<button class="btn ghost block" data-fxclose>Zatvori</button>`); return; }
  const dj = e.target.closest('[data-dijok],[data-dijno]');
  if (dj) { const ok = dj.dataset.dijok !== undefined, n = NARUDZBE[+(ok ? dj.dataset.dijok : dj.dataset.dijno)];
    if (ok) { FALCOINI[IGR_ID] = r2(FALCOINI[IGR_ID] - n.f); if (n.f > 0) FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: `Plaćeno: ${n.artikl} (${n.velicina}), odobrila si roditelju`, iznos: -n.f }); n.st = 'čeka'; notify('roditelj', 'Ana je odobrila plaćanje', `${n.artikl} (${n.velicina}) plaćen je njezinim Falcoinima. Artikl se preuzima kod trenera.`); notify('admin', 'Nova narudžba u Webshopu (roditelj + Falcoini)', `Ana Horvat: ${n.artikl} (${n.velicina}) · ${fmt(n.f)} FLC${n.gotovina > 0 ? ` + naplatiti ${fmt(n.gotovina)} €` : ''} · odobrila igračica`); toastIn('Odobreno'); }
    else { n.st = 'odbijeno'; const a = ORMAR.find((x) => x.ime === n.artikl), vv = a && a.velicine.find((x) => x.v === n.velicina); if (vv && vv.n !== null && !n.pre) vv.n++; notify('roditelj', 'Ana nije odobrila plaćanje', `${n.artikl} (${n.velicina}): Ana ne želi platiti svojim Falcoinima. Narudžba je otkazana.`); toastIn('Odbijeno'); }
    closeOverlay(); render(); return; }
  const ro = e.target.closest('[data-rodok],[data-rodno]');
  if (ro) { const ok = ro.dataset.rodok !== undefined; const n = NARUDZBE[+(ok ? ro.dataset.rodok : ro.dataset.rodno)];
    if (ok) { n.st = 'čeka'; notify('admin', 'Nova narudžba u Webshopu', `Ana Horvat: ${n.artikl} (${n.velicina}), ${fmt(n.cijena)}${n.gotovina > 0 ? ` · naplatiti ${fmt(n.gotovina)} €` : ''} · odobrio roditelj`); notify('igracica', 'Roditelj je odobrio narudžbu', `${n.artikl} (${n.velicina}) — preuzmi na treningu kod trenera.`); toastIn('Odobreno — narudžba ide klubu'); }
    else { n.st = 'odbijeno'; const a = ORMAR.find((x) => x.ime === n.artikl); const vv = a && a.velicine.find((x) => x.v === n.velicina); if (vv && vv.n !== null && !n.pre) vv.n++;
      FALCOINI[IGR_ID] = r2(FALCOINI[IGR_ID] + n.f); if (n.f > 0) FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: `Povrat: ${n.artikl} (roditelj nije odobrio)`, iznos: n.f }); notify('igracica', 'Roditelj nije odobrio narudžbu', `${n.artikl} (${n.velicina}) — Falcoini su vraćeni na stanje.`); toastIn('Odbijeno — Falcoini vraćeni Ani'); }
    closeOverlay(); render(); return; }
  const qt = e.target.closest('[data-qrtip]'); if (qt) { state.qrTip = qt.dataset.qrtip; const pq = document.querySelector('.m-overlay.m-top:not(.closing)[data-panel="qr"] .m-sheet'); if (pq) pq.innerHTML = qrPanel(); else render(); return; }
  const od = e.target.closest('[data-ordodbij]'); if (od) { const n = NARUDZBE[+od.dataset.ordodbij]; if (n.st === 'odbijena') { n.vraceno = false; ordSync(n); } else { n.st = 'odbijena'; ordVrati(n); } render(); ordSheet(+od.dataset.ordodbij); toast('Status: ' + ORD_ST[n.st][0]); return; }
  const oo = e.target.closest('[data-ordopen]'); if (oo) { ordSheet(+oo.dataset.ordopen); return; }
  const ot = e.target.closest('[data-otkazi]');
  if (ot) { const n = NARUDZBE[+ot.dataset.otkazi]; n.st = 'otkazano'; const pl = PLAYERS.find((p) => p.ime === n.igr); const a = ORMAR.find((x) => x.ime === n.artikl); const vv = a && a.velicine.find((x) => x.v === n.velicina); if (vv && vv.n !== null && !n.pre) vv.n++;
    if (pl) { FALCOINI[pl.id] = r2(FALCOINI[pl.id] + n.f); if (pl.id === IGR_ID && n.f > 0) FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: `Povrat: ${n.artikl} (otkazano)`, iznos: n.f }); } render(); return; }
  const fg = e.target.closest('[data-fcgive]');
  if (fg) { const sign = +fg.dataset.fcgive, id = +$('#fcWho').value, n = r2(Math.abs(+$('#fcAmt').value)), why = $('#fcWhy').value.trim(), err = $('#fcErr'); const ime = PLAYERS.find((p) => p.id === id).ime;
    if (!n) { err.textContent = 'Upiši iznos'; return; }
    if (sign < 0 && !why) { err.textContent = 'Za oduzimanje upiši razlog'; return; }
    if (sign < 0 && FALCOINI[id] < n) { err.textContent = `${ime} ima samo ${fmt(FALCOINI[id])}`; return; }
    FALCOINI[id] = r2(FALCOINI[id] + sign * n);
    if (id === IGR_ID) FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: why || 'Ručno dodijeljeno', iznos: sign * n });
    state.fcMsg = `${sign > 0 ? 'Dodijeljeno' : 'Oduzeto'} ${fmt(n)} — ${ime}, novo stanje ${fmt(FALCOINI[id])}`; render(); return; }
  if (e.target.closest('[data-newpost]')) { newPostSheet(); return; }
  if (e.target.closest('[data-pravilonovo]')) { modal(`<div class="row spread" style="margin-bottom:12px"><h2 style="font-size:var(--fs-xl)">Novo pravilo bodovanja</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
      <div class="stack"><div class="field"><label>Za što se dobivaju Falcoini</label><input class="input" id="prNaziv" placeholder="npr. Pomoć pri postavljanju dvorane"></div>
      <div class="field"><label>Iznos (FLC)</label><input class="input" id="prIznos" type="number" min="0" step="0.01" inputmode="decimal" value="1.00"></div><small class="err" id="prErr"></small>
      <div class="row" style="gap:10px"><button class="btn ghost grow" data-close>Odustani</button><button class="btn red grow" data-pravilosave>Dodaj pravilo</button></div></div>`); return; }
  if (e.target.closest('[data-pravilosave]')) { const label = $('#prNaziv').value.trim(), iznos = r2(Math.max(0, +$('#prIznos').value || 0));
    if (!label) { $('#prErr').textContent = 'Upiši naziv pravila'; return; } if (!iznos) { $('#prErr').textContent = 'Upiši iznos veći od 0'; return; }
    FALCOIN_PRAVILA.push({ k: 'p' + Date.now(), label, iznos, vlastito: true }); closeModal(); render(); toastIn('Pravilo dodano'); return; }
  const prb = e.target.closest('[data-pravilobrisi]'); if (prb) { const i = FALCOIN_PRAVILA.findIndex((x) => x.k === prb.dataset.pravilobrisi); if (i >= 0) FALCOIN_PRAVILA.splice(i, 1); render(); toastIn('Pravilo obrisano'); return; }
  if (e.target.closest('[data-newpoll]')) { pollSheet(); return; }
  if (e.target.closest('[data-pollopt]')) { const w = $('#pollOpts'); if (w && w.children.length < 6) { const i = document.createElement('input'); i.className = 'input'; i.name = 'opcija'; i.placeholder = `Odgovor ${w.children.length + 1}`; w.appendChild(i); i.focus(); if (w.children.length >= 6) e.target.closest('[data-pollopt]').hidden = true; } return; }
  const anVote = e.target.closest('[data-pollvote]'); if (anVote) { const [id, i] = anVote.dataset.pollvote.split('|').map(Number), n = NOVOSTI.find((x) => x.id === id), ul = uloga();
    if (!n || !n.anketa || anketaZatvorena(n)) return; state.glasovi = state.glasovi || {}; let cur = mojGlas(n, ul);
    cur = n.anketa.visestruko ? (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].sort()) : [i]; state.glasovi[glasKljuc(n, ul)] = cur;
    const box = anVote.closest('[data-poll]'); if (box) box.outerHTML = anketaHtml(n, ul); toastIn(cur.length ? 'Odgovor spremljen' : 'Odgovor povučen'); return; }
  const anPods = e.target.closest('[data-pollpodsjeti]'); if (anPods) { const n = NOVOSTI.find((x) => x.id === +anPods.dataset.pollpodsjeti); if (n) { const ceka = Math.max(0, n.od - anketaOdg(n));
    novUloge(n).forEach((ul) => { if (!mojGlas(n, ul).length && OBAVIJESTI[ul]) notify(ul, 'Podsjetnik: anketa', `Odgovori na anketu „${n.naslov}”.`); }); toastIn(`Podsjetnik poslan: ${ceka} osoba`); } return; }
  const nd1 = e.target.closest('[data-novdup]'); if (nd1) { const n = NOVOSTI.find((x) => x.id === +nd1.dataset.novdup); if (n) { const k = { ...n, id: Date.now(), draft: true, pin: false, citalo: 0, dat: '24.11.2026.', naslov: n.naslov + ' (kopija)', od: novOd(n.grupa, novUloge(n)) }; if (n.anketa) k.anketa = { opcije: n.anketa.opcije.slice(), brojevi: n.anketa.opcije.map(() => 0), odg: 0, visestruko: !!n.anketa.visestruko, anonimno: !!n.anketa.anonimno, trajanje: 2, rok: null }; NOVOSTI.unshift(k); closeModal(); render(); k.anketa ? pollSheet(k) : newPostSheet(k); toastIn('Kopija je spremljena kao skica. Uredi je pa objavi.'); } return; }
  const nd2 = e.target.closest('[data-novskuredi]'); if (nd2) { const n = NOVOSTI.find((x) => x.id === +nd2.dataset.novskuredi); if (n) { closeModal(); n.anketa ? pollSheet(n) : newPostSheet(n); } return; }
  const nb = e.target.closest('[data-novbrisi]'); if (nb) { const n = NOVOSTI.find((x) => x.id === +nb.dataset.novbrisi); if (n) { if (n.draft) { novBrisi(n.id); render(); toastIn('Skica je obrisana'); } else modal(`<h2 style="font-size:var(--fs-xl)">Obrisati objavu?</h2><p style="margin-top:8px">„${n.naslov}” nestaje svima koji su je vidjeli i ne može se vratiti.</p><div class="row" style="gap:10px;margin-top:16px"><button class="btn ghost" data-close>Odustani</button><button class="btn" style="background:var(--red);color:#fff" data-novbrisipot="${n.id}">Obriši</button></div>`); } return; }
  const nbp = e.target.closest('[data-novbrisipot]'); if (nbp) { novBrisi(+nbp.dataset.novbrisipot); closeModal(); render(); toastIn('Objava je obrisana'); return; }
  const nd3 = e.target.closest('[data-novskdel]'); if (nd3) { novBrisi(+nd3.dataset.novskdel); closeModal(); render(); toastIn('Skica je obrisana'); return; }
  const nd4 = e.target.closest('[data-novobjavi]'); if (nd4) { const n = NOVOSTI.find((x) => x.id === +nd4.dataset.novobjavi); if (n) { if (n.anketa && n.anketa.opcije.filter(Boolean).length < 2) { closeModal(); pollSheet(n); toastIn('Anketa treba barem dva odgovora'); return; } novBrisi(n.id); delete n.draft; n.id = Date.now(); n.dat = '24.11.2026.'; n.od = novOd(n.grupa, novUloge(n)); if (n.anketa) n.anketa.rok = anketaRok(n.anketa.trajanje || 2); NOVOSTI.unshift(n); novPush(n); closeModal(); render(); toastIn('Skica je objavljena, push obavijest je poslana'); } return; }
  const nd5 = e.target.closest('[data-novskica]'), nd6 = e.target.closest('[data-anskica]');
  if (nd5 || nd6) { const f = $(nd5 ? '#novostForm' : '#anketaForm'), z = novZapisForm(f); if (!z.naslov) { showErr(f, 'naslov', 'Upiši barem naslov'); return; }
    if (!z.uloge.length) z.uloge = ['roditelj', 'igracica', 'trener'];
    const k = { id: state.novDraftId || Date.now(), draft: true, ...z, oznaka: nd6 ? 'Anketa' : z.oznaka, dat: '24.11.2026.', citalo: 0, od: novOd(z.grupa, z.uloge) };
    if (nd5) { if (state.novFotoTmp) k.foto = state.novFotoTmp; } else { const opc = [...f.querySelectorAll('[name=opcija]')].map((x) => x.value.trim()).filter(Boolean), d = readForm(f); k.anketa = { opcije: opc, brojevi: opc.map(() => 0), odg: 0, visestruko: !!d.visestruko, anonimno: !!d.anonimno, trajanje: +d.trajanje || 2, rok: null }; }
    const i = NOVOSTI.findIndex((x) => x.id === k.id); if (i >= 0) NOVOSTI[i] = k; else NOVOSTI.unshift(k); state.novDraftId = null; closeModal(); render(); toastIn('Skica je spremljena, nitko je još ne vidi'); return; }
  const novk = e.target.closest('[data-novotv]'); if (novk && NOVOSTI.find((x) => x.id === +novk.dataset.novotv && x.draft)) { const n = NOVOSTI.find((x) => x.id === +novk.dataset.novotv); modal(`<div class="row spread" style="margin-bottom:12px"><div>${chip('Skica', 'warn')} ${chip(n.oznaka, OZNAKE[n.oznaka] || 'navy')}</div><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>${novostCover(n)}<h2 style="font-size:var(--fs-xl);margin:14px 0 4px">${n.naslov}</h2><div class="meta">${novPublika(n)} · još nije objavljeno</div><p style="margin-top:12px">${n.tekst || ''}</p>${n.anketa ? `<div class="stack" style="gap:6px;margin-top:8px">${n.anketa.opcije.map((o) => `<div class="poll-opt">${o}</div>`).join('')}</div>` : ''}<div class="row" style="gap:8px;margin-top:16px"><button class="btn ghost" data-novskdel="${n.id}">${ic('trash', 16)} Obriši</button><button class="btn ghost grow" data-novskuredi="${n.id}">${ic('edit', 16)} Uredi</button><button class="btn red grow" data-novobjavi="${n.id}">Objavi i pošalji push</button></div>`); return; }
  if (novk) { const n = NOVOSTI.find((x) => x.id === +novk.dataset.novotv); if (n) modal(`<div class="row spread" style="margin-bottom:12px"><div>${chip(n.oznaka, OZNAKE[n.oznaka] || 'navy')}</div><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>${novostCover(n)}<h2 style="font-size:var(--fs-xl);margin:14px 0 4px">${n.naslov}</h2><div class="meta">${n.dat} · ${novPublika(n)} · ${n.citalo ? `pročitalo ${n.citalo} / ${n.od}` : 'nitko nije pročitao'}</div><p style="margin-top:12px">${n.tekst}</p>${n.anketa ? anketaAdmin(n) : ''}<div class="row" style="gap:10px;margin-top:14px"><label class="btn ghost sm" style="cursor:pointer">${ic('upload', 16)} ${n.foto ? 'Promijeni' : 'Dodaj'} fotografiju<input type="file" accept="image/*" hidden data-novfoto="${n.id}"></label>${n.foto ? `<button class="btn ghost sm" data-novfotoukloni="${n.id}">Ukloni fotografiju</button>` : ''}</div><small class="meta">${NOV_FOTO_INFO}</small>${n.auto ? '' : `<div class="row" style="margin-top:14px"><button class="btn ghost sm" data-novdup="${n.id}">${ic('file', 16)} Dupliciraj kao skicu</button></div>`}`); return; }
  const nfu = e.target.closest('[data-novfotoukloni]'); if (nfu) { const n = NOVOSTI.find((x) => x.id === +nfu.dataset.novfotoukloni); if (n) { delete n.foto; closeModal(); render(); toastIn('Fotografija uklonjena, vraćena je zadana ilustracija'); } return; }
  const nw = e.target.closest('[data-news]');
  if (nw) { const id = +nw.dataset.news, n = NOVOSTI.find((x) => x.id === id); if (!n) return;
    overlay(`<div class="row spread" style="margin-bottom:10px"><div class="row" style="gap:8px">${chip(n.oznaka, OZNAKE[n.oznaka] || 'navy')}${n.grupa !== 'Svi' ? chip(novGrupaOpis(n.grupa)) : ''}</div><button class="btn ghost sm xbtn" data-fxclose aria-label="Zatvori">${ic('x', 18)}</button></div>
      <div class="nov-cover" style="border-radius:14px;overflow:hidden"><img src="${novostSlika(n, true)}" alt=""></div>
      <h2 style="font-size:var(--fs-xl);margin:14px 0 4px">${n.naslov}</h2>${novPodn(n)}<div class="meta">${n.dat}</div>${n.tekst ? `<p style="margin-top:12px;line-height:1.55">${n.tekst}</p>` : ''}${n.anketa ? anketaHtml(n) : ''}`, 'news-sheet');
    if (citanoSet().add(id) && nw.classList.contains('unread')) { nw.classList.remove('unread'); const dot = nw.querySelector('.dot'); if (dot) dot.remove(); const sub = $('.app-header .sub'); if (sub) sub.textContent = neprocitano() ? `${neprocitano()} nepročitano` : 'Sve pročitano'; } return; }
  const pr = e.target.closest('[data-profil]');
  if (pr) { state.profil = +pr.dataset.profil; state.apfTab = 'osnovno'; const u = location.hash.slice(1).split('-')[0]; location.hash = u === 'admin' ? 'admin-profil' : `${u}-igracica`; return; }
  if (e.target.closest('[data-bell]')) { if (hdrToggle('bell')) return; overlay(`<div class="row spread" style="margin-bottom:6px"><h2 data-notpanel>Obavijesti</h2><button class="btn ghost sm xbtn" data-fxclose aria-label="Zatvori">${ic('x', 18)}</button></div>${bellList()}`, 'm-top'); setTimeout(() => { const pn = document.querySelector('.m-overlay.m-top:not(.closing) [data-notpanel]'); if (pn) { markRead(); document.querySelectorAll('.m-overlay.m-top .row.notif.new').forEach((x) => x.classList.remove('new')); } }, 1000); return; }
  if (e.target.closest('[data-bell-admin]')) { modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">Obavijesti</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>${bellList()}`); markRead(); return; }
  const dgd = e.target.closest('[data-dogdodijeli]'); if (dgd) { const d = QR_DOGADAJI[+dgd.dataset.dogdodijeli], v = r2(parseFloat(document.getElementById('dogAmt' + dgd.dataset.dogdodijeli).value) || 0);
    if (!(v > 0)) { toast('Upiši iznos veći od 0'); return; } d.dodijeljeno = v; d.ids.forEach((id) => { FALCOINI[id] = r2((FALCOINI[id] || 0) + v); });
    if (d.ids.includes(IGR_ID)) { FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: d.naziv, iznos: v }); notify('igracica', 'Falcoini za događaj', `Dobila si +${fmt(v)} ${FLC} za dolazak na „${d.naziv}“.`); notify('roditelj', 'Falcoini za događaj', `Ana je dobila +${fmt(v)} ${FLC} za dolazak na „${d.naziv}“.`); }
    render(); toast(`Dodijeljeno ${fmt(v)} ${FLC} za ${d.ids.length} igračica`); return; }
  const bnz = e.target.closest('[data-bonus]'); if (bnz) { const msg = zakljuciBonus(bnz.dataset.bonus); render(); toast(msg); return; }
  if (e.target.closest('[data-attsave]')) {
    const lista = PLAYERS.slice(0, 8); let dano = 0, vraceno = 0, zbroj = 0;
    lista.forEach((p) => {
      if (att[p.id] && !awarded[p.id]) { const n = pravilo(kasn[p.id] ? 'trening_kasnjenje' : 'trening'); awarded[p.id] = true; awardedIznos[p.id] = n; zbroj = r2(zbroj + n); FALCOINI[p.id] = r2((FALCOINI[p.id] || 0) + n); dano++;
        if (p.id === IGR_ID) { FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: 'Trening U14 · 17:30', iznos: n });
          notify('igracica', 'Falcoini za dolazak', `Dobila si +${fmt(n)} Falcoin za dolazak na trening U14 (24.11.)${kasn[IGR_ID] ? ` (kašnjenje od ${kasn[IGR_ID]} min nosi manje Falcoina)` : ''}. Novo stanje: ${fmt(saldo())}.`);
          notify('roditelj', 'Falcoini za dolazak', `${p.ime} je dobila +${fmt(n)} Falcoin za dolazak na trening U14 (24.11.).`); } }
      else if (!att[p.id] && awarded[p.id]) { const n = awardedIznos[p.id] != null ? awardedIznos[p.id] : pravilo('trening'); awarded[p.id] = false; FALCOINI[p.id] = r2(Math.max(0, FALCOINI[p.id] - n)); vraceno++;
        if (p.id === IGR_ID) { state.skenirano = false; FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: 'Ispravak dolaska · Trening U14', iznos: -n });
          notify('igracica', 'Ispravak dolaska', `Dolazak na trening U14 (24.11.) je ispravljen, ${fmt(n)} Falcoin je oduzet.`); } }
    });
    DOLAZAK_TJEDAN['1-U14-17:30'] = att[IGR_ID] ? (kasn[IGR_ID] && rano[IGR_ID] ? 'kr' : kasn[IGR_ID] || (rano[IGR_ID] ? 'rano' : 'da')) : 'ne';
    // ispravak dolaska nakon dodijeljenog bonusa: izostanak prekida niz pa se bonus automatski poništava
    let bonVraceno = 0;
    lista.forEach((p) => { if (bezIzostankaTjedan(p)) return; ['tjedan', 'mjesec'].forEach((k) => { const n = bonusDano[k][p.id]; if (!n) return; delete bonusDano[k][p.id]; FALCOINI[p.id] = r2(Math.max(0, FALCOINI[p.id] - n)); bonVraceno++;
      if (p.id === IGR_ID) { FALCOIN_POVIJEST.unshift({ dat: 'Danas', opis: `Bonus poništen (izostanak) · ${k === 'tjedan' ? 'cijeli tjedan' : 'cijeli mjesec'}`, iznos: -n }); notify('igracica', 'Bonus poništen', `Dolazak je ispravljen u izostanak pa je bonus za ${k === 'tjedan' ? 'cijeli tjedan' : 'cijeli mjesec'} (−${fmt(n)} ${FLC}) poništen.`); notify('roditelj', 'Bonus poništen', `${p.ime} ima ispravljen izostanak pa je bonus za ${k === 'tjedan' ? 'cijeli tjedan' : 'cijeli mjesec'} (−${fmt(n)} ${FLC}) poništen.`); } }); });
    toastIn(dano || vraceno || bonVraceno ? `Spremljeno · dodijeljeno ${fmt(zbroj)} Falcoina za ${dano} ${dano === 1 ? 'igračicu' : 'igračica'}${vraceno ? `, vraćeno ${vraceno}` : ''}${bonVraceno ? `, poništeno bonusa: ${bonVraceno}` : ''}` : ''); return;
  }
  const rs = e.target.closest('[data-rsvp]');
  if (e.target.closest('[data-regizbor]')) { regIzborSheet(); return; }
  const rgo = e.target.closest('[data-regopt]'); if (rgo) { regIzborOdaberi(rgo.dataset.regopt); return; }
  if (e.target.closest('[data-uplatnica]')) { const b = e.target.closest('[data-uplatnica]'), mj = b.dataset.uplmj, x = mj && CL_ROKOVI.find((y) => String(y[0]) === mj), old = { ...UPL_MJ }; if (x) Object.assign(UPL_MJ, { god: x[2], mj: x[0], naziv: x[1], rok: x[3] }); uplSheet(+b.dataset.uplatnica); Object.assign(UPL_MJ, old); return; }
  const dp = e.target.closest('[data-dugpodsj]'); if (dp) { const l = PLAYERS.filter((p) => !p.neaktivna && p.clanarina === 'late' && (dp.dataset.dugpodsj === 'sve' || +dp.dataset.dugpodsj === p.id)); if (!l.length) return; state.dugPod = l.map((p) => p.id);
    modal(`<h3 style="margin:0 0 8px">Pošalji podsjetnik za dugovanje</h3><div class="meta" style="margin-bottom:10px">${l.length === 1 ? l[0].ime : l.length + ' članica'} · neplaćeno: ${DUG_MJ.map((m) => m[1]).join(', ')} 2026. · ukupno ${fmt(l.reduce((z, p) => z + uplIznosP(p) * DUG_MJ.length, 0))} €. Roditelj dobiva jedan mail po djetetu: popis neplaćenih mjeseci i uz svaki njegova uplatnica s vlastitim pozivom na broj.</div>
    <div class="field"><label>Kako poslati</label><div class="stack" style="gap:6px"><label class="row" style="gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="dugKanMail" checked> E-mail (popis mjeseci, uplatnice i 2D barkodovi)</label><label class="row" style="gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="dugKanApp" checked> Obavijest u aplikaciji (push)</label></div></div>
    <div class="meta" style="margin:10px 0">Primjer maila${l.length > 1 ? ' (za ' + l[0].ime + ')' : ''}:</div>${dugovanjeMail(l[0])}<div class="row" style="gap:8px;margin-top:14px"><button class="btn red grow" data-dugpodsj2>Pošalji podsjetnik (${l.length})</button><button class="btn ghost" data-close>Odustani</button></div>`); return; }
  if (e.target.closest('[data-dugpodsj2]')) { const mail = $('#dugKanMail') ? $('#dugKanMail').checked : true, app = $('#dugKanApp') ? $('#dugKanApp').checked : true; if (!mail && !app) { toast('Odaberi barem jedan način slanja.'); return; } const l = (state.dugPod || []).map((id) => PLAYERS.find((p) => p.id === id)).filter(Boolean);
    if (app) l.forEach((p) => { if (p.id === PLAYERS[0].id) notify('roditelj', 'Podsjetnik: neplaćena članarina', `Članarina za ${p.ime.split(' ')[0]} nije plaćena (${DUG_MJ.map((m) => m[1]).join(', ')}): ${fmt(uplIznosP(p) * DUG_MJ.length)} €. Uplatnice su u dijelu Članarina.`); });
    state.dugPod = null; closeModal(); toast(`Podsjetnik poslan: ${l.length} (${[mail && 'e-mail s uplatnicama', app && 'aplikacija'].filter(Boolean).join(' + ')})`); return; }
  if (e.target.closest('[data-uplspremi]')) { if (state.uplDraft) { Object.assign(uplAutoCfg(), state.uplDraft); state.uplDraft = null; } render(); toast('Postavke članarina spremljene'); return; }
  if (e.target.closest('[data-izv]')) { state.izvBr = e.target.closest('[data-izv]').dataset.izv; render(); return; }
  if (e.target.closest('[data-izvdel]')) { const br = e.target.closest('[data-izvdel]').dataset.izvdel; modal(`<h3 style="margin:0 0 8px">Obrisati izvod br. ${br}?</h3><div class="meta" style="margin-bottom:14px">Briše se izvod i njegove uplate (${izvStavke(br).length}). Članice kojima je uplata s ovog izvoda bila jedina sparena uplata vraćaju se u "Čeka uplatu".</div><div class="row" style="gap:8px"><button class="btn red grow" data-izvdel2="${br}">Obriši izvod</button><button class="btn ghost" data-close>Odustani</button></div>`); return; }
  if (e.target.closest('[data-izvdel2]')) { const br = e.target.closest('[data-izvdel2]').dataset.izvdel2; const imena = new Set(); for (let k = UPLATE.length - 1; k >= 0; k--) if (String(UPLATE[k].izv) === br) { if (UPLATE[k].st === 'ok' || UPLATE[k].st === 'pre') imena.add(UPLATE[k].clan); UPLATE.splice(k, 1); } const vr = [...imena].filter((im) => izvOsvjezi(im)).length; const ix = IZVODI.findIndex((x) => String(x.br) === br); if (ix >= 0) IZVODI.splice(ix, 1); closeModal(); render(); toast(vr ? `Izvod br. ${br} je obrisan. Članarina vraćena u "Čeka uplatu": ${vr} ${vr === 1 ? 'članici' : 'članica'}.` : `Izvod br. ${br} je obrisan`); return; }
  const trR = e.target.closest('[data-trreset]'); if (trR) { const p = PLAYERS.find((x) => x.id === +trR.dataset.trreset); if (p) { p.trOd = { dodaj: [], preskoci: [] }; render(); toast(`${p.ime}: raspored vraćen na trening grupu`); } return; }
  const apT = e.target.closest('[data-apftab]'); if (apT) { state.apfTab = apT.dataset.apftab; render(); return; }
  const apE = e.target.closest('[data-apfedit]'); if (apE) { const [i, k] = apE.dataset.apfedit.split('|'); apfEditSheet(PLAYERS.find((x) => x.id === +i), +k); return; }
  if (e.target.closest('[data-lijist]')) { const { uskoro, isteklo } = lijIstek(), red = (x) => `<div class="lij-row" data-lijprof="${x.p.id}" role="button" style="cursor:pointer"><div class="grow"><b>${x.p.ime}</b><div class="meta">${x.p.grupe.join(', ')} · vrijedi do ${x.do}.</div></div>${x.d < 0 ? chip('isteklo prije ' + (-x.d) + ' d', 'danger') : chip(x.d === 0 ? 'ističe danas' : 'za ' + x.d + ' d', x.d <= 14 ? 'warn' : 'navy')}</div>`;
    modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">Liječnički pregledi</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div><div class="meta" style="margin-bottom:10px">Pregled vrijedi točno godinu dana. Ističu u idućih ${LIJ_DANI} dana: <b>${uskoro.length}</b>.</div>${uskoro.length ? uskoro.map(red).join('') : '<div class="meta">Nijedan pregled ne ističe u idućih ' + LIJ_DANI + ' dana.</div>'}${isteklo.length ? `<h4 style="margin:16px 0 4px;color:var(--red)">Već istekli (${isteklo.length})</h4>${isteklo.map(red).join('')}` : ''}<div class="meta" style="margin-top:10px">Klik na red otvara profil članice.</div>`); return; }
  const lPf = e.target.closest('[data-lijprof]'); if (lPf) { closeModal(); state.profil = +lPf.dataset.lijprof; state.apfTab = 'ostalo'; location.hash = 'admin-profil'; return; }
  if (e.target.closest('[data-uplnezok]')) { const id = +e.target.closest('[data-uplnezok]').dataset.uplnezok; state.admUplNez = (state.admUplNez || []).filter((q) => q.id !== id); render(); return; }
  if (e.target.closest('[data-simsve]')) {
    if (!prijave.some((p) => p.status === 'ceka') && prijave[0]) prijave[0].status = 'ceka';
    if (!VIDEA.some((v) => v.st === 'čeka')) VIDEA.forEach((v) => { v.st = 'čeka'; });
    if (!novihNarudzbi() && NARUDZBE[0]) NARUDZBE[0].st = 'čeka';
    if (!UPLATE.some((u) => u.st === 'review')) { const u = UPLATE.find((x) => x.st === 'ok'); if (u) u.st = 'review'; }
    if (IZ_PLAN[1]) IZ_PLAN[1] = null;
    { const z = utkZ(0); if (!z.poslano) { z.dan = UTK_ZDANI[1]; z.doba = UTK_ZDOBA[1]; z.must = true; z.poslano = true; } }
    if (!DG_IZMJENE.some((q) => q.id === 9000)) DG_IZMJENE.unshift({ id: 9000, naslov: 'Želja za termin utakmice', tekst: `Trener ${TR_IME} želi utakmicu (Pretkadetska liga · protiv ${UTAKMICA.protivnik}): subota, poslijepodne. Mora biti taj dan zbog drugih obveza trenera.` });
    if (!(state.admUplNez || []).length) (state.admUplNez = state.admUplNez || []).push({ id: Date.now(), tekst: `${PLAYERS[0].ime}: roditelj je javio uplatu 15.11., ali nije stigla na izvod u ${UPL_JAV_DANA} dana.` });
    const kand = PLAYERS.filter((p) => !p.neaktivna && !jeSkolaP(p) && !LIJ_PREGLEDI.some((x) => x.igr === p.id && x.st === 'ceka'));
    if (kand[0]) { const t = document.createElement('button'); t.setAttribute('data-lijsim', ''); document.body.appendChild(t); t.click(); t.remove(); }
    render(); toastIn('Sve obavijesti za akciju su na Pregledu'); return;
  }
  if (e.target.closest('[data-lijsim]')) { const kand = PLAYERS.filter((p) => !p.neaktivna && !jeSkolaP(p) && !LIJ_PREGLEDI.some((x) => x.igr === p.id && x.st === 'ceka')); const p = kand[0]; if (!p) { toastIn('Svi imaju pregled na čekanju'); return; }
    const c = document.createElement('canvas'); c.width = 600; c.height = 800; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 800); g.fillStyle = '#182454'; g.font = 'bold 30px sans-serif'; g.fillText('LIJEČNIČKA POTVRDA', 120, 90); g.font = '20px sans-serif'; g.fillText('(primjer za prototip)', 190, 125); g.fillStyle = '#b4c0cc'; for (let y = 190; y < 700; y += 38) g.fillRect(60, y, 480, 3);
    g.fillStyle = '#182454'; g.font = '22px sans-serif'; g.fillText(p.ime, 60, 175); g.fillText('Sposobna za bavljenje košarkom.', 60, 740);
    const dat = dTxt(dPlus(new Date(), -2)), rec = { igr: p.id, ime: p.ime, dat, naziv: lijNaziv(p, dat), url: c.toDataURL('image/jpeg', 0.85), ucitao: p.roditelj, ucitano: dTxt(), st: 'ceka' }; LIJ_PREGLEDI.push(rec);
    notify('admin', 'Liječnički pregled čeka potvrdu', `${p.roditelj} je ${spolTxt(p.roditelj, 'učitao', 'učitala')} liječnički pregled za ${p.ime} (pregled obavljen ${dat}.).`); render(); toastIn(`Simulirano: ${p.ime} (${rec.naziv})`); return; }
  const lRv = e.target.closest('[data-lijrev]'); if (lRv) { const x = LIJ_PREGLEDI[+lRv.dataset.lijrev]; if (x) { const p = PLAYERS.find((q) => q.id === x.igr);
    modal(`<div class="row spread" style="margin-bottom:6px"><h2 style="font-size:var(--fs-xl)">Pregled liječničkog</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
      <div class="meta" style="margin-bottom:8px"><b>${x.ime}</b> · pregled obavljen <b>${x.dat}.</b> · ${spolTxt(x.ucitao, 'učitao', 'učitala')} ${x.ucitao}, ${x.ucitano}.</div><img src="${x.url}" alt="" style="width:100%;max-height:300px;object-fit:contain;border-radius:12px;background:#f4f6fa">
      <div class="meta" style="margin:8px 0">Datoteka: ${x.naziv}. Potvrdom vrijedi do <b>${lijDoGodina(x.dat)}.</b> (godinu dana).</div>
      <div class="field" id="lijOdbF" hidden><label>Razlog odbijanja (roditelj ga vidi)</label><input class="input" id="lijOdbR" placeholder="npr. slika je nečitljiva"></div><div id="lijRErr" class="meta" style="color:var(--red);min-height:16px"></div>
      <div class="apf-akc"><button class="btn red block" data-lijpot="${lRv.dataset.lijrev}">Potvrdi pregled</button><button class="btn ghost block" data-lijodb="${lRv.dataset.lijrev}">Odbij</button></div>`); } return; }
  const lPo = e.target.closest('[data-lijpot]'); if (lPo) { const x = LIJ_PREGLEDI[+lPo.dataset.lijpot], p = x && PLAYERS.find((q) => q.id === x.igr); if (x && p) { x.st = 'ok'; const nd = lijDoGodina(x.dat); if (!p.lijecnicki || dKey2(nd) > dKey2(p.lijecnicki)) p.lijecnicki = nd;
    notify('roditelj', 'Liječnički pregled potvrđen', `Klub je potvrdio liječnički pregled za ${p.ime}. Vrijedi do ${p.lijecnicki}.`); notify('igracica', 'Liječnički pregled potvrđen', `Tvoj liječnički pregled je potvrđen. Vrijedi do ${p.lijecnicki}.`); closeModal(); render(); toast(`Potvrđeno: ${x.naziv}`); } return; }
  const lOd = e.target.closest('[data-lijodb]'); if (lOd) { const f = $('#lijOdbF'); if (f.hidden) { f.hidden = false; $('#lijOdbR').focus(); return; } const r = $('#lijOdbR').value.trim(); if (!r) { $('#lijRErr').textContent = 'Upiši razlog odbijanja.'; return; }
    const x = LIJ_PREGLEDI[+lOd.dataset.lijodb], p = x && PLAYERS.find((q) => q.id === x.igr); if (x && p) { x.st = 'odb'; x.razlog = r; notify('roditelj', 'Liječnički pregled nije prihvaćen', `Klub nije prihvatio liječnički pregled za ${p.ime}: ${r}. Učitaj novi u Dokumentima.`); closeModal(); render(); toast('Pregled odbijen, roditelj je obaviješten'); } return; }
  const lN = e.target.closest('[data-lijnovi]'); if (lN) { state.lijTmp = null; const p = PLAYERS.find((x) => x.id === +lN.dataset.lijnovi) || PLAYERS[0];
    modal(`<h2>Liječnički pregled</h2><div class="meta" style="margin:-4px 0 12px">${p.ime}</div>
      <div class="field"><label>Slika pregleda</label><label class="btn ghost block vid-pick" style="cursor:pointer">${ic('upload', 18)} <span id="lijImeF">Odaberi ili slikaj</span><input type="file" id="lijFile" accept="image/*" hidden></label><div id="lijPrev" class="lij-prev"></div></div>
      <div class="field"><label>Datum pregleda</label><input class="input" id="lijDatK" type="date" max="${new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)}"><input type="hidden" id="lijDat"></div>
      <div class="meta" style="margin:8px 0">Naziv datoteke: <b id="lijNaziv">${lijNaziv(p)}</b></div><div id="lijErr" class="meta" style="color:var(--red);min-height:18px"></div>
      <div class="apf-akc"><button class="btn red block" data-lijsave="${p.id}">Spremi</button><button class="btn ghost block" data-close>Odustani</button></div>`); return; }
  const lS = e.target.closest('[data-lijsave]'); if (lS) { const p = PLAYERS.find((x) => x.id === +lS.dataset.lijsave) || PLAYERS[0], dat = $('#lijDat').value.trim(), er = (m) => { $('#lijErr').textContent = m; };
    if (!state.lijTmp) return er('Odaberi sliku pregleda.'); if (!lijValjan(dat)) return er('Upiši datum pregleda kao dd.mm.gggg (ne može biti u budućnosti).');
    const rec = { igr: p.id, ime: p.ime, dat, naziv: lijNaziv(p, dat), url: state.lijTmp, ucitao: lijSama(p) ? p.ime : p.roditelj, ucitano: dTxt(), st: 'ceka' }; const ix = LIJ_PREGLEDI.findIndex((x) => x.igr === p.id && x.dat === dat); if (ix >= 0) LIJ_PREGLEDI[ix] = rec; else LIJ_PREGLEDI.push(rec);
    state.lijTmp = null; notify('admin', 'Liječnički pregled čeka potvrdu', `${rec.ucitao} je ${spolTxt(rec.ucitao, 'učitao', 'učitala')} liječnički pregled za ${p.ime} (pregled obavljen ${dat}.).`); closeModal(); render(); const ovs = document.querySelector('.m-overlay.m-top .m-sheet'); if (ovs && lijSama(p)) ovs.innerHTML = optHtml('lij'); toast(`Poslano klubu na potvrdu: ${rec.naziv}`); return; }
  if (e.target.closest('[data-memoprev]')) { modal(`<div class="row spread" style="margin-bottom:10px"><h2 style="font-size:var(--fs-lg)">Memorandum kluba</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div><div class="memo-wrap">${memorandum('<p class="memo-c"><b>NASLOV DOKUMENTA</b></p><p>Ovdje stoji tekst dokumenta.</p><p class="memo-p">Mislav Kokotović, predsjednik kluba</p>')}</div>`); return; }
  if (e.target.closest('[data-dokotvori]')) { state.dok = dokDef(); render(); return; }
  if (e.target.closest('[data-dokback]')) { state.dok = null; render(); return; }
  const dRz = e.target.closest('[data-dokrazlog]'); if (dRz && state.dok) { state.dok.razlog = dRz.dataset.dokrazlog; const f = document.querySelector('[data-dokf="razlog"]'); if (f) f.value = state.dok.razlog; dokOsvjezi(); return; }
  const dIg = e.target.closest('[data-dokigr]'); if (dIg && state.dok) { const p = PLAYERS.find((x) => x.id === +dIg.dataset.dokigr); if (p) { state.dok.igr = String(p.id); state.dok.q = p.ime; state.dok.ime = dokAkuz(p.ime); const a = document.querySelector('[data-dokf="trazi"]'), b = document.querySelector('[data-dokf="ime"]'), r = document.getElementById('dokRez'); if (a) a.value = p.ime; if (b) b.value = state.dok.ime; if (r) r.innerHTML = ''; dokOsvjezi(); render(); } return; }
  if (e.target.closest('[data-doksalji]') && state.dok) { const d = state.dok, p = PLAYERS.find((x) => String(x.id) === d.igr);
    if (!p) { toastIn('Odaberi učenicu: počni upisivati ime i klikni članicu'); return; } if (!dokDat(d.dat)) { toastIn('Upiši ispravan datum izostanka (dd.mm.gggg)'); return; } if (d.dat2 && !dokDat(d.dat2)) { toastIn('Datum „do“ nije ispravan'); return; } if (!(d.razlog || '').trim()) { toastIn('Upiši razlog'); return; }
    modal(`<div class="stack"><div class="row spread"><h2 style="font-size:var(--fs-xl)">Pošalji ispričnicu?</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div>
      <div class="meta">Ispričnica za <b>${p.ime}</b>. Roditelj dobiva obavijest i dokument u Dokumentima (vidljiv 7 dana), igračica dobiva obavijest s gumbom za preuzimanje.</div>
      <div class="row" style="gap:8px;margin-top:6px"><button class="btn red grow" data-doksalji2>Pošalji</button><button class="btn ghost" data-close>Odustani</button></div></div>`); return; }
  if (e.target.closest('[data-doksalji2]') && state.dok) { const d = state.dok, p = PLAYERS.find((x) => String(x.id) === d.igr); if (!p) return;
    DOK_POSLANI.push({ id: DOK_POSLANI.length + 1, igr: p.id, ime: p.ime, tip: 'Ispričnica', naziv: dokNazivDat(d), tijelo: ispricnicaTijelo(d), poslano: Date.now(), dan: dTxt() });
    notify('roditelj', 'Nova ispričnica', `Klub je poslao ispričnicu za ${p.ime}. Nalazi se u Dokumentima 7 dana.`); notify('igracica', 'Nova ispričnica', 'Klub ti je poslao ispričnicu za školu. Preuzmi je i odnesi u školu.'); OBAVIJESTI.igracica[0].dok = DOK_POSLANI.length - 1;
    closeModal(); state.dok = null; render(); toast('Ispričnica poslana roditelju i igračici'); return; }
  if (e.target.closest('[data-dokistek]')) { DOK_POSLANI.forEach((x) => { x.poslano -= 8 * 864e5; }); render(); toastIn('Prošlo je 7 dana: dokument više nije vidljiv roditelju'); return; }
  const dVi = e.target.closest('[data-dokvidi]'); if (dVi) { const x = DOK_POSLANI[+dVi.dataset.dokvidi]; if (x) { state.dokVid = x; modal(`<div class="stack"><div class="row spread"><h2 style="font-size:var(--fs-lg)">${x.tip}</h2><button class="btn ghost sm xbtn" data-close aria-label="Zatvori">${ic('x', 18)}</button></div><div class="dok-vid">${memorandum(x.tijelo)}</div><button class="btn block" data-dokpdf2>${ic('download', 18)} Preuzmi PDF</button></div>`); } return; }
  if (e.target.closest('[data-dokpdf2]') && state.dokVid) { const x = state.dokVid; const host = document.createElement('div'); host.id = 'memoPrintHost'; host.innerHTML = memorandum(x.tijelo); document.body.appendChild(host); document.body.classList.add('memo-print'); const naslov = document.title; document.title = x.naziv; const gotovo = () => { document.body.classList.remove('memo-print'); host.remove(); document.title = naslov; window.removeEventListener('afterprint', gotovo); }; window.addEventListener('afterprint', gotovo); setTimeout(() => window.print(), 50); return; }
  if (e.target.closest('[data-dokpdf]') && state.dok) { const host = document.createElement('div'); host.id = 'memoPrintHost'; host.innerHTML = memorandum(ispricnicaTijelo(state.dok)); document.body.appendChild(host); document.body.classList.add('memo-print'); const naslov = document.title; document.title = dokNazivDat(state.dok); const gotovo = () => { document.body.classList.remove('memo-print'); host.remove(); document.title = naslov; window.removeEventListener('afterprint', gotovo); }; window.addEventListener('afterprint', gotovo); setTimeout(() => window.print(), 50); return; }
  const lO = e.target.closest('[data-lijopen]'); if (lO) { e.preventDefault(); const x = LIJ_PREGLEDI[+lO.dataset.lijopen]; if (x && x.url) { const b = x.url.split(','), m = /:(.*?);/.exec(b[0]), bin = atob(b[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); window.open(URL.createObjectURL(new Blob([u8], { type: m ? m[1] : 'image/jpeg' })), '_blank'); } return; }
  const lD = e.target.closest('[data-lijdl]'); if (lD) { const x = LIJ_PREGLEDI[+lD.dataset.lijdl]; if (x) { const a2 = document.createElement('a'); a2.href = x.url; a2.download = x.naziv; a2.click(); toastIn('Preuzeto: ' + x.naziv); } return; }
  const grA = e.target.closest('[data-gradd]'); if (grA) { $('#apfGr').insertAdjacentHTML('beforeend', apfGrRed({ g: GROUPS[0].ime, od: dTxt(), do: null })); return; }
  const grD = e.target.closest('[data-grdel]'); if (grD) { grD.closest('.apf-grrow').remove(); return; }
  const apS = e.target.closest('[data-apfsave]'); if (apS) { const [i, k] = apS.dataset.apfsave.split('|'); apfSpremi(PLAYERS.find((x) => x.id === +i), +k); return; }
  const cF = e.target.closest('[data-clf]'); if (cF) { state.clF = cF.dataset.clf; render(); return; }
  const izP = e.target.closest('[data-izvpick]'); if (izP) { state.izvPick = izP.dataset.izvpick; document.querySelectorAll('input[name=izvk]').forEach((r) => { r.checked = false; }); const q = $('#izvkQ'); if (q) q.value = state.izvPick; const rs = $('#izvkRes'); if (rs) rs.innerHTML = `<div class="row" style="gap:8px">${chip('Odabrano: ' + state.izvPick, 'ok')}</div>`; return; }
  const uR = e.target.closest('[data-uplred]'); if (uR) { const u = UPLATE[+uR.dataset.uplred]; if (u) { modal(izvUredSheet(u)); } return; }
  const uR2 = e.target.closest('[data-uplred2]'); if (uR2) { const u = UPLATE[+uR2.dataset.uplred2]; if (!u) return; const er = $('#uvErr'), v = (id) => ($(id) ? $(id).value.trim() : ''), dat = v('#uvDat'), pl = v('#uvPl'), op = v('#uvOp'), izn = parseFloat(v('#uvIzn').replace(',', '.')), cl = v('#uvCl');
    const greska = !/^\d{1,2}\.\d{1,2}\.$/.test(dat) ? 'Datum upiši kao dd.mm. (npr. 04.12.)' : !pl ? 'Upiši platitelja.' : !(izn > 0) ? 'Iznos mora biti veći od 0.' : '';
    if (greska) { if (er) er.textContent = greska; return; }
    const staro = u.clan; u.dat = dat; u.platitelj = pl; u.opis = op; u.iznos = Math.round(izn * 100) / 100;
    if (cl === 'review') { u.st = 'review'; u.clan = 'Nije sparena'; delete u.prenos; } else if (cl === 'none') { u.st = 'none'; u.clan = 'Nije članarina'; delete u.prenos; } else { if (cl !== staro || (u.st !== 'ok' && u.st !== 'pre')) { u.st = 'ok'; delete u.prenos; u.clan = cl; const p = PLAYERS.find((x) => x.ime === cl); if (p && p.clanarina !== 'ok') p.clanarina = 'ok'; } }
    const vraceno = staro !== u.clan && (u.st !== 'ok' && u.st !== 'pre' || staro !== cl) && izvOsvjezi(staro); closeModal(); render(); toast(vraceno ? `Uplata je izmijenjena. Članarina članice ${staro} vraćena je u "Čeka uplatu".` : 'Uplata je izmijenjena'); return; }
  const uB = e.target.closest('[data-uplbris]'); if (uB) { const u = UPLATE[+uB.dataset.uplbris]; if (u) { modal(`<h3 style="margin:0 0 8px">Obrisati uplatu?</h3><div class="card" style="padding:12px;margin-bottom:12px"><div class="row spread"><b>${u.platitelj}</b><b>${fmt(u.iznos)} €</b></div><div class="meta">${u.dat} · izvod br. ${u.izv} · ${u.clan}</div></div><div class="meta" style="margin-bottom:12px">Stavka se briše s izvoda i ne može se vratiti. ${u.st === 'ok' || u.st === 'pre' ? `Ako ${u.clan} nema druge sparene uplate, njezina članarina vraća se u "Čeka uplatu".` : ''}</div><div class="row" style="gap:8px"><button class="btn red grow" data-uplbris2="${+uB.dataset.uplbris}">Da, obriši</button><button class="btn ghost" data-close>Odustani</button></div>`); } return; }
  const uB2 = e.target.closest('[data-uplbris2]'); if (uB2) { const i = +uB2.dataset.uplbris2, u = UPLATE[i]; if (!u) return; const ime = u.clan; UPLATE.splice(i, 1); const vr = izvOsvjezi(ime); closeModal(); render(); toast(vr ? `Uplata je obrisana. Članarina članice ${ime} vraćena je u "Čeka uplatu".` : 'Uplata je obrisana'); return; }
  const izR = e.target.closest('[data-izvrev]'); if (izR) { state.izvPick = null; const u = UPLATE[+izR.dataset.izvrev]; if (u) { modal(izvRevSheet(u)); } return; }
  const ispar = e.target.closest('[data-izvspari]'); if (ispar) { const u = UPLATE[+ispar.dataset.izvspari], rad = document.querySelector('input[name=izvk]:checked'), ime = (rad && rad.value) || state.izvPick; if (!u || !ime) { toast('Odaberi članicu'); return; } u.st = 'ok'; u.clan = ime; const p = PLAYERS.find((x) => x.ime === ime); if (p && p.clanarina !== 'ok') p.clanarina = 'ok'; closeModal(); render(); toast(`Uplata je sparena s članicom ${ime}`); return; }
  const izN = e.target.closest('[data-izvnije]'); if (izN) { const u = UPLATE[+izN.dataset.izvnije]; if (u) { u.st = 'none'; u.clan = 'Nije članarina'; } closeModal(); render(); toast('Uplata je preskočena (nije članarina)'); return; }
  if (e.target.closest('[data-izvedit]')) { const iz = IZVODI.find((x) => String(x.br) === e.target.closest('[data-izvedit]').dataset.izvedit); if (!iz) return; modal(`<div class="row spread" style="margin-bottom:6px"><h3 style="margin:0">Izvod br. ${iz.br}</h3><button class="btn ghost" data-close>Zatvori</button></div>${izvTablica(iz)}`); const m = document.querySelector('.modal .sheet'); if (m) m.style.maxWidth = '900px'; return; }
  if (e.target.closest('[data-uplgr]')) { const g = e.target.closest('[data-uplgr]').dataset.uplgr, sve = uplIzbor(); state.uplSel = new Set(sve.filter((p) => g === 'sve' ? true : g === 'nitko' ? false : g === 'neplacene' ? p.clanarina !== 'ok' : p.grupe.includes(g)).map((p) => p.id)); render(); return; }
  if (e.target.closest('[data-uplsve]')) { const l = uplIzbor().filter((p) => state.uplSel.has(p.id) && uplJeIzr(p.id)); modal(`<div class="row spread" style="margin-bottom:12px"><h3 style="margin:0">Uplatnice · ${l.length}</h3><div class="row" style="gap:8px"><button class="btn" data-uplprint>${ic('download', 18)} Preuzmi / isprintaj PDF</button><button class="btn ghost" data-close>Zatvori</button></div></div><div class="meta" style="margin-bottom:10px">Sve uplatnice u jednom PDF-u (svaka na svojoj stranici). <span class="proto-only">Prototip: ispis preglednika.</span></div><div id="uplPrintSve">${l.map((p) => uplatnicaHtml(p).replace('id="uplPrint"', 'class2="x"').replace('class="upl"', 'class="upl upl-str"')).join('')}</div>`); const m = document.querySelector('.modal .sheet'); if (m) m.style.maxWidth = '900px'; document.body.classList.add('upl-sve'); return; }
  if (e.target.closest('[data-uplizradi]')) { const l = uplIzbor().filter((p) => state.uplSel.has(p.id) && !uplJeIzr(p.id)); l.forEach((p) => uplIzr().add(p.id)); render(); toast(`Izrađeno ${l.length} članarina. Sada ih možeš poslati roditeljima.`); return; }
  if (e.target.closest('[data-uplposalji]')) { const l = uplIzbor().filter((p) => state.uplSel.has(p.id) && uplJeIzr(p.id)); modal(`<h3 style="margin:0 0 8px">Pošalji uplatnice roditeljima</h3><div class="meta" style="margin-bottom:10px">Članarina za ${UPL_MJ.naziv} ${UPL_MJ.god}. · ${l.length} uplatnica · ukupno ${fmt(l.reduce((z, p) => z + uplIznosP(p), 0))} €. Roditelj s više djece dobiva po jedan mail za svako dijete.</div>
    <div class="field"><label>Kako poslati</label><div class="stack" style="gap:6px"><label class="row" style="gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="uplKanMail" checked> E-mail (PDF uplatnice u privitku)</label><label class="row" style="gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="uplKanApp" checked> Obavijest u aplikaciji (push)</label></div></div>
    <div class="meta" style="margin:10px 0">Primjer maila:</div>${l.length ? uplatnicaMail(l[0]) : ''}<div class="row" style="gap:8px;margin-top:14px"><button class="btn red grow" data-uplposalji2>Pošalji ${l.length} uplatnica</button><button class="btn ghost" data-close>Odustani</button></div>`); return; }
  if (e.target.closest('[data-uplposalji2]')) { const mail = $('#uplKanMail') ? $('#uplKanMail').checked : true, app = $('#uplKanApp') ? $('#uplKanApp').checked : true; if (!mail && !app) { toast('Odaberi barem jedan način slanja.'); return; } const l = uplIzbor().filter((p) => state.uplSel.has(p.id) && uplJeIzr(p.id)); if (app) l.forEach((p) => { if (p.id === PLAYERS[0].id) notify('roditelj', `Uplatnica za članarinu · ${UPL_MJ.naziv}`, `Uplatnica za ${p.ime.split(' ')[0]} je spremna: ${fmt(uplIznosP(p))} €, dospijeva ${UPL_MJ.rok}`); }); l.forEach((p) => uplPoslano().add(p.id)); closeModal(); render(); toast(`Poslano ${l.length} uplatnica roditeljima (${[mail && 'e-mail', app && 'aplikacija'].filter(Boolean).join(' + ')})`); return; }
  if (e.target.closest('[data-ormtab]')) { state.ormTab = e.target.closest('[data-ormtab]').dataset.ormtab; render(); return; }
  if (e.target.closest('[data-uplav]')) { const id = +e.target.closest('[data-uplav]').dataset.uplav, kd = PLAYERS.find((x) => x.id === id), ime = kd.ime.split(' ')[0], tko = state.uplKoJ || 'Marija Horvat'; modal(`<h3 style="margin:0 0 8px">Javi uplatu</h3><div class="meta" style="margin-bottom:12px">Potvrđuješ da je članarina za ${UPL_MJ.naziv} (${ime}) uplaćena. Drugi roditelj odmah vidi da je uplata javljena i ne može je platiti ponovno. Uplata se potvrđuje kad stigne na izvod banke; ako ne stigne u ${UPL_JAV_DANA} dana, vraća se u neplaćeno.</div><div class="row" style="gap:8px"><button class="btn red grow" data-uplav2="${id}">Da, ${spolTxt(tko, 'uplatio sam', 'uplatila sam')}</button><button class="btn ghost" data-close>Odustani</button></div>`); return; }
  if (e.target.closest('[data-uplav2]')) { const id = +e.target.closest('[data-uplav2]').dataset.uplav2, kd = PLAYERS.find((x) => x.id === id), ime = kd.ime.split(' ')[0], tko = state.uplKoJ || 'Marija Horvat', d = new Date(), r = new Date(d.getTime() + UPL_JAV_DANA * 864e5); state.uplJav = state.uplJav || {}; state.uplJav[id] = { tko, datum: fmtD(d), rok: fmtD(r), istek: false };
    if (tko !== 'Marija Horvat') notify('roditelj', 'Uplata članarine je javljena', `${tko} je ${spolTxt(tko, 'javio', 'javila')} uplatu članarine za ${ime} (${UPL_MJ.naziv}). Ne uplaćuj ponovno.`); closeModal(); render(); toastIn(tko === 'Marija Horvat' ? 'Uplata javljena. Drugi roditelj je obaviješten u aplikaciji, a admin je vidi u Pregledu članarina.' : 'Uplatu je javio drugi roditelj'); return; }
  if (e.target.closest('[data-uplkoj]')) { state.uplKoJ = state.uplKoJ === 'Tomislav Horvat' ? 'Marija Horvat' : 'Tomislav Horvat'; if (state.uplJav) state.uplJav = {}; render(); return; }
  if (e.target.closest('[data-uplistek]')) { const id = +e.target.closest('[data-uplistek]').dataset.uplistek, j = uplJav(id), kd = PLAYERS.find((x) => x.id === id); if (!j) return; j.istek = true; notify('roditelj', 'Uplata nije zaprimljena', `Uplata članarine za ${kd.ime.split(' ')[0]} (${UPL_MJ.naziv}) koju je ${spolTxt(j.tko, 'javio', 'javila')} ${j.tko} ${j.datum} nije stigla na izvod u ${UPL_JAV_DANA} dana. Uplatnica je ponovno otvorena; ako je uplaćeno, javi se klubu.`); notify('admin', 'Uplata nije zaprimljena', `${kd.ime}: roditelj je javio uplatu ${j.datum}, ali nije stigla na izvod u ${UPL_JAV_DANA} dana.`); (state.admUplNez = state.admUplNez || []).push({ id: Date.now(), tekst: `${kd.ime}: roditelj je javio uplatu ${j.datum}, ali nije stigla na izvod u ${UPL_JAV_DANA} dana.` }); render(); toastIn('Obavijest i e-mail "Uplata nije zaprimljena" poslani roditeljima'); return; }
  if (e.target.closest('[data-uplpl]')) { const d = rodDjeca(), p = d.find((x) => x.id === state.clDijete) || d[0]; state.uplPl = state.uplPl || {}; state.uplPl[p.id] = !state.uplPl[p.id]; render(); return; }
  if (e.target.closest('[data-uplvise]')) { state.rodDvoje = !state.rodDvoje; state.clDijete = PLAYERS[0].id; render(); return; }
  if (e.target.closest('[data-cldij]')) { state.clDijete = +e.target.closest('[data-cldij]').dataset.cldij; if (state.rodDvoje) state.igrSkola = jeSkolaP(rodDij()); render(); return; }
  if (e.target.closest('[data-uplbc]')) { const sv = document.querySelector('.upl-bc svg'); if (!sv) return; const x = new XMLSerializer().serializeToString(sv), im = new Image();
    im.onload = () => { const c = document.createElement('canvas'), k = 3; c.width = (im.width || 400) * k; c.height = (im.height || 120) * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      const a = document.createElement('a'); a.download = `uplatnica-barkod-${(PLAYERS.find((x) => x.id === +(e.target.closest('[data-uplbc]').dataset.uplbc)) || PLAYERS[0]).sifra}-${UPL_MJ.god}-${String(UPL_MJ.mj).padStart(2, '0')}.png`; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); toastIn('2D barkod preuzet kao slika'); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x); return; }
  if (e.target.closest('[data-uplprint]')) { window.print(); return; }
  if (e.target.closest('[data-regok]')) { const k = state.regIzbor; if (k === 'rod') { state.prijavaIgr = false; closeModal(); location.hash = 'prijava-forma'; } else if (k === 'igr') igrRegSheet(); else if (k === 'fan') fanRegSheet(); return; }
  if (e.target.closest('[data-fanreg]')) { fanRegSheet(); return; }
  if (e.target.closest('[data-igrreg]')) { igrRegSheet(); return; }
  if (e.target.closest('[data-igrsen]')) { state.igrSen = !state.igrSen; render(); return; }
  if (e.target.closest('[data-igrposalji]')) { igrPosalji(); return; }
  if (e.target.closest('[data-igvposalji]')) { igrVezaPosalji(); return; }
  const ifl = e.target.closest('[data-igrfill]'); if (ifl) { const t = prijave.find((x) => !x.tip && x.status === 'odobreno'), m = ifl.dataset.igrfill === 'mlada', d = m ? [t.ime, t.prezime, t.rod.split('-').reverse().join('.'), t.oib, 'tia.loncar@example.com'] : ['Ivana', 'Matić', '14.03.2005', '22222222200', 'ivana.matic@example.com']; ['igIme', 'igPrez', 'igRod', 'igOib', 'igMail'].forEach((id, i) => ($('#' + id).value = d[i])); return; }
  const igm = e.target.closest('[data-igrmail]'); if (igm) { const p = prijave.find((x) => x.id === +igm.dataset.igrmail); modal(`<div class="meta" style="margin-bottom:10px">Ovaj e-mail dobiva roditelj (ili oba roditelja) na <b>${p.roditelji.join(', ')}</b>:</div>${roditeljIgrMail(p)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); return; }
  const irn = e.target.closest('[data-igrrodno]'); if (irn) { const p = prijave.find((x) => x.id === +irn.dataset.igrrodno); p.status = 'odbijeno'; p.razlog = 'Roditelj nije potvrdio zahtjev.'; closeModal(); render(); toastIn('Roditelj je odbio zahtjev.'); setTimeout(() => modal(`${igrOdbijenoMail(p, false)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`), 700); return; }
  const igi = e.target.closest('[data-igristekao]'); if (igi) { const p = prijave.find((x) => x.id === +igi.dataset.igristekao); p.status = 'odbijeno'; p.razlog = 'Rok od 7 dana za potvrdu roditelja je istekao.'; modal(`${igrOdbijenoMail(p, true)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); return; }
  const irc = e.target.closest('[data-igrrodok]'); if (irc) { const p = prijave.find((x) => x.id === +irc.dataset.igrrodok); p.status = 'ceka'; p.rodPotvrdio = true; closeModal(); render(); toastIn('Roditelj je potvrdio. Zahtjev je stigao klubu.'); return; }
  if (e.target.closest('[data-fanposalji]')) { const em = ($('#fanMail').value || '').trim(), err = $('#fanErr');
    if (!($('#fanIme').value || '').trim()) { err.textContent = 'Upiši svoje ime.'; return; }
    if (!$('#fanSpol').value) { err.textContent = 'Odaberi spol.'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { err.textContent = 'Upiši ispravan e-mail.'; return; }
    if (!$('#fanPriv').checked) { err.textContent = 'Privola je obavezna.'; return; }
    const imeFan = $('#fanIme').value.trim(); FANOVI.unshift({ id: FANOVI.length + 1, ime: imeFan, spol: $('#fanSpol').value, email: em, dat: '24.11.2026.' }); (state.lozinke = state.lozinke || {})[em.toLowerCase()] = $('#fanForm').elements.nova.value; state.loginEmail = em; FANOVI[0].potvrdjen = false; state.fanIme = imeFan; closeModal(); modal(`<div class="stack" style="text-align:center"><div style="font-size:42px">📨</div><h2 style="font-size:var(--fs-xl)">Potvrdi e-mail</h2><p class="meta">Poslali smo link na <b>${em}</b>. Klikni na njega da dovršiš registraciju.</p></div>${fanPotvrdaMail(imeFan, em)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); return; }
  const fpd = e.target.closest('[data-fanpods]'); if (fpd) { const [im, em] = fpd.dataset.fanpods.split('|'); modal(`${fanPodsjetnikMail(im, em)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); return; }
  const fpi = e.target.closest('[data-fanistek]'); if (fpi) { modal(`${fanIstekloMail(fpi.dataset.fanistek)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`); return; }
  if (e.target.closest('[data-fanponovo]')) { toastIn('Poslali smo novi link za potvrdu e-maila'); return; }
  const fpt = e.target.closest('[data-fanpotvrdi]'); if (fpt) { const f = FANOVI.find((x) => x.email === fpt.dataset.fanpotvrdi); if (f) f.potvrdjen = true; closeModal(); location.hash = 'fan-pocetna'; toastIn('E-mail je potvrđen. Dobrodošli!'); setTimeout(() => modal(`${fanMail(f ? f.ime : '')}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`), 700); return; }
  const obO = e.target.closest('[data-obt]'); if (obO) { const [a, b] = obO.dataset.obt.split('|'); obtSheet(a, b); return; }
  const obp = e.target.closest('[data-obtposalji]'); if (obp) { const [a, b] = obp.dataset.obtposalji.split('|'), em = ($('#obtMail').value || '').trim().toLowerCase(), err = $('#obtErr'), o = obt(+a);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { err.textContent = 'Upiši ispravan e-mail.'; return; }
    const sve = [(detalji(PLAYERS.find((x) => x.id === +a)).email || '').toLowerCase(), (o.r2 && b !== 'r2' ? o.r2.email : ''), (o.ig && b !== 'ig' ? o.ig.email : '')];
    if (sve.includes(em)) { err.textContent = 'Ovaj e-mail već koristi druga osoba u obitelji. Svatko treba svoju adresu.'; return; }
    const stari = (b === 'r1' ? (detalji(PLAYERS.find((x) => x.id === +a)).email || '') : ((o[b] || {}).email || '')); o[b] = { email: em, st: 'aktivan' }; closeModal(); render(); toastIn(`E-mail je promijenjen na ${em}`);
    if (stari && stari.toLowerCase() !== em) setTimeout(() => modal(`<div class="meta" style="margin:6px 0">Na <b>${em}</b>:</div>${emailNoviMail(em)}<div class="meta" style="margin:14px 0 6px">Na <b>${stari}</b>:</div>${emailStariMail(stari, em)}<button class="btn ghost block" style="margin-top:14px" data-close>Zatvori</button>`), 500); return; }
  if (e.target.closest('[data-emailpotvrdi]')) { closeModal(); toastIn('E-mail je potvrđen. Koristite ga za prijavu.'); return; }
  const ue = e.target.closest('[data-utkuredi]'); if (ue) { const [a, b] = ue.dataset.utkuredi.split('|'); utkUredi(a, b); return; }
  if (e.target.closest('[data-fxmodal]')) { closeModal(); return; }
  const uo = e.target.closest('[data-utkotkaz]');
  if (uo) { const rod = uloga() === 'roditelj';
    if (uo.dataset.utkotkaz === '1') { utkRazlogSheet('otkaz', rod); return; }
    const tko = state.utkOtkazTko; state.utkOtkaz = false; state.utkOtkazRazlog = ''; state.utkOtkazTko = '';
    notify('trener', 'Ana Horvat ipak može', `${tko === 'roditelj' ? 'Marija Horvat je ' + spolTxt('Marija Horvat', 'javio', 'javila') : 'Igračica je javila'} da Ana Horvat ipak može na utakmicu ${UTAKMICA.datum}.`);
    notify(tko === 'roditelj' ? 'igracica' : 'roditelj', 'Ana ipak može na utakmicu', `Utakmica ${UTAKMICA.datum}.`);
    render(); toastIn('Javljeno: Ana ipak može'); return; }
  const zt = e.target.closest('select[data-zdan],select[data-zdoba]'); if (zt) return;
  const zm = e.target.closest('[data-zmust]'); if (zm) { utkZ(zm.dataset.zmust).must = zm.checked; return; }
  const zi = e.target.closest('[data-zizm]'); if (zi) { utkZ(zi.dataset.zizm).poslano = false; render(); return; }
  const zs = e.target.closest('[data-zsave]'); if (zs) { const i = +zs.dataset.zsave, z = utkZ(i); if (!z.dan || !z.doba) return; z.poslano = true; const m = i ? DRUGE_UTAKMICE[0] : UTAKMICA, nz = i ? 'Kadetska liga' : m.natjecanje; DG_IZMJENE = DG_IZMJENE.filter((q) => q.id !== 9000 + i); DG_IZMJENE.unshift({ id: 9000 + i, naslov: 'Želja za termin utakmice', tekst: `Trener ${TR_IME} želi utakmicu (${nz} · ${i ? 'gostovanje kod' : 'protiv'} ${m.protivnik}): ${z.dan}, ${z.doba.toLowerCase()}.${z.must ? ' Mora biti taj dan zbog drugih obveza trenera.' : ''}` }); toast('Želja je poslana adminu.'); render(); return; }
  const udb = e.target.closest('[data-utkdolb]'); if (udb) { const m = utkMin(UTAKMICA.vrijeme); if (m !== null) { state.utkDol = utkMinStr(m - +udb.dataset.utkdolb); const n = $('#utkDol'); if (n) n.value = state.utkDol; } return; }
  if (e.target.closest('[data-utkobjavi2]')) { const m = DRUGE_UTAKMICE[0], v = utkDolazak2(m), t = `Utakmica ${m.dat}, ${m.gost ? 'gostovanje kod' : 'protiv'} ${m.protivnik}, dolazak u ${v}.`; state.utkPopis2 = true; notify('igracica', 'U ekipi si, potvrdi svoj dolazak', t); notify('roditelj', 'Ana je pozvana, potvrdite njen dolazak', t); render(); toastIn('Popis objavljen za utakmicu ' + m.grupa); return; }
  if (e.target.closest('[data-utkobjavi]')) { const n = $('#utkDol'), v = n ? n.value.trim() : utkDolazak(); if (!utkDolazakOk(v)) { toast('Upiši dolazak na utakmicu u obliku hh:mm'); return; } state.utkDol = v; state.utkPopis = true; const t = `Utakmica ${UTAKMICA.datum}, dolazak u ${v}.`;
    if (utkNaPopisu()) { notify('igracica', 'U ekipi si, potvrdi svoj dolazak', t); notify('roditelj', 'Ana je pozvana!', `${t} Potvrdite njen dolazak.${utkPrijevoz() ? ' ' + utkPrijevozTxt() : ''}`); }
    render(); toastIn('Popis objavljen: igračice i roditelji potvrđuju dolazak'); return; }
  const ug = e.target.closest('[data-utk],[data-utkr]');
  if (ug) { const rod = ug.hasAttribute('data-utkr'), v = rod ? ug.dataset.utkr : ug.dataset.utk; if (v === 'ne') utkRazlogSheet(1, rod); else utkOdgovori(1, rod, v, ''); return; }
  const u2 = e.target.closest('[data-utk2],[data-utkr2]');
  if (u2) { const rod = u2.hasAttribute('data-utkr2'), v = rod ? u2.dataset.utkr2 : u2.dataset.utk2; if (v === 'ne') utkRazlogSheet(2, rod); else utkOdgovori(2, rod, v, ''); return; }
  const rzb = e.target.closest('[data-utkrz]'); if (rzb) { const n = $('#utkRazlogTxt'); if (n) n.value = rzb.dataset.utkrz; return; }
  if (e.target.closest('[data-utkrazlogok]')) { const n = $('#utkRazlogTxt'), t = n ? n.value.trim() : ''; if (t.length < 3) { toast('Upiši razlog nedolaska'); return; } const r = state.utkRz || { n: 1, rod: false }; closeModal();
    if (r.n === 'otkaz') { state.utkOtkaz = true; state.utkOtkazRazlog = t; state.utkOtkazTko = r.rod ? 'roditelj' : 'igracica'; state.utkOdg = null;
      notify('trener', 'Ne možeš izabrati: Ana Horvat', `${r.rod ? 'Marija Horvat je ' + spolTxt('Marija Horvat', 'javio', 'javila') : 'Igračica je javila'} da Ana Horvat ne može na utakmicu ${UTAKMICA.datum}. Razlog: ${t}.`);
      notify(r.rod ? 'igracica' : 'roditelj', r.rod ? 'Nisi u sastavu za utakmicu' : 'Ana ne može na utakmicu', `Utakmica ${UTAKMICA.datum}: ${r.rod ? 'roditelj je javio da ne možeš' : 'Ana je javila da ne može'}. Razlog: ${t}.`);
      render(); toastIn('Javljeno treneru: Ana ne može na utakmicu'); return; }
    utkOdgovori(r.n, r.rod, 'ne', t); return; }
  if (e.target.closest('[data-utkprotoprij]')) { const on = !utkPrijevoz(); UTAKMICA.prijevoz = on; UTAKMICA.gost = on; UTAKMICA.auta = on ? 2 : 0; if (on) state.utkPopis = true; state.utkVozim = false; render(); return; }
  if (e.target.closest('[data-utkvozsheet]')) { utkVozSheet(); return; }
  const vm = e.target.closest('[data-utkvm]'); if (vm) { const [k, dv] = vm.dataset.utkvm.split('|'), d = state.utkVozD; if (d) { d[k] = Math.max(k === 'mj' ? 0 : 0, Math.min(k === 'mj' ? 6 : d.mj, d[k] + parseInt(dv, 10))); utkVozOsvjezi(); } return; }
  if (e.target.closest('[data-utkvozok]')) { const d = state.utkVozD; if (!d) return; const bilo = state.utkVozim; state.utkVoz = { mj: d.mj, dog: Math.min(d.dog, d.mj) }; state.utkVozim = true; closeModal(); const v = utkVozaci(), moj = utkVozLista().find((x) => x.ja);
    notify('trener', bilo ? 'Promjena prijevoza' : 'Roditelj može voziti', `Marija Horvat ${bilo ? 'je promijenila mjesta' : 'može voziti'} na utakmicu ${UTAKMICA.datum}: ${utkVozOpis(moj)}. Vozača: ${Math.min(v, UTAKMICA.auta)} od ${UTAKMICA.auta}.`); render(); toastIn(bilo ? 'Mjesta spremljena' : 'Javljeno: voziš na utakmicu'); return; }
  const voz = e.target.closest('[data-utkvozim]'); if (voz) { state.utkVozim = false; const v = utkVozaci(); notify('trener', 'Roditelj ne može voziti', `Marija Horvat je odustala od vožnje na utakmicu ${UTAKMICA.datum}. Vozača: ${Math.min(v, UTAKMICA.auta)} od ${UTAKMICA.auta}.`); render(); toastIn('Vožnja otkazana'); return; }
  const poz = e.target.closest('[data-utkpozovi]'); if (poz) { const id = +poz.dataset.utkpozovi, pl = PLAYERS.find((x) => x.id === id); (state.utkDodatne = state.utkDodatne || []).push(id); render(); toastIn(`${pl.ime} je pozvana: obavijest je poslana njoj i roditelju`); return; }
  const poo = e.target.closest('[data-utkpozodg]'); if (poo) { const [id, o] = poo.dataset.utkpozodg.split('|'), pl = PLAYERS.find((x) => x.id === +id); (state.utkPozOdg = state.utkPozOdg || {})[+id] = o; notify('trener', o === 'da' ? `${pl.ime} potvrđuje dolazak` : `${pl.ime} ne može doći`, `Pozvana naknadno za utakmicu ${UTAKMICA.datum}: ${o === 'da' ? 'dolazi' : 'ne može doći'}.`); render(); toastIn(o === 'da' ? `${pl.ime} dolazi` : `${pl.ime} ne može`); return; }
  if (e.target.closest('[data-utk24]')) { state.utk24 = !state.utk24; render(); return; }
  if (e.target.closest('[data-utkpodsjeti]')) { state.utkPodsjPoslan = (state.utkPodsjPoslan || 0) + 1; state.utk24 = false; render(); toastIn(`Podsjetnik poslan: ${utkBrojevi().ceka} igračica / roditelja`); notify('igracica', 'Potvrdi dolazak na utakmicu', `Trener čeka tvoj odgovor za utakmicu ${UTAKMICA.datum}.`); notify('roditelj', 'Potvrdite dolazak na utakmicu', `Trener čeka odgovor za utakmicu ${UTAKMICA.datum}.`); return; }
  if (e.target.closest('[data-postigr]')) { const red = ['auto', 'rodjendan', 'obljetnica']; state.postIgr = red[(red.indexOf(state.postIgr || 'auto') + 1) % red.length]; render(); return; }
  if (e.target.closest('[data-postig]')) { const red = ['auto', 'rodjendan', 'mjesec', 'niz', 'dolaznost', 'izazovi', 'staz', 'nista']; state.postignuce = red[(red.indexOf(state.postignuce || 'auto') + 1) % red.length]; render(); return; }
  const rr = e.target.closest('[data-rsvpr]');
  if (rr && !rr.disabled) { state.rsvp = rr.dataset.rsvpr; state.rsvpTko = 'roditelj'; const d = state.rsvp === 'da';
    notify('igracica', d ? 'Roditelj je javio dolazak' : 'Roditelj je javio nedolazak', `Roditelj je javio da ${d ? 'dolaziš' : 'ne dolaziš'} na današnji trening (${DANAS_TRENING.vrijeme}).`);
    notify('trener', d ? 'Najava dolaska' : 'Najava nedolaska', `Ana Horvat: roditelj je javio da ${d ? 'dolazi' : 'ne dolazi'} na trening ${grupaLabel(DANAS_TRENING.grupa)} u ${DANAS_TRENING.vrijeme}.`);
    render(); toastIn(d ? 'Javljeno: Ana dolazi na trening' : 'Javljeno: Ana ne dolazi na trening'); return; }
  if (rs && !rs.disabled) { state.rsvp = rs.dataset.rsvp; state.rsvpTko = 'igracica'; notify('trener', state.rsvp === 'da' ? 'Najava dolaska' : 'Najava nedolaska', `Ana Horvat ${state.rsvp === 'da' ? 'dolazi' : 'ne dolazi'} na trening ${grupaLabel(DANAS_TRENING.grupa)} u ${DANAS_TRENING.vrijeme}.`); notify('roditelj', state.rsvp === 'da' ? 'Ana dolazi na trening' : 'Ana ne dolazi na trening', `Ana je javila da ${state.rsvp === 'da' ? 'dolazi' : 'ne dolazi'} na današnji trening (${DANAS_TRENING.vrijeme}).`); render(); toastIn(state.rsvp === 'da' ? 'Javljeno: dolaziš na trening' : 'Javljeno: ne dolaziš na trening'); return; }
  if (e.target.closest('[data-izopen]')) { izostanakSheet(); return; }
  const ir = e.target.closest('[data-izrazlog]'); if (ir) { state.izForm.razlog = ir.dataset.izrazlog; document.querySelectorAll('[data-izrazlog]').forEach((b) => b.classList.toggle('on', b === ir)); return; }
  const idn = e.target.closest('[data-izdana]'); if (idn) { state.izForm.dana = +idn.dataset.izdana; document.querySelectorAll('[data-izdana]').forEach((b) => b.classList.toggle('on', b === idn)); $('#izNote').textContent = izNote(); return; }
  if (e.target.closest('[data-izsend]')) { const f = state.izForm; state.izostanak = { razlog: f.razlog, do: f.dana === 0 ? null : TODAY + f.dana - 1 };
    notify('trener', 'Izostanak: Ana Horvat', `${f.razlog} · ${izDo(state.izostanak)}`); notify('roditelj', 'Izostanak javljen', `Ana je javila dulji izostanak: ${f.razlog} (${izDo(state.izostanak)}).`);
    closeOverlay(); render(); toastIn('Izostanak je javljen treneru'); return; }
  if (e.target.closest('[data-izend]')) { state.izostanak = null; render(); toastIn('Izostanak je završen — vidimo se na treningu!'); notify('trener', 'Izostanak završen', 'Ana Horvat se vratila na treninge.'); return; }
  const lt = e.target.closest('[data-late]');
  const sb = e.target.closest('[data-st]');
  if (sb) { const id = +sb.dataset.id, k = sb.dataset.st; if (id === IGR_ID && izPokriva(TODAY)) { toastIn('Ana ima javljen izostanak'); return; }
    if (k === 'kasni') { if (state.dolSheet) { state.dolSheet0 = state.dolSheet; state.dolSheet = 'kasn'; closeModal(); } kasnjenjeSheet(id); return; }
    if (k === 'rano') { if (state.dolSheet) { state.dolSheet0 = state.dolSheet; state.dolSheet = 'rano'; closeModal(); } ranoSheet(id); return; }
    attRuc[id] = true; att[id] = k !== 'ne'; kasn[id] = 0; delete rano[id]; render(); autoSpremi(); return; }
  const rr0 = e.target.closest('[data-rrazl]'); if (rr0) { $('#ranoRaz').value = rr0.dataset.rrazl; return; }
  const rsv = e.target.closest('[data-rsave]'); if (rsv) { const id = +rsv.dataset.rsave, v = ($('#ranoRaz').value || '').trim(); if (!v) { $('#ranoErr').textContent = 'Razlog je obavezan.'; return; } attRuc[id] = true; att[id] = true; rano[id] = v; if (state.dolSheet === 'rano') state.dolSheet = state.dolSheet0; closeOverlay(); render(); autoSpremi(); return; }
  const km = e.target.closest('[data-kmin]'); if (km) { $('#kasnMin').value = km.dataset.kmin; $('#kasnMin').style.background = kasnBoja(km.dataset.kmin); return; }
  const ks = e.target.closest('[data-ksave]'); if (ks) { const id = +ks.dataset.ksave, v = Math.max(1, Math.min(90, parseInt($('#kasnMin').value, 10) || 0)); attRuc[id] = true; att[id] = true; kasn[id] = v; if (state.dolSheet === 'kasn') state.dolSheet = state.dolSheet0; closeOverlay(); render(); autoSpremi(); return; }
  const tj = e.target.closest('[data-tjedan]'); if (tj) { tj.classList.toggle('open'); return; }
  const a = e.target.closest('[data-att]');
  if (a) {
    const id = +a.dataset.att; if (id === IGR_ID && izPokriva(TODAY)) { toastIn('Ana ima javljen izostanak'); return; } att[id] = !att[id]; if (!att[id]) kasn[id] = 0; delete rano[id]; render(); autoSpremi(); return;
  }
  const t = e.target.closest('[data-toast]'); if (t) { const inner = $('#toastIn'); if (inner) { inner.textContent = t.dataset.toast; inner.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => inner.classList.remove('show'), 1800); } else { const g = $('#toast'); g.textContent = t.dataset.toast; g.classList.add('show', 'fixed'); clearTimeout(toastT); toastT = setTimeout(() => g.classList.remove('show'), 1800); } return; }
  const f = e.target.closest('[data-f]');
  if (f) { state.clG = f.dataset.f; render(); return; }
  const pgv = e.target.closest('[data-pogv]'); if (pgv) { const [k, v] = pgv.dataset.pogv.split('|'); state.pog[k].v = v; render(); return; }
  const pgc = e.target.closest('[data-pogcol]'); if (pgc) { const [k, c] = pgc.dataset.pogcol.split('|'), a = state.pog[k].skriveno; state.pog[k].skriveno = a.includes(c) ? a.filter((x) => x !== c) : [...a, c]; render(); return; }
  const pgd = e.target.closest('[data-pogdir]'); if (pgd) { state.pog[pgd.dataset.pogdir].dir *= -1; render(); return; }
});
document.addEventListener('input', (e) => {
  if (e.target.name === 'rod' && e.target.closest('#prijavaForm')) {
    const z = e.target.value.replace(/\D/g, '').slice(0, 8);
    e.target.value = [z.slice(0, 2), z.slice(2, 4), z.slice(4)].filter(Boolean).join('.') + (z.length === 2 || z.length === 4 ? '.' : '');
  }
  if (e.target.dataset && e.target.dataset.maska === 'vr') { const z = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = z.length > 2 ? z.slice(0, 2) + ':' + z.slice(2) : z; state.utkDol = e.target.value; }
  if (e.target.dataset && e.target.dataset.maska === 'dat') {
    const z = e.target.value.replace(/\D/g, '').slice(0, 8);
    e.target.value = [z.slice(0, 2), z.slice(2, 4), z.slice(4)].filter(Boolean).join('.') + (z.length === 2 || z.length === 4 ? '.' : '');
  }
  if (e.target.id === 'q') { state.clQ = e.target.value; const p = e.target.selectionStart; render(); const n = $('#q'); if (n) { n.focus(); n.setSelectionRange(p, p); } }
});
const dokOsvjezi = () => { const n = document.getElementById('dokPregled'); if (n && state.dok) n.innerHTML = memorandum(ispricnicaTijelo(state.dok)); };
document.addEventListener('input', (e) => { const f = e.target.dataset && e.target.dataset.dokf; if (!f || !state.dok) return; if (f === 'trazi') { state.dok.q = e.target.value; const r = document.getElementById('dokRez'); if (state.dok.igr) { state.dok.igr = ''; state.dok.ime = ''; const b = document.querySelector('[data-dokf="ime"]'); if (b) b.value = ''; dokOsvjezi(); const m = e.target.parentNode.querySelector('.meta'); if (m) m.remove(); } if (r) r.innerHTML = dokRez(e.target.value); return; } state.dok[f] = e.target.value; dokOsvjezi(); });
window.addEventListener('hashchange', render);
lijSeedF();
render();

// klizač: dio u Falcoinima, ostatak gotovinom
document.addEventListener('input', (e) => {
  if (!e.target.matches('[data-fcslider]') || !state.redeem) return;
  const a = ORMAR.find((x) => x.id === state.redeem.id); const f = r2(+e.target.value); state.redeem.f = f;
  $('#rdF').textContent = `${fmt(f)} ${FLC}`; $('#rdC').textContent = `${fmt(a.cijena - f)} €`; $('#rdNote').innerHTML = rdNote(a, f); $('#rdBtn').textContent = rdBtn(a, f, state.redeem.size);
});
// pravila bodovanja: spremanje pri promjeni, na dvije decimale
document.addEventListener('change', (e) => {
  if (!e.target.matches('[data-rule]')) return;
  const r = FALCOIN_PRAVILA.find((x) => x.k === e.target.dataset.rule); r.iznos = r2(Math.max(0, +e.target.value || 0)); e.target.value = r.iznos.toFixed(2);
});

document.addEventListener('input', (e) => { if (e.target.id === 'bazaQ') { state.bazaQ = e.target.value; const p = e.target.selectionStart; render(); const n = document.getElementById('bazaQ'); if (n) { n.focus(); n.setSelectionRange(p, p); } } });

/* Magenta = vidi se samo u prototipu, u pravoj aplikaciji tog teksta/gumba nema. Poruke (toast) koje spominju prototip ili "u pravoj aplikaciji" također. */
// Odabir datuma iz kalendara uz sva polja za upis datuma (osim datuma rođenja, koji se upisuje brojevima)
function kalIkone() {
  document.querySelectorAll('input.input[placeholder^="dd.mm"]:not([data-kal])').forEach((inp) => {
    inp.dataset.kal = '1';
    const lab = inp.closest('.field') && inp.closest('.field').querySelector('label');
    if (/rođenja/i.test((lab && lab.textContent) || '') || inp.id === 'apf_rod' || /^ig(Dat|Rod)|rDat|dRod/i.test(inp.id)) return;
    const kratko = inp.placeholder === 'dd.mm.';
    const w = document.createElement('span'); w.className = 'kal-w';
    if (inp.parentElement && getComputedStyle(inp.parentElement).display.includes('flex')) w.style.flex = '1 1 0'; w.style.minWidth = '0';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kal-btn'; b.setAttribute('aria-label', 'Odaberi datum iz kalendara'); b.innerHTML = ic('cal', 18);
    const nat = document.createElement('input'); nat.type = 'date'; nat.className = 'kal-nat'; nat.tabIndex = -1; nat.setAttribute('aria-hidden', 'true');
    b.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); const m = inp.value.match(/^(\d{2})\.(\d{2})\.(\d{4})/); if (m) nat.value = `${m[3]}-${m[2]}-${m[1]}`; try { nat.showPicker(); } catch (e) { nat.focus(); nat.click(); } });
    nat.addEventListener('change', () => { const q = nat.value.split('-'); if (q.length !== 3) return; inp.value = kratko ? `${q[2]}.${q[1]}.` : `${q[2]}.${q[1]}.${q[0]}`; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); });
    w.appendChild(b); w.appendChild(nat);
  });
}
new MutationObserver(kalIkone).observe(document.body, { childList: true, subtree: true }); kalIkone();
new MutationObserver(() => document.querySelectorAll('#toast, #toastIn').forEach((t) => t.classList.toggle('proto-t', /prototip|proto\)|sljedeći korak|pravoj aplikaciji/i.test(t.textContent)))).observe(document.body, { childList: true, subtree: true, characterData: true });

document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset || t.dataset.popisfile === undefined || !state.popis || !t.files[0]) return; const f = t.files[0];
  if (/\.(xlsx?|docx?|pdf|odt)$/i.test(f.name)) { toastIn('Word, Excel i PDF se ovdje ne čitaju: otvori popis, označi tablicu, kopiraj je i zalijepi u polje ispod'); t.value = ''; return; }
  const rd = new FileReader(); rd.onload = () => { const l = LIGE.find((x) => x.id === state.popis.lid); state.popis.tekst = String(rd.result); state.popis.red = popisProvjeri(l, state.popis.tekst); popisOsvjezi(); }; rd.readAsText(f); });

document.addEventListener('change', (e) => {
  const el = e.target.closest && e.target.closest('[data-pz]'); if (!el) return;
  const p = POSLOVI.find((x) => x.id === +el.dataset.id); if (!p) return; const k = el.dataset.pz;
  if (k === 'dan') p.dan = +el.value;
  else if (k === 'naziv') p.naziv = el.value.trim() || p.naziv;
  else if (k === 'za') p.za = el.value;
  else if (k === 'rep') { p.rep = el.checked; if (p.rep) p.dan = p.dan ?? 0; else { p.d = p.d || '2026-12-21'; } render(); return; }
  else if (k === 'd') { const m = el.value.trim().replace(/\.$/, '').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); if (!m) { toastIn('Datum upiši kao dd.mm.gggg'); render(); return; } p.d = `${m[3]}-${pad2(+m[2])}-${pad2(+m[1])}`; }
  toastIn('Spremljeno'); render();
});

document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset) return;
  if (t.dataset.uplmj !== undefined) { uplPostaviMj(+t.value); render(); return; }
  if (t.dataset.upldosp !== undefined) { const d = +t.value, m = UPL_MJ.mj, g = UPL_MJ.god; UPL_MJ.rok = `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${g}.`; render(); return; }
  if (t.dataset.clmjsel !== undefined) { state.clMjF = t.value; render(); return; }
  if (t.dataset.uplgrsel !== undefined) { const g = t.value, sve = uplIzbor(); state.uplGr = g; state.uplSel = new Set(sve.filter((p) => g === 'sve' || p.grupe.includes(g)).map((p) => p.id)); render(); }
});
document.addEventListener('change', (e) => { const el = e.target.closest && e.target.closest('[data-pzdone]'); if (!el) return; state.posDone = state.posDone || {}; state.posDone[el.dataset.pzdone] = el.checked; render(); });

document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-pztr]'); if (!b) return; state.posDone = state.posDone || {}; const k = b.dataset.pztr; state.posDone[k] = !state.posDone[k]; render(); });

document.addEventListener('change', (e) => { const el = e.target.closest && e.target.closest('[data-osbul]'); if (!el) return; const [i, k] = el.dataset.osbul.split('|'); const o = KLUB_OSOBLJE[+i]; o.prava = (o.prava || []).filter((x) => x !== k); if (el.checked) o.prava.push(k);
  toastIn(`${o.ime}: ${o.prava.length ? o.prava.map((x) => ({ admin: 'Admin', trener: 'Trener' })[x]).join(' + ') : 'bez pristupa aplikaciji'}`); render(); });

// Dodjela trening grupa i momčadi osobi iz Osoblja kluba
function osbGrupeSheet(i) {
  const o = KLUB_OSOBLJE[i]; const tr = (o.prava || []).includes('trener');
  modal(`<h2>${o.ime}</h2><div class="meta">${tr ? 'Trener' : 'Ova osoba nema ulogu Trener — grupe se mogu dodijeliti, ali ih neće koristiti dok se ne uključi uloga.'}</div>
    <div class="section-title small" style="margin-top:14px">Trening grupe <span class="meta">(gdje trenira: raspored, dvorana)</span></div>
    <div class="osb-izbor">${GROUPS.map((g) => `<label class="osb-ul ${o.grupe.includes(g.ime) ? 'on' : ''}"><input type="checkbox" data-osbg="g|${g.ime}" ${o.grupe.includes(g.ime) ? 'checked' : ''}><span>${g.ime}</span></label>`).join('')}</div>
    <div class="section-title small" style="margin-top:14px">Momčadi <span class="meta">(za koje se natječe: lige i kup)</span></div>
    <div class="osb-izbor">${MOMCADI.map((x) => `<label class="osb-ul ${(o.momcadi || []).includes(x.id) ? 'on' : ''}" title="${x.lige.join(', ')}"><input type="checkbox" data-osbg="s|${x.id}" ${(o.momcadi || []).includes(x.id) ? 'checked' : ''}><span>${x.naziv}</span></label>`).join('')}</div>
    <div class="row" style="gap:10px;margin-top:18px"><button class="btn grow" data-osbspremi="${i}">Spremi</button><button class="btn ghost" data-close>Odustani</button></div>`);
}
document.addEventListener('click', (e) => {
  const ed = e.target.closest && e.target.closest('[data-osbed]'); if (ed) { osbGrupeSheet(+ed.dataset.osbed); return; }
  const sp = e.target.closest && e.target.closest('[data-osbspremi]'); if (sp) { const o = KLUB_OSOBLJE[+sp.dataset.osbspremi]; const v = (t) => [...document.querySelectorAll(`.modal [data-osbg^="${t}|"]:checked`)].map((x) => x.dataset.osbg.split('|')[1]);
    o.grupe = v('g'); o.momcadi = v('s');
    GROUPS.forEach((g) => { const t = KLUB_OSOBLJE.filter((x) => x.grupe.includes(g.ime)).map((x) => x.ime); g.trener = t.join(', ') || '—'; });
    closeModal(); render(); toastIn(`${o.ime}: grupe spremljene`); }
});
document.addEventListener('change', (e) => { const c = e.target.closest && e.target.closest('[data-osbg]'); if (c) c.closest('label').classList.toggle('on', c.checked); });

document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset) return;
  if (t.dataset.uplauto !== undefined || t.dataset.uplcfg) { const c = uplAutoCfg(); state.uplDraft = state.uplDraft || { ...c };
    if (t.dataset.uplauto !== undefined) state.uplDraft.on = t.checked; else { const v = Math.min(28, Math.max(1, parseInt(t.value, 10) || 1)); state.uplDraft[t.dataset.uplcfg] = v; t.value = v; }
    const izm = JSON.stringify(state.uplDraft) !== JSON.stringify(c), sp = document.querySelector('[data-uplspremi]'), inf = document.querySelector('[data-uplspinfo]');
    if (sp) sp.disabled = !izm; if (inf) inf.textContent = izm ? 'Imaš nespremljene izmjene.' : 'Sve je spremljeno.'; return; }
  if (t.dataset.uplsel) { const id = +t.dataset.uplsel; if (t.checked) state.uplSel.add(id); else state.uplSel.delete(id); render(); return; }
  if (t.dataset.upliz) { const v = parseFloat(String(t.value).replace(',', '.')); state.uplIznos = state.uplIznos || {}; if (v >= 0) state.uplIznos[+t.dataset.upliz] = Math.round(v * 100) / 100; render(); } });

document.addEventListener('input', (e) => { const t = e.target; if (!t.dataset || t.dataset.izvq === undefined) return; const q = t.value.trim().toLowerCase(), rs = $('#izvkRes'); if (!rs) return; state.izvPick = null;
  if (!q) { rs.innerHTML = ''; return; }
  const l = PLAYERS.filter((p) => !p.neaktivna && p.ime.toLowerCase().includes(q)).slice(0, 5);
  rs.innerHTML = l.length ? l.map((p) => `<button type="button" class="izv-it" style="display:block;width:100%;padding:8px 12px;margin-bottom:4px" data-izvpick="${p.ime}"><span style="text-align:left"><b>${p.ime}</b><span class="meta"> · ${p.grupe.join(', ')} · ${fmt(uplIznosP(p))} €</span></span></button>`).join('') : '<div class="meta">Nema članice s tim imenom.</div>'; });
document.addEventListener('change', (e) => { const t = e.target; if (t.name === 'izvk') { state.izvPick = null; const q = $('#izvkQ'), rs = $('#izvkRes'); if (q) q.value = ''; if (rs) rs.innerHTML = ''; } });

document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target && e.target.id === 'chatTxt') { e.preventDefault(); chatPosalji(); } });

document.addEventListener('click', (e) => { if (e.target.closest('[data-chatpise]')) { state.chatPise = ((state.chatPise || 0) + 1) % CHAT_PISE.length; chatRefresh(); return; }
  const tg = e.target.closest('[data-chattag]'); if (tg) { const i = $('#chatTxt'); i.value = i.value.replace(/@[^\s@]*$/, '@' + tg.dataset.chattag + ' '); chatSug(); i.focus(); } });
document.addEventListener('input', (e) => { if (e.target && e.target.id === 'chatTxt') chatSug(); });

document.addEventListener('click', (e) => { if (e.target.closest('[data-chatdolazi]')) { const ko = chatJa() === 'Maja Šimić' || chatJa() === TR_IME ? 'Maja Šimić' : 'Ivan Petrović'; CHAT.push({ ko, tekst: `Stigla je nova poruka (${CHAT.length + 1}). @${chatIme1(chatJa())} javi se kad možeš.`, vr: '10:07' }); chatRefresh(); } });

document.addEventListener('click', (e) => { if (e.target.closest('[data-chatpush]')) { closeOverlay(); setTimeout(() => { const ko = chatJa() === TR_IME ? 'Mislav Kokotović' : 'Maja Šimić', t = `@${chatIme1(chatJa())} možeš li pogledati raspored za vikend?`; CHAT.push({ ko, tekst: t, vr: '10:09' }); render(); pushBanner(ko, t); }, 900); return; }
  if (e.target.closest('[data-pushchat]')) { const pb = e.target.closest('.push-ban'), ch = pb.dataset.pushchat === '1'; pb.remove(); if (document.querySelector('.m-overlay.m-top')) return; if (ch) chatOverlay(); else pushOtvori(); } });

/* Klik na push vodi izravno na ono o čemu obavijest piše (isto kao dodir na obavijest u zvonu) */
function pushOtvori() { const l = OBAVIJESTI[uloga()] || [], n = PUSH_N, i = n ? l.indexOf(n) : -1;
  if (i >= 0 && notifCilj(n)) { const h = document.createElement('div'); h.style.display = 'none'; h.innerHTML = bellList(); document.body.appendChild(h); const r = h.querySelector(`[data-notgo="${i}"]`); if (r) { r.click(); h.remove(); return; } h.remove(); }
  const bl = document.querySelector('[data-bell]'); if (bl) bl.click(); }

document.addEventListener('click', (e) => { if (e.target.closest('[data-qrpanel]')) qrOverlay(); });
