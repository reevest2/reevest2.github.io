// Lab notes. Each day is one plain text file in the folder lab-notes; days.txt lists the dates. See HOW-TO-ADD-A-DAY.md there.
(function () {
'use strict';
var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var LEARN = 'What we learned today', ODD = 'Something that surprised us', BROKE = 'What broke, and what we did about it';
var isDay = /^\d{4}-\d{2}-\d{2}$/;
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function nice(d) { var p = d.split('-'); return Number(p[2]) + ' ' + MONTHS[Number(p[1]) - 1] + ' ' + p[0]; }
function get(name) { return fetch('lab-notes/' + name, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('missing'); return r.text(); }); }
function days() { return get('days.txt').then(function (t) { return t.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(function (x) { return isDay.test(x); }).sort().reverse(); }); }
function read(text) {
  var d = { parts: {} }, part = '';
  text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (raw) {
    var l = raw.trim(), m; if (!l) return;
    if ((m = l.match(/^##\s*(.+)$/))) { part = m[1]; d.parts[part] = []; return; }
    if ((m = l.match(/^(Headline|Number means|Number|Dots|Before):\s*(.*)$/))) { d[m[1]] = m[2]; return; }
    if (part) d.parts[part].push(l.replace(/^-\s+/, ''));
  });
  return d;
}
function wrong(d) {
  var w = [], n = (d.parts[LEARN] || []).length;
  ['Headline', 'Number', 'Number means'].forEach(function (f) { if (!d[f]) w.push('The line “' + f + ':” is missing or empty.'); });
  if (d.Headline && d.Headline.length > 90) w.push('The headline is long. Try ten words.');
  if (d.Number && d.Number.length > 7) w.push('The number is too long to show large.');
  if (n < 3 || n > 5) w.push('“' + LEARN + '” has ' + n + ' lines. It should have three to five.');
  [ODD, BROKE].forEach(function (p) { if (!(d.parts[p] || []).length) w.push('The part “' + p + '” is missing or empty.'); });
  Object.keys(d.parts).forEach(function (p) { if ([LEARN, ODD, BROKE, 'Picture'].indexOf(p) < 0) w.push('The heading “' + p + '” is not one the page knows, so it is not shown.'); });
  return w;
}
function sorry(box, text) { box.textContent = ''; box.appendChild(el('p', '', text)); }

var list = document.getElementById('days');
if (list) days().then(function (all) {
  return Promise.all(all.map(function (day) { return get(day + '.txt').then(function (t) { return [day, read(t)]; }, function () { return null; }); }));
}).then(function (got) {
  got = got.filter(Boolean); if (!got.length) return sorry(list, 'No days yet.');
  list.textContent = '';
  got.forEach(function (g) {
    var li = el('li'), a = el('a'); a.href = 'lab-note.html?day=' + g[0];
    a.appendChild(el('span', 'fig-n', g[1].Number || '·')); a.appendChild(el('span', 'when', nice(g[0]))); a.appendChild(el('strong', '', g[1].Headline || 'A day in the lab')); li.appendChild(a); list.appendChild(li);
  });
}).catch(function () { sorry(list, 'The list of days could not be loaded. Please try again.'); });

var note = document.getElementById('note');
if (note) {
  var q = new URLSearchParams(location.search), day = q.get('day') || '', body = document.getElementById('note-body'), h = document.getElementById('note-title'), when = document.getElementById('note-date');
  days().then(function (all) {
    if (!isDay.test(day)) day = all[0];
    return get(day + '.txt').then(function (t) {
      var d = read(t), w = wrong(d);
      document.title = (d.Headline || 'Lab notes') + ': Specforge lab notes'; h.textContent = d.Headline || 'A day in the lab'; when.textContent = 'Lab notes, ' + nice(day);
      var set = function (id, v) { document.getElementById(id).textContent = v || ''; };
      set('n-num', d.Number); set('n-means', d['Number means']);
      var ol = document.getElementById('n-learn'); (d.parts[LEARN] || []).forEach(function (x) { var li = el('li'); li.appendChild(el('span', '', x)); ol.appendChild(li); });
      [['n-odd', ODD], ['n-broke', BROKE]].forEach(function (p) { (d.parts[p[1]] || []).forEach(function (x) { document.getElementById(p[0]).appendChild(el('p', '', x)); }); });
      if (d.Dots) { var box = document.getElementById('n-dots'); box.setAttribute('data-dots', d.Dots); if (d.Before) box.setAttribute('data-before', d.Before); box.className = 'dots'; box.hidden = false; window.makeDots(box); }
      if (q.get('check')) { var p = document.getElementById('n-check'); p.hidden = false; p.className = 'problems'; p.appendChild(el('h2', '', 'Check of this entry')); if (all.indexOf(day) < 0) w.push('The date is not in days.txt yet, so nobody will find this page.'); if (!w.length) p.appendChild(el('p', '', 'Nothing missing. Now read it against the limits.')); w.forEach(function (x) { p.appendChild(el('p', '', x)); }); }
      var i = all.indexOf(day), row = document.getElementById('n-days');
      if (i >= 0 && all[i + 1]) { var o = el('a', '', 'The day before: ' + nice(all[i + 1])); o.href = 'lab-note.html?day=' + all[i + 1]; row.appendChild(o); }
      if (i > 0) { var y = el('a', '', 'The next day: ' + nice(all[i - 1])); y.href = 'lab-note.html?day=' + all[i - 1]; row.appendChild(document.createTextNode(' ')); row.appendChild(y); }
      body.hidden = false;
    });
  }).catch(function () { h.textContent = 'There is no note for that day'; when.textContent = 'Lab notes'; });
}
}());
