// The tag buttons on the board. Without this script every post is listed.
(function () {
'use strict';
var box = document.getElementById('filter'), said = document.getElementById('said'), rows = [].slice.call(document.querySelectorAll('#posts > li'));
if (!box) return;
box.hidden = false;
box.addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return;
  var want = b.getAttribute('data-tag'), n = 0;
  [].forEach.call(box.children, function (o) { o.setAttribute('aria-pressed', String(o === b)); });
  rows.forEach(function (r) { r.hidden = Boolean(want) && r.getAttribute('data-tag') !== want; if (!r.hidden) n++; });
  said.textContent = n ? n + (n === 1 ? ' post' : ' posts') : 'No post with this tag yet.';
});
}());
