// The rules of Rooting Vine, written by hand in plain JavaScript for rooting-vine.html.
// Specforge's own kits cannot write this game yet.
// The page plays from this file, and it prints the rules from this file. The game has no second copy.
//
// A game is one plain object, always called g here:
//   cols, rows  the size of the bed          vine    its cells, the tip first: ['c6', 'b6', 'a6']
//   seed        the number you can type      facing  'up', 'down', 'left' or 'right'
//   tick        how many ticks have passed   asked   a turn that waits for the next tick, or ''
//   draws       how many draws were made     dry     dry stems, and the ticks each has left: { a6: 3 }
//   ended       '', 'edge', 'itself', 'full' water   the cell with water, or null just after a drink
(function (root) {
'use strict';
var COLUMNS = 'abcdefghij', WAYS = ['up', 'down', 'left', 'right'];
var OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

// Each rule has a number, a name, a plain sentence and one function.
// Rules 5 to 14 look at the game, change it if they apply, and say true if they did.
var RULES = [
  { n: 1, name: 'start', says: 'The vine starts at the left edge, just below the middle. It is three cells long and faces right.',
    rule: function start(cols, rows, seed) {
      var row = Math.floor(rows / 2) + 1;
      return {
        cols: cols, rows: rows, seed: seed,
        vine: ['c' + row, 'b' + row, 'a' + row],
        facing: 'right', asked: '',
        dry: {}, water: null,
        tick: 0, draws: 0, ended: ''
      };
    } },
  { n: 2, name: 'turn back', says: 'A turn straight back is refused. “Back” means against the way the vine faced on its last tick.',
    rule: function turnBack(g, way) {
      return way === OPPOSITE[g.facing];
    } },
  { n: 3, name: 'turn twice', says: 'If you turn twice before one tick, the last allowed turn counts.',
    rule: function turnTwice(g, way) {
      if (g.asked === '') return false;
      g.asked = '';
      return true;
    } },
  { n: 4, name: 'turn', says: 'An allowed turn waits. The vine takes it on the next tick.',
    rule: function turn(g, way) {
      g.asked = way;
      return true;
    } },
  { n: 5, name: 'back to soil', says: 'A tick begins with the dry stems. Each has one tick less to stand. At none left, it is bare soil again.',
    rule: function backToSoil(g) {
      var cleared = false;
      Object.keys(g.dry).forEach(function (cell) {
        g.dry[cell] = g.dry[cell] - 1;
        if (g.dry[cell] === 0) { delete g.dry[cell]; cleared = true; }
      });
      return cleared;
    } },
  { n: 6, name: 'look ahead', says: 'The vine takes the turn that waits, if there is one. Then it reaches for the next cell that way.',
    rule: function lookAhead(g) {
      if (g.asked !== '') g.facing = g.asked;
      g.asked = '';
      g.next = beside(g, g.vine[0], g.facing);
      return true;
    } },
  { n: 7, name: 'edge', says: 'If there is no next cell, the vine has run into the edge. The game ends.',
    rule: function edge(g) {
      if (g.next !== '') return false;
      g.ended = 'edge';
      return true;
    } },
  { n: 8, name: 'itself', says: 'If the next cell holds vine or dry stem, the vine has run into itself. The game ends.',
    rule: function itself(g) {
      if (!g.vine.includes(g.next) && !g.dry[g.next]) return false;
      g.ended = 'itself';
      return true;
    } },
  { n: 9, name: 'grow', says: 'Otherwise the vine grows into the next cell. That cell is the new tip.',
    rule: function grow(g) {
      g.vine.unshift(g.next);
      return true;
    } },
  { n: 10, name: 'drink', says: 'If the new tip is on water, the vine drinks it. The water is gone.',
    rule: function drink(g) {
      if (g.vine[0] !== g.water) return false;
      g.water = null;
      return true;
    } },
  { n: 11, name: 'wither', says: 'If the vine did not drink, its oldest cell withers. It becomes dry stem with 3 ticks left. If it did drink, it keeps that cell, so it is one longer.',
    rule: function wither(g) {
      if (g.water === null) return false;
      var oldest = g.vine.pop();
      g.dry[oldest] = 3;
      return true;
    } },
  { n: 12, name: 'full bed', says: 'If new water is needed but no bare soil is left, the bed is full. The game ends, and you have won.',
    rule: function fullBed(g) {
      if (g.water !== null || bareSoil(g).length > 0) return false;
      g.ended = 'full';
      return true;
    } },
  { n: 13, name: 'draw', says: 'New water needs the next number in the sequence. The seed fixes the whole sequence.',
    rule: function draw(g) {
      if (g.water !== null) return false;
      g.draws = g.draws + 1;
      g.number = g.seed;
      for (var i = 0; i < g.draws; i++) g.number = g.number * 16807 % 2147483647;
      return true;
    } },
  { n: 14, name: 'new water', says: 'Count the bare cells row by row from the top left, starting at 0. Divide the number by how many there are. The remainder says which cell gets the water.',
    rule: function newWater(g) {
      if (g.water !== null) return false;
      var bare = bareSoil(g);
      g.choices = bare.length;
      g.water = bare[g.number % bare.length];
      return true;
    } },
  { n: 15, name: 'over', says: 'Once the game has ended, turns and ticks change nothing.',
    rule: function over(g) {
      return g.ended !== '';
    } }
];
function rule(n) { return RULES[n - 1].rule; }

// Small helpers the rules lean on.
function beside(g, cell, way) {
  var x = COLUMNS.indexOf(cell.charAt(0)), y = Number(cell.slice(1));
  if (way === 'left') x = x - 1;
  if (way === 'right') x = x + 1;
  if (way === 'up') y = y - 1;
  if (way === 'down') y = y + 1;
  if (x < 0 || x >= g.cols || y < 1 || y > g.rows) return '';
  return COLUMNS.charAt(x) + y;
}
function bareSoil(g) {
  var bare = [];
  for (var y = 1; y <= g.rows; y++) for (var x = 0; x < g.cols; x++) {
    var cell = COLUMNS.charAt(x) + y;
    if (!g.vine.includes(cell) && !g.dry[cell]) bare.push(cell);
  }
  return bare;
}
function copy(g) { return JSON.parse(JSON.stringify(g)); }

// The three things that can happen. Each gives the game after it, and the numbers of the rules that applied.
var ORDER = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
function begin(cols, rows, seed) {
  var g = rule(1)(cols, rows, seed);
  rule(13)(g);
  rule(14)(g);
  return { after: g, applied: [1, 13, 14] };
}
function askTurn(before, way) {
  var g = copy(before);
  if (rule(15)(g)) return { after: g, applied: [15], refused: true };
  if (rule(2)(g, way)) return { after: g, applied: [2], refused: true };
  var twice = rule(3)(g, way);
  rule(4)(g, way);
  return { after: g, applied: twice ? [3, 4] : [4] };
}
function tick(before, order) {
  var g = copy(before), applied = [];
  if (rule(15)(g)) return { after: g, applied: [15], refused: true };
  g.tick = g.tick + 1;
  (order || ORDER).forEach(function (n) {
    if (g.ended === '' && rule(n)(g)) applied.push(n);
  });
  return { after: g, applied: applied };
}

// Known answers. Each case is a bed, one thing that happens, and what must have changed after it.
// Everything not named under "then" must be exactly as it was.
function bed(cols, rows, parts) {
  return Object.assign({ cols: cols, rows: rows, seed: 7, tick: 0, draws: 1, ended: '', facing: 'right', asked: '', dry: {} }, parts);
}
var CASES = [
  { rule: 1, name: 'A new game with seed 7: the first water is at i9', does: 'begin', given: null,
    then: { cols: 10, rows: 10, seed: 7, tick: 0, draws: 1, ended: '', facing: 'right', asked: '', dry: {}, vine: ['c6', 'b6', 'a6'], water: 'i9' } },
  { rule: 2, name: 'Facing right, a turn left is refused', does: 'left',
    given: bed(5, 5, { vine: ['c3', 'b3', 'a3'], water: 'e5' }), then: {} },
  { rule: 2, name: 'Up, then quickly left: left is refused, and up still waits', does: 'left',
    given: bed(5, 5, { vine: ['c3', 'b3', 'a3'], water: 'e5', asked: 'up' }), then: {} },
  { rule: 3, name: 'Up, then down before the tick: down counts', does: 'down',
    given: bed(5, 5, { vine: ['c3', 'b3', 'a3'], water: 'e5', asked: 'up' }), then: { asked: 'down' } },
  { rule: 4, name: 'A turn up waits; the vine does not move yet', does: 'up',
    given: bed(5, 5, { vine: ['c3', 'b3', 'a3'], water: 'e5' }), then: { asked: 'up' } },
  { rule: 5, name: 'Dry stem with one tick left becomes bare soil', does: 'tick',
    given: bed(5, 5, { vine: ['d3', 'c3'], dry: { b3: 2, a3: 1 }, water: 'e5' }),
    then: { tick: 1, vine: ['e3', 'd3'], dry: { b3: 1, c3: 3 } } },
  { rule: 5, name: 'The tip arrives on the very tick the dry stem is done: it may pass', does: 'tick',
    given: bed(5, 5, { vine: ['c3', 'c4', 'd4'], dry: { d3: 1, e3: 1 }, water: 'a1' }),
    then: { tick: 1, vine: ['d3', 'c3', 'c4'], dry: { d4: 3 } } },
  { rule: 8, name: 'The tip arrives one tick too early: the game ends', does: 'tick',
    given: bed(5, 5, { vine: ['c3', 'c4', 'd4'], dry: { d3: 2, e3: 1 }, water: 'a1' }),
    then: { tick: 1, dry: { d3: 1 }, ended: 'itself' } },
  { rule: 6, name: 'A waiting turn is taken before the vine grows', does: 'tick',
    given: bed(5, 5, { vine: ['c3', 'b3', 'a3'], water: 'e5', asked: 'up' }),
    then: { tick: 1, vine: ['c2', 'c3', 'b3'], facing: 'up', asked: '', dry: { a3: 3 } } },
  { rule: 7, name: 'Straight on at the right side: the edge ends the game', does: 'tick',
    given: bed(5, 5, { vine: ['e3', 'd3', 'c3'], water: 'a1' }), then: { tick: 1, ended: 'edge' } },
  { rule: 6, name: 'At the edge, a waiting turn saves the vine', does: 'tick',
    given: bed(5, 5, { vine: ['e3', 'd3', 'c3'], water: 'a1', asked: 'down' }),
    then: { tick: 1, vine: ['e4', 'e3', 'd3'], facing: 'down', asked: '', dry: { c3: 3 } } },
  { rule: 8, name: 'The next cell is living vine: the game ends', does: 'tick',
    given: bed(5, 5, { vine: ['c3', 'c4', 'd4', 'd3', 'd2'], water: 'a1' }), then: { tick: 1, ended: 'itself' } },
  { rule: 8, name: 'The next cell is the oldest cell: it does not get out of the way', does: 'tick',
    given: bed(5, 5, { vine: ['c3', 'c4', 'd4', 'd3'], water: 'a1' }), then: { tick: 1, ended: 'itself' } },
  { rule: 9, name: 'Plain growth: a new tip in front, dry stem behind', does: 'tick',
    given: bed(5, 5, { vine: ['c3', 'b3', 'a3'], water: 'e5' }),
    then: { tick: 1, vine: ['d3', 'c3', 'b3'], dry: { a3: 3 } } },
  { rule: 10, name: 'A drink: one cell longer, nothing withers, new water at draw 2', does: 'tick',
    given: bed(3, 2, { vine: ['b1', 'a1'], water: 'c1' }),
    then: { tick: 1, vine: ['c1', 'b1', 'a1'], draws: 2, water: 'b2' } },
  { rule: 11, name: 'A vine of one cell leaves dry stem behind it, too', does: 'tick',
    given: bed(3, 3, { vine: ['a2'], water: 'c3' }), then: { tick: 1, vine: ['b2'], dry: { a2: 3 } } },
  { rule: 12, name: 'The last cell is drunk: the bed is full, and the game is won', does: 'tick',
    given: bed(2, 2, { vine: ['b1', 'a1', 'a2'], facing: 'down', water: 'b2' }),
    then: { tick: 1, vine: ['b2', 'b1', 'a1', 'a2'], water: null, ended: 'full' } },
  { rule: 12, name: 'Only dry stem is left: that is not bare soil, so the bed is full', does: 'tick',
    given: bed(2, 2, { vine: ['b1', 'a1'], dry: { a2: 3 }, facing: 'down', water: 'b2' }),
    then: { tick: 1, vine: ['b2', 'b1', 'a1'], dry: { a2: 2 }, water: null, ended: 'full' } },
  { rule: 14, name: 'New water never lands on vine or dry stem: one bare cell, so it goes there', does: 'tick',
    given: bed(3, 2, { vine: ['b1', 'a1'], dry: { a2: 2, b2: 3 }, water: 'c1' }),
    then: { tick: 1, vine: ['c1', 'b1', 'a1'], dry: { a2: 1, b2: 2 }, draws: 2, water: 'c2' } },
  { rule: 15, name: 'A tick after the end changes nothing', does: 'tick',
    given: bed(5, 5, { vine: ['e3', 'd3', 'c3'], water: 'a1', ended: 'edge', tick: 9 }), then: {} },
  { rule: 15, name: 'A turn after the end is refused', does: 'up',
    given: bed(5, 5, { vine: ['e3', 'd3', 'c3'], water: 'a1', ended: 'edge', tick: 9 }), then: {} }
];
var COMPARED = ['cols', 'rows', 'seed', 'tick', 'draws', 'ended', 'vine', 'facing', 'asked', 'dry', 'water'];
// Runs one case. It is right when every part of the game matches and the named rule was among those that applied.
function runCase(c) {
  var got = c.does === 'begin' ? begin(10, 10, 7) : c.does === 'tick' ? tick(c.given) : askTurn(c.given, c.does);
  var want = Object.assign({}, c.given, c.then);
  function flat(v) { return v && typeof v === 'object' && !Array.isArray(v) ? JSON.stringify(Object.keys(v).sort().map(function (k) { return [k, v[k]]; })) : JSON.stringify(v); }
  var wrong = COMPARED.filter(function (k) { return flat(want[k]) !== flat(got.after[k]); });
  if (got.applied.indexOf(c.rule) < 0) wrong.push('rule ' + c.rule);
  return { right: wrong.length === 0, wrong: wrong, want: want, got: got.after };
}

// Every game on a tiny bed, method one: play the rules above, and call itself for each way to go.
function everyGame(cols, rows, seed, ticks, order) {
  var ends = { edge: 0, itself: 0, full: 0, alive: 0 };
  function go(g, left) {
    if (g.ended !== '') { ends[g.ended]++; return; }
    if (left === 0) { ends.alive++; return; }
    WAYS.forEach(function (way) {
      var turned = askTurn(g, way);
      if (!turned.refused) go(tick(turned.after, order).after, left - 1);
    });
  }
  go(begin(cols, rows, seed).after, ticks);
  return ends;
}
// Method two: written separately, and it uses none of the rules above. It keeps a queue of games.
// It never moves a vine. It keeps the trail of every cell ever grown, and the tick on which each one withered.
function everyGameAgain(cols, rows, seed, ticks) {
  var ends = { edge: 0, itself: 0, full: 0, alive: 0 }, right = [1, 0, -1, 0], down = [0, 1, 0, -1];
  function standing(game, now) {
    return game.trail.filter(function (cell, i) { return i >= game.withered.length || now - game.withered[i] < 3; });
  }
  function water(game, now) {
    var taken = standing(game, now), free = [], number = seed;
    for (var cell = 0; cell < cols * rows; cell++) if (taken.indexOf(cell) < 0) free.push(cell);
    for (var k = 0; k <= game.drinks; k++) number = (number * 16807) % 2147483647;
    return free.length ? free[number % free.length] : -1;
  }
  var first = Math.floor(rows / 2) * cols;
  var queue = [{ trail: [first, first + 1, first + 2], withered: [], quarter: 0, drinks: 0, now: 0 }];
  queue[0].water = water(queue[0], 0);
  for (var at = 0; at < queue.length; at++) {
    var game = queue[at];
    if (game.now === ticks) { ends.alive++; continue; }
    [0, 1, 3].forEach(function (more) {
      var quarter = (game.quarter + more) % 4, tip = game.trail[game.trail.length - 1], now = game.now + 1;
      var x = tip % cols + right[quarter], y = Math.floor(tip / cols) + down[quarter], cell = y * cols + x;
      if (x < 0 || y < 0 || x === cols || y === rows) { ends.edge++; return; }
      if (standing(game, now).indexOf(cell) >= 0) { ends.itself++; return; }
      var drank = cell === game.water;
      var next = { trail: game.trail.concat(cell), withered: drank ? game.withered : game.withered.concat(now),
        quarter: quarter, drinks: game.drinks + (drank ? 1 : 0), now: now, water: game.water };
      if (drank) next.water = water(next, now);
      if (next.water < 0) ends.full++; else queue.push(next);
    });
  }
  return ends;
}

var api = { RULES: RULES, WAYS: WAYS, ORDER: ORDER, CASES: CASES, begin: begin, askTurn: askTurn, tick: tick, beside: beside, bareSoil: bareSoil, copy: copy, runCase: runCase, everyGame: everyGame, everyGameAgain: everyGameAgain };
if (typeof module !== 'undefined') module.exports = api; else root.Vine = api;
}(this));
