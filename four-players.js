// The two walks in the kitchen: they start when the picture comes into view, and again on the button. Without this script the picture stands still.
(function () {
'use strict';
var box = document.getElementById('kitchens'), again = document.getElementById('walk-again');
var still = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!box || !again) return;
function walk() { box.classList.remove('walking'); void box.offsetWidth; box.classList.add('walking'); }
function show() { again.hidden = still.matches; }
show();
if (still.addEventListener) still.addEventListener('change', show);
again.addEventListener('click', walk);
if ('IntersectionObserver' in window) {
  var eye = new IntersectionObserver(function (seen) { if (seen.some(function (s) { return s.isIntersecting; })) { eye.disconnect(); walk(); } }, { threshold: 0.4 });
  eye.observe(box);
}
}());
