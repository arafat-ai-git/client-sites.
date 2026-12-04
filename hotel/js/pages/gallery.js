/* Gallery: albums + lightbox */
(function () {
  "use strict";
  var S = window.SW, $ = S.$, $$ = S.$$, G = window.SW_GALLERY || {};
  var tabs = $("#galTabs"), box = $("#gal"), albums = Object.keys(G), items = [];
  var sizes = { "hero": [1920, 1080] };

  tabs.innerHTML = ["All"].concat(albums).map(function (a, i) {
    var n = a === "All" ? albums.reduce(function (s, k) { return s + G[k].length; }, 0) : G[a].length;
    return '<button type="button" class="tab" role="tab" aria-selected="' + (i === 0) + '" data-a="' + S.esc(a) + '">' + S.esc(a) + " (" + n + ")</button>";
  }).join("");

  function dims(src) {
    if (/^room-|^dining-|^spa-|^facility-/.test(src)) return [1500, 1000];
    for (var k in sizes) if (src.indexOf(k) === 0) return sizes[k];
    return [1200, 800];
  }
  function show(a) {
    $$(".tab", tabs).forEach(function (t) { t.setAttribute("aria-selected", String(t.getAttribute("data-a") === a)); });
    items = [];
    (a === "All" ? albums : [a]).forEach(function (k) {
      G[k].forEach(function (p) { items.push({ src: "images/" + p[0], caption: p[1], album: k }); });
    });
    box.innerHTML = items.map(function (it, i) {
      var d = dims(it.src.replace("images/", ""));
      return '<button type="button" data-i="' + i + '" aria-label="Open photo: ' + S.esc(it.caption) + '"><figure style="margin:0">' +
        '<img src="' + it.src + '" alt="' + S.esc(it.caption) + '" loading="lazy" width="' + d[0] + '" height="' + d[1] + '">' +
        "<figcaption>" + S.esc(it.caption) + "</figcaption></figure></button>";
    }).join("");
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest(".tab"); if (b) show(b.getAttribute("data-a")); });
  box.addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) S.lightbox(items, +b.getAttribute("data-i")); });
  var start = decodeURIComponent((location.hash || "").slice(1));
  show(G[start] ? start : "All");
})();
