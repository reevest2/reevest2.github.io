/* Plays a press on the picture on the drawn page. Copied from the trial's own page. */
(function stepper(T) {
  const $ = (q, e = document) => e.querySelector(q), all = (q, e = document) => [...e.querySelectorAll(q)], frame = $('#page'), still = matchMedia('(prefers-reduced-motion: reduce)');
  let at = T.start, turn = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, still.matches ? 40 : ms));
  const say = (who, text, more = '') => { $('.now-who').textContent = who; $('.now-say').textContent = text; $('.now-more').textContent = more; };
  function light() {
    const n = T.nodes[at];
    all('[data-state]').forEach((e) => e.classList.toggle('here', e.dataset.state === n.state || (n.state === 'none' && e.dataset.state === '')));
    all('.b.none').forEach((e) => e.classList.toggle('here', n.state === 'none'));
    all('[data-move]').forEach((e) => { const m = n.moves[e.dataset.move]; if (e.closest('.moves')) e.hidden = !!m.other; e.classList.toggle('blocked', !m.ok); e.setAttribute('aria-label', `${[...e.querySelectorAll('text')].map((t) => t.textContent).join(' ') || e.textContent}${m.ok ? '' : ', not possible now'}`); });
    const box = $('.moves'); all('button', box).sort((a, b) => a.classList.contains('blocked') - b.classList.contains('blocked') || a.dataset.n - b.dataset.n).forEach((b) => box.append(b));
    $('.later').hidden = !n.later; $('.clock').textContent = `It is ${n.time}.`; $('.over').hidden = !n.over || !T.over[n.state]; $('.over').textContent = T.over[n.state] ?? '';
  }
  async function press(key) {
    const n = T.nodes[at], m = n.moves[key], small = $('.play .small'), mine = ++turn, S = frame.contentWindow.STAGE, on = () => mine === turn;
    all('.pressed').forEach((e) => e.classList.remove('pressed')); all(`[data-move="${key}"]`).forEach((e) => e.classList.add('pressed'));
    const keep = () => { if (small.offsetHeight) { const t = $('.told'); scrollTo({ top: t.getBoundingClientRect().top + scrollY - small.offsetHeight - 66, behavior: 'instant' }); } else if ($('.told').getBoundingClientRect().top < 60) scrollTo({ top: $('.play').getBoundingClientRect().top + scrollY - 70, behavior: 'instant' }); }; keep();
    if (!m.scene) { if (m.ok) { at = m.to; light(); } say(m.ok ? 'The product, by itself' : 'Blocked', m.ok ? `${m.clock ? `It is now ${m.clock}. ` : ''}The product has done this by itself: ${m.did}.` : m.says, m.ok ? m.then : ''); return; }
    S.open(m.scene, m.as);
    say(`You are ${m.who}`, m.steps[0].text);
    for (const s of m.steps) { if (!S.ring(s)) continue; say(`You are ${m.who}`, s.text); await wait(s.look ? 200 : s.fill ? 800 : 1000); if (!on()) return; S.act(s); await wait(60); if (!on()) return; keep(); }
    S.end(m.steps.at(-1));
    if (m.ok) { at = m.to; light(); say(`You are ${m.who}`, m.answer ? `The page says: “${m.answer}”` : 'Done.', m.then); } else say(`You are ${m.who}. Blocked`, `The page says: “${m.says}”`, 'Nothing has changed.'); keep();
  }
  function restart() { turn++; at = T.start; const m = Object.values(T.nodes[at].moves).find((x) => x.scene && x.ok); frame.contentWindow.STAGE.open(m.scene, m.as); light(); say(`You are ${m.who}`, T.hello, ''); all('.pressed').forEach((e) => e.classList.remove('pressed')); }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-move]'); if (b) press(b.dataset.move); });
  document.addEventListener('keydown', (e) => { const b = e.target.closest?.('g[data-move]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(b.dataset.move); } });
  $('.again').onclick = restart;
  $('.later').onclick = () => { turn++; const l = T.nodes[at].later; at = l.to; light(); say('The clock', l.says, 'See which moves are open now.'); };
  const ready = () => { if (frame.contentWindow?.STAGE) restart(); else setTimeout(ready, 30); };
  frame.srcdoc = $('#mock').textContent.replace(/<~(\/?script)/gi, '<$1'); ready();
})({"start":"waitlisted||2027-03-01 09:00|2027-02-21 16:45|","nodes":{"waitlisted||2027-03-01 09:00|2027-02-21 16:45|":{"state":"waitlisted","time":"Monday 1 March, 09:00","moves":{"CMD-enrollment.enroll|enrolled":{"ok":false,"says":"Not now: the enrollment is on the waitlist.","plain":true},"CMD-enrollment.enroll|waitlisted":{"ok":false,"says":"Not now: the enrollment is on the waitlist.","plain":true},"CMD-enrollment.promote|enrolled":{"ok":false,"scene":"waitlisted||2027-03-01 09:00|2027-02-21 16:45|~CMD-enrollment.promote~enrolled","as":"sam","steps":[{"look":"reason","cmd":"CMD-enrollment.promote","thing":"mochi-waiting","text":"You cannot press “Give a seat” here now. Read why, then press “Next”."}],"name":"Sam","who":"Sam, the staff","answer":"The class is full. Cancel an enrollment first.","says":"The class is full. Cancel an enrollment first."},"CMD-enrollment.cancel|cancelled":{"ok":true,"to":"cancelled","scene":"waitlisted||2027-03-01 09:00|2027-02-21 16:45|~CMD-enrollment.cancel~cancelled","as":"sam","steps":[{"press":"request","id":"SCR-roster/CMD-enrollment.cancel/mochi-waiting","mail":false,"text":"On “Mochi”, press “Cancel enrollment”."},{"press":"yes","text":"It asks if you are sure. Press “Cancel enrollment”."}],"name":"Sam","who":"Sam, the staff","answer":"Mochi's enrollment is cancelled.","did":"cancel enrollment","then":"The enrollment is now cancelled."}},"over":true},"cancelled":{"state":"cancelled","time":"Monday 1 March, 09:00","moves":{"CMD-enrollment.enroll|enrolled":{"ok":false,"says":"Not any more: the enrollment is cancelled, and that is the end.","plain":true},"CMD-enrollment.enroll|waitlisted":{"ok":false,"says":"Not any more: the enrollment is cancelled, and that is the end.","plain":true},"CMD-enrollment.promote|enrolled":{"ok":false,"says":"Not any more: the enrollment is cancelled, and that is the end.","plain":true},"CMD-enrollment.cancel|cancelled":{"ok":false,"says":"Not any more: the enrollment is cancelled, and that is the end.","plain":true}},"over":true}},"over":{},"hello":"Press a move in the picture. The page plays it."});
