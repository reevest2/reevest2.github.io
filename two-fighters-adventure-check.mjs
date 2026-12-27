// Runs every known case of the two examples through two-fighters-adventure-rules.js and compares strictly. Not used by the page.
//   node two-fighters-adventure-check.mjs <folder of the Specforge repository, holding both examples>
// It prints right and wrong, then plays random adventures and compares every rule call with the Python twin.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';

const repo = resolve(process.argv[2] ?? '.'), at = (p) => join(repo, 'examples', p), load = (p) => import(pathToFileURL(at(p)));
const A = createRequire(import.meta.url)('./two-fighters-adventure-rules.js');
const { parse } = createRequire(join(repo, 'package.json'))('yaml');
const calls = new Map(), snake = (s) => s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
A.watch.call = (rule, given, answer) => { const t = JSON.stringify([snake(rule.name), given, answer ?? null]); calls.set(t, 1); };

/* the fight: starts and steps from fight.rules, answers from key.mjs */
const camel = { 'starting-number': 'initiative', 'attack-bonus': 'attackBonus', 'damage-bonus': 'damageBonus', 'hit-points': 'hitPoints', 'full-hit-points': 'hitPointMaximum', 'vulnerable-to': 'vulnerableTo', 'damage-taken-off': 'takesOff', 'whose-turn': 'turn',
  attacker: 'by', target: 'on', 'within-5-feet': 'close', 'attacker-seen': 'seen', 'damage-kind': 'damageKind', 'counting-die': 'die', 'damage-rolled': 'rolled', 'damage-adjusted': 'adjusted', 'damage-resisted': 'resisted', 'damage-dealt': 'dealt' };
const value = (v) => (v === 'yes' || v === 'no' ? v === 'yes' : /^-?\d+$/.test(v) ? Number(v) : v);
const facts = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'fight').map(([k, v]) => [camel[k] ?? k, value(v)]));
const pairs = (t) => facts(Object.fromEntries([...t.matchAll(/([a-z0-9-]+)\s*=\s*(?:value\s+)?([a-z0-9-]+)/g)].map((m) => [m[1], m[2]])));
const examples = new Map(readFileSync(at('two-fighters/rules/fight.rules'), 'utf8').split(/^example /m).slice(1).map((t) => [t.match(/^[A-Za-z.-]+/)[0], {
  things: Object.fromEntries([...t.matchAll(/^ {2}(?:fight|fighter|attack) ([a-z]+) \(([^)]*)\)/gm)].map((m) => [m[1], pairs(m[2])])),
  steps: [...t.matchAll(/^ {2}do CMD-([a-z.-]+) on ([a-z]+)(?: \(([^)]*)\))?/gm)].map((m) => ({ command: m[1], on: m[2], given: pairs(m[3] ?? '') })) }]));
function playFight(answer) {
  const { things, steps } = examples.get(answer.example), wrong = [];
  for (const [id, change] of Object.entries(answer.change ?? {})) Object.assign(things[id], facts(change));
  let fight = { ash: { name: 'ash', ...things.ash }, brute: { name: 'brute', ...things.brute }, turn: things.fight.turn ?? null }, blow = { ...things.blow };
  const want = structuredClone({ ash: fight.ash, brute: fight.brute, fight: { turn: fight.turn }, blow });
  steps.forEach(({ command, on, given: g }, i) => {
    const log = []; let refused;
    const set = (f) => { refused = f.refused; const { refused: _, ...rest } = f; return rest; };
    if (command === 'fight.begin') fight = A.begin(fight, log);
    else if (command === 'fight.next-turn') fight = A.nextTurn(fight, log);
    else if (command === 'attack.start') blow = set(A.startAttack(fight, blow, log));
    else if (command === 'attack.roll') blow = A.rollAttack(blow, g.die, g['other-die'], log);
    else if (command === 'attack.judge') blow = A.judgeAttack(fight, blow, log);
    else if (command === 'attack.roll-damage') blow = A.rollDamage(fight, blow, g.dice, g['more-dice'], log);
    else if (command === 'fighter.take-damage') fight = { ...fight, [on]: A.takeDamage(fight[on], blow.dealt, blow.critical, log) };
    else if (command === 'fighter.roll-at-zero') fight = { ...fight, [on]: set(A.rollAtZero(fight[on], g.die, log)) };
    else if (command === 'fighter.heal') fight = { ...fight, [on]: A.heal(fight[on], g.amount, log) };
    else wrong.push('no such step: ' + command);
    const should = answer.refused && i === steps.length - 1 ? answer.refused.split('.')[1] : undefined, said = { 'own-turn': 'not-your-turn', 'out-of-action': 'out-of-action', 'roll-at-zero': 'no-roll-due' }[refused];
    if (said !== should) wrong.push(`step ${i + 1}: refused is ${said}, and should be ${should}`);
    for (const t of answer.then) if (t.after === i + 1) Object.assign(want[t.of], facts(t.is));
    const got = { ash: fight.ash, brute: fight.brute, fight: { turn: fight.turn }, blow };
    for (const of of Object.keys(want)) for (const k of new Set([...Object.keys(want[of]), ...Object.keys(got[of])])) if (!isDeepStrictEqual(got[of][k], want[of][k])) wrong.push(`step ${i + 1}: ${of}.${k} is ${got[of][k]}, and should be ${want[of][k]}`);
  });
  if (!steps.length) wrong.push('no steps were read');
  return wrong;
}
const { KEY } = await load('two-fighters/play/key.mjs'), { EXTRA } = await load('two-fighters/rules/extra-cases.mjs');
const fights = new Map(), bad = [];
for (const k of KEY) fights.set(k.n, [...(fights.get(k.n) ?? []), ...playFight(k)]);
const count = (name, results) => { const w = [...results].filter(([, x]) => x.length); for (const [n, x] of w) { bad.push(n); console.log(`${name} case ${n} WRONG`); for (const line of x) console.log('    ' + line); } console.log(`${name}: ${results.size} cases, ${results.size - w.length} right, ${w.length} wrong`); };
count('fight', fights);
count('fight, extra', new Map(EXTRA.map((k, i) => ['extra ' + (i + 1), playFight(k)])));

/* the shop */
const { usual, cases } = parse(readFileSync(at('two-fighters-shop/play/cases.yaml'), 'utf8')), key = parse(readFileSync(at('two-fighters-shop/play/key.yaml'), 'utf8')).cases;
const COINS = { GP: 100, SP: 10, CP: 1, EP: 50, PP: 1000 }, copper = (t) => { const [n, k] = t.split(' '); return Number(n) * COINS[k]; };
const other = (things) => Object.fromEntries(Object.entries(things).map(([name, t]) => [name, { count: t.count, pounds: t.pounds, sort: t['magic-item'] ? 'magic item' : t['trade-goods'] ? 'trade goods' : t.valuable ? 'valuable' : t.equipment ? 'equipment' : 'other', cost: t.worth ?? t.cost ? copper(t.worth ?? t.cost) : null }]));
const some = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== 0));
const shops = new Map();
for (const [i, c] of cases.entries()) {
  const wrong = [], called = c.start['limits-apply'] ?? usual['limits-apply'];
  let fighters = Object.fromEntries(['ash', 'brute'].map((who) => { const f = { ...usual[who], ...c.start[who] }; return [who, A.newFighter({ strength: f.strength, speed: f.speed, purse: f.purse, has: { ...f.has }, other: other(f['other-things']) })]; }));
  if (key[i].n !== c.n || key[i].steps.length !== c.steps.length) wrong.push('the case and its answer do not match');
  c.steps.forEach((s, j) => {
    const by = s.by ?? 'ash', r = A.makeDeal(fighters, by, called, { do: s.do, item: s.item, quantity: s.quantity, handsOver: s['hands-over'], into: s.into }); fighters = r.fighters;
    const f = fighters[by], k = key[i].steps[j], got = { purse: some(f.purse), has: { ...some(f.has), ...Object.fromEntries(Object.entries(f.other).map(([n, t]) => [n, t.count])) }, weight: r.now.weight, over: r.now.over, speed: r.now.speed };
    if (r.refused) got.refused = r.refused; else { got.given = some(r.given); if (r.price !== undefined) got.price = r.price; }
    const want = { ...k, purse: some(k.purse), has: some(k.has), ...(k.given ? { given: some(k.given) } : {}) };
    for (const n of new Set([...Object.keys(got), ...Object.keys(want)])) if (!isDeepStrictEqual(got[n], want[n])) wrong.push(`step ${j + 1}: ${n} is ${JSON.stringify(got[n])}, and should be ${JSON.stringify(want[n])}`);
  });
  shops.set(c.n, wrong);
}
count('shop', shops);

/* the twin: every call made so far, and those of random deals and fights, once more in Python */
const dir = mkdtempSync(join(tmpdir(), 'adventure-')), file = join(dir, 'calls.json'), any = (n) => Math.floor(Math.random() * n), pick = (l) => l[any(l.length)], coins = () => ({ [pick(A.KINDS)]: any(9), [pick(A.KINDS)]: any(300) });
for (let n = 0; n < 400; n++) {
  let f = { ash: A.newFighter({ strength: 1 + any(16), purse: coins() }), brute: A.newFighter({}) }, w = A.newFight({ poisoned: !any(3), prone: !any(4) }, { restrained: !any(3), dodging: !any(3), resists: pick(['nothing', 'all', 'slashing']), vulnerableTo: pick(['nothing', 'slashing']) });
  for (let i = 0; i < 6; i++) f = A.makeDeal(f, 'ash', !!any(3), { do: pick(['buy', 'buy', 'sell', 'exchange']), item: pick(A.PRICE_LIST).item, quantity: any(5), handsOver: any(2) ? f.ash.purse : coins(), into: pick(A.KINDS) }).fighters;
  w = A.begin(w, []);
  for (let i = 0; i < 12; i++) {
    let a = A.startAttack(w, A.newAttack(pick(['ash', w.turn]), { close: !!any(4) }), []);
    if (!a.refused) { a = A.judgeAttack(w, A.rollAttack(a, 1 + any(20), 1 + any(20), []), []); if (a.lands) { a = A.rollDamage(w, a, 1 + any(8), 1 + any(8), []); w = { ...w, [a.on]: A.takeDamage(w[a.on], a.dealt, a.critical, []) }; } }
    w = A.nextTurn(w, []); if (w.ash.hitPoints === 0) { const { refused, ...ash } = A.rollAtZero(w.ash, 1 + any(20), []); w = { ...w, ash }; }
  }
}
writeFileSync(file, '[' + [...calls.keys()].join(',\n') + ']');
const twin = spawnSync('python', ['-c', `
import json, re, sys
sys.path.insert(0, sys.argv[2])
import two_fighters_adventure as T
snake = lambda k: re.sub('[A-Z]', lambda m: '_' + m.group().lower(), k) if re.match('[a-z]+[A-Z]', k) else k
def fix(x):
    if isinstance(x, dict): return {snake(k): fix(v) for k, v in x.items()}
    return [fix(v) for v in x] if isinstance(x, list) else x
calls, wrong = json.load(open(sys.argv[1], encoding='utf-8')), 0
for name, given, answer in calls:
    got = getattr(T, name)(*fix(given))
    if got != fix(answer):
        wrong += 1
        if wrong < 9: print('  differs:', name, given, 'JavaScript', answer, 'Python', got)
names = {c[0] for c in calls}
print(f'the Python twin: {len(calls)} different calls of {len(names)} functions, {len(calls) - wrong} the same, {wrong} different')
print('functions never called directly:', ', '.join(sorted(n for n in dir(T) if n.startswith(('shop_', 'fight_')) and n not in names)) or 'none')
sys.exit(1 if wrong else 0)
`, file, fileURLToPath(new URL('.', import.meta.url))], { encoding: 'utf8' });
rmSync(dir, { recursive: true }); console.log((twin.stdout + twin.stderr).trim());
process.exitCode = bad.length || twin.status ? 1 : 0;
