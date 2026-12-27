// Driftwood Dam: the rules, written by hand in plain JavaScript for driftwood-dam.html.
//
// THE DESIGN, IN ONE PARAGRAPH. Driftwood drifts down a narrow stream, 6 cells wide and 12 rows high, one piece at
// a time. There are six pieces, of two or three squares, and some hold together only at a corner. The player slides
// and turns each piece until it settles. A row that is full from bank to bank is packed: it does not vanish, it stays
// as finished dam, and the stream above it is shallower from then on. Each packed row also earns the beaver one lump
// of mud, which goes into the lowest gap sealed underneath. The aim is to build up to a marked line with almost no
// gaps left, not to keep going for ever.
//
// The page runs the game from the functions below, and shows their own text beside each sentence. There is no other copy.
// Columns are counted from the left bank, from 1. Rows are counted from the bed of the stream, from 1.
// In a picture: # is wood, o is mud, * is the drifting piece, . is an empty cell. The top row comes first.
(function (root) {
'use strict';

// ---------- The rules ----------

function theStream() {
  return { wide: 6, high: 12, line: 6, gapsAllowed: 2, enterAt: 3 };
}

function thePieces() {
  return [
    { name: 'short log',    shape: ['##'] },
    { name: 'long log',     shape: ['###'] },
    { name: 'bent twig',    shape: ['##', '#.'] },
    { name: 'slant twig',   shape: ['#.', '.#'] },
    { name: 'forked twig',  shape: ['#.#', '.#.'] },
    { name: 'crooked twig', shape: ['##.', '..#'] }
  ];
}

function nextPiece(g) {
  if (g.fixed) return g.fixed.shift() || 0; // a worked case names its own pieces
  g.number = (g.number * 16807) % 2147483647;
  because(g, 3, 'The next number is ' + g.number + '.');
  return g.number % 6 + 1;
}

function enter(g) {
  const kind = nextPiece(g);
  if (!kind) return; // a worked case has run out of pieces
  const piece = { kind: kind, squares: squaresOf(kind), col: g.enterAt, row: g.high };
  if (whatStops(g, piece)) return jam(g, piece);
  g.piece = piece;
  because(g, 4, 'A ' + nameOf(kind) + ' entered.');
}

function whatStops(g, piece) {
  for (const cell of cellsOf(piece)) {
    if (cell.col < 1 || cell.col > g.wide) return 'the bank';
    if (cell.row < 1) return 'the bed';
    if (g.stream[cell.row][cell.col] !== '.') return 'the dam';
  }
  return ''; // nothing stops it, so it fits
}

function slide(g, by) {
  const there = { ...g.piece, col: g.piece.col + by };
  const stop = whatStops(g, there);
  if (stop) return refuse(g, 6, 'It cannot slide that way: ' + stop + ' is there (rule 5).');
  g.piece = there;
  because(g, 6, 'It slid one cell ' + (by < 0 ? 'left.' : 'right.'));
}

function turn(g) {
  const tall = Math.max(...g.piece.squares.map(s => s.down));
  const turned = g.piece.squares.map(s => ({ right: tall - s.down, down: s.right }));
  const there = { ...g.piece, squares: turned };
  const stop = whatStops(g, there);
  if (stop) return refuse(g, 7, 'It cannot turn here: ' + stop + ' is in the way (rule 5).');
  g.piece = there;
  because(g, 7, 'It turned a quarter turn.');
}

function drift(g) {
  const there = { ...g.piece, row: g.piece.row - 1 };
  if (whatStops(g, there)) return false;
  g.piece = there;
  because(g, 8, 'It drifted down.');
  return true;
}

function settle(g) {
  const under = whatStops(g, { ...g.piece, row: g.piece.row - 1 });
  for (const cell of cellsOf(g.piece)) g.stream[cell.row][cell.col] = '#';
  g.placed.push(g.piece.kind);
  g.piece = null;
  because(g, 9, 'It rested on ' + under + ', so it settled.');
}

function dropAll(g) {
  because(g, 10, 'It was sent all the way down.');
  while (drift(g)) { /* keep drifting */ }
  settle(g);
}

function packRows(g) {
  for (let row = 1; row <= g.high; row++) {
    const full = !g.stream[row].includes('.');
    if (!full || g.packed.includes(row)) continue;
    g.packed.push(row);
    because(g, 11, 'Row ' + row + ' is packed.');
    addMud(g, row);
    row = 0; // look again, from the lowest row up
  }
}

function addMud(g, packedRow) {
  const gap = gapsUnder(g, packedRow)[0]; // lowest first, then leftmost
  if (!gap) return because(g, 12, 'No gap under row ' + packedRow + ', so no mud.');
  g.stream[gap.row][gap.col] = 'o';
  because(g, 12, 'Mud filled row ' + gap.row + ', column ' + gap.col + '.');
}

function finish(g) {
  const top = Math.max(0, ...g.packed);
  if (top < g.line) return false;
  const gaps = gapsUnder(g, top).length;
  const won = gaps <= g.gapsAllowed;
  end(g, 13, won, 'Row ' + top + ' is packed. Gaps left in the dam: ' + gaps + '.');
  return true;
}

function jam(g, piece) {
  end(g, 14, false, 'The ' + nameOf(piece.kind) + ' could not enter. The stream is jammed.');
}

function playOne(before, move) {
  const g = copyOf(before);
  if (g.over) return refuse(g, 15, 'The game is over.');
  if (move === 'left') slide(g, -1);
  if (move === 'right') slide(g, 1);
  if (move === 'turn') turn(g);
  if (move === 'tick' && !drift(g)) settle(g);
  if (move === 'all') dropAll(g);
  if (g.piece) return g; // still drifting
  because(g, 15, 'Settled: first the rows, then the end, then the next piece.');
  packRows(g);
  if (!finish(g)) enter(g);
  return g;
}

// ---------- The sentences, each beside its own function ----------

const RULES = [
  { code: theStream, title: 'The stream', says: 'The stream is 6 cells wide and 12 rows high. Rows are counted from the bed up, so row 1 is the lowest. The marked line is row 6.' },
  { code: thePieces, title: 'The pieces', says: 'There are six pieces. Each has two or three squares. The squares touch at a side or at a corner, and they always move together.' },
  { code: nextPiece, title: 'Which piece comes next', says: 'Only this is chance. Start from the seed. Each time, multiply the number by 16807 and keep the remainder after dividing by 2147483647. Then divide by 6: the remainder, plus one, is the piece.' },
  { code: enter, title: 'Where a piece enters', says: 'A piece enters the way it is drawn in rule 2. Its left edge is in column 3 and its top is in row 12.' },
  { code: whatStops, title: 'What fits', says: 'A piece fits when every square is inside the stream and on an empty cell. A piece is never put where it does not fit.' },
  { code: slide, title: 'Slide', says: 'The player may slide the piece one cell left or right. If it would not fit there, the slide is refused and nothing changes.' },
  { code: turn, title: 'Turn', says: 'A turn is a quarter turn, clockwise. The left edge and the top row of the piece stay where they were. If it would not fit, the turn is refused. It is never nudged sideways to make it fit.' },
  { code: drift, title: 'Drift', says: 'On each tick the piece drifts down one row, if it fits there. “Down one” is the same as a tick.' },
  { code: settle, title: 'Settle', says: 'If a tick comes and the piece cannot go down, it settles on that tick. Until that tick it may still slide or turn. Settled wood never moves again.' },
  { code: dropAll, title: 'All the way', says: '“All the way” lets the piece drift down as far as it can. It then settles at once, without waiting for a tick.' },
  { code: packRows, title: 'A packed row', says: 'A row with no empty cell is packed. It does not vanish: it stays, as finished dam. If two rows fill at once, the lowest is packed first, and gets its mud (rule 12). Then look again from the lowest row.' },
  { code: addMud, title: 'Mud', says: 'A gap is an empty cell under a packed row. Each time a row is packed, the beaver puts one lump of mud in the lowest gap under it. If two are as low, the left one. If there is no gap, there is no mud.' },
  { code: finish, title: 'The dam is finished', says: 'When row 6 or a higher row is packed, the game ends. With two gaps or fewer the dam holds, and you win. With more it leaks, and you lose.' },
  { code: jam, title: 'The stream is jammed', says: 'If a new piece does not fit where it enters, the game ends and you lose.' },
  { code: playOne, title: 'One thing at a time', says: 'Moves and ticks are taken one at a time, in the order they come. When a piece settles, rows are packed, then the end is checked, then the next piece enters, all on that tick. After the end, every move is refused.' }
];

// ---------- Small helpers: no rule is hidden here ----------

function because(g, rule, words) { g.why.push({ rule: rule, words: words }); }

function refuse(g, rule, words) { g.refused = { rule: rule, words: words }; return g; }

function end(g, rule, won, words) { g.over = { rule: rule, won: won, words: words }; because(g, rule, words); }

function nameOf(kind) { return thePieces()[kind - 1].name; }

function squaresOf(kind) {
  const squares = [];
  thePieces()[kind - 1].shape.forEach((line, down) => [...line].forEach((mark, right) => {
    if (mark === '#') squares.push({ right: right, down: down });
  }));
  return squares;
}

function cellsOf(piece) {
  return piece.squares.map(s => ({ col: piece.col + s.right, row: piece.row - s.down }));
}

function gapsUnder(g, row) {
  const gaps = [];
  for (let r = 1; r < row; r++) for (let c = 1; c <= g.wide; c++) if (g.stream[r][c] === '.') gaps.push({ row: r, col: c });
  return gaps;
}

function copyOf(g) {
  return { ...g, stream: g.stream.map(row => row.slice()), packed: g.packed.slice(), placed: g.placed.slice(),
    fixed: g.fixed && g.fixed.slice(), why: [], refused: null };
}

// stream[row][col], both counted from 1. Place 0 is not used.
function emptyGame(size) {
  const stream = [[]];
  for (let r = 1; r <= size.high; r++) stream.push(['bank', ...Array(size.wide).fill('.')]);
  return { ...size, stream: stream, piece: null, packed: [], placed: [], number: 0, fixed: null, why: [], refused: null, over: null };
}

function newGame(seed) {
  const g = emptyGame(theStream());
  g.number = seed;
  enter(g);
  return g;
}

const HELPERS = [because, refuse, end, nameOf, squaresOf, cellsOf, gapsUnder, copyOf, emptyGame, newGame];

// ---------- Pictures, for the worked cases ----------

function pictureOf(g) {
  const lines = [];
  const drifting = g.piece ? cellsOf(g.piece) : [];
  for (let r = g.high; r >= 1; r--) {
    let line = '';
    for (let c = 1; c <= g.wide; c++) line += drifting.some(d => d.col === c && d.row === r) ? '*' : g.stream[r][c];
    lines.push(line);
  }
  return lines;
}

// Reads a picture. The drifting piece is found by trying each piece, each way up, until its squares match the stars.
function gameFrom(picture, size) {
  const g = emptyGame({ ...theStream(), wide: picture[0].length, high: picture.length, line: 99, enterAt: 1, ...size });
  const stars = [];
  picture.forEach((line, i) => [...line].forEach((mark, c) => {
    if (mark === '*') stars.push({ col: c + 1, row: g.high - i }); else g.stream[g.high - i][c + 1] = mark;
  }));
  for (let r = 1; r <= g.high; r++) if (!g.stream[r].includes('.') && !stars.some(s => s.row === r)) g.packed.push(r);
  g.fixed = [];
  if (!stars.length) return g;
  const empty = emptyGame(g), key = cells => cells.map(c => c.col + ',' + c.row).sort().join(' ');
  for (let kind = 1; kind <= 6; kind++) {
    empty.piece = { kind: kind, squares: squaresOf(kind), col: Math.min(...stars.map(s => s.col)), row: Math.max(...stars.map(s => s.row)) };
    for (let t = 0; t < 4; t++) {
      if (key(cellsOf(empty.piece)) === key(stars)) { g.piece = empty.piece; return g; }
      const tall = Math.max(...empty.piece.squares.map(s => s.down));
      empty.piece = { ...empty.piece, squares: empty.piece.squares.map(s => ({ right: tall - s.down, down: s.right })) };
    }
  }
  throw new Error('This picture has no such piece');
}

// ---------- The worked cases ----------
// Each: the rule it is about, the stream before, the moves, the stream after. 'refused' and 'ends' name a rule.
// 'then' names the pieces that come next. Without it, no more pieces come.

const CASES = [
  { rule: 4, name: 'A piece enters at column 3, at the top', size: { enterAt: 3 }, then: [3], moves: ['all'],
    before: ['......', '......', '**....'], after: ['..**..', '..*...', '##....'] },
  { rule: 6, name: 'A slide to an empty cell', moves: ['right'],
    before: ['**..', '....', '....'], after: ['.**.', '....', '....'] },
  { rule: 6, name: 'A slide into the bank is refused', moves: ['left'], refused: 6,
    before: ['....', '**..', '....'], after: ['....', '**..', '....'] },
  { rule: 6, name: 'A slide into wood is refused', moves: ['right'], refused: 6,
    before: ['....', '**#.', '..#.'], after: ['....', '**#.', '..#.'] },
  { rule: 7, name: 'A turn keeps the left edge and the top row', moves: ['turn'],
    before: ['.***', '....', '....'], after: ['.*..', '.*..', '.*..'] },
  { rule: 7, name: 'A bent twig turned once', moves: ['turn'],
    before: ['.**.', '.*..', '....'], after: ['.**.', '..*.', '....'] },
  { rule: 7, name: 'A turn against the bank is refused, with no nudge', moves: ['turn'], refused: 7,
    before: ['...*', '...*', '...*'], after: ['...*', '...*', '...*'] },
  { rule: 7, name: 'A turn into the bed is refused', moves: ['turn'], refused: 7,
    before: ['....', '***.', '....'], after: ['....', '***.', '....'] },
  { rule: 8, name: 'One tick, one row down', moves: ['tick'],
    before: ['.*..', '..*.', '....'], after: ['....', '.*..', '..*.'] },
  { rule: 9, name: 'Landing is not settling: it may still slide', moves: ['tick', 'right'],
    before: ['**..', '....'], after: ['....', '.**.'] },
  { rule: 9, name: 'It settles on the next tick', moves: ['tick', 'tick'],
    before: ['**..', '....'], after: ['....', '##..'] },
  { rule: 9, name: 'Slid off the edge of a log, it drifts again', moves: ['right', 'tick'],
    before: ['**..', '#...', '#...'], after: ['....', '#**.', '#...'] },
  { rule: 10, name: 'All the way settles at once', moves: ['all'],
    before: ['*.*.', '.*..', '....', '....'], after: ['....', '....', '#.#.', '.#..'] },
  { rule: 11, name: 'A packed row stays', moves: ['all'],
    before: ['..**', '....', '##..'], after: ['....', '....', '####'] },
  { rule: 12, name: 'A packed row seals a gap, and mud fills it', moves: ['tick'],
    before: ['....', '**##', '#.##'], after: ['....', '####', '#o##'] },
  { rule: 12, name: 'Two gaps, one lump: the left one is filled', moves: ['tick'],
    before: ['....', '#***', '#..#', '#..#'], after: ['....', '####', '#..#', '#o.#'] },
  { rule: 11, name: 'Two rows fill at once: the lowest is first', moves: ['tick'],
    before: ['......', '#####*', '#..##*', '#####*', '#.####'], after: ['......', '######', '#o.###', '######', '#o####'] },
  { rule: 13, name: 'The line is packed with two gaps: the dam holds', size: { line: 3 }, moves: ['tick'], ends: 13, won: true,
    before: ['.....', '###**', '#..##', '#.###'], after: ['.....', '#####', '#..##', '#o###'] },
  { rule: 13, name: 'The line is packed with three gaps: the dam leaks', size: { line: 3 }, moves: ['tick'], ends: 13, won: false,
    before: ['.....', '###**', '#...#', '#.###'], after: ['.....', '#####', '#...#', '#o###'] },
  { rule: 14, name: 'A piece that cannot enter ends the game', then: [2], moves: ['tick'], ends: 14, won: false,
    before: ['.**.', '.#..', '.#..'], after: ['.##.', '.#..', '.#..'] },
  { rule: 15, name: 'A move after it settles is for the next piece', size: { enterAt: 1 }, then: [1], moves: ['tick', 'right'],
    before: ['....', '....', '**..'], after: ['.**.', '....', '##..'] },
  { rule: 15, name: 'After the end, a move is refused', size: { line: 1 }, then: [1], moves: ['tick', 'left'], ends: 13, won: true, refused: 15,
    before: ['....', '....', '##**'], after: ['....', '....', '####'] }
];

function runCase(c) {
  let g = gameFrom(c.before, c.size);
  g.fixed = (c.then || []).slice();
  for (const move of c.moves) g = playOne(g, move);
  const got = pictureOf(g);
  const right = got.join('/') === c.after.join('/') &&
    (g.refused ? g.refused.rule : 0) === (c.refused || 0) &&
    (g.over ? g.over.rule : 0) === (c.ends || 0) &&
    (!g.over || g.over.won === c.won);
  return { right: right, got: got, game: g };
}

// ---------- Every way to place three pieces, in a tiny stream ----------

const TINY = { wide: 4, high: 7, enterAt: 1, pieces: [3, 4, 2] };

// Method one: play it. From each position try every move of the game, with playOne, until every way has been seen.
function countByPlaying(tiny) {
  const first = emptyGame({ ...theStream(), wide: tiny.wide, high: tiny.high, enterAt: tiny.enterAt, line: 99 });
  first.fixed = tiny.pieces.slice();
  enter(first);
  const broken = [];
  let level = [first], positions = 0;
  while (level.length && level[0].piece) {
    const dams = new Map();
    for (const start of level) {
      const seen = new Set([pictureOf(start).join('/')]), todo = [start];
      while (todo.length) {
        const g = todo.pop();
        positions++;
        for (const move of ['left', 'right', 'turn', 'tick', 'all']) {
          const after = playOne(g, move);
          broken.push(...whatBroke(g, after));
          if (after.refused) continue;
          const key = pictureOf(after).join('/');
          if (after.placed.length > g.placed.length) { dams.set(key, after); continue; }
          if (!seen.has(key)) { seen.add(key); todo.push(after); }
        }
      }
    }
    level = [...dams.values()];
  }
  return { positions: positions, broken: broken, dams: level.map(g => pictureOf(g).join('/')).sort() };
}

// What must always hold, looked at from outside: only the picture before and the picture after are read.
function whatBroke(before, after) {
  const bad = [], was = pictureOf({ ...before, piece: null }), now = pictureOf({ ...after, piece: null });
  const squares = after.placed.reduce((sum, kind) => sum + squaresOf(kind).length, 0);
  if (now.length !== before.high || now.some(l => l.length !== before.wide || /[^.#o]/.test(l))) bad.push('wood outside the stream');
  if (after.piece && cellsOf(after.piece).some(c => !(now[after.high - c.row] || '')[c.col - 1] || now[after.high - c.row][c.col - 1] !== '.')) bad.push('a piece outside the stream or on top of wood');
  if (now.join('').split('#').length - 1 !== squares) bad.push('wood squares lost or added');
  if (was.some((l, i) => [...l].some((m, c) => m !== '.' && now[i][c] !== m))) bad.push('settled wood or mud moved');
  if (after.placed.length > before.placed.length) {
    const rests = now.some((l, i) => [...l].some((m, c) => m === '#' && was[i][c] === '.' && (i === now.length - 1 || was[i + 1][c] !== '.')));
    if (!rests) bad.push('a piece settled on nothing');
  }
  return bad;
}

// Method two: written separately, and it uses none of the functions above. The whole stream is one number, one bit
// for each cell. The ways up are written out by hand. It works down row by row instead of playing moves.
function countByBits(tiny) {
  const W = tiny.wide, H = tiny.high;
  const WAYS = { // [right, down] for each square, each quarter turn in order
    2: [[[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [0, 2]]],
    3: [[[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[1, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1]]],
    4: [[[0, 0], [1, 1]], [[1, 0], [0, 1]]]
  };
  const bits = (way, col, top) => { // 0 when any square is outside
    let mask = 0;
    for (const [right, down] of way) {
      if (col + right < 0 || col + right >= W || top - down < 0) return 0;
      mask |= 1 << ((top - down) * W + col + right);
    }
    return mask;
  };
  const wholeRow = (1 << W) - 1;
  let dams = new Map([['0,0', [0, 0]]]); // wood, mud
  for (const kind of tiny.pieces) {
    const ways = WAYS[kind], next = new Map();
    for (const [wood, mud] of dams.values()) {
      const taken = wood | mud, free = (w, c, t) => { const m = bits(ways[w], c, t); return m && !(m & taken) ? m : 0; };
      let here = new Set();
      if (free(0, tiny.enterAt - 1, H - 1)) here.add(tiny.enterAt - 1);
      else next.set('jam' + wood + ',' + mud, null);
      for (let top = H - 1; top >= 0 && here.size; top--) {
        const below = new Set();
        for (const spot of here) { // a Set also visits what is added while it is being read
          const w = Math.floor(spot / W), c = spot % W, t = (w + 1) % ways.length;
          if (c > 0 && free(w, c - 1, top)) here.add(spot - 1);
          if (c < W - 1 && free(w, c + 1, top)) here.add(spot + 1);
          if (free(t, c, top)) here.add(t * W + c);
          if (free(w, c, top - 1)) { below.add(spot); continue; }
          const newWood = wood | free(w, c, top);
          let newMud = mud, done = 0;
          for (let r = 0; r < H; r++) if ((taken >> r * W & wholeRow) === wholeRow) done |= 1 << r;
          for (let r = 0; r < H; r++) {
            const all = newWood | newMud;
            if (done >> r & 1 || (all >> r * W & wholeRow) !== wholeRow) continue;
            done |= 1 << r;
            const holes = ~all & ((1 << r * W) - 1);
            newMud |= holes & -holes; // the lowest bit is the lowest, leftmost gap
            r = -1;
          }
          next.set(newWood + ',' + newMud, [newWood, newMud]);
        }
        here = below;
      }
    }
    for (const [key, dam] of next) if (!dam) next.delete(key);
    dams = next;
  }
  return [...dams.values()].map(([wood, mud]) => {
    const lines = [];
    for (let r = H - 1; r >= 0; r--) {
      let line = '';
      for (let c = 0; c < W; c++) { const b = r * W + c; line += wood >> b & 1 ? '#' : mud >> b & 1 ? 'o' : '.'; }
      lines.push(line);
    }
    return lines.join('/');
  }).sort();
}

const api = { RULES, HELPERS, CASES, TINY, theStream, thePieces, squaresOf, cellsOf, gapsUnder, newGame, playOne, pictureOf, gameFrom, runCase, nameOf, countByPlaying, countByBits, whatBroke };
if (typeof module !== 'undefined') module.exports = api; else root.Dam = api;
}(this));
