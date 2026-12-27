// "Show the JavaScript and the Python": one panel, used wherever a page of this site shows a rule.
// The JavaScript is the text of the functions the pages run (rules.js). The Python comes from two_fighters.py, its line-for-line twin.
// Ten rules the demo does not play come from trial-rules.js: both languages, from our trial of a bigger Two Fighters.
(function () {
'use strict';
var T = window.TwoFighters, TRIAL = window.TrialRules || {}, LABEL = 'Show the JavaScript and the Python', source;
var RUNS = 'The demo runs the JavaScript. The Python is the same rule, written by hand. Both give the same answers on our 17 known cases, checked on 27 December 2026.';
var TRIED = 'The demo does not play this rule. This JavaScript and Python are from our trial of a bigger Two Fighters, each written by an AI with a small library made for that trial.';
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function fold(title, inside) { var d = el('details', 'as-written'); d.appendChild(el('summary', '', title)); inside.forEach(function (x) { d.appendChild(x); }); return d; }
function code(language, text) { var p = el('pre', 'js-code', text); p.tabIndex = 0; p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'The rule in ' + language); return p; }
function form(language, text) { var d = el('div'); d.appendChild(el('p', 'lang', language)); d.appendChild(code(language, text)); return d; }
function python(ns) {
  source = source || fetch('two_fighters.py').then(function (r) { if (!r.ok) throw 0; return r.text(); });
  return source.then(function (t) {
    var rules = {}; t.replace(/\r/g, '').split(/\n\n\n/).forEach(function (part) { var m = part.match(/^def rule(\d+)_/); if (m) rules[m[1]] = part.trim(); });
    return ns.map(function (n) { return rules[n]; }).join('\n\n');
  });
}
// ns: the numbers of the rules to show together
function both(ns, note) {
  var pair = el('div', 'pair'), mine = ns.filter(function (n) { return T && T.code(n); }), rest = ns.filter(function (n) { return mine.indexOf(n) < 0 && TRIAL[n]; });
  var d = fold(LABEL, [pair, el('p', 'small', (mine.length ? RUNS : TRIED) + (note ? ' ' + note : ''))]);
  if (mine.length) {
    pair.appendChild(form('JavaScript', mine.map(T.code).join('\n\n')));
    var py = form('Python', 'One moment.'), text = py.lastChild; pair.appendChild(py);
    d.addEventListener('toggle', function () {
      if (!d.open || d.got) return; d.got = true;
      python(mine).then(function (t) { text.textContent = t; }, function () { source = null; d.got = false; text.textContent = 'The Python could not be fetched. Close this and open it again.'; });
    });
  }
  if (rest.length) {
    if (mine.length) d.appendChild(el('p', 'small', 'Rule ' + rest.join(' and ') + ': ' + TRIED.charAt(0).toLowerCase() + TRIED.slice(1)));
    var second = mine.length ? el('div', 'pair') : pair; if (mine.length) d.appendChild(second);
    second.appendChild(form('JavaScript', rest.map(function (n) { return TRIAL[n].js; }).join('\n\n'))); second.appendChild(form('Python', rest.map(function (n) { return TRIAL[n].py; }).join('\n\n')));
    if (rest.indexOf('28') >= 0) d.appendChild(el('p', 'small', 'For rule 28 this JavaScript holds only the part about a 1.'));
  }
  return d;
}
// A game that has no Python yet
function js(text) { return fold('Show the JavaScript', [code('JavaScript', text)]); }
window.Written = { both: both, js: js };

[].forEach.call(document.querySelectorAll('[data-code]'), function (box) { box.textContent = ''; box.appendChild(both(box.getAttribute('data-code').split(' '), box.getAttribute('data-note'))); });
// The one link to the earlier notation opens its fold.
function open() { var s = document.getElementById('specl'); if (s && location.hash === '#specl') { s.open = true; s.scrollIntoView(); } }
window.addEventListener('hashchange', open); open();
}());
