document.addEventListener('click', function (e) {
  var r = e.target.closest('tr[data-href]');
  if (r && !e.target.closest('a,button,input,select')) { location.href = r.getAttribute('data-href'); }
});
