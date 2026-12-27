// A small copy of the Two Fighters rules, written by hand for the "Change the fight" part of demo.html.
// Each rule is one function with its number. The pages show these same functions as text, straight from the running code.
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
// The rules themselves. Each looks only at the fight, and at what the rules before it worked out.
function rule3_yourTurn(fight) {
  return fight.attackersTurn ? 'allowed' : 'not allowed';
}
function rule4_incapacitated(fight) {
  return fight.ashUnconscious ? 'not allowed' : 'allowed';
}
function rule5_twoDice(fight, helped) {
  var a = fight.firstDie, b = fight.secondDie;
  if (helped === 'Advantage') return Math.max(a, b);
  if (helped === 'Disadvantage') return Math.min(a, b);
}
function rule6_cancelOut(advantage, disadvantage) {
  if (advantage && disadvantage) return 'neither';
  if (advantage) return 'Advantage';
  if (disadvantage) return 'Disadvantage';
  return 'neither';
}
function rule7_poisoned(fight) {
  if (fight.ashPoisoned) return ['Disadvantage'];
  return [];
}
function rule8_proneAttacker(fight) {
  if (fight.ashProne) return ['Disadvantage'];
  return [];
}
function rule9_proneTarget(fight) {
  if (!fight.bruteProne) return [];
  return fight.farAway ? ['Disadvantage'] : ['Advantage'];
}
function rule10_restrained(fight) {
  var gives = [];
  if (fight.bruteRestrained) gives.push('Advantage');
  if (fight.ashRestrained) gives.push('Disadvantage');
  return gives;
}
function rule11_unconsciousTarget(fight) {
  if (fight.bruteUnconscious) return ['Advantage'];
  return [];
}
function rule12_dodge(fight) {
  if (!fight.bruteDodging) return [];
  if (fight.bruteRestrained) return ['the Dodge is lost'];
  if (fight.bruteUnconscious) return ['the Dodge is lost'];
  return ['Disadvantage'];
}
function rule13_reachesArmorClass(fight, die) {
  return die + fight.attackBonus >= fight.armorClass;
}
function rule14_twentyHits(die) {
  if (die === 20) return 'Critical Hit';
}
function rule15_oneMisses(die) {
  if (die === 1) return 'miss';
}
function rule16_unconsciousAndClose(fight, hits) {
  var close = !fight.farAway;
  if (hits && fight.bruteUnconscious && close) {
    return 'Critical Hit';
  }
}
function rule17_damage(fight, dice) {
  return Math.max(0, dice + fight.damageBonus);
}
function rule18_criticalDice(fight) {
  return fight.damageDie + fight.secondDamageDie;
}
function rule19_resistance(fight, damage) {
  if (fight.bruteResistant) return Math.floor(damage / 2);
  return damage;
}
function rule20_vulnerability(fight, damage) {
  if (fight.bruteVulnerable) return damage * 2;
  return damage;
}
function rule22_hitPoints(fight, damage) {
  return Math.max(0, fight.hitPoints - damage);
}
function rule23_monsterDies(hitPointsLeft) {
  return hitPointsLeft === 0 ? 'dead' : 'alive';
}
var CODE = { 3: rule3_yourTurn, 4: rule4_incapacitated, 5: rule5_twoDice, 6: rule6_cancelOut, 7: rule7_poisoned, 8: rule8_proneAttacker, 9: rule9_proneTarget,
  10: rule10_restrained, 11: rule11_unconsciousTarget, 12: rule12_dodge, 13: rule13_reachesArmorClass, 14: rule14_twentyHits, 15: rule15_oneMisses,
  16: rule16_unconsciousAndClose, 17: rule17_damage, 18: rule18_criticalDice, 19: rule19_resistance, 20: rule20_vulnerability, 22: rule22_hitPoints, 23: rule23_monsterDies };
// The text of a rule, taken from the function that runs.
function code(n) { return CODE[n] ? Function.prototype.toString.call(CODE[n]).replace(/\r/g, '') : ''; }

// Without these there would be no answer at all, so the page does not offer to switch them off.
var FIXED = [5, 6, 13, 17, 22, 23];
var START = { attackersTurn: true, ashUnconscious: false, ashPoisoned: false, ashProne: false, ashRestrained: false, bruteDodging: true, bruteRestrained: false, bruteProne: false, farAway: false, bruteUnconscious: false,
  firstDie: 20, secondDie: 1, damageDie: 5, secondDamageDie: 2, attackBonus: 5, armorClass: 13, damageBonus: 3, hitPoints: 11, bruteResistant: false, bruteVulnerable: false };

// Asks the rules in order, and writes down in words what each one said. `off` holds the rules that are switched off.
function play(s, off) {
  off = off || {};
  var on = function (n) { return !off[n]; }, steps = [], used = [];
  function step(title, says, rules, more) { rules.forEach(function (r) { if (used.indexOf(r) < 0) used.push(r); }); var o = { title: title, says: says, rules: rules }; for (var k in more) o[k] = more[k]; steps.push(o); }
  function end(stamp, kind, hp) { return { steps: steps, used: used, stamp: stamp, kind: kind, hp: hp, key: stamp + '/' + hp }; }

  if (on(3) && rule3_yourTurn(s) === 'not allowed') { step('May Ash attack?', 'It is Brute’s turn, so Ash may not.', [3], { stamp: 'Not allowed' }); return end('Not allowed', 'refused', s.hitPoints); }
  if (on(4) && rule4_incapacitated(s) === 'not allowed') { step('May Ash attack?', 'Ash is Unconscious, so Ash may not.', [4], { stamp: 'Not allowed' }); return end('Not allowed', 'refused', s.hitPoints); }
  step('May Ash attack?', rule3_yourTurn(s) === 'allowed' && rule4_incapacitated(s) === 'allowed' ? 'It is Ash’s turn, and Ash is able to act. Yes.' : 'The rule that would say no is switched off. Yes.', []);

  var up = [], down = [], from = [];
  function ask(n, text, only) {
    if (!on(n)) return;
    CODE[n](s).forEach(function (gives) {
      if (gives === 'the Dodge is lost' || (only && gives !== only)) return;
      (gives === 'Advantage' ? up : down).push(text); from.push(n);
    });
  }
  ask(7, 'Ash is Poisoned');
  ask(8, 'Ash is Prone');
  ask(10, 'Ash is Restrained', 'Disadvantage');
  ask(9, s.farAway ? 'Brute is Prone and far away' : 'Brute is Prone and close');
  ask(10, 'Brute is Restrained', 'Advantage');
  ask(11, 'Brute is Unconscious');
  ask(12, 'Brute took the Dodge action');
  var dodge = rule12_dodge(s)[0], say = [];
  if (up.length) say.push('For Ash: ' + up.join(', ') + '.');
  if (down.length) say.push('Against Ash: ' + down.join(', ') + '.');
  if (dodge === 'the Dodge is lost' && on(12)) { say.push('Brute’s Dodge is lost.'); from.push(12); }
  step('Is anything helping or hurting?', say.length ? say.join(' ') : dodge === 'Disadvantage' && !on(12) ? 'Brute took the Dodge action, but the rule for it is switched off.' : 'Nothing helps or hurts this attack.', from.filter(function (r, i) { return from.indexOf(r) === i; }));

  var helped = rule6_cancelOut(up.length > 0, down.length > 0), two = helped !== 'neither';
  var die = two ? rule5_twoDice(s, helped) : s.firstDie, pick = die === s.firstDie ? 0 : 1;
  step('Which die counts?', two ? (up.length ? 'Advantage: the higher die counts, the ' : 'Disadvantage: the lower die counts, the ') + die + '.'
    : up.length ? 'Advantage and Disadvantage cancel out. Only the first die is used, the ' + die + '.' : 'Only the first die is used, the ' + die + '.', two ? [5] : up.length ? [6] : [], { pick: pick, two: two });

  var hit, crit = false, r, why;
  if (on(14) && rule14_twentyHits(die) === 'Critical Hit') { hit = crit = true; r = [14]; why = 'The die shows 20. That always hits, and is a Critical Hit.'; }
  else if (on(15) && rule15_oneMisses(die) === 'miss') { hit = false; r = [15]; why = 'The die shows 1. That always misses.'; }
  else { hit = rule13_reachesArmorClass(s, die); r = [13]; why = die + ' plus ' + s.attackBonus + ' is ' + (die + s.attackBonus) + '. Brute’s Armor Class is ' + s.armorClass + '. ' + (hit ? 'That is enough.' : 'That is not enough.'); }
  if (!crit && on(16) && rule16_unconsciousAndClose(s, hit) === 'Critical Hit') { crit = true; r.push(16); why += ' Brute is Unconscious and close, so it is a Critical Hit.'; }
  var stamp = crit ? 'Critical Hit' : hit ? 'It hits' : 'It misses';
  step('Does it hit?', why, r, { pick: pick, two: two, stamp: stamp });
  if (!hit) { var m = end(stamp, 'miss', s.hitPoints); m.die = die; m.pick = pick; m.two = two; return m; }

  var twice = crit && on(18), raw = rule17_damage(s, twice ? rule18_criticalDice(s) : s.damageDie), dealt = raw, dr = [17], txt = 'Damage: ' + s.damageDie + (twice ? ' plus ' + s.secondDamageDie : '') + ' plus ' + s.damageBonus + ' is ' + raw + '.';
  if (twice) dr.push(18);
  if (s.bruteResistant && on(19)) { dealt = rule19_resistance(s, dealt); dr.push(19); txt += ' Halved, that is ' + dealt + '.'; }
  if (s.bruteVulnerable && on(20)) { dealt = rule20_vulnerability(s, dealt); dr.push(20); txt += ' Doubled, that is ' + dealt + '.'; }
  step('How much damage?', txt, dr, { pick: pick, two: two, stamp: stamp, damage: true, twice: twice });
  var left = rule22_hitPoints(s, dealt), dead = rule23_monsterDies(left) === 'dead';
  step('What is left?', 'Brute goes from ' + s.hitPoints + ' Hit Points to ' + left + '.' + (dead ? ' Brute is a monster here, so Brute is dead.' : ''), dead ? [22, 23] : [22], { pick: pick, two: two, stamp: stamp, damage: true, twice: twice, hp: left });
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
var CALM = { bruteDodging: false, firstDie: 10, secondDie: 10 };
var KNOWN = [
  [3, { ashUnconscious: true }, { stamp: 'Not allowed' }], [4, { firstDie: 8 }, { stamp: 'It hits' }], [5, { firstDie: 7 }, { stamp: 'It misses', die: 7 }],
  [6, { armorClass: 5, firstDie: 1 }, { stamp: 'It misses' }], [7, { armorClass: 30, firstDie: 20 }, { stamp: 'Critical Hit' }],
  [8, { bruteRestrained: true, firstDie: 3, secondDie: 20 }, { stamp: 'Critical Hit', die: 20 }], [9, { ashPoisoned: true, firstDie: 18, secondDie: 3 }, { stamp: 'It misses', die: 3 }],
  [10, { ashPoisoned: true, bruteRestrained: true, bruteProne: true, firstDie: 20 }, { stamp: 'Critical Hit', two: false }], [11, { bruteProne: true, farAway: true, firstDie: 20, secondDie: 1 }, { stamp: 'It misses', die: 1 }],
  [12, { bruteDodging: true, firstDie: 20, secondDie: 1 }, { stamp: 'It misses', die: 1 }], [13, { bruteDodging: true, bruteRestrained: true, firstDie: 2, secondDie: 20 }, { stamp: 'Critical Hit', die: 20 }],
  [14, { bruteUnconscious: true, firstDie: 6, secondDie: 9 }, { stamp: 'Critical Hit', die: 9 }], [15, { damageDie: 5 }, { hp: 3, dealt: 8 }], [16, { firstDie: 20, damageDie: 5, secondDamageDie: 2 }, { hp: 1, dealt: 10 }],
  [17, { damageDie: 6, bruteResistant: true }, { hp: 7, dealt: 4 }], [19, { hitPoints: 3, damageDie: 5 }, { hp: 0 }],
  [28, { ashPoisoned: true, firstDie: 18, secondDie: 3 }, { die: 3 }], [28, { bruteRestrained: true, firstDie: 18, secondDie: 3 }, { die: 18 }]
];
function merge(a, b, c) { var o = {}; [a, b, c].forEach(function (x) { for (var k in x) o[k] = x[k]; }); return o; }
function check() {
  var seen = {}, right = 0, all = 0;
  KNOWN.forEach(function (k) { var got = play(merge(START, CALM, k[1])), ok = Object.keys(k[2]).every(function (f) { return got[f] === k[2][f]; }); seen[k[0]] = seen[k[0]] === false ? false : ok; });
  Object.keys(seen).forEach(function (n) { all++; if (seen[n]) right++; });
  return { right: right, all: all };
}
// Tactics Fighters reads this file too, by shorter names. These two only translate the names; the rules above do all the work.
var SHORT = { myTurn: 'attackersTurn', ashOut: 'ashUnconscious', poisoned: 'ashPoisoned', ashProne: 'ashProne', ashHeld: 'ashRestrained', dodge: 'bruteDodging', held: 'bruteRestrained', prone: 'bruteProne', far: 'farAway', out: 'bruteUnconscious',
  d1: 'firstDie', d2: 'secondDie', m1: 'damageDie', m2: 'secondDamageDie', bonus: 'attackBonus', armour: 'armorClass', dbonus: 'damageBonus', hp: 'hitPoints', resist: 'bruteResistant', weak: 'bruteVulnerable' };
var shortStart = {}; Object.keys(SHORT).forEach(function (k) { shortStart[k] = START[SHORT[k]]; });
function playShort(s, off) { var o = {}; Object.keys(SHORT).forEach(function (k) { o[SHORT[k]] = s[k]; }); return play(o, off); }

var api = { RULES: RULES, code: code, FIXED: FIXED, FIGHT: START, turn: play, START: shortStart, play: playShort, without: without, check: check, merge: merge };
if (typeof module !== 'undefined') module.exports = api; else root.TwoFighters = api;
}(this));
