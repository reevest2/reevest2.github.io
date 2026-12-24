/* How it works: walks the reader through the six steps on the page, one ringed at a time. */
(function () {
  var steps = [].slice.call(document.querySelectorAll('.steps>li')), start = document.getElementById('walk'), go = document.createElement('div');
  go.className = 'go';
  function button(text, cls, does) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = does; return b; }
  function clear() { steps.forEach(function (s) { s.classList.remove('now'); }); go.remove(); }
  function show(n) {
    var last = n === steps.length - 1, main; clear(); steps[n].classList.add('now');
    main = button(last ? 'Done' : 'Next', 'btn', function () { if (last) leave(); else show(n + 1); });
    go.replaceChildren(main); if (!last) go.append(button('Leave', 'quiet', leave));
    steps[n].append(go); main.focus({ preventScroll: true }); steps[n].scrollIntoView({ block: 'start' });
  }
  function leave() { clear(); start.focus({ preventScroll: true }); start.scrollIntoView({ block: 'center' }); }
  start.onclick = function () { show(0); }; start.hidden = false;
})();
