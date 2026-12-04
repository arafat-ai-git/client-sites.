/* Saltwind Resort & Spa — shared site script */
(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};
  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var ICONS = "images/icons.svg";
  function icon(name, cls) { return '<svg class="i' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="' + ICONS + "#" + name + '"/></svg>'; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- Numbers, money, dates ---------- */
  function intl(num) {
    var d = String(num || "").replace(/\D/g, "");
    if (d.indexOf("880") === 0) return d;
    if (d.charAt(0) === "0") return "88" + d;
    return d;
  }
  function pretty(num) { var d = String(num || ""); return d.length === 11 ? d.slice(0, 5) + " " + d.slice(5) : d; }
  function waLink(msg) { return "https://wa.me/" + intl(C.whatsapp || C.phone) + (msg ? "?text=" + encodeURIComponent(msg) : ""); }
  function taka(n) { return "৳" + Math.round(n).toLocaleString("en-IN"); }

  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function iso(d) { return d ? d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) : ""; }
  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return isNaN(d) ? null : d;
  }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function nights(a, b) { return a && b ? Math.round((b - a) / 864e5) : 0; }
  /* Bangladesh style: Fri, 12 Dec 2026 */
  function fmt(d, short) {
    if (!d) return "";
    var s = DAYS[d.getDay()] + ", " + d.getDate() + " " + MONTHS[d.getMonth()];
    return short && d.getFullYear() === new Date().getFullYear() ? s : s + " " + d.getFullYear();
  }
  function fmtPlain(d) { return d ? d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear() : ""; }

  /* ---------- Contact details from config.js ---------- */
  $$("[data-tel]").forEach(function (a) { a.href = "tel:+" + intl(C.phone); });
  $$("[data-tel2]").forEach(function (a) { a.href = "tel:+" + intl(C.phone2 || C.phone); });
  $$("[data-phone-text]").forEach(function (el) { el.textContent = pretty(C.phone); });
  $$("[data-phone2-text]").forEach(function (el) { el.textContent = pretty(C.phone2 || C.phone); });
  $$("[data-wa-text]").forEach(function (el) { el.textContent = pretty(C.whatsapp || C.phone); });
  $$("[data-wa]").forEach(function (a) { a.href = waLink(a.getAttribute("data-wa-msg") || "Hello Saltwind, I have a question."); });
  $$("[data-mail]").forEach(function (a) { a.href = "mailto:" + (C.email || ""); });
  $$("[data-mail-text]").forEach(function (el) { el.textContent = C.email || ""; });
  $$("[data-mail-events]").forEach(function (a) { a.href = "mailto:" + (C.eventsEmail || C.email || ""); });
  $$("[data-mail-events-text]").forEach(function (el) { el.textContent = C.eventsEmail || C.email || ""; });
  $$("[data-fb]").forEach(function (a) { if (C.facebookUrl) a.href = C.facebookUrl; });
  $$("[data-ig]").forEach(function (a) { if (C.instagramUrl) a.href = C.instagramUrl; });
  $$("[data-ig-handle]").forEach(function (el) { if (C.instagramHandle) el.textContent = C.instagramHandle; });
  $$("[data-dev]").forEach(function (a) { if (C.developerUrl) a.href = C.developerUrl; });
  $$("[data-directions]").forEach(function (a) {
    a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Saltwind Resort & Spa, " + (C.mapQuery || "Cox's Bazar"));
  });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$("[data-map]").forEach(function (frame) {
    var src = "https://maps.google.com/maps?q=" + encodeURIComponent(C.mapQuery || "Cox's Bazar") + "&z=15&output=embed";
    if ("IntersectionObserver" in window) {
      var mo = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { frame.src = src; mo.disconnect(); } }, { rootMargin: "400px" });
      mo.observe(frame);
    } else { frame.src = src; }
  });
  var ld = $("#ld-json");
  if (ld) {
    try {
      var j = JSON.parse(ld.textContent);
      j.telephone = "+" + intl(C.phone);
      if (C.email) j.email = C.email;
      ld.textContent = JSON.stringify(j);
    } catch (e) { /* leave as is */ }
  }

  /* ---------- Header & navigation ---------- */
  var header = $(".site-header"), nav = $("#nav"), toggle = $(".nav-toggle"), scrim = $(".nav-scrim");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setNav(open) {
    if (!nav) return;
    nav.classList.toggle("open", open);
    header.classList.toggle("nav-open", open);
    doc.body.classList.toggle("locked", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  if (toggle) toggle.addEventListener("click", function () { setNav(!nav.classList.contains("open")); });
  if (scrim) scrim.addEventListener("click", function () { setNav(false); });
  $$(".sub-toggle").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = b.parentNode, open = !li.classList.contains("open");
      li.classList.toggle("open", open);
      b.setAttribute("aria-expanded", String(open));
    });
  });
  $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
  window.addEventListener("resize", function () { if (window.innerWidth >= 1100 && nav && nav.classList.contains("open")) setNav(false); });

  /* ---------- Reveal on scroll ---------- */
  function reveal(els) {
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    els.forEach(function (e) { io.observe(e); });
  }
  reveal($$(".reveal"));

  /* ---------- Shared popover helpers ---------- */
  var sheetScrim = doc.createElement("div");
  sheetScrim.className = "sheet-scrim"; sheetScrim.hidden = true;
  doc.body.appendChild(sheetScrim);
  var openPop = null; // { el, close }
  function isSheet() { return window.innerWidth < 640; }
  function showScrim(on) { sheetScrim.hidden = !on; doc.body.classList.toggle("locked", on && !(nav && nav.classList.contains("open")) ); }
  sheetScrim.addEventListener("click", function () { if (openPop) openPop.close(); });
  doc.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (openPop) { openPop.close(true); return; }
    if (nav && nav.classList.contains("open")) setNav(false);
  });
  doc.addEventListener("mousedown", function (e) {
    if (openPop && !openPop.el.contains(e.target) && !(openPop.anchor && openPop.anchor.contains(e.target))) openPop.close();
  });

  /* ---------- Date picker ----------
     <div class="dp" data-mode="range" data-in-name="checkin" data-out-name="checkout">
       <button data-dp-part="in">…<span class="val"></span></button>
       <button data-dp-part="out">…</button>
     </div>
     <div class="dp" data-mode="single" data-name="date"> <button data-dp-part="in">…</button> </div>
  */
  var pop = doc.createElement("div");
  pop.className = "dp-pop"; pop.hidden = true;
  pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Choose dates");
  doc.body.appendChild(pop);
  var cur = null; // current picker instance
  var view = null; // first month shown
  var hoverT = null;

  function Picker(el) {
    var self = this;
    this.el = el;
    this.mode = el.getAttribute("data-mode") || "single";
    this.min = addDays(today(), +(el.getAttribute("data-min") || 0));
    this.max = addDays(today(), +(el.getAttribute("data-max") || 400));
    this.maxNights = +(el.getAttribute("data-max-nights") || 30);
    this.ph = el.getAttribute("data-placeholder") || "Select date";
    this.inp = doc.createElement("input"); this.inp.type = "hidden"; this.inp.name = el.getAttribute("data-in-name") || el.getAttribute("data-name") || "date";
    if (el.hasAttribute("data-label")) this.inp.setAttribute("data-label", el.getAttribute("data-label"));
    if (el.hasAttribute("data-required")) this.inp.setAttribute("data-required", "");
    el.appendChild(this.inp);
    if (this.mode === "range") {
      this.outp = doc.createElement("input"); this.outp.type = "hidden"; this.outp.name = el.getAttribute("data-out-name") || "checkout";
      el.appendChild(this.outp);
    }
    this.a = null; this.b = null; this.part = "in";
    $$("[data-dp-part]", el).forEach(function (btn) {
      btn.setAttribute("aria-haspopup", "dialog");
      btn.addEventListener("click", function () {
        if (cur === self && !pop.hidden && self.part === btn.getAttribute("data-dp-part")) { close(); return; }
        self.open(btn.getAttribute("data-dp-part"), btn);
      });
    });
    el._picker = this;
    this.paint();
  }
  Picker.prototype.set = function (a, b, silent) {
    a = a && a >= this.min && a <= this.max ? a : null;
    if (this.mode === "range") {
      b = a && b && b > a && nights(a, b) <= this.maxNights ? b : null;
    } else b = null;
    this.a = a; this.b = b;
    this.inp.value = iso(a);
    if (this.outp) this.outp.value = iso(b);
    this.paint();
    if (!silent) this.el.dispatchEvent(new CustomEvent("dpchange", { bubbles: true, detail: { a: a, b: b } }));
  };
  Picker.prototype.anchorEl = function () {
    var a = this.el.getAttribute("data-anchor");
    return (a && this.el.closest(a)) || this.el;
  };
  Picker.prototype.paint = function () {
    var self = this;
    $$("[data-dp-part]", this.el).forEach(function (btn) {
      var d = btn.getAttribute("data-dp-part") === "out" ? self.b : self.a;
      var v = $(".val", btn);
      v.textContent = d ? fmt(d, true) : self.ph;
      v.classList.toggle("ph", !d);
    });
  };
  Picker.prototype.open = function (part, btn) {
    if (openPop && openPop.el !== pop) openPop.close();
    cur = this; this.part = part;
    if (part === "out" && !this.a) this.part = "in";
    var base = (this.part === "out" && this.a) || this.a || this.min;
    view = new Date(base.getFullYear(), base.getMonth(), 1);
    pop.classList.toggle("two", this.mode === "range" && window.innerWidth >= 760);
    render();
    pop.hidden = false;
    place(this.anchorEl());
    openPop = { el: pop, anchor: this.el, close: close };
    if (isSheet()) showScrim(true);
    else {
      var rb = pop.getBoundingClientRect();
      if (rb.bottom > window.innerHeight - 10) window.scrollBy({ top: rb.bottom - window.innerHeight + 24, behavior: "smooth" });
    }
    var focusBtn = $(".dp-day.start, .dp-day.sel", pop) || $(".dp-day:not(:disabled)", pop);
    if (focusBtn && !isSheet()) focusBtn.focus({ preventScroll: true });
    this.lastBtn = btn;
  };
  function place(anchor) {
    if (isSheet()) { pop.style.left = ""; pop.style.top = ""; return; }
    var r = anchor.getBoundingClientRect();
    var w = pop.offsetWidth, vw = doc.documentElement.clientWidth;
    var left = r.left + w > vw - 12 ? Math.max(12, r.right - w) : Math.max(12, r.left);
    pop.style.left = left + window.scrollX + "px";
    pop.style.top = r.bottom + window.scrollY + 8 + "px";
  }
  function close(refocus) {
    if (pop.hidden) return;
    pop.hidden = true;
    showScrim(false);
    if (openPop && openPop.el === pop) openPop = null;
    if (refocus && cur && cur.lastBtn) cur.lastBtn.focus();
  }
  function monthHTML(y, m, p) {
    var first = new Date(y, m, 1), start = first.getDay(), days = new Date(y, m + 1, 0).getDate();
    var t = today(), h = '<div class="dp-month"><div class="dp-title">' + MONTHS_LONG[m] + " " + y + '</div><div class="dp-grid">';
    ["S", "M", "T", "W", "T", "F", "S"].forEach(function (d, i) { h += '<div class="dp-dow" title="' + DAYS[i] + '">' + d + "</div>"; });
    for (var i = 0; i < start; i++) h += "<div></div>";
    for (var d = 1; d <= days; d++) {
      var dt = new Date(y, m, d), cls = "dp-day", dis = dt < p.min || dt > p.max;
      if (p.mode === "range" && p.part === "out" && p.a && !dis) dis = dt <= p.a || nights(p.a, dt) > p.maxNights;
      if (+dt === +t) cls += " today";
      if (p.mode === "single" && p.a && +dt === +p.a) cls += " sel";
      if (p.mode === "range") {
        if (p.a && +dt === +p.a) cls += " start";
        if (p.b && +dt === +p.b) cls += " end";
        if (p.a && p.b && dt > p.a && dt < p.b) cls += " inrange";
      }
      h += '<button type="button" class="' + cls + '" data-t="' + (+dt) + '"' + (dis ? " disabled" : "") +
        ' aria-label="' + DAYS[dt.getDay()] + " " + d + " " + MONTHS_LONG[m] + " " + y + '"><span>' + d + "</span></button>";
    }
    return h + "</div></div>";
  }
  function render() {
    var p = cur, two = pop.classList.contains("two");
    var hint;
    if (p.mode === "single") hint = p.a ? "<b>" + fmt(p.a) + "</b>" : "Choose a date";
    else if (p.a && p.b) hint = "<b>" + nights(p.a, p.b) + (nights(p.a, p.b) === 1 ? " night" : " nights") + "</b> · " + fmt(p.a, true) + " – " + fmt(p.b, true);
    else hint = p.part === "out" ? "Now choose your <b>check-out</b> date" : "Choose your <b>check-in</b> date";
    var prevOk = view > new Date(p.min.getFullYear(), p.min.getMonth(), 1);
    var lastView = new Date(view.getFullYear(), view.getMonth() + (two ? 1 : 0), 1);
    var nextOk = lastView < new Date(p.max.getFullYear(), p.max.getMonth(), 1);
    var h = '<div class="dp-top"><div class="dp-hint" aria-live="polite">' + hint + '</div><div class="dp-nav">' +
      '<button type="button" class="dp-prev" aria-label="Previous month"' + (prevOk ? "" : " disabled") + ">" + icon("chev-left") + "</button>" +
      '<button type="button" class="dp-next" aria-label="Next month"' + (nextOk ? "" : " disabled") + ">" + icon("chev-right") + "</button></div></div>" +
      '<div class="dp-months">' + monthHTML(view.getFullYear(), view.getMonth(), p);
    if (two) { var n = new Date(view.getFullYear(), view.getMonth() + 1, 1); h += monthHTML(n.getFullYear(), n.getMonth(), p); }
    h += '</div><div class="dp-foot"><button type="button" class="dp-clear">Clear dates</button><button type="button" class="btn btn-sea dp-done">Done</button></div>';
    pop.innerHTML = h;
  }
  pop.addEventListener("click", function (e) {
    var p = cur; if (!p) return;
    if (e.target.closest(".dp-prev")) { view.setMonth(view.getMonth() - 1); render(); return; }
    if (e.target.closest(".dp-next")) { view.setMonth(view.getMonth() + 1); render(); return; }
    if (e.target.closest(".dp-clear")) { p.set(null, null); p.part = "in"; render(); return; }
    if (e.target.closest(".dp-done")) { close(true); return; }
    var b = e.target.closest(".dp-day"); if (!b || b.disabled) return;
    var d = new Date(+b.getAttribute("data-t"));
    if (p.mode === "single") { p.set(d); close(true); return; }
    if (p.part === "in" || !p.a) {
      var keepB = p.b && p.b > d && nights(d, p.b) <= p.maxNights ? p.b : null;
      p.set(d, keepB);
      if (keepB && p.part === "in" && p.lastBtn && p.lastBtn.getAttribute("data-dp-part") === "in") { close(true); return; }
      p.part = "out"; render();
    } else {
      if (d <= p.a) { p.set(d, null); render(); return; }
      p.set(p.a, d); close(true);
    }
  });
  pop.addEventListener("mouseover", function (e) {
    var p = cur; if (!p || p.mode !== "range" || p.part !== "out" || !p.a) return;
    var b = e.target.closest(".dp-day"); if (!b || b.disabled) return;
    var t = +b.getAttribute("data-t"); if (t === hoverT) return; hoverT = t;
    $$(".dp-day", pop).forEach(function (x) {
      var xt = +x.getAttribute("data-t");
      x.classList.toggle("inrange", xt > +p.a && xt < t);
      x.classList.toggle("end", xt === t);
    });
  });
  window.addEventListener("resize", function () { if (!pop.hidden && cur) { pop.classList.toggle("two", cur.mode === "range" && window.innerWidth >= 760); render(); place(cur.anchorEl()); } });

  /* ---------- Guest picker ---------- */
  var GP_LIMITS = { adults: [1, 12], children: [0, 8], rooms: [1, 5] };
  var GP_LABEL = { adults: ["Adults", "Age 12+"], children: ["Children", "Age 0–11"], rooms: ["Rooms", ""] };
  function GuestPicker(el) {
    var self = this;
    this.el = el;
    this.fields = (el.getAttribute("data-fields") || "adults,children,rooms").split(",");
    this.v = { adults: 2, children: 0, rooms: 1 };
    this.inputs = {};
    this.fields.forEach(function (f) {
      var i = doc.createElement("input"); i.type = "hidden"; i.name = f; el.appendChild(i); self.inputs[f] = i;
    });
    this.btn = $(".gp-btn", el);
    this.inline = el.hasAttribute("data-inline");
    this.pop = doc.createElement("div");
    this.pop.className = this.inline ? "counters" : "gp-pop sheet";
    var h = "";
    this.fields.forEach(function (f) {
      h += '<div class="gp-row"><div><b>' + GP_LABEL[f][0] + "</b>" + (GP_LABEL[f][1] ? "<small>" + GP_LABEL[f][1] + "</small>" : "") + '</div><div class="stepper">' +
        '<button type="button" data-f="' + f + '" data-d="-1" aria-label="Fewer ' + GP_LABEL[f][0].toLowerCase() + '">' + icon("minus") + "</button>" +
        '<output data-o="' + f + '" aria-live="polite"></output>' +
        '<button type="button" data-f="' + f + '" data-d="1" aria-label="More ' + GP_LABEL[f][0].toLowerCase() + '">' + icon("plus") + "</button></div></div>";
    });
    if (!this.inline) h += '<button type="button" class="btn btn-sea gp-done">Done</button>';
    this.pop.innerHTML = h;
    if (this.inline) el.appendChild(this.pop);
    else { this.pop.hidden = true; el.appendChild(this.pop); }
    this.pop.addEventListener("click", function (e) {
      var b = e.target.closest("[data-f]");
      if (b) { var f = b.getAttribute("data-f"); self.setVal(f, self.v[f] + +b.getAttribute("data-d")); return; }
      if (e.target.closest(".gp-done")) self.close(true);
    });
    if (this.btn) {
      this.btn.setAttribute("aria-haspopup", "dialog");
      this.btn.addEventListener("click", function () { if (self.pop.hidden) self.open(); else self.close(); });
    }
    el._gp = this;
    this.update(true);
  }
  GuestPicker.prototype.setVal = function (f, n, silent) {
    var L = GP_LIMITS[f];
    this.v[f] = Math.max(L[0], Math.min(L[1], n));
    if (f === "rooms" && this.v.adults < this.v.rooms) this.v.adults = this.v.rooms;
    if (f === "adults" && this.v.rooms > this.v.adults) this.v.rooms = this.v.adults;
    this.update(silent);
  };
  GuestPicker.prototype.update = function (silent) {
    var self = this, v = this.v;
    this.fields.forEach(function (f) {
      self.inputs[f].value = v[f];
      $('[data-o="' + f + '"]', self.pop).textContent = v[f];
      $('[data-f="' + f + '"][data-d="-1"]', self.pop).disabled = v[f] <= GP_LIMITS[f][0] || (f === "adults" && v.adults <= (v.rooms || 1));
      $('[data-f="' + f + '"][data-d="1"]', self.pop).disabled = v[f] >= GP_LIMITS[f][1] || (f === "rooms" && v.rooms >= v.adults);
    });
    if (this.btn) $(".val", this.btn).textContent = guestText(v, this.fields.indexOf("rooms") > -1);
    if (!silent) this.el.dispatchEvent(new CustomEvent("gpchange", { bubbles: true, detail: v }));
  };
  GuestPicker.prototype.open = function () {
    if (openPop) openPop.close();
    this.pop.hidden = false;
    var self = this;
    openPop = { el: this.pop, anchor: this.btn, close: function (f) { self.close(f); } };
    if (isSheet()) showScrim(true);
  };
  GuestPicker.prototype.close = function (refocus) {
    if (this.pop.hidden) return;
    this.pop.hidden = true; showScrim(false);
    if (openPop && openPop.el === this.pop) openPop = null;
    if (refocus && this.btn) this.btn.focus();
  };
  function guestText(v, withRooms) {
    var s = v.adults + (v.adults === 1 ? " Adult" : " Adults");
    if (v.children) s += ", " + v.children + (v.children === 1 ? " Child" : " Children");
    if (withRooms) s += " · " + v.rooms + (v.rooms === 1 ? " Room" : " Rooms");
    return s;
  }

  $$(".dp").forEach(function (el) { new Picker(el); });
  $$(".gp").forEach(function (el) { new GuestPicker(el); });

  /* ---------- Lightbox ---------- */
  var lb, lbItems = [], lbI = 0, lbLast = null;
  function buildLB() {
    lb = doc.createElement("div");
    lb.className = "lb"; lb.hidden = true;
    lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML = '<span class="lb-count"></span><figure><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="lb-btn lb-close" aria-label="Close">' + icon("close") + "</button>" +
      '<button type="button" class="lb-btn lb-prev" aria-label="Previous photo">' + icon("chev-left") + "</button>" +
      '<button type="button" class="lb-btn lb-next" aria-label="Next photo">' + icon("chev-right") + "</button>";
    doc.body.appendChild(lb);
    $(".lb-close", lb).addEventListener("click", closeLB);
    $(".lb-prev", lb).addEventListener("click", function () { showLB(lbI - 1); });
    $(".lb-next", lb).addEventListener("click", function () { showLB(lbI + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLB(); });
    doc.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLB();
      else if (e.key === "ArrowLeft") showLB(lbI - 1);
      else if (e.key === "ArrowRight") showLB(lbI + 1);
    });
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (sx == null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) showLB(lbI + (dx < 0 ? 1 : -1));
    });
  }
  function showLB(i) {
    lbI = (i + lbItems.length) % lbItems.length;
    var it = lbItems[lbI], img = $("img", lb);
    img.src = it.src; img.alt = it.alt || it.caption || "";
    $("figcaption", lb).textContent = it.caption || "";
    $(".lb-count", lb).textContent = (lbI + 1) + " / " + lbItems.length;
    var multi = lbItems.length > 1;
    $(".lb-prev", lb).hidden = !multi; $(".lb-next", lb).hidden = !multi;
  }
  function openLB(items, i) {
    if (!lb) buildLB();
    lbItems = items; lbLast = doc.activeElement;
    showLB(i || 0);
    lb.hidden = false; doc.body.classList.add("locked");
    $(".lb-close", lb).focus();
  }
  function closeLB() { lb.hidden = true; doc.body.classList.remove("locked"); if (lbLast) lbLast.focus(); }

  /* ---------- Form validation & WhatsApp forms ---------- */
  var PHONE_BD = /^(\+?88)?01[3-9]\d{8}$/;
  var PHONE_INTL = /^\+\d{8,15}$/;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function cleanPhone(v) { return String(v || "").replace(/[\s\-()]/g, ""); }
  function validPhone(v) { v = cleanPhone(v); return PHONE_BD.test(v) || PHONE_INTL.test(v); }
  function fieldOf(ctrl) { return ctrl.closest(".field"); }
  function setErr(ctrl, on) { var f = fieldOf(ctrl); if (f) f.classList.toggle("err", on); if (ctrl.setAttribute) ctrl.setAttribute("aria-invalid", String(on)); }
  function validate(scope) {
    var bad = null;
    $$("input, select, textarea", scope).forEach(function (c) {
      if (c.disabled || c.closest("[hidden]")) return;
      var v = (c.value || "").trim(), ok = true;
      var req = c.required || c.hasAttribute("data-required");
      if (c.type === "checkbox") ok = !req || c.checked;
      else if (c.type === "radio") ok = !req || !!(c.form || scope).querySelector('input[name="' + c.name + '"]:checked');
      else if (req && !v) ok = false;
      else if (v && c.type === "tel") ok = validPhone(v);
      else if (v && c.type === "email") ok = EMAIL.test(v);
      if (c.type === "hidden" && !req) return;
      setErr(c, !ok);
      if (!ok && !bad) bad = c;
    });
    if (bad) {
      var f = fieldOf(bad), target = (f && $("button, input:not([type=hidden]), select, textarea", f)) || bad;
      if (target.focus) target.focus({ preventScroll: true });
      (f || target).scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return !bad;
  }
  doc.addEventListener("input", function (e) { if (e.target.closest && e.target.closest(".field.err")) setErr(e.target, false); });
  doc.addEventListener("change", function (e) { if (e.target.closest && e.target.closest(".field.err")) setErr(e.target, false); });
  doc.addEventListener("dpchange", function (e) { $$("input", e.target).forEach(function (i) { if (i.value) setErr(i, false); }); });

  function valueText(c) {
    if (c.tagName === "SELECT") return c.options[c.selectedIndex] ? c.options[c.selectedIndex].text : "";
    if (c.type === "hidden" && c.closest(".dp")) { var d = parse(c.value); return d ? fmt(d) : ""; }
    if (c.type === "checkbox") return c.checked ? "Yes" : "No";
    return (c.value || "").trim();
  }
  function openWA(msg) {
    var url = waLink(msg);
    var w = window.open(url, "_blank", "noopener");
    if (!w) window.location.href = url;
    return url;
  }

  $$("form[data-wa-form]").forEach(function (form) {
    form.setAttribute("novalidate", "");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var lines = [form.getAttribute("data-wa-form")];
      $$("[data-label]", form).forEach(function (c) {
        var v = valueText(c);
        if (v && !(c.tagName === "SELECT" && !c.value)) lines.push(c.getAttribute("data-label") + ": " + v);
      });
      var msg = lines.join("\n");
      var url = openWA(msg);
      var ok = $("#" + form.getAttribute("data-success"));
      if (ok) {
        var link = $("[data-wa-again]", ok); if (link) link.href = url;
        var nm = $("[data-name-out]", ok), nf = form.elements.name;
        if (nm && nf) nm.textContent = nf.value.trim().split(" ")[0];
        form.hidden = true; ok.hidden = false;
        var h = $("h3, h2", ok); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
        ok.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });
  $$("[data-form-reset]").forEach(function (b) {
    b.addEventListener("click", function () {
      var ok = b.closest(".success"), form = $('form[data-success="' + ok.id + '"]');
      form.reset(); $$(".dp", form).forEach(function (d) { d._picker.set(null, null, true); });
      ok.hidden = true; form.hidden = false;
    });
  });

  /* Buttons that pick an option in a form further down, e.g. "Book a table" at Tidewater */
  $$("[data-pick]").forEach(function (a) {
    a.addEventListener("click", function () {
      var sel = $(a.getAttribute("data-pick-target"));
      if (!sel) return;
      sel.value = a.getAttribute("data-pick");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });

  /* ---------- Booking bar (home, rooms) ---------- */
  $$("form[data-bookbar]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var p = $(".dp", form)._picker;
      if (!p.a) { p.open("in", $('[data-dp-part="in"]', form)); return; }
      if (!p.b) { p.open("out", $('[data-dp-part="out"]', form)); return; }
      var g = $(".gp", form)._gp.v;
      var q = "?in=" + iso(p.a) + "&out=" + iso(p.b) + "&adults=" + g.adults + "&children=" + g.children + "&rooms=" + g.rooms;
      var room = form.getAttribute("data-room");
      if (room) q += "&room=" + encodeURIComponent(room);
      window.location.href = "booking.html" + q;
    });
  });

  /* ---------- Public helpers for page scripts ---------- */
  window.SW = {
    C: C, $: $, $$: $$, icon: icon, esc: esc, intl: intl, pretty: pretty, waLink: waLink, openWA: openWA, taka: taka,
    today: today, iso: iso, parse: parse, addDays: addDays, nights: nights, fmt: fmt, fmtPlain: fmtPlain,
    DAYS: DAYS, MONTHS: MONTHS, reveal: reveal, lightbox: openLB, validate: validate, validPhone: validPhone,
    cleanPhone: cleanPhone, guestText: guestText, Picker: Picker, GuestPicker: GuestPicker,
    room: function (id) { return (window.SW_ROOMS || []).filter(function (r) { return r.id === id; })[0]; },
    liveOffers: function () {
      var t = iso(today());
      return (window.SW_OFFERS || []).filter(function (o) { return o.validTo >= t; });
    },
    stars: function (n) {
      var h = '<span class="stars" aria-label="' + n + ' out of 5">';
      for (var i = 1; i <= 5; i++) h += icon("star", i > n ? "off" : "");
      return h + "</span>";
    },
    roomCard: function (r) {
      return '<a class="card room-card" href="room.html?id=' + r.id + '">' +
        '<div class="media r-3x2"><img src="images/' + r.images[0] + '" alt="' + esc(r.name) + ' at Saltwind Resort" loading="lazy" width="1500" height="1000"></div>' +
        '<div class="card-body"><span class="tag">' + esc(r.viewLabel) + "</span><h3>" + esc(r.name) + "</h3>" +
        '<div class="facts"><span>' + icon("area") + r.size + " m²</span><span>" + icon("users") + "Up to " + r.maxGuests + "</span><span>" + icon("bed") + esc(r.bed) + "</span></div>" +
        '<div class="price-row"><span class="price">From<b>' + taka(r.price) + " <small>/ night</small></b></span>" +
        '<span class="link">View room' + icon("arrow") + "</span></div></div></a>";
    }
  };
})();
