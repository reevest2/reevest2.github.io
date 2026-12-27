// The rules of Drowsy Moles, written by hand in plain JavaScript for drowsy-moles.html.
// The page plays from this file, and shows these same functions beside their sentences.
// Squares are numbered row by row from the top left, starting at 0.
(function (root) {
'use strict';

// ---- The thirteen rules. One small function each. ----

function lawnOf(size) {
  if (size === 5) return { across: 5, down: 5, moles: 4 };
  if (size === 8) return { across: 8, down: 8, moles: 9 };
}

function neighbours(lawn, square) {
  var x = square % lawn.across, y = Math.floor(square / lawn.across), list = [];
  for (var v = y - 1; v <= y + 1; v++) {
    for (var u = x - 1; u <= x + 1; u++) {
      var onLawn = u >= 0 && u < lawn.across && v >= 0 && v < lawn.down;
      var itself = u === x && v === y;
      if (onLawn && !itself) list.push(v * lawn.across + u);
    }
  }
  return list;
}

function keptClear(lawn, firstTap) {
  return [firstTap].concat(neighbours(lawn, firstTap));
}

function layMoles(lawn, seed, firstTap) {
  var clear = keptClear(lawn, firstTap), free = [], hides = [], n = seed;
  for (var square = 0; square < lawn.across * lawn.down; square++) {
    hides[square] = false;
    if (clear.indexOf(square) < 0) free.push(square);
  }
  for (var laid = 0; laid < lawn.moles; laid++) {
    n = (n * 48271) % 2147483647;
    var taken = free.splice(n % free.length, 1)[0];
    hides[taken] = true;
  }
  return hides;
}

function isUncovered(game, square) {
  return game.uncovered[square];
}

function changeDaisy(game, square) {
  game.daisy[square] = !game.daisy[square];
}

function daisyGuards(game, square) {
  return game.daisy[square];
}

function wakesMole(game, square) {
  return game.hides[square];
}

function numberOn(game, square) {
  return neighbours(game.lawn, square).filter(function (next) {
    return game.hides[next];
  }).length;
}

function opening(game, tapped) {
  var waiting = [tapped], opened = [];
  while (waiting.length > 0) {
    var square = waiting.shift();
    if (opened.indexOf(square) >= 0) continue;
    if (isUncovered(game, square)) continue;
    if (daisyGuards(game, square)) continue;
    opened.push(square);
    if (numberOn(game, square) === 0) {
      waiting = waiting.concat(neighbours(game.lawn, square));
    }
  }
  return opened;
}

function snores(game, square) {
  var around = neighbours(game.lawn, square);
  return game.hides[square] && around.every(function (next) {
    return isUncovered(game, next);
  });
}

function isWon(game) {
  return game.hides.every(function (mole, square) {
    return mole || isUncovered(game, square);
  });
}

function isOver(game) {
  return game.outcome === 'won' || game.outcome === 'lost';
}

var RULES = [
  { id: 'lawn', name: 'The lawn', code: lawnOf, says: 'The small lawn is 5 by 5 squares and hides 4 moles. The medium lawn is 8 by 8 and hides 9. Every square starts covered.' },
  { id: 'neighbours', name: 'Neighbours', code: neighbours, says: 'The neighbours of a square are the squares that touch it, corners too. That is eight in the middle, five at an edge and three in a corner. A square is not its own neighbour.' },
  { id: 'first', name: 'The first tap is safe', code: keptClear, says: 'The first square you uncover never hides a mole, and nor do its neighbours. No mole is laid until that first tap.' },
  { id: 'laying', name: 'Laying the moles', code: layMoles, says: 'A seed is a whole number from 1 to 999999. List the squares that may hide a mole, row by row. For each mole, multiply the number by 48271 and keep the remainder after dividing by 2147483647. Divide that by how many squares are left in the list: the remainder says how many to skip. The mole goes under the next one, and that square leaves the list. Nothing else is left to chance.' },
  { id: 'once', name: 'Uncovered stays uncovered', code: isUncovered, says: 'An uncovered square stays uncovered. Uncovering it again, or marking it, is refused.' },
  { id: 'daisy', name: 'Marking', code: changeDaisy, says: 'You may put a daisy on a covered square, or take it off again. A daisy is only your own note. It uncovers nothing, it does not say if you are right, and it does not count towards winning.' },
  { id: 'guard', name: 'A daisy guards its square', code: daisyGuards, says: 'A square with a daisy cannot be uncovered: not by a tap, and not by an opening. Take the daisy off first.' },
  { id: 'wake', name: 'Waking a mole', code: wakesMole, says: 'If you uncover a square that hides a mole, the mole wakes and the game is lost. Nothing else is uncovered.' },
  { id: 'number', name: 'The number', code: numberOn, says: 'Any other uncovered square shows how many of its neighbours hide a mole. If none do, it shows no number.' },
  { id: 'opening', name: 'Opening', code: opening, says: 'When an uncovered square has no mole beside it, all its neighbours are uncovered too. The same goes for each of those, and so on. It stops at squares with a number and at daisies. We take squares in the order they were reached, but any order uncovers the same squares.' },
  { id: 'snore', name: 'Snoring (our own rule)', code: snores, says: 'When every neighbour of a mole is uncovered, the mole snores and shows itself. A daisy on it gives way. A snoring mole cannot be uncovered or marked.' },
  { id: 'won', name: 'Winning', code: isWon, says: 'The game is won when every square without a mole is uncovered. Daisies make no difference.' },
  { id: 'over', name: 'The end', code: isOver, says: 'Once the game is won or lost, no tap changes anything. The page then shows where every mole was, and the seed.' }
];

// ---- A turn: which rules are asked, and in what order. ----

function refusedBy(game, square, marking) {
  if (isOver(game)) return 'over';
  if (isUncovered(game, square)) return 'once';
  if (snores(game, square)) return 'snore';
  if (!marking && daisyGuards(game, square)) return 'guard';
  return '';
}

function mark(before, square) {
  var no = refusedBy(before, square, true);
  if (no) return { game: before, refused: no, rules: [no] };
  var game = copy(before);
  changeDaisy(game, square);
  return { game: game, refused: '', rules: ['daisy'], opened: [], snoring: [] };
}

function uncover(before, square) {
  var no = refusedBy(before, square, false);
  if (no) return { game: before, refused: no, rules: [no] };
  var game = copy(before), rules = [];
  if (!game.laid) {
    game.hides = layMoles(game.lawn, game.seed, square);
    game.laid = true;
    game.first = square;
    rules.push('first', 'laying');
  }
  if (wakesMole(game, square)) {
    game.outcome = 'lost';
    game.woken = square;
    return { game: game, refused: '', rules: rules.concat('wake'), opened: [], snoring: [] };
  }
  var opened = opening(game, square);
  opened.forEach(function (one) { game.uncovered[one] = true; });
  rules.push('number');
  if (numberOn(game, square) === 0) rules.push('opening');
  var snoring = game.hides.map(function (mole, one) { return one; }).filter(function (one) {
    return snores(game, one) && !snores(before, one);
  });
  if (snoring.length) rules.push('snore');
  if (isWon(game)) { game.outcome = 'won'; rules.push('won'); }
  return { game: game, refused: '', rules: rules, opened: opened, snoring: snoring };
}

// ---- Setting up, and what a player may see. ----

function filled(lawn, value) { var l = []; for (var i = 0; i < lawn.across * lawn.down; i++) l.push(value); return l; }
function newGame(lawn, seed) {
  return { lawn: lawn, seed: seed, laid: false, first: -1, hides: filled(lawn, false), uncovered: filled(lawn, false), daisy: filled(lawn, false), outcome: 'under way', woken: -1 };
}
function copy(g) {
  return { lawn: g.lawn, seed: g.seed, laid: g.laid, first: g.first, hides: g.hides.slice(), uncovered: g.uncovered.slice(), daisy: g.daisy.slice(), outcome: g.outcome, woken: g.woken };
}
// The only way the page looks at a square. Until the end it gives away nothing the rules do not.
function look(game, square) {
  if (game.woken === square) return 'woken';
  if (isUncovered(game, square)) return String(numberOn(game, square));
  if (snores(game, square)) return 'snoring';
  if (isOver(game) && game.hides[square]) return game.daisy[square] ? 'mole with daisy' : 'mole';
  return game.daisy[square] ? 'daisy' : 'covered';
}
function nameOf(lawn, square) { return 'abcdefgh'.charAt(square % lawn.across) + (Math.floor(square / lawn.across) + 1); }
function squareAt(lawn, name) {
  var x = 'abcdefgh'.indexOf(String(name).charAt(0)), y = Number(String(name).slice(1)) - 1;
  return x >= 0 && x < lawn.across && y >= 0 && y < lawn.down && y % 1 === 0 ? y * lawn.across + x : -1;
}

// ---- Known answers. Worked out from the sentences first, then run by the page. ----
// The last two were worked out by a separate small program, written in another language.
// lawn: m is a mole, . is not. after: # covered, * daisy, z snoring mole, ! woken mole,
// m a mole shown at the end, 0 to 8 an uncovered square and its number.
var CASES = [
  { title: 'One mole beside the square', lawn: ['m..', '...', '...'], moves: ['tap b2'], after: ['###', '#1#', '###'], end: 'under way' },
  { title: 'A mole on every side: eight neighbours', lawn: ['mmm', 'm.m', 'mmm'], moves: ['tap b2'], after: ['mmm', 'm8m', 'mmm'], end: 'won' },
  { title: 'A corner has only three neighbours', lawn: ['.m.', 'mm.', '...'], moves: ['tap a1'], after: ['3##', '###', '###'], end: 'under way' },
  { title: 'An edge has only five neighbours', lawn: ['m.m', 'mmm', '...'], moves: ['tap b1'], after: ['#5#', '###', '###'], end: 'under way' },
  { title: 'One tap opens the whole safe part', lawn: ['m..', '...', '...'], moves: ['tap c3'], after: ['z10', '110', '000'], end: 'won' },
  { title: 'An opening stops at a number', lawn: ['..m..'], moves: ['tap a1'], after: ['01###'], end: 'under way' },
  { title: 'An opening passes a corner', lawn: ['...m', '....', '....', 'm...'], moves: ['tap a1'], after: ['001z', '0011', '1100', 'z100'], end: 'won' },
  { title: 'Uncovering a mole wakes it', lawn: ['m..', '...', '...'], moves: ['tap a1'], after: ['!##', '###', '###'], end: 'lost' },
  { title: 'At the end the other moles are shown', lawn: ['m.m'], moves: ['tap a1'], after: ['!#m'], end: 'lost' },
  { title: 'A daisy refuses a tap', lawn: ['m..', '...', '...'], moves: ['mark b2', 'tap b2'], after: ['###', '#*#', '###'], end: 'under way', refused: 'guard' },
  { title: 'An uncovered square refuses a tap', lawn: ['m..', '...', '...'], moves: ['tap b2', 'tap b2'], after: ['###', '#1#', '###'], end: 'under way', refused: 'once' },
  { title: 'An uncovered square refuses a daisy', lawn: ['m..', '...', '...'], moves: ['tap b2', 'mark b2'], after: ['###', '#1#', '###'], end: 'under way', refused: 'once' },
  { title: 'An opening does not pass a daisy', lawn: ['....m'], moves: ['mark c1', 'tap a1'], after: ['00*##'], end: 'under way' },
  { title: 'Take the daisy off, and it opens', lawn: ['....m'], moves: ['mark c1', 'tap a1', 'mark c1', 'tap c1'], after: ['0001z'], end: 'won' },
  { title: 'A wrong daisy holds up the win', lawn: ['m..', '...', '...'], moves: ['mark c1', 'tap c3'], after: ['z1*', '110', '000'], end: 'under way' },
  { title: 'Marking every mole does not win', lawn: ['m..'], moves: ['mark a1'], after: ['*##'], end: 'under way' },
  { title: 'Four corners the numbers cannot settle: the moles snore', lawn: ['m..', '...', '..m'], moves: ['tap b1', 'tap a2', 'tap b2', 'tap c2', 'tap b3'], after: ['z1#', '121', '#1z'], end: 'under way' },
  { title: 'Two moles side by side do not snore', lawn: ['mm..'], moves: ['tap c1'], after: ['##1#'], end: 'under way' },
  { title: 'A snoring mole refuses a tap', lawn: ['m.m..'], moves: ['tap b1', 'tap a1'], after: ['z2###'], end: 'under way', refused: 'snore' },
  { title: 'A daisy gives way to a snoring mole', lawn: ['m.m..'], moves: ['mark a1', 'tap b1'], after: ['z2###'], end: 'under way' },
  { title: 'After the end, a tap is refused', lawn: ['m..', '...', '...'], moves: ['tap a1', 'tap c3'], after: ['!##', '###', '###'], end: 'lost', refused: 'over' },
  { title: 'Seed 1, first tap a1: where the moles go', size: 5, seed: 1, first: 'a1', laid: ['.....', '.....', '.....', '..mmm', '...m.'] },
  { title: 'Seed 2, first tap c3: where the moles go', size: 5, seed: 2, first: 'c3', laid: ['...m.', '.....', '.....', '....m', '...mm'] }
];
var LETTER = { covered: '#', daisy: '*', snoring: 'z', woken: '!', mole: 'm', 'mole with daisy': 'm' };
function rows(lawn, letterAt) {
  var out = []; for (var y = 0; y < lawn.down; y++) { var r = ''; for (var x = 0; x < lawn.across; x++) r += letterAt(y * lawn.across + x); out.push(r); } return out;
}
function given(pattern) {
  var lawn = { across: pattern[0].length, down: pattern.length, moles: pattern.join('').split('m').length - 1 }, g = newGame(lawn, 0);
  g.laid = true; g.hides = pattern.join('').split('').map(function (c) { return c === 'm'; }); return g;
}
function runCase(c) {
  if (c.laid) {
    var lawn = lawnOf(c.size), hides = layMoles(lawn, c.seed, squareAt(lawn, c.first)), got = rows(lawn, function (i) { return hides[i] ? 'm' : '.'; });
    return { right: got.join('/') === c.laid.join('/'), got: got.join(' / ') };
  }
  var g = given(c.lawn), last = {};
  c.moves.forEach(function (m) { var p = m.split(' '), i = squareAt(g.lawn, p[1]); last = p[0] === 'mark' ? mark(g, i) : uncover(g, i); g = last.game; });
  var now = rows(g.lawn, function (i) { var l = look(g, i); return LETTER[l] || l; });
  return { right: now.join('/') === c.after.join('/') && g.outcome === c.end && last.refused === (c.refused || ''), got: now.join(' / ') + ', ' + g.outcome + (last.refused ? ', refused by "' + last.refused + '"' : ''), game: g };
}

// ---- Every layout of 2 moles on a 4 by 4 lawn, every first tap, played with the rules above. ----
function countByRules(across, down) {
  var N = across * down, r = { layouts: 0, taps: 0, woke: 0, one: 0, whole: 0, some: 0, molesUncovered: 0, results: [] };
  for (var a = 0; a < N; a++) for (var b = a + 1; b < N; b++) {
    r.layouts++;
    for (var tap = 0; tap < N; tap++) {
      var g = newGame({ across: across, down: down, moles: 2 }, 0); g.laid = true; g.hides[a] = g.hides[b] = true;
      var t = uncover(g, tap); r.taps++;
      if (t.game.outcome === 'lost') { r.woke++; r.results.push('woke'); continue; }
      if (t.game.uncovered[a] || t.game.uncovered[b]) r.molesUncovered++;
      if (t.opened.length === 1) r.one++; else if (t.opened.length === N - 2) r.whole++; else r.some++;
      r.results.push(t.game.uncovered.map(function (u, i) { return u ? numberOn(t.game, i) : '#'; }).join(''));
    }
  }
  return r;
}
// The same count by another method. It uses none of the functions above.
// Each mole adds one to the squares around it. Blank squares that touch are given one shared label.
// There is no queue and no order here: a tap uncovers its whole patch and the patch's rim.
function countByPatches(across, down) {
  var N = across * down, r = { layouts: 0, taps: 0, woke: 0, one: 0, whole: 0, some: 0, results: [] };
  function far(i, j) { return Math.max(Math.abs(i % across - j % across), Math.abs((i - i % across) / across - (j - j % across) / across)); }
  for (var a = 0; a < N - 1; a++) for (var b = a + 1; b < N; b++) {
    var num = new Array(N).fill(0), label = [], i, j, moved = true;
    for (i = 0; i < N; i++) { if (far(i, a) === 1) num[i]++; if (far(i, b) === 1) num[i]++; }
    for (i = 0; i < N; i++) label[i] = num[i] === 0 && i !== a && i !== b ? i : -1;
    while (moved) {
      moved = false;
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) if (label[i] >= 0 && label[j] >= 0 && far(i, j) === 1 && label[j] < label[i]) { label[i] = label[j]; moved = true; }
    }
    r.layouts++;
    for (var tap = 0; tap < N; tap++) {
      r.taps++;
      if (tap === a || tap === b) { r.woke++; r.results.push('woke'); continue; }
      var shown = '', size = 0;
      for (i = 0; i < N; i++) {
        var on = i === tap;
        for (j = 0; j < N && !on; j++) on = label[tap] >= 0 && label[j] === label[tap] && far(i, j) <= 1;
        if (on) size++;
        shown += on ? num[i] : '#';
      }
      if (size === 1) r.one++; else if (size === N - 2) r.whole++; else r.some++;
      r.results.push(shown);
    }
  }
  return r;
}

var api = { RULES: RULES, TURN: [refusedBy, uncover, mark], CASES: CASES, lawnOf: lawnOf, newGame: newGame, uncover: uncover, mark: mark, look: look, nameOf: nameOf, squareAt: squareAt, given: given, runCase: runCase, countByRules: countByRules, countByPatches: countByPatches };
if (typeof module !== 'undefined') module.exports = api; else root.Moles = api;
}(this));
