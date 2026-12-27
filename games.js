// The games on a grid: the cards on the home page and on "Try it", and "next game" and "all games" at the foot of each game's page.
// A game is shown only if its page is really there. The page asks for each file with one small request.
(function () {
'use strict';
var GAMES = [
  { page: 'bee-before-dusk', name: 'Bee Before Dusk', what: 'Visit every flower. Each one closes behind the bee.', shows: 'places.', art: '<circle cx="24" cy="30" r="11" class="a"/><circle cx="60" cy="30" r="11" class="g"/><circle cx="96" cy="30" r="11" class="a"/><path d="M24 14Q60 -8 92 13" class="l"/>' },
  { page: 'rooting-vine', name: 'Rooting Vine', what: 'A game of the snake kind. A vine grows toward water, and what withers stays in the way for a while.', shows: 'chance.', art: '<path d="M12 46H48V22H84V40H106" class="w"/><circle cx="106" cy="16" r="8" class="a"/>' },
  { page: 'drowsy-moles', name: 'Drowsy Moles', what: 'A game of the minesweeper kind. Uncover the lawn and wake no mole. A cornered mole snores.', shows: 'hidden things.', art: '<path d="M8 48Q24 14 40 48ZM44 48Q60 14 76 48ZM80 48Q96 14 112 48Z" class="g"/><circle cx="60" cy="40" r="5" class="a"/>' },
  { page: 'driftwood-dam', name: 'Driftwood Dam', what: 'A game of the falling-shapes kind. Pack driftwood into a dam, one piece at a time.', shows: 'falling.', art: '<path d="M10 40H58V54H10ZM62 40H110V54H62ZM26 24H74V38H26Z" class="g"/><path d="M84 4H98V30H84Z" class="a"/>' },
  { page: 'tactics-fighters', name: 'Tactics Fighters', what: 'Ash and Brute from Two Fighters, on a board. The board works out reach and cover.', shows: 'two sets of rules meeting.', art: '<path d="M10 6H110V54H10ZM35 6V54M60 6V54M85 6V54M10 30H110" class="l"/><circle cx="22" cy="42" r="8" class="a"/><circle cx="98" cy="18" r="8" class="g"/>' },
  { page: 'two-fighters-adventure', name: 'A shop, then a fight', what: 'Ash spends a purse in the shop, minds the weight, then meets Brute. 85 rules.', shows: 'where two steps do not join yet.', both: true, art: '<path d="M12 22H52V52H12ZM12 22L32 8L52 22" class="l"/><circle cx="32" cy="38" r="7" class="a"/><path d="M72 50L104 14M96 12H106V22" class="l"/><circle cx="76" cy="46" r="5" class="g"/>' },
];
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
function link(cls, text, to) { var a = el('a', cls, text); a.href = to; return a; }
var here = (location.pathname.split('/').pop() || '').replace(/\.html$/, ''), mine = GAMES.map(function (g) { return g.page; }).indexOf(here), boxes = document.querySelectorAll('[data-games]');
if (window.GridGames || (mine < 0 && !boxes.length)) return;
window.GridGames = GAMES;
Promise.all(GAMES.map(function (g) {
  if (g.page === here) return g;
  return fetch(g.page + '.html', { method: 'HEAD' }).then(function (r) { return r.ok ? g : null; }, function () { return null; });
})).then(function (list) {
  var on = list.filter(Boolean);
  [].forEach.call(boxes, function (box) {
    if (!on.length) return;
    box.textContent = '';
    on.forEach(function (g) {
      var li = el('li'), a = link('', '', g.page + '.html'), t = el('span');
      a.innerHTML = '<svg viewBox="0 0 120 60" aria-hidden="true">' + g.art + '</svg>';
      t.appendChild(el('strong', '', g.name)); t.appendChild(el('span', '', g.what)); t.appendChild(el('span', 'small', 'The new thing it shows is ' + g.shows)); a.appendChild(t); li.appendChild(a); box.appendChild(li);
    });
    box.setAttribute('data-ready', on.length);
  });
  if (mine < 0) return;
  var next = null; for (var i = 1; i < GAMES.length && !next; i++) next = list[(mine + i) % GAMES.length];
  var nav = el('nav', 'next-game wrap'); nav.setAttribute('aria-label', 'More games');
  if (next) nav.appendChild(link('', 'Next game: ' + next.name, next.page + '.html'));
  nav.appendChild(link('', 'All games', 'index.html#grid-games'));
  if (!GAMES[mine].both) nav.appendChild(el('span', '', 'The rules of this game are in JavaScript. Python is still to come.'));
  var foot = document.querySelector('.foot'); if (foot) foot.insertBefore(nav, foot.firstChild);
});
}());
