(function () {
  var box = document.getElementById('chat-ppl'); if (!box) return;
  var lst = document.getElementById('chat-list'), pise = document.getElementById('chat-pise');
  var frm = document.getElementById('chat-form'), inp = document.getElementById('chat-tekst');
  var sug = document.getElementById('chat-sug'), nova = document.getElementById('chat-nova');
  var csrf = box.dataset.csrf, api = box.dataset.api, zadnja = +box.dataset.zadnja || 0;
  var imena = []; try { imena = JSON.parse(box.dataset.imena || '[]'); } catch (e) {}
  var zadnjiPing = 0, zauzet = false, sazetak = null;
  var uDnu = function () { return lst.scrollHeight - lst.scrollTop - lst.clientHeight < 60; };
  var dolje = function () { lst.scrollTop = lst.scrollHeight; nova.hidden = true; };
  dolje();
  nova.addEventListener('click', dolje);
  lst.addEventListener('scroll', function () { if (uDnu()) nova.hidden = true; });

  function dodaj(poruke) {
    if (!poruke.length) return;
    var bio = uDnu(), tuda = false;
    var prazno = document.getElementById('chat-prazno'); if (prazno) prazno.remove();
    poruke.forEach(function (p) {
      if (p.id <= zadnja || lst.querySelector('[data-id="' + p.id + '"]')) return;
      var t = document.createElement('div'); t.innerHTML = p.html; lst.appendChild(t.firstChild);
      zadnja = Math.max(zadnja, p.id); if (!p.moja) tuda = true;
    });
    if (bio || poruke.some(function (p) { return p.moja; })) dolje(); else if (tuda) nova.hidden = false;
  }
  function stanje(d) {
    d.clanovi.forEach(function (c) {
      var el = box.querySelector('[data-id="' + c.id + '"]'); if (!el) return;
      el.classList.toggle('on', c.online);
      if (c.online) { var prvi = box.querySelector('.chat-p:not(.on)'); box.insertBefore(el, prvi); } else { box.appendChild(el); }
    });
    var kome = d.clanovi.filter(function (c) { return c.pise; }).map(function (c) { return c.ime.split(' ')[0]; });
    var tekst = kome.length ? (kome.length === 1 ? kome[0] + ' piše…' : kome.join(' i ') + ' pišu…') : '';
    if (tekst !== sazetak) { pise.textContent = tekst; sazetak = tekst; if (tekst && uDnu()) dolje(); }
  }
  function zovi(post, tijelo) {
    var url = api + '?od=' + zadnja, o = { credentials: 'same-origin' };
    if (post) { o.method = 'POST'; o.headers = { 'X-CSRF': csrf, 'Content-Type': 'application/x-www-form-urlencoded' }; o.body = 'od=' + zadnja + (tijelo ? '&' + tijelo : ''); url = api; }
    return fetch(url, o).then(function (r) { return r.json().then(function (d) { d._status = r.status; return d; }); });
  }
  function osvjezi() {
    if (zauzet || document.hidden) return;
    zauzet = true;
    zovi(false).then(function (d) { if (d.ok) { stanje(d); dodaj(d.poruke); } }).catch(function () {}).then(function () { zauzet = false; });
  }
  // slanje bez ponovnog učitavanja stranice
  frm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var t = inp.value.trim(); if (!t) return;
    var gumb = frm.querySelector('button'); gumb.disabled = true; zauzet = true;
    zovi(true, 'tekst=' + encodeURIComponent(t)).then(function (d) {
      if (d.ok) { inp.value = ''; stanje(d); dodaj(d.poruke); inp.focus(); }
      else { alert(d.greska || 'Poruka nije poslana.'); }
    }).catch(function () { alert('Poruka nije poslana. Provjeri vezu.'); })
      .then(function () { gumb.disabled = false; zauzet = false; sakrijSug(); });
  });
  inp.addEventListener('input', function () {
    var t = Date.now(); if (t - zadnjiPing > 2500 && inp.value) { zadnjiPing = t; zovi(true).catch(function () {}); }
    predlozi();
  });
  // @oznake: popis članova dok tipkaš
  function sakrijSug() { sug.hidden = true; sug.innerHTML = ''; }
  function predlozi() {
    var m = /(^|\s)@([^\s@]*)$/.exec(inp.value.slice(0, inp.selectionStart || inp.value.length));
    if (!m) return sakrijSug();
    var f = m[2].toLowerCase();
    var l = imena.filter(function (i) { return i.toLowerCase().indexOf(f) !== -1 && i !== box.dataset.moje; }).slice(0, 5);
    if (!l.length) return sakrijSug();
    sug.innerHTML = ''; l.forEach(function (i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = '@' + i;
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
      b.addEventListener('click', function () {
        var kraj = inp.selectionStart || inp.value.length;
        inp.value = inp.value.slice(0, kraj).replace(/@([^\s@]*)$/, '@' + i + ' ') + inp.value.slice(kraj);
        sakrijSug(); inp.focus();
      });
      sug.appendChild(b);
    }); sug.hidden = false;
  }
  inp.addEventListener('blur', function () { setTimeout(sakrijSug, 150); });
  // tipkovnica na mobitelu ne smije pokriti polje za pisanje
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', function () { if (document.activeElement === inp) setTimeout(function () { inp.scrollIntoView({ block: 'end' }); dolje(); }, 50); }); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) osvjezi(); });
  osvjezi(); setInterval(osvjezi, 3500);
})();
