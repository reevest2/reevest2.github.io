/* Opens the folded part that a link points into, then goes there. */
(function () {
  function open() {
    var at = location.hash && document.getElementById(location.hash.slice(1)), fold = at && at.closest('details');
    if (!fold) return;
    for (var d = fold; d; d = d.parentElement.closest('details')) d.open = true;
    at.scrollIntoView();
  }
  addEventListener('hashchange', open); open();
})();
