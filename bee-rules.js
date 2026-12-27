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
function name(cols, i) { return 'abcde'.charAt(i % cols) + (Math.floor(i / cols) + 1); }
function begin(cols, rows, at) {
  if (cols < 3 || cols > 5 || rows < 3 || rows > 5) return { no: 'size' };
  if (!(at >= 0 && at < cols * rows)) return { no: 'bed' };
  var open = []; for (var i = 0; i < cols * rows; i++) open.push(true);
  return { cols: cols, rows: rows, open: open, bee: at, outcome: 'under-way' };
}
// How the bee could get from one flower to another now: 'step', 'hop' or ''.
function way(s, to) {
  var c = s.cols, x = s.bee % c, y = Math.floor(s.bee / c), u = to % c, v = Math.floor(to / c), dx = Math.abs(x - u), dy = Math.abs(y - v);
  if (!s.open[to] || to === s.bee) return '';
  if (dx + dy === 1) return 'step';
  if ((dx === 2 && dy === 0) || (dx === 0 && dy === 2)) return s.open[(y + v) / 2 * c + (x + u) / 2] ? '' : 'hop';
  return '';
}
function reach(s) { var l = []; if (s.outcome === 'under-way') s.open.forEach(function (o, i) { if (way(s, i)) l.push(i); }); return l; }
function judge(s) {
  var left = s.open.filter(Boolean).length; s.outcome = 'under-way';
  s.outcome = left === 1 ? 'finished' : reach(s).length ? 'under-way' : 'stuck'; return s;
}
function move(s, to) {
  if (s.outcome !== 'under-way') return { no: 'over' };
  var how = way(s, to); if (!how) return { no: 'reach' };
  var open = s.open.slice(); open[s.bee] = false;
  return { how: how, next: judge({ cols: s.cols, rows: s.rows, open: open, bee: to }) };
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
  for (var i = 0; i < n * n; i++) go(begin(n, n, i));
  r.all = r.finished + r.stuck; return r;
}
var api = { RULES: RULES, name: name, begin: begin, way: way, reach: reach, judge: judge, move: move, count: count, replay: replay };
if (typeof module !== 'undefined') module.exports = api; else root.Bee = api;
}(this));
