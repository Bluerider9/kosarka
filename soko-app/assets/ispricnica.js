(function () {
  var f = document.getElementById('isp-forma');
  if (!f) { return; }
  var sel = f.querySelector('select[name=clanica]');
  var ak = f.querySelector('input[name=ime_ak]');
  function akuz(s) { return s.trim().split(/\s+/).map(function (r) { return /a$/.test(r) ? r.slice(0, -1) + 'u' : r; }).join(' '); }
  sel.addEventListener('change', function () {
    var o = sel.options[sel.selectedIndex];
    ak.value = o && o.dataset.ime ? akuz(o.dataset.ime) : '';
  });
})();
