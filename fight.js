// Two Fighters: this REPLAYS cases from the checked answer key. Under each case it also shows the rules as JavaScript, and runs them (rules.js) to compare.
// The numbers and outcomes are those of the answer key's cases 2, 4, 8, 12, 13 and 15. See ../demo-cases.md.
(function () {
'use strict';
var still = window.matchMedia('(prefers-reduced-motion: reduce)');
var TRIAL = 'The rule player got this one right in our trial.';
var LANDED = document.body.getAttribute('data-sums') === 'landed';
var TESTING = LANDED ? 'The rule player gets this one right in our tests.' : 'This one needs sums. The rule player gets it right in testing; sums are not released yet.';
var CASES = {
  strike: { n: 4, dice: [8], on: 0, end: 'land', stamp: 'It hits', rule: 13, status: TESTING, more: true,
    chain: ['The die shows 8', '8, plus Ash’s attack bonus of 5, is 13', 'Brute’s Armor Class is 13, and equal is enough', 'The attack hits'],
    why: 'It hits because 8 plus 5 is 13, which reaches Brute’s Armor Class of 13.',
    note: LANDED ? 'From our tests.' : 'From the version in testing.',
    laws: [13, 14, 15], set: { bruteDodging: false, firstDie: 8 },
    specl: ['derive BR-fight.reaches~1 for attack as a: a.counts + a.attacker.attack-bonus >= a.target.armour',
      'derive BR-fight.lands~1 for attack as a: a.counts = 20 or (a.counts != 1 and BR-fight.reaches(a))',
      'does BR-fight.result~1 on CMD-attack.judge for attack as a when BR-fight.lands(a) and not BR-fight.critical(a): result = hit'] },
  dodge: { n: 12, dodging: 1, dice: [20, 1], on: 1, at: 3, end: 'miss', stamp: 'It misses', rule: 12, status: TRIAL,
    chain: ['The dice show 20 and 1', 'Brute took the Dodge action, and can see Ash', 'So the attack has Disadvantage', 'With Disadvantage, the lower die counts: the 1', 'A 1 always misses'],
    why: 'It misses because Brute took the Dodge action, so the attack has Disadvantage: the lower die counts, and a 1 always misses.',
    after: 'Then Brute’s next turn starts, and the benefits of the Dodge action end.',
    note: 'From the trial. This version does not ask whether Brute can see Ash; the case says so.',
    laws: [12, 5, 15], set: { bruteDodging: true, firstDie: 20, secondDie: 1 },
    specl: ['derive BR-fight.disadvantage~1 for attack as a:', '  a.attacker.poisoned = yes or a.attacker.prone = yes or a.attacker.restrained = yes', '  or (a.target.prone = yes and a.near = no)', '  or (a.target.dodging = yes and a.target.unconscious = no and a.target.restrained = no)',
      'does BR-fight.die~1 on CMD-attack.roll for attack as a', '  when BR-fight.disadvantage(a) and not BR-fight.advantage(a) and given.first > given.second: die-that-counts = given.second',
      'does POL-fight.one-misses~1 for each attack as a when a.die-that-counts = 1: result = miss',
      'does BR-fight.dodge~1 on CMD-creature.start-turn for creature as c: dodging = value no'] },
  held: { n: 8, held: 1, dice: [3, 20], on: 1, at: 3, end: 'crit', stamp: 'Critical Hit', rule: 10, status: TRIAL,
    chain: ['The dice show 3 and 20', 'Brute is Restrained', 'Attacks against a Restrained target have Advantage', 'With Advantage, the higher die counts: the 20', 'A 20 is a Critical Hit'],
    why: 'It is a Critical Hit because Brute is Restrained, so the attack has Advantage: the higher die counts, and it is a 20.',
    note: 'From the trial.',
    laws: [10, 5, 14], set: { bruteDodging: false, bruteRestrained: true, firstDie: 3, secondDie: 20 },
    specl: ['derive BR-fight.advantage~1 for attack as a:', '  (a.target.prone = yes and a.near = yes) or a.target.restrained = yes or a.target.unconscious = yes',
      'does BR-fight.die~1 on CMD-attack.roll for attack as a', '  when BR-fight.advantage(a) and not BR-fight.disadvantage(a) and given.first < given.second: die-that-counts = given.second',
      'does POL-fight.twenty-lands~1 for each attack as a when a.die-that-counts = 20: result = critical'] },
  both: { n: 13, dodging: 1, held: 1, dice: [2, 20], on: 1, at: 4, end: 'crit', stamp: 'Critical Hit', rule: 12, status: TRIAL,
    chain: ['The dice show 2 and 20', 'Brute took the Dodge action', 'But Brute is Restrained, so the benefits of the Dodge action are lost', 'Attacks against a Restrained target have Advantage', 'With Advantage, the higher die counts: the 20', 'A 20 is a Critical Hit'],
    why: 'It is a Critical Hit because a Restrained fighter loses the benefits of the Dodge action, and attacks against them have Advantage: the higher die counts, and it is a 20.',
    note: 'From the trial.',
    laws: [12, 10, 5, 14], set: { bruteDodging: true, bruteRestrained: true, firstDie: 2, secondDie: 20 },
    specl: ['derive BR-fight.disadvantage~1 for attack as a:', '  a.attacker.poisoned = yes or a.attacker.prone = yes or a.attacker.restrained = yes', '  or (a.target.prone = yes and a.near = no)', '  or (a.target.dodging = yes and a.target.unconscious = no and a.target.restrained = no)',
      'derive BR-fight.advantage~1 for attack as a:', '  (a.target.prone = yes and a.near = yes) or a.target.restrained = yes or a.target.unconscious = yes',
      'does BR-fight.die~1 on CMD-attack.roll for attack as a', '  when BR-fight.advantage(a) and not BR-fight.disadvantage(a) and given.first < given.second: die-that-counts = given.second',
      'does POL-fight.twenty-lands~1 for each attack as a when a.die-that-counts = 20: result = critical'] },
  turn: { n: 2, dice: [], on: -1, end: 'refused', stamp: 'Not allowed', rule: 3, status: TRIAL,
    chain: ['It is Ash’s turn', 'Brute attacks, and it is not a Reaction', 'You attack on your own turn', 'Not allowed'],
    why: 'It is not allowed because it is Ash’s turn, not Brute’s.',
    note: 'From the trial.',
    laws: [3], set: { bruteDodging: false, attackersTurn: false },
    specl: ['refuse BR-fight.turn~1 on CMD-attack.declare when given.fight.turn-of != given.attacker with ERR-attack.not-your-turn'] },
  damage: { n: 15, dice: [5], small: 1, on: 0, end: 'land', stamp: '8 damage', hp: 3, rule: 17, status: TESTING,
    chain: ['Ash’s attack has hit. The damage die shows 5', '5, plus Ash’s damage bonus of 3, is 8', '11 Hit Points, less 8, is 3', 'Brute has 3 Hit Points left'],
    why: 'Brute goes from 11 Hit Points to 3 because the attack deals 5 plus 3, which is 8.',
    note: (LANDED ? '' : 'From the version in testing. ') + 'Shortened: the steps for penalties, resistance and vulnerability are left out, because none applies here.',
    laws: [17, 22], set: { bruteDodging: false, firstDie: 10, damageDie: 5 },
    specl: ['derive BR-fight.damage~1 for attack as a gives number: larger(a.rolled + a.attacker.damage-bonus, 0)',
      'does BR-fight.hurt~1 on CMD-attack.roll-damage for attack as a:', '  each creatures of a.fight as c where c = a.target: c.hit-points = larger(c.hit-points - a.dealt, 0)'] }
};
var ORDER = ['strike', 'dodge', 'held', 'both', 'turn', 'damage'];

function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
function use(id) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#' + id + '"/></svg>'; }

function Fight(root) {
  var guess = root.getAttribute('data-fight') === 'guess';
  var H = guess ? 'h3' : 'h2';
  var set = { dodging: guess ? 1 : 0, held: 0 }, busy = false, seen = {}, tally = document.getElementById('tally');
  var stage = root.querySelector('.stage'), dice = stage.querySelector('.dice'), brute = stage.querySelector('.b2');
  var stampAt = stage.querySelector('.stamp'), hp = stage.querySelector('[data-hp]'), bar = stage.querySelector('.b2 .life i');
  var panel = root.querySelector('.panel'), live = root.querySelector('[data-live]');

  function wait(ms) { return new Promise(function (r) { setTimeout(r, still.matches ? 0 : ms); }); }
  function pose() { brute.classList.toggle('dodging', !!set.dodging); brute.classList.toggle('held', !!set.held); }
  function life(n) { hp.textContent = 'Hit Points ' + n + ' of 11'; bar.style.transform = 'scaleX(' + n / 11 + ')'; }
  function clear() { stage.className = 'stage arena'; stampAt.hidden = true; dice.textContent = ''; life(11); }
  function showDice(c) {
    dice.textContent = '';
    c.dice.forEach(function (v) { var d = el('div', 'die'); d.innerHTML = use(c.small ? 'd8' : 'd20'); d.appendChild(el('b', '', String(v))); d.appendChild(el('i')); dice.appendChild(d); });
  }

  function pick(focus) {
    clear(); pose(); panel.textContent = '';
    if (guess) return ask();
    dice.appendChild(el('p', '', 'Ash’s turn'));
    var h = el(H, '', 'Set the scene, then attack'); h.tabIndex = -1; panel.appendChild(h);
    [['dodging', 'Brute took the Dodge action', 'Avoiding attacks until the next turn'], ['held', 'Brute is Restrained', 'Cannot move from the spot']].forEach(function (s) {
      var b = button('sw', '', function () { set[s[0]] = set[s[0]] ? 0 : 1; b.setAttribute('aria-checked', String(!!set[s[0]])); pose(); });
      b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!!set[s[0]]));
      b.appendChild(el('span', 'k')); var t = el('span', '', s[1]); t.appendChild(el('span', 'gloss', s[2])); b.appendChild(t); panel.appendChild(b);
    });
    var row = el('div', 'btns');
    row.appendChild(button('btn', 'Attack as Ash', function () { play(set.dodging && set.held ? 'both' : set.dodging ? 'dodge' : set.held ? 'held' : 'strike'); }));
    row.appendChild(button('btn line', 'Let Brute attack now', function () { set.dodging = set.held = 0; pose(); play('turn'); }));
    panel.appendChild(row);
    panel.appendChild(el('p', 'status', 'It is Ash’s turn. The dice are fixed, so you can check the answer. Every attack starts a fresh fight.'));
    if (focus) h.focus({ preventScroll: true });
  }
  function ask() {
    showDice(CASES.dodge);
    panel.appendChild(el(H, '', 'Ash attacks. Does it hit?'));
    panel.appendChild(el('p', '', 'Brute took the Dodge action (avoiding attacks), and can see Ash. The dice show 20 and 1.'));
    var row = el('div', 'btns');
    row.appendChild(button('btn', 'It hits', function () { play('dodge', 'Not this time.'); }));
    row.appendChild(button('btn', 'It misses', function () { play('dodge', 'You called it.'); }));
    panel.appendChild(row);
    panel.appendChild(el('p', 'status', 'The dice are fixed, so you can check the answer.'));
  }

  async function play(name, said) {
    if (busy) return; busy = true;
    var c = CASES[name];
    if (name !== 'damage') clear(); else { stage.className = 'stage arena'; stampAt.hidden = true; }
    panel.textContent = '';
    var h = el(H, '', said || (name === 'damage' ? 'Damage roll' : name === 'turn' ? 'Brute attacks' : 'Ash attacks')); h.tabIndex = -1;
    var list = el('ol', 'chain live');
    panel.appendChild(h); panel.appendChild(list); h.focus({ preventScroll: true });
    var top = root.getBoundingClientRect().top;
    if (window.innerWidth < 800 && (top < 40 || top > 90)) window.scrollBy({ top: top - 64, behavior: still.matches ? 'auto' : 'smooth' });
    showDice(c); void stage.offsetWidth;
    stage.classList.add('roll', name === 'turn' ? 'go2' : 'go');
    await wait(c.dice.length ? 950 : 500);
    for (var i = 0; i < c.chain.length; i++) {
      if (i === c.chain.length - 1) {
        stage.classList.remove('roll', 'go', 'go2');
        stampAt.textContent = c.stamp; stampAt.classList.toggle('no', c.end === 'miss' || c.end === 'refused'); stampAt.hidden = false;
        stage.classList.add('hit', c.end);
        if (c.hp !== undefined) life(c.hp);
      }
      list.appendChild(el('li', i === c.chain.length - 1 ? 'end' : '', c.chain[i]));
      if (i === c.at) [].forEach.call(dice.children, function (d, k) { d.classList.add(k === c.on ? 'on' : 'off'); d.lastChild.textContent = k === c.on ? 'counts' : 'ignored'; });
      await wait(i === c.chain.length - 1 ? 350 : 620);
    }
    done(name, c); busy = false;
  }

  function done(name, c) {
    var box = el('div', 'ans');
    box.appendChild(el('p', 'why', c.why));
    if (c.after) box.appendChild(el('p', '', c.after));
    var row = el('div', 'btns');
    if (guess) { var a = el('a', 'btn', 'Play the other moves'); a.href = 'demo.html'; row.appendChild(a); }
    else {
      if (c.more) row.appendChild(button('btn slim', 'Make the damage roll', function () { play('damage'); }));
      row.appendChild(button('btn slim' + (c.more ? ' line' : ''), 'Another move', function () { set.dodging = set.held = 0; pick(true); }));
    }
    var W = window.Written, T = window.TwoFighters, forms = el('div');
    if (W && T) {
      var got = T.turn(T.merge(T.FIGHT, c.set, {})), same = c.hp === undefined ? got.stamp === c.stamp : got.hp === c.hp;
      var one = W.js(c.laws.map(T.code).join('\n\n')), lines = el('div');
      if (c.laws.length > 1) one.firstChild.textContent = 'Show the rules as written';
      one.appendChild(el('p', 'status', (same ? 'This is the JavaScript that this site runs. It ran just now on this case, and gave the same answer. ' : 'This is the JavaScript that this site runs. It ran just now on this case and gave another answer, so one of the two is wrong. ') + 'We wrote it by hand for the site.'));
      c.specl.forEach(function (l) { lines.appendChild(el('span', /^\S/.test(l) ? 'l1' : '', l.trim())); });
      var two = W.specl(lines, c.laws.length > 1); two.appendChild(el('p', 'status', c.note));
      forms.appendChild(one); forms.appendChild(two);
    }
    box.appendChild(row); box.appendChild(forms);
    var p = el('p', 'status'); p.appendChild(el('b', '', 'Known case ' + c.n + ' of 28. ')); p.appendChild(document.createTextNode(c.status + ' '));
    var r = el('a', '', 'Read the rule that decided it'); r.href = 'two-fighters-documents.html#rule-' + c.rule; p.appendChild(r);
    box.appendChild(p); panel.appendChild(box);
    live.textContent = c.stamp + '. ' + c.why;
    seen[name] = 1;
    if (tally) {
      var n = Object.keys(seen).length;
      [].forEach.call(tally.querySelectorAll('.pips li'), function (li, i) { li.classList.toggle('got', !!seen[ORDER[i]]); });
      tally.querySelector('[data-said]').textContent = n === 6 ? 'You have played all six.' : n + ' of 6 known cases played';
    }
  }
  pick(false);
}

[].forEach.call(document.querySelectorAll('[data-fight]'), Fight);
}());
