/* Room detail page: room.html?id=<room id> */
(function () {
  "use strict";
  var S = window.SW, $ = S.$, $$ = S.$$, ROOMS = window.SW_ROOMS || [], A = window.SW_AMENITY || {};
  var id = new URLSearchParams(location.search).get("id");
  var r = S.room(id);

  if (!r) {
    document.title = "Room not found | Saltwind Resort & Spa";
    $("#roomView").innerHTML = '<div class="empty" style="margin:30px 0 20px"><h1 style="font-size:2.2rem">We couldn\'t find that room</h1>' +
      "<p>The link may be old. Here are all our rooms and suites.</p>" +
      '<a class="btn btn-sea" href="rooms.html">See all rooms</a></div>';
    $("#crumbName").textContent = "Not found";
    renderSimilar(null);
    return;
  }

  /* Page meta */
  document.title = r.name + " | Saltwind Resort & Spa, Cox's Bazar";
  var md = $('meta[name="description"]'); if (md) md.content = r.summary;
  var can = $('link[rel="canonical"]'); if (can) can.href = can.href.split("?")[0] + "?id=" + r.id;
  $("#crumbName").textContent = r.name;

  /* Title */
  $("#rView").textContent = r.viewLabel;
  $("#rName").textContent = r.name;
  $("#rTag").textContent = r.tagline;
  $("#rPriceTop").innerHTML = "From<b>" + S.taka(r.price) + " <small>/ night</small></b>";
  $("#rPrice").innerHTML = S.taka(r.price) + " <small>/ night</small>";

  /* Gallery */
  var items = r.images.map(function (src, i) { return { src: "images/" + src, caption: r.name + " · photo " + (i + 1) + " of " + r.images.length, alt: r.name + ", photo " + (i + 1) }; });
  $("#rGallery").innerHTML = r.images.slice(0, 3).map(function (src, i) {
    return '<button type="button" class="g' + i + '" data-i="' + i + '" aria-label="Open photo ' + (i + 1) + ' of ' + r.images.length + '">' +
      '<img src="images/' + src + '" alt="' + S.esc(r.name) + ", photo " + (i + 1) + '" width="1500" height="1000"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + "></button>";
  }).join("") + '<button type="button" class="rd-all" data-i="0">' + S.icon("grid") + "All photos (" + r.images.length + ")</button>";
  $$("#rGallery [data-i]").forEach(function (b) { b.addEventListener("click", function () { S.lightbox(items, +b.getAttribute("data-i")); }); });

  /* Facts */
  var facts = [["area", "Size", r.size + " m²"], ["bed", "Beds", r.bed], ["users", "Sleeps", "Up to " + r.maxGuests + " (" + r.maxAdults + " adults)"], ["waves", "View", r.viewLabel]];
  $("#rFacts").innerHTML = facts.map(function (f) { return "<li>" + S.icon(f[0]) + "<small>" + f[1] + "</small><b>" + S.esc(f[2]) + "</b></li>"; }).join("");

  /* Description, highlights, amenities */
  $("#rDesc").innerHTML = r.description.map(function (p, i) { return "<p" + (i === 0 ? ' class="lead"' : "") + ">" + S.esc(p) + "</p>"; }).join("");
  $("#rHigh").innerHTML = r.highlights.map(function (h) { return "<li>" + S.icon("check") + "<span>" + S.esc(h) + "</span></li>"; }).join("");
  $("#rAmen").innerHTML = r.amenities.filter(function (k) { return A[k]; }).map(function (k) { return "<li>" + S.icon(A[k][0]) + S.esc(A[k][1]) + "</li>"; }).join("");

  /* Booking card */
  var form = $("#roomBook");
  form.setAttribute("data-room", r.id);
  var ask = $("#rAsk"); ask.href = S.waLink("Hello Saltwind, I have a question about the " + r.name + ".");
  var est = $("#rEst"), dp = $(".dp", form), gp = $(".gp", form);
  // start with a sensible guest count for big rooms
  if (r.maxAdults >= 4 && gp._gp) gp._gp.setVal("adults", 2, true);
  function estimate() {
    var p = dp._picker, g = gp._gp.v, n = S.nights(p.a, p.b);
    if (!n) { est.hidden = true; return; }
    var rooms = g.rooms, sub = r.price * n * rooms, sc = sub * 0.10, vat = (sub + sc) * 0.15;
    var html = "<li><span>" + S.taka(r.price) + " × " + n + (n === 1 ? " night" : " nights") + (rooms > 1 ? " × " + rooms + " rooms" : "") + "</span><span>" + S.taka(sub) + "</span></li>" +
      "<li><span>Service charge 10%</span><span>" + S.taka(sc) + "</span></li>" +
      "<li><span>VAT 15%</span><span>" + S.taka(vat) + "</span></li>" +
      '<li class="total"><span>Total</span><span>' + S.taka(sub + sc + vat) + "</span></li>";
    var cap = rooms * r.maxGuests, capA = rooms * r.maxAdults;
    if (g.adults + g.children > cap || g.adults > capA) html += '<li style="color:var(--danger)">Too many guests for ' + rooms + (rooms === 1 ? " room" : " rooms") + ". Add a room or choose a suite.</li>";
    est.innerHTML = html; est.hidden = false;
  }
  form.addEventListener("dpchange", estimate);
  form.addEventListener("gpchange", estimate);

  renderSimilar(r);

  function renderSimilar(cur) {
    var others = ROOMS.filter(function (x) { return !cur || x.id !== cur.id; });
    if (cur) others.sort(function (a, b) { return Math.abs(a.price - cur.price) - Math.abs(b.price - cur.price); });
    $("#rSimilar").innerHTML = others.slice(0, 3).map(S.roomCard).join("");
  }
})();
