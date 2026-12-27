// The page of the Two Fighters adventure: a purse, a shop, a fight. It draws, rolls the dice and asks.
// Every outcome is decided in two-fighters-adventure-rules.js. The settings of this page are named in the page's part "Where the rules stop".
(function () {
'use strict';
const A = window.Adventure, $ = id => document.getElementById(id), stage = $('stage'), say = $('say');
const PURSE = { gp: 155 }, KIND = { pp: 1000, gp: 100, ep: 50, sp: 10, cp: 1 }, DAMAGE_DIE = 8;
const RULE = {}; A.RULES.forEach(r => { RULE[r.id] = r; });
let step, strength = 16, calledFor = true, fighters, fight, trouble = {}, dice = [], story = [], due = false, ending = null, quantity = 1, own = null;

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function add(to, ...children) { children.forEach(c => to.appendChild(c)); return to; }
function button(cls, text, press) { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', press); return b; }
function roll(sides) { return 1 + Math.floor(Math.random() * sides); }
function fold(title, id) { const d = el('details'), s = el('summary', '', title); d.id = id; d.appendChild(s); return d; }
function number(n) { return n.toLocaleString('en'); }

/* a rule in both languages */
let twin;
function python(rule) {
  twin = twin || fetch('two_fighters_adventure.py').then(r => { if (!r.ok) throw 0; return r.text(); });
  const names = rule.run.map(f => f.name.replace(/[A-Z]/g, c => '_' + c.toLowerCase()));
  return twin.then(text => text.replace(/\r/g, '').split(/\n\n\n/).filter(part => names.some(n => part.startsWith('def ' + n + '('))).join('\n\n').trim());
}
function code(language, text) { const p = el('pre', 'js-code', text); p.tabIndex = 0; p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'The rule in ' + language); return p; }
function form(language, text) { return add(el('div'), el('p', 'lang', language), code(language, text)); }
function both(rule, open) {
  const d = el('details', 'as-written'), pair = el('div', 'pair'); let got = false;
  function show() {
    if (got) return; got = true;
    if (!pair.firstChild) add(pair, form('JavaScript', rule.run.map(f => f.toString().replace(/\r/g, '')).join('\n\n')), form('Python', 'One moment.'));
    const out = pair.lastChild.lastChild;
    python(rule).then(t => { out.textContent = t; }, () => { twin = null; got = false; out.textContent = 'The Python could not be fetched. Close this and open it again.'; });
  }
  d.addEventListener('toggle', () => { if (d.open) show(); });
  add(d, el('summary', '', 'Show the JavaScript and the Python'), pair);
  if (open) { d.open = true; show(); }
  return d;
}

/* the panel: which rules fired */
function light(log) {
  const said = log.filter(l => l.says), key = said.filter(l => l.key).pop() || said[said.length - 1], box = $('decided'), list = $('used');
  box.textContent = ''; list.textContent = '';
  if (key) add(box, el('span', 'rid', key.id), el('p', 'big-words', RULE[key.id].words), el('p', '', key.says), both(RULE[key.id], true));
  said.forEach(l => add(list, add(el('li', 'lit' + (l === key ? ' key' : '')), el('span', 'rid', l.id), document.createTextNode(l.says), el('span', 'words', 'The rule: ' + RULE[l.id].words), ...(l === key ? [el('span', 'mark', 'This one decided it')] : [both(RULE[l.id])]))));
  const more = [...new Set(log.filter(l => !l.says).map(l => l.id))].filter(id => !said.some(l => l.id === id));
  $('quiet').hidden = !more.length; $('quiet').textContent = 'Also used, with nothing special to say: ' + more.join(', ') + '.';
}
function tell(kind, head, text) { say.className = 'say ' + kind; say.textContent = ''; const see = el('a', 'see', 'See the rule that decided'); see.href = '#panel'; add(say, el('b', '', head), el('p', '', text), see); }
function go(to, head, focus) {
  step = to; $('scene').className = to === 'shop' ? 'shopping' : ''; $('scene-head').textContent = head;
  const at = ['start', 'shop', 'fight', 'end'].indexOf(to);
  [...$('way').children].forEach((li, i) => { li.className = i < at ? 'done' : i === at ? 'now' : ''; if (i === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
  if (focus) { $('scene-head').focus({ preventScroll: true }); $('play').scrollIntoView(); }
}

/* 1: the purse */
function chips(label, options, now, choose) {
  const box = el('div', 'chips'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', label);
  options.forEach(([text, value]) => { const b = button('chip', text, () => { choose(value); [...box.children].forEach(c => c.setAttribute('aria-pressed', String(c === b))); }); b.setAttribute('aria-pressed', String(value === now)); box.appendChild(b); });
  return box;
}
function field(title, ...inside) { return add(el('fieldset', 'set'), el('legend', '', title), ...inside); }
function start(focus) {
  go('start', 'Your purse', focus); trouble = {}; story = []; dice = []; ending = null; own = null; quantity = 1;
  const limits = el('p', 'status');
  const both2 = () => {
    fighters = { ash: A.newFighter({ strength, purse: PURSE }), brute: A.newFighter({ strength: 14 }) };
    const s = A.standing(fighters.ash, calledFor);
    limits.textContent = 'Ash can carry ' + s.carryLimit + ' pounds, and drag ' + s.haulLimit + '.' + (calledFor ? '' : ' But nobody has called for the limits, so no weight slows Ash.');
    light([{ id: 'BR-shop.purse-by-kind', says: 'Ash has ' + A.coinsSaid(fighters.ash.purse) + '.' }, { id: 'BR-shop.carry-limit', says: '15 times ' + strength + ' is ' + s.carryLimit + ' pounds.', key: true }, { id: 'BR-shop.haul-limit', says: '30 times ' + strength + ' is ' + s.haulLimit + ' pounds.' }, { id: 'BR-shop.limits-when-called-for', says: calledFor ? 'They are called for.' : 'They are not called for.' }]);
  };
  stage.textContent = '';
  add(stage,
    field('Ash’s Strength', chips('Ash’s Strength', [['16, as in most cases', 16], ['4, as in the cases about weight', 4]], strength, v => { strength = v; both2(); }), limits),
    field('The limits on carrying', chips('The limits on carrying', [['Called for', true], ['Not called for', false]], calledFor, v => { calledFor = v; both2(); }), el('p', 'status', 'The person running the game decides that. Here it is you.')),
    add(el('div', 'btns'), button('btn', 'Go to the shop', () => shop(true))));
  both2(); tell('', '155 Gold Pieces', 'That is all you have. The shop has twenty things on its list.');
}

/* 2: the shop */
// Which coins to hand over is the visitor's to say. Unless they do, the page picks: large coins first, and one more if that is short.
function pick(purse, price) {
  const kinds = A.KINDS, out = {}; let left = price;
  kinds.forEach(k => { out[k] = Math.min(purse[k], Math.floor(left / KIND[k])); left -= out[k] * KIND[k]; });
  if (left > 0) { const k = kinds.slice().reverse().find(k => purse[k] > out[k] && KIND[k] >= left); if (k) out[k]++; else return { ...purse }; }
  return out;
}
function whole(input, most) { const n = Math.floor(Number(input.value)); return Number.isFinite(n) ? Math.max(0, Math.min(most, n)) : 0; }
function deal(d) {
  const r = A.makeDeal(fighters, 'ash', calledFor, d); fighters = r.fighters; light(r.log);
  const why = r.log.find(l => l.key) || r.log[0], what = d.item && number(d.quantity) + ' ' + d.item;
  if (r.refused) tell('no', 'Refused', why.says + ' Nothing changed.');
  else if (d.do === 'exchange') tell('', 'Changed', 'You get ' + A.coinsSaid(r.given) + '.');
  else tell(r.now.over ? 'no' : '', (d.do === 'buy' ? 'Bought: ' : 'Sold: ') + what, (d.do === 'buy' ? 'It cost ' : 'The shop paid ') + A.costSaid(r.price) + '. ' + (r.now.over ? 'You are over the limit: Speed ' + r.now.speed + ' feet.' : 'You carry ' + number(r.now.weight) + ' of ' + r.now.carryLimit + ' pounds.'));
  drawShop();
}
function buy(item) {
  const price = A.PRICE_LIST.find(l => l.item === item).cost * quantity, purse = fighters.ash.purse;
  deal({ do: 'buy', item, quantity, handsOver: own ? { ...own } : pick(purse, price) });
}
function heldNow() {
  const f = fighters.ash, s = A.standing(f, calledFor), purse = el('div'), load = el('div', s.over ? 'over' : ''), bar = el('div', 'load'), fill = el('i');
  add(purse, el('span', '', 'In the purse'), el('b', '', A.coinsSaid(f.purse)));
  fill.style.transform = 'scaleX(' + Math.min(1, s.weight / s.haulLimit) + ')'; bar.setAttribute('aria-hidden', 'true'); add(bar, fill, el('u'));
  add(load, el('span', '', 'Weight, coins too'), el('b', '', number(s.weight) + ' pounds'), bar, el('span', '', calledFor ? 'Carry ' + s.carryLimit + ', drag ' + s.haulLimit : 'No limits are called for'), el('span', 'slow', 'Speed ' + s.speed + ' feet' + (s.over ? ', over the limit' : '')));
  return add(el('div', 'held-now'), purse, load);
}
function coinFields(values, change) {
  const box = el('div', 'five');
  A.KINDS.forEach(k => { const i = el('input', 'adv-in'); i.type = 'number'; i.min = 0; i.inputMode = 'numeric'; i.value = values[k] || 0; i.id = 'coin-' + k; i.addEventListener('input', () => change(k, whole(i, 1000000))); add(box, add(el('label', '', A.COIN[k] + ' Pieces'), i)); });
  return box;
}
function changer() {
  const from = el('select', 'adv-in'), to = el('select', 'adv-in'), n = el('input', 'adv-in'); n.type = 'number'; n.min = 0; n.value = 1; n.inputMode = 'numeric'; n.id = 'change-n'; from.id = 'change-from'; to.id = 'change-to';
  A.KINDS.forEach(k => { [from, to].forEach(s => { const o = el('option', '', A.COIN[k]); o.value = k; s.appendChild(o); }); }); from.value = 'gp'; to.value = 'sp';
  n.setAttribute('aria-label', 'How many coins to change'); from.setAttribute('aria-label', 'Which coins to change'); to.setAttribute('aria-label', 'Which coins to get');
  return add(el('div', 'many'), document.createTextNode('Change'), n, from, document.createTextNode('into'), to, button('btn slim line', 'Change coins', () => deal({ do: 'exchange', handsOver: { [from.value]: whole(n, 1000000) }, into: to.value })));
}
// What the visitor has open, typed or in focus stays so when the shop is drawn again.
function keep(draw) {
  const open = [...stage.querySelectorAll('details[open]')].map(d => d.id), typed = [...stage.querySelectorAll('input[id],select[id]')].map(i => [i.id, i.value]), focus = document.activeElement && stage.contains(document.activeElement) && document.activeElement.getAttribute('data-k');
  draw(); open.forEach(id => { if ($(id)) $(id).open = true; }); typed.forEach(([id, v]) => { if ($(id)) $(id).value = v; });
  if (focus) { const b = stage.querySelector('[data-k="' + focus + '"]') || stage.querySelector('#my-things'); if (b) b.focus({ preventScroll: true }); }
}
function drawShop() { keep(() => {
  stage.textContent = ''; const n = el('input', 'adv-in'), stock = el('div', 'stock'), f = fighters.ash;
  n.type = 'number'; n.min = 0; n.max = 9999; n.value = quantity; n.id = 'how-many'; n.inputMode = 'numeric'; n.addEventListener('input', () => { quantity = whole(n, 9999); });
  add(stage, heldNow(), add(el('div', 'many'), add(el('label', '', 'How many? '), n), el('span', 'status', 'Then press a thing to buy it.')));
  [['weapon', 'Weapons'], ['armor', 'Armor'], ['gear', 'Gear']].forEach(([sort, title]) => {
    const shelf = el('div', 'shelf');
    A.PRICE_LIST.filter(l => l.sort === sort).forEach(l => {
      const b = button('', '', () => buy(l.item)); b.setAttribute('data-k', 'buy ' + l.item);
      add(shelf, add(b, el('b', '', l.item + (l.soldAs > 1 ? ', ' + l.soldAs : '')), el('span', '', A.costSaid(l.cost)), el('span', '', l.pounds === 0.25 ? 'A quarter pound' : l.pounds + (l.pounds === 1 ? ' pound' : ' pounds'))));
    });
    add(stock, el('h3', '', title), shelf);
  });
  const mine = el('ul', 'things'), names = Object.keys(f.has);
  names.forEach(item => {
    const li = add(el('li'), el('span', '', number(f.has[item]) + ' ' + item)), sell = (q, text) => { const b = button('chip', text, () => deal({ do: 'sell', item, quantity: q })); b.setAttribute('aria-label', text + ': ' + item); b.setAttribute('data-k', text + ' ' + item); li.appendChild(b); };
    sell(1, 'Sell 1'); if (f.has[item] > 1) sell(f.has[item], 'Sell all'); mine.appendChild(li);
  });
  const pay = fold('Choose which coins to hand over', 'pay'), change = fold('Change coins', 'changing'), clear = button('btn slim line', 'Let the page pick again', () => { own = null; A.KINDS.forEach(k => { $('coin-' + k).value = 0; }); });
  add(pay, el('p', 'status', 'Unless you fill this in, the page picks coins from your purse. What you fill in is used for every purchase.'), coinFields(own || {}, (k, v) => { own = { pp: 0, gp: 0, ep: 0, sp: 0, cp: 0, ...own, [k]: v }; }), clear);
  add(change, changer());
  const things = field('Your things', names.length ? mine : el('p', 'status', 'Nothing yet.')); things.id = 'my-things'; things.tabIndex = -1;
  add(stage, stock, el('p'), things, pay, change, add(el('div', 'btns'), button('btn', 'Leave the shop and meet Brute', () => meet(true))), el('p', 'status', 'Buying does not change the fight. No rule says yet what worn armor or a new weapon does.'));
}); }
function shop(focus) {
  go('shop', 'The shop', focus); drawShop();
  tell('', 'Press a thing to buy it', 'Too heavy? An Explorer’s Pack weighs 55 pounds.');
}

/* 3: the fight */
const TROUBLES = [['ash', 'poisoned', true, 'Ash is Poisoned'], ['brute', 'restrained', true, 'Brute is Restrained'], ['brute', 'prone', true, 'Brute is Prone'], ['brute', 'resists', 'slashing', 'Brute has Resistance'], ['brute', 'vulnerableTo', 'slashing', 'Brute has Vulnerability']];
function meet(focus) {
  go('fight', 'Brute stands in the way', focus);
  const s = A.standing(fighters.ash, calledFor), box = el('div', 'chips'); stage.textContent = '';
  TROUBLES.forEach(([who, what, value, text], i) => { const b = button('chip', text, () => { trouble[i] = !trouble[i]; b.setAttribute('aria-pressed', String(!!trouble[i])); }); b.setAttribute('aria-pressed', 'false'); box.appendChild(b); });
  add(stage, heldNow(), field('How does it stand?', el('p', 'status', 'Press any that you want to be so. The rules take it from there. None is fine too.'), box),
    add(el('div', 'btns'), button('btn', 'Begin the fight', begin), button('btn line', 'Back to the shop', () => { trouble = {}; shop(true); })));
  light([{ id: 'BR-shop.not-put-on', says: 'What you bought is carried, and not worn. So Ash fights with Armor Class 15.', key: true }, { id: 'BR-shop.over-limit-speed', says: 'Speed is ' + s.speed + ' feet. Nobody moves in this fight, so it changes nothing here.' }]);
  tell('', 'A fight, blow by blow', 'Ash has 20 Hit Points and Armor Class 15. Brute has 11 and 13.');
}
function begin() {
  const set = { ash: {}, brute: {} }, log = []; TROUBLES.forEach(([who, what, value], i) => { if (trouble[i]) set[who][what] = value; });
  fight = A.begin(A.newFight(set.ash, set.brute), log); story = []; dice = []; due = false; ending = null; light(log); tell('', 'Ash goes first', 'Attack, or take the Dodge action.'); drawFight();
}
function sideOf(who) {
  const f = fight[who], name = who === 'ash' ? 'Ash' : 'Brute', d = el('div', 'side ' + who + (fight.turn === who && !ending ? ' now' : '')), life = el('div', 'life'), fill = el('i');
  d.innerHTML = '<svg class="' + (f.prone || f.dead ? 'fallen' : '') + '" viewBox="0 0 120 150" aria-hidden="true"><use href="#' + who + '"/></svg>';
  fill.style.transform = 'scaleX(' + f.hitPoints / f.hitPointMaximum + ')'; life.setAttribute('aria-hidden', 'true'); life.appendChild(fill);
  const is = [['dead', 'dead'], ['stable', 'Stable'], ['unconscious', 'Unconscious'], ['prone', 'Prone'], ['poisoned', 'Poisoned'], ['restrained', 'Restrained'], ['dodging', 'dodging']].filter(([k]) => f[k]).map(([, w]) => w);
  add(d, el('b', '', name), life, el('div', '', f.hitPoints + ' of ' + f.hitPointMaximum + ' Hit Points'), el('div', '', 'Armor Class ' + f.armour));
  if (is.length) d.appendChild(el('div', 'state-of', 'Is ' + is.join(', ')));
  if (f.successes || f.failures) d.appendChild(el('div', 'state-of', 'Successes ' + f.successes + ', failures ' + f.failures));
  if (fight.turn === who && !ending) d.appendChild(el('div', 'turn', 'It is ' + name + '’s turn'));
  return d;
}
function drawFight() {
  stage.textContent = ''; const thrown = el('div', 'thrown'), acts = el('div', 'btns acts'), me = fight.turn;
  dice.forEach(d => { const x = el('div', 'die ' + (d.on ? 'on' : 'off')); x.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#' + d.kind + '"/></svg>'; add(x, el('b', '', String(d.n)), el('i', '', d.label)); thrown.appendChild(x); });
  if (!dice.length) thrown.appendChild(el('p', '', 'The dice will show here.'));
  add(stage, add(el('div', 'sides'), sideOf('ash'), sideOf('brute')), thrown);
  if (ending) acts.appendChild(button('btn', 'Play again', () => start(true)));
  else if (due) add(acts, button('btn slim', 'Roll the Death Saving Throw', save), button('btn slim line', 'Attack all the same', () => attack('ash')));
  else if (me === 'ash') add(acts, button('btn slim', 'Attack', () => attack('ash')), button('btn slim line', 'Take the Dodge action', dodge));
  else { add(acts, button('btn slim', 'Brute attacks', () => attack('brute'))); if (fight.ash.unconscious) acts.appendChild(button('btn slim line', 'Brute holds back', () => { story.push('Brute holds back.'); const log = []; dice = []; turn(log); light(log); tell('', 'Brute holds back', 'Ash lies at 0 Hit Points. Now the dice decide.'); drawFight(); })); else acts.appendChild(button('btn slim line', 'Attack out of turn', () => attack('ash'))); }
  add(stage, acts);
  if (!ending && me === 'brute' && fight.ash.unconscious) stage.appendChild(el('p', 'status', 'No rule says whether Brute goes on. You choose.'));
  if (story.length) { const l = el('ol', 'story'); l.tabIndex = 0; l.setAttribute('aria-label', 'The fight so far'); story.forEach(t => l.appendChild(el('li', '', t))); stage.appendChild(l); l.scrollTop = l.scrollHeight; }
  const first = acts.querySelector('button'); if (first && stage.dataset.pressed) first.focus({ preventScroll: true }); stage.dataset.pressed = '1';
}
function turn(log) { fight = A.nextTurn(fight, log); due = fight.turn === 'ash' && fight.ash.hitPoints === 0 && !fight.ash.stable && !fight.ash.dead; }
function finish() {
  ending = fight.brute.dead ? 'won' : fight.ash.dead ? 'dead' : fight.ash.stable ? 'stable' : null; if (!ending) return false;
  go('end', ending === 'won' ? 'You won' : 'You lost');
  const coins = A.coinsSaid(fighters.ash.purse), things = Object.values(fighters.ash.has).reduce((a, b) => a + b, 0);
  tell(ending === 'won' ? 'finished' : 'stuck', ending === 'won' ? 'Brute is dead' : ending === 'dead' ? 'Ash is dead' : 'Ash is Stable', (ending === 'won' ? 'Ash has ' + fight.ash.hitPoints + ' Hit Points left, ' : ending === 'dead' ? 'Left behind: ' : 'Alive, and out of the fight. Still in the purse: ') + coins + ' and ' + number(things) + (things === 1 ? ' thing.' : ' things.'));
  return true;
}
function dodge() {
  const log = [{ id: 'BR-fight.dodge', says: 'Ash takes the Dodge action. It lasts until Ash’s next turn starts.', key: true }];
  fight = { ...fight, ash: { ...fight.ash, dodging: true } }; dice = []; story.push('Ash takes the Dodge action.'); turn(log); light(log); tell('', 'Ash dodges', 'Brute’s attack will have Disadvantage. Now it is Brute’s turn.'); drawFight();
}
function attack(by) {
  const log = [], name = by === 'ash' ? 'Ash' : 'Brute', foe = by === 'ash' ? 'Brute' : 'Ash';
  let a = A.startAttack(fight, A.newAttack(by), log);
  if (a.refused) { dice = []; light(log); tell('no', 'Not allowed', log[0].says + ' ' + RULE[log[0].id].words); drawFight(); return; }
  const two = a.advantage !== a.disadvantage, first = roll(20), second = two ? roll(20) : undefined;
  a = A.judgeAttack(fight, A.rollAttack(a, first, second, log), log);
  dice = [{ kind: 'd20', n: first, on: a.die === first, label: a.die === first ? 'counts' : '' }]; if (two) dice.push({ kind: 'd20', n: second, on: a.die === second && first !== second, label: a.die === second && first !== second ? 'counts' : '' });
  let text = name + ' misses.';
  if (a.lands) {
    const d = roll(DAMAGE_DIE), more = a.critical ? roll(DAMAGE_DIE) : undefined; a = A.rollDamage(fight, a, d, more, log);
    dice.push({ kind: 'd8', n: d, on: true, label: 'damage' }); if (a.critical) dice.push({ kind: 'd8', n: more, on: true, label: 'damage' });
    fight = { ...fight, [a.on]: A.takeDamage(fight[a.on], a.dealt, a.critical, log) }; text = name + (a.critical ? ' lands a Critical Hit' : ' hits') + ' for ' + a.dealt + '.';
  }
  story.push(text);
  if (!finish()) { turn(log); const f = fight[a.on]; tell(a.lands && by === 'brute' ? 'no' : '', text, (a.lands ? foe + ' has ' + f.hitPoints + (f.hitPoints === 1 ? ' Hit Point. ' : ' Hit Points. ') : '') + (due ? 'Ash is down. Roll a Death Saving Throw.' : 'Now it is ' + foe + '’s turn.')); }
  light(log); drawFight();
}
function save() {
  const log = [], die = roll(20), now = A.rollAtZero(fight.ash, die, log); fight = { ...fight, ash: now }; due = false; dice = [{ kind: 'd20', n: die, on: true, label: 'saving throw' }];
  story.push('Ash rolls ' + die + ' on a Death Saving Throw.');
  if (!finish()) {
    if (now.unconscious) { turn(log); tell('', 'The die shows ' + die, 'Successes ' + now.successes + ', failures ' + now.failures + '. Three of a kind decide.'); }
    else tell('', 'A 20: Ash wakes', 'Ash has 1 Hit Point, is still Prone, and it is Ash’s turn.');
  }
  light(log); drawFight();
}

/* every rule, beside the very functions the adventure is running */
const book = $('rulebook'); book.textContent = '';
[['fight', 'The fight'], ['shop', 'The shop']].forEach(([part, title]) => {
  const rules = A.RULES.filter(r => r.id.startsWith('BR-' + part + '.')), d = fold(title + ': all ' + rules.length + ' rules', 'book-' + part);
  rules.forEach(r => { const x = el('div', 'rrule'); x.id = r.id; add(x, add(el('div'), el('span', 'rid', r.id), el('p', '', r.words), el('p', 'origin' + (r.from.startsWith('Our') ? ' ours' : ''), r.from + '.')), both(r)); d.appendChild(x); });
  book.appendChild(d);
});
const glue = fold('How the rules are put together', 'book-glue');
add(glue, el('p', '', 'These functions ask the rules in order, and note which rule said what. They are in JavaScript only.'));
glue.addEventListener('toggle', () => { if (glue.open && glue.children.length < 3) A.GLUE.forEach(f => glue.appendChild(code('JavaScript', f.toString()))); }); book.appendChild(glue);

$('play').hidden = false; start(false);
}());
