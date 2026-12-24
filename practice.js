/* The two practices: one thing ringed at a time. The app's pages are in the templates of try-it.html. */
(function () {
  var sam = 'You are Sam, on the staff of a dog school.', runs = {
    dog: [
      { page: 'dog-open', ring: 'full', who: sam + ' It is Monday 1 March, 9 in the morning.', say: 'Mochi is waiting for a class, but there is no “Give a seat”. Read why.', next: 'Next' },
      { page: 'dog-open', ring: 'juniper', on: 'ask', who: sam, say: 'Say Juniper cannot come. Press “Cancel enrollment” for Juniper.' },
      { page: 'dog-ask', ring: 'yes', on: 'cancelled', who: sam, say: 'It asks first. Press “Cancel enrollment”.' },
      { page: 'dog-cancelled', ring: 'seat', on: 'seated', who: sam, say: 'A seat is free. Press “Give a seat” for Mochi.' },
      { page: 'dog-seated', ring: 'enrolled', who: sam, say: 'Mochi has the seat: the page now says “Enrolled”.', next: 'One more dog' },
      { page: 'dog-form', ring: 'pet', pick: 'pepper', who: sam, say: 'Pepper wants to join too. Under “Pet”, choose “Pepper (Chen)”.' },
      { page: 'dog-form', ring: 'enroll', on: 'enroll', chosen: 'pepper', who: sam, say: 'Press “Enroll pet”.' },
      { page: 'dog-refused', ring: 'refused', who: sam, say: 'The answer is no. Read why.', next: 'Show me the rule' },
      { page: 'dog-refused', ring: 'refused', who: sam, say: 'This is the rule that said no.', rule: 'dog-rule' }
    ],
    garden: [
      { page: 'priya-open', ring: 'take', on: 'take', who: 'You are Priya, a gardener. It is midday on Monday 7 June.', say: 'Wednesday evening is free. Press “Take it”.' },
      { page: 'priya-taken', ring: 'who', who: 'You are Priya.', say: 'It is yours: the page now says “You, Priya”.', next: 'Next' },
      { page: 'derek-refused', ring: 'reason', who: 'Now you are Derek. It is midday on Tuesday 8 June. You already have Monday and Thursday.', say: 'Saturday is free, but there is no “Take it”. Read why.', next: 'Show me the rule' },
      { page: 'derek-refused', ring: 'reason', who: 'You are Derek.', say: 'This is the rule that said no.', rule: 'garden-rule' }
    ]
  };
  function button(text, cls, does) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = does; return b; }
  function line(cls, text) { var p = document.createElement('p'); p.className = cls; p.textContent = text; return p; }
  function set(root) {
    var steps = runs[root.dataset.practice], box = root.querySelector('.practice'), guide = root.querySelector('.guide'), page = root.querySelector('.app-page'),
      opener = root.querySelector('.start'), note = '', at = 0;
    function draw() {
      var s = steps[at], say = line('say', s.say), go = document.createElement('div'), pet;
      page.replaceChildren(document.getElementById(s.page).content.cloneNode(true));
      pet = page.querySelector('select'); if (pet && s.chosen) pet.value = s.chosen;
      var ringed = page.querySelector('[data-name=' + s.ring + ']'); ringed.setAttribute('data-ring', '');
      say.tabIndex = -1; go.className = 'go';
      guide.replaceChildren(line('small', 'Step ' + (at + 1) + ' of ' + steps.length + '. ' + s.who), say);
      if (note) guide.append(line('small', note));
      guide.classList.toggle('holds', !!s.rule);
      if (s.rule) { var held = document.createElement('div'); held.className = 'rulebox'; held.tabIndex = 0; held.setAttribute('role', 'region'); held.setAttribute('aria-label', 'The rule'); held.append(document.getElementById(s.rule).content.cloneNode(true)); guide.append(held); }
      if (s.next) go.append(button(s.next, 'btn', function () { move(at + 1); }));
      if (s.rule) go.append(button('Start again', 'btn plain', function () { move(0); }));
      go.append(button('Leave', 'quiet', leave)); guide.append(go);
      say.focus({ preventScroll: true }); show(ringed, !s.rule);
    }
    /* Brings the guide under the top row, and scrolls on if the ringed thing would be out of sight. */
    function show(ringed, stays) {
      guide.classList.toggle('stays', stays);
      var top = box.getBoundingClientRect().top + scrollY - 60, low = stays ? ringed.getBoundingClientRect().bottom + scrollY - innerHeight + 24 : 0;
      scrollTo({ top: Math.max(top, low), behavior: 'instant' });
    }
    function move(n) { at = n; note = ''; draw(); }
    function leave() { box.hidden = true; opener.hidden = false; opener.querySelector('button').focus({ preventScroll: true }); opener.scrollIntoView({ block: 'center' }); }
    function other(what) { note = '“' + what + '” is not part of this practice, so nothing was changed.'; draw(); }
    page.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      e.preventDefault();
      if (b.dataset.go && b.dataset.go === steps[at].on) return move(at + 1);
      if (b.dataset.go === 'back') return move(at - 1);
      other(b.textContent);
    });
    page.addEventListener('change', function (e) {
      if (e.target.value === steps[at].pick) return move(at + 1);
      other(e.target.selectedOptions[0].textContent);
    });
    opener.querySelector('button').onclick = function () { opener.hidden = true; box.hidden = false; move(0); };
    opener.hidden = false;
  }
  document.querySelectorAll('[data-practice]').forEach(set);

  /* The life of an enrollment: lights the box Mochi's enrollment is in. */
  document.querySelectorAll('[data-life]').forEach(function (box) {
    var told = box.querySelector('.told'), says = {
      waitlisted: 'Mochi is on the waitlist. Staff can give Mochi a seat once one is free, or the enrollment can be cancelled.',
      enrolled: 'Mochi has a seat. The one move left is to cancel.',
      cancelled: 'The enrollment is cancelled, and that is the end.'
    };
    function to(state) {
      box.querySelectorAll('[data-state]').forEach(function (g) { g.classList.toggle('here', g.dataset.state === state); });
      box.querySelector('[data-to=enrolled]').disabled = state !== 'waitlisted';
      box.querySelector('[data-to=cancelled]').disabled = state === 'cancelled';
      told.textContent = says[state];
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-to]'); if (b) to(b.dataset.to); });
    box.querySelector('.btns').hidden = false; to('waitlisted');
  });
})();
