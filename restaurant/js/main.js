/* Dhaka Spice House — site script */
(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Numbers & links from config.js ---------- */
  function intl(num) {
    var d = String(num || "").replace(/\D/g, "");
    if (d.indexOf("880") === 0) return d;
    if (d.charAt(0) === "0") return "88" + d;
    return d;
  }
  function pretty(num) {
    var d = String(num || "");
    return d.length === 11 ? d.slice(0, 5) + "-" + d.slice(5) : d;
  }
  function waLink(msg) {
    return "https://wa.me/" + intl(C.whatsapp || C.phone) + (msg ? "?text=" + encodeURIComponent(msg) : "");
  }

  $$("[data-tel]").forEach(function (a) { a.href = "tel:+" + intl(C.phone); });
  $$("[data-phone-text]").forEach(function (el) { el.textContent = pretty(C.phone); });
  $$("[data-wa]").forEach(function (a) { a.href = waLink(a.getAttribute("data-wa-msg") || "Assalamu alaikum, Dhaka Spice House."); });
  $$("[data-foodpanda]").forEach(function (a) { if (C.foodpandaUrl) a.href = C.foodpandaUrl; });
  $$("[data-fb]").forEach(function (a) { if (C.facebookUrl) a.href = C.facebookUrl; });
  $$("[data-ig]").forEach(function (a) { if (C.instagramUrl) a.href = C.instagramUrl; });
  $$("[data-dev]").forEach(function (a) { if (C.developerUrl) a.href = C.developerUrl; });
  $$("[data-directions]").forEach(function (a) { a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Dhaka Spice House, " + (C.mapQuery || "Dhanmondi, Dhaka")); });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Map loads only when it comes near the screen
  var map = $("[data-map]");
  if (map) {
    var mapSrc = "https://maps.google.com/maps?q=" + encodeURIComponent(C.mapQuery || "Dhanmondi, Dhaka") + "&z=16&output=embed";
    if ("IntersectionObserver" in window) {
      var mo = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { map.src = mapSrc; mo.disconnect(); } }, { rootMargin: "400px" });
      mo.observe(map);
    } else { map.src = mapSrc; }
  }

  // Structured data phone
  var ld = $("#ld-json");
  if (ld) {
    try { var j = JSON.parse(ld.textContent); j.telephone = "+" + intl(C.phone); ld.textContent = JSON.stringify(j); } catch (e) {}
  }

  /* ---------- Header & mobile nav ---------- */
  var header = $(".site-header"), toggle = $(".nav-toggle"), nav = $("#nav");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 30); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function closeNav() { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; }
  toggle.addEventListener("click", function () {
    var open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
    header.classList.add("scrolled");
  });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", closeNav); });

  /* ---------- Menu tabs ---------- */
  var tabs = $$('[role="tab"]');
  function selectTab(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute("aria-selected", String(on));
      x.tabIndex = on ? 0 : -1;
      $("#" + x.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectTab(t); });
    t.addEventListener("keydown", function (e) {
      var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!n) return;
      var next = tabs[(i + n + tabs.length) % tabs.length];
      next.focus(); selectTab(next);
    });
  });

  /* ---------- Opening hours (Dhaka time, UTC+6) ---------- */
  var HOURS = { 5: [13.5, 23.5] }; // Friday
  function hoursFor(d) { return HOURS[d] || [12, 23]; }
  var dk = new Date(Date.now() + 6 * 3600 * 1000);
  var day = dk.getUTCDay(), hr = dk.getUTCHours() + dk.getUTCMinutes() / 60;
  var h = hoursFor(day), isOpen = hr >= h[0] && hr < h[1];
  var st = $("[data-open-status]");
  if (st) { st.textContent = isOpen ? "Open now" : "Closed now"; st.classList.add(isOpen ? "is-open" : "is-closed"); }
  var row = $('.hours tr[data-day="' + day + '"]');
  if (row) row.classList.add("today");

  /* ---------- Gallery lightbox ---------- */
  var items = $$(".g-item"), lb = $(".lightbox"), lbImg = lb && $("img", lb), cur = 0;
  function show(i) {
    cur = (i + items.length) % items.length;
    var im = $("img", items[cur]);
    lbImg.src = items[cur].getAttribute("data-full"); lbImg.alt = im.alt;
  }
  function openLb(i) { show(i); lb.hidden = false; document.body.style.overflow = "hidden"; $(".lb-close", lb).focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; items[cur].focus(); }
  items.forEach(function (b, i) {
    b.setAttribute("aria-label", "View photo: " + $("img", b).alt);
    b.addEventListener("click", function () { openLb(i); });
  });
  if (lb) {
    $(".lb-close", lb).addEventListener("click", closeLb);
    $(".lb-prev", lb).addEventListener("click", function () { show(cur - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
    var sx = 0;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
  }

  /* ---------- Booking form ---------- */
  var form = $("#bookForm");
  if (form) {
    var dateIn = form.elements.date, timeSel = form.elements.time;
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    var today = new Date();
    var iso = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
    dateIn.min = iso;
    var max = new Date(); max.setDate(max.getDate() + 60);
    dateIn.max = max.getFullYear() + "-" + pad(max.getMonth() + 1) + "-" + pad(max.getDate());

    function label(t) {
      var H = Math.floor(t), M = Math.round((t - H) * 60), ap = H >= 12 ? "PM" : "AM", h12 = H % 12 || 12;
      return h12 + ":" + pad(M) + " " + ap;
    }
    function fillTimes() {
      var d = dateIn.value ? new Date(dateIn.value + "T00:00:00").getDay() : -1;
      var range = d === -1 ? [12, 23] : hoursFor(d), keep = timeSel.value;
      timeSel.innerHTML = '<option value="">Select</option>';
      for (var t = range[0]; t <= range[1] - 0.5; t += 0.5) {
        var o = document.createElement("option"); o.textContent = o.value = label(t);
        timeSel.appendChild(o);
      }
      if (keep) timeSel.value = keep;
    }
    fillTimes();
    dateIn.addEventListener("change", fillTimes);

    function setErr(el, bad) {
      el.classList.toggle("invalid", bad);
      el.closest(".field").classList.toggle("has-err", bad && !!el.closest(".field").querySelector(".err"));
      el.setAttribute("aria-invalid", String(bad));
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements, ok = true, first = null;
      ["name", "phone", "date", "time", "guests"].forEach(function (k) {
        var el = f[k], v = el.value.trim(), bad = !v;
        if (k === "phone") bad = !/^(\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ""));
        setErr(el, bad);
        if (bad) { ok = false; first = first || el; }
      });
      if (!ok) { first.focus(); return; }

      var dateTxt = new Date(f.date.value + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      var msg = "Assalamu alaikum, I'd like to book a table at Dhaka Spice House.\n\n" +
        "Name: " + f.name.value.trim() + "\n" +
        "Phone: " + f.phone.value.trim() + "\n" +
        "Date: " + dateTxt + "\n" +
        "Time: " + f.time.value + "\n" +
        "Guests: " + f.guests.value +
        (f.occasion.value ? "\nOccasion: " + f.occasion.value : "") +
        (f.note.value.trim() ? "\nNote: " + f.note.value.trim() : "");
      var link = waLink(msg);
      var box = $(".form-success", form);
      $(".wa-fallback", box).href = link;
      box.hidden = false;
      window.open(link, "_blank", "noopener");
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    $$("input, select", form).forEach(function (el) {
      el.addEventListener("input", function () { if (el.classList.contains("invalid")) setErr(el, false); });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    var targets = $$(".section-head, .story-copy, .story-media, .special, .chef, .review, .book-form, .hours, .visit-copy, .map-box");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (t) { t.classList.add("reveal"); io.observe(t); });
  }
})();
