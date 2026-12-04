/* Booking page: 4 steps, live price summary, confirmation + WhatsApp */
(function () {
  "use strict";
  var S = window.SW, $ = S.$, $$ = S.$$, ROOMS = window.SW_ROOMS || [];
  var SERVICE = 0.10, VAT = 0.15, ADVANCE = 0.30;
  var form = $("#bkForm"), sum = $("#summary"), stepsEl = $("#steps");
  var dpEl = $("#bkDates"), dp = dpEl._picker, gp = $("#bkGuests")._gp;
  var offerSel = $("#bkOffer");
  var step = 1, maxStep = 1;
  var st = { room: null, offer: null };

  /* ---------- Offers dropdown ---------- */
  var OFFERS = S.liveOffers();
  OFFERS.forEach(function (o) {
    var opt = document.createElement("option");
    opt.value = o.id; opt.textContent = o.title + " (" + o.label + ")";
    offerSel.appendChild(opt);
  });
  function offer() { return OFFERS.filter(function (o) { return o.id === offerSel.value; })[0] || null; }

  /* ---------- Read the URL ---------- */
  var q = new URLSearchParams(location.search);
  var qa = S.parse(q.get("in")), qb = S.parse(q.get("out"));
  if (qa) dp.set(qa, qb, true);
  if (q.get("adults")) gp.setVal("adults", +q.get("adults") || 2, true);
  if (q.get("rooms")) gp.setVal("rooms", +q.get("rooms") || 1, true);
  if (q.get("children")) gp.setVal("children", +q.get("children") || 0, true);
  if (q.get("room") && S.room(q.get("room"))) st.room = q.get("room");
  if (q.get("offer") && OFFERS.some(function (o) { return o.id === q.get("offer"); })) offerSel.value = q.get("offer");
  // An offer tied to one room type: preselect the first room it covers
  if (!st.room && offer() && offer().rooms !== "all") st.room = offer().rooms[0];

  /* ---------- Helpers ---------- */
  function g() { return gp.v; }
  function fits(r) {
    var v = g();
    return v.adults <= r.maxAdults * v.rooms && v.adults + v.children <= r.maxGuests * v.rooms;
  }
  function offerCheck(o, r, a, b) {
    if (!o) return { ok: false };
    var n = S.nights(a, b), why = [];
    if (r && o.rooms !== "all" && o.rooms.indexOf(r.id) < 0) why.push("it covers " + o.rooms.map(function (id) { return S.room(id).name; }).join(" and ") + " only");
    if (n && n < o.minNights) why.push("it needs at least " + o.minNights + " nights");
    if (a && (S.iso(a) < o.validFrom || S.iso(a) > o.validTo)) why.push("it's valid for stays from " + S.fmtPlain(S.parse(o.validFrom)) + " to " + S.fmtPlain(S.parse(o.validTo)));
    if (a && o.checkInDays && o.checkInDays.indexOf(a.getDay()) < 0) why.push("check-in must be on a " + o.checkInDays.map(function (d) { return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d]; }).join(" or "));
    if (a && o.advanceDays && S.nights(S.today(), a) < o.advanceDays) why.push("you need to book at least " + o.advanceDays + " days before arrival");
    return { ok: !why.length, why: why };
  }
  function calc() {
    var r = S.room(st.room), a = dp.a, b = dp.b, n = S.nights(a, b), v = g();
    if (!r || !n) return null;
    var sub = r.price * n * v.rooms;
    var o = offer(), oc = offerCheck(o, r, a, b);
    var disc = o && oc.ok ? Math.round(sub * o.discount / 100) : 0;
    var pickupAsked = +(form.elements.pickup.value || 0);
    var pickupFree = pickupAsked > 0 && (n >= 3 || r.id === "presidential-suite");
    var pickup = pickupFree ? 0 : pickupAsked;
    var base = sub - disc + pickup, sc = Math.round(base * SERVICE), vat = Math.round((base + sc) * VAT);
    var total = base + sc + vat;
    return { r: r, n: n, v: v, sub: sub, o: o, oc: oc, disc: disc, pickup: pickup, pickupFree: pickupFree, sc: sc, vat: vat, total: total, adv: Math.round(total * ADVANCE) };
  }

  /* ---------- Summary card ---------- */
  function renderSummary() {
    var a = dp.a, b = dp.b, v = g(), c = calc(), r = S.room(st.room), o = offer();
    var h = "";
    if (r) {
      h += '<div class="sum-head"><div class="media"><img src="images/' + r.images[0] + '" alt="" width="1500" height="1000"></div>' +
        "<div><h3>" + S.esc(r.name) + "</h3><small>" + S.esc(r.viewLabel) + " · " + r.size + " m²</small></div></div>";
    }
    h += '<div class="sum-body"><dl>' +
      "<dt>Check-in</dt><dd>" + (a ? S.fmt(a) : "—") + "</dd>" +
      "<dt>Check-out</dt><dd>" + (b ? S.fmt(b) : "—") + "</dd>" +
      "<dt>Nights</dt><dd>" + (S.nights(a, b) || "—") + "</dd>" +
      "<dt>Guests</dt><dd>" + S.guestText(v, true) + "</dd></dl>";
    if (c) {
      h += '<ul class="sum-lines"><li><span>' + S.taka(c.r.price) + " × " + c.n + (c.n === 1 ? " night" : " nights") + (c.v.rooms > 1 ? " × " + c.v.rooms : "") + "</span><span>" + S.taka(c.sub) + "</span></li>";
      if (c.disc) h += '<li class="disc"><span>' + S.esc(c.o.title) + " −" + c.o.discount + "%</span><span>−" + S.taka(c.disc) + "</span></li>";
      if (c.pickup) h += "<li><span>Airport pickup</span><span>" + S.taka(c.pickup) + "</span></li>";
      if (c.pickupFree) h += '<li class="disc"><span>Airport pickup (3+ nights)</span><span>Free</span></li>';
      h += "<li><span>Service charge 10%</span><span>" + S.taka(c.sc) + "</span></li>" +
        "<li><span>VAT 15%</span><span>" + S.taka(c.vat) + "</span></li>" +
        '<li class="total"><span>Total</span><span>' + S.taka(c.total) + "</span></li></ul>" +
        '<p class="sum-note">Breakfast included. VAT is charged on the room rate plus service charge, as required in Bangladesh.</p>';
    } else {
      h += '<p class="sum-note">' + (S.nights(a, b) ? "Choose a room to see the full price." : "Choose your dates to see prices.") + "</p>";
    }
    if (o) {
      var oc = offerCheck(o, r, a, b);
      h += '<div class="offer-note' + (oc.ok || !r ? "" : " no") + '">' + S.icon(oc.ok || !r ? "tag" : "info") + "<span>" +
        (oc.ok ? "<b>" + S.esc(o.title) + "</b> applied: " + o.discount + "% off the room rate."
          : !r ? "<b>" + S.esc(o.title) + "</b> will apply once you choose a room it covers."
          : "<b>" + S.esc(o.title) + "</b> can't be applied: " + oc.why.join("; ") + ".") + "</span></div>";
    }
    sum.innerHTML = h + "</div>";
  }

  /* ---------- Step 2: room list ---------- */
  function renderRooms() {
    var v = g(), n = S.nights(dp.a, dp.b), o = offer();
    $("#roomIntro").textContent = n ? n + (n === 1 ? " night" : " nights") + ", " + S.fmt(dp.a, true) + " to " + S.fmt(dp.b, true) + " · " + S.guestText(v, true) + ". Prices are per room per night." : "";
    if (st.room && !fits(S.room(st.room))) st.room = null;
    $("#roomOpts").innerHTML = ROOMS.map(function (r) {
      var ok = fits(r), sel = st.room === r.id;
      var tag = o && ok && offerCheck(o, r, dp.a, dp.b).ok ? '<span class="ok-tag">' + S.esc(o.label) + " with " + S.esc(o.title) + "</span>" : "";
      return '<label class="room-opt' + (ok ? "" : " full") + (sel ? " sel" : "") + '">' +
        '<input type="radio" name="room" value="' + r.id + '"' + (sel ? " checked" : "") + (ok ? "" : " disabled") + ">" +
        '<div class="media"><img src="images/' + r.images[0] + '" alt="" loading="lazy" width="1500" height="1000"></div>' +
        "<div><h3>" + S.esc(r.name) + '</h3><div class="facts"><span>' + S.icon("area") + r.size + " m²</span><span>" + S.icon("users") + "Up to " + r.maxGuests + "</span><span>" + S.icon("waves") + S.esc(r.viewLabel) + "</span></div>" +
        (ok ? tag : '<p class="warn">' + (v.adults > r.maxAdults * v.rooms ? "Takes up to " + r.maxAdults + " adults per room." : "Sleeps up to " + r.maxGuests + " per room.") + " Add a room in step 1 to choose this one.</p>") +
        '</div><div class="ro-price"><small>Per night</small><b>' + S.taka(r.price) + "</b>" + (n ? "<small>" + S.taka(r.price * n * v.rooms) + " for " + n + (n === 1 ? " night" : " nights") + "</small>" : "") + "</div></label>";
    }).join("");
  }
  $("#roomOpts").addEventListener("change", function (e) {
    if (e.target.name !== "room") return;
    st.room = e.target.value;
    $$(".room-opt", this).forEach(function (l) { l.classList.toggle("sel", $("input", l).checked); });
    $("#err2").textContent = "";
    renderSummary();
  });

  /* ---------- Steps ---------- */
  function check(n) {
    if (n === 1) {
      var e = $("#err1");
      if (!dp.a) { e.textContent = "Please choose your check-in date."; dp.open("in", $('[data-dp-part="in"]', dpEl)); return false; }
      if (!dp.b) { e.textContent = "Please choose your check-out date."; dp.open("out", $('[data-dp-part="out"]', dpEl)); return false; }
      e.textContent = ""; return true;
    }
    if (n === 2) {
      if (!st.room || !fits(S.room(st.room))) { $("#err2").textContent = "Please choose a room that fits your group."; return false; }
      return true;
    }
    if (n === 3) return S.validate($('[data-step="3"]', form));
    return true;
  }
  function go(n, noScroll) {
    for (var i = 1; i < n; i++) if (!check(i)) { n = i; break; }
    step = n; maxStep = Math.max(maxStep, n);
    $$(".bk-panel", form).forEach(function (p) { p.hidden = +p.getAttribute("data-step") !== n; });
    $$("li", stepsEl).forEach(function (li, i) {
      li.classList.toggle("cur", i + 1 === n);
      li.classList.toggle("done", i + 1 < n || (i + 1 <= maxStep && i + 1 !== n));
      var b = $("button", li);
      if (i + 1 === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    if (n === 2) renderRooms();
    if (n === 4) renderReview();
    renderSummary();
    if (!noScroll) {
      var top = $(".bk").getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--hdr"), 10) || 64) - 10;
      window.scrollTo({ top: top, behavior: "smooth" });
      var h = $('[data-step="' + n + '"] h2', form); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
    }
  }
  $$("[data-next]", form).forEach(function (b) { b.addEventListener("click", function () { if (check(step)) go(step + 1); }); });
  $$("[data-back]", form).forEach(function (b) { b.addEventListener("click", function () { go(step - 1); }); });
  $$("[data-go]", stepsEl).forEach(function (b) {
    b.addEventListener("click", function () { var n = +b.getAttribute("data-go"); if (n <= maxStep && n !== step) go(n); });
  });

  dpEl.addEventListener("dpchange", function () { $("#err1").textContent = ""; renderSummary(); });
  $("#bkGuests").addEventListener("gpchange", renderSummary);
  offerSel.addEventListener("change", renderSummary);
  form.elements.pickup.addEventListener("change", function () {
    $("#flightField").hidden = form.elements.pickup.value === "0";
    renderSummary();
  });

  /* ---------- Step 4: review & payment ---------- */
  function details() {
    var f = form.elements;
    return { name: f.name.value.trim(), phone: S.cleanPhone(f.phone.value), email: f.email.value.trim(), country: f.country.value,
      arrival: f.arrival.value, pickup: f.pickup.options[f.pickup.selectedIndex].text, flight: f.flight.value.trim(),
      occasion: f.occasion.value, note: f.note.value.trim() };
  }
  function renderReview() {
    var c = calc(), d = details();
    if (!c) return;
    var rows = [
      ["Guest", S.esc(d.name)], ["Mobile", S.esc(d.phone)],
      ["Room", S.esc(c.r.name) + (c.v.rooms > 1 ? " × " + c.v.rooms : "")],
      ["Dates", S.fmt(dp.a) + " → " + S.fmt(dp.b)],
      ["Guests", S.guestText(c.v, false)],
      ["Airport pickup", c.pickupFree ? S.esc(d.pickup.replace(/ \(\+৳[\d,]+\)/, "")) + " · free with this stay" : S.esc(d.pickup)],
      ["Total payable", S.taka(c.total)]
    ];
    $("#reviewList").innerHTML = rows.map(function (r) { return "<div><span>" + r[0] + "</span><span>" + r[1] + "</span></div>"; }).join("");
    payDetail();
  }
  function payDetail() {
    var c = calc(), p = (form.querySelector("input[name=pay]:checked") || {}).value, box = $("#payDetail");
    $$(".pay-opt").forEach(function (l) { l.classList.toggle("sel", $("input", l).checked); });
    if (!p || !c) { box.innerHTML = ""; return; }
    var peak = isPeak(dp.a, dp.b);
    var t = {
      "bKash": "Once we confirm your room on WhatsApp, we'll send our bKash merchant number. Pay the advance of <b>" + S.taka(c.adv) + "</b> (30%) to hold the booking, and the balance of " + S.taka(c.total - c.adv) + " at check-in.",
      "Nagad": "Once we confirm your room on WhatsApp, we'll send our Nagad merchant number. Pay the advance of <b>" + S.taka(c.adv) + "</b> (30%) to hold the booking, and the balance of " + S.taka(c.total - c.adv) + " at check-in.",
      "Card": "We'll send a secure payment link from our bank to your WhatsApp and email. You can pay the advance of <b>" + S.taka(c.adv) + "</b> or the full <b>" + S.taka(c.total) + "</b>. Visa, Mastercard and American Express are accepted.",
      "Pay at hotel": peak ? "Your dates fall in our peak season, so a 30% advance of <b>" + S.taka(c.adv) + "</b> by bKash, Nagad or card is needed to hold the room. The balance is paid at check-in."
        : "No advance needed. We'll hold your room until 6:00 PM on the day you arrive. Arriving later? Just tell us on WhatsApp. Pay <b>" + S.taka(c.total) + "</b> by cash or card at check-in."
    };
    box.innerHTML = t[p];
  }
  function isPeak(a, b) {
    if (!a || !b) return false;
    for (var d = new Date(a); d < b; d.setDate(d.getDate() + 1)) {
      var m = d.getMonth(), day = d.getDate();
      if ((m === 11 && day >= 20) || (m === 0 && day <= 5)) return true;
    }
    return false;
  }
  form.addEventListener("change", function (e) { if (e.target.name === "pay") payDetail(); });

  /* ---------- Confirm ---------- */
  function bookingId() {
    var t = new Date(), chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
    for (var i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return "SW-" + String(t.getFullYear()).slice(2) + ("0" + (t.getMonth() + 1)).slice(-2) + ("0" + t.getDate()).slice(-2) + "-" + s;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    for (var i = 1; i <= 3; i++) if (!check(i)) { go(i); return; }
    if (!S.validate($('[data-step="4"]', form))) return;
    var c = calc(), d = details(), pay = form.querySelector("input[name=pay]:checked").value, id = bookingId();
    var lines = [
      "New booking, Saltwind Resort & Spa",
      "Booking ID: " + id,
      "",
      "Room: " + c.r.name + (c.v.rooms > 1 ? " × " + c.v.rooms : ""),
      "Check-in: " + S.fmt(dp.a),
      "Check-out: " + S.fmt(dp.b) + " (" + c.n + (c.n === 1 ? " night" : " nights") + ")",
      "Guests: " + S.guestText(c.v, false),
      c.disc ? "Offer: " + c.o.title + " (−" + c.o.discount + "%)" : null,
      "",
      "Name: " + d.name,
      "Mobile: " + d.phone,
      d.email ? "Email: " + d.email : null,
      "Country: " + d.country,
      "Arrival: " + d.arrival,
      "Airport pickup: " + (c.pickupFree ? d.pickup.replace(/ \(\+৳[\d,]+\)/, "") + ", free with this stay" : d.pickup) + (d.flight ? ", flight " + d.flight : ""),
      d.occasion ? "Occasion: " + d.occasion : null,
      d.note ? "Requests: " + d.note : null,
      "",
      "Room total: " + S.taka(c.sub) + (c.disc ? " − " + S.taka(c.disc) + " offer" : "") + (c.pickup ? " + " + S.taka(c.pickup) + " pickup" : ""),
      "Service charge: " + S.taka(c.sc) + " · VAT: " + S.taka(c.vat),
      "TOTAL: " + S.taka(c.total),
      "Payment: " + pay
    ].filter(function (l) { return l !== null; }).join("\n");
    var url = S.openWA(lines);
    try { localStorage.setItem("sw_last_booking", JSON.stringify({ id: id, room: c.r.id, in: S.iso(dp.a), out: S.iso(dp.b), total: c.total, at: Date.now() })); } catch (err) { /* private mode */ }
    showDone(id, c, d, pay, url);
  });

  function showDone(id, c, d, pay, url) {
    $("#bkWrap").hidden = true;
    var done = $("#bkDone");
    done.innerHTML = '<div style="padding:60px 0 100px">' +
      '<div class="tick">' + S.icon("check") + "</div>" +
      '<p class="eyebrow center">Booking received</p>' +
      "<h2>Thank you, " + S.esc(d.name.split(" ")[0]) + ". We've got your booking.</h2>" +
      '<p class="lead" style="margin:0 auto">Your booking ID is</p><div class="bk-id">' + id + "</div>" +
      "<p>We've opened WhatsApp with your booking details. <b>Tap send</b> so our reservations team can confirm your room, usually within 30 minutes between 7 AM and 11 PM.</p>" +
      '<div class="confirm-list">' +
      "<div><span>Room</span><span>" + S.esc(c.r.name) + (c.v.rooms > 1 ? " × " + c.v.rooms : "") + "</span></div>" +
      "<div><span>Check-in</span><span>" + S.fmt(dp.a) + ", from 2:00 PM</span></div>" +
      "<div><span>Check-out</span><span>" + S.fmt(dp.b) + ", by 12:00 noon</span></div>" +
      "<div><span>Guests</span><span>" + S.guestText(c.v, false) + "</span></div>" +
      "<div><span>Payment</span><span>" + S.esc(pay) + "</span></div>" +
      "<div><span>Total incl. VAT &amp; service charge</span><span>" + S.taka(c.total) + "</span></div></div>" +
      '<div class="btn-row no-print" style="justify-content:center">' +
      '<a class="btn btn-wa" href="' + url + '" target="_blank" rel="noopener">' + S.icon("whatsapp") + "Open WhatsApp again</a>" +
      '<button type="button" class="btn btn-line" onclick="window.print()">' + S.icon("print") + "Print or save</button>" +
      '<a class="btn btn-line" href="index.html">Back to home</a></div>' +
      '<p class="small muted" style="margin-top:26px">Didn\'t hear back? Call reservations on <a href="tel:+' + S.intl(S.C.phone) + '">' + S.pretty(S.C.phone) + "</a> and quote your booking ID.</p></div>";
    done.hidden = false;
    $$("li", stepsEl).forEach(function (li) { li.classList.remove("cur"); li.classList.add("done"); });
    window.scrollTo({ top: 0, behavior: "smooth" });
    done.focus({ preventScroll: true });
  }

  /* ---------- Start ---------- */
  var start = 1;
  if (dp.a && dp.b) start = st.room && fits(S.room(st.room)) ? 3 : 2;
  if (start > 1) { maxStep = start; }
  go(start, true);
})();
