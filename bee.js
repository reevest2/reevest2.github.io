// The page of Bee Before Dusk: the bed, the rule that decided, and the page's check of itself. The rules are in bee-rules.js.
(function () {
'use strict';
var B = window.Bee, $ = function (id) { return document.getElementById(id); }, bed = $('bed'), say = $('say'), list = $('rules');
var size = 3, s = null, cells = [], WORDS = { 3: 'three', 4: 'four', 5: 'five' };
var LIT = {}; B.RULES.forEach(function (r) { LIT[r[0]] = r[1]; });
function nm(i) { return B.name(size, i); }
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
var FLOWER = '<svg viewBox="0 0 100 100" aria-hidden="true"><use class="bloom" href="#bloom"/><use class="bud" href="#bud"/><g class="bug"><use href="#bee"/></g></svg>';

B.RULES.forEach(function (r) { var li = el('li'); li.setAttribute('data-rule', r[0]); li.appendChild(el('span', '', r[1])); li.appendChild(el('span', 'mark')); li.appendChild(window.Written.js(B.code(r[0]))); list.appendChild(li); });
// marks: {rule: 'why it is lit'}; key is the one that decided
function light(marks, key) {
  [].forEach.call(list.children, function (li) { var r = li.getAttribute('data-rule'), on = marks[r]; li.className = on ? 'lit' + (r === key ? ' key' : '') : ''; li.children[1].textContent = on || ''; });
}
function tell(kind, head, text) { say.className = 'say ' + kind; say.innerHTML = ''; say.appendChild(el('b', '', head)); say.appendChild(el('p', '', text)); }

function build() {
  bed.innerHTML = ''; bed.style.gridTemplateColumns = 'repeat(' + size + ',1fr)'; cells = [];
  bed.setAttribute('aria-label', 'A bed of ' + WORDS[size] + ' by ' + WORDS[size] + ' flowers');
  for (var i = 0; i < size * size; i++) (function (i) {
    var b = el('button'); b.type = 'button'; b.innerHTML = FLOWER; b.appendChild(el('span', 'tag', nm(i))); b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', function () { tap(i); });
    b.addEventListener('focus', function () { cells.forEach(function (c) { c.tabIndex = -1; }); b.tabIndex = 0; });
    b.addEventListener('keydown', function (e) {
      var x = i % size, y = Math.floor(i / size), k = e.key;
      if (k === 'ArrowLeft') x--; else if (k === 'ArrowRight') x++; else if (k === 'ArrowUp') y--; else if (k === 'ArrowDown') y++; else return;
      e.preventDefault(); if (x >= 0 && y >= 0 && x < size && y < size) cells[y * size + x].focus();
    });
    bed.appendChild(b); cells.push(b);
  }(i));
}
function draw() {
  var near = s ? (s.outcome === 'under-way' ? B.reach(s) : []) : cells.map(function (c, i) { return i; });
  cells.forEach(function (b, i) {
    var here = s && s.bee === i, shut = s && !s.open[i], can = near.indexOf(i) >= 0;
    b.className = here ? 'here' : shut ? 'shut' : can ? 'near' : '';
    b.setAttribute('aria-label', nm(i) + ', ' + (here ? 'the bee is here' : shut ? 'closed' : !s ? 'open, start here' : can ? 'open, in reach' : 'open'));
  });
}
function restart() {
  s = null; draw(); light({ begin: 'This rule applies now.' }, 'begin');
  tell('', 'Choose the first flower', 'Tap any flower. The bee starts there.');
}
function left() { var n = s.open.filter(Boolean).length - 1; return n + (n === 1 ? ' flower is' : ' flowers are') + ' still open'; }
function refused(to) {
  var from = nm(s.bee), t = nm(to), x = Math.abs(s.bee % size - to % size), y = Math.abs(Math.floor(s.bee / size) - Math.floor(to / size));
  if (s.outcome !== 'under-way') return ['over', 'The outing is ' + s.outcome + '. Start again to play on.'];
  if (to === s.bee) return ['reach', 'The bee is already on ' + t + '.'];
  if (!s.open[to]) return ['closes', t + ' is closed. The bee has been there.'];
  if (x === 1 && y === 1) return ['beside', from + ' and ' + t + ' touch only at a corner.'];
  if (x + y === 2) return ['hop', 'The flower between ' + from + ' and ' + t + ' is still open, so the bee may not hop over it.'];
  return ['reach', t + ' is too far from ' + from + ' for a step or a hop.'];
}
function tap(to) {
  if (!s) { s = B.start(size, size, to); draw(); light({ begin: 'This rule allowed the start.' }, 'begin'); tell('', 'The bee is on ' + nm(to), 'Now tap a glowing flower. Try one that does not glow, too.'); return; }
  var from = nm(s.bee), r = B.move(s, to), m = {};
  if (r.no) {
    var why = refused(to); m[why[0]] = 'This rule refused it.'; if (why[0] !== 'reach' && why[0] !== 'over') m.reach = 'So nothing changed.';
    light(m, why[0]); tell('no', 'Not allowed', why[1] + ' The rule: ' + LIT[why[0]]);
    var c = cells[to]; c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); setTimeout(function () { c.classList.remove('nope'); }, 700); return;
  }
  s = r.next; draw(); m[r.how] = 'This rule allowed the move.'; m.closes = from + ' closed.';
  var did = r.how === 'hop' ? 'A hop' : 'A step', path = did + ' from ' + from + ' to ' + nm(to);
  if (s.outcome === 'finished') { m.finished = 'This rule ended the outing.'; light(m, 'finished'); tell('finished', 'Finished', path + '. Every flower was visited. That is the whole puzzle.'); }
  else if (s.outcome === 'stuck') { m.stuck = 'This rule ended the outing.'; light(m, 'stuck'); tell('stuck', 'Stuck', path + '. ' + left() + ', and the bee can reach none of them. Start again?'); }
  else { light(m, r.how); tell('', path, 'The rule: ' + LIT[r.how]); }
}
[].forEach.call(document.querySelectorAll('[data-size]'), function (b) {
  b.addEventListener('click', function () { size = Number(b.getAttribute('data-size')); [].forEach.call(document.querySelectorAll('[data-size]'), function (o) { o.setAttribute('aria-pressed', String(o === b)); }); build(); restart(); });
});
$('bee-again').addEventListener('click', restart);
build(); restart();

// The check of itself: count every outing with this page's own rules, then compare with the numbers printed above.
var box = $('check'), c = B.count(3), p = B.replay(3), want = { all: 504, finished: 312, stuck: 192 };
var same = ['all', 'finished', 'stuck'].every(function (k) { return c[k] === want[k] && p[k] === want[k]; }) &&
  [].every.call(document.querySelectorAll('#nine li'), function (li, i) { return li.getAttribute('data-n') === c.starts[i].finished + '/' + c.starts[i].stuck; });
box.className = 'self ' + (same ? 'ok' : 'bad'); box.innerHTML = '';
box.appendChild(el('h3', '', same ? 'It matches' : 'It does not match'));
box.appendChild(el('p', '', 'Just now, this page tried every outing on a 3 by 3 bed. It got ' + p.all + ': ' + p.finished + ' finished and ' + p.stuck + ' stuck.' + (same ? ' Those are the same numbers as above.' : ' The numbers above are 504, 312 and 192. So this page has a fault. Do not trust its game until it is mended.')));
box.appendChild(el('p', 'small', 'This page uses a small copy of the rules, written by hand for this page. It is not Specforge’s own rule player.'));
}());
