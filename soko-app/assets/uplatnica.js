(function () {
  var el = document.getElementById('barkod');
  if (!el || typeof bwipjs === 'undefined') { return; }
  try {
    el.innerHTML = bwipjs.toSVG({ bcid: 'pdf417', text: el.getAttribute('data-hub3'), eclevel: 4, columns: 9, rowmult: 5, scale: 2 });
  } catch (e) {
    el.textContent = 'Barkod se ne može izraditi: ' + e.message;
  }
})();
