// The home page's motion: sections ease in, the strip lights up, the number counts to a true value.
(function () {
'use strict';
var still = window.matchMedia('(prefers-reduced-motion: reduce)');
var strip = document.querySelector('.strip'), num = document.querySelector('[data-count]');
function count() {
  if (!num || still.matches) return;
  var to = Number(num.getAttribute('data-count')), t0 = 0;
  requestAnimationFrame(function step(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1100); num.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); });
}
if (strip && !still.matches) strip.classList.add('wait');
if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    if (e.target === strip) { strip.classList.remove('wait'); count(); } else e.target.classList.add('in');
  }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.ease').forEach(function (e) { io.observe(e); });
  if (strip) io.observe(strip);
} else { document.querySelectorAll('.ease').forEach(function (e) { e.classList.add('in'); }); if (strip) strip.classList.remove('wait'); }

var more = document.getElementById('more');
if (more) more.addEventListener('click', function () {
  var on = strip.classList.toggle('more');
  more.setAttribute('aria-pressed', String(on));
  document.getElementById('more-said').textContent = on ? 'In testing: all 28 come out right. Not released.' : 'Today: 17 right. The other 11 cannot be played yet.';
});

var again = document.getElementById('again'), hero = document.getElementById('hero-stage');
if (again) {
  if (still.matches) again.hidden = true;
  again.addEventListener('click', function () { hero.classList.remove('play'); void hero.offsetWidth; hero.classList.add('play'); });
}
// Each game's own page gets its "next game" and "all games" links from one shared script.
if (/\/(rooting-vine|drowsy-moles|driftwood-dam|tactics-fighters)(\.html)?$/.test(location.pathname) && !document.querySelector('script[src="games.js"]')) {
  var links = document.createElement('script'); links.src = 'games.js'; document.body.appendChild(links);
}
// The big die turns as you scroll. Transform only, once per frame.
var ghosts = document.querySelectorAll('.ghost'), due = false;
function turn() { due = false; ghosts.forEach(function (g) { g.style.transform = 'rotate(' + (window.scrollY * 0.06).toFixed(2) + 'deg)'; }); }
if (ghosts.length && !still.matches) window.addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(turn); } }, { passive: true });
}());
