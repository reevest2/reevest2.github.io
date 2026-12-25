// Plays the worked case once, when it comes into view. page.js does the Replay button and the easing in.
(function () {
'use strict';
var stage = document.getElementById('hero-stage');
function play() { stage.classList.add('play'); }
if (!('IntersectionObserver' in window)) return play();
var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); play(); } }); }, { threshold: 0.35 });
io.observe(stage);
}());
