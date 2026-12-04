/* Rooms & Suites list with filters */
(function () {
  "use strict";
  var S = window.SW, $ = S.$, $$ = S.$$, ROOMS = window.SW_ROOMS || [];
  var form = $("#roomFilters"), list = $("#roomList"), line = $("#resultLine");

  // Allow links like rooms.html?guests=4&view=sea
  var q = new URLSearchParams(location.search);
  ["price", "guests", "view", "sort"].forEach(function (k) { if (q.get(k) && form.elements[k]) form.elements[k].value = q.get(k); });

  function row(r) {
    return '<article class="room-row reveal">' +
      '<a href="room.html?id=' + r.id + '" aria-label="' + S.esc(r.name) + '"><div class="media"><img src="images/' + r.images[0] + '" alt="' + S.esc(r.name) + ' at Saltwind Resort" loading="lazy" width="1500" height="1000"></div></a>' +
      '<div><p class="eyebrow">' + S.esc(r.viewLabel) + "</p><h2>" + S.esc(r.name) + '</h2><p class="tagline">' + S.esc(r.tagline) + "</p>" +
      "<p>" + S.esc(r.summary) + "</p>" +
      '<ul class="spec"><li>' + S.icon("area") + r.size + " m²</li><li>" + S.icon("bed") + S.esc(r.bed) + "</li>" +
      "<li>" + S.icon("users") + "Up to " + r.maxGuests + " guests</li><li>" + S.icon("waves") + S.esc(r.floor) + "</li></ul>" +
      '<div class="price-row"><span class="price">From<b>' + S.taka(r.price) + ' <small>/ night</small></b></span>' +
      '<span class="btn-row"><a class="btn btn-line" href="room.html?id=' + r.id + '">View details</a>' +
      '<a class="btn btn-sea" href="booking.html?room=' + r.id + '">Book</a></span></div></div></article>';
  }

  function apply() {
    var f = form.elements, res = ROOMS.slice();
    if (f.price.value) {
      var pr = f.price.value.split("-"), lo = +pr[0] || 0, hi = pr[1] ? +pr[1] : Infinity;
      res = res.filter(function (r) { return r.price >= lo && r.price <= hi; });
    }
    if (f.guests.value) res = res.filter(function (r) { return r.maxGuests >= +f.guests.value; });
    if (f.view.value) res = res.filter(function (r) { return r.view === f.view.value; });
    var s = f.sort.value;
    res.sort(function (a, b) { return s === "price-desc" ? b.price - a.price : s === "size-desc" ? b.size - a.size : a.price - b.price; });
    line.textContent = res.length === ROOMS.length ? "Showing all " + res.length + " room types" : "Showing " + res.length + " of " + ROOMS.length + " room types";
    list.innerHTML = res.length ? res.map(row).join("") :
      '<div class="empty"><h3>No rooms match those filters</h3><p>Try a different price or number of guests. For larger groups, book two rooms side by side and we\'ll keep you together.</p><button type="button" class="btn btn-sea" id="clearF">Clear filters</button></div>';
    var c = $("#clearF"); if (c) c.addEventListener("click", function () { form.reset(); apply(); });
    var rows = $$(".room-row", list);
    S.reveal(rows);
  }
  form.addEventListener("change", apply);
  form.addEventListener("reset", function () { setTimeout(apply, 0); });
  apply();
})();
