/* The window of the studio page. Without this file the uses are links to its screens
   and the window slides by hand: here the bar follows, and the arrows work. */
(function () {
  var win = document.querySelector('[data-tour]');
  if (!win) return;
  var track = win.querySelector('.window-track');
  var title = win.querySelector('.window-title');
  var count = win.querySelector('.window-count');
  var views = [].slice.call(track.children);
  var moves = [].slice.call(win.querySelectorAll('[data-move]'));
  var links = views.map(function (v) { return document.querySelector('.tour-uses a[href="#' + v.id + '"]'); });
  var at = -1;
  var settling;

  function tell(i) {
    if (i === at) return;
    at = i;
    links.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    moves.forEach(function (b) { b.setAttribute('aria-disabled', String(!views[i + Number(b.dataset.move)])); });
    title.textContent = links[i].textContent;
    count.textContent = (i + 1) + ' / ' + views.length;
  }

  function show(i) {
    if (!views[i]) return;
    // The screens on the way must not pass by empty.
    [].forEach.call(track.querySelectorAll('img'), function (img) { img.loading = 'eager'; });
    views[i].scrollIntoView({ block: 'nearest', inline: 'center' });
    tell(i);
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      history.replaceState(null, '', a.hash);
      show(i);
    });
  });
  moves.forEach(function (b) {
    b.addEventListener('click', function () { show(at + Number(b.dataset.move)); });
  });
  track.addEventListener('keydown', function (e) {
    var step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    show(at + step);
  });

  function here() { tell(Math.round(track.scrollLeft / track.clientWidth)); }
  // Once it has stopped, or every screen passed on the way would be announced.
  track.addEventListener('scroll', function () {
    window.clearTimeout(settling);
    settling = window.setTimeout(here, 150);
  }, { passive: true });
  // A link from another page may still be sliding to its screen.
  var asked = views.map(function (v) { return '#' + v.id; }).indexOf(location.hash);
  if (asked < 0) here(); else tell(asked);
})();
