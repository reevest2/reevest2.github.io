// "Change the fight" and "Try to break it" on demo.html. The rules themselves are in rules.js.
(function () {
'use strict';
var T = window.TwoFighters, bench = document.getElementById('bench');
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
function die(id, v) { var d = el('div', 'die'); d.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#' + id + '"/></svg>'; d.appendChild(el('b', '', String(v))); d.appendChild(el('i')); return d; }

if (bench && T) {
  var s = T.merge(T.START, {}, {}), off = {}, at = -1;            // at: -1 shows the whole answer, 0 and up is one step
  var stage = bench.querySelector('.stage'), dice = stage.querySelector('.dice'), brute = stage.querySelector('.b2'), stamp = stage.querySelector('.stamp');
  var hp = stage.querySelector('[data-hp]'), life = stage.querySelector('.b2 .life i'), ac = stage.querySelector('[data-ac]');
  var answer = bench.querySelector('.answer'), list = bench.querySelector('.rules'), rest = bench.querySelector('[data-rest]'), line = bench.querySelector('.now-line'), live = bench.querySelector('[data-live]');
  var SLIDES = [['firstDie', 'First die', 1, 20], ['secondDie', 'Second die', 1, 20], ['damageDie', 'Damage die', 1, 8], ['secondDamageDie', 'Second damage die, for a Critical Hit', 1, 8], ['attackBonus', 'Ash’s attack bonus', 0, 10], ['armorClass', 'Brute’s Armor Class', 5, 30], ['damageBonus', 'Ash’s damage bonus', 0, 8], ['hitPoints', 'Brute’s Hit Points', 1, 30]];
  var CHIPS = [['Brute', [['bruteDodging', 'took the Dodge action'], ['bruteRestrained', 'is Restrained'], ['bruteProne', 'is Prone'], ['bruteUnconscious', 'is Unconscious'], ['bruteResistant', 'has Resistance'], ['bruteVulnerable', 'has Vulnerability']]],
    ['Ash', [['ashPoisoned', 'is Poisoned'], ['ashProne', 'is Prone'], ['ashRestrained', 'is Restrained'], ['ashUnconscious', 'is Unconscious'], ['farAway', 'is far away'], ['notMine', 'attacks on Brute’s turn']]]];
  var inputs = {}, chips = {}, full = 11, opened = {};

  SLIDES.forEach(function (d) {
    var l = el('label', 'slide'), o = el('output', '', s[d[0]]), i = el('input'); i.type = 'range'; i.min = d[2]; i.max = d[3]; i.value = s[d[0]]; i.id = 'bench-' + d[0];
    l.appendChild(el('span', '', d[1])); l.appendChild(o); l.appendChild(i); inputs[d[0]] = [i, o];
    i.addEventListener('input', function () { s[d[0]] = Number(i.value); o.textContent = i.value; at = -1; draw(); });
    bench.querySelector(/Die$/.test(d[0]) ? '[data-dice]' : '[data-numbers]').appendChild(l);
  });
  CHIPS.forEach(function (g) {
    var box = bench.querySelector('[data-chips]'), row = el('div', 'chips'); box.appendChild(el('h4', '', g[0] + ' …')); box.appendChild(row);
    g[1].forEach(function (c) { var b = button('chip', c[1], function () { if (c[0] === 'notMine') s.attackersTurn = !s.attackersTurn; else s[c[0]] = !s[c[0]]; if (c[0] === 'bruteUnconscious' && s.bruteUnconscious) s.bruteProne = true; if (c[0] === 'ashUnconscious' && s.ashUnconscious) s.ashProne = true; at = -1; draw(); }); b.setAttribute('aria-label', g[0] + ' ' + c[1]); chips[c[0]] = b; row.appendChild(b); });
  });
  bench.querySelector('[data-roll]').addEventListener('click', function () { s.firstDie = r(20); s.secondDie = r(20); s.damageDie = r(8); s.secondDamageDie = r(8); at = -1; draw(); });
  bench.querySelector('[data-reset]').addEventListener('click', function () { s = T.merge(T.START, {}, {}); off = {}; at = -1; draw(); });
  function r(n) { return 1 + Math.floor(Math.random() * n); }

  function words(p, was) { return p.stamp + (p.kind === 'crit' || p.kind === 'land' ? ', and Brute has ' + p.hp + ' of ' + was + ' Hit Points left' : ''); }
  function draw(said) {
    var p = T.play(s, off), key = T.without(s, off), keys = key.map(function (k) { return k.rule; }), k;
    for (k in inputs) { inputs[k][0].value = s[k]; inputs[k][1].textContent = s[k]; }
    for (k in chips) chips[k].setAttribute('aria-pressed', String(k === 'notMine' ? !s.attackersTurn : s[k]));
    if (at >= p.steps.length) at = p.steps.length - 1;
    var one = at >= 0 ? p.steps[at] : null, last = !one || at === p.steps.length - 1, see = one || p.steps[p.steps.length - 1];
    full = s.hitPoints;
    // the picture
    brute.classList.toggle('dodging', s.bruteDodging); brute.classList.toggle('held', s.bruteRestrained);
    ac.textContent = 'Armor Class ' + s.armorClass;
    var left = see.hp !== undefined ? see.hp : s.hitPoints;
    hp.textContent = 'Hit Points ' + left + ' of ' + full; life.style.transform = 'scaleX(' + left / full + ')';
    dice.textContent = '';
    if (see.damage && one) { dice.appendChild(die('d8', s.damageDie)); if (see.twice) dice.appendChild(die('d8', s.secondDamageDie)); }
    else if (p.kind !== 'refused') {
      var known = !one || one.pick !== undefined;
      [s.firstDie, s.secondDie].forEach(function (v, i) { if (known && !p.two && i) return; var d = die('d20', v); if (known) { d.classList.add(i === p.pick ? 'on' : 'off'); d.lastChild.textContent = i === p.pick ? 'counts' : 'ignored'; } dice.appendChild(d); });
    }
    stage.className = 'stage arena'; stamp.hidden = !see.stamp;
    if (see.stamp) { stamp.textContent = see.stamp; stamp.classList.toggle('no', p.kind === 'miss' || p.kind === 'refused'); }
    if (see.stamp && (one || said)) { void stage.offsetWidth; stage.classList.add('hit', p.kind === 'refused' ? 'refused' : p.kind); }
    // the words
    answer.textContent = '';
    if (one) {
      answer.appendChild(el('p', 'status', 'Step ' + (at + 1) + ' of ' + p.steps.length));
      var h = el('h3', '', one.title); h.tabIndex = -1; answer.appendChild(h); answer.appendChild(el('p', 'why', one.says));
      one.rules.forEach(function (n) { var q = el('p', 'status'); q.appendChild(el('b', '', 'Rule ' + n + '. ')); q.appendChild(document.createTextNode(T.RULES[n])); answer.appendChild(q); });
    } else {
      answer.appendChild(el('p', 'out', p.stamp));
      var ol = el('ol', 'chain'); p.steps.slice(1).concat(p.steps.length === 1 ? p.steps : []).forEach(function (x) { ol.appendChild(el('li', '', x.says)); }); answer.appendChild(ol);
      var other = el('div', 'other'); other.appendChild(el('p', '', 'What would have happened otherwise?'));
      if (key.length) other.appendChild(el('p', '', 'Say rule ' + key[0].rule + ' did not exist (“' + T.RULES[key[0].rule].split('. ')[0].replace(/\.$/, '') + '”). Then: ' + words(key[0].then, full).replace(/^It /, 'it ').replace(/^Critical/, 'a Critical').replace(/^Not allowed/, 'not allowed') + '.'));
      else if (p.die && p.die > 1 && p.die < 20) { var need = s.armorClass - s.attackBonus; other.appendChild(el('p', '', need > 19 ? 'Only a 20 on the die would hit.' : 'Ash needed ' + Math.max(2, need) + ' or more on the die that counts. It showed ' + p.die + '.')); }
      else other.appendChild(el('p', '', 'Take away any one rule, and the answer stays the same.'));
      other.firstChild.style.fontWeight = '700'; answer.appendChild(other);
    }
    var row = el('div', 'btns');
    if (one) {
      var back = button('btn slim line', 'Back', function () { at--; draw(); focus('.answer h3'); }); if (!at) { back.disabled = true; back.style.opacity = '.45'; }
      row.appendChild(back);
      if (!last) row.appendChild(button('btn slim', 'Next step', function () { at++; draw(true); focus('.answer h3'); }));
      row.appendChild(button('btn slim' + (last ? '' : ' line'), 'Show it all', function () { at = -1; draw(); focus('[data-walk]'); }));
    } else { var w = button('btn slim', 'Step through this turn', function () { at = 0; draw(); focus('.answer h3'); }); w.setAttribute('data-walk', ''); row.appendChild(w); }
    answer.appendChild(row);
    // the rules
    var active = document.activeElement && document.activeElement.getAttribute('data-rule');
    var lit = one ? one.rules : p.used, open = rest.parentNode.open; list.textContent = ''; rest.textContent = '';
    Object.keys(T.RULES).map(Number).forEach(function (n) {
      var li = el('li'), t = el('span'), used = lit.indexOf(n) >= 0, isKey = used && keys.indexOf(n) >= 0;
      if (used) li.classList.add('lit'); if (isKey) li.classList.add('key'); if (off[n]) li.classList.add('off');
      t.appendChild(el('b', '', n + '. ')); t.appendChild(document.createTextNode(T.RULES[n]));
      if (isKey) t.appendChild(el('span', 'mark', 'This one decided it')); li.appendChild(t);
      if (T.FIXED.indexOf(n) >= 0) li.appendChild(el('span', 'stay', 'always on'));
      else { var b = button('flip', off[n] ? 'Off' : 'On', function () { if (off[n]) delete off[n]; else off[n] = true; at = -1; draw(); }); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!off[n])); b.setAttribute('aria-label', 'Rule ' + n); b.setAttribute('data-rule', n); li.appendChild(b); }
      if (window.Written) [['js', window.Written.js(T.code(n))], ['specl', window.Written.speclFor(n)]].forEach(function (w) {
        var id = w[0] + n; w[1].open = !!opened[id]; w[1].addEventListener('toggle', function () { opened[id] = w[1].open; }); (w[0] === 'js' ? li : li.lastChild).appendChild(w[1]);
      });
      (p.used.indexOf(n) >= 0 || off[n] ? list : rest).appendChild(li);
    });
    rest.parentNode.open = open;
    if (active) { var f = bench.querySelector('[data-rule="' + active + '"]'); if (f) f.focus({ preventScroll: true }); }
    var decided = keys.length ? 'Rule ' + keys[0] + ' decided it.' : p.kind === 'refused' ? '' : 'The numbers decided it.';
    line.textContent = ''; line.appendChild(document.createTextNode(p.stamp + '. ')); line.appendChild(el('span', '', 'Brute has ' + p.hp + ' of ' + full + ' Hit Points. ' + decided));
    live.textContent = one ? 'Step ' + (at + 1) + '. ' + one.says : words(p, full) + '. ' + decided;
  }
  function focus(q) { var e = bench.querySelector(q); if (e) e.focus({ preventScroll: true }); }
  draw(); bench.hidden = false;
  var c = T.check(), told = document.getElementById('bench-check');
  if (told) told.textContent = 'When this page opened, this part tried itself on ' + c.all + ' of our 28 known cases. It got ' + c.right + ' of ' + c.all + ' right. The other ' + (28 - c.all) + ' are about things it does not do, such as healing.';
}

// Try to break it: three real gaps in the rules, found on 24 December 2026. The cards are drawn by hand here.
var lab = document.getElementById('gap');
if (lab) {
  var side = lab.querySelector('[data-card]'), a = lab.querySelector('#gap-ash'), b = lab.querySelector('#gap-brute'), shown = '';
  var CARDS = {
    tie: { q: function () { return 'Ash and Brute both have ' + a.value + '. Who goes first?'; }, why: 'Rule 1 says “the fighter with the higher Initiative goes first”. Here nobody is higher. As written, nobody ever gets a turn.', a: ['Ash', 'Brute', 'The people at the table decide'], then: 'The open rules leave this one to the people at the table.' },
    miss: { q: function () { return 'The attack missed. May Ash roll damage anyway?'; }, why: 'Rule 17 says how much damage. No rule here says that damage only comes after a hit.', a: ['No, only after a hit', 'Yes'], then: 'You may think it is obvious. A program does not know what is obvious.' },
    dead: { q: function () { return 'Brute is dead. May Brute attack?'; }, why: 'Rule 4 stops an Incapacitated fighter. No rule here stops a dead one.', a: ['No, of course not', 'Yes'], then: 'Everybody at the table knows. It was still not written down.' }
  };
  var show = function (name) {
    if (!name) { shown = ''; side.className = 'quiet-card'; side.textContent = ''; side.appendChild(el('p', '', 'No question. ' + (Number(a.value) > Number(b.value) ? 'Ash' : 'Brute') + ' has the higher Initiative and goes first. Rule 1 covers it.')); return; }
    var c = CARDS[name], again = shown === name; shown = name; side.textContent = ''; side.className = 'qcard' + (again ? '' : ' fresh');
    side.appendChild(el('p', 'tagline', 'Question: the rules do not say')); side.appendChild(el('h3', '', c.q())); side.appendChild(el('p', '', c.why));
    var row = el('div', 'chips'), out = el('p'); out.setAttribute('aria-live', 'polite'); out.style.marginTop = '14px';
    c.a.forEach(function (t) { var x = button('chip', t, function () { [].forEach.call(row.children, function (y) { y.setAttribute('aria-pressed', String(y === x)); }); out.textContent = 'You picked “' + t + '”. ' + c.then + ' Now it has been decided once, by a person. Left unasked, each builder picks for itself and may not tell you.'; }); x.setAttribute('aria-pressed', 'false'); row.appendChild(x); });
    side.appendChild(row); side.appendChild(out);
  };
  var slid = function () { a.previousElementSibling.textContent = a.value; b.previousElementSibling.textContent = b.value; show(a.value === b.value ? 'tie' : ''); };
  a.addEventListener('input', slid); b.addEventListener('input', slid);
  [].forEach.call(lab.querySelectorAll('[data-try]'), function (x) { x.addEventListener('click', function () { if (x.getAttribute('data-try') === 'tie') { b.value = a.value; slid(); } else show(x.getAttribute('data-try')); if (window.innerWidth < 900) side.scrollIntoView({ block: 'nearest' }); }); });
  slid(); lab.hidden = false;
}
}());
