// The drawn explainer: one picture at a time. Without this file all the pictures stand below each other.
(function () {
'use strict';
[].forEach.call(document.querySelectorAll('.show'), function (box) {
  var items = [].slice.call(box.querySelectorAll('ol.scenes>li')), track = box.querySelector('.track'), back = box.querySelector('[data-back]'), next = box.querySelector('[data-next]'), at = 0;
  items.forEach(function (li, i) { var l = document.createElement('li'), b = document.createElement('button'); l.style.cssText = 'display:block;flex:1;padding:0;border:0;background:none'; b.type = 'button'; b.style.width = '100%'; b.setAttribute('aria-label', 'Picture ' + (i + 1) + ' of ' + items.length + ': ' + li.querySelector('h3').textContent); b.addEventListener('click', function () { go(i, true); }); l.appendChild(b); track.appendChild(l); });
  function go(n, move) {
    at = Math.max(0, Math.min(items.length - 1, n));
    items.forEach(function (li, i) { li.classList.toggle('on', i === at); });
    [].forEach.call(track.querySelectorAll('button'), function (b, i) { b.className = i < at ? 'done' : ''; if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    back.disabled = at === 0; next.textContent = at === items.length - 1 ? 'Start again' : 'Next picture';
    if (move) { var h = items[at].querySelector('h3'); h.tabIndex = -1; h.focus({ preventScroll: true }); var t = box.getBoundingClientRect().top; if (t < 0) window.scrollBy(0, t - 70); }
  }
  back.addEventListener('click', function () { go(at - 1, true); });
  next.addEventListener('click', function () { go(at === items.length - 1 ? 0 : at + 1, true); });
  box.addEventListener('keydown', function (e) { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') { go(at + 1, true); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(at - 1, true); e.preventDefault(); } });
  go(0);
});
}());
