// A small copy of the rules of Bee Before Dusk, written by hand for bee-before-dusk.html.
// It is NOT Specforge's own rule player. Flowers are numbered row by row from the top left.
(function (root) {
'use strict';
var RULES = [
  ['begin', 'At the start every flower is open. You choose the first one.'],
  ['beside', 'Flowers are beside each other when they share a side. Corners do not count.'],
  ['step', 'The bee may step to an open flower beside it.'],
  ['hop', 'The bee may hop straight over one closed flower to an open one, but never past the edge.'],
  ['reach', 'Any other move is refused, and nothing changes.'],
  ['closes', 'The flower the bee leaves closes for good.'],
  ['finished', 'When the only open flower left is the one the bee is on, the outing is finished.'],
  ['stuck', 'When other flowers are open but the bee can reach none, the outing is stuck.'],
  ['over', 'When an outing is finished or stuck, no more moves are allowed.']
];
function name(columns, i) { return 'abcde'.charAt(i % columns) + (Math.floor(i / columns) + 1); }

// The rules themselves, one function each. The page shows these same functions as text, straight from the running code.
// A bed knows its columns and rows, which flowers are open, and which flower the bee is on.
function begin(columns, rows, first) {
  var open = [];
  for (var i = 0; i < columns * rows; i++) open.push(true);
  return { columns: columns, rows: rows, open: open, bee: first, outcome: 'under-way' };
}
function beside(bed, from, to) {
  return columnsApart(bed, from, to) + rowsApart(bed, from, to) === 1;
}
function step(bed, to) {
  return bed.open[to] && beside(bed, bed.bee, to);
}
function hop(bed, to) {
  var across = columnsApart(bed, bed.bee, to);
  var down = rowsApart(bed, bed.bee, to);
  var straight = (across === 2 && down === 0) || (across === 0 && down === 2);
  var between = (bed.bee + to) / 2;
  return straight && bed.open[to] && !bed.open[between];
}
function refused(bed, to) {
  return !step(bed, to) && !hop(bed, to);
}
function closes(bed) {
  var open = bed.open.slice();
  open[bed.bee] = false;
  return open;
}
function finished(bed) {
  return bed.open.filter(Boolean).length === 1;
}
function stuck(bed) {
  return !finished(bed) && reach(bed).length === 0;
}
function over(bed) {
  return bed.outcome === 'finished' || bed.outcome === 'stuck';
}
var CODE = { begin: begin, beside: beside, step: step, hop: hop, reach: refused, closes: closes, finished: finished, stuck: stuck, over: over };
function code(rule) { return Function.prototype.toString.call(CODE[rule]).replace(/\r/g, ''); }

// Small helpers around the rules.
function columnsApart(bed, a, b) { return Math.abs(a % bed.columns - b % bed.columns); }
function rowsApart(bed, a, b) { return Math.abs(Math.floor(a / bed.columns) - Math.floor(b / bed.columns)); }
function reach(bed) { var list = []; bed.open.forEach(function (o, i) { if (!refused(bed, i)) list.push(i); }); return list; }
function start(columns, rows, first) {
  if (columns < 3 || columns > 5 || rows < 3 || rows > 5) return { no: 'size' };
  if (!(first >= 0 && first < columns * rows)) return { no: 'bed' };
  return begin(columns, rows, first);
}
function judge(bed) { bed.outcome = finished(bed) ? 'finished' : stuck(bed) ? 'stuck' : 'under-way'; return bed; }
function move(bed, to) {
  if (over(bed)) return { no: 'over' };
  if (refused(bed, to)) return { no: 'reach' };
  return { how: step(bed, to) ? 'step' : 'hop', next: judge({ columns: bed.columns, rows: bed.rows, open: closes(bed), bee: to }) };
}
// Tries every outing on a square bed. round = true reads the hop rule the other way: past the edge and round to the far side.
function count(n, round) {
  var N = n * n, steps = [], hops = [], starts = [], seen = {}, positions = 0, inside = function (p, q) { return p >= 0 && q >= 0 && p < n && q < n; }, at = function (p, q) { return (q + n) % n * n + (p + n) % n; };
  for (var i = 0; i < N; i++) { steps.push([]); hops.push([]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var x = i % n, y = Math.floor(i / n); if (inside(x + d[0], y + d[1])) steps[i].push(at(x + d[0], y + d[1])); if (round || inside(x + 2 * d[0], y + 2 * d[1])) hops[i].push([at(x + d[0], y + d[1]), at(x + 2 * d[0], y + 2 * d[1])]); }); }
  function go(bee, open, left, r) {
    var key = open * N + bee; if (!seen[key]) { seen[key] = 1; positions++; }
    if (left === 1) { r.finished++; return; }
    var to = 0, k, after = open & ~(1 << bee);
    for (k = 0; k < steps[bee].length; k++) if (open >> steps[bee][k] & 1) to |= 1 << steps[bee][k];
    for (k = 0; k < hops[bee].length; k++) if (!(open >> hops[bee][k][0] & 1) && open >> hops[bee][k][1] & 1 && hops[bee][k][1] !== bee) to |= 1 << hops[bee][k][1];
    if (!to) { r.stuck++; return; }
    for (k = 0; k < N; k++) if (to >> k & 1) go(k, after, left - 1, r);
  }
  for (i = 0; i < N; i++) { var r = { finished: 0, stuck: 0 }; go(i, Math.pow(2, N) - 1, N, r); starts.push(r); }
  var f = starts.reduce(function (a, b) { return a + b.finished; }, 0), k = starts.reduce(function (a, b) { return a + b.stuck; }, 0);
  return { all: f + k, finished: f, stuck: k, positions: positions, starts: starts };
}
// The same count again, but by playing the very moves the game on the page uses.
function replay(n) {
  var r = { finished: 0, stuck: 0 };
  function go(s) { if (s.outcome !== 'under-way') { r[s.outcome]++; return; } reach(s).forEach(function (i) { go(move(s, i).next); }); }
  for (var i = 0; i < n * n; i++) go(start(n, n, i));
  r.all = r.finished + r.stuck; return r;
}
var api = { RULES: RULES, code: code, name: name, start: start, reach: reach, judge: judge, move: move, count: count, replay: replay };
if (typeof module !== 'undefined') module.exports = api; else root.Bee = api;
}(this));
