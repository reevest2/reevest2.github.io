// The rules of Tactics Fighters, written by hand in plain JavaScript for tactics-fighters.html, 26 December 2026.
// The page shows these very functions beside their sentences, and the game runs from them. There is no other copy.
// Rules 1 to 24 are fighting rules: numbers and words of two-fighters-documents.html and rules.js.
// Rules 31 to 42 are board rules. Squares are numbered row by row from the top left, 0 to 35.
(function (root) {
'use strict';
const demo = typeof module !== 'undefined' ? require('./rules.js') : root.TwoFighters;
const SIZE = 6;
const FIGHTERS = {
  ash:   { name: 'Ash',   armour: 15, hitPoints: 20, attackBonus: 5, damageBonus: 3, speed: 3, initiative: 17, monster: false },
  brute: { name: 'Brute', armour: 13, hitPoints: 11, attackBonus: 6, damageBonus: 6, speed: 3, initiative: 12, monster: true }
};
const BOULDERS = ['e2', 'c3', 'd4', 'b5'], STARTS = { ash: 'a4', brute: 'f3' };

// Small helpers: which column, which row, and the name of a square.
function col(square) { return square % SIZE; }
function row(square) { return Math.floor(square / SIZE); }
function nameOf(square) { return 'abcdef'.charAt(col(square)) + (row(square) + 1); }
function squareOf(name) {
  const x = 'abcdef'.indexOf(name.charAt(0)), y = Number(name.slice(1)) - 1;
  return x >= 0 && y >= 0 && y < SIZE ? y * SIZE + x : -1;
}

/* ---------- the fighting rules ---------- */
function rule1_goesFirst(ash, brute) {
  return ash.initiative > brute.initiative ? 'ash' : 'brute';
}
function rule2_goesNext(lastTurn) {
  return lastTurn === 'ash' ? 'brute' : 'ash';
}
function rule3_ownTurn(attack) {
  return attack.ownTurn;
}
function rule4_canAct(attack) {
  return !attack.attacker.unconscious;
}
function rule5_whichDie(way, first, second) {
  if (way === 'advantage') return Math.max(first, second);
  if (way === 'disadvantage') return Math.min(first, second);
  return first;
}
function rule6_cancelOut(helps, hurts) {
  if (helps && hurts) return 'neither';
  return helps ? 'advantage' : hurts ? 'disadvantage' : 'neither';
}
function rule7_poisoned(attack) {
  return { hurts: attack.attacker.poisoned };
}
function rule8_proneAttacker(attack) {
  return { hurts: attack.attacker.prone };
}
function rule9_proneTarget(attack) {
  return { helps: attack.target.prone && attack.close, hurts: attack.target.prone && !attack.close };
}
function rule10_restrained(attack) {
  return { helps: attack.target.restrained, hurts: attack.attacker.restrained };
}
function rule11_unconscious(attack) {
  return { helps: attack.target.unconscious };
}
function rule12_dodge(attack) {
  const lost = attack.target.restrained || attack.target.unconscious;
  return { hurts: attack.target.dodging && !lost };
}
function rule13_reachesArmour(die, attackBonus, armour) {
  return die + attackBonus >= armour;
}
function rule14_twenty(die) {
  return die === 20;
}
function rule15_one(die) {
  return die === 1;
}
function rule16_unconsciousCritical(attack) {
  return attack.target.unconscious && attack.close;
}
function rule17_damage(dice, damageBonus) {
  return Math.max(0, dice + damageBonus);
}
function rule18_criticalDice(critical, first, second) {
  return critical ? first + second : first;
}
function rule19_resistance(attack, damage) {
  return attack.target.resistant ? Math.floor(damage / 2) : damage;
}
function rule20_vulnerability(attack, damage) {
  return attack.target.vulnerable ? damage * 2 : damage;
}
function rule22_hitPoints(before, damage) {
  return Math.max(0, before - damage);
}
function rule23_monsterDies(fighter, hitPoints) {
  return fighter.monster && hitPoints === 0;
}
function rule24_characterFalls(fighter, hitPoints) {
  return !fighter.monster && hitPoints === 0;
}

/* ---------- the board rules ---------- */
function rule31_freeSquare(fight, square) {
  if (square < 0 || square >= SIZE * SIZE) return false;
  if (fight.boulders.includes(square)) return false;
  return fight.ash.at !== square && fight.brute.at !== square;
}
function rule32_distance(from, to) {
  const across = Math.abs(col(from) - col(to));
  const down = Math.abs(row(from) - row(to));
  return Math.max(across, down);
}
function rule33_canStep(boulders, from, to) {
  if (rule(32)(from, to) !== 1) return false;
  const cornerA = row(from) * SIZE + col(to);
  const cornerB = row(to) * SIZE + col(from);
  return !boulders.includes(cornerA) && !boulders.includes(cornerB);
}
function rule34_withinSpeed(movementLeft, squares) {
  return squares <= movementLeft;
}
function rule35_ways(start, squares, canStep, isAttacked) {
  const best = { [start]: { steps: 0, attacks: 0, path: [] } }, look = [start];
  const order = (way) => [way.steps, way.attacks].concat(way.path).map((n) => String(n).padStart(3, '0')).join();
  while (look.length) {
    const from = look.shift(), so = best[from];
    squares.filter((to) => canStep(from, to)).forEach((to) => {
      const attacks = so.attacks || (isAttacked(from, to) ? 1 : 0);
      const way = { steps: so.steps + 1, attacks: attacks, path: so.path.concat(to) };
      if (!best[to] || order(way) < order(best[to])) { best[to] = way; look.push(to); }
    });
  }
  return best;
}
function rule36_inReach(distance) {
  return distance * 5 <= 5;
}
function rule37_leavesReach(enemy, from, to) {
  const before = rule(36)(rule(32)(enemy.at, from));
  const after = rule(36)(rule(32)(enemy.at, to));
  return before && !after && enemy.reactions > 0;
}
function rule38_alwaysAttacks(enemy) {
  return enemy.hitPoints > 0;
}
function rule39_coverBonus(covered) {
  return covered ? 2 : 0;
}
function rule40_lineTouches(from, to, boulder) {
  // Lengths in half squares, so that every centre and every corner is a whole number.
  const ax = 2 * col(from) + 1, ay = 2 * row(from) + 1, bx = 2 * col(to) + 1, by = 2 * row(to) + 1;
  const left = 2 * col(boulder), top = 2 * row(boulder), right = left + 2, bottom = top + 2;
  if (Math.max(ax, bx) < left || Math.min(ax, bx) > right) return false;
  if (Math.max(ay, by) < top || Math.min(ay, by) > bottom) return false;
  const side = (x, y) => Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax));
  const sides = [side(left, top), side(right, top), side(left, bottom), side(right, bottom)];
  return !(sides.every((s) => s > 0) || sides.every((s) => s < 0));
}
function rule41_action(fighter, what, speed) {
  if (what === 'new turn') return { ...fighter, movement: speed, actions: 1, reactions: 1, dodging: false };
  if (fighter.actions < 1) return null;
  const after = { ...fighter, actions: fighter.actions - 1 };
  if (what === 'dash') after.movement += speed;
  if (what === 'dodge') after.dodging = true;
  return after;
}
function rule42_winner(ash, brute) {
  if (brute.hitPoints === 0) return 'ash';
  if (ash.hitPoints === 0) return 'brute';
  return '';
}

/* ---------- the list: number, words, where it comes from, the function ---------- */
const DOC = 'from the open rules document', OURS = 'our choice', RULES = {};
function fighting(run, words) { const n = Number(run.name.match(/\d+/)[0]); RULES[n] = { n: n, kind: 'fighting', words: words || demo.RULES[n], run: run }; }
// "other" is a different reading of the rule. The page uses it only to check that the known cases would notice.
function board(run, words, section, other, otherWords, note) {
  const n = Number(run.name.match(/\d+/)[0]);
  RULES[n] = { n: n, kind: 'board', words: words, ours: !section, from: section ? DOC + ', ' + section : OURS, run: run, other: other, otherWords: otherWords, note: note || '' };
}
fighting(rule1_goesFirst, 'The fighter with the higher Initiative goes first.');
fighting(rule2_goesNext, 'When everyone has had a turn, it starts again in the same order.');
[rule3_ownTurn, rule4_canAct, rule5_whichDie, rule6_cancelOut, rule7_poisoned, rule8_proneAttacker, rule9_proneTarget, rule10_restrained,
  rule11_unconscious, rule12_dodge, rule13_reachesArmour, rule14_twenty, rule15_one, rule16_unconsciousCritical, rule17_damage, rule18_criticalDice,
  rule19_resistance, rule20_vulnerability, rule22_hitPoints, rule23_monsterDies].forEach((f) => fighting(f));
fighting(rule24_characterFalls, 'A player character at 0 Hit Points falls Unconscious, and so is Prone too.');

board(rule31_freeSquare, 'The board is six squares by six. A square holds one fighter, or one boulder, or nothing. Nobody enters a square that is taken, or leaves the board.', '',
  () => true, 'any square may be entered');
board(rule32_distance, 'Distance is counted in squares, by the shortest way. A square that touches only at a corner counts as one square too. Each square is 5 feet.', 'section “Playing on a Grid”, Squares and Ranges',
  (a, b) => Math.abs(col(a) - col(b)) + Math.abs(row(a) - row(b)), 'corners do not count as touching', 'This is the only way of counting the document gives for a board of squares.');
board(rule33_canStep, 'A step goes to a square beside yours, corners included, and costs one square of movement. No step may cut across the corner of a boulder.', 'section “Playing on a Grid”, Entering a Square and Corners',
  (boulders, a, b) => rule(32)(a, b) === 1, 'cutting a corner is allowed', 'The document says this of anything that fills its space. That our boulders fill their squares is our choice.');
board(rule34_withinSpeed, 'On your turn you may move up to your Speed. You may split it: some before your action, some after.', 'sections “Movement and Position” and “Breaking Up Your Move”',
  (left, squares) => squares <= left + 1, 'one square more is allowed');
board(rule35_ways, 'A fighter takes the shortest way. If two ways are as short, they take one that draws no attack. If there is still a tie, the way whose squares come first, reading the board like a page.', '',
  (start, squares, canStep) => rule35_ways(start, squares, canStep, () => false), 'nobody looks out for attacks');
board(rule36_inReach, 'An attack reaches a target within 5 feet: the eight squares around you.', 'section “Melee Attacks”, Reach',
  (distance) => distance * 5 <= 10, 'an attack reaches 10 feet');
board(rule37_leavesReach, 'When a fighter moves out of an enemy’s reach, that enemy may attack them just before they leave. This is an Opportunity Attack. It uses the enemy’s Reaction, and there is one until their next turn.', 'section “Opportunity Attacks”, and Reaction in the glossary',
  () => false, 'leaving is always safe');
board(rule38_alwaysAttacks, 'A fighter who may make an Opportunity Attack always does. Nobody is asked.', '',
  () => false, 'the chance is never taken');
board(rule39_coverBonus, 'A target with Half Cover adds 2 to Armor Class. Two boulders do not add up.', 'section “Cover”',
  () => 0, 'cover adds nothing');
board(rule40_lineTouches, 'Draw a straight line from the middle of one fighter’s square to the middle of the other’s. If it touches a boulder’s square, even just at a corner, the target has Half Cover. A boulder never stops an attack, hides a fighter or adds distance.', '',
  () => false, 'touching at a corner is not enough', 'The document leaves it to the person running the game to say how much cover there is.');
board(rule41_action, 'You have one action each turn: Attack, Dodge or Dash. Dash adds your Speed to your movement again. When your turn starts, your movement, action and Reaction come back, and your Dodge ends.', 'section “Actions”, and Dash, Dodge and Reaction in the glossary',
  (f, what, speed) => ({ ...rule41_action({ ...f, actions: 1 }, what, speed), actions: 1 }), 'actions never run out');
board(rule42_winner, 'The fight ends as soon as a fighter is at 0 Hit Points. They stay on their square. Nobody may do anything more.', '',
  () => '', 'the fight goes on');

// Every rule is looked up here. "swapped" is only ever set by the check further down.
let swapped = 0;
function rule(n) { return n === swapped ? RULES[n].other : RULES[n].run; }

/* ---------- putting the rules together ---------- */
// One attack, from the facts about it and four dice. It knows nothing about a board.
function playAttack(attack, dice, log) {
  const say = (n, text) => log.push({ rule: n, says: text }), who = attack.names[0], whom = attack.names[1];
  if (!rule(3)(attack)) { say(3, 'It is not ' + who + '’s turn.'); return { refused: 3 }; }
  if (!rule(4)(attack)) { say(4, who + ' is not able to act.'); return { refused: 4 }; }
  let helps = false, hurts = false;
  [7, 8, 9, 10, 11, 12].forEach((n) => {
    const found = rule(n)(attack);
    if (found.helps) { helps = true; say(n, 'This helps ' + who + '.'); }
    if (found.hurts) { hurts = true; say(n, n === 12 ? whom + ' took the Dodge action. ' + who + ' has Disadvantage.' : 'This hurts ' + who + '.'); }
  });
  const way = rule(6)(helps, hurts), die = rule(5)(way, dice[0], dice[1]);
  if (helps && hurts) say(6, 'They cancel out. One die: ' + die + '.');
  if (way !== 'neither') say(5, 'The dice show ' + dice[0] + ' and ' + dice[1] + '. The ' + (way === 'advantage' ? 'higher' : 'lower') + ' counts: ' + die + '.');
  let hit, critical = false;
  if (rule(14)(die)) { hit = critical = true; say(14, 'The die shows 20: a Critical Hit.'); }
  else if (rule(15)(die)) { hit = false; say(15, 'The die shows 1: a miss.'); }
  else {
    hit = rule(13)(die, attack.attackBonus, attack.armour);
    say(13, 'The die shows ' + die + '. Plus ' + attack.attackBonus + ' is ' + (die + attack.attackBonus) + ', against ' + attack.armour + ': ' + (hit ? 'a hit.' : 'a miss.'));
  }
  if (hit && !critical && rule(16)(attack)) { critical = true; say(16, 'So it is a Critical Hit.'); }
  const out = { result: critical ? 'Critical Hit' : hit ? 'It hits' : 'It misses', die: die, way: way, damage: 0, left: attack.target.hitPoints };
  if (!hit) return out;
  const rolled = rule(18)(critical, dice[2], dice[3]);
  if (critical) say(18, 'The damage dice show ' + dice[2] + ' and ' + dice[3] + '.');
  out.damage = rule(17)(rolled, attack.damageBonus);
  say(17, rolled + ' plus ' + attack.damageBonus + ' is ' + out.damage + ' damage.');
  if (attack.target.resistant) { out.damage = rule(19)(attack, out.damage); say(19, 'Halved: ' + out.damage + '.'); }
  if (attack.target.vulnerable) { out.damage = rule(20)(attack, out.damage); say(20, 'Doubled: ' + out.damage + '.'); }
  out.left = rule(22)(attack.target.hitPoints, out.damage);
  say(22, whom + ' goes from ' + attack.target.hitPoints + ' Hit Points to ' + out.left + '.');
  if (rule(23)(attack.target, out.left)) say(23, whom + ' is dead.');
  if (rule(24)(attack.target, out.left)) say(24, whom + ' falls.');
  return out;
}
function covered(fight, from, to) { return fight.boulders.some((b) => rule(40)(from, to, b)); }
function count(n) { return n + (n === 1 ? ' square' : ' squares'); }

// The board works out what the attack needs to know, then hands it over.
function attackOnBoard(fight, who, dice, log, isReaction) {
  const foe = who === 'ash' ? 'brute' : 'ash', me = fight[who], them = fight[foe], from = me.at, to = them.at, A = FIGHTERS[who], T = FIGHTERS[foe];
  const cover = covered(fight, from, to), more = rule(39)(cover), armour = T.armour + more;
  if (cover) {
    log.push({ rule: 40, says: 'The line from ' + nameOf(from) + ' to ' + nameOf(to) + ' touches a boulder’s square.' });
    log.push({ rule: 39, says: T.name + '’s Armor Class ' + T.armour + ' becomes ' + armour + '.' });
  }
  const facts = (dodging, armourNow) => ({
    names: [A.name, T.name], ownTurn: isReaction || fight.turn === who, close: rule(36)(rule(32)(from, to)),
    attackBonus: A.attackBonus, damageBonus: A.damageBonus, armour: armourNow,
    attacker: { unconscious: me.hitPoints === 0 }, target: { dodging: dodging, hitPoints: them.hitPoints, monster: T.monster }
  });
  const out = playAttack(facts(them.dodging, armour), dice, log);
  const bare = playAttack(facts(them.dodging, T.armour), dice, []), still = playAttack(facts(false, armour), dice, []);
  out.key = bare.result !== out.result ? [40, 39] : still.result !== out.result ? [12] : out.die === 20 ? [14] : out.die === 1 ? [15] : [13];
  out.cover = cover; out.by = who; out.from = from; out.to = to; out.armour = armour;
  return { out: out, fight: { ...fight, [foe]: { ...them, hitPoints: out.left } } };
}
function waysFor(fight, who) {
  const enemy = fight[who === 'ash' ? 'brute' : 'ash'], squares = [];
  for (let s = 0; s < SIZE * SIZE; s++) if (rule(31)(fight, s)) squares.push(s);
  return rule(35)(fight[who].at, squares, (a, b) => rule(33)(fight.boulders, a, b), (a, b) => rule(37)(enemy, a, b));
}
function newFight(set) {
  set = set || {};
  const at = (who) => squareOf(set[who] || STARTS[who]), begin = (who) => rule(41)({ at: at(who), hitPoints: FIGHTERS[who].hitPoints }, 'new turn', FIGHTERS[who].speed);
  const fight = { turn: rule(1)(FIGHTERS.ash, FIGHTERS.brute), boulders: (set.boulders || BOULDERS).map(squareOf), ash: begin('ash'), brute: begin('brute') };
  if (set.ashHitPoints) fight.ash.hitPoints = set.ashHitPoints;
  if (set.bruteHitPoints) fight.brute.hitPoints = set.bruteHitPoints;
  return fight;
}
// Do one thing: attack, dodge, dash, move or end. Gives the new fight, the rules used in order, and the one that decided.
function act(fight, what, to, dice, by) {
  const who = by || fight.turn, foe = who === 'ash' ? 'brute' : 'ash', me = fight[who], N = FIGHTERS[who].name, F = FIGHTERS[foe].name, log = [];
  const no = (n, text) => { log.push({ rule: n, says: text }); return { fight: fight, refused: n, log: log, key: [n], text: text }; };
  const done = (next, key, text, more) => {
    const winner = rule(42)(next.ash, next.brute);
    if (winner) { log.push({ rule: 42, says: FIGHTERS[winner].name + ' wins.' }); key = [42]; }
    return { fight: next, log: log, key: key, text: text, winner: winner, ...more };
  };
  const already = rule(42)(fight.ash, fight.brute);
  if (already) return no(42, 'The fight is over. ' + FIGHTERS[already].name + ' has won.');

  if (what === 'end') {
    const next = rule(2)(fight.turn), f = { ...fight, turn: next, [next]: rule(41)(fight[next], 'new turn', FIGHTERS[next].speed) };
    log.push({ rule: 2, says: 'After ' + N + ' comes ' + F + '.' }, { rule: 41, says: F + ' has ' + count(f[next].movement) + ' of movement, one action and one Reaction.' });
    return done(f, [2], F + '’s turn');
  }
  if (what === 'dodge' || what === 'dash') {
    const after = rule(41)(me, what, FIGHTERS[who].speed), name = what === 'dash' ? 'Dash' : 'Dodge';
    if (!after) return no(41, N + ' has already taken an action this turn.');
    log.push({ rule: 41, says: N + ' takes the ' + name + ' action. ' + (what === 'dash' ? N + ' has ' + count(after.movement) + ' of movement now.' : 'It lasts until ' + N + '’s next turn.') });
    return done({ ...fight, [who]: after }, [41], N + (what === 'dash' ? ' dashes' : ' dodges'));
  }
  if (what === 'attack') {
    if (fight.turn !== who) { const r = playAttack({ names: [N, F], ownTurn: false, attacker: {}, target: {} }, dice, log); return { fight: fight, refused: r.refused, log: log, key: [3], text: log[0].says }; }
    const after = rule(41)(me, 'attack', 0);
    if (!after) return no(41, N + ' has already taken an action this turn.');
    const far = rule(32)(me.at, fight[foe].at);
    log.push({ rule: 32, says: F + ' is ' + count(far) + ' away: ' + far * 5 + ' feet.' });
    if (!rule(36)(far)) return no(36, F + ' is out of reach.');
    log.push({ rule: 36, says: F + ' is in reach.' });
    const a = attackOnBoard({ ...fight, [who]: after }, who, dice, log, false);
    return done(a.fight, a.out.key, a.out.result, { attack: a.out });
  }
  // a move
  if (!rule(31)(fight, to)) return no(31, to < 0 ? 'That is off the board.' : to === me.at ? N + ' is already on ' + nameOf(to) + '.' : nameOf(to) + ' is taken.');
  const way = waysFor(fight, who)[to];
  if (!way) return no(33, 'There is no way to ' + nameOf(to) + '.');
  if (!rule(34)(me.movement, way.steps)) return no(34, nameOf(to) + ' costs ' + count(way.steps) + '. ' + N + ' has ' + me.movement + ' left.');
  let now = fight, key = [34], hit = null, went = [me.at];
  const put = (square) => { now = { ...now, [who]: { ...now[who], at: square, movement: now[who].movement - 1 } }; went.push(square); };
  log.push({ rule: 33, says: way.steps === 1 ? 'One step, to ' + nameOf(to) + '.' : 'The way is ' + way.path.map(nameOf).join(', ') + '.' });
  if (way.steps > 1) log.push({ rule: 35, says: way.attacks ? 'No way as short is safe.' : 'This is the shortest way, and it draws no attack.' });
  log.push({ rule: 34, says: 'It costs ' + count(way.steps) + '. ' + N + ' has ' + (me.movement - way.steps) + ' left.' });
  for (const square of way.path) {
    if (rule(37)(now[foe], now[who].at, square)) {
      log.push({ rule: 37, says: N + ' is leaving ' + F + '’s reach at ' + nameOf(now[who].at) + '.' });
      if (rule(38)(now[foe])) {
        log.push({ rule: 38, says: F + ' attacks first.' });
        now = { ...now, [foe]: { ...now[foe], reactions: 0 } };
        const a = attackOnBoard(now, foe, dice, log, true);
        now = a.fight; hit = a.out; key = [37];
        if (now[who].hitPoints === 0) break;
      }
    }
    put(square);
  }
  return done(now, key, N + (now[who].hitPoints === 0 ? ' falls on ' : ' moves to ') + nameOf(now[who].at), { attack: hit, went: went });
}

// What would have happened otherwise: the same moment played again with one thing changed.
function otherwise(fight, what, to, dice, r) {
  const who = fight.turn, foe = who === 'ash' ? 'brute' : 'ash', F = FIGHTERS[foe].name, N = FIGHTERS[who].name;
  const ends = (out, whom) => out.result.toLowerCase() + (out.damage ? ', for ' + out.damage + ' damage' : '') + (out.left === 0 ? '. ' + whom + ' would be at 0 Hit Points' : '');
  if (r.refused === 36) {
    const near = Object.entries(waysFor(fight, who)).filter((e) => rule(36)(rule(32)(Number(e[0]), fight[foe].at)) && Number(e[0]) !== fight[who].at).sort((a, b) => a[1].steps - b[1].steps)[0];
    if (!near) return 'No free square next to ' + F + ' can be walked to.';
    const then = act({ ...fight, [who]: { ...fight[who], at: Number(near[0]) } }, 'attack', 0, dice);
    return 'From ' + nameOf(Number(near[0])) + ', ' + F + ' would be in reach. That is ' + count(near[1].steps) + ' to walk. With these dice: ' + ends(then.attack, F) + '.';
  }
  if (r.refused || !r.attack) return '';
  if (what === 'move') return 'If ' + N + ' had stayed within ' + F + '’s reach, there would have been no attack.';
  if (r.attack.cover) return 'Without the boulder: ' + ends(act({ ...fight, boulders: [] }, 'attack', 0, dice).attack, F) + '.';
  if (fight[foe].dodging) return 'Without the Dodge: ' + ends(act({ ...fight, [foe]: { ...fight[foe], dodging: false } }, 'attack', 0, dice).attack, F) + '.';
  const T = FIGHTERS[foe], bare = { names: [N, F], ownTurn: true, close: true, attackBonus: FIGHTERS[who].attackBonus, damageBonus: FIGHTERS[who].damageBonus, armour: T.armour + rule(39)(true), attacker: {}, target: { hitPoints: fight[foe].hitPoints, monster: T.monster } };
  return 'Round a boulder’s corner, ' + F + '’s Armor Class would be ' + bare.armour + ': ' + ends(playAttack(bare, dice, []), F) + '.';
}
// Four dice from a seed: the same seed and the same turn number always give the same dice.
function rollFrom(seed, turn) {
  let x = (Math.imul(seed + 1, 2654435761) ^ Math.imul(turn + 1, 1597334677)) >>> 0;
  return [20, 20, 8, 8].map((sides) => { x = (x + 0x6D2B79F5) >>> 0; let t = Math.imul(x ^ x >>> 15, x | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) % sides + 1; });
}

/* ---------- known cases: the answers were worked out by hand from the sentences ---------- */
// Dice: the two d20s, then the two damage dice. "want" lists what must be true at the end.
const K = (say, set, does, dice, want) => ({ say: say, set: set, does: does, dice: dice, want: want });
const CASES = [
  K('Ash steps to a square that touches only at a corner.', { ash: 'a4' }, ['move b3'], [10, 10, 4, 4], { ash: 'b3', ashMovement: 2 }),
  K('A boulder on c3 is at the corner between b3 and c4. Ash must go round.', { ash: 'b3' }, ['move c4'], [10, 10, 4, 4], { ash: 'c4', ashMovement: 1 }),
  K('The way round the boulder on b5 is 4 squares. Ash has 3.', { ash: 'a5' }, ['move c5'], [10, 10, 4, 4], { refused: 34, ash: 'a5' }),
  K('The same, after a Dash.', { ash: 'a5' }, ['dash', 'move c5'], [10, 10, 4, 4], { ash: 'c5', ashMovement: 2, ashActions: 0 }),
  K('Ash tries to stand on a boulder.', { ash: 'b3' }, ['move c3'], [10, 10, 4, 4], { refused: 31, ash: 'b3' }),
  K('Ash tries to leave the board.', { ash: 'f1', brute: 'a1' }, ['move g1'], [10, 10, 4, 4], { refused: 31, ash: 'f1' }),
  K('Ash tries to stand where Brute stands.', { ash: 'b4', brute: 'c4' }, ['move c4'], [10, 10, 4, 4], { refused: 31, ash: 'b4' }),
  K('Between two boulders, corner to corner. 8 plus 5 is 13, against 15.', { ash: 'd3', brute: 'c4' }, ['attack'], [8, 8, 5, 5], { result: 'It misses', bruteHitPoints: 11 }),
  K('The same place. 10 plus 5 is 15, against 15. Two boulders do not add up.', { ash: 'd3', brute: 'c4' }, ['attack'], [10, 10, 5, 5], { result: 'It hits', bruteHitPoints: 3 }),
  K('Side by side, with a boulder close by but not between. 8 plus 5 is 13, against 13.', { ash: 'b4', brute: 'c4' }, ['attack'], [8, 8, 5, 5], { result: 'It hits', bruteHitPoints: 3 }),
  K('Round the corner of one boulder. 9 plus 5 is 14, against 15.', { ash: 'b3', brute: 'c2' }, ['attack'], [9, 9, 5, 5], { result: 'It misses', bruteHitPoints: 11 }),
  K('Corner to corner in the open. That is in reach.', { ash: 'a1', brute: 'b2' }, ['attack'], [8, 8, 3, 3], { result: 'It hits', bruteHitPoints: 5 }),
  K('Two squares apart is 10 feet.', { ash: 'a1', brute: 'a3' }, ['attack'], [20, 20, 8, 8], { refused: 36, bruteHitPoints: 11, ashActions: 1 }),
  K('Two across and one down is still two squares.', { ash: 'a1', brute: 'c2' }, ['attack'], [20, 20, 8, 8], { refused: 36, bruteHitPoints: 11 }),
  K('Ash walks away. Brute attacks first: 10 plus 6 is 16, against 15. 4 plus 6 is 10.', { ash: 'e5', brute: 'f5' }, ['move c5'], [10, 10, 4, 4], { ash: 'c5', ashHitPoints: 10, bruteReactions: 0 }),
  K('The same, and Brute misses. The Reaction is still spent.', { ash: 'e5', brute: 'f5' }, ['move c5'], [8, 8, 4, 4], { ash: 'c5', ashHitPoints: 20, bruteReactions: 0 }),
  K('Ash moves, but stays next to Brute. No attack.', { ash: 'e5', brute: 'f5' }, ['move e6'], [10, 10, 4, 4], { ash: 'e6', ashHitPoints: 20, bruteReactions: 1 }),
  K('Two ways are as short. One passes Brute. Ash takes the other.', { ash: 'a3', brute: 'b1', boulders: [] }, ['move d3'], [10, 10, 4, 4], { ash: 'd3', ashHitPoints: 20, bruteReactions: 1 }),
  K('Ash leaves, comes back and leaves again. Brute has only one Reaction.', { ash: 'e5', brute: 'f5' }, ['move d5', 'move e5', 'move d5'], [10, 10, 4, 4], { ash: 'd5', ashHitPoints: 10, ashMovement: 0 }),
  K('Ash attacks twice in one turn. The second is refused.', { ash: 'b4', brute: 'c4' }, ['attack', 'attack'], [8, 8, 1, 1], { refused: 41, bruteHitPoints: 7 }),
  K('Ash dodges. Brute rolls 15 and 3. The 3 counts.', { ash: 'b4', brute: 'c4' }, ['dodge', 'end', 'attack'], [15, 3, 2, 2], { result: 'It misses', ashHitPoints: 20 }),
  K('A round later the Dodge is over. The 15 counts: 21, against 15.', { ash: 'b4', brute: 'c4' }, ['dodge', 'end', 'end', 'end', 'attack'], [15, 3, 2, 2], { result: 'It hits', ashHitPoints: 12 }),
  K('Brute attacks on Ash’s turn. This is not an Opportunity Attack.', { ash: 'b4', brute: 'c4' }, ['brute attack'], [20, 20, 8, 8], { refused: 3, ashHitPoints: 20 }),
  K('Brute has 8 Hit Points left and takes 8.', { ash: 'b4', brute: 'c4', bruteHitPoints: 8 }, ['attack'], [8, 8, 5, 5], { bruteHitPoints: 0, winner: 'ash' }),
  K('The fight is over. Ash tries to walk on.', { ash: 'b4', brute: 'c4', bruteHitPoints: 8 }, ['attack', 'move b3'], [8, 8, 5, 5], { refused: 42, ash: 'b4' }),
  K('A 20 round a corner. Cover does not matter. 5 plus 2 plus 3 is 10.', { ash: 'd3', brute: 'c4' }, ['attack'], [20, 1, 5, 2], { result: 'Critical Hit', bruteHitPoints: 1 }),
  K('Ash has 10 Hit Points and walks away. Brute’s attack does 10. Ash never leaves the square.', { ash: 'e5', brute: 'f5', ashHitPoints: 10 }, ['move c5'], [10, 10, 4, 4], { ash: 'e5', ashHitPoints: 0, winner: 'brute' }),
  K('One step, an attack, and one more step.', { ash: 'a4', brute: 'c4' }, ['move b4', 'attack', 'move b3'], [8, 8, 1, 1], { ash: 'b3', ashMovement: 1, bruteHitPoints: 7, ashHitPoints: 20 }),
  K('Ash dashes and then wants to attack. That would be a second action.', { ash: 'b4', brute: 'c4' }, ['dash', 'attack'], [20, 20, 8, 8], { refused: 41, bruteHitPoints: 11 })
];
function playCase(c) {
  let fight = newFight(c.set), r = null; const used = [];
  c.does.forEach((words) => {
    const p = words.split(' '), by = FIGHTERS[p[0]] ? p.shift() : '';
    r = act(fight, p[0], p[1] ? squareOf(p[1]) : 0, c.dice, by); fight = r.fight;
    r.log.forEach((l) => { if (!used.includes(l.rule)) used.push(l.rule); });
  });
  const got = { refused: r.refused || 0, result: r.attack ? r.attack.result : '', winner: r.winner || '' };
  ['ash', 'brute'].forEach((w) => { got[w] = nameOf(fight[w].at); ['HitPoints', 'Movement', 'Actions', 'Reactions'].forEach((k) => { got[w + k] = fight[w][k.charAt(0).toLowerCase() + k.slice(1)]; }); });
  const wrong = Object.keys(c.want).filter((k) => got[k] !== c.want[k]);
  if (r.refused && !c.want.refused) wrong.push('refused');
  return { right: !wrong.length, wrong: wrong, got: got, used: used, log: r.log, key: r.key, text: r.text };
}
function runCases() { return CASES.map(playCase); }
// Is each board rule tried twice, and would at least one case notice if it were read another way?
function coverage() {
  const plain = runCases();
  return Object.values(RULES).filter((r) => r.kind === 'board').map((r) => {
    let noticed; swapped = r.n;
    try { noticed = runCases().filter((x) => !x.right).length; } finally { swapped = 0; }
    return { n: r.n, tried: plain.filter((x) => x.used.includes(r.n)).length, noticed: noticed };
  });
}

/* ---------- the two checks on the whole board ---------- */
// Distance again, another way: spread out from one square, ring by ring, and count the rings.
function distanceByWalking(from, to) {
  let ring = [from], seen = new Set(ring), rings = 0;
  while (!seen.has(to)) {
    const next = [];
    ring.forEach((s) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = s % 6 + dx, y = (s - s % 6) / 6 + dy, t = y * 6 + x;
      if (x >= 0 && x < 6 && y >= 0 && y < 6 && !seen.has(t)) { seen.add(t); next.push(t); }
    } });
    ring = next; rings++;
  }
  return rings;
}
// Cover again, another way: walk along the line, stop wherever it meets a line of the grid, and ask whether that point is on a boulder’s edge.
function coverByWalking(from, to, boulders) {
  const x0 = from % 6 + 0.5, y0 = (from - from % 6) / 6 + 0.5, x1 = to % 6 + 0.5, y1 = (to - to % 6) / 6 + 0.5, stops = [];
  for (let k = 0; k <= 6; k++) { if ((k - x0) * (k - x1) < 0) stops.push([k - x0, x1 - x0]); if ((k - y0) * (k - y1) < 0) stops.push([k - y0, y1 - y0]); }
  return stops.some(([part, whole]) => boulders.some((b) => {
    const size = Math.abs(whole), go = part * Math.sign(whole), x = x0 * size + go * (x1 - x0), y = y0 * size + go * (y1 - y0), bx = b % 6, by = (b - b % 6) / 6;
    return x >= bx * size && x <= (bx + 1) * size && y >= by * size && y <= (by + 1) * size;
  }));
}
function checkDistances() {
  const out = { pairs: 0, differ: 0 };
  for (let a = 0; a < 36; a++) for (let b = 0; b < 36; b++) { out.pairs++; if (rule(32)(a, b) !== distanceByWalking(a, b)) out.differ++; }
  return out;
}
function checkCover() {
  const fight = newFight(), out = { pairs: 0, covered: 0, differ: 0, oneWay: 0, beside: 0 };
  for (let a = 0; a < 36; a++) for (let b = 0; b < 36; b++) {
    if (a === b || fight.boulders.includes(a) || fight.boulders.includes(b)) continue;
    const one = covered(fight, a, b); out.pairs++;
    if (one) { out.covered++; if (rule(32)(a, b) === 1) out.beside++; }
    if (one !== coverByWalking(a, b, fight.boulders)) out.differ++;
    if (one !== covered(fight, b, a)) out.oneWay++;
  }
  return out;
}

/* ---------- does the fighting part still agree with the demo? ---------- */
function fromDemo(s) {
  return { names: ['Ash', 'Brute'], ownTurn: s.myTurn, close: !s.far, attackBonus: s.bonus, damageBonus: s.dbonus, armour: s.armour,
    attacker: { unconscious: s.ashOut, poisoned: s.poisoned, prone: s.ashProne, restrained: s.ashHeld },
    target: { dodging: s.dodge, restrained: s.held, prone: s.prone, unconscious: s.out, resistant: s.resist, vulnerable: s.weak, hitPoints: s.hp, monster: true } };
}
function asDemo(s) {
  const r = playAttack(fromDemo(s), [s.d1, s.d2, s.m1, s.m2], []);
  return r.refused ? { stamp: 'Not allowed', hp: s.hp } : { stamp: r.result, hp: r.left, die: r.die, dealt: r.damage, two: r.way !== 'neither' };
}
// The demo's own known cases, copied from rules.js: its number, what to set, what must come out.
const CALM = { dodge: false, d1: 10, d2: 10 };
const DEMO_CASES = [
  [3, { ashOut: true }, { stamp: 'Not allowed' }], [4, { d1: 8 }, { stamp: 'It hits' }], [5, { d1: 7 }, { stamp: 'It misses', die: 7 }],
  [6, { armour: 5, d1: 1 }, { stamp: 'It misses' }], [7, { armour: 30, d1: 20 }, { stamp: 'Critical Hit' }],
  [8, { held: true, d1: 3, d2: 20 }, { stamp: 'Critical Hit', die: 20 }], [9, { poisoned: true, d1: 18, d2: 3 }, { stamp: 'It misses', die: 3 }],
  [10, { poisoned: true, held: true, prone: true, d1: 20 }, { stamp: 'Critical Hit', two: false }], [11, { prone: true, far: true, d1: 20, d2: 1 }, { stamp: 'It misses', die: 1 }],
  [12, { dodge: true, d1: 20, d2: 1 }, { stamp: 'It misses', die: 1 }], [13, { dodge: true, held: true, d1: 2, d2: 20 }, { stamp: 'Critical Hit', die: 20 }],
  [14, { out: true, d1: 6, d2: 9 }, { stamp: 'Critical Hit', die: 9 }], [15, { m1: 5 }, { hp: 3, dealt: 8 }], [16, { d1: 20, m1: 5, m2: 2 }, { hp: 1, dealt: 10 }],
  [17, { m1: 6, resist: true }, { hp: 7, dealt: 4 }], [19, { hp: 3, m1: 5 }, { hp: 0 }],
  [28, { poisoned: true, d1: 18, d2: 3 }, { die: 3 }], [28, { held: true, d1: 18, d2: 3 }, { die: 18 }]
];
function checkDemo() {
  const seen = {};
  DEMO_CASES.forEach(([n, set, want]) => { const got = asDemo({ ...demo.START, ...CALM, ...set }); seen[n] = seen[n] !== false && Object.keys(want).every((k) => got[k] === want[k]); });
  const all = Object.values(seen);
  // And side by side with the demo's own rules, in every mix of its switches and a spread of dice.
  const flags = ['myTurn', 'ashOut', 'poisoned', 'ashProne', 'ashHeld', 'dodge', 'held', 'prone', 'far', 'out', 'resist', 'weak'], out = { right: all.filter(Boolean).length, all: all.length, mixes: 0, differ: 0 };
  for (let bits = 0; bits < 1 << flags.length; bits++) [[20, 1], [1, 20], [7, 8], [8, 7]].forEach(([d1, d2]) => {
    const s = { ...demo.START, d1: d1, d2: d2 }; flags.forEach((f, i) => { s[f] = !!(bits >> i & 1); });
    const mine = asDemo(s), theirs = demo.play(s); out.mixes++;
    if (mine.stamp !== theirs.stamp || mine.hp !== theirs.hp || (theirs.die && (mine.die !== theirs.die || mine.two !== theirs.two)) || (theirs.dealt || 0) !== (mine.dealt || 0)) out.differ++;
  });
  return out;
}

const api = { SIZE, FIGHTERS, BOULDERS, RULES, CASES, DEMO_CASES, GLUE: [playAttack, covered, attackOnBoard, waysFor, newFight, act], HELPERS: [col, row, nameOf, squareOf],
  nameOf, squareOf, col, row, rule, newFight, act, waysFor, covered, otherwise, rollFrom, runCases, playCase, coverage, checkDistances, checkCover, checkDemo };
if (typeof module !== 'undefined') module.exports = api; else root.Tactics = api;
}(this));
