/* Glow Studio — site script */
(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Contact details from config.js ---------- */
  function intl(num) {
    var d = String(num || "").replace(/\D/g, "");
    if (d.indexOf("880") === 0) return d;
    if (d.charAt(0) === "0") return "88" + d;
    return d;
  }
  function pretty(num) { var d = String(num || ""); return d.length === 11 ? d.slice(0, 5) + " " + d.slice(5) : d; }
  function waLink(msg) { return "https://wa.me/" + intl(C.whatsapp || C.phone) + (msg ? "?text=" + encodeURIComponent(msg) : ""); }

  $$("[data-tel]").forEach(function (a) { a.href = "tel:+" + intl(C.phone); });
  $$("[data-phone-text]").forEach(function (el) { el.textContent = pretty(C.phone); });
  $$("[data-wa]").forEach(function (a) { a.href = waLink(a.getAttribute("data-wa-msg") || "Hi Glow Studio!"); });
  $$("[data-fb]").forEach(function (a) { if (C.facebookUrl) a.href = C.facebookUrl; });
  $$("[data-ig]").forEach(function (a) { if (C.instagramUrl) a.href = C.instagramUrl; });
  $$("[data-dev]").forEach(function (a) { if (C.developerUrl) a.href = C.developerUrl; });
  $$("[data-directions]").forEach(function (a) { a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Glow Studio, " + (C.mapQuery || "Banani, Dhaka")); });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  var map = $("[data-map]");
  if (map) {
    var src = "https://maps.google.com/maps?q=" + encodeURIComponent(C.mapQuery || "Banani, Dhaka") + "&z=16&output=embed";
    if ("IntersectionObserver" in window) {
      var mo = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { map.src = src; mo.disconnect(); } }, { rootMargin: "400px" });
      mo.observe(map);
    } else { map.src = src; }
  }
  var ld = $("#ld-json");
  if (ld) { try { var j = JSON.parse(ld.textContent); j.telephone = "+" + intl(C.phone); ld.textContent = JSON.stringify(j); } catch (e) {} }

  /* ---------- Header / nav ---------- */
  var header = $(".site-header"), toggle = $(".nav-toggle"), nav = $("#nav");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function setNav(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  toggle.addEventListener("click", function () { setNav(!nav.classList.contains("open")); });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
  document.addEventListener("click", function (e) { if (nav.classList.contains("open") && !nav.contains(e.target) && !toggle.contains(e.target)) setNav(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });

  /* ---------- Before / after sliders ---------- */
  $$(".ba-frame").forEach(function (f) {
    var r = $("input", f);
    r.addEventListener("input", function () { f.style.setProperty("--pos", r.value + "%"); });
  });

  /* ---------- Reviews carousel ---------- */
  var track = $(".rv-track");
  if (track) {
    var step = function () { var c = $(".rv", track); return c ? c.getBoundingClientRect().width + 16 : 300; };
    $(".rv-prev").addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: "smooth" }); });
    $(".rv-next").addEventListener("click", function () {
      var end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (end) track.scrollTo({ left: 0, behavior: "smooth" }); else track.scrollBy({ left: step(), behavior: "smooth" });
    });
  }

  /* ---------- Appointment form ---------- */
  var form = $("#apptForm");
  if (!form) return;
  var f = form.elements, grid = $("#slotGrid");
  var SLOTS = ["10:30 AM", "11:30 AM", "12:30 PM", "1:30 PM", "2:30 PM", "3:30 PM", "4:30 PM", "5:30 PM", "6:30 PM", "7:30 PM"];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function isoDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  var now = new Date();
  f.date.min = isoDate(now);
  var max = new Date(); max.setDate(max.getDate() + 90); f.date.max = isoDate(max);

  function toMinutes(s) {
    var m = s.match(/(\d+):(\d+) (AM|PM)/), h = +m[1] % 12 + (m[3] === "PM" ? 12 : 0);
    return h * 60 + +m[2];
  }
  function renderSlots() {
    var val = f.date.value, keep = (form.querySelector('input[name="slot"]:checked') || {}).value;
    grid.innerHTML = "";
    var d = val ? new Date(val + "T00:00:00") : null;
    if (d && d.getDay() === 2) {
      grid.innerHTML = '<p class="slot-empty">We are closed on Tuesdays.</p>';
      return;
    }
    var today = val === isoDate(new Date()), mins = new Date().getHours() * 60 + new Date().getMinutes();
    SLOTS.forEach(function (s, i) {
      var id = "slot-" + i, past = today && toMinutes(s) <= mins + 30;
      var w = document.createElement("div"); w.className = "slot";
      w.innerHTML = '<input type="radio" name="slot" id="' + id + '" value="' + s + '"' + (past ? " disabled" : "") + (keep === s && !past ? " checked" : "") + '><label for="' + id + '">' + s + "</label>";
      grid.appendChild(w);
    });
    if (today && !grid.querySelector("input:not(:disabled)")) grid.innerHTML = '<p class="slot-empty">No slots left today. Please pick another date.</p>';
  }
  renderSlots();
  f.date.addEventListener("change", function () { renderSlots(); setErr(f.date, isTuesday()); });
  function isTuesday() { return !!f.date.value && new Date(f.date.value + "T00:00:00").getDay() === 2; }

  function setErr(el, bad) {
    var field = el.closest(".field");
    if (el.classList) el.classList.toggle("invalid", bad);
    field.classList.toggle("has-err", bad && !!$(".err", field));
    if (el.setAttribute) el.setAttribute("aria-invalid", String(bad));
  }

  // Links that pre-select a service (bridal packages, offer banner)
  $$("[data-service]").forEach(function (a) {
    a.addEventListener("click", function () { f.service.value = a.getAttribute("data-service"); });
  });
  $$("[data-offer]").forEach(function (a) {
    a.addEventListener("click", function () { if (!f.note.value) f.note.value = "Weekday offer: 20% off hair spa / facial"; });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true, first = null;
    function check(el, bad) { setErr(el, bad); if (bad) { ok = false; first = first || el; } }
    check(f.service, !f.service.value);
    check(f.name, !f.name.value.trim());
    check(f.phone, !/^(\+?88)?01[3-9]\d{8}$/.test(f.phone.value.replace(/[\s-]/g, "")));
    check(f.date, !f.date.value || isTuesday());
    var slot = form.querySelector('input[name="slot"]:checked');
    var fs = $(".slots", form);
    fs.classList.toggle("has-err", !slot && !!f.date.value && !isTuesday());
    if (!slot && ok) { ok = false; first = $("input", grid) || f.date; }
    if (!ok) { first.focus(); return; }

    var dateTxt = new Date(f.date.value + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    var msg = "Hi Glow Studio, I'd like to book an appointment.\n\n" +
      "Service: " + f.service.value + "\n" +
      "Name: " + f.name.value.trim() + "\n" +
      "Phone: " + f.phone.value.trim() + "\n" +
      "Date: " + dateTxt + "\n" +
      "Time: " + slot.value +
      (f.note.value.trim() ? "\nNote: " + f.note.value.trim() : "");
    var link = waLink(msg), box = $(".form-success", form);
    $(".wa-fallback", box).href = link;
    box.hidden = false;
    window.open(link, "_blank", "noopener");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  grid.addEventListener("change", function () { $(".slots", form).classList.remove("has-err"); });
  $$("input, select", form).forEach(function (el) {
    el.addEventListener("input", function () { if (el.classList.contains("invalid")) setErr(el, false); });
  });

  /* ---------- Reveal ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".head, .svc, .pkg, .ba, .member, .appt-form, .visit-card, .visit-media, .combo").forEach(function (t) { t.classList.add("reveal"); io.observe(t); });
  }
})();
