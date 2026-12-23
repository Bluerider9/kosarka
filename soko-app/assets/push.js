(function () {
  if (!('serviceWorker' in navigator)) return;
  var kar = document.getElementById('push-kartica'), st = document.getElementById('push-status'), gumb = document.getElementById('push-gumb');
  var csrfEl = document.querySelector('meta[name=csrf]'); var csrf = csrfEl ? csrfEl.content : '';
  var b64 = function (s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var r = atob(s + '==='.slice((s.length + 3) % 4)), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; };
  var reg = navigator.serviceWorker.register('sw.js').catch(function () { return null; });
  var posalji = function (sub, akcija) { return fetch('api/push.php', { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF': csrf, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ akcija: akcija }, sub.toJSON())) }).then(function (r) { return r.json(); }); };
  if (!kar) { // nema kartice: samo osvježi pretplatu ako je dozvola već dana
    if ('Notification' in window && Notification.permission === 'granted') reg.then(function (r) { return r && r.pushManager.getSubscription(); }).then(function (s) { if (s) posalji(s, 'dodaj'); });
    return;
  }
  var iOS = /iPhone|iPad|iPod/.test(navigator.userAgent), samostalna = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  kar.hidden = false;
  if (!('PushManager' in window) || !('Notification' in window)) {
    st.textContent = iOS && !samostalna ? 'Na iPhoneu obavijesti rade tek kad SOKO dodaš na početni zaslon (Safari: Podijeli → Dodaj na početni zaslon) i otvoriš ga odande.' : 'Ovaj preglednik ne podržava obavijesti.';
    gumb.hidden = true; return;
  }
  function prikaz() {
    reg.then(function (r) { return r && r.pushManager.getSubscription(); }).then(function (s) {
      if (Notification.permission === 'denied') { st.textContent = 'Obavijesti su blokirane. Uključi ih u postavkama preglednika za ovu stranicu.'; gumb.hidden = true; return; }
      if (s && Notification.permission === 'granted') { st.textContent = 'Obavijesti su uključene na ovom uređaju.'; gumb.textContent = 'Isključi obavijesti'; gumb.dataset.on = '1'; }
      else { st.textContent = 'Primaj obavijesti (poruke, utakmice, treninzi) i kad je aplikacija zatvorena.'; gumb.textContent = 'Uključi obavijesti'; gumb.dataset.on = ''; }
      gumb.hidden = false;
    });
  }
  gumb.addEventListener('click', function () {
    gumb.disabled = true;
    reg.then(function (r) {
      if (!r) throw 0;
      return r.pushManager.getSubscription().then(function (s) {
        if (gumb.dataset.on) { return s ? posalji(s, 'ukloni').then(function () { return s.unsubscribe(); }) : null; }
        return Notification.requestPermission().then(function (p) {
          if (p !== 'granted') return null;
          return fetch('api/push.php', { credentials: 'same-origin' }).then(function (x) { return x.json(); }).then(function (k) {
            return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k.kljuc) });
          }).then(function (n) { return posalji(n, 'dodaj'); });
        });
      });
    }).catch(function () { st.textContent = 'Uključivanje nije uspjelo. Pokušaj ponovno.'; }).then(function () { gumb.disabled = false; prikaz(); });
  });
  prikaz();
})();
