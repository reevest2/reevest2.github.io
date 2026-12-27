// "Show the rule as written": one small panel, used wherever a page shows a rule.
// JavaScript comes first, as text taken from the functions the site runs. SpecL, our earlier notation, stays as a smaller second control.
(function () {
'use strict';
var T = window.TwoFighters, SAID = 'SpecL is our earlier notation. We keep it for testing. It is no longer the main way.';
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function fold(cls, title, inside) { var d = el('details', cls); d.appendChild(el('summary', '', title)); inside.forEach(function (x) { d.appendChild(x); }); return d; }
function js(code) { var p = el('pre', 'js-code', code); p.tabIndex = 0; p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'The rule in JavaScript'); return fold('as-written', 'Show the rule as written', [p]); }
function specl(lines, many) { lines.classList.add('code'); return fold('as-specl', 'The same ' + (many ? 'rules' : 'rule') + ' in SpecL, our earlier notation', [el('p', 'small', SAID), lines]); }
// The SpecL lines have one home, the page of the rules. They are fetched from there when somebody opens them.
var page;
function linesOf(n) {
  page = page || fetch('two-fighters-documents.html').then(function (r) { return r.text(); }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); });
  return page.then(function (doc) { return document.importNode(doc.getElementById('rule-' + n).closest('.rrule').querySelector('.code'), true); });
}
function speclFor(n) {
  var box = el('div', '', 'One moment.'), d = specl(box);
  d.addEventListener('toggle', function () {
    if (!d.open || d.got) return; d.got = true;
    linesOf(n).then(function (c) { box.textContent = ''; [].slice.call(c.childNodes).forEach(function (x) { box.appendChild(x); }); }, function () {
      page = null; d.got = false; box.textContent = ''; var a = el('a', '', 'Read these lines on the page of the rules.'); a.href = 'two-fighters-documents.html#rule-' + n; box.appendChild(a); });
  });
  return d;
}
window.Written = { js: js, specl: specl, speclFor: speclFor, fold: fold };

// Pages that already carry the SpecL lines: put the JavaScript before them, and make SpecL the second control.
if (T) [].forEach.call(document.querySelectorAll('details.specl'), function (d) {
  var row = d.closest('.rrule'), ns = d.getAttribute('data-rules') ? d.getAttribute('data-rules').split(' ') : [].map.call(row ? row.querySelectorAll('.lineof') : [], function (p) { return p.id.replace('rule-', ''); });
  if (!ns.length) return;
  var have = ns.filter(function (n) { return T.code(n); }), box = el('div', 'forms');
  d.parentNode.insertBefore(box, d);
  if (have.length) { var one = js(have.map(T.code).join('\n\n')); if (have.length > 1) one.firstChild.textContent = 'Show these rules as written'; box.appendChild(one); }
  var none = ns.filter(function (n) { return !T.code(n); });
  if (none.length) box.appendChild(el('p', 'small', (ns.length === 1 ? 'This rule is' : none.length === ns.length ? 'These rules are' : 'Rule ' + none.join(' and ') + ' is') + ' not in JavaScript here yet, because the demo does not play it.'.replace('play it', ns.length > 1 && none.length === ns.length ? 'play them' : 'play it')));
  d.className = 'as-specl'; d.firstElementChild.textContent = 'The same rule in SpecL, our earlier notation'.replace('rule', ns.length > 1 ? 'rules' : 'rule'); if (!have.length) d.firstElementChild.textContent = 'See it in SpecL, our earlier notation';
  box.appendChild(d);
});
}());
