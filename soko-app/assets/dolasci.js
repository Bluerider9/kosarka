(function () {
  var box = document.getElementById('dolasci');
  if (!box) return;
  var csrf = box.dataset.csrf, grupa = box.dataset.grupa, datum = box.dataset.datum;
  var zakljucano = box.dataset.zakljucano === '1';
  var poruka = document.getElementById('poruka');

  function msg(t, greska) {
    poruka.textContent = t || '';
    poruka.className = 'muted' + (greska ? ' greska' : '');
  }

  function salji(red, podaci, ok) {
    msg('Spremam…');
    var tijelo = { clanica_id: +red.dataset.id, grupa_id: +grupa, datum: datum, status: podaci.status };
    if (podaci.minute != null) tijelo.minute = podaci.minute;
    if (podaci.razlog != null) tijelo.razlog = podaci.razlog;
    fetch('api/dolasci.php', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF': csrf },
      body: JSON.stringify(tijelo)
    }).then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (o) {
        if (o.j && o.j.ok) { msg('Spremljeno.'); ok(); }
        else if (o.s === 401) { location.href = 'login.php'; }
        else { msg((o.j && o.j.greska) || 'Spremanje nije uspjelo.', true); }
      })
      .catch(function () { msg('Nema veze. Pokušaj ponovno.', true); });
  }

  function postavi(red, status, minute, razlog) {
    red.className = 'red' + (status ? ' st-' + status : '');
    red.querySelectorAll('.g').forEach(function (g) { g.classList.toggle('on', g.dataset.s === status); });
    var info = red.querySelector('.info');
    info.textContent = status === 'kasni' ? 'Kasni ' + minute + ' min'
      : status === 'rano' ? 'Otišla ranije · ' + razlog : '';
    red.querySelector('.dodatak').hidden = true;
  }

  box.addEventListener('click', function (ev) {
    var g = ev.target.closest('.g');
    var red = ev.target.closest('.red');
    if (!red) return;
    if (g) {
      if (zakljucano) { msg('Dolasci se mogu bilježiti tek na dan treninga.', true); return; }
      var s = g.dataset.s;
      var dod = red.querySelector('.dodatak');
      var min = dod.querySelector('.min'), raz = dod.querySelector('.razlog');
      if (s === 'kasni' || s === 'rano') {
        min.hidden = s !== 'kasni';
        raz.hidden = s !== 'rano';
        dod.dataset.s = s;
        dod.hidden = false;
        (s === 'kasni' ? min : raz).focus();
        return;
      }
      // dodir na već označen status ga briše
      var novi = g.classList.contains('on') ? '' : s;
      salji(red, { status: novi }, function () { postavi(red, novi); });
      return;
    }
    if (ev.target.closest('.odustani')) {
      red.querySelector('.dodatak').hidden = true;
      return;
    }
    if (ev.target.closest('.spremi')) {
      var d2 = red.querySelector('.dodatak'), st = d2.dataset.s;
      var m = parseInt(d2.querySelector('.min').value, 10);
      var r = d2.querySelector('.razlog').value.trim();
      if (st === 'kasni' && !(m >= 1 && m <= 120)) { msg('Upiši koliko minuta je kasnila (1–120).', true); return; }
      if (st === 'rano' && !r) { msg('Razlog odlaska je obavezan.', true); return; }
      salji(red, { status: st, minute: st === 'kasni' ? m : null, razlog: st === 'rano' ? r : null },
        function () { postavi(red, st, m, r); });
    }
  });
})();
