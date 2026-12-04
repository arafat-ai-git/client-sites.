/* Home page: hero slider, featured rooms, offers, reviews */
(function () {
  "use strict";
  var S = window.SW, $ = S.$, $$ = S.$$;

  /* Hero slider */
  var slides = $$(".slide"), dotsBox = $(".hero-dots"), count = $(".hero-count"), cur = 0, timer = null;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  slides.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-label", "Photo " + (i + 1));
    b.innerHTML = "<span></span>";
    b.addEventListener("click", function () { go(i); });
    dotsBox.appendChild(b);
  });
  var dots = $$("button", dotsBox);
  function go(i) {
    slides[cur].classList.remove("on");
    cur = (i + slides.length) % slides.length;
    var img = $("img", slides[cur]); img.loading = "eager";
    slides[cur].classList.add("on");
    dots.forEach(function (d, k) {
      d.classList.remove("on"); d.classList.toggle("done", k < cur);
      d.setAttribute("aria-selected", String(k === cur));
    });
    void dots[cur].offsetWidth; // restart progress bar
    dots[cur].classList.add("on");
    count.textContent = "0" + (cur + 1) + " / 0" + slides.length;
    clearTimeout(timer);
    if (!reduce) timer = setTimeout(function () { go(cur + 1); }, 6500);
  }
  if (slides.length) {
    $(".hero-prev").addEventListener("click", function () { go(cur - 1); });
    $(".hero-next").addEventListener("click", function () { go(cur + 1); });
    document.addEventListener("visibilitychange", function () { if (document.hidden) clearTimeout(timer); else go(cur); });
    // preload the next slides after the first paints
    window.addEventListener("load", function () { slides.forEach(function (s) { $("img", s).loading = "eager"; }); });
    go(0);
  }

  /* Featured rooms */
  var feat = ["premium-sea-view", "family-suite", "honeymoon-suite"];
  $("#featuredRooms").innerHTML = feat.map(function (id) { return S.room(id); }).filter(Boolean).map(S.roomCard).join("");

  /* Offers */
  var offers = S.liveOffers().slice(0, 3);
  $("#homeOffers").innerHTML = offers.map(function (o) {
    return '<a class="offer-card card" href="offers.html#' + o.id + '">' +
      '<div class="media"><span class="offer-flag">' + S.esc(o.label) + '</span><img src="images/' + o.image + '" alt="' + S.esc(o.title) + '" loading="lazy" width="1200" height="800"></div>' +
      '<div class="card-body"><h3>' + S.esc(o.title) + '</h3><p>' + S.esc(o.summary) + '</p>' +
      '<p class="offer-valid">' + S.icon("calendar") + "Stay until " + S.fmtPlain(S.parse(o.validTo)) + "</p>" +
      '<span class="link" style="margin-top:auto;align-self:flex-start">View offer' + S.icon("arrow") + "</span></div></a>";
  }).join("");

  /* Reviews */
  var R = window.SW_REVIEWS || [], stage = $("#rvStage"), ri = 0, rt = null;
  stage.innerHTML = R.map(function (r, i) {
    return '<figure class="rv-slide' + (i === 0 ? " on" : "") + '">' + S.icon("quote", "i-quote") +
      "<blockquote>" + S.esc(r.text) + "</blockquote>" +
      '<figcaption class="rv-meta"><b>' + S.esc(r.name) + "</b><span>" + S.esc(r.from) + "</span>" + S.stars(r.rating) +
      "<span>" + S.esc(r.stay) + " · " + S.esc(r.source) + "</span></figcaption></figure>";
  }).join("");
  var rs = $$(".rv-slide", stage), rc = $(".rv-count");
  function showR(i) {
    rs[ri].classList.remove("on");
    ri = (i + rs.length) % rs.length;
    rs[ri].classList.add("on");
    rc.textContent = (ri + 1) + " / " + rs.length;
  }
  if (rs.length) {
    showR(0);
    $(".rv-prev").addEventListener("click", function () { showR(ri - 1); });
    $(".rv-next").addEventListener("click", function () { showR(ri + 1); });
  }

  var cards = $$("#featuredRooms .card, #homeOffers .card");
  cards.forEach(function (c) { c.classList.add("reveal"); });
  S.reveal(cards);
})();
