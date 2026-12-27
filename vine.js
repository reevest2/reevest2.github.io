// The page of Rooting Vine: the bed, the controls, the words and the checks. The rules are in vine-rules.js, and only there.
(function () {
'use strict';
var V = window.Vine, $ = function (id) { return document.getElementById(id); };
var plot = $('plot'), tellBox = $('tell'), voice = $('voice'), run = $('run');
var ARROW = { up: 0, right: 90, down: 180, left: 270 }, CLOCK = ['up', 'right', 'down', 'left'];
var g, applied, seed = 26, ms = 400, timer = 0, moves = [], script = null, at = 0, allCode = false;
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function many(n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); }

// The code as written: the very function the game runs, with its margin taken off.
function code(f) {
  var lines = String(f).replace(/\r/g, '').split('\n'), last = lines[lines.length - 1], cut = last.length - last.replace(/^ +/, '').length;
  return lines.map(function (l, i) { return i ? l.slice(Math.min(cut, l.length - l.replace(/^ +/, '').length)) : l; }).join('\n');
}
function pre(text) { var p = el('pre', 'verb', text); p.tabIndex = 0; return p; }

// Pictures of a bed.
function spot(cell) { return [28 + 'abcdefghij'.indexOf(cell.charAt(0)) * 40 + 20, 28 + (Number(cell.slice(1)) - 1) * 40 + 20]; }
function picture(s) {
  var w = 32 + s.cols * 40, h = 32 + s.rows * 40, o = '<svg class="bed-pic" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">', x, y;
  for (x = 0; x < s.cols; x++) o += '<text class="name" x="' + (48 + x * 40) + '" y="20">' + 'abcdefghij'.charAt(x) + '</text>';
  for (y = 0; y < s.rows; y++) { o += '<text class="name" x="14" y="' + (54 + y * 40) + '">' + (y + 1) + '</text>'; for (x = 0; x < s.cols; x++) o += '<rect class="soil" x="' + (29.5 + x * 40) + '" y="' + (29.5 + y * 40) + '" width="37" height="37" rx="6"/>'; }
  Object.keys(s.dry).forEach(function (c) { var p = spot(c); o += '<rect class="dry" x="' + (p[0] - 14) + '" y="' + (p[1] - 14) + '" width="28" height="28" rx="6"/><text class="left" x="' + p[0] + '" y="' + (p[1] + 7) + '">' + s.dry[c] + '</text>'; });
  if (s.water) { var q = spot(s.water); o += '<path class="drop" d="M' + q[0] + ' ' + (q[1] - 15) + 'C' + (q[0] + 5) + ' ' + (q[1] - 6) + ' ' + (q[0] + 11) + ' ' + q[1] + ' ' + (q[0] + 11) + ' ' + (q[1] + 5) + 'A11 10 0 0 1 ' + (q[0] - 11) + ' ' + (q[1] + 5) + 'C' + (q[0] - 11) + ' ' + q[1] + ' ' + (q[0] - 5) + ' ' + (q[1] - 6) + ' ' + q[0] + ' ' + (q[1] - 15) + 'Z"/>'; }
  var pts = s.vine.map(spot);
  s.vine.forEach(function (c, i) { if (!i) return; var p = pts[i], n = pts[i - 1], a = Math.atan2(n[1] - p[1], n[0] - p[0]) * 180 / Math.PI + ((i + s.tick) % 2 ? 55 : -55); o += '<ellipse class="leaf" cx="11" cy="0" rx="10" ry="5.5" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + a.toFixed(0) + ')"/>'; });
  o += '<path class="stem" d="M' + pts.map(function (p) { return p.join(' '); }).join('L') + (pts.length === 1 ? 'h.1' : '') + '"/>';
  var t = pts[0], turn = 'translate(' + t[0] + ' ' + t[1] + ') rotate(';
  o += '<path class="tip" d="M0 -17C9 -8 12 0 9 9Q0 15 -9 9C-12 0 -9 -8 0 -17Z" transform="' + turn + ARROW[s.facing] + ')"/>';
  if (s.asked) o += '<path class="asked" d="M0 -31 10 -18H-10Z" transform="' + turn + ARROW[s.asked] + ')"/>';
  if (s.ended === 'edge' || s.ended === 'itself') o += '<path class="hit" d="M-8 -27 8 -13M8 -27 -8 -13" transform="' + turn + ARROW[s.facing] + ')"/>';
  return o + '</svg>';
}

// Words about the bed, for a reader who does not see it.
function holds(s, cell) {
  if (cell === '') return 'the edge';
  if (cell === s.water) return 'water';
  if (s.vine.indexOf(cell) >= 0) return 'vine';
  return s.dry[cell] ? 'dry stem with ' + many(s.dry[cell], 'tick') + ' left' : 'bare soil';
}
function around(s) {
  var i = CLOCK.indexOf(s.facing), tip = s.vine[0], look = function (k) { return holds(s, V.beside(s, tip, CLOCK[(i + k) % 4])); };
  var out = 'The tip is at ' + tip + ', facing ' + s.facing + (s.asked ? ', and will turn ' + s.asked : '') + '. Ahead: ' + look(0) + '. To the vine’s left: ' + look(3) + '. To its right: ' + look(1) + '. ';
  return out + (s.water ? 'Water is at ' + s.water + ', ' + toWater(s) + '. ' : '') + 'The vine is ' + many(s.vine.length, 'cell') + ' long.';
}
function toWater(s) {
  var a = spot(s.vine[0]), b = spot(s.water), dx = (b[0] - a[0]) / 40, dy = (b[1] - a[1]) / 40, l = [];
  if (dx) l.push(Math.abs(dx) + (dx > 0 ? ' to the right' : ' to the left')); if (dy) l.push(Math.abs(dy) + (dy > 0 ? ' down' : ' up'));
  return l.join(' and ');
}

// The rules: small lamps by the bed, and the two forms below.
var lamps = [], rows = [];
V.RULES.forEach(function (r) {
  var l = el('li', '', r.n + ' ' + r.name); $('lamps').appendChild(l); lamps.push(l);
  var li = el('li'), a = el('div'), d = el('details'); li.id = 'rule-' + r.n;
  a.appendChild(el('h3', '', r.n + '. ' + r.name.charAt(0).toUpperCase() + r.name.slice(1))); a.appendChild(el('p', '', r.says));
  d.appendChild(el('summary', '', 'Show the rule as written')); d.appendChild(pre('// Rule ' + r.n + '\n' + code(r.rule)));
  li.appendChild(a); li.appendChild(d); $('twice').appendChild(li); rows.push(li);
});
$('all-code').addEventListener('click', function () {
  allCode = !allCode; this.setAttribute('aria-pressed', String(allCode)); this.textContent = allCode ? 'Hide the code' : 'Show every rule as written';
  rows.forEach(function (r) { r.querySelector('details').open = allCode; });
});
$('helpers').textContent = [V.tick, V.askTurn, V.begin, V.beside, V.bareSoil, V.copy].map(code).join('\n\n').replace('function tick', 'var ORDER = [' + V.ORDER.join(', ') + '];\n\nfunction tick');
$('methods').textContent = '// Method one\n' + code(V.everyGame) + '\n\n// Method two\n' + code(V.everyGameAgain);

function decided(list) { // which of the rules that applied mattered most
  return [15, 7, 8, 12, 10, 2, 9, 3, 4, 1].filter(function (n) { return list.indexOf(n) >= 0; })[0];
}
var shown = 0, codeOpen = false;
function light() {
  var key = decided(applied), r = V.RULES[key - 1];
  lamps.forEach(function (l, i) { var on = applied.indexOf(i + 1) >= 0; l.className = on ? 'lit' + (i + 1 === key ? ' key' : '') : ''; });
  rows.forEach(function (l, i) { l.className = i + 1 === key ? 'key' : ''; });
  if (shown === key) return; shown = key;
  var box = $('decider'), d = el('details'); box.textContent = '';
  box.appendChild(el('p', 'n', 'Rule ' + key + ', ' + r.name)); box.appendChild(el('p', '', r.says));
  d.open = codeOpen; d.appendChild(el('summary', '', 'Show the rule as written')); d.appendChild(pre(code(r.rule)));
  d.addEventListener('toggle', function () { if (d.isConnected) codeOpen = d.open; }); box.appendChild(d);
}

function tell(kind, head, text) { tellBox.className = 'tell ' + kind; tellBox.textContent = ''; tellBox.appendChild(el('b', '', head)); tellBox.appendChild(el('p', '', text)); }
function speak(text) { voice.textContent = text; }

// Moves in the address: a number is that many ticks straight on; a letter is a turn, then one tick. "4u2" is 4 ticks, up, 2 ticks.
function pack(list) { var o = '', n = 0; list.forEach(function (m) { if (m) { o += (n || '') + m.charAt(0); n = 0; } else n++; }); return o + (n || ''); }
function unpack(text) {
  if (!/^(\d{1,4}|[udlr])*$/.test(text)) return null;
  var l = [], full = { u: 'up', d: 'down', l: 'left', r: 'right' };
  (text.match(/\d+|[udlr]/g) || []).forEach(function (p) { if (full[p]) l.push(full[p]); else for (var i = 0; i < Number(p) && l.length <= 5000; i++) l.push(''); });
  return l.length > 5000 ? null : l;
}

function draw() {
  plot.innerHTML = picture(g);
  plot.setAttribute('aria-label', 'A bed of ' + g.cols + ' by ' + g.rows + ' cells. ' + around(g));
  var c = 'Only where new water appears. Draw ' + g.draws + ' of this game gave the number ' + g.number.toLocaleString('en-GB') + '. ';
  c += g.water ? 'There were ' + g.choices + ' bare cells. The remainder is ' + g.number % g.choices + ', so the water is at ' + g.water + '.' : 'No bare soil was left, so there is no next draw.';
  $('chance').textContent = c;
  $('replay-line').hidden = !g.tick;
  $('replay').href = 'rooting-vine.html?seed=' + g.seed + '&moves=' + pack(moves);
  light();
}
function buttons() {
  var going = !!timer; run.textContent = going ? 'Pause' : g.ended ? 'Play again' : g.tick ? 'Go on' : 'Start';
  plot.classList.toggle('going', going);
}
function stop() { clearInterval(timer); timer = 0; buttons(); }
function go() { clearInterval(timer); timer = setInterval(function () { step(false); }, ms); buttons(); }

function fresh(list) {
  clearInterval(timer); timer = 0; script = list || null; at = 0; moves = [];
  var b = V.begin(10, 10, seed); g = b.after; applied = b.applied; $('seed').value = String(seed); draw(); buttons();
  if (script) tell('', 'A replay is ready', 'Seed ' + seed + ', ' + many(script.length, 'tick') + '. Press Start to watch, or step through it. If you turn the vine, you take over.');
  else tell('', 'Ready', 'Press Start, or grow one tick at a time. The vine is facing right.');
}

function turn(way, byHand) {
  if (byHand && script) script = null;
  var r = V.askTurn(g, way); g = r.after; applied = r.applied; draw();
  if (r.refused) {
    var n = applied[0], why = n === 15 ? 'The game has ended.' : 'The vine faces ' + g.facing + ', so ' + way + ' is straight back.' + (g.asked ? ' The turn ' + g.asked + ' still waits.' : '');
    tell(n === 15 ? tellBox.className.replace('tell ', '') : 'no', 'Turn refused by rule ' + n, why + ' ' + V.RULES[n - 1].says); if (byHand) speak('Turn refused by rule ' + n + '. ' + why);
  } else {
    var first = applied[0] === 3 ? 'Rule 3: this turn replaces the one that waited. ' : '';
    tell('', 'Will turn ' + way, first + 'Rule 4: the turn waits for the next tick.'); if (byHand && !timer) speak(first + around(g));
  }
}
function step(byHand) {
  if (script && at >= script.length) { script = null; stop(); tell('', 'The replay stops here', 'From here on, the game is yours.'); speak('The replay stops here. ' + around(g)); return; }
  if (script && script[at]) turn(script[at], false);
  if (script) at++;
  var asked = g.asked, r = V.tick(g); g = r.after; applied = r.applied;
  if (!r.refused) moves.push(asked);
  draw();
  if (r.refused) { tell(tellBox.className.replace('tell ', ''), 'Nothing grows', 'The game was ended by rule ' + { edge: 7, itself: 8, full: 12 }[g.ended] + '. Rule 15: ' + V.RULES[14].says); if (byHand) speak('Rule 15. The game has ended.'); return; }
  var tip = g.vine[0];
  if (g.ended) {
    script = null; stop(); var into = V.beside(g, tip, g.facing), len = 'It was ' + g.vine.length + ' cells long after ' + many(g.tick, 'tick') + '.';
    var end = g.ended === 'edge' ? ['lost', 'The vine ran into the edge', 'Rule 7 ended the game: there is no cell ' + way(g.facing) + ' ' + tip + '. ' + len]
      : g.ended === 'itself' ? ['lost', 'The vine ran into itself', 'Rule 8 ended the game: ' + into + ' holds ' + holds(g, into) + '. ' + len]
      : ['won', 'The bed is full. You won', 'Rule 12 ended the game: no bare soil is left for new water. ' + len];
    tell(end[0], end[1], end[2]); speak(end[1] + '. ' + end[2]); return;
  }
  var drank = applied.indexOf(10) >= 0, tail = applied.indexOf(5) >= 0 ? ' Rule 5: old dry stem is soil again.' : '';
  if (drank) tell('won', 'A drink at ' + tip, 'Rule 10. The vine is now ' + g.vine.length + ' long. Draw ' + g.draws + ' put new water at ' + g.water + '.');
  else tell('', 'Tick ' + g.tick + ': grew to ' + tip, 'Rule 9: the vine grows. Rule 11: its oldest cell withers.' + tail);
  if (byHand) speak((drank ? 'A drink. ' : '') + 'Tick ' + g.tick + '. ' + around(g)); else if (drank) speak('A drink. The vine is ' + g.vine.length + ' long.');
}
function way(w) { return { up: 'above', down: 'below', left: 'to the left of', right: 'to the right of' }[w]; }

run.addEventListener('click', function () {
  if (timer) { stop(); tell('', 'Paused', 'Tick ' + g.tick + '. Press Go on, or step.'); speak('Paused. ' + around(g)); return; }
  if (g.ended) fresh(); speak('The vine is growing.'); go();
  var pad = document.querySelector('.pad').getBoundingClientRect(); // keep the whole bed and the buttons in sight while it grows
  if (pad.bottom > window.innerHeight || tellBox.getBoundingClientRect().top < 60) tellBox.scrollIntoView();
});
$('step').addEventListener('click', function () { if (timer) stop(); step(true); buttons(); });
$('vine-again').addEventListener('click', function () { fresh(); speak('A new game with the same seed. ' + around(g)); });
[].forEach.call(document.querySelectorAll('[data-way]'), function (b) { b.addEventListener('click', function () { turn(b.getAttribute('data-way'), true); }); });
var speeds = [].slice.call(document.querySelectorAll('[data-ms]'));
function pace(b) { ms = Number(b.getAttribute('data-ms')); speeds.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); if (timer) go(); }
speeds.forEach(function (b) { b.addEventListener('click', function () { pace(b); }); });
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) pace(speeds[0]);

// Arrow keys turn the vine while it grows, or while the focus is in the game. Otherwise they scroll the page as usual.
document.addEventListener('keydown', function (e) {
  var w = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key], t = e.target;
  if (e.ctrlKey || e.altKey || e.metaKey || t.tagName === 'INPUT' || t.tagName === 'PRE') return;
  if (w && (timer || $('play').contains(t))) { e.preventDefault(); if (!e.repeat) turn(w, true); }
  if (t === plot && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) $(e.key === ' ' ? 'run' : 'step').click(); }
});
var from = null;
plot.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; });
plot.addEventListener('pointermove', function (e) {
  if (!from) return; var dx = e.clientX - from[0], dy = e.clientY - from[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  from = [e.clientX, e.clientY]; var w = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  if (!g.ended && w !== g.asked && !(w === g.facing && !g.asked)) turn(w, true);
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { plot.addEventListener(n, function () { from = null; }); });
document.addEventListener('visibilitychange', function () { if (document.hidden && timer) { stop(); tell('', 'Paused', 'The page was out of sight. Press Go on.'); } });

function seedOf(text) { return /^\d{1,6}$/.test(text) && Number(text) > 0 ? Number(text) : 0; }
function useSeed() {
  var n = seedOf($('seed').value.trim());
  $('seed-said').textContent = n ? 'A new game with seed ' + n + '. The same seed and the same moves always give the same game.' : 'A seed is a whole number from 1 to 999999. The game has not changed.';
  if (n) { seed = n; fresh(); } speak($('seed-said').textContent);
}
$('use-seed').addEventListener('click', useSeed);
$('seed').addEventListener('keydown', function (e) { if (e.key === 'Enter') useSeed(); });
$('new-seed').addEventListener('click', function () { $('seed').value = String(1 + Math.floor(Math.random() * 999999)); useSeed(); });

var q = new URLSearchParams(location.search), asks = q.has('seed') || q.has('moves'), s0 = seedOf(q.get('seed') || ''), m0 = unpack(q.get('moves') || '');
if (s0) seed = s0;
fresh(s0 && m0 && m0.length ? m0 : null);
if (asks && (!s0 || !m0)) tell('no', 'That link could not be read', 'So here is a fresh game with seed ' + seed + '.');

// Known answers: run every case, and say which one is wrong.
function figure(title, s) { var f = el('figure'); f.appendChild(el('figcaption', '', title)); var d = el('div'); d.innerHTML = picture(s); f.appendChild(d); return f; }
function card(c, r, tag) {
  var li = el(tag || 'li', 'case'), ba = el('div', 'ba'), act = c.does === 'begin' ? 'a new game' : c.does === 'tick' ? 'one tick' : 'a turn ' + c.does;
  li.appendChild(el('h3', '', c.name));
  if (c.given) ba.appendChild(figure('Before', c.given)); ba.appendChild(figure('After ' + act, r.right ? r.want : r.got)); li.appendChild(ba);
  var p = el('p', '', 'Rule ' + c.rule + ', ' + V.RULES[c.rule - 1].name + '. '); p.appendChild(el('span', r.right ? 'right' : 'wrong', r.right ? 'Comes out right.' : 'Does not come out right: ' + r.wrong.join(', ') + '.')); li.appendChild(p); return li;
}
var ran = V.CASES.map(V.runCase), good = ran.filter(function (r) { return r.right; }).length, all = good === V.CASES.length, sum = $('case-sum');
sum.className = 'self ' + (all ? 'ok' : 'bad'); sum.textContent = '';
sum.appendChild(el('h3', '', good + ' of ' + V.CASES.length + ' cases come out right'));
sum.appendChild(el('p', '', all ? 'Each case is a bed, one tick or turn, and the bed after it.' : 'The page has a fault. Every wrong case is shown below.'));
V.CASES.forEach(function (c, i) { $('case-list').appendChild(card(c, ran[i])); if (!ran[i].right) $('case-bad').appendChild(card(c, ran[i], 'div')); });
V.CASES.forEach(function (c, i) { if (c.name.indexOf('The tip arrives') === 0) $('pair').appendChild(card(c, ran[i], 'div')); });

// Every game on a tiny bed, counted twice.
setTimeout(function () {
  var one = V.everyGame(4, 4, 7, 10), two = V.everyGameAgain(4, 4, 7, 10), same = JSON.stringify(one) === JSON.stringify(two), box = $('count');
  var total = one.edge + one.itself + one.alive + one.full, ul = el('ul', 'tally'), most = Math.max(one.edge, one.itself, one.alive, one.full);
  function n(v) { return v.toLocaleString('en-GB'); }
  box.className = 'self ' + (same ? 'ok' : 'bad'); box.textContent = '';
  box.appendChild(el('h3', '', same ? 'Two methods agree: ' + n(total) + ' games' : 'The two methods do not agree'));
  [['edge', 'hit the edge'], ['itself', 'hit the vine itself'], ['alive', 'still alive after 10 ticks'], ['full', 'filled the bed']].forEach(function (k) {
    if (k[0] === 'full' && !one.full && !two.full) return;
    var li = el('li'), bar = el('i', 't-' + k[0]); li.appendChild(el('b', '', n(one[k[0]]))); li.appendChild(document.createTextNode(' ' + k[1] + (same ? '' : ' (the second method says ' + n(two[k[0]]) + ')')));
    bar.style.width = one[k[0]] / most * 100 + '%'; bar.setAttribute('aria-hidden', 'true'); li.appendChild(bar); ul.appendChild(li);
  });
  box.appendChild(ul); box.appendChild(el('p', '', same ? 'The second method was written separately, and it uses none of the rule code. It got the same numbers.' : 'So the page has a fault. Do not trust its game until the rules are mended.'));

  // The other reading: the vine grows first, and only then does the soil clear.
  var other = V.ORDER.filter(function (k) { return k !== 5; }); other.splice(other.indexOf(8) + 1, 0, 5);
  var a = V.everyGame(3, 3, 7, 8), b = V.everyGame(3, 3, 7, 8, other), o = $('other-way');
  o.appendChild(el('h3', '', 'The choice changes the game'));
  o.appendChild(el('p', 'line', 'The page also played every game on a 3 by 3 bed, for 8 ticks, with seed 7. With our rule, ' + a.alive + ' games are still alive. If the soil cleared after the vine moved, ' + (b.alive ? b.alive : 'none') + ' would be.'));
}, 60);
}());
