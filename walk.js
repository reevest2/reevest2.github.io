/* How it works: the guided walk. One stage that stays put; its pictures are in the templates of how-it-works.html. */
(function () {
  var start = document.getElementById('walk'), box = document.getElementById('stage'), body = box.querySelector('.wbody'),
    count = box.querySelector('.wcount'), dots = box.querySelector('.dots'), back = box.querySelector('.wback'), next = box.querySelector('.wnext'),
    pages = document.querySelectorAll('[data-walk]'), steps = pages.length - 1, at = 0,
    rest = [].filter.call(document.body.children, function (e) { return e !== box && e.tagName !== 'SCRIPT'; });
  for (var i = 0; i < steps; i++) dots.append(document.createElement('i'));
  function show(n) {
    at = n;
    body.replaceChildren(pages[n].content.cloneNode(true));
    body.classList.remove('in'); void body.offsetWidth; body.classList.add('in'); body.scrollTop = 0;
    count.textContent = n < steps ? 'Step ' + (n + 1) + ' of ' + steps : 'The end';
    [].forEach.call(dots.children, function (d, k) { d.className = k === n ? 'now' : k < n ? 'done' : ''; });
    back.disabled = n === 0; next.hidden = n === steps;
    var press = body.querySelector('[data-do]'); next.classList.toggle('plain', !!press);
    var say = body.querySelector('.wsay'); say.tabIndex = -1; say.focus({ preventScroll: true });
  }
  /* A press on the ringed thing: bring up the next question, or show what comes after. */
  function press(b) {
    var hidden = body.querySelectorAll('.qs [hidden]');
    if (hidden.length) { hidden[0].hidden = false; if (hidden.length > 1) return; }
    body.querySelectorAll('.before').forEach(function (e) { e.hidden = true; });
    body.querySelectorAll('.after').forEach(function (e) { e.hidden = false; });
    b.classList.remove('ringed'); b.disabled = true; if ('once' in b.dataset) b.hidden = true; body.classList.add('pressed'); next.classList.remove('plain'); next.focus({ preventScroll: true });
    var last = [].slice.call(body.querySelectorAll('.after')).pop(); last.scrollIntoView({ block: 'nearest' });
  }
  function open() { rest.forEach(function (e) { e.inert = true; }); box.hidden = false; document.documentElement.classList.add('still'); show(0); }
  function leave() { box.hidden = true; rest.forEach(function (e) { e.inert = false; }); document.documentElement.classList.remove('still'); start.focus({ preventScroll: true }); }
  back.onclick = function () { if (at) show(at - 1); };
  next.onclick = function () { if (at < steps) show(at + 1); };
  box.querySelector('.wleave').onclick = leave;
  body.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do]'); if (b && !b.disabled) press(b);
    if (e.target.closest('[data-leave]')) leave();
  });
  addEventListener('keydown', function (e) {
    if (box.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') leave();
    if (e.key === 'ArrowRight') next.click();
    if (e.key === 'ArrowLeft') back.click();
  });
  /* Tab stays inside the walk. */
  box.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var all = [].filter.call(box.querySelectorAll('button,a'), function (b) { return !b.disabled && b.getClientRects().length; }), first = all[0], last = all[all.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  });
  start.onclick = open; start.hidden = false;
})();
