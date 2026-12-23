(function () {
  // tjedna kartica: klik otvara/zatvara detalje
  document.querySelectorAll('[data-tjedan]').forEach(function (k) {
    k.addEventListener('click', function () { k.classList.toggle('open'); });
  });
  // "Ne dolazim" za utakmicu/događaj traži razlog
  var RAZLOZI = ['Bolesna sam', 'Ozljeda', 'Putovanje', 'Obiteljske obveze', 'Škola / ispit'];
  document.querySelectorAll('form.rsvp[data-razlog]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      var gumb = e.submitter;
      if (!gumb || gumb.value !== 'ne') { return; }
      var r = f.querySelector('input[name=razlog]');
      if (r.value.trim() !== '') { return; }
      e.preventDefault();
      var ov = document.createElement('div');
      ov.className = 'sheet-ov';
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(24,36,84,.5);display:flex;align-items:flex-end;justify-content:center;z-index:99';
      var ch = RAZLOZI.map(function (t) { return '<button type="button" class="chip" data-r="' + t + '" style="padding:8px 12px;margin:3px">' + t + '</button>'; }).join('');
      ov.innerHTML = '<div style="background:#fff;border-radius:20px 20px 0 0;padding:18px;width:100%;max-width:420px"><h3>Zašto ne dolaziš?</h3><div style="margin:10px 0">' + ch + '</div><input type="text" id="mob-razlog" placeholder="Razlog (obavezno)" style="width:100%;padding:12px;border:2px solid #dde2ea;border-radius:12px"><div style="display:flex;gap:10px;margin-top:12px"><button type="button" class="btn ghost" id="mob-odust" style="flex:1">Odustani</button><button type="button" class="btn" id="mob-ok" style="flex:1">Pošalji</button></div></div>';
      document.body.appendChild(ov);
      var inp = ov.querySelector('#mob-razlog');
      ov.querySelectorAll('[data-r]').forEach(function (b) { b.addEventListener('click', function () { inp.value = b.getAttribute('data-r'); }); });
      ov.querySelector('#mob-odust').addEventListener('click', function () { ov.remove(); });
      ov.querySelector('#mob-ok').addEventListener('click', function () {
        if (inp.value.trim() === '') { inp.focus(); return; }
        r.value = inp.value.trim(); ov.remove();
        var h = document.createElement('input'); h.type = 'hidden'; h.name = 'odgovor'; h.value = 'ne'; f.appendChild(h); f.submit();
      });
    });
  });
})();
