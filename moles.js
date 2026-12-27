// The page of Drowsy Moles: the lawn, the rules that lit up, and the page's checks of itself.
// Every rule is in moles-rules.js. This file only draws what look() allows, and passes taps on.
(function () {
'use strict';
var M = window.Moles, $ = function (id) { return document.getElementById(id); };
var bed = $('lawn'), say = $('say'), lit = $('lit'), book = $('book'), marking = false, size = 5, game, cells = [];
var RULE = {}; M.RULES.forEach(function (r, i) { r.n = i + 1; RULE[r.id] = r; });
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function nm(i) { return M.nameOf(game.lawn, i); }
function many(n, one, more) { return n + ' ' + (n === 1 ? one : more); }
function pic(id) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#' + id + '"/></svg>'; }

// ---- One square: its picture and its words, from what look() says and nothing else ----
var OVER = { won: 1, lost: 1 };
function face(state, over) {
  if (/^\d$/.test(state)) return { cls: 'open', html: state === '0' ? '' : '<span class="num" aria-hidden="true">' + state + '</span>', words: state === '0' ? 'uncovered, no mole beside it' : 'uncovered, ' + state + (state === '1' ? ' mole' : ' moles') + ' beside it' };
  if (state === 'snoring') return { cls: 'snoring', html: pic('snoring'), words: 'a mole, snoring' };
  if (state === 'woken') return { cls: 'woken', html: pic('awake'), words: 'the mole you woke' };
  if (state === 'mole') return { cls: 'mole', html: pic('asleep'), words: 'a mole, still asleep' };
  if (state === 'mole with daisy') return { cls: 'mole daisy', html: pic('asleep'), words: 'a mole, and you marked it' };
  if (state === 'daisy') return over ? { cls: 'daisy wrong', html: pic('flag-daisy'), words: 'marked, but no mole here' } : { cls: 'daisy', html: pic('flag-daisy'), words: 'covered, marked with a daisy' };
  return { cls: '', html: pic('tuft'), words: over ? 'covered, no mole here' : 'covered' };
}
function mini(box, g) {
  box.style.gridTemplateColumns = 'repeat(' + g.lawn.across + ',max-content)'; box.setAttribute('role', 'img'); var words = [];
  g.uncovered.forEach(function (u, i) { var f = face(M.look(g, i), OVER[g.outcome]), c = el('i', f.cls); c.innerHTML = f.html; box.appendChild(c); words.push(M.nameOf(g.lawn, i) + ' ' + f.words); });
  box.setAttribute('aria-label', words.join('; ') + '.'); return box;
}

// ---- The list that lights up, and the rules in full ----
M.RULES.forEach(function (r) {
  var li = el('li'), a = el('a'); a.href = '#rule-' + r.n; a.appendChild(el('b', '', String(r.n))); a.appendChild(el('span', '', r.name)); a.appendChild(el('span', 'mark')); li.appendChild(a); lit.appendChild(li);
  var row = el('div', 'rrule'), left = el('div'), right = el('details'); row.id = 'rule-' + r.n;
  left.appendChild(el('h3', '', r.n + '. ' + r.name)); left.appendChild(el('p', '', r.says));
  right.appendChild(el('summary', '', 'Show the rule as written')); right.appendChild(code(r.code)); row.appendChild(left); row.appendChild(right); book.appendChild(row);
});
// The code shown is read back from the running function itself, so it cannot differ from what plays.
function code(fn) { var p = el('pre', 'js-code', fn.toString()); p.tabIndex = 0; return p; }
M.TURN.forEach(function (fn) { $('turn').appendChild(code(fn)); });
function showCode(on) {
  [].forEach.call(book.querySelectorAll('details'), function (d) { d.open = on; });
  $('all-code').setAttribute('aria-pressed', String(on)); $('all-code').textContent = on ? 'Hide the code' : 'Show every rule as written';
}
$('all-code').addEventListener('click', function () { showCode(this.getAttribute('aria-pressed') !== 'true'); });
showCode(window.matchMedia('(min-width:800px)').matches);
function light(notes, key) {
  M.RULES.forEach(function (r, i) {
    var li = lit.children[i], on = notes[r.id]; li.className = on ? 'lit' + (r.id === key ? ' key' : '') : '';
    li.querySelector('.mark').textContent = on || ''; book.children[i].classList.toggle('lit-now', !!on);
  });
}
function tell(kind, head, text) { say.className = 'say ' + kind; say.innerHTML = ''; say.appendChild(el('b', '', head)); say.appendChild(el('p', '', text)); }
function cite(id) { return 'Rule ' + RULE[id].n + ', ' + RULE[id].name.charAt(0).toLowerCase() + RULE[id].name.slice(1); }

// ---- The lawn ----
function build() {
  bed.innerHTML = ''; bed.className = 'bed lawn' + (size === 8 ? ' eight' : ''); bed.style.gridTemplateColumns = 'repeat(' + size + ',minmax(0,1fr))'; cells = [];
  bed.setAttribute('aria-label', size === 5 ? 'A lawn of five by five squares' : 'A lawn of eight by eight squares');
  for (var i = 0; i < size * size; i++) (function (i) {
    var b = el('button'); b.type = 'button'; b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', function () { act(i, marking); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); act(i, true); });
    b.addEventListener('focus', function () { cells.forEach(function (c) { c.tabIndex = -1; }); b.tabIndex = 0; });
    b.addEventListener('keydown', function (e) {
      var x = i % size, y = Math.floor(i / size), k = e.key;
      if ((k === 'm' || k === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); act(i, true); return; }
      if (k === 'ArrowLeft') x--; else if (k === 'ArrowRight') x++; else if (k === 'ArrowUp') y--; else if (k === 'ArrowDown') y++; else return;
      e.preventDefault(); if (x >= 0 && y >= 0 && x < size && y < size) cells[y * size + x].focus();
    });
    bed.appendChild(b); cells.push(b);
  }(i));
}
function draw() {
  var over = OVER[game.outcome], daisies = 0;
  cells.forEach(function (b, i) {
    var state = M.look(game, i), f = face(state, over); if (state === 'daisy' || state === 'mole with daisy') daisies++;
    b.className = f.cls; b.innerHTML = f.html; b.appendChild(el('span', 'tag', nm(i))); b.setAttribute('aria-label', nm(i) + ', ' + f.words);
  });
  bed.classList.toggle('marks', marking);
  $('tally').innerHTML = '<b>' + game.lawn.moles + '</b> moles. <b>' + daisies + '</b> ' + (daisies === 1 ? 'daisy.' : 'daisies.');
  var box = $('after'); box.hidden = !over; box.innerHTML = '';
  if (over) {
    var where = '#size=' + size + '&seed=' + game.seed + '&first=' + nm(game.first), a = el('a', '', 'Replay this lawn'); a.href = where;
    box.appendChild(el('p', '', 'Seed ' + game.seed + '. First tap ' + nm(game.first) + '.')); box.appendChild(a);
    a.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (location.hash !== where) history.pushState(null, '', where); fromAddress(); });
  }
}
function setMarking(on) { marking = on; $('marking').setAttribute('aria-checked', String(on)); $('marking-say').textContent = on ? 'On: a tap puts a daisy down, or takes it off' : 'Off: a tap uncovers'; bed.classList.toggle('marks', on); }
function start(n, seed) {
  var other = n !== size || !cells.length; size = n;
  [].forEach.call(document.querySelectorAll('[data-size]'), function (o) { o.setAttribute('aria-pressed', String(Number(o.getAttribute('data-size')) === n)); });
  game = M.newGame(M.lawnOf(n), seed || 1 + Math.floor(Math.random() * 999999)); if (other) build(); setMarking(false); draw();
  light({ lawn: 'This rule applies now.', first: 'Your first tap is safe.' }, 'lawn'); tell('', 'Tap any square', 'The first tap never wakes a mole.');
}
function clearAddress() { if (location.hash) history.replaceState(null, '', location.pathname + location.search); }

function why(id, i, asMark) {
  if (id === 'over') return 'The game is ' + game.outcome + '.';
  if (id === 'once') return nm(i) + ' is already uncovered.';
  if (id === 'snore') return 'The mole on ' + nm(i) + ' is snoring. You know it is there.';
  return nm(i) + ' has a daisy on it.';
}
function act(i, asMark) {
  var t = asMark ? M.mark(game, i) : M.uncover(game, i), notes = {}, key = t.rules[t.rules.length - 1];
  if (t.refused) {
    notes[t.refused] = 'This rule refused it.'; light(notes, t.refused);
    tell('no', 'Not allowed', why(t.refused, i) + ' ' + cite(t.refused) + ', refused it. Nothing changed.');
    var c = cells[i]; c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); setTimeout(function () { c.classList.remove('nope'); }, 700); return;
  }
  game = t.game; draw();
  if (asMark) { light({ daisy: 'This rule allowed it.' }, 'daisy'); tell('', game.daisy[i] ? 'A daisy on ' + nm(i) : 'No daisy on ' + nm(i), game.daisy[i] ? 'It is only your note. It does not say if you are right.' : 'The square can be uncovered again.'); return; }
  var shown = M.look(game, i), told = shown === '0' ? 'No mole is beside ' + nm(i) + '.' : many(Number(shown), 'mole is', 'moles are') + ' beside ' + nm(i) + '.';
  var NOTE = { first: 'This square and its neighbours were kept clear.', laying: 'The moles were laid after your tap.', number: told, opening: many(t.opened.length, 'square was', 'squares were') + ' uncovered.', snore: many(t.snoring.length, 'mole began', 'moles began') + ' to snore: ' + t.snoring.map(nm).join(', ') + '.', wake: 'This rule ended the game.', won: 'This rule ended the game.' };
  t.rules.forEach(function (r) { notes[r] = NOTE[r]; });
  if (t.rules.indexOf('neighbours') < 0 && notes.number) notes.neighbours = 'It says which squares to count.';
  if (game.outcome === 'lost') { light(notes, 'wake'); tell('stuck', 'You woke a mole', 'It was under ' + nm(i) + '. ' + cite('wake') + ', ended the game.'); return; }
  if (game.outcome === 'won') { light(notes, 'won'); tell('finished', 'You won', 'Every mole is still asleep. ' + cite('won') + ', ended the game.'); return; }
  light(notes, key);
  tell('', shown === '0' ? 'Opened ' + many(t.opened.length, 'square', 'squares') : nm(i) + ' shows ' + shown, told + (t.snoring.length ? ' ' + NOTE.snore : '') + ' Decided by rule ' + RULE[key].n + '.');
}
$('marking').addEventListener('click', function () { setMarking(!marking); });
[].forEach.call(document.querySelectorAll('[data-size]'), function (b) { b.addEventListener('click', function () { clearAddress(); start(Number(b.getAttribute('data-size'))); }); });
$('new-lawn').addEventListener('click', function () { clearAddress(); start(size); });
function goodSeed(t) { return /^\d{1,6}$/.test(t) && Number(t) >= 1 ? Number(t) : 0; }
function useSeed() {
  var n = goodSeed($('seed').value.trim());
  if (!n) { $('seed-say').textContent = 'That is not a whole number from 1 to 999999. Nothing changed.'; return; }
  clearAddress(); start(size, n); $('seed-say').textContent = 'A new lawn is ready. It will use this seed.';
}
$('use-seed').addEventListener('click', useSeed);
$('seed').addEventListener('keydown', function (e) { if (e.key === 'Enter') useSeed(); });
// A replay address carries the size, the seed and the first tap. It never carries the moles.
function fromAddress() {
  var m = /^#size=(5|8)&seed=(\d+)&first=([a-h][1-8])$/.exec(location.hash), n = m && goodSeed(m[2]), at = m ? M.squareAt(M.lawnOf(Number(m[1])), m[3]) : -1;
  if (!n || at < 0) return false;
  start(Number(m[1]), n); act(at, false); return true;
}
window.addEventListener('hashchange', fromAddress);
if (!fromAddress()) start(5);

// ---- The pictures further down are small games, played with the same rules ----
function played(id) { return M.runCase(M.CASES.filter(function (c) { return c.title === id; })[0]).game; }
mini($('snore-pic'), played('Four corners the numbers cannot settle: the moles snore'));
var row = M.given(['....m']); row = M.mark(row, 2).game; mini($('edge-before'), row); mini($('edge-after'), M.uncover(row, 0).game);

// ---- The checks ----
function verdict(box, ok, head) { box.className = 'self ' + (ok ? 'ok' : 'bad'); box.innerHTML = ''; box.appendChild(el('h3', '', head)); }
var wrong = [], total = M.CASES.length;
M.CASES.forEach(function (c, i) {
  var r = M.runCase(c), li = el('li', r.right ? '' : 'wrong'), pair = el('div', 'pair'); if (!r.right) wrong.push(i + 1);
  function side(words, box) { var d = el('div'); d.appendChild(el('p', '', words)); d.appendChild(box); pair.appendChild(d); }
  function plan(rows) { var g = M.given(rows); g.outcome = 'lost'; return mini(el('div', 'mini'), g); }
  li.appendChild(el('strong', '', c.title));
  if (c.laid) side('The lawn', plan(c.laid));
  else { side('Where the moles are', plan(c.lawn)); side('After: ' + c.moves.join(', '), mini(el('div', 'mini'), r.game)); }
  li.appendChild(pair);
  li.appendChild(el('p', '', r.right ? 'Right.' + (c.refused ? ' The last move is refused by rule ' + RULE[c.refused].n + '.' : '') + (c.end ? ' The game is ' + c.end + '.' : '') : 'Wrong. It should be ' + (c.laid || c.after).join(' / ') + (c.end ? ', ' + c.end : '') + '. This page got ' + r.got + '.'));
  $('case-list').appendChild(li);
});
verdict($('cases'), !wrong.length, (total - wrong.length) + ' of ' + total + ' cases come out right');
$('cases').appendChild(el('p', '', wrong.length ? 'Wrong: case ' + wrong.join(', ') + '. So this page has a fault. Do not trust its game until it is mended.' : 'Each case is a small lawn, a few taps, and exactly what must show after. They were run just now, with the rules above.'));

var a = M.countByRules(4, 4), b = M.countByPatches(4, 4), LINES = [['layouts', 'Ways to place the moles'], ['taps', 'First taps tried'], ['woke', 'Taps that hit a mole'], ['one', 'Taps that open exactly one square'], ['some', 'Taps that open more, but not all'], ['whole', 'Taps that open the whole safe part at once']];
var agree = a.results.length === b.results.length && a.results.every(function (r, i) { return r === b.results[i]; }) && LINES.every(function (l) { return a[l[0]] === b[l[0]]; });
var numbersWrong = a.results.filter(function (r, i) { var o = b.results[i] || ''; return r.split('').some(function (ch, k) { return ch !== '#' && o.charAt(k) !== '#' && ch !== o.charAt(k); }); }).length, box = $('count'), ok = agree && !a.molesUncovered && !numbersWrong;
verdict(box, ok, ok ? 'Both ways of counting agree' : 'Something does not agree');
var table = el('table', 'two-ways'), head = el('thead'), body = el('tbody'), hr = el('tr'); ['', 'The rules', 'Second way'].forEach(function (t) { var h = el('th', '', t); h.scope = 'col'; hr.appendChild(h); }); head.appendChild(hr); table.appendChild(head); table.appendChild(body);
LINES.forEach(function (l) { var tr = el('tr'), th = el('th', '', l[1]); th.scope = 'row'; tr.appendChild(th); [a, b].forEach(function (r) { tr.appendChild(el('td', '', r[l[0]].toLocaleString('en-US'))); }); body.appendChild(tr); });
box.appendChild(table);
var list = el('ul'); [
  numbersWrong ? numbersWrong + ' taps showed a wrong number.' : 'Every number shown was the true count of moles beside it.',
  a.molesUncovered ? a.molesUncovered + ' openings uncovered a mole.' : 'No opening ever uncovered a mole.',
  agree ? 'After every single tap, both ways showed the same lawn.' : 'The two ways did not show the same lawn after every tap. So this page has a fault. Do not trust its game until it is mended.'
].forEach(function (t) { list.appendChild(el('li', '', t)); }); box.appendChild(list);
box.appendChild(el('p', 'small', 'The second way is a separate function, written with another method. It has no order in it at all. So this also shows that the order of an opening makes no difference.'));
}());
