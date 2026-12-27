// The page of Driftwood Dam: drawing, buttons, clock, replay, and the page's checks of itself.
// Every rule is in dam-rules.js. This file only asks it what happens.
(function () {
'use strict';
const D = window.Dam, $ = id => document.getElementById(id);
const TICK = 800, REPLAY = 240;
const LETTER = { left: 'l', right: 'r', turn: 't', tick: 'd', all: 'a' };
const MOVE = { l: 'left', r: 'right', t: 'turn', d: 'tick', a: 'all' };
const SAID = { left: 'left', right: 'right', turn: 'turn', tick: 'one tick', all: 'all the way' };
let g, seed, letters, running = false, timer = 0, replay = null;

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
function span(a, b, word) { return a === b ? word + ' ' + a : word + 's ' + a + ' to ' + b; }

// ---------- Drawing: a picture of text lines becomes a drawing ----------
function draw(lines, line, label) {
  const w = lines[0].length, h = lines.length, W = w * 10 + 8, H = h * 10 + 4;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '>';
  s += '<rect width="' + W + '" height="' + H + '" rx="2" fill="#3f5a34"/><rect x="4" width="' + w * 10 + '" height="' + h * 10 + '" fill="#123f57"/>';
  for (let c = 1; c < w; c++) s += '<path d="M' + (4 + c * 10) + ' 0V' + h * 10 + '" stroke="#1d5674" stroke-width=".4"/>';
  for (let r = 1; r < h; r++) s += '<path d="M4 ' + r * 10 + 'H' + (4 + w * 10) + '" stroke="#1d5674" stroke-width=".4"/>';
  const packed = lines.map(l => !/[.*]/.test(l)), top = packed.indexOf(true);
  lines.forEach((l, i) => [...l].forEach((m, c) => {
    const what = m === '#' ? 'wood' : m === 'o' ? 'mud' : m === '*' ? 'drift' : top >= 0 && i > top ? 'gap' : '';
    if (what) s += '<use href="#d-' + what + '" x="' + (4 + c * 10) + '" y="' + i * 10 + '" width="10" height="10"/>';
  }));
  packed.forEach((p, i) => { if (p) s += '<rect x="4" y="' + (i * 10 + .5) + '" width="' + w * 10 + '" height="9" fill="none" stroke="#6fe0b4" stroke-width="1"/><path d="M1 ' + (i * 10 + 5) + 'l.9 1 1.4-2M' + (w * 10 + 5) + ' ' + (i * 10 + 5) + 'l.9 1 1.4-2" fill="none" stroke="#6fe0b4" stroke-width=".8"/>'; });
  if (line) { const y = (h - line) * 10; s += '<path d="M0 ' + y + 'H' + W + '" stroke="#ffb52e" stroke-width="1.1" stroke-dasharray="3 1.6"/>'; }
  return s + '</svg>';
}

// ---------- The state, in words ----------
function gapsNow() { return g.packed.length ? D.gapsUnder(g, Math.max(...g.packed)).length : 0; }
function where() {
  const cells = D.cellsOf(g.piece), cols = cells.map(c => c.col), rows = cells.map(c => c.row);
  return capital(D.nameOf(g.piece.kind)) + ': ' + cells.map(c => 'column ' + c.col + ' row ' + c.row).join(', ') + '. ' +
    'It spans ' + span(Math.min(...cols), Math.max(...cols), 'column') + ', ' + span(Math.min(...rows), Math.max(...rows), 'row') + '.';
}
function inWords() {
  const heights = [];
  for (let c = 1; c <= g.wide; c++) { let r = g.high; while (r && g.stream[r][c] === '.') r--; heights.push(r); }
  return (g.piece ? where() + ' ' : '') + 'The dam’s height in each column, from the left: ' + heights.join(', ') + '. ' +
    'Packed rows: ' + (g.packed.slice().sort((a, b) => a - b).join(', ') || 'none') + '. Gaps: ' + gapsNow() + '.';
}

// ---------- Showing one step ----------
function group(why) { // the same words many times become one line with a count
  const out = [];
  why.forEach(w => { const same = out.find(o => o.rule === w.rule); if (!same) out.push({ rule: w.rule, words: [w.words], times: [1] }); else { const i = same.words.indexOf(w.words); if (i < 0) { same.words.push(w.words); same.times.push(1); } else same.times[i]++; } });
  return out.map(o => ({ rule: o.rule, text: o.words.map((w, i) => o.times[i] > 1 ? w.replace(/\.$/, '') + ', ' + o.times[i] + ' times.' : w).join(' ') }));
}
function light() {
  const box = $('lit'); box.innerHTML = '';
  [].forEach.call($('rule-list').children, li => { li.classList.remove('lit', 'refused'); li.querySelector('.mark').textContent = ''; });
  const shown = g.refused ? [{ rule: g.refused.rule, text: 'This rule refused it. ' + g.refused.words, no: true }] : group(g.why);
  shown.forEach(s => {
    const key = s.no || (g.over && g.over.rule === s.rule), li = el('li', 'lit' + (s.no ? ' no' : key ? ' key' : '')), d = el('div');
    li.appendChild(el('b', '', String(s.rule))); d.appendChild(el('span', '', D.RULES[s.rule - 1].title));
    const words = !s.no && key ? 'This rule ended the game. ' + s.text : s.text;
    d.appendChild(el('span', 'mark', words)); li.appendChild(d); box.appendChild(li);
    const full = $('rule-' + s.rule); full.classList.add('lit'); if (s.no) full.classList.add('refused'); full.querySelector('.mark').textContent = words;
  });
}
function tell(kind, head, text) { const s = $('say'); s.className = 'say ' + kind; s.innerHTML = ''; s.appendChild(el('b', '', head)); s.appendChild(el('p', '', text)); }
function show(move) {
  $('stream').innerHTML = draw(D.pictureOf(g), g.line);
  $('s-piece').textContent = g.piece ? capital(D.nameOf(g.piece.kind)) : 'None';
  $('s-packed').textContent = String(g.packed.length);
  $('s-gaps').textContent = String(gapsNow());
  $('words').textContent = inWords();
  light();
  const settled = g.why.some(w => w.rule === 9), rowWords = g.why.filter(w => w.rule === 11 || w.rule === 12).map(w => w.words).join(' ');
  const ending = g.over ? (g.over.won ? 'The dam holds' : g.over.rule === 14 ? 'Jammed' : 'The dam leaks') : '';
  if (g.refused && g.over) tell(g.over.won ? 'won' : 'lost', ending, 'The game is over, so rule 15 refused that move. Press Restart to play again.');
  else if (g.refused) tell('no', 'Not allowed', g.refused.words + ' Rule ' + g.refused.rule + ' refused it.');
  else if (g.over) tell(g.over.won ? 'won' : 'lost', ending, g.over.words + (g.over.won ? ' You win.' : ' You lose.') + ' Rule ' + g.over.rule + ' ended the game.');
  else if (!move) tell('', 'Seed ' + seed, 'A ' + D.nameOf(g.piece.kind) + ' has entered. Press Start, or step one tick at a time.');
  else if (settled) tell('', rowWords ? 'A row is packed' : 'It settled', (rowWords ? rowWords + ' ' : '') + 'Next: a ' + D.nameOf(g.piece.kind) + '.');
  else tell('', capital(SAID[move]), g.why[g.why.length - 1].words);
  // While the clock runs, only the news is spoken. In step mode the whole state is.
  if (!running || settled || g.refused || g.over) $('spoken').textContent = $('say').textContent.replace(/([a-z0-9])([A-Z])/g, '$1. $2') + (running && !g.over ? '' : ' ' + inWords());
  if (g.over) stop();
  buttons();
}
function buttons() {
  $('go').textContent = running ? 'Pause' : replay ? 'Play the replay' : letters ? 'Carry on' : 'Start';
  $('go').setAttribute('aria-disabled', String(!!g.over)); $('step').setAttribute('aria-disabled', String(!!g.over));
  $('s-clock').textContent = g.over ? 'Ended' : running ? 'Running' : 'Stopped';
  $('replay-line').hidden = !letters; $('replay').href = address();
}

// ---------- Playing ----------
function act(move) {
  g = D.playOne(g, move);
  if (g.refused) { const s = $('stream'); s.classList.remove('nope'); void s.offsetWidth; s.classList.add('nope'); } else letters += LETTER[move];
  show(move);
}
function player(move) {
  if (replay) { tell('no', 'This is a replay', 'Press Restart to play this seed yourself.'); $('spoken').textContent = 'This is a replay. Press Restart to play this seed yourself.'; return; }
  act(move);
  if (running && (move === 'tick' || move === 'all')) wait();
}
function next() { // the clock's tick, or the next move of a replay
  if (!replay) { act('tick'); return; }
  act(MOVE[replay.charAt(0)]); replay = replay.slice(1);
  if (g.over) replay = null;
  if (replay === '') { replay = null; stop(); tell('', 'The replay is over', 'You can carry on from here.'); }
  buttons();
}
function wait() { clearTimeout(timer); timer = setTimeout(() => { next(); if (running) wait(); }, replay ? REPLAY : TICK); }
function stop() { running = false; clearTimeout(timer); }
function toggle() { if (g.over) return; if (running) stop(); else { running = true; wait(); $('stream').focus({ preventScroll: true }); $('play').scrollIntoView({ block: 'nearest' }); } buttons(); }
function step() { if (g.over) return; stop(); next(); buttons(); }
function begin(n, moves) {
  stop(); seed = n; letters = ''; replay = moves || null; g = D.newGame(seed); $('seed').value = String(seed); show('');
  if (replay) tell('', 'A replay of seed ' + seed, plural(replay.length, 'move') + ' and ticks to come. Press “Play the replay”, or step through it.');
}
function fresh(n) { if (/^#seed=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); begin(n); }

$('go').addEventListener('click', toggle); $('step').addEventListener('click', step); $('dam-again').addEventListener('click', () => fresh(seed));
document.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => player(b.getAttribute('data-move'))));
$('play').addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key, move = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'turn', ArrowDown: 'tick', ' ': 'all' }[k];
  if (k === ' ' && e.target.tagName === 'BUTTON') return; // space presses the button it is on
  if (move) { e.preventDefault(); if (!(e.repeat && (move === 'all' || move === 'turn'))) player(move); }
  else if (k === 'n' || k === 'N') step(); else if ((k === 'p' || k === 'P') && !e.repeat) toggle();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && running) { stop(); buttons(); } });

// ---------- Seed and replay link ----------
function pack(s) { return s.replace(/(.)\1+/g, (all, one) => all.length + one); }
function unpack(s) { return s.replace(/(\d+)([lrtda])/g, (all, n, one) => one.repeat(Number(n))); }
function address() { return '#seed=' + seed + '&moves=' + pack(letters + (replay || '')); }
function goodSeed(s) { return /^\d{1,6}$/.test(s) && Number(s) > 0; }
function fromAddress() {
  if (!/^#seed=/.test(location.hash)) return false;
  const m = /^#seed=(\d{1,6})&moves=((?:\d{0,3}[lrtda]){1,3000})$/.exec(location.hash);
  if (!m || !goodSeed(m[1])) { begin(1); tell('no', 'That link is damaged', 'Its seed or its moves cannot be read. Here is seed 1 instead.'); return true; }
  begin(Number(m[1]), unpack(m[2]).slice(0, 5000)); return true;
}
function useSeed() {
  const s = $('seed').value.trim(), ok = goodSeed(s);
  $('seed-said').textContent = ok ? 'Now playing seed ' + Number(s) + '. The same seed and the same moves always give the same game.' : 'That is not a seed. Type a whole number from 1 to 999999.';
  if (ok) fresh(Number(s));
}
$('use').addEventListener('click', useSeed);
$('seed').addEventListener('keydown', e => { if (e.key === 'Enter') useSeed(); });
$('new').addEventListener('click', () => { $('seed').value = String(1 + Math.floor(Math.random() * 999999)); useSeed(); });
$('replay').addEventListener('click', e => { e.preventDefault(); history.pushState(null, '', address()); fromAddress(); $('play').scrollIntoView({ block: 'nearest' }); });
window.addEventListener('hashchange', fromAddress);
window.addEventListener('popstate', () => { if (!fromAddress() && !location.hash) begin(seed); });

// ---------- The rules, each beside its own code ----------
function pieces() { // drawn from the shapes in rule 2 itself
  const ul = el('ul', 'dam-pieces');
  D.thePieces().forEach((p, i) => {
    const li = el('li'), w = p.shape[0].length, h = p.shape.length; let s = '<svg aria-hidden="true" viewBox="0 0 ' + w * 10 + ' ' + h * 10 + '" width="' + w * 22 + '" height="' + h * 22 + '">';
    D.squaresOf(i + 1).forEach(q => { s += '<use href="#d-drift" x="' + q.right * 10 + '" y="' + q.down * 10 + '" width="10" height="10"/>'; });
    li.innerHTML = s + '</svg>'; li.appendChild(el('span', '', (i + 1) + ', ' + p.name)); ul.appendChild(li);
  });
  return ul;
}
D.RULES.forEach((r, i) => {
  const li = el('li'), words = el('div'), h = el('h3'), b = el('button', 'flip', 'Show the rule as written'), code = el('pre', 'verb dam-code');
  li.id = 'rule-' + (i + 1); h.appendChild(el('span', '', String(i + 1))); h.appendChild(document.createTextNode(r.title));
  words.appendChild(h); words.appendChild(el('p', '', r.says)); words.appendChild(el('p', 'mark'));
  code.textContent = r.code.toString(); code.hidden = true; code.id = 'code-' + (i + 1); // the text of the very function the game calls
  if (r.code === D.thePieces) words.appendChild(pieces());
  b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', code.id); b.setAttribute('aria-label', 'Show the rule as written, rule ' + (i + 1));
  b.addEventListener('click', () => open(li, code.hidden));
  words.appendChild(b); li.appendChild(words); li.appendChild(code); $('rule-list').appendChild(li);
});
function open(li, on) {
  const b = li.querySelector('.flip'), n = li.id.slice(5), words = on ? 'Hide the rule as written' : 'Show the rule as written';
  li.classList.toggle('open', on); li.querySelector('pre').hidden = !on;
  b.textContent = words; b.setAttribute('aria-expanded', String(on)); b.setAttribute('aria-label', words + ', rule ' + n);
}
function openAll(on) { [].forEach.call($('rule-list').children, li => open(li, on)); const b = $('code-all'); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Hide every rule as written' : 'Show every rule as written'; }
$('code-all').addEventListener('click', () => openAll($('code-all').getAttribute('aria-pressed') !== 'true'));
$('helpers').textContent = D.HELPERS.map(f => f.toString()).join('\n\n');
if (window.matchMedia('(min-width: 900px)').matches) openAll(true);

// ---------- The known answers ----------
function pic(lines, line, caption, label) {
  const f = el('figure', 'dam-pic'); f.innerHTML = draw(lines, line, label); f.style.width = (lines[0].length * 22 + 18) + 'px';
  if (caption) f.appendChild(el('figcaption', '', caption)); return f;
}
function spell(lines) { const w = { '.': 'empty', '#': 'wood', o: 'mud', '*': 'drifting' }; return lines.map((l, i) => 'Row ' + (lines.length - i) + ': ' + [...l].map(m => w[m]).join(', ')).join('. '); }
const results = D.CASES.map(c => { try { return D.runCase(c); } catch (e) { return { right: false, got: c.before }; } });
const wrong = D.CASES.filter((c, i) => !results[i].right);
D.CASES.forEach((c, i) => {
  const r = results[i], li = el('li', r.right ? '' : 'bad'), pair = el('div', 'dam-pair'), line = c.size && c.size.line;
  li.appendChild(el('p', '', (i + 1) + '. ' + c.name + '. Rule ' + c.rule + '.'));
  pair.appendChild(pic(c.before, line, 'Before', spell(c.before))); pair.appendChild(pic(c.after, line, 'After: ' + c.moves.map(m => SAID[m]).join(', then '), spell(c.after))); li.appendChild(pair);
  if (!r.right) li.appendChild(pic(r.got, line, 'What the rules gave', spell(r.got)));
  const more = [c.ends ? 'Rule ' + c.ends + ' ends the game: ' + (c.won ? 'won.' : 'lost.') : '', c.refused ? 'Rule ' + c.refused + ' refuses the ' + (c.moves.length > 1 ? 'last ' : '') + 'move.' : ''].filter(Boolean).join(' ');
  if (more) li.appendChild(el('p', '', more));
  li.appendChild(el('p', 'verdict', r.right ? 'Comes out right' : 'Comes out wrong')); $('case-list').appendChild(li);
});
const sum = $('case-sum'); sum.innerHTML = ''; sum.className = 'self ' + (wrong.length ? 'bad' : 'ok');
sum.appendChild(el('h3', '', (D.CASES.length - wrong.length) + ' of ' + D.CASES.length + ' cases come out right'));
sum.appendChild(el('p', '', wrong.length ? 'Wrong: ' + wrong.map(c => c.name).join('; ') + '. Do not trust this game until that is mended.' : 'They use the same rules as the game above.'));
if (wrong.length) $('case-box').open = true;

// ---------- Every way to place three pieces, counted by two methods ----------
$('count').innerHTML = ''; $('count').appendChild(el('p', '', 'Counting now.'));
setTimeout(() => {
  const box = $('count'), a = D.countByPlaying(D.TINY), b = D.countByBits(D.TINY), same = a.dams.join(' ') === b.join(' ');
  const full = list => list.filter(d => d.split('/').some(l => !l.includes('.'))).length, ok = same && !a.broken.length;
  box.innerHTML = ''; box.className = 'self ' + (ok ? 'ok' : 'bad');
  box.appendChild(el('h3', '', same ? 'Two methods agree' : 'The two methods do not agree'));
  const nums = el('ul', 'dam-nums'); [[a.dams.length, 'different dams'], [full(a.dams), 'have a packed row'], [a.positions.toLocaleString('en-GB'), 'positions tried, five moves from each']].forEach(n => { const li = el('li'); li.appendChild(el('b', '', String(n[0]))); li.appendChild(document.createTextNode(n[1])); nums.appendChild(li); }); box.appendChild(nums);
  box.appendChild(el('p', '', 'The first method plays the game with the rules above. The second is a separate small function that uses none of them: it treats the stream as one number and works down row by row. It found ' + b.length + ' dams, ' + full(b) + ' with a packed row.' + (same ? ' They are the same dams, one by one.' : ' So a rule here is wrong. Do not trust this game until it is mended.')));
  box.appendChild(el('p', '', a.broken.length ? 'Something that must always hold did not: ' + [...new Set(a.broken)].join('; ') + '.' : 'After every one of those moves, these held:'));
  if (!a.broken.length) { const ul = el('ul', 'dam-always'); ['No wood is outside the stream.', 'No two pieces overlap.', 'The wood squares equal the squares of the pieces placed.', 'Every piece settled on the bed, on wood or on mud.', 'Settled wood and mud never moved.'].forEach(t => ul.appendChild(el('li', '', t))); box.appendChild(ul); }
  box.appendChild(el('p', 'small', 'Both methods were written for this page on the same day, with an AI’s help. A second person has not checked them.'));
}, 60);

// ---------- What it forced up: the first two pictures come from the case; the third is the reading we did not take ----------
const two = D.CASES.find(c => /^Two rows fill/.test(c.name)), other = ['......', '######', '#..###', '######', '#o####'];
[[two.before, 'Before', 'A long log stands by the right bank. It is about to fill rows 2 and 4 at once.'], [D.runCase(two).got, 'Lowest row first: one gap', 'This is our rule.'], [other, 'Highest row first: two gaps', 'This is the reading we did not take.']].forEach(p => {
  const f = pic(p[0], 0, '', spell(p[0])), cap = el('figcaption'); f.style.width = ''; cap.appendChild(el('b', '', p[1])); cap.appendChild(document.createTextNode(p[2])); f.appendChild(cap); $('edge-pics').appendChild(f);
});

if (!fromAddress()) begin(26);
}());
