// The page of Tactics Fighters: the board, the rules that decided, the rules as written and the page's check of itself.
// Every rule is in tactics-rules.js. This file only draws and asks.
(function () {
'use strict';
var T = window.Tactics, $ = function (id) { return document.getElementById(id); }, all = function (q, f) { [].forEach.call(document.querySelectorAll(q), f); };
var board = $('board'), say = $('say'), cells = [], fight, last, rolls = 0, mode = 'seed', fixed = [10, 10, 4, 4], SVG = 'http://www.w3.org/2000/svg';
var DIE = ['First die', 'Second die', 'Damage die', 'Second damage die'];
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function other(who) { return who === 'ash' ? 'brute' : 'ash'; }
function squares(n) { return n + (n === 1 ? ' square' : ' squares'); }
function seed() { var n = Math.floor(Number($('seed').value)); return n >= 0 && n <= 9999 ? n : 0; }
function dice() { return mode === 'set' ? fixed.slice() : T.rollFrom(seed(), rolls); }

/* the board */
for (var i = 0; i < 36; i++) (function (i) {
  var b = el('button'); b.type = 'button'; b.tabIndex = i ? -1 : 0;
  b.addEventListener('click', function () { tap(i); });
  b.addEventListener('focus', function () { cells.forEach(function (c) { c.tabIndex = -1; }); b.tabIndex = 0; });
  b.addEventListener('keydown', function (e) {
    var x = T.col(i), y = T.row(i), k = e.key;
    if (k === 'ArrowLeft') x--; else if (k === 'ArrowRight') x++; else if (k === 'ArrowUp') y--; else if (k === 'ArrowDown') y++; else return;
    e.preventDefault(); if (x >= 0 && y >= 0 && x < 6 && y < 6) cells[y * 6 + x].focus();
  });
  board.appendChild(b); cells.push(b);
}(i));
var aim = document.createElementNS(SVG, 'svg'); aim.setAttribute('class', 'aim'); aim.setAttribute('aria-hidden', 'true'); board.appendChild(aim);

function man(who, down) { return '<svg class="man ' + who + (down ? ' fallen' : '') + '" viewBox="0 0 120 150" aria-hidden="true"><use href="#' + who + '"/></svg>'; }
function draw() {
  var me = fight.turn, foe = other(me), over = T.rule(42)(fight.ash, fight.brute), ways = over ? {} : T.waysFor(fight, me);
  var near = T.rule(36)(T.rule(32)(fight.ash.at, fight.brute.at)), can = !over && near && fight[me].actions > 0, cover = near && T.covered(fight, fight.ash.at, fight.brute.at);
  cells.forEach(function (b, i) {
    var who = fight.ash.at === i ? 'ash' : fight.brute.at === i ? 'brute' : '', rock = fight.boulders.indexOf(i) >= 0, w = ways[i], go = !who && !rock && w && T.rule(34)(fight[me].movement, w.steps), words, html = '';
    b.className = who === me && !over ? 'here' : who === foe && can ? 'target' : rock ? 'rock' : go ? 'near' + (w.attacks ? ' risk' : '') : '';
    if (who) {
      html = man(who, fight[who].hitPoints === 0); words = T.FIGHTERS[who].name + ', ' + fight[who].hitPoints + ' Hit Points' + (fight[who].dodging ? ', dodging' : '');
      if (who === me && !over) words += ', it is their turn';
      if (who === foe && can) { words += ', in reach, attack'; if (cover) { words += ', has Half Cover'; html += '<span class="plus">+2</span>'; } }
    } else if (rock) { html = '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#boulder"/></svg>'; words = 'boulder'; }
    else if (go) { html = '<span class="cost">' + w.steps + '</span>'; words = 'empty, go here for ' + squares(w.steps) + (w.attacks ? ', this draws an attack' : ''); }
    else words = 'empty';
    b.innerHTML = html; b.appendChild(el('span', 'tag', T.nameOf(i))); b.setAttribute('aria-label', T.nameOf(i) + ', ' + words);
  });
  var sides = $('sides'); sides.textContent = '';
  ['ash', 'brute'].forEach(function (who) {
    var f = fight[who], F = T.FIGHTERS[who], d = el('div', 'side ' + who + (who === me && !over ? ' now' : '')), life = el('div', 'life'), bar = el('i');
    d.appendChild(el('b', '', F.name)); bar.style.transform = 'scaleX(' + f.hitPoints / F.hitPoints + ')'; life.appendChild(bar); life.setAttribute('aria-hidden', 'true'); d.appendChild(life);
    d.appendChild(el('div', '', f.hitPoints + ' of ' + F.hitPoints + ' Hit Points')); d.appendChild(el('div', '', 'Armor Class ' + F.armour + (f.dodging ? ', dodging' : '')));
    d.appendChild(el('div', who === me && !over ? 'turn' : '', over ? (over === who ? 'Has won' : 'Out of the fight') : who === me ? 'Moves left: ' + f.movement + '. ' + (f.actions ? 'Action ready' : 'Action used') : f.reactions ? 'Reaction ready' : 'Reaction used'));
    sides.appendChild(d);
  });
}
function mark(name, at) { var e = document.createElementNS(SVG, name); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); aim.appendChild(e); }
function drawAim() {
  aim.textContent = ''; var a = last && last.attack; if (!a) return;
  var centre = function (i) { var c = cells[i]; return [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2]; }, p = centre(a.from), q = centre(a.to);
  mark('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1] });
  if (a.cover) fight.boulders.forEach(function (b) { if (T.rule(40)(a.from, a.to, b)) { var c = cells[b]; mark('rect', { x: c.offsetLeft, y: c.offsetTop, width: c.offsetWidth, height: c.offsetHeight, rx: 8 }); } });
}
window.addEventListener('resize', drawAim);

function tell(kind, head, text) { say.className = 'say ' + kind; say.textContent = ''; say.appendChild(el('b', '', head)); say.appendChild(el('p', '', text)); }
function show(log, key) {
  var list = $('used'); list.textContent = '';
  log.forEach(function (l) {
    var isKey = key.indexOf(l.rule) >= 0, li = el('li', 'lit' + (isKey ? ' key' : '')), a = el('a', '', 'Rule ' + l.rule + '.'); a.href = '#rule-' + l.rule;
    li.appendChild(a); li.appendChild(document.createTextNode(' ' + l.says)); li.appendChild(el('span', 'words', T.RULES[l.rule].words));
    if (isKey) li.appendChild(el('span', 'mark', 'This one decided it')); list.appendChild(li);
  });
}
function perform(what, to) {
  var d = dice(), was = fight, r = T.act(fight, what, to, d); last = r; fight = r.fight; draw(); drawAim(); show(r.log, r.key);
  var o = T.otherwise(was, what, to, d, r), line = $('otherwise'); line.hidden = !o; line.textContent = ''; if (o) { line.appendChild(el('b', '', 'Otherwise: ')); line.appendChild(document.createTextNode(o)); }
  if (r.refused) { tell('no', 'Not allowed', r.text + ' Rule ' + r.refused + ' refused it.'); return; }
  var a = r.attack, text = '', head = r.text;
  if (a) {
    var whom = other(a.by), hp = fight[whom].hitPoints, name = T.FIGHTERS[whom].name, one = r.log.filter(function (l) { return [13, 14, 15].indexOf(l.rule) >= 0; })[0];
    text = (what === 'move' ? T.FIGHTERS[a.by].name + ' attacks as ' + name + ' leaves. ' : '') + (a.cover ? 'Half Cover. ' : '') + one.says + ' ' + name + ' has ' + hp + (hp === 1 ? ' Hit Point.' : ' Hit Points.');
    $('last-dice').textContent = 'Last roll: ' + d[0] + ' and ' + d[1] + ', for damage ' + d[2] + ' and ' + d[3] + '. The second of each counts only when a rule says so.';
    if (mode === 'seed') rolls++;
  } else if (what === 'end') text = 'Move, attack, or both, in any order.';
  else text = r.log[r.log.length - 1].says;
  if (r.winner) { head = T.FIGHTERS[r.winner].name + ' wins'; text += ' The fight is over. Start again?'; }
  tell(r.winner ? 'finished' : '', head, text);
}
function tap(i) { perform(i === fight[other(fight.turn)].at ? 'attack' : 'move', i); }
function restart() {
  fight = T.newFight(); last = null; rolls = 0; draw(); drawAim(); $('otherwise').hidden = true; $('last-dice').textContent = '';
  show([{ rule: 1, says: 'Ash has Initiative 17, Brute 12.' }, { rule: 41, says: 'Ash has ' + squares(fight.ash.movement) + ' of movement, one action and one Reaction.' }], [1]);
  tell('', 'Ash goes first', 'Tap a square with a number to move. Get next to Brute, then tap Brute to attack.');
}
all('[data-do]', function (b) { b.addEventListener('click', function () { perform(b.getAttribute('data-do'), 0); }); });
$('fight-again').addEventListener('click', restart);

/* the dice */
all('[data-mode]', function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-mode'); all('[data-mode]', function (o) { o.setAttribute('aria-pressed', String(o === b)); }); $('seeded').hidden = mode !== 'seed'; $('fixed').hidden = mode !== 'set'; }); });
$('seed').addEventListener('change', function () { $('seed').value = seed(); rolls = 0; });
$('new-seed').addEventListener('click', function () { $('seed').value = Math.floor(Math.random() * 10000); rolls = 0; });
DIE.forEach(function (name, n) {
  var l = el('label', 'slide'), out = el('output', '', String(fixed[n])), r = el('input'); l.appendChild(el('span', '', name)); l.appendChild(out);
  r.type = 'range'; r.min = 1; r.max = n < 2 ? 20 : 8; r.value = fixed[n]; r.addEventListener('input', function () { fixed[n] = Number(r.value); out.textContent = r.value; }); l.appendChild(r); $('fixed').appendChild(l);
});

/* the rules, beside the very functions the game is running */
var book = $('rulebook'), IDLE = [4, 6, 7, 8, 9, 10, 11, 16, 19, 20]; book.textContent = '';
function ruleRow(r) {
  var d = el('div', 'rrule'), left = el('div'), p = el('p'), more = el('details', 'specl'); d.id = 'rule-' + r.n;
  p.appendChild(el('span', 'n', 'Rule ' + r.n)); p.appendChild(document.createTextNode(r.words)); left.appendChild(p);
  if (r.kind === 'board') { left.appendChild(el('p', 'origin' + (r.ours ? ' ours' : ''), r.from.charAt(0).toUpperCase() + r.from.slice(1) + '.')); if (r.note) left.appendChild(el('p', 'small', r.note)); }
  more.appendChild(el('summary', '', 'Show the rule as written')); more.appendChild(el('pre', 'verb', r.run.toString())); d.appendChild(left); d.appendChild(more); return d;
}
function group(head, text, rules) { book.appendChild(el('h3', '', head)); book.appendChild(el('p', '', text)); rules.forEach(function (r) { book.appendChild(ruleRow(r)); }); }
var list = Object.keys(T.RULES).map(function (n) { return T.RULES[n]; });
var onBoard = list.filter(function (r) { return r.kind === 'board'; }), ours = onBoard.filter(function (r) { return r.ours; }).length;
group('The board rules', onBoard.length + ' new rules. ' + (onBoard.length - ours) + ' are from the open rules document, ' + ours + ' are our choice.', onBoard);
group('The fighting rules', 'The same numbers and words as in Two Fighters. They know nothing about a board.', list.filter(function (r) { return r.kind === 'fighting' && IDLE.indexOf(r.n) < 0; }));
var rest = el('details'); rest.appendChild(el('summary', '', IDLE.length + ' more fighting rules that never come up here'));
rest.appendChild(el('p', '', 'Nobody on this board is Poisoned, Prone or Restrained, and the fight ends when somebody falls. The rules are here so that the demo’s known cases can be played with them.'));
list.forEach(function (r) { if (IDLE.indexOf(r.n) >= 0) rest.appendChild(ruleRow(r)); }); book.appendChild(rest);
var glue = el('details'); glue.appendChild(el('summary', '', 'How the rules are put together'));
glue.appendChild(el('p', '', 'These functions ask the rules in order and write down which ones were used. “rule(36)” means: look up rule 36.'));
T.HELPERS.concat(T.GLUE).forEach(function (f) { glue.appendChild(el('pre', 'verb', f.toString())); }); book.appendChild(glue);
$('all-code').addEventListener('click', function () {
  var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', String(on)); this.textContent = on ? 'Hide the code again' : 'Show every rule as written';
  [].forEach.call(book.querySelectorAll('.rrule details'), function (d) { d.open = on; });
});
// A link to a rule opens it, also when it is inside the closed list.
function reveal() { var t = /^#rule-\d+$/.test(location.hash) && $(location.hash.slice(1)); if (t) { if (rest.contains(t)) rest.open = true; t.querySelector('details').open = true; t.scrollIntoView(); } }
window.addEventListener('hashchange', reveal);

/* little drawn boards */
function mini(o, alt) {
  var S = 50, X = function (n) { return (T.col(T.squareOf(n)) - o.x) * S + S / 2 + 4; }, Y = function (n) { return (T.row(T.squareOf(n)) - o.y) * S + S / 2 + 4; }, h = '', pts = function (l) { return l.map(function (n) { return X(n) + ',' + Y(n); }).join(' '); };
  for (var y = 0; y < o.h; y++) for (var x = 0; x < o.w; x++) h += '<rect x="' + (x * S + 6) + '" y="' + (y * S + 6) + '" width="46" height="46" rx="6" fill="#1e3759"/>';
  o.boulders.forEach(function (b) { h += '<svg x="' + (X(b) - 22) + '" y="' + (Y(b) - 22) + '" width="44" height="44" viewBox="0 0 100 100"><use href="#boulder"/></svg>'; });
  if (o.faint) h += '<polyline class="faint" points="' + pts(o.faint) + '"/>';
  if (o.path) { var end = o.path[o.path.length - 1]; h += '<polyline class="way" points="' + pts(o.path) + '"/><circle cx="' + X(end) + '" cy="' + Y(end) + '" r="7" fill="#ffb52e"/>'; }
  ['ash', 'brute'].forEach(function (w) { if (o[w]) h += '<g' + (w === 'brute' && o.down ? ' transform="rotate(80 ' + X(o[w]) + ' ' + Y(o[w]) + ')"' : '') + '><svg class="' + w + '" x="' + (X(o[w]) - 18) + '" y="' + (Y(o[w]) - 21) + '" width="36" height="42" viewBox="0 0 120 150"><use href="#' + w + '"/></svg></g>'; });
  var mid = function (l) { return [(X(l[0]) + X(l[1])) / 2, (Y(l[0]) + Y(l[1])) / 2]; }, m;
  if (o.line) { m = mid(o.line); h += '<polyline class="way" stroke-dasharray="2 7" points="' + pts(o.line) + '"/><circle cx="' + m[0] + '" cy="' + m[1] + '" r="5" fill="#ffb52e"/>'; }
  if (o.cross) { m = mid(o.cross); h += '<polyline class="faint" points="' + pts(o.cross) + '"/><path class="no" d="M' + (m[0] - 9) + ' ' + (m[1] - 9) + 'l18 18m0-18l-18 18"/>'; }
  if (!o.plain) for (y = 0; y < o.h; y++) for (x = 0; x < o.w; x++) h += '<text x="' + (x * S + 8) + '" y="' + (y * S + 50) + '">' + T.nameOf((y + o.y) * 6 + x + o.x) + '</text>';
  return '<svg class="mini" viewBox="0 0 ' + (o.w * S + 8) + ' ' + (o.h * S + 8) + '" ' + (alt ? 'role="img" aria-label="' + alt + '"' : 'aria-hidden="true"') + '>' + h + '</svg>';
}
all('[data-mini]', function (d) { d.innerHTML = mini(JSON.parse(d.getAttribute('data-mini')), d.getAttribute('data-alt')); });

/* the page's check of itself */
function box(ok, head, lines) { var b = el('div', 'self ' + (ok ? 'ok' : 'bad')); b.appendChild(el('h3', '', head)); lines.forEach(function (t) { b.appendChild(el('p', '', t)); }); return b; }
function wanted(w) {
  return Object.keys(w).map(function (k) {
    var v = w[k], m = /^(ash|brute)(.*)$/.exec(k), N = m && T.FIGHTERS[m[1]].name;
    if (k === 'refused') return 'refused by rule ' + v; if (k === 'result') return v.toLowerCase(); if (k === 'winner') return T.FIGHTERS[v].name + ' wins';
    if (!m[2]) return N + ' is on ' + v; if (m[2] === 'HitPoints') return N + ' has ' + v + (v === 1 ? ' Hit Point' : ' Hit Points'); if (m[2] === 'Movement') return N + ' has ' + squares(v) + ' of movement left';
    return N + ' has ' + (v ? 'one ' : 'no ') + (m[2] === 'Actions' ? 'action' : 'Reaction') + ' left';
  }).join(', ') + '.';
}
function check() {
var checks = $('checks'), FAULT = 'So this page has a fault. Do not trust its game until it is mended.'; checks.textContent = '';
var res = T.runCases(), right = res.filter(function (r) { return r.right; }).length, good = right === res.length, wrong = res.map(function (r, i) { return r.right ? 0 : i + 1; }).filter(Boolean);
var cov = T.coverage(), solid = cov.filter(function (c) { return c.tried > 1 && c.noticed > 0; }).length, far = T.checkDistances(), cover = T.checkCover(), demo = T.checkDemo(), many = function (n) { return n.toLocaleString('en'); };
checks.appendChild(box(good, right + ' of ' + res.length + ' cases come out right', [good ? 'The answers were worked out by hand from the sentences. Then the rules were run.' : 'Wrong: case ' + wrong.join(', ') + '. ' + FAULT]));
checks.appendChild(box(solid === cov.length, solid + ' of ' + cov.length + ' board rules are held in place', [solid === cov.length ? 'Each board rule is used in at least two cases. We also read each one another way on purpose, such as “corners do not count”. Each time, at least one case came out wrong. So the cases would notice.' : 'Some board rule could change and no case would notice.']));
checks.appendChild(box(!far.differ, 'Distance: ' + (far.differ ? far.differ + ' of ' + many(far.pairs) + ' pairs differ' : 'all ' + many(far.pairs) + ' pairs agree'), ['Every square was measured to every square, itself included, in two ways: by rule 32, and by a second function that spreads out ring by ring and counts.' + (far.differ ? ' ' + FAULT : '')]));
checks.appendChild(box(!cover.differ && !cover.oneWay, 'Cover: ' + (cover.differ ? cover.differ + ' of ' + cover.pairs + ' pairs differ' : 'all ' + cover.pairs + ' pairs agree'), ['Every pair of squares without a boulder, each way round, in two ways: by rule 40, and by a second function that walks along the line. ' + cover.covered + ' pairs have cover. Only ' + cover.beside + ' of those are neighbours, close enough to attack.' + (cover.differ ? ' ' + FAULT : ''),
  cover.oneWay ? 'It is not the same both ways for ' + cover.oneWay + ' pairs. ' + FAULT : 'It is the same both ways: if Ash has cover from Brute, Brute has cover from Ash.']));
checks.appendChild(box(demo.right === demo.all && !demo.differ, 'The demo’s own cases: ' + demo.right + ' of ' + demo.all + ' still right', ['These are the known cases the Two Fighters demo tries itself on, played with this page’s fighting rules. ' + (demo.differ ? 'Side by side, ' + many(demo.differ) + ' of ' + many(demo.mixes) + ' made-up attacks differ from the demo. ' + FAULT : 'We also played ' + many(demo.mixes) + ' made-up attacks with both sets of rules. They agree every time.')]));
var det = el('details'), ul = el('ol', 'cases'); det.appendChild(el('summary', '', 'Read all ' + res.length + ' cases')); det.open = !good;
T.CASES.forEach(function (c, i) {
  var li = el('li'), pic = el('div'), t = el('div'), r = res[i], s = c.set;
  pic.innerHTML = mini({ x: 0, y: 0, w: 6, h: 6, plain: true, boulders: s.boulders || T.BOULDERS, ash: s.ash, brute: s.brute || 'f3' }); li.appendChild(pic);
  t.appendChild(el('p', '', (i + 1) + '. ' + c.say)); t.appendChild(el('p', 'small', 'Tried: ' + c.does.join(', then ') + '. Dice: ' + c.dice[0] + ' and ' + c.dice[1] + ', damage ' + c.dice[2] + ' and ' + c.dice[3] + '.'));
  t.appendChild(el('p', '', 'Must be: ' + wanted(c.want))); t.appendChild(el('p', r.right ? 'ok' : 'bad', r.right ? 'Right' : 'Wrong')); li.appendChild(t); ul.appendChild(li);
});
det.appendChild(ul); checks.appendChild(det);
}
$('play').hidden = false; restart(); reveal();
setTimeout(check, 50); // the board is drawn first, then the checks run
}());
