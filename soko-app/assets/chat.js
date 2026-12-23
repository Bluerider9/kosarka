(function () {
  var lst = document.getElementById('chat-list'); if (lst) lst.scrollTop = 1e6;
  var box = document.getElementById('chat-ppl'); if (!box) return;
  var csrf = box.dataset.csrf, zadnja = +box.dataset.zadnja, pise = document.getElementById('chat-pise');
  var inp = document.querySelector('.chat-in input[name=tekst]'), zadnjiPing = 0;
  var osvjezi = function (post) {
    var o = { credentials: 'same-origin' }; if (post) { o.method = 'POST'; o.headers = { 'X-CSRF': csrf }; }
    fetch('api/chat.php', o).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.ok) return;
      var on = [], kome = [];
      d.clanovi.forEach(function (c) {
        var el = box.querySelector('[data-id="' + c.id + '"]'); if (!el) return;
        el.classList.toggle('on', c.online); if (c.online) { box.insertBefore(el, box.querySelector('.chat-p:not(.on)')); } else { box.appendChild(el); }
        if (c.pise) kome.push(c.ime.split(' ')[0]);
      });
      pise.textContent = kome.length ? (kome.length === 1 ? kome[0] + ' piše…' : kome.join(' i ') + ' pišu…') : '';
      if (d.zadnja > zadnja && !(inp && inp.value)) { location.reload(); }
    }).catch(function () {});
  };
  if (inp) inp.addEventListener('input', function () { var t = Date.now(); if (t - zadnjiPing > 2500) { zadnjiPing = t; osvjezi(true); } });
  osvjezi(false); setInterval(function () { osvjezi(false); }, 3500);
})();
