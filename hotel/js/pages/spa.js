/* Lona Spa: treatment list with tabs + booking form helpers */
(function () {
  "use strict";
  var S = window.SW, $ = S.$, $$ = S.$$, T = window.SW_SPA || [], CATS = window.SW_SPA_CATEGORIES || {};
  var tabs = $("#spaTabs"), list = $("#spaList"), selT = $("#sTreat"), selD = $("#sDur"), selTime = $("#sTime");

  function durText(o) { return o.min + " min · " + S.taka(o.price); }

  /* Tabs */
  var keys = [""].concat(Object.keys(CATS));
  tabs.innerHTML = keys.map(function (k, i) {
    return '<button type="button" class="tab" role="tab" aria-selected="' + (i === 0) + '" data-cat="' + k + '">' + (k ? CATS[k] : "All treatments") + "</button>";
  }).join("");
  function show(cat) {
    $$(".tab", tabs).forEach(function (t) { t.setAttribute("aria-selected", String(t.getAttribute("data-cat") === cat)); });
    list.innerHTML = T.filter(function (t) { return !cat || t.category === cat; }).map(function (t) {
      return '<div class="treat-item"><div><span class="cat">' + S.esc(CATS[t.category]) + "</span><h3>" + S.esc(t.name) + "</h3><p>" + S.esc(t.desc) + "</p></div>" +
        '<div class="durs">' + t.options.map(function (o, i) {
          return '<button type="button" class="dur" data-t="' + t.id + '" data-o="' + i + '" aria-label="Book ' + S.esc(t.name) + ", " + o.min + " minutes, " + S.taka(o.price) + '"><small>' + o.min + " min</small><b>" + S.taka(o.price) + "</b></button>";
        }).join("") + "</div></div>";
    }).join("");
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest(".tab"); if (b) show(b.getAttribute("data-cat")); });
  tabs.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var all = $$(".tab", tabs), i = all.indexOf(document.activeElement);
    if (i < 0) return;
    var n = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
    n.focus(); show(n.getAttribute("data-cat"));
  });
  show("");

  /* Treatment select, grouped */
  Object.keys(CATS).forEach(function (k) {
    var g = document.createElement("optgroup"); g.label = CATS[k];
    T.filter(function (t) { return t.category === k; }).forEach(function (t) {
      var o = document.createElement("option"); o.value = t.id; o.textContent = t.name; g.appendChild(o);
    });
    selT.appendChild(g);
  });
  function fillDur(idx) {
    var t = T.filter(function (x) { return x.id === selT.value; })[0];
    selD.innerHTML = t ? t.options.map(function (o, i) { return '<option value="' + i + '">' + durText(o) + "</option>"; }).join("") : '<option value="">Choose a treatment first</option>';
    if (t) selD.value = String(idx || 0);
    var couples = t && t.id === "couples-sunset";
    if (couples) $("#sPeople").value = "2 people, side by side";
  }
  selT.addEventListener("change", function () { fillDur(0); });

  list.addEventListener("click", function (e) {
    var b = e.target.closest(".dur"); if (!b) return;
    selT.value = b.getAttribute("data-t"); fillDur(+b.getAttribute("data-o"));
    $$(".field.err", $("#spaForm")).forEach(function (f) { f.classList.remove("err"); });
    $("#spa-book").scrollIntoView({ behavior: "smooth" });
    setTimeout(function () { selT.focus({ preventScroll: true }); }, 500);
  });

  /* Time slots: 10 AM to 9 PM, past times hidden for today */
  var SLOTS = [];
  for (var h = 10; h <= 21; h++) SLOTS.push(h);
  function label(h) { return (h > 12 ? h - 12 : h) + ":00 " + (h >= 12 ? "PM" : "AM"); }
  document.addEventListener("dpchange", function (e) {
    if (!e.target.closest("#spaForm")) return;
    var d = e.detail.a, now = new Date(), prev = selTime.value;
    if (!d) { selTime.innerHTML = '<option value="">Choose a date first</option>'; return; }
    var isToday = S.iso(d) === S.iso(now);
    var open = SLOTS.filter(function (h) { return !isToday || h > now.getHours() + 1; });
    selTime.innerHTML = open.length ? '<option value="">Choose a time</option>' + open.map(function (h) { return "<option>" + label(h) + "</option>"; }).join("")
      : '<option value="">Fully booked today, try tomorrow</option>';
    if (prev) selTime.value = prev;
  });
})();
