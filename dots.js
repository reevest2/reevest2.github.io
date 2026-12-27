// Dots that sort themselves into groups on a press. <div class="dots" data-dots="13 words | 15 words">
(function () {
'use strict';
var still = window.matchMedia('(prefers-reduced-motion: reduce)');
window.makeDots = function (box) {
  var groups = box.getAttribute('data-dots').split('|').map(function (g) { var m = g.trim().match(/^(\d+)\s+(.+)$/); return m && { n: Number(m[1]), t: m[2] }; }).filter(Boolean);
  if (!groups.length) return;
  var total = groups.reduce(function (a, g) { return a + g.n; }, 0), field = document.createElement('div'), said = document.createElement('p'), b = document.createElement('button'), row = document.createElement('div');
  field.className = 'field'; said.innerHTML = ''; said.textContent = box.getAttribute('data-before') || total + ' in all.'; said.style.marginBottom = '14px'; said.setAttribute('aria-live', 'polite');
  groups.forEach(function (g, k) {
    var d = document.createElement('div'), l = document.createElement('span'), n = document.createElement('b'); d.className = 'grp c' + Math.min(k, 3); l.className = 'lab'; n.textContent = g.n; l.appendChild(n); l.appendChild(document.createTextNode(g.t)); d.appendChild(l);
    for (var i = 0; i < g.n; i++) { var x = document.createElement('i'); x.setAttribute('aria-hidden', 'true'); d.appendChild(x); } field.appendChild(d);
  });
  b.type = 'button'; b.className = 'btn'; b.textContent = 'Sort them'; row.className = 'btns'; row.appendChild(b);
  b.addEventListener('click', function () {
    var all = [].slice.call(field.querySelectorAll('i')), from = all.map(function (e) { return e.getBoundingClientRect(); }), on = box.classList.toggle('sorted');
    b.textContent = on ? 'Mix them again' : 'Sort them';
    said.textContent = on ? total + ' in all: ' + groups.map(function (g) { return g.n + ' ' + g.t; }).join('; ') + '.' : box.getAttribute('data-before') || total + ' in all.';
    if (still.matches || !all[0].animate) return;
    all.forEach(function (e, i) { var to = e.getBoundingClientRect(); e.animate([{ transform: 'translate(' + (from[i].left - to.left) + 'px,' + (from[i].top - to.top) + 'px)' }, { transform: 'none' }], { duration: 700, delay: i * 12, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); });
  });
  box.textContent = ''; box.appendChild(said); box.appendChild(field); box.appendChild(row);
};
[].forEach.call(document.querySelectorAll('[data-dots]'), window.makeDots);
}());
