/* The practice: one thing ringed at a time. The app's pages are in the templates of try-it.html. */
(function () {
  var box = document.getElementById('practice'), guide = document.getElementById('guide-now'), page = document.getElementById('app-page'),
    opener = document.getElementById('start'), rule = document.getElementById('the-rule'), note = '', at = 0;
  var steps = [
    { page: 'priya-open', ring: 'take', who: 'You are Priya, a gardener. It is midday on Monday 7 June.', say: 'Wednesday evening is free. Press “Take it”.' },
    { page: 'priya-taken', ring: 'who', who: 'You are Priya.', say: 'It is yours: the page now says “You, Priya”.', next: 'Next' },
    { page: 'derek-refused', ring: 'reason', who: 'Now you are Derek. It is midday on Tuesday 8 June. You already have Monday and Thursday.', say: 'Saturday is free, but there is no “Take it”. Read why.', next: 'Show me the rule' },
    { page: 'derek-refused', ring: 'reason', who: 'You are Derek.', say: 'This is the rule that said no.', rule: true }
  ];
  function button(text, cls, does) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = does; return b; }
  function line(cls, text) { var p = document.createElement('p'); p.className = cls; p.textContent = text; return p; }
  function draw(focus) {
    var s = steps[at], say = line('say', s.say), go = document.createElement('div');
    page.replaceChildren(document.getElementById(s.page).content.cloneNode(true));
    var ringed = page.querySelector('[data-name=' + s.ring + ']'); ringed.setAttribute('data-ring', '');
    say.tabIndex = -1; go.className = 'go';
    guide.replaceChildren(line('small', 'Step ' + (at + 1) + ' of ' + steps.length + '. ' + s.who), say);
    if (note) guide.append(line('small', note));
    if (s.rule) guide.append(rule.content.cloneNode(true));
    if (s.next) go.append(button(s.next, 'btn', function () { move(at + 1); }));
    if (s.rule) go.append(button('Start again', 'btn plain', function () { move(0); }));
    go.append(button('Leave', 'quiet', leave)); guide.append(go);
    if (focus) { say.focus({ preventScroll: true }); show(ringed); }
  }
  /* Brings the guide under the top row, and scrolls on if the ringed thing would be out of sight. */
  function show(ringed) {
    guide.classList.toggle('stays', !steps[at].rule);
    var top = box.getBoundingClientRect().top + scrollY - 60, low = steps[at].rule ? 0 : ringed.getBoundingClientRect().bottom + scrollY - innerHeight + 24;
    scrollTo(0, Math.max(top, low));
  }
  function move(n) { at = n; note = ''; draw(true); }
  function leave() { box.hidden = true; opener.hidden = false; var b = opener.querySelector('button'); b.focus({ preventScroll: true }); opener.scrollIntoView({ block: 'center' }); }
  page.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.name === 'take' && at === 0) return move(1);
    note = '“' + b.textContent + '” is not part of this practice, so nothing was changed.'; draw(true);
  });
  opener.querySelector('button').onclick = function () { opener.hidden = true; box.hidden = false; move(0); };
  opener.hidden = false;
})();
