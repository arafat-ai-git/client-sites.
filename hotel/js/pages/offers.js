/* Offers & Packages page */
(function () {
  "use strict";
  var S = window.SW, $ = S.$;
  var list = S.liveOffers(), box = $("#offerList");
  var DAYN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  if (!list.length) {
    box.innerHTML = '<div class="empty"><h2>New offers are on the way</h2><p>Our current packages have ended. Message us for today\'s best rate.</p><a class="btn btn-sea" href="booking.html">Book your stay</a></div>';
    return;
  }
  box.innerHTML = list.map(function (o) {
    var rooms = o.rooms === "all" ? "All rooms and suites" : o.rooms.map(function (id) { var r = S.room(id); return r ? r.name : id; }).join(" or ");
    var rules = ["Minimum " + o.minNights + (o.minNights === 1 ? " night" : " nights")];
    if (o.checkInDays) rules.push("Check in on " + o.checkInDays.map(function (d) { return DAYN[d]; }).join(", ").replace(/, ([^,]*)$/, " or $1"));
    if (o.advanceDays) rules.push("Book " + o.advanceDays + "+ days ahead");
    var from = o.rooms === "all" ? Math.min.apply(null, (window.SW_ROOMS || []).map(function (r) { return r.price; })) :
      Math.min.apply(null, o.rooms.map(function (id) { return S.room(id).price; }));
    var fromPrice = Math.round(from * (100 - o.discount) / 100 / 10) * 10;
    return '<article class="offer-row reveal" id="' + o.id + '">' +
      '<div class="media"><span class="offer-flag">' + S.esc(o.label) + '</span><img src="images/' + o.image + '" alt="' + S.esc(o.title) + '" loading="lazy" width="1200" height="800"></div>' +
      '<div class="ob"><p class="eyebrow">' + S.esc(rooms) + "</p><h2>" + S.esc(o.title) + '</h2><p class="lead">' + S.esc(o.summary) + "</p>" +
      '<p class="offer-valid">' + S.icon("calendar") + "Stay " + S.fmtPlain(S.parse(o.validFrom)) + " – " + S.fmtPlain(S.parse(o.validTo)) + " · " + S.esc(rules.join(" · ")) + "</p>" +
      '<ul class="checks">' + o.includes.map(function (i) { return "<li>" + S.icon("check") + "<span>" + S.esc(i) + "</span></li>"; }).join("") + "</ul>" +
      '<div class="offer-from"><span class="price">From<b>' + S.taka(fromPrice) + " <small>/ night</small></b></span>" +
      '<a class="btn btn-sea" href="booking.html?offer=' + o.id + '">Book Package</a></div>' +
      '<details class="offer-terms"><summary>Terms &amp; conditions' + S.icon("chev-down") + "</summary><p>" + S.esc(o.terms) + "</p></details></div></article>";
  }).join("");
  S.reveal(S.$$(".offer-row", box));
})();
