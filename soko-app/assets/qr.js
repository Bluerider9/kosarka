(function () {
  // ---- trener: prikaz koda koji se sam mijenja ----
  var gen = document.getElementById('qr-gen');
  if (gen) {
    var id = gen.dataset.termin, kod = document.getElementById('qr-kod'), tekst = document.getElementById('qr-tekst');
    var odb = document.getElementById('qr-odb'), arc = document.getElementById('qr-arc'), n = document.getElementById('qr-n');
    var zadnji = '', ostalo = 30;
    var crtaj = function () { if (odb) odb.textContent = ostalo; if (arc) arc.style.strokeDashoffset = (1 - ostalo / 30) * 100.5; };
    var osvjezi = function () {
      fetch('api/qr.php?termin=' + encodeURIComponent(id), { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d.ok) { return; }
        ostalo = d.ostalo; if (n) n.textContent = d.skenirano;
        if (d.token !== zadnji) {
          zadnji = d.token; if (tekst) tekst.textContent = d.token;
          try { kod.innerHTML = bwipjs.toSVG({ bcid: 'qrcode', text: d.token, scale: 5, eclevel: 'M' }); } catch (e) { kod.textContent = 'Kod se ne može izraditi.'; }
        }
        crtaj();
      }).catch(function () {});
    };
    osvjezi();
    setInterval(function () { ostalo--; if (ostalo < 0) ostalo = 0; crtaj(); }, 1000);
    setInterval(osvjezi, 4000);
  }

  // ---- igračica: skeniranje ----
  var sc = document.getElementById('qr-scan');
  if (!sc) { return; }
  var poruka = document.getElementById('qr-poruka'), video = document.getElementById('qr-video'), tok = null, gotovo = false;
  var javi = function (t, greska) { poruka.style.display = 'block'; poruka.className = 'rsvp-msg ' + (greska ? 'no' : 'ok'); poruka.textContent = t; };
  var posalji = function (kod) {
    if (gotovo) return; gotovo = true;
    fetch('api/qr.php', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF': sc.dataset.csrf }, body: JSON.stringify({ kod: kod }) })
      .then(function (r) { return r.json(); }).then(function (d) {
        if (d.ok) { javi(d.poruka, false); stani(); } else { javi(d.greska || 'Greška.', true); gotovo = false; }
      }).catch(function () { javi('Nema veze, pokušaj ponovno.', true); gotovo = false; });
  };
  var stani = function () { if (tok) { tok.getTracks().forEach(function (t) { t.stop(); }); tok = null; } video.style.display = 'none'; };
  document.getElementById('qr-start').addEventListener('click', function () {
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices) { javi('Ovaj preglednik ne podržava skeniranje kamerom. Upiši kod ručno ispod.', true); return; }
    var det = new BarcodeDetector({ formats: ['qr_code'] });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (s) {
      tok = s; video.srcObject = s; video.style.display = 'block'; video.play();
      var petlja = function () {
        if (!tok) return;
        det.detect(video).then(function (r) { if (r.length) { posalji(r[0].rawValue); } }).catch(function () {}).then(function () { if (tok) setTimeout(petlja, 300); });
      };
      petlja();
    }).catch(function () { javi('Kamera nije dostupna. Upiši kod ručno ispod.', true); });
  });
  document.getElementById('qr-rucno').addEventListener('submit', function (e) { e.preventDefault(); gotovo = false; posalji(document.getElementById('qr-kod-unos').value); });
})();
