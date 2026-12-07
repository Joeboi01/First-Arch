(function () {
  var btn = document.querySelector('.menu-btn'), nav = document.querySelector('nav.main');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Quote builder: turns the form into a ready-written WhatsApp message
  var f = document.getElementById('quoteForm');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { var el = f.elements[n]; return el ? el.value.trim() : ''; };
    var lines = ['Hello First Arch, I would like a cleaning quote.', ''];
    [['Name', 'name'], ['Service', 'service'], ['Area', 'area'], ['Property', 'property'],
     ['Rooms / size', 'size'], ['Preferred date', 'date'], ['Details', 'notes']].forEach(function (p) {
      if (v(p[1])) lines.push(p[0] + ': ' + v(p[1]));
    });
    lines.push('', 'I can send photos of the space.');
    window.open('https://wa.me/' + f.dataset.wa + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });
})();
