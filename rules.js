// A small copy of the Two Fighters rules, written by hand for the "Change the fight" part of demo.html.
// It is NOT Specforge's own rule player. Rule numbers and words are those of two-fighters-documents.html.
(function (root) {
'use strict';
var RULES = {
  3: 'You attack on your own turn.',
  4: 'An Incapacitated fighter cannot attack.',
  5: 'With Advantage, the higher of two dice counts. With Disadvantage, the lower.',
  6: 'If both apply, neither counts: one die.',
  7: 'A Poisoned attacker has Disadvantage.',
  8: 'A Prone attacker has Disadvantage.',
  9: 'Against a Prone target: Advantage within 5 feet, Disadvantage from further off.',
  10: 'Attacks against a Restrained fighter have Advantage. Their own have Disadvantage.',
  11: 'Attacks against an Unconscious target have Advantage.',
  12: 'Attacks against a fighter who took the Dodge action have Disadvantage. Lost if they are Restrained or Incapacitated.',
  13: 'It hits if the die plus the attack bonus reaches the Armor Class. Equal is enough.',
  14: 'A 20 on the die always hits, and is a Critical Hit.',
  15: 'A 1 on the die always misses.',
  16: 'Any hit on an Unconscious target from within 5 feet is a Critical Hit.',
  17: 'Damage is the damage die plus the damage bonus.',
  18: 'On a Critical Hit the damage dice are rolled twice. The bonus is added once.',
  19: 'Resistance halves the damage, rounding down.',
  20: 'Vulnerability doubles the damage.',
  22: 'Damage is taken off the Hit Points, which never go below 0.',
  23: 'A monster dies at 0 Hit Points.'
};
// Without these there would be no answer at all, so the page does not offer to switch them off.
var FIXED = [5, 6, 13, 17, 22, 23];
var START = { myTurn: true, ashOut: false, poisoned: false, ashProne: false, ashHeld: false, dodge: true, held: false, prone: false, far: false, out: false,
  d1: 20, d2: 1, m1: 5, m2: 2, bonus: 5, armour: 13, dbonus: 3, hp: 11, resist: false, weak: false };

function play(s, off) {
  off = off || {};
  var on = function (n) { return !off[n]; }, steps = [], used = [];
  function step(title, says, rules, more) { rules.forEach(function (r) { if (used.indexOf(r) < 0) used.push(r); }); var o = { title: title, says: says, rules: rules }; for (var k in more) o[k] = more[k]; steps.push(o); }
  function end(stamp, kind, hp) { return { steps: steps, used: used, stamp: stamp, kind: kind, hp: hp, key: stamp + '/' + hp }; }

  if (!s.myTurn && on(3)) { step('May Ash attack?', 'It is Brute’s turn, so Ash may not.', [3], { stamp: 'Not allowed' }); return end('Not allowed', 'refused', s.hp); }
  if (s.ashOut && on(4)) { step('May Ash attack?', 'Ash is Unconscious, so Ash may not.', [4], { stamp: 'Not allowed' }); return end('Not allowed', 'refused', s.hp); }
  step('May Ash attack?', s.myTurn && !s.ashOut ? 'It is Ash’s turn, and Ash is able to act. Yes.' : 'The rule that would say no is switched off. Yes.', []);

  var up = [], down = [], from = [];
  function reason(list, rule, text) { if (on(rule)) { list.push(text); from.push(rule); } }
  if (s.poisoned) reason(down, 7, 'Ash is Poisoned');
  if (s.ashProne) reason(down, 8, 'Ash is Prone');
  if (s.ashHeld) reason(down, 10, 'Ash is Restrained');
  if (s.prone) reason(s.far ? down : up, 9, s.far ? 'Brute is Prone and far away' : 'Brute is Prone and close');
  if (s.held) reason(up, 10, 'Brute is Restrained');
  if (s.out) reason(up, 11, 'Brute is Unconscious');
  var lost = s.dodge && (s.held || s.out);
  if (s.dodge && !lost) reason(down, 12, 'Brute took the Dodge action');
  var say = [];
  if (up.length) say.push('For Ash: ' + up.join(', ') + '.');
  if (down.length) say.push('Against Ash: ' + down.join(', ') + '.');
  if (lost && on(12)) { say.push('Brute’s Dodge is lost.'); from.push(12); }
  step('Is anything helping or hurting?', say.length ? say.join(' ') : s.dodge && !lost && !on(12) ? 'Brute took the Dodge action, but the rule for it is switched off.' : 'Nothing helps or hurts this attack.', from.filter(function (r, i) { return from.indexOf(r) === i; }));

  var two = !!up.length !== !!down.length, pick = 0;
  if (two && up.length) pick = s.d2 > s.d1 ? 1 : 0;
  if (two && down.length) pick = s.d2 < s.d1 ? 1 : 0;
  var die = pick ? s.d2 : s.d1;
  step('Which die counts?', two ? (up.length ? 'Advantage: the higher die counts, the ' : 'Disadvantage: the lower die counts, the ') + die + '.'
    : up.length ? 'Advantage and Disadvantage cancel out. Only the first die is used, the ' + die + '.' : 'Only the first die is used, the ' + die + '.', two ? [5] : up.length ? [6] : [], { pick: pick, two: two });

  var sum = die + s.bonus, hit, crit = false, r, why;
  if (die === 20 && on(14)) { hit = crit = true; r = [14]; why = 'The die shows 20. That always hits, and is a Critical Hit.'; }
  else if (die === 1 && on(15)) { hit = false; r = [15]; why = 'The die shows 1. That always misses.'; }
  else { hit = sum >= s.armour; r = [13]; why = die + ' plus ' + s.bonus + ' is ' + sum + '. Brute’s Armor Class is ' + s.armour + '. ' + (hit ? 'That is enough.' : 'That is not enough.'); }
  if (hit && !crit && s.out && !s.far && on(16)) { crit = true; r.push(16); why += ' Brute is Unconscious and close, so it is a Critical Hit.'; }
  var stamp = crit ? 'Critical Hit' : hit ? 'It hits' : 'It misses';
  step('Does it hit?', why, r, { pick: pick, two: two, stamp: stamp });
  if (!hit) { var m = end(stamp, 'miss', s.hp); m.die = die; m.pick = pick; m.two = two; return m; }

  var twice = crit && on(18), raw = Math.max(0, s.m1 + (twice ? s.m2 : 0) + s.dbonus), dealt = raw, dr = [17], txt = 'Damage: ' + s.m1 + (twice ? ' plus ' + s.m2 : '') + ' plus ' + s.dbonus + ' is ' + raw + '.';
  if (twice) dr.push(18);
  if (s.resist && on(19)) { dealt = Math.floor(dealt / 2); dr.push(19); txt += ' Halved, that is ' + dealt + '.'; }
  if (s.weak && on(20)) { dealt = dealt * 2; dr.push(20); txt += ' Doubled, that is ' + dealt + '.'; }
  step('How much damage?', txt, dr, { pick: pick, two: two, stamp: stamp, damage: true, twice: twice });
  var left = Math.max(0, s.hp - dealt);
  step('What is left?', 'Brute goes from ' + s.hp + ' Hit Points to ' + left + '.' + (left ? '' : ' Brute is a monster here, so Brute is dead.'), left ? [22] : [22, 23], { pick: pick, two: two, stamp: stamp, damage: true, twice: twice, hp: left });
  var o = end(stamp, crit ? 'crit' : 'land', left); o.die = die; o.dealt = dealt; o.pick = pick; o.two = two; return o;
}

// For each used rule that can be switched off: does the answer change without it?
function without(s, off) {
  var now = play(s, off), list = [];
  now.used.forEach(function (n) {
    if (FIXED.indexOf(n) >= 0) return;
    var o = {}; for (var k in off || {}) o[k] = off[k]; o[n] = true;
    var then = play(s, o); if (then.key !== now.key) list.push({ rule: n, then: then });
  });
  return list;
}

// Known cases of the answer key that this part can play. Each: number, what to set, what must come out.
var CALM = { dodge: false, d1: 10, d2: 10 };
var KNOWN = [
  [3, { ashOut: true }, { stamp: 'Not allowed' }], [4, { d1: 8 }, { stamp: 'It hits' }], [5, { d1: 7 }, { stamp: 'It misses', die: 7 }],
  [6, { armour: 5, d1: 1 }, { stamp: 'It misses' }], [7, { armour: 30, d1: 20 }, { stamp: 'Critical Hit' }],
  [8, { held: true, d1: 3, d2: 20 }, { stamp: 'Critical Hit', die: 20 }], [9, { poisoned: true, d1: 18, d2: 3 }, { stamp: 'It misses', die: 3 }],
  [10, { poisoned: true, held: true, prone: true, d1: 20 }, { stamp: 'Critical Hit', two: false }], [11, { prone: true, far: true, d1: 20, d2: 1 }, { stamp: 'It misses', die: 1 }],
  [12, { dodge: true, d1: 20, d2: 1 }, { stamp: 'It misses', die: 1 }], [13, { dodge: true, held: true, d1: 2, d2: 20 }, { stamp: 'Critical Hit', die: 20 }],
  [14, { out: true, d1: 6, d2: 9 }, { stamp: 'Critical Hit', die: 9 }], [15, { m1: 5 }, { hp: 3, dealt: 8 }], [16, { d1: 20, m1: 5, m2: 2 }, { hp: 1, dealt: 10 }],
  [17, { m1: 6, resist: true }, { hp: 7, dealt: 4 }], [19, { hp: 3, m1: 5 }, { hp: 0 }],
  [28, { poisoned: true, d1: 18, d2: 3 }, { die: 3 }], [28, { held: true, d1: 18, d2: 3 }, { die: 18 }]
];
function merge(a, b, c) { var o = {}; [a, b, c].forEach(function (x) { for (var k in x) o[k] = x[k]; }); return o; }
function check() {
  var seen = {}, right = 0, all = 0;
  KNOWN.forEach(function (k) { var got = play(merge(START, CALM, k[1])), ok = Object.keys(k[2]).every(function (f) { return got[f] === k[2][f]; }); seen[k[0]] = seen[k[0]] === false ? false : ok; });
  Object.keys(seen).forEach(function (n) { all++; if (seen[n]) right++; });
  return { right: right, all: all };
}
var api = { RULES: RULES, FIXED: FIXED, START: START, play: play, without: without, check: check, merge: merge };
if (typeof module !== 'undefined') module.exports = api; else root.TwoFighters = api;
}(this));
