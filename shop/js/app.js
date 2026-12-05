/* Shop: shared header/footer, cart, wishlist, search and every page's logic. No libraries. */
(function () {
  "use strict";
  var C = window.SHOP || {}, PRODS = window.PRODUCTS || [], CATS = window.CATEGORIES || [];
  var doc = document, html = doc.documentElement, page = doc.body.getAttribute("data-page") || "";

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var tk = function (n) { return "৳" + Math.round(n || 0).toLocaleString("en-IN"); };
  var q = {}; location.search.slice(1).split("&").forEach(function (kv) { if (!kv) return; var i = kv.indexOf("="); var k = decodeURIComponent(i < 0 ? kv : kv.slice(0, i)); var v = i < 0 ? "" : decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " ")); q[k] = v; });
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var bnDigits = function (s) { return String(s).replace(/[০-৯]/g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); }); };
  var hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  var rng = function (seed) { var a = hash(seed); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  var pad = function (n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; };
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var fmtDate = function (d) { d = new Date(d); return d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); };
  var fmtTime = function (d) { d = new Date(d); var h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ":" + pad(m) + (h < 12 ? " AM" : " PM"); };
  var phoneOk = function (s) { s = bnDigits(s).replace(/[\s-]/g, ""); return /^(?:\+?88)?01[3-9]\d{8}$/.test(s); };
  var phoneNorm = function (s) { s = bnDigits(s).replace(/[\s-]/g, ""); return s.replace(/^\+?88/, ""); };

  /* ---------- icons (inline so they work everywhere, even offline) ---------- */
  var IC = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8L12 3Z"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9v.01M18 15v.01"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.4L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.4L20 16m0 4v-4h-4"/>',
    shield: '<path d="M12 3 5 6v6c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
    whatsapp: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20Z"/><path d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4 0 .5.4l.6 1.5c.1.2 0 .4-.1.6l-.4.5c-.1.2-.2.3 0 .6.6 1 1.4 1.8 2.4 2.3.3.1.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.3.1.3.3.3.5 0 .6-.4 1.3-1 1.5-.6.3-1.6.3-3-.4a8.6 8.6 0 0 1-3.6-3.5c-.7-1.3-.6-2.4-.3-2.8Z" class="fill"/>',
    messenger: '<path d="M12 3C7 3 3 6.7 3 11.4c0 2.6 1.3 5 3.3 6.5V21l3-1.7c.9.3 1.8.4 2.7.4 5 0 9-3.7 9-8.3S17 3 12 3Z"/><path d="m7.5 13.5 3-3.2 2.2 2.2 3.8-3.2-3 3.3-2.2-2.2-3.8 3.1Z"/>',
    facebook: '<path d="M14 8h2.5V4.5H14A4 4 0 0 0 10 8.5V11H7.5v3.5H10V21h3.5v-6.5H16l.5-3.5h-3V8.7c0-.4.2-.7.5-.7Z"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.3 6.7v.01"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3V9Z"/>',
    phone: '<path d="M5 4h3.5l1.5 4-2 1.3a10 10 0 0 0 6.7 6.7L16 14l4 1.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
    ruler: '<path d="M3 15 15 3l6 6L9 21l-6-6Z"/><path d="m7 11 2 2m1-5 2 2m1-5 2 2"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
    box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9Zm0 0c2-4 6-4 6-1.5S14 9 12 9Z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    alert: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17v.01"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    leaf: '<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15Z"/><path d="M5 19 13 11"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1V4.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7c-2.5 0-4-1-5.5-3L3 14.5a1.6 1.6 0 0 1 2.4-2L8 15"/>'
  };
  var I = function (n, cls) { return '<svg class="i' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || "") + "</svg>"; };
  var starRow = function (r) { var s = ""; for (var i = 1; i <= 5; i++) s += '<svg class="i' + (r >= i - 0.25 ? " fill" : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + IC.star + "</svg>"; return '<span class="stars" aria-label="Rated ' + r + ' out of 5">' + s + "</span>"; };

  /* ---------- contact links ---------- */
  var waNum = (function () { var n = String(C.whatsapp || C.phone || "").replace(/\D/g, ""); if (n.indexOf("0") === 0) n = "88" + n; return /^8801\d{9}$/.test(n) ? n : ""; })();
  var wa = function (text) { return "https://wa.me/" + waNum + (text ? "?text=" + encodeURIComponent(text) : ""); };
  var msgr = function () { var u = C.messengerUrl || ""; return /m\.me\/[^/]+/.test(u) ? u : (C.facebookUrl || "https://www.facebook.com/"); };
  var abs = function (p) { return (C.siteUrl || location.origin).replace(/\/$/, "") + "/" + p; };

  /* ---------- catalogue ---------- */
  var byId = {}; PRODS.forEach(function (p) { byId[p.id] = p; });
  var catOf = function (id) { return CATS.filter(function (c) { return c.id === id; })[0] || { id: id, name: id }; };

  var flashEnd = (function () {
    var f = C.flashSale || {}, end = f.endsAt ? new Date(f.endsAt).getTime() : 0, now = Date.now();
    if (end > now) return end;
    if (f.autoRenew) { var d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); }
    return 0;
  })();
  var flashOn = function () { return flashEnd > Date.now(); };
  var priceOf = function (p) { return flashOn() && p.flashPrice ? p.flashPrice : p.price; };
  var wasOf = function (p) { var now = priceOf(p), was = p.oldPrice && p.oldPrice > now ? p.oldPrice : (now < p.price ? p.price : 0); return was; };
  var pctOf = function (p) { var w = wasOf(p); return w ? Math.round((w - priceOf(p)) / w * 100) : 0; };
  var stockOf = function (p, size) { if (size) return (p.stock || {})[size] || 0; var t = 0; for (var k in p.stock) t += p.stock[k]; return t; };
  var isNew = function (p) { return p.tags.indexOf("new") >= 0 || p.addedDaysAgo <= 14; };
  var isBest = function (p) { return p.tags.indexOf("best") >= 0; };
  var onSale = function (p) { return pctOf(p) > 0; };

  /* ---------- cart, wishlist, recently viewed ---------- */
  var K = { cart: "shop_cart_v1", wish: "shop_wish_v1", recent: "shop_recent_v1", orders: "shop_orders_v1", coupon: "shop_coupon_v1", reviews: "shop_reviews_v1" };
  var Cart = {
    raw: function () { return store.get(K.cart, []).filter(function (l) { return byId[l.id]; }); },
    save: function (l) { store.set(K.cart, l); updateCounts(); },
    lines: function () { return Cart.raw().map(function (l) { var p = byId[l.id]; return { id: l.id, size: l.size, color: l.color, qty: l.qty, p: p, price: priceOf(p), max: stockOf(p, l.size) }; }); },
    count: function () { return Cart.raw().reduce(function (a, l) { return a + l.qty; }, 0); },
    subtotal: function () { return Cart.lines().reduce(function (a, l) { return a + l.price * l.qty; }, 0); },
    add: function (id, size, color, qty) {
      var l = Cart.raw(), p = byId[id], max = stockOf(p, size), f = l.filter(function (x) { return x.id === id && x.size === size && x.color === color; })[0];
      var have = f ? f.qty : 0, want = Math.min(max, have + (qty || 1));
      if (want <= have) { toast("Only " + max + " left in this size", "alert"); return false; }
      if (f) f.qty = want; else l.push({ id: id, size: size, color: color, qty: want });
      Cart.save(l); return true;
    },
    setQty: function (i, n) { var l = Cart.raw(); if (!l[i]) return; var max = stockOf(byId[l[i].id], l[i].size); l[i].qty = Math.max(1, Math.min(max || 1, n)); Cart.save(l); },
    remove: function (i) { var l = Cart.raw(); l.splice(i, 1); Cart.save(l); },
    clear: function () { Cart.save([]); }
  };
  var Wish = {
    ids: function () { return store.get(K.wish, []).filter(function (id) { return byId[id]; }); },
    has: function (id) { return Wish.ids().indexOf(id) >= 0; },
    toggle: function (id) { var w = Wish.ids(), i = w.indexOf(id); if (i >= 0) w.splice(i, 1); else w.unshift(id); store.set(K.wish, w); updateCounts(); return i < 0; }
  };
  var recentAdd = function (id) { var r = store.get(K.recent, []).filter(function (x) { return x !== id && byId[x]; }); r.unshift(id); store.set(K.recent, r.slice(0, 12)); };

  /* ---------- coupons + delivery ---------- */
  var D = C.delivery || {};
  var isInside = function (district) { return (D.insideDistricts || []).indexOf(district) >= 0; };
  var couponCheck = function (code, sub) {
    code = String(code || "").trim().toUpperCase(); if (!code) return { ok: false, msg: "" };
    var c = (C.coupons || []).filter(function (x) { return x.code.toUpperCase() === code; })[0];
    if (!c) return { ok: false, msg: "This code is not valid." };
    if (sub < (c.min || 0)) return { ok: false, msg: "Add " + tk(c.min - sub) + " more to use " + c.code + "." };
    var off = c.type === "percent" ? Math.round(sub * c.value / 100) : c.type === "flat" ? c.value : 0;
    if (c.maxOff) off = Math.min(off, c.maxOff);
    return { ok: true, code: c.code, off: Math.min(off, sub), freeShip: c.type === "ship", msg: c.note || "Code applied." };
  };
  var shipFee = function (district, sub, cp) {
    if (!district) return null;
    if (cp && cp.ok && cp.freeShip) return 0;
    if (D.freeAbove && sub >= D.freeAbove) return 0;
    return isInside(district) ? D.inside : D.outside;
  };

  /* ---------- UI bits ---------- */
  var toastT;
  function toast(msg, icon) {
    var t = $("#toast"); if (!t) return;
    t.innerHTML = I(icon || "check") + "<span>" + E(msg) + "</span>"; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 2400);
  }
  var openLayers = [];
  function openLayer(el) { closeLayers(); el.classList.add("open"); $("#scrim").classList.add("on"); doc.body.style.overflow = "hidden"; openLayers.push(el); var f = $("button, a, input", el); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 60); }
  function closeLayers() { openLayers.forEach(function (el) { el.classList.remove("open"); }); openLayers = []; var s = $("#scrim"); if (s) s.classList.remove("on"); doc.body.style.overflow = ""; }
  function modal(title, body) {
    var m = $("#modal"); $(".mh h3", m).innerHTML = title; $(".mb", m).innerHTML = body; m.classList.add("open"); doc.body.style.overflow = "hidden";
    return m;
  }
  function closeModal() { var m = $("#modal"); if (m) m.classList.remove("open"); if (!openLayers.length) doc.body.style.overflow = ""; }

  function card(p, opt) {
    opt = opt || {};
    var pc = pctOf(p), out = stockOf(p) === 0, fl = flashOn() && p.flashPrice;
    var b = (out ? '<span class="badge out">Sold out</span>' : "") + (pc ? '<span class="badge ' + (fl ? "flash" : "off") + '">-' + pc + "%</span>" : "") + (!out && isNew(p) ? '<span class="badge">New</span>' : "");
    var href = "product.html?id=" + encodeURIComponent(p.id);
    return '<article class="card' + (out ? " soldout" : "") + '"><div class="pw">' +
      '<a class="ph" href="' + href + '" aria-label="' + E(p.name) + '"><img src="' + E(p.images[0]) + '" alt="' + E(p.name) + '" loading="lazy" decoding="async" width="900" height="1125">' + (p.images[1] ? '<img class="alt" src="' + E(p.images[1]) + '" alt="" loading="lazy" decoding="async" width="900" height="1125">' : "") + "</a>" +
      '<div class="badges">' + b + "</div>" +
      '<button class="wish' + (Wish.has(p.id) ? " on" : "") + '" type="button" data-wish="' + E(p.id) + '" aria-label="Save to wishlist" aria-pressed="' + Wish.has(p.id) + '">' + I("heart") + "</button>" +
      (out ? "" : '<button class="qadd" type="button" data-qadd="' + E(p.id) + '" aria-label="Add ' + E(p.name) + ' to cart">' + I("bag") + "<span>Quick add</span></button>") +
      '</div><div class="info"><span class="cat-l">' + E(catOf(p.category).name) + " · " + E(p.fabric) + '</span><h3><a href="' + href + '">' + E(p.name) + "</a></h3>" +
      '<div class="price">' + tk(priceOf(p)) + (wasOf(p) ? " <s>" + tk(wasOf(p)) + "</s>" : "") + "</div>" +
      (opt.noRate ? "" : '<div class="rate">' + starRow(p.rating) + " " + p.rating.toFixed(1) + " (" + reviewCount(p) + ")</div>") +
      '<div class="swatches" aria-label="Colours">' + p.colors.map(function (c) { return '<i style="background:' + E(c.hex) + '" title="' + E(c.name) + '"></i>'; }).join("") + "</div>" +
      "</div></article>";
  }
  var reviewCount = function (p) { return Math.max(6, Math.round(p.sold / 7)) + userReviews(p.id).length; };

  /* ---------- shell ---------- */
  var NAV = [["index.html", "Home"], ["shop.html", "Shop all"], ["shop.html?cat=saree", "Saree"], ["shop.html?cat=panjabi", "Panjabi"], ["shop.html?cat=three-piece", "Three-Piece"], ["shop.html?cat=kurti", "Kurti"], ["shop.html?cat=kids", "Kids"], ["shop.html?sale=1", "Sale", "sale"]];
  function isCurrent(h) {
    var f = location.pathname.split("/").pop() || "index.html", hp = h.split("?");
    if (hp[0] !== f) return false;
    if (!hp[1]) return f !== "shop.html" || (!q.cat && !q.sale);
    var kv = hp[1].split("="); return q[kv[0]] === kv[1];
  }
  function shell() {
    var c = C.colors || {}, st = html.style;
    if (c.ink) st.setProperty("--ink", c.ink); if (c.accent) st.setProperty("--accent", c.accent); if (c.gold) st.setProperty("--gold", c.gold); if (c.cream) st.setProperty("--cream", c.cream);
    var name = E(C.shopName || "");
    var logo = '<a class="brand" href="index.html" aria-label="' + name + ' home"><img src="' + E(C.logo || "images/logo.svg") + '" alt="" width="34" height="34"><b>' + name + "</b></a>";
    var ann = (C.announcements || []).length ? '<div class="ann" role="region" aria-label="Announcements"><div>' + E(C.announcements[0]) + "</div></div>" : "";
    var hdr = ann + '<header class="hdr"><div class="wrap">' +
      '<div class="left"><button class="icon-btn menu-btn" type="button" id="menuBtn" aria-label="Open menu" aria-controls="mnav">' + I("menu") + "</button>" +
      '<button class="icon-btn m-search" type="button" id="sBtn" aria-label="Search">' + I("search") + "</button>" + "</div>" +
      logo +
      '<nav class="nav" aria-label="Main">' + NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[2] ? ' class="' + n[2] + '"' : "") + (isCurrent(n[0]) ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("") + "</nav>" +
      '<div class="right"><div class="hsearch"><div class="sbox">' + I("search") + '<input type="search" id="hq" placeholder="Search saree, panjabi…" autocomplete="off" aria-label="Search products"><div class="sugg" id="hsugg" hidden></div></div></div>' +
      '<a class="icon-btn" href="wishlist.html" aria-label="Wishlist">' + I("heart") + '<span class="count" id="wCount"></span></a>' +
      '<button class="icon-btn" type="button" id="cartBtn" aria-label="Open cart">' + I("bag") + '<span class="count" id="cCount"></span></button></div>' +
      "</div></header>";
    var catsHtml = CATS.map(function (k) { return '<a href="shop.html?cat=' + k.id + '"><img src="' + E(k.image) + '" alt="" loading="lazy" width="600" height="750">' + E(k.name) + "</a>"; }).join("");
    var mnav = '<aside class="drawer l" id="mnav" aria-label="Menu"><div class="drawer-h">' + logo + '<button class="icon-btn" type="button" data-close aria-label="Close menu">' + I("close") + '</button></div><div class="drawer-b mnav">' +
      NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[2] ? ' class="' + n[2] + '"' : "") + ">" + n[1] + I("right") + "</a>"; }).join("") +
      '<a href="track.html">Track order' + I("right") + '</a><a href="wishlist.html">Wishlist' + I("right") + "</a>" +
      '<div class="sub">' + catsHtml + "</div>" +
      '<div class="meta"><a href="tel:' + E(C.phone) + '">' + I("phone") + E(C.phone) + '</a><a href="' + wa("Hello, I have a question.") + '" target="_blank" rel="noopener">' + I("whatsapp") + "WhatsApp us</a><span class=\"muted small\">" + I("clock") + " " + E(C.hours || "") + "</span></div></div></aside>";
    var sp = '<div class="search-panel" id="sPanel" role="dialog" aria-label="Search"><div class="row"><div class="sbox">' + I("search") + '<input type="search" id="mq" placeholder="Search products" autocomplete="off" aria-label="Search products"></div><button class="icon-btn" type="button" id="sClose" aria-label="Close search">' + I("close") + '</button></div><div class="sugg" id="msugg" hidden></div>' +
      '<div class="pop"><b>Popular searches</b><div class="chips" style="flex-wrap:wrap;padding:0">' + ["Jamdani", "Silk panjabi", "Three-piece", "Kurti", "Kids panjabi", "Half silk", "Linen"].map(function (s) { return '<a class="chip" href="shop.html?q=' + encodeURIComponent(s) + '">' + s + "</a>"; }).join("") + "</div></div></div>";
    var cart = '<aside class="drawer r" id="cartD" aria-label="Shopping bag"><div class="drawer-h"><h3>Your bag (<span id="cdN">0</span>)</h3><button class="icon-btn" type="button" data-close aria-label="Close bag">' + I("close") + '</button></div><div class="drawer-b" id="cdB"></div><div class="drawer-f" id="cdF"></div></aside>';
    var hs = $("#hdr"); if (hs) hs.outerHTML = '<a class="skip" href="#main">Skip to content</a>' + hdr;
    doc.body.insertAdjacentHTML("beforeend", '<div class="scrim" id="scrim"></div>' + mnav + sp + cart +
      '<div class="modal" id="modal" role="dialog" aria-modal="true"><div class="mbox"><div class="mh"><h3></h3><button class="icon-btn" type="button" data-mclose aria-label="Close">' + I("close") + '</button></div><div class="mb"></div></div></div>' +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>' +
      '<div class="fab" id="fab"><a class="ms" href="' + E(msgr()) + '" target="_blank" rel="noopener" aria-label="Chat on Messenger">' + I("messenger") + '</a><a class="wa" href="' + wa("Hello " + (C.shopName || "") + ", I would like to know about a product.") + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' + I("whatsapp") + "</a></div>" +
      (page !== "cart" && page !== "checkout" && page !== "order" ? '<div class="mbar cartbar" id="cartbar"><div class="t"><span id="cbN"></span><b id="cbT"></b></div><a class="btn acc" href="checkout.html">Checkout</a><a class="btn o" href="cart.html" aria-label="View bag">' + I("bag") + "</a></div>" : ""));

    // footer
    var fs = $("#ftr");
    if (fs) fs.outerHTML = '<footer class="ftr"><div class="wrap"><div class="top">' +
      '<div class="about">' + logo + "<p>" + E(C.tagline || "") + ". Sarees, panjabi, three-piece, kurti and kids wear, delivered to your door with cash on delivery.</p>" +
      '<div class="soc">' + (C.facebookUrl ? '<a href="' + E(C.facebookUrl) + '" target="_blank" rel="noopener" aria-label="Facebook">' + I("facebook") + "</a>" : "") + (C.instagramUrl ? '<a href="' + E(C.instagramUrl) + '" target="_blank" rel="noopener" aria-label="Instagram">' + I("instagram") + "</a>" : "") + (C.youtubeUrl ? '<a href="' + E(C.youtubeUrl) + '" target="_blank" rel="noopener" aria-label="YouTube">' + I("youtube") + "</a>" : "") + '<a href="' + wa() + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + I("whatsapp") + '</a><a href="' + E(msgr()) + '" target="_blank" rel="noopener" aria-label="Messenger">' + I("messenger") + "</a></div>" +
      '<div class="pays">' + (C.payment && C.payment.cod !== false ? "<span>Cash on Delivery</span>" : "") + "<span>bKash</span><span>Nagad</span></div></div>" +
      '<div><h4>Shop</h4><ul>' + CATS.map(function (k) { return '<li><a href="shop.html?cat=' + k.id + '">' + E(k.name) + "</a></li>"; }).join("") + '<li><a href="shop.html?sale=1">Sale</a></li></ul></div>' +
      '<div><h4>Help</h4><ul><li><a href="track.html">Track your order</a></li><li><a href="returns.html">Return &amp; exchange</a></li><li><a href="faq.html">FAQ</a></li><li><a href="about.html">About us</a></li><li><a href="contact.html">Contact</a></li><li><a href="privacy.html">Privacy policy</a></li><li><a href="terms.html">Terms &amp; conditions</a></li></ul></div>' +
      '<div><h4>Contact</h4><ul class="contact"><li>' + I("pin") + "<span>" + E(C.address || "") + "</span></li><li>" + I("phone") + '<a href="tel:' + E(C.phone) + '">' + E(C.phone) + "</a></li><li>" + I("mail") + '<a href="mailto:' + E(C.email) + '">' + E(C.email) + "</a></li><li>" + I("clock") + "<span>" + E(C.hours || "") + "</span></li></ul></div>" +
      '</div><div class="bot"><span>© ' + new Date().getFullYear() + " " + name + ". All rights reserved.</span><span>Designed &amp; Developed by <a href=\"" + E(C.developerUrl || "#") + '" target="_blank" rel="noopener">Yasin Arafat</a></span></div></div></footer>';

    // fill config text
    $$("[data-shop]").forEach(function (el) { el.textContent = C.shopName || ""; });
    $$("[data-cfg]").forEach(function (el) { var v = el.getAttribute("data-cfg").split(".").reduce(function (o, k) { return o ? o[k] : ""; }, C); el.textContent = v == null ? "" : v; });
    $$("[data-tk]").forEach(function (el) { var v = el.getAttribute("data-tk").split(".").reduce(function (o, k) { return o ? o[k] : 0; }, C); el.textContent = tk(v); });
    $$("[data-wa]").forEach(function (el) { el.href = wa(el.getAttribute("data-wa")); el.target = "_blank"; el.rel = "noopener"; });
    $$("[data-tel]").forEach(function (el) { el.href = "tel:" + (C.phone || ""); el.textContent = C.phone || ""; });
    $$("[data-telhref]").forEach(function (el) { el.href = "tel:" + (C.phone || ""); });
    $$("[data-mailhref]").forEach(function (el) { el.href = "mailto:" + (C.email || ""); });
    $$("[data-mail]").forEach(function (el) { el.href = "mailto:" + (C.email || ""); el.textContent = C.email || ""; });
    var t = doc.body.getAttribute("data-title"); doc.title = (t ? t + " | " : "") + (C.shopName || "") + (t ? "" : " | " + (C.tagline || ""));

    // announcement rotate
    var annEl = $(".ann div"), ai = 0;
    if (annEl && C.announcements.length > 1) setInterval(function () { ai = (ai + 1) % C.announcements.length; annEl.style.transform = "translateY(-100%)"; setTimeout(function () { annEl.textContent = C.announcements[ai]; annEl.style.transition = "none"; annEl.style.transform = "translateY(100%)"; annEl.offsetHeight; annEl.style.transition = ""; annEl.style.transform = ""; }, 500); }, 4200);

    // events
    $("#menuBtn").addEventListener("click", function () { openLayer($("#mnav")); this.setAttribute("aria-expanded", "true"); });
    $("#cartBtn").addEventListener("click", openCart);
    $("#scrim").addEventListener("click", closeLayers);
    doc.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) closeLayers();
      if (e.target.closest("[data-mclose]") || e.target.id === "modal") closeModal();
      var w = e.target.closest("[data-wish]");
      if (w) { e.preventDefault(); var on = Wish.toggle(w.getAttribute("data-wish")); $$('[data-wish="' + w.getAttribute("data-wish") + '"]').forEach(function (b) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); toast(on ? "Saved to wishlist" : "Removed from wishlist", "heart"); if (page === "wishlist") PAGES.wishlist(); }
      var qa = e.target.closest("[data-qadd]");
      if (qa) { e.preventDefault(); quickAdd(byId[qa.getAttribute("data-qadd")]); }
    });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeLayers(); closeModal(); closeSearch(); } });
    var sp2 = $("#sPanel");
    $("#sBtn").addEventListener("click", function () { sp2.classList.add("open"); doc.body.style.overflow = "hidden"; setTimeout(function () { $("#mq").focus(); }, 30); });
    $("#sClose").addEventListener("click", closeSearch);
    function closeSearch() { if (sp2.classList.contains("open")) { sp2.classList.remove("open"); doc.body.style.overflow = ""; } }
    suggest($("#hq"), $("#hsugg")); suggest($("#mq"), $("#msugg"));
    updateCounts();
    window.addEventListener("storage", function (e) { if (e.key === K.cart || e.key === K.wish) updateCounts(); });
  }

  function updateCounts() {
    var n = Cart.count(), w = Wish.ids().length;
    var cc = $("#cCount"), wc = $("#wCount"); if (cc) { cc.textContent = n || ""; cc.setAttribute("data-n", n); } if (wc) { wc.textContent = w || ""; wc.setAttribute("data-n", w); }
    var bar = $("#cartbar");
    if (bar) { bar.classList.toggle("on", n > 0 && !buyBarActive); $("#cbN").textContent = n + (n === 1 ? " item in bag" : " items in bag"); $("#cbT").textContent = tk(Cart.subtotal()); }
    setBottomPad();
    if ($("#cartD") && $("#cartD").classList.contains("open")) renderCart();
  }
  var buyBarActive = false;
  function setBottomPad() {
    var on = $$(".mbar.on").filter(function (b) { return b.offsetParent !== null || getComputedStyle(b).display !== "none"; }).filter(function (b) { return getComputedStyle(b).display !== "none"; })[0];
    html.style.setProperty("--bottom-pad", on ? (on.offsetHeight || 70) + "px" : "0px");
  }
  window.addEventListener("resize", setBottomPad);

  /* ---------- search suggestions ---------- */
  function searchProducts(term, limit) {
    term = term.trim().toLowerCase(); if (!term) return [];
    var words = term.split(/\s+/);
    return PRODS.map(function (p) {
      var hay = (p.name + " " + p.category + " " + catOf(p.category).name + " " + p.fabric + " " + p.colors.map(function (c) { return c.name; }).join(" ") + " " + p.collections.join(" ") + " " + p.sku).toLowerCase();
      var score = 0; for (var i = 0; i < words.length; i++) { var w = words[i].replace(/s$/, ""); if (hay.indexOf(w) < 0) return null; score += p.name.toLowerCase().indexOf(w) >= 0 ? 3 : 1; }
      return { p: p, s: score + p.sold / 1000 };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, limit || 999).map(function (x) { return x.p; });
  }
  function suggest(input, box) {
    if (!input || !box) return;
    var sel = -1;
    var draw = function () {
      var v = input.value.trim(); sel = -1;
      if (v.length < 2) { box.hidden = true; return; }
      var r = searchProducts(v), cats = CATS.filter(function (c) { return c.name.toLowerCase().indexOf(v.toLowerCase()) === 0; });
      box.innerHTML = cats.map(function (c) { return '<a href="shop.html?cat=' + c.id + '">' + I("tag") + "<span>" + E(c.name) + "<small>Category</small></span></a>"; }).join("") +
        (r.length ? r.slice(0, 6).map(function (p) { return '<a href="product.html?id=' + encodeURIComponent(p.id) + '"><img src="' + E(p.images[0]) + '" alt="" width="42" height="52" loading="lazy"><span>' + E(p.name) + "<small>" + tk(priceOf(p)) + " · " + E(p.fabric) + "</small></span></a>"; }).join("") +
          '<a class="all" href="shop.html?q=' + encodeURIComponent(v) + '">See all ' + r.length + " results</a>" : '<div class="hint">No products match “' + E(v) + '”. Try “saree” or “cotton”.</div>');
      box.hidden = false;
    };
    input.addEventListener("input", draw);
    input.addEventListener("focus", draw);
    input.addEventListener("keydown", function (e) {
      var items = $$("a", box);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!items.length) return; sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length; items.forEach(function (a, i) { a.classList.toggle("on", i === sel); }); }
      else if (e.key === "Enter") { e.preventDefault(); if (sel >= 0 && items[sel]) location.href = items[sel].href; else if (input.value.trim()) location.href = "shop.html?q=" + encodeURIComponent(input.value.trim()); }
    });
    doc.addEventListener("click", function (e) { if (!e.target.closest(".sbox") && box.id === "hsugg") box.hidden = true; });
  }

  /* ---------- cart drawer + quick add ---------- */
  function freeBar(sub) {
    if (!D.freeAbove) return "";
    var left = D.freeAbove - sub, pct = Math.min(100, Math.round(sub / D.freeAbove * 100));
    return '<div class="free-bar">' + (left > 0 ? "Add <b>" + tk(left) + "</b> more for free delivery" : "<b>You get free delivery!</b>") + '<span><i style="width:' + pct + '%"></i></span></div>';
  }
  function lineHtml(l, i, mini) {
    var href = "product.html?id=" + encodeURIComponent(l.id);
    return '<div class="line"><a class="ph" href="' + href + '"><img src="' + E(l.p.images[0]) + '" alt="" width="90" height="112" loading="lazy"></a><div>' +
      '<h4><a href="' + href + '">' + E(l.p.name) + '</a></h4><div class="var">' + E(l.color) + (l.size && l.size !== "Free size" ? " · Size " + E(l.size) : "") + (mini ? "" : " · " + tk(l.price) + " each") + "</div>" +
      '<div class="row"><div class="qty sm"><button type="button" data-q="' + i + '" data-d="-1" aria-label="Decrease">' + I("minus") + '</button><input type="number" inputmode="numeric" min="1" max="' + l.max + '" value="' + l.qty + '" data-qi="' + i + '" aria-label="Quantity"><button type="button" data-q="' + i + '" data-d="1" aria-label="Increase">' + I("plus") + "</button></div>" +
      '<span class="lp">' + tk(l.price * l.qty) + "</span></div>" +
      (l.max === 0 ? '<div class="warn">This size just sold out. Please remove it.</div>' : l.qty >= l.max ? '<div class="warn">Only ' + l.max + " left in this size</div>" : "") +
      '<button class="rm" type="button" data-rm="' + i + '">' + I("trash") + "Remove</button>" + (mini ? "" : ' &nbsp; <button class="rm" type="button" data-mv="' + i + '">' + I("heart") + "Move to wishlist</button>") + "</div></div>";
  }
  function bindLines(box, after) {
    box.onclick = function (e) {
      var b = e.target.closest("[data-q]"); if (b) { var i = +b.getAttribute("data-q"), l = Cart.raw()[i]; Cart.setQty(i, l.qty + (+b.getAttribute("data-d"))); after(); return; }
      var r = e.target.closest("[data-rm]"); if (r) { Cart.remove(+r.getAttribute("data-rm")); after(); toast("Removed from bag", "trash"); return; }
      var m = e.target.closest("[data-mv]"); if (m) { var li = Cart.raw()[+m.getAttribute("data-mv")]; if (!Wish.has(li.id)) Wish.toggle(li.id); Cart.remove(+m.getAttribute("data-mv")); after(); toast("Moved to wishlist", "heart"); }
    };
    box.onchange = function (e) { var inp = e.target.closest("[data-qi]"); if (inp) { Cart.setQty(+inp.getAttribute("data-qi"), parseInt(inp.value, 10) || 1); after(); } };
  }
  function renderCart() {
    var lines = Cart.lines(), b = $("#cdB"), f = $("#cdF"), sub = Cart.subtotal();
    $("#cdN").textContent = Cart.count();
    if (!lines.length) { b.innerHTML = '<div class="empty">' + I("bag") + "<h3>Your bag is empty</h3><p>Find something you love.</p><a class=\"btn\" href=\"shop.html\">Start shopping</a></div>"; f.innerHTML = ""; return; }
    b.innerHTML = freeBar(sub) + '<div class="mini-lines">' + lines.map(function (l, i) { return lineHtml(l, i, true); }).join("") + "</div>";
    f.innerHTML = '<div class="srow"><span>Subtotal</span><b>' + tk(sub) + '</b></div><p class="small muted" style="margin:0 0 12px">Delivery charge and discounts are added at checkout.</p><div style="display:grid;gap:8px"><a class="btn acc block" href="checkout.html">Checkout</a><a class="btn o block" href="cart.html">View bag</a></div>';
    bindLines(b, renderCart);
  }
  function openCart() { renderCart(); openLayer($("#cartD")); }
  function quickAdd(p) {
    if (!p) return;
    var avail = p.sizes.filter(function (s) { return stockOf(p, s) > 0; });
    if (avail.length === 1 && p.colors.length === 1) { if (Cart.add(p.id, avail[0], p.colors[0].name, 1)) { openCart(); } return; }
    var m = modal(E(p.name), '<div style="display:grid;grid-template-columns:90px 1fr;gap:14px;align-items:start"><img src="' + E(p.images[0]) + '" alt="" style="border-radius:4px;aspect-ratio:4/5;object-fit:cover;background:var(--cream)"><div><div class="price">' + tk(priceOf(p)) + (wasOf(p) ? " <s>" + tk(wasOf(p)) + "</s>" : "") + '</div><a class="small" href="product.html?id=' + encodeURIComponent(p.id) + '">View full details</a></div></div>' +
      '<div class="opt"><div class="opt-h"><b>Colour: <span id="qaC">' + E(p.colors[0].name) + '</span></b></div><div class="csel">' + p.colors.map(function (c, i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-c="' + E(c.name) + '" style="background:' + E(c.hex) + '" aria-label="' + E(c.name) + '"></button>'; }).join("") + "</div></div>" +
      '<div class="opt"><div class="opt-h"><b>Size</b></div><div class="ssel" id="qaS">' + p.sizes.map(function (s) { var n = stockOf(p, s); return '<button type="button" data-s="' + E(s) + '"' + (n ? "" : ' class="oos" disabled aria-disabled="true"') + ">" + E(s) + "</button>"; }).join("") + '</div><div class="err-t">Please choose a size.</div></div>' +
      '<button class="btn acc block" type="button" id="qaGo">' + I("bag") + "Add to bag</button>");
    var color = p.colors[0].name, size = avail.length === 1 ? avail[0] : "";
    if (size) $('[data-s="' + size + '"]', m).classList.add("on");
    $(".csel", m).onclick = function (e) { var b = e.target.closest("[data-c]"); if (!b) return; color = b.getAttribute("data-c"); $$(".csel button", m).forEach(function (x) { x.classList.toggle("on", x === b); }); $("#qaC").textContent = color; };
    $("#qaS").onclick = function (e) { var b = e.target.closest("[data-s]"); if (!b || b.disabled) return; size = b.getAttribute("data-s"); $$("#qaS button", m).forEach(function (x) { x.classList.toggle("on", x === b); }); $("#qaS").classList.remove("err"); };
    $("#qaGo").onclick = function () { if (!size) { $("#qaS").classList.add("err"); return; } if (Cart.add(p.id, size, color, 1)) { closeModal(); openCart(); } };
  }

  /* ---------- reviews (seeded + written on this device) ---------- */
  var NAMES_F = ["Nusrat Jahan", "Tahmina Akter", "Farhana Rahman", "Sumaiya Khatun", "Sharmin Akter", "Jannatul Ferdous", "Ruma Begum", "Mim Chowdhury", "Lamia Islam", "Rifat Ara"];
  var NAMES_M = ["Rafiqul Hasan", "Sabbir Ahmed", "Mehedi Hasan", "Arif Rahman", "Tanvir Islam", "Shakil Mahmud", "Imran Hossain", "Nayeem Uddin"];
  var NAMES_H = ["Priya Das", "Ananya Saha", "Moumita Roy", "Sudipta Ghosh", "Rupa Paul"];
  var RTXT = {
    saree: ["The colour is exactly like the photo. Fabric is soft and the border is neat. Wore it to my cousin's holud and got so many compliments.", "Good quality for the price. The blouse piece is enough for a full sleeve. Delivery took 2 days.", "Very elegant drape. Packaging was nice too, came folded with tissue.", "Bought it as a gift for my mother. She loved the weave and the colour.", "Slightly darker than the picture in daylight but still beautiful. Will order again."],
    panjabi: ["Fitting is perfect. I usually wear 40 and it fits well on the shoulder. Stitching is clean.", "Fabric is comfortable for a whole day. Wore it for Jummah and Eid both.", "Embroidery looks premium in person. Delivery man called before coming, smooth experience.", "Exchanged size from 42 to 44 without any hassle. Thanks to the team.", "Good colour, does not fade after two washes."],
    kurti: ["Soft fabric and nice fall. Perfect for office.", "Size chart was accurate. I took M and it fits right.", "Print is lovely and the colour did not run after washing.", "Very comfortable for daily wear. Ordered another colour.", "Worth the price. Stitching is neat inside too."],
    "three-piece": ["Dupatta is light and long. The kameez fitting is good, no alteration needed.", "Colour is bright and the fabric is breathable for summer.", "Embroidery work is neat. Got it two days before the program, thank you.", "Exactly like the photo. Pants length was good for my height (5'3\").", "Good quality, packed nicely. Will buy again for Eid."],
    kids: ["My son was so happy with it. Soft fabric, no itching at all.", "Size 4-5Y fits my 4 year old with a little room to grow. Nice.", "Cute design and good stitching. Washed twice already, still looks new.", "Bought father and son matching panjabi, both look great together.", "Comfortable for kids, my daughter wore it the whole day."]
  };
  function seededReviews(p) {
    var r = rng(p.id + "rev"), n = 4 + Math.floor(r() * 3), pool = (RTXT[p.category] || RTXT.kurti).slice(), out = [];
    var names = p.category === "panjabi" ? NAMES_M : p.collections.indexOf("puja") >= 0 && r() > .4 ? NAMES_H.concat(NAMES_F) : p.category === "kids" ? NAMES_F.concat(NAMES_M) : NAMES_F;
    for (var i = 0; i < n && pool.length; i++) {
      var t = pool.splice(Math.floor(r() * pool.length), 1)[0], stars = r() < (p.rating - 4) ? 5 : (r() < .7 ? 5 : 4);
      var days = Math.floor(3 + i * 9 + r() * 8), d = new Date(); d.setDate(d.getDate() - days);
      out.push({ name: names[Math.floor(r() * names.length)], stars: stars, text: t, date: d.getTime(), size: p.sizes.length > 1 ? p.sizes[Math.floor(r() * p.sizes.length)] : "", color: p.colors[Math.floor(r() * p.colors.length)].name, verified: true });
    }
    return out;
  }
  function userReviews(id) { return (store.get(K.reviews, {})[id] || []); }

  /* ---------- pages ---------- */
  var PAGES = {};

  PAGES.home = function () {
    // slider
    var slides = C.heroSlides || [], hb = $("#hero");
    if (hb && slides.length) {
      hb.innerHTML = '<div class="slides" id="slides">' + slides.map(function (s, i) { return '<div class="slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + slides.length + '"><img src="' + E(s.image) + '" alt="" width="1600" height="1000"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '><div class="wrap"><span class="k">' + E(s.kicker) + "</span>" + (i ? "<h2>" : "<h1>") + s.title + (i ? "</h2>" : "</h1>") + "<p>" + E(s.text) + '</p><div class="btns"><a class="btn light" href="' + E(s.link) + '">' + E(s.button) + '</a><a class="btn ghost-light" href="shop.html">Shop all</a></div></div></div>'; }).join("") + "</div>" +
        (slides.length > 1 ? '<button class="harrow p" type="button" aria-label="Previous slide">' + I("left") + '</button><button class="harrow n" type="button" aria-label="Next slide">' + I("right") + '</button><div class="dots">' + slides.map(function (s, i) { return '<button type="button" aria-label="Slide ' + (i + 1) + '"' + (i ? "" : ' class="on"') + "></button>"; }).join("") + "</div>" : "");
      var at = 0, track = $("#slides"), timer;
      var go = function (i) { at = (i + slides.length) % slides.length; track.style.transform = "translateX(" + (-at * 100) + "%)"; $$(".dots button", hb).forEach(function (d, k) { d.classList.toggle("on", k === at); }); };
      var auto = function () { clearInterval(timer); timer = setInterval(function () { go(at + 1); }, 5500); };
      if (slides.length > 1) {
        $(".harrow.p", hb).onclick = function () { go(at - 1); auto(); }; $(".harrow.n", hb).onclick = function () { go(at + 1); auto(); };
        $$(".dots button", hb).forEach(function (d, k) { d.onclick = function () { go(k); auto(); }; });
        var sx = 0, sy = 0; track.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        track.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(at + (dx < 0 ? 1 : -1)); auto(); } }, { passive: true });
        auto();
      }
    }
    var cb = $("#cats"); if (cb) cb.innerHTML = CATS.map(function (k) { return '<a class="cat" href="shop.html?cat=' + k.id + '"><div class="ph"><img src="' + E(k.image) + '" alt="' + E(k.name) + '" loading="lazy" width="600" height="750"></div><b>' + E(k.name) + "</b><span>" + E(k.blurb) + "</span></a>"; }).join("");
    var newest = PRODS.slice().sort(function (a, b) { return a.addedDaysAgo - b.addedDaysAgo; }).slice(0, 8);
    $("#newRail").innerHTML = newest.map(function (p) { return card(p); }).join("");
    var best = PRODS.slice().sort(function (a, b) { return b.sold - a.sold; }).slice(0, 8);
    $("#bestGrid").innerHTML = best.map(function (p) { return card(p); }).join("");
    // flash
    var fl = PRODS.filter(function (p) { return p.flashPrice && stockOf(p) > 0; });
    var fs = $("#flash");
    if (fs) { if (!flashOn() || !fl.length) fs.hidden = true; else { $("#flashTitle").textContent = (C.flashSale && C.flashSale.title) || "Flash Sale"; $("#flashGrid").innerHTML = fl.map(function (p) { return card(p, { noRate: true }); }).join(""); countdown($("#cd")); } }
    // festival
    var fk = C.activeFestival, fe = (C.festivals || {})[fk], fb = $("#fest");
    if (fb && fe) {
      var others = Object.keys(C.festivals).filter(function (k) { return k !== fk; });
      fb.innerHTML = '<div class="fest"><img src="' + E(fe.image) + '" alt="" loading="lazy" width="1600" height="700"><div class="c"><span class="k">' + E(fe.kicker) + "</span><h2>" + fe.title + "</h2><p>" + E(fe.text) + '</p><a class="btn light" href="shop.html?coll=' + fk + '">Shop the collection</a></div></div>' +
        '<div class="fest-tiles">' + others.map(function (k) { var f = C.festivals[k]; return '<a href="shop.html?coll=' + k + '"><img src="' + E(f.image) + '" alt="" loading="lazy" width="800" height="350"><span>' + E(f.kicker) + "</span></a>"; }).join("") + "</div>";
    } else if (fb) fb.hidden = true;
    // reviews
    var RV = [
      ["Nusrat Jahan", "Jamdani Saree – Indigo Bloom", "The saree is even prettier in person. They called to confirm my order within an hour and it arrived in two days."],
      ["Sabbir Ahmed", "Embroidered Silk Panjabi – Emerald Eid", "Fitting was spot on with the size chart. Bought the matching kids panjabi for my son too. Great for Eid photos."],
      ["Farhana Rahman", "Lawn Three-Piece – Mint Garden", "Fabric is soft and breathable. I needed a different size and the exchange was done in three days."],
      ["Moumita Roy", "Handloom Saree – Red & White", "Wore it for Puja and got compliments all day. Colour stayed bright after washing."],
      ["Tanvir Islam", "Linen Panjabi – Sand Dune", "Linen quality is good for the price. Paid cash on delivery, no advance needed inside the city."],
      ["Sumaiya Khatun", "Girls Lehenga Set – Festive Pink", "My daughter didn't want to take it off! Lining is soft, nothing itchy. Packaging was lovely."]
    ];
    $("#revs").innerHTML = RV.map(function (r) { return '<div class="rev">' + starRow(5) + "<p>“" + E(r[2]) + '”</p><div class="who"><span class="av">' + E(r[0].charAt(0)) + "</span><div><b>" + E(r[0]) + "</b><small>Bought " + E(r[1]) + '</small></div></div><div class="vb" style="margin-top:10px">' + I("check") + "Verified buyer</div></div>"; }).join("");
    var rec = store.get(K.recent, []).filter(function (id) { return byId[id]; }).slice(0, 8), rs = $("#recentSec");
    if (rs && rec.length >= 2) { rs.hidden = false; $("#recentRail").innerHTML = rec.map(function (id) { return card(byId[id], { noRate: true }); }).join(""); }
  };

  function countdown(el) {
    if (!el) return;
    var tick = function () {
      var s = Math.max(0, Math.floor((flashEnd - Date.now()) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
      el.innerHTML = (d ? "<div><b>" + pad(d) + "</b><small>Days</small></div><div class=\"sep\">:</div>" : "") + "<div><b>" + pad(h) + "</b><small>Hrs</small></div><div class=\"sep\">:</div><div><b>" + pad(m) + "</b><small>Min</small></div><div class=\"sep\">:</div><div><b>" + pad(x) + "</b><small>Sec</small></div>";
      if (s <= 0) { clearInterval(t); setTimeout(function () { location.reload(); }, 1500); }
    };
    tick(); var t = setInterval(tick, 1000);
  }

  /* shop */
  PAGES.shop = function () {
    var st = {
      cat: q.cat ? q.cat.split(",") : [], size: q.size ? q.size.split(",") : [], color: q.color ? q.color.split(",") : [], fabric: q.fabric ? q.fabric.split(",") : [],
      min: q.min ? +q.min : null, max: q.max ? +q.max : null, sort: q.sort || "featured", q: q.q || "", sale: q.sale === "1", coll: q.coll || "", tag: q.tag || "", shown: 12
    };
    var allSizes = [], allColors = {}, allFabrics = {};
    PRODS.forEach(function (p) { p.sizes.forEach(function (s) { if (allSizes.indexOf(s) < 0) allSizes.push(s); }); p.colors.forEach(function (c) { allColors[c.name] = c.hex; }); allFabrics[p.fabric] = (allFabrics[p.fabric] || 0) + 1; });
    var PR = [[0, 1000, "Under ৳1,000"], [1000, 2000, "৳1,000–2,000"], [2000, 4000, "৳2,000–4,000"], [4000, null, "৳4,000+"]];
    var title = st.q ? "Results for “" + E(st.q) + "”" : st.sale ? "Sale" : st.coll && C.festivals && C.festivals[st.coll] ? E(C.festivals[st.coll].kicker) : st.cat.length === 1 ? E(catOf(st.cat[0]).name) : st.tag === "new" ? "New arrivals" : st.tag === "best" ? "Best sellers" : "Shop all";
    $("#shopTitle").innerHTML = title; doc.title = title.replace(/<[^>]+>|&[a-z]+;/g, "") + " | " + (C.shopName || "");
    $("#shopCrumb").innerHTML = title;
    var sub = st.cat.length === 1 && !st.q ? catOf(st.cat[0]).blurb : st.sale ? "Marked-down prices on sarees, panjabi and more, while stock lasts." : "";
    $("#shopSub").textContent = sub; $("#shopSub").hidden = !sub;

    function match(p, skip) {
      if (skip !== "cat" && st.cat.length && st.cat.indexOf(p.category) < 0) return false;
      if (skip !== "size" && st.size.length && !p.sizes.some(function (s) { return st.size.indexOf(s) >= 0 && stockOf(p, s) > 0; })) return false;
      if (skip !== "color" && st.color.length && !p.colors.some(function (c) { return st.color.indexOf(c.name) >= 0; })) return false;
      if (skip !== "fabric" && st.fabric.length && st.fabric.indexOf(p.fabric) < 0) return false;
      var pr = priceOf(p); if (st.min != null && pr < st.min) return false; if (st.max != null && pr > st.max) return false;
      if (st.sale && !onSale(p)) return false;
      if (st.coll && p.collections.indexOf(st.coll) < 0) return false;
      if (st.tag === "new" && !isNew(p)) return false; if (st.tag === "best" && !isBest(p)) return false;
      return true;
    }
    function list() {
      var base = st.q ? searchProducts(st.q) : PRODS.slice();
      var r = base.filter(function (p) { return match(p); });
      var s = st.sort;
      if (s === "price-asc") r.sort(function (a, b) { return priceOf(a) - priceOf(b); });
      else if (s === "price-desc") r.sort(function (a, b) { return priceOf(b) - priceOf(a); });
      else if (s === "new") r.sort(function (a, b) { return a.addedDaysAgo - b.addedDaysAgo; });
      else if (s === "popular") r.sort(function (a, b) { return b.sold - a.sold; });
      else if (s === "discount") r.sort(function (a, b) { return pctOf(b) - pctOf(a); });
      else if (!st.q) r.sort(function (a, b) { return (stockOf(b) > 0) - (stockOf(a) > 0) || b.sold * (isNew(b) ? 1.6 : 1) - a.sold * (isNew(a) ? 1.6 : 1); });
      return r;
    }
    function filtersHtml(pre) {
      var cnt = function (key, val) { return PRODS.filter(function (p) { return match(p, key) && (key === "cat" ? p.category === val : p.fabric === val); }).length; };
      return '<div class="fgroup"><h4>Category</h4>' + CATS.map(function (k) { return '<label class="ck"><input type="checkbox" data-f="cat" value="' + k.id + '"' + (st.cat.indexOf(k.id) >= 0 ? " checked" : "") + "> " + E(k.name) + "<small>" + cnt("cat", k.id) + "</small></label>"; }).join("") + "</div>" +
        '<div class="fgroup"><h4>Price</h4><div class="prange"><input type="number" inputmode="numeric" placeholder="Min ৳" id="' + pre + 'min" value="' + (st.min != null ? st.min : "") + '" aria-label="Minimum price"><span>–</span><input type="number" inputmode="numeric" placeholder="Max ৳" id="' + pre + 'max" value="' + (st.max != null ? st.max : "") + '" aria-label="Maximum price"></div><div class="pquick">' + PR.map(function (r, i) { return '<button type="button" data-pr="' + i + '"' + (st.min === r[0] && st.max === r[1] ? ' class="on"' : "") + ">" + r[2] + "</button>"; }).join("") + "</div></div>" +
        '<div class="fgroup"><h4>Size</h4><div class="sizes-f">' + allSizes.map(function (s) { return '<button type="button" data-fs="' + E(s) + '"' + (st.size.indexOf(s) >= 0 ? ' class="on"' : "") + ">" + E(s) + "</button>"; }).join("") + "</div></div>" +
        '<div class="fgroup"><h4>Colour</h4><div class="colors-f">' + Object.keys(allColors).map(function (n) { return '<button type="button" data-fc="' + E(n) + '" style="background:' + E(allColors[n]) + '" title="' + E(n) + '" aria-label="' + E(n) + '"' + (st.color.indexOf(n) >= 0 ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + "></button>"; }).join("") + "</div></div>" +
        '<div class="fgroup"><h4>Fabric</h4>' + Object.keys(allFabrics).sort().map(function (f) { return '<label class="ck"><input type="checkbox" data-f="fabric" value="' + E(f) + '"' + (st.fabric.indexOf(f) >= 0 ? " checked" : "") + "> " + E(f) + "<small>" + cnt("fabric", f) + "</small></label>"; }).join("") + "</div>" +
        '<div class="fgroup" style="border:0"><label class="ck"><input type="checkbox" data-f="sale"' + (st.sale ? " checked" : "") + "> On sale only</label></div>";
    }
    var nActive = function () { return st.cat.length + st.size.length + st.color.length + st.fabric.length + (st.min != null || st.max != null ? 1 : 0) + (st.sale ? 1 : 0) + (st.coll ? 1 : 0) + (st.tag ? 1 : 0); };
    function syncUrl() {
      var p = [];
      if (st.q) p.push("q=" + encodeURIComponent(st.q)); if (st.cat.length) p.push("cat=" + st.cat.join(",")); if (st.size.length) p.push("size=" + encodeURIComponent(st.size.join(",")));
      if (st.color.length) p.push("color=" + encodeURIComponent(st.color.join(","))); if (st.fabric.length) p.push("fabric=" + encodeURIComponent(st.fabric.join(",")));
      if (st.min != null) p.push("min=" + st.min); if (st.max != null) p.push("max=" + st.max); if (st.sale) p.push("sale=1"); if (st.coll) p.push("coll=" + st.coll); if (st.tag) p.push("tag=" + st.tag);
      if (st.sort !== "featured") p.push("sort=" + st.sort);
      history.replaceState(null, "", "shop.html" + (p.length ? "?" + p.join("&") : ""));
    }
    function chips() {
      var c = [];
      if (st.q) c.push(["q", "", "“" + st.q + "”"]);
      st.cat.forEach(function (v) { c.push(["cat", v, catOf(v).name]); }); st.size.forEach(function (v) { c.push(["size", v, "Size " + v]); });
      st.color.forEach(function (v) { c.push(["color", v, v]); }); st.fabric.forEach(function (v) { c.push(["fabric", v, v]); });
      if (st.min != null || st.max != null) c.push(["price", "", (st.min != null ? tk(st.min) : "৳0") + " – " + (st.max != null ? tk(st.max) : "any")]);
      if (st.sale) c.push(["sale", "", "On sale"]); if (st.coll) c.push(["coll", "", (C.festivals[st.coll] || {}).kicker || st.coll]); if (st.tag) c.push(["tag", "", st.tag === "new" ? "New arrivals" : "Best sellers"]);
      $("#chips").innerHTML = c.map(function (x) { return '<button class="chip on" type="button" data-rmf="' + x[0] + '" data-v="' + E(x[1]) + '">' + E(x[2]) + I("close", "x") + "</button>"; }).join("") + (c.length > 1 ? '<button class="chip" type="button" data-clear>Clear all</button>' : "");
      $("#chips").hidden = !c.length;
    }
    function render(keepShown) {
      if (!keepShown) st.shown = 12;
      var r = list(), shown = r.slice(0, st.shown);
      $("#resN").textContent = r.length + (r.length === 1 ? " product" : " products");
      $("#grid").innerHTML = shown.length ? shown.map(function (p) { return card(p); }).join("") : "";
      $("#noRes").hidden = !!r.length;
      if (!r.length) $("#noResAlt").innerHTML = PRODS.slice().sort(function (a, b) { return b.sold - a.sold; }).slice(0, 4).map(function (p) { return card(p); }).join("");
      var mw = $("#moreWrap"); mw.hidden = r.length <= st.shown; mw.querySelector("p").textContent = "Showing " + shown.length + " of " + r.length;
      $("#fN").textContent = nActive() || ""; $("#fN").hidden = !nActive();
      $("#sort").value = st.sort; chips(); syncUrl();
      $("#fSide").innerHTML = filtersHtml("s"); $("#fDrawer").innerHTML = filtersHtml("d");
      $("#fShow").textContent = "Show " + r.length + " result" + (r.length === 1 ? "" : "s");
    }
    function toggle(arr, v) { var i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); }
    function onFilter(e) {
      var t = e.target;
      if (t.matches("[data-f]")) { var f = t.getAttribute("data-f"); if (f === "sale") st.sale = t.checked; else toggle(st[f], t.value); render(); return; }
      var b = t.closest("button"); if (!b) return;
      if (b.hasAttribute("data-fs")) { toggle(st.size, b.getAttribute("data-fs")); render(); }
      else if (b.hasAttribute("data-fc")) { toggle(st.color, b.getAttribute("data-fc")); render(); }
      else if (b.hasAttribute("data-pr")) { var r = PR[+b.getAttribute("data-pr")]; if (st.min === r[0] && st.max === r[1]) { st.min = st.max = null; } else { st.min = r[0]; st.max = r[1]; } render(); }
    }
    function onPrice(e) { var t = e.target; if (!/min$|max$/.test(t.id)) return; var v = t.value === "" ? null : Math.max(0, +t.value); if (/min$/.test(t.id)) st.min = v; else st.max = v; render(); }
    ["fSide", "fDrawer"].forEach(function (id) { var el = $("#" + id); el.addEventListener("click", onFilter); el.addEventListener("change", function (e) { if (e.target.matches("input[type=number]")) onPrice(e); else if (e.target.matches("[data-f]")) {} }); });
    // checkbox change events fire click too, so the click handler covers them.
    $("#sort").addEventListener("change", function () { st.sort = this.value; render(); });
    $("#chips").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-clear")) { st.cat = []; st.size = []; st.color = []; st.fabric = []; st.min = st.max = null; st.sale = false; st.coll = ""; st.tag = ""; st.q = ""; render(); return; }
      var k = b.getAttribute("data-rmf"), v = b.getAttribute("data-v");
      if (k === "price") st.min = st.max = null; else if (k === "sale") st.sale = false; else if (k === "q") st.q = ""; else if (k === "coll") st.coll = ""; else if (k === "tag") st.tag = ""; else toggle(st[k], v);
      render();
    });
    $("#more").addEventListener("click", function () { st.shown += 12; render(true); });
    $("#fBtn").addEventListener("click", function () { openLayer($("#fD")); });
    $("#fShow").addEventListener("click", closeLayers);
    $("#fReset").addEventListener("click", function () { st.cat = []; st.size = []; st.color = []; st.fabric = []; st.min = st.max = null; st.sale = false; st.coll = ""; st.tag = ""; render(); });
    if (st.q) { var hq = $("#hq"); if (hq) hq.value = st.q; }
    render();
  };

  /* product */
  var CHARTS = {
    saree: { cols: ["", "Measurement"], rows: [["Saree length", "5.5 m (about 12 hands)"], ["Width", "46–48 inches"], ["Blouse piece", "0.8 m (unstitched)"]], note: "Sarees are free size. The blouse piece is unstitched so you can tailor it to your measurements." },
    panjabi: { cols: ["Size", "Chest", "Length", "Shoulder", "Sleeve"], rows: [["38", "40", "42", "17.5", "24"], ["40", "42", "43", "18", "24.5"], ["42", "44", "44", "18.5", "25"], ["44", "46", "45", "19", "25.5"], ["46", "48", "46", "19.5", "26"]], note: "All measurements are in inches, taken from the garment laid flat. If you are between sizes, choose the bigger one." },
    "three-piece": { cols: ["Size", "Bust", "Waist", "Hip", "Kameez length"], rows: [["S", "36", "32", "38", "42"], ["M", "38", "34", "40", "43"], ["L", "40", "36", "42", "44"], ["XL", "42", "38", "44", "45"], ["XXL", "44", "40", "46", "46"]], note: "Measurements are in inches. Salwar and pants come with an elastic or drawstring waist." },
    kurti: { cols: ["Size", "Bust", "Waist", "Hip", "Length"], rows: [["S", "36", "32", "38", "38"], ["M", "38", "34", "40", "39"], ["L", "40", "36", "42", "40"], ["XL", "42", "38", "44", "41"], ["XXL", "44", "40", "46", "42"]], note: "Measurements are in inches. Long kurtis are 52–54 inches long." },
    kids: { cols: ["Size", "Age", "Height (cm)", "Chest", "Length"], rows: [["2-3Y", "2–3 years", "92–98", "21", "18"], ["4-5Y", "4–5 years", "104–110", "23", "21"], ["6-7Y", "6–7 years", "116–122", "25", "24"], ["8-9Y", "8–9 years", "128–134", "27", "27"], ["10-11Y", "10–11 years", "140–146", "29", "30"]], note: "Chest and length are in inches. Children grow fast, so pick by height if your child is tall for their age." }
  };
  function sizeChart(cat) {
    var c = CHARTS[cat] || CHARTS.kurti;
    modal("Size guide", '<div class="tw"><table class="tbl"><thead><tr>' + c.cols.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" + c.rows.map(function (r) { return "<tr>" + r.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table></div><p class="small muted mt">' + E(c.note) + '</p><div class="note mt">' + I("info") + "<div>Not sure about your size? Send us your height and usual size on WhatsApp and we will help you choose.</div></div>");
  }

  PAGES.product = function () {
    var p = byId[q.id], box = $("#pd");
    if (!p) { doc.title = "Product not found | " + (C.shopName || ""); box.innerHTML = '<div class="notfound"><b>Oops</b><h1>This product is no longer available</h1><p class="muted">It may have sold out or been removed.</p><a class="btn" href="shop.html">Browse the shop</a></div>'; $("#relSec").hidden = true; $("#revSec").hidden = true; return; }
    recentAdd(p.id);
    doc.title = p.name + " | " + (C.shopName || "");
    var md = $('meta[name="description"]'); if (md) md.setAttribute("content", p.description);
    var cat = catOf(p.category);
    $("#crumbs").innerHTML = '<a href="index.html">Home</a> / <a href="shop.html?cat=' + p.category + '">' + E(cat.name) + "</a> / " + E(p.name);
    var color = p.colors[0].name, avail = p.sizes.filter(function (s) { return stockOf(p, s) > 0; }), size = p.sizes.length === 1 && avail.length ? p.sizes[0] : "", qty = 1;
    var pc = pctOf(p), fl = flashOn() && p.flashPrice, total = stockOf(p);
    var imgs = p.images;
    box.innerHTML =
      '<div class="gal"><div class="thumbs">' + imgs.map(function (s, i) { return '<button type="button" data-t="' + i + '"' + (i ? "" : ' class="on"') + ' aria-label="Photo ' + (i + 1) + '"><img src="' + E(s) + '" alt="" width="90" height="112"></button>'; }).join("") + "</div>" +
      '<div class="gal-main"><div class="gal-track" id="gTrack">' + imgs.map(function (s, i) { return '<figure data-i="' + i + '"><img src="' + E(s) + '" alt="' + E(p.name) + (i ? " – photo " + (i + 1) : "") + '" width="900" height="1125"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + "></figure>"; }).join("") + "</div>" +
      (imgs.length > 1 ? '<button class="gal-nav p" type="button" aria-label="Previous photo">' + I("left") + '</button><button class="gal-nav n" type="button" aria-label="Next photo">' + I("right") + '</button><div class="gal-dots">' + imgs.map(function (s, i) { return "<i" + (i ? "" : ' class="on"') + "></i>"; }).join("") + "</div>" : "") +
      '<button class="gal-zoom" type="button" id="gZoom" aria-label="View full screen">' + I("zoom") + '</button><div class="badges">' + (pc ? '<span class="badge ' + (fl ? "flash" : "off") + '">-' + pc + "%</span>" : "") + (isNew(p) ? '<span class="badge">New</span>' : "") + "</div></div></div>" +
      '<div class="pinfo"><span class="cat-l">' + E(cat.name) + " · " + E(p.fabric) + "</span><h1>" + E(p.name) + "</h1>" +
      '<div class="rate">' + starRow(p.rating) + " <b>" + p.rating.toFixed(1) + '</b> · <a href="#reviews">' + reviewCount(p) + " reviews</a> · " + p.sold + " sold</div>" +
      '<div class="price">' + tk(priceOf(p)) + (wasOf(p) ? " <s>" + tk(wasOf(p)) + '</s> <span class="pc">Save ' + tk(wasOf(p) - priceOf(p)) + "</span>" : "") + "</div>" +
      '<div class="tax">Price includes VAT. Delivery ' + tk(D.inside) + " " + E((D.insideLabel || "")) + ", " + tk(D.outside) + " " + E((D.outsideLabel || "")) + ".</div>" +
      (fl ? '<div class="flash-note">' + I("sparkle") + '<span>Flash sale price ends in <b id="pcd"></b></span></div>' : "") +
      '<div class="opt"><div class="opt-h"><b>Colour: <span id="cName">' + E(color) + '</span></b></div><div class="csel" id="csel">' + p.colors.map(function (c, i) { return '<button type="button" data-c="' + E(c.name) + '" style="background:' + E(c.hex) + '" aria-label="' + E(c.name) + '"' + (i ? "" : ' class="on"') + "></button>"; }).join("") + "</div></div>" +
      '<div class="opt"><div class="opt-h"><b>' + (p.sizes.length > 1 ? "Size" : "Size: Free size") + '</b><button class="link small" type="button" id="chartBtn">' + I("ruler") + " Size guide</button></div>" +
      (p.sizes.length > 1 ? '<div class="ssel" id="ssel">' + p.sizes.map(function (s) { var n = stockOf(p, s); return '<button type="button" data-s="' + E(s) + '"' + (n ? "" : ' class="oos" disabled aria-disabled="true" title="Sold out"') + ">" + E(s) + "</button>"; }).join("") + '</div><div class="err-t">Please choose a size first.</div>' : "") + "</div>" +
      '<div class="stock" id="stock"></div>' +
      (total ? '<div class="buy-row"><div class="qty"><button type="button" id="qm" aria-label="Decrease quantity">' + I("minus") + '</button><input id="qv" type="number" inputmode="numeric" min="1" value="1" aria-label="Quantity"><button type="button" id="qp" aria-label="Increase quantity">' + I("plus") + '</button></div><button class="btn block" type="button" id="addBtn">' + I("bag") + 'Add to cart</button></div>' +
        '<div class="buy-col"><button class="btn acc block" type="button" id="buyBtn">Buy now</button><button class="btn wa block" type="button" id="waBtn">' + I("whatsapp") + "Order on WhatsApp</button></div>"
        : '<div class="buy-col"><button class="btn block" type="button" disabled>Sold out</button><a class="btn wa block" href="' + wa("Hi, please let me know when " + p.name + " (" + p.sku + ") is back in stock.") + '" target="_blank" rel="noopener">' + I("whatsapp") + "Notify me on WhatsApp</a></div>") +
      '<button class="wish-big' + (Wish.has(p.id) ? " on" : "") + '" type="button" data-wish="' + E(p.id) + '" aria-pressed="' + Wish.has(p.id) + '">' + I("heart") + "Save to wishlist</button>" +
      '<div class="perks"><div>' + I("truck") + "<p style=\"margin:0\"><b>Delivery in " + E(D.insideDays) + " " + E((D.insideLabel || "")) + ", " + E(D.outsideDays) + " elsewhere</b><span>" + (D.freeAbove ? "Free delivery on orders over " + tk(D.freeAbove) + "." : "") + "</span></p></div><div>" + I("cash") + "<p style=\"margin:0\"><b>Cash on delivery</b><span>Check the parcel in front of the delivery person, then pay.</span></p></div><div>" + I("refresh") + "<p style=\"margin:0\"><b>Easy 3-day exchange</b><span>Wrong size? Exchange within 3 days of delivery. <a href=\"returns.html\">Policy</a></span></p></div></div>" +
      '<div class="acc"><details open><summary>Description</summary><div class="b"><p>' + E(p.description) + '</p></div></details><details><summary>Details &amp; care</summary><div class="b"><ul>' + p.details.map(function (d) { return "<li>" + E(d) + "</li>"; }).join("") + "<li>Fabric: " + E(p.fabric) + "</li>" + (p.fit ? "<li>" + E(p.fit) + "</li>" : "") + '<li>Colours may look slightly different on screen due to lighting.</li></ul></div></details><details><summary>Delivery &amp; payment</summary><div class="b"><p>' + E(D.insideLabel) + ": " + tk(D.inside) + " (" + E(D.insideDays) + "). " + E(D.outsideLabel) + ": " + tk(D.outside) + " (" + E(D.outsideDays) + ").</p><p>Pay with cash on delivery, bKash or Nagad. We call every customer to confirm the order before shipping.</p></div></details></div>" +
      '<div class="share">Share:<a href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(abs("product.html?id=" + p.id)) + '" target="_blank" rel="noopener" aria-label="Share on Facebook">' + I("facebook") + '</a><a href="https://wa.me/?text=' + encodeURIComponent(p.name + " – " + abs("product.html?id=" + p.id)) + '" target="_blank" rel="noopener" aria-label="Share on WhatsApp">' + I("whatsapp") + '</a><button type="button" id="copyLink" aria-label="Copy link">' + I("copy") + '</button></div><div class="sku">SKU: ' + E(p.sku) + "</div></div>";

    // gallery
    var at = 0, track = $("#gTrack");
    var goImg = function (i) { at = (i + imgs.length) % imgs.length; track.style.transform = "translateX(" + (-at * 100) + "%)"; $$(".thumbs button", box).forEach(function (b, k) { b.classList.toggle("on", k === at); }); $$(".gal-dots i", box).forEach(function (d, k) { d.classList.toggle("on", k === at); }); $$("figure", track).forEach(function (f) { f.classList.remove("zoomed"); }); };
    $$(".thumbs button", box).forEach(function (b) { b.onclick = function () { goImg(+b.getAttribute("data-t")); }; });
    if ($(".gal-nav.p", box)) { $(".gal-nav.p", box).onclick = function () { goImg(at - 1); }; $(".gal-nav.n", box).onclick = function () { goImg(at + 1); }; }
    var sx = 0, sy = 0; track.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    track.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) goImg(at + (dx < 0 ? 1 : -1)); }, { passive: true });
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    $$("figure", track).forEach(function (f) {
      var img = $("img", f);
      if (fine) {
        f.addEventListener("mousemove", function (e) { var r = f.getBoundingClientRect(); img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + "% " + ((e.clientY - r.top) / r.height * 100) + "%"; });
        f.addEventListener("mouseenter", function () { f.classList.add("zoomed"); }); f.addEventListener("mouseleave", function () { f.classList.remove("zoomed"); });
      }
      f.addEventListener("click", function () { if (!fine) openLb(+f.getAttribute("data-i")); });
    });
    $("#gZoom").onclick = function () { openLb(at); };
    function openLb(i) {
      var lb = $("#lbx"); if (!lb) { doc.body.insertAdjacentHTML("beforeend", '<div class="lbx" id="lbx" role="dialog" aria-label="Photo viewer"><button class="icon-btn x" type="button" aria-label="Close">' + I("close") + '</button><button class="icon-btn nv p" type="button" aria-label="Previous">' + I("left") + '</button><button class="icon-btn nv n" type="button" aria-label="Next">' + I("right") + '</button><div class="sc"><img alt=""></div></div>'); lb = $("#lbx"); }
      var li = i, im = $("img", lb), show = function () { im.src = imgs[li]; im.classList.remove("z"); im.alt = p.name; };
      show(); lb.classList.add("open"); doc.body.style.overflow = "hidden";
      $(".x", lb).onclick = function () { lb.classList.remove("open"); doc.body.style.overflow = ""; };
      $(".nv.p", lb).onclick = function () { li = (li - 1 + imgs.length) % imgs.length; show(); }; $(".nv.n", lb).onclick = function () { li = (li + 1) % imgs.length; show(); };
      im.onclick = function (e) { var z = !im.classList.contains("z"); im.classList.toggle("z", z); if (z) { var sc = $(".sc", lb), r = im.getBoundingClientRect(); setTimeout(function () { sc.scrollLeft = (e.clientX - r.left) / r.width * im.offsetWidth - sc.clientWidth / 2; sc.scrollTop = (e.clientY - r.top) / r.height * im.offsetHeight - sc.clientHeight / 2; }, 0); } };
    }

    // options
    var updStock = function () {
      var el = $("#stock"); if (!el) return; var n = size ? stockOf(p, size) : total;
      el.className = "stock" + (n === 0 ? " out" : n <= 3 ? " low" : "");
      el.innerHTML = "<i></i>" + (total === 0 ? "Sold out" : !size ? "In stock" + (total <= 5 ? " – only " + total + " left" : "") : n === 0 ? "Sold out in this size" : n <= 3 ? "Hurry, only " + n + " left in size " + E(size) : "In stock" + (p.sizes.length > 1 ? " in size " + E(size) : ""));
      var qv = $("#qv"); if (qv) { var mx = size ? n : Math.max(1, total); qv.max = mx; if (+qv.value > mx) qv.value = qty = Math.max(1, mx); }
    };
    updStock();
    $("#csel").onclick = function (e) { var b = e.target.closest("[data-c]"); if (!b) return; color = b.getAttribute("data-c"); $$("#csel button").forEach(function (x) { x.classList.toggle("on", x === b); }); $("#cName").textContent = color; };
    if ($("#ssel")) $("#ssel").onclick = function (e) { var b = e.target.closest("[data-s]"); if (!b || b.disabled) return; size = b.getAttribute("data-s"); $$("#ssel button").forEach(function (x) { x.classList.toggle("on", x === b); }); $("#ssel").classList.remove("err"); updStock(); };
    $("#chartBtn").onclick = function () { sizeChart(p.category); };
    if ($("#qv")) {
      var setQ = function (n) { var mx = +$("#qv").max || 99; qty = Math.max(1, Math.min(mx, n || 1)); $("#qv").value = qty; };
      $("#qm").onclick = function () { setQ(qty - 1); }; $("#qp").onclick = function () { setQ(qty + 1); }; $("#qv").onchange = function () { setQ(parseInt(this.value, 10)); };
      var need = function () { if (!size) { var s = $("#ssel"); if (s) { s.classList.add("err"); s.scrollIntoView({ behavior: "smooth", block: "center" }); } toast("Please choose a size", "alert"); return false; } return true; };
      $("#addBtn").onclick = function () { if (need() && Cart.add(p.id, size, color, qty)) { openCart(); } };
      $("#buyBtn").onclick = function () { if (!need()) return; var l = Cart.raw(), has = l.some(function (x) { return x.id === p.id && x.size === size && x.color === color; }); if (has || Cart.add(p.id, size, color, qty)) location.href = "checkout.html"; };
      $("#waBtn").onclick = function () {
        var msg = "Assalamu alaikum, I want to order:\n\n" + p.name + "\nCode: " + p.sku + "\nColour: " + color + (size ? "\nSize: " + size : "") + "\nQuantity: " + qty + "\nPrice: " + tk(priceOf(p) * qty) + "\n\nLink: " + abs("product.html?id=" + p.id) + "\n\nMy name:\nPhone:\nAddress:";
        window.open(wa(msg), "_blank", "noopener");
      };
      // sticky buy bar on phones
      doc.body.insertAdjacentHTML("beforeend", '<div class="mbar buybar" id="buybar"><img class="pthumb" src="' + E(imgs[0]) + '" alt=""><div class="t"><span>' + E(p.name) + "</span><b>" + tk(priceOf(p)) + '</b></div><button class="btn acc" type="button" id="bbAdd">Add to cart</button></div>');
      $("#bbAdd").onclick = function () { if (!size) { need(); return; } $("#addBtn").click(); };
      var bb = $("#buybar"), ab = $("#addBtn");
      var onScroll = function () { var r = ab.getBoundingClientRect(), show = window.innerWidth < 900 && r.bottom < 0; if (show !== buyBarActive) { buyBarActive = show; bb.classList.toggle("on", show); updateCounts(); } };
      window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    }
    if (fl && $("#pcd")) { var tick = function () { var s = Math.max(0, Math.floor((flashEnd - Date.now()) / 1000)); $("#pcd").textContent = (s >= 86400 ? Math.floor(s / 86400) + "d " : "") + pad(Math.floor(s % 86400 / 3600)) + ":" + pad(Math.floor(s % 3600 / 60)) + ":" + pad(s % 60); }; tick(); setInterval(tick, 1000); }
    $("#copyLink").onclick = function () { var u = abs("product.html?id=" + p.id); if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast("Link copied"); }, function () { prompt("Copy this link", u); }); else prompt("Copy this link", u); };

    // reviews
    renderReviews(p);
    // related + recently viewed
    var rel = PRODS.filter(function (x) { return x.category === p.category && x.id !== p.id; }).sort(function (a, b) { return b.sold - a.sold; }).slice(0, 4);
    if (rel.length < 4) rel = rel.concat(PRODS.filter(function (x) { return x.category !== p.category && x.collections.some(function (c) { return p.collections.indexOf(c) >= 0; }); }).slice(0, 4 - rel.length));
    $("#relGrid").innerHTML = rel.map(function (x) { return card(x); }).join("");
    var rec = store.get(K.recent, []).filter(function (id) { return id !== p.id && byId[id]; }).slice(0, 8);
    if (rec.length) { $("#recentSec").hidden = false; $("#recentRail").innerHTML = rec.map(function (id) { return card(byId[id], { noRate: true }); }).join(""); }
    // product structured data
    var ld = doc.createElement("script"); ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.sku, image: imgs.map(abs), description: p.description, brand: { "@type": "Brand", name: C.shopName }, aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: reviewCount(p) }, offers: { "@type": "Offer", priceCurrency: "BDT", price: priceOf(p), availability: total ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: abs("product.html?id=" + p.id) } });
    doc.head.appendChild(ld);
  };

  function renderReviews(p) {
    var sec = $("#revBox"); if (!sec) return;
    var mine = userReviews(p.id), list = mine.concat(seededReviews(p)), n = reviewCount(p), shown = 4;
    var dist = [5, 4, 3, 2, 1].map(function (s) { var r = p.rating; var w = s === 5 ? (r - 4) * 0.9 + 0.1 : s === 4 ? 1 - ((r - 4) * 0.9 + 0.1) - 0.06 : s === 3 ? 0.04 : s === 2 ? 0.015 : 0.005; return Math.max(0, Math.round(w * 100)); });
    var draw = function () {
      sec.innerHTML = '<div class="rv-sum"><div class="rv-big"><b>' + p.rating.toFixed(1) + "</b> " + starRow(p.rating) + '<div class="small muted">Based on ' + n + " reviews</div></div>" +
        '<div class="bars">' + dist.map(function (d, i) { return "<div>" + (5 - i) + "★<span><i style=\"width:" + d + '%"></i></span>' + d + "%</div>"; }).join("") + "</div>" +
        '<button class="btn o" type="button" id="wrRev">Write a review</button></div><div id="rvForm"></div>' +
        '<div class="rv-list">' + list.slice(0, shown).map(function (r) { return '<div class="rv-item"><div class="top"><span><b>' + E(r.name) + "</b> " + (r.verified ? '<span class="vb">' + I("check") + "Verified buyer</span>" : "") + "</span><span>" + fmtDate(r.date) + "</span></div>" + starRow(r.stars) + "<p>" + E(r.text) + '</p><div class="meta">' + [r.color ? "Colour: " + E(r.color) : "", r.size ? "Size: " + E(r.size) : ""].filter(Boolean).join(" · ") + "</div></div>"; }).join("") + "</div>" +
        (list.length > shown ? '<div class="center mt"><button class="btn o sm" type="button" id="rvMore">Show more reviews</button></div>' : "");
      $("#wrRev").onclick = form;
      if ($("#rvMore")) $("#rvMore").onclick = function () { shown += 6; draw(); };
    };
    var form = function () {
      var f = $("#rvForm"), stars = 5;
      f.innerHTML = '<form class="rv-form" novalidate><div class="field"><label>Your rating</label><div class="rstar">' + [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" data-st="' + i + '" class="on" aria-label="' + i + ' stars">' + I("star", "fill") + "</button>"; }).join("") + '</div></div><div class="field"><label for="rvN">Your name <span class="req">*</span></label><input class="in" id="rvN" required maxlength="40"><span class="e">Please enter your name.</span></div><div class="field"><label for="rvT">Your review <span class="req">*</span></label><textarea class="in" id="rvT" required minlength="10" maxlength="600" placeholder="How was the fabric, fit and delivery?"></textarea><span class="e">Please write at least 10 characters.</span></div><button class="btn" type="submit">Post review</button></form>';
      $(".rstar", f).onclick = function (e) { var b = e.target.closest("[data-st]"); if (!b) return; stars = +b.getAttribute("data-st"); $$(".rstar button", f).forEach(function (x, k) { x.classList.toggle("on", k < stars); }); };
      $("form", f).onsubmit = function (e) {
        e.preventDefault(); var nm = $("#rvN").value.trim(), tx = $("#rvT").value.trim(), ok = true;
        $("#rvN").closest(".field").classList.toggle("bad", !nm); if (!nm) ok = false;
        $("#rvT").closest(".field").classList.toggle("bad", tx.length < 10); if (tx.length < 10) ok = false;
        if (!ok) return;
        var all = store.get(K.reviews, {}); (all[p.id] = all[p.id] || []).unshift({ name: nm, stars: stars, text: tx, date: Date.now(), color: "", size: "", verified: false }); store.set(K.reviews, all);
        list = userReviews(p.id).concat(seededReviews(p)); n = reviewCount(p); draw(); toast("Thanks! Your review is posted.");
      };
      $("#rvN").focus();
    };
    draw();
  }

  /* cart page */
  PAGES.cart = function () {
    var box = $("#cartPage");
    var draw = function () {
      var lines = Cart.lines(), sub = Cart.subtotal();
      if (!lines.length) {
        box.innerHTML = '<div class="empty" style="grid-column:1/-1">' + I("bag") + '<h3>Your bag is empty</h3><p>Looks like you haven\'t added anything yet.</p><a class="btn" href="shop.html">Start shopping</a></div>';
        var w = Wish.ids(); if (w.length) box.insertAdjacentHTML("beforeend", '<section style="grid-column:1/-1"><div class="sec-h"><h2>From your wishlist</h2><a class="more" href="wishlist.html">View all</a></div><div class="grid g4">' + w.slice(0, 4).map(function (id) { return card(byId[id]); }).join("") + "</div></section>");
        return;
      }
      var code = store.get(K.coupon, ""), cp = couponCheck(code, sub);
      box.innerHTML = '<div><div class="sec-h" style="margin-bottom:6px"><h2 style="font-size:24px">Your bag</h2><span class="muted small">' + Cart.count() + " items</span></div>" + freeBar(sub) + '<div id="lines">' + lines.map(function (l, i) { return lineHtml(l, i, false); }).join("") + '</div><div class="mt"><a class="link" href="shop.html">← Continue shopping</a></div></div>' +
        '<aside class="summary"><h3>Order summary</h3><div class="srow"><span>Subtotal</span><b>' + tk(sub) + "</b></div>" + (cp.ok && cp.off ? '<div class="srow"><span>Discount (' + E(cp.code) + ')</span><span class="dis">−' + tk(cp.off) + "</span></div>" : "") +
        '<div class="srow"><span>Delivery</span><span class="muted">' + (cp.ok && cp.freeShip || D.freeAbove && sub >= D.freeAbove ? "Free" : tk(D.inside) + " / " + tk(D.outside)) + "</span></div>" +
        '<form class="coupon" id="cpF" novalidate><input class="in" id="cpI" placeholder="Coupon code" value="' + E(cp.ok ? cp.code : "") + '" aria-label="Coupon code" autocomplete="off"><button class="btn o" type="submit">' + (cp.ok ? "Remove" : "Apply") + '</button></form><div class="cmsg ' + (cp.ok ? "ok" : code ? "no" : "") + '" id="cpM">' + E(cp.msg || "") + "</div>" +
        '<div class="srow tot"><span>Total</span><span>' + tk(sub - (cp.ok ? cp.off : 0)) + '</span></div><p class="small muted">+ delivery charge, calculated from your district at checkout.</p><a class="btn acc block" href="checkout.html">Proceed to checkout</a>' +
        '<div class="note mt">' + I("shield") + "<div>Cash on delivery available. You can check the product before you pay.</div></div></aside>";
      bindLines($("#lines"), draw);
      $("#cpF").onsubmit = function (e) {
        e.preventDefault();
        if (couponCheck(store.get(K.coupon, ""), sub).ok) { store.set(K.coupon, ""); draw(); return; }
        var v = $("#cpI").value.trim(), r = couponCheck(v, sub); store.set(K.coupon, r.ok ? r.code : v.toUpperCase()); draw(); if (r.ok) toast("Coupon applied", "tag");
      };
    };
    draw();
    window.addEventListener("storage", function (e) { if (e.key === K.cart) draw(); });
  };

  /* wishlist page */
  PAGES.wishlist = function () {
    var ids = Wish.ids(), g = $("#wishGrid");
    $("#wishN").textContent = ids.length ? ids.length + (ids.length === 1 ? " saved item" : " saved items") : "";
    g.innerHTML = ids.map(function (id) { return card(byId[id]); }).join("");
    $("#wishEmpty").hidden = !!ids.length;
    if (!ids.length) $("#wishSugg").innerHTML = PRODS.slice().sort(function (a, b) { return b.sold - a.sold; }).slice(0, 4).map(function (p) { return card(p); }).join("");
  };

  /* checkout */
  PAGES.checkout = function () {
    var box = $("#co"), lines = Cart.lines();
    if (!lines.length) { box.innerHTML = '<div class="empty" style="grid-column:1/-1">' + I("bag") + '<h3>Your bag is empty</h3><p>Add something to your bag to check out.</p><a class="btn" href="shop.html">Start shopping</a></div>'; return; }
    var L = window.BD_LOCATIONS || {}, dists = Object.keys(L).sort();
    var saved = store.get("shop_addr_v1", {});
    var P = C.payment || {};
    var payBox = function (key, label, sub, pill, info) { return '<label class="po' + (key === "cod" ? " on" : "") + '"><div class="po-h"><input type="radio" name="pay" value="' + key + '"' + (key === "cod" ? " checked" : "") + "><span>" + label + "<small>" + sub + '</small></span><span class="logo-pill lp-' + key + '">' + pill + "</span></div>" + (info ? '<div class="po-b">' + info + "</div>" : "") + "</label>"; };
    var mfs = function (key, name) {
      var m = P[key] || {}; return '<ol class="steps-pay"><li>Open your ' + name + ' app and choose <b>' + (m.type === "Merchant" ? "Payment" : m.type === "Agent" ? "Cash Out" : "Send Money") + "</b>.</li><li>Send <b class=\"payAmt\"></b> to <button type=\"button\" class=\"copy\" data-copy=\"" + E(m.number) + '">' + E(m.number) + I("copy") + "</button> (" + E(m.type || "Personal") + ").</li><li>Enter the number you paid from and the Transaction ID below.</li></ol>" +
        '<div class="form-grid two"><div class="field"><label for="' + key + 'From">Your ' + name + ' number <span class="req">*</span></label><input class="in" id="' + key + 'From" inputmode="tel" placeholder="01XXXXXXXXX" autocomplete="tel"><span class="e">Enter the 11-digit number you paid from.</span></div>' +
        '<div class="field"><label for="' + key + 'Txn">Transaction ID <span class="req">*</span></label><input class="in" id="' + key + 'Txn" placeholder="8N7A6B5C4D" autocomplete="off" style="text-transform:uppercase"><span class="e">Enter the Transaction ID from the ' + name + " SMS.</span></div></div>";
    };
    box.innerHTML = '<form id="coF" novalidate><div class="blk"><h2><span class="n">1</span>Delivery details</h2><div class="form-grid two">' +
      '<div class="field full"><label for="cName">Full name <span class="req">*</span></label><input class="in" id="cName" autocomplete="name" value="' + E(saved.name || "") + '"><span class="e">Please enter your name.</span></div>' +
      '<div class="field"><label for="cPhone">Mobile number <span class="req">*</span></label><input class="in" id="cPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" value="' + E(saved.phone || "") + '"><span class="e">Enter a valid 11-digit Bangladeshi mobile number.</span><span class="h">We will call this number to confirm your order.</span></div>' +
      '<div class="field"><label for="cPhone2">Alternative number</label><input class="in" id="cPhone2" type="tel" inputmode="tel" placeholder="Optional" value="' + E(saved.phone2 || "") + '"><span class="e">This number does not look right.</span></div>' +
      '<div class="field"><label for="cDist">District <span class="req">*</span></label><select class="in" id="cDist"><option value="">Select district</option>' + dists.map(function (d) { return '<option value="' + E(d) + '"' + (saved.district === d ? " selected" : "") + ">" + E(d) + "</option>"; }).join("") + '</select><span class="e">Please select your district.</span></div>' +
      '<div class="field"><label for="cUpa">Upazila / Thana <span class="req">*</span></label><select class="in" id="cUpa" disabled><option value="">Select district first</option></select><span class="e">Please select your upazila or thana.</span></div>' +
      '<div class="field full"><label for="cAddr">Full address <span class="req">*</span></label><textarea class="in" id="cAddr" rows="3" placeholder="House, road, area and a nearby landmark" autocomplete="street-address">' + E(saved.address || "") + '</textarea><span class="e">Please write your full address (at least 10 characters).</span></div>' +
      '<div class="field full"><label for="cNote">Order note</label><input class="in" id="cNote" placeholder="Optional, e.g. call before coming"></div>' +
      '<div class="field full"><label for="cEmail">Email</label><input class="in" id="cEmail" type="email" placeholder="Optional, for an order receipt" autocomplete="email" value="' + E(saved.email || "") + '"><span class="e">Please check the email address.</span></div>' +
      '</div></div><div class="blk"><h2><span class="n">2</span>Delivery</h2><div class="ship-opt" id="shipOpt"><div><b>Choose your district</b><span>The charge is set automatically.</span></div><b>—</b></div></div>' +
      '<div class="blk" style="border:0;margin:0;padding:0"><h2><span class="n">3</span>Payment</h2><div class="pay" id="pay">' +
      (P.cod !== false ? payBox("cod", "Cash on Delivery", "Pay the delivery person when you receive the parcel", "COD", "") : "") +
      (P.bkash ? payBox("bkash", "bKash", "Pay now with bKash Send Money", "bKash", mfs("bkash", "bKash")) : "") +
      (P.nagad ? payBox("nagad", "Nagad", "Pay now with Nagad Send Money", "Nagad", mfs("nagad", "Nagad")) : "") +
      '</div><label class="agree"><input type="checkbox" id="cAgree" checked> <span>I have read and agree to the <a href="terms.html" target="_blank">terms</a> and <a href="returns.html" target="_blank">return &amp; exchange policy</a>.</span></label><div class="field" id="agreeF"><span class="e">Please accept the terms to place your order.</span></div>' +
      '<button class="btn acc block" type="submit" id="place" style="height:54px;font-size:15px">Place order</button><p class="small muted center mt">After you place the order, WhatsApp opens with your order details so you can send them to us.</p></div></form>' +
      '<aside class="summary" id="coSum"></aside>';

    var dSel = $("#cDist"), uSel = $("#cUpa"), pay = "cod";
    var fillUpa = function (keep) { var d = dSel.value, ups = L[d] || []; uSel.innerHTML = '<option value="">' + (d ? "Select upazila / thana" : "Select district first") + "</option>" + ups.map(function (u) { return '<option value="' + E(u) + '">' + E(u) + "</option>"; }).join(""); uSel.disabled = !d; if (keep && saved.upazila && ups.indexOf(saved.upazila) >= 0) uSel.value = saved.upazila; };
    fillUpa(true);
    dSel.addEventListener("change", function () { fillUpa(false); summary(); dSel.closest(".field").classList.remove("bad"); });
    var totals = function () {
      var sub = Cart.subtotal(), cp = couponCheck(store.get(K.coupon, ""), sub), ship = shipFee(dSel.value, sub, cp), off = cp.ok ? cp.off : 0;
      return { sub: sub, cp: cp, ship: ship, off: off, total: sub - off + (ship || 0) };
    };
    function summary() {
      var t = totals(), d = dSel.value, ls = Cart.lines();
      $("#coSum").innerHTML = '<h3>Your order</h3><div class="co-items">' + ls.map(function (l) { return '<div class="line"><span class="ph"><img src="' + E(l.p.images[0]) + '" alt="" width="58" height="72"><em>' + l.qty + "</em></span><div><h4>" + E(l.p.name) + '</h4><div class="var">' + E(l.color) + (l.size !== "Free size" ? " · " + E(l.size) : "") + '</div></div><b class="lp">' + tk(l.price * l.qty) + "</b></div>"; }).join("") + "</div>" +
        '<form class="coupon" id="cpF2" novalidate><input class="in" id="cpI2" placeholder="Coupon code" value="' + E(t.cp.ok ? t.cp.code : "") + '" aria-label="Coupon code" autocomplete="off"><button class="btn o" type="submit">' + (t.cp.ok ? "Remove" : "Apply") + '</button></form><div class="cmsg ' + (t.cp.ok ? "ok" : store.get(K.coupon, "") ? "no" : "") + '">' + E(t.cp.msg || "") + "</div>" +
        '<div class="srow"><span>Subtotal</span><b>' + tk(t.sub) + "</b></div>" + (t.off ? '<div class="srow"><span>Discount (' + E(t.cp.code) + ')</span><span class="dis">−' + tk(t.off) + "</span></div>" : "") +
        '<div class="srow"><span>Delivery' + (d ? " (" + E(isInside(d) ? D.insideLabel : D.outsideLabel) + ")" : "") + "</span><b>" + (t.ship === null ? '<span class="muted">Select district</span>' : t.ship === 0 ? '<span class="dis">Free</span>' : tk(t.ship)) + "</b></div>" +
        '<div class="srow tot"><span>Total</span><span>' + tk(t.total) + "</span></div>" + (t.ship === null ? "" : '<p class="small muted" style="margin:6px 0 0">' + (pay === "cod" ? "Pay " + tk(t.total) + " in cash when you receive the parcel." : "Send " + tk(t.total) + " by " + (pay === "bkash" ? "bKash" : "Nagad") + " before placing the order.") + "</p>");
      var so = $("#shipOpt");
      so.innerHTML = d ? "<div><b>" + E(isInside(d) ? D.insideLabel : D.outsideLabel) + "</b><span>Delivery in " + E(isInside(d) ? D.insideDays : D.outsideDays) + " · " + E(d) + "</span></div><b>" + (t.ship === 0 ? "Free" : tk(t.ship)) + "</b>" : "<div><b>Choose your district</b><span>" + E(D.insideLabel) + " " + tk(D.inside) + " · " + E(D.outsideLabel) + " " + tk(D.outside) + "</span></div><b>—</b>";
      $$(".payAmt").forEach(function (el) { el.textContent = t.ship === null ? tk(t.sub - t.off) + " + delivery" : tk(t.total); });
      $("#cpF2").onsubmit = function (e) {
        e.preventDefault();
        if (totals().cp.ok) { store.set(K.coupon, ""); summary(); return; }
        var v = $("#cpI2").value.trim(), r = couponCheck(v, Cart.subtotal()); store.set(K.coupon, r.ok ? r.code : v.toUpperCase()); summary(); if (r.ok) toast("Coupon applied", "tag");
      };
    }
    summary();
    $("#pay").addEventListener("change", function (e) { if (e.target.name !== "pay") return; pay = e.target.value; $$("#pay label.po").forEach(function (l) { l.classList.toggle("on", $("input", l).checked); }); summary(); });
    box.addEventListener("click", function (e) { var c = e.target.closest("[data-copy]"); if (c) { e.preventDefault(); var v = c.getAttribute("data-copy"); if (navigator.clipboard) navigator.clipboard.writeText(v).then(function () { toast("Number copied"); }); } });
    $$("#coF .in").forEach(function (el) { el.addEventListener("input", function () { var f = el.closest(".field"); if (f) f.classList.remove("bad"); }); el.addEventListener("change", function () { var f = el.closest(".field"); if (f) f.classList.remove("bad"); }); });

    $("#coF").addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = [], chk = function (id, ok) { var f = $("#" + id).closest(".field"); f.classList.toggle("bad", !ok); if (!ok) bad.push($("#" + id)); };
      chk("cName", $("#cName").value.trim().length >= 2);
      chk("cPhone", phoneOk($("#cPhone").value));
      chk("cPhone2", !$("#cPhone2").value.trim() || phoneOk($("#cPhone2").value));
      chk("cDist", !!dSel.value); chk("cUpa", !!uSel.value);
      chk("cAddr", $("#cAddr").value.trim().length >= 10);
      chk("cEmail", !$("#cEmail").value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("#cEmail").value.trim()));
      if (pay !== "cod") { chk(pay + "From", phoneOk($("#" + pay + "From").value)); chk(pay + "Txn", /^[A-Za-z0-9]{8,12}$/.test($("#" + pay + "Txn").value.trim())); }
      $("#agreeF").classList.toggle("bad", !$("#cAgree").checked); if (!$("#cAgree").checked) bad.push($("#cAgree"));
      // stock check
      var ls = Cart.lines(), oos = ls.filter(function (l) { return l.qty > l.max; });
      if (oos.length) { toast("Some items are no longer available in that quantity. Please update your bag.", "alert"); setTimeout(function () { location.href = "cart.html"; }, 1500); return; }
      if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ behavior: "smooth", block: "center" }); toast("Please check the highlighted fields", "alert"); return; }
      var t = totals(), now = new Date();
      var id = (C.orderPrefix || "OR") + String(now.getFullYear()).slice(2) + pad(now.getMonth() + 1) + pad(now.getDate()) + "-" + pad(Math.floor(1000 + Math.random() * 9000), 4);
      var o = {
        id: id, at: now.getTime(), name: $("#cName").value.trim(), phone: phoneNorm($("#cPhone").value), phone2: $("#cPhone2").value.trim() ? phoneNorm($("#cPhone2").value) : "",
        district: dSel.value, upazila: uSel.value, address: $("#cAddr").value.trim(), note: $("#cNote").value.trim(), email: $("#cEmail").value.trim(),
        items: ls.map(function (l) { return { id: l.id, name: l.p.name, sku: l.p.sku, size: l.size, color: l.color, qty: l.qty, price: l.price, image: l.p.images[0] }; }),
        subtotal: t.sub, discount: t.off, coupon: t.cp.ok ? t.cp.code : "", shipping: t.ship || 0, total: t.total, zone: isInside(dSel.value) ? "inside" : "outside",
        pay: pay, payFrom: pay !== "cod" ? phoneNorm($("#" + pay + "From").value) : "", txn: pay !== "cod" ? $("#" + pay + "Txn").value.trim().toUpperCase() : ""
      };
      var orders = store.get(K.orders, []); orders.unshift(o); store.set(K.orders, orders.slice(0, 30));
      store.set("shop_addr_v1", { name: o.name, phone: o.phone, phone2: o.phone2, district: o.district, upazila: o.upazila, address: o.address, email: o.email });
      store.set(K.coupon, ""); Cart.clear();
      window.open(wa(orderText(o)), "_blank", "noopener");
      location.href = "order.html?id=" + encodeURIComponent(id) + "&new=1";
    });
  };

  var PAYN = { cod: "Cash on Delivery", bkash: "bKash", nagad: "Nagad" };
  function orderText(o) {
    return "New order " + o.id + "\n\n" + o.items.map(function (i, k) { return (k + 1) + ". " + i.name + " (" + i.sku + ")\n   " + i.color + (i.size !== "Free size" ? ", size " + i.size : "") + " × " + i.qty + " = " + tk(i.price * i.qty); }).join("\n") +
      "\n\nSubtotal: " + tk(o.subtotal) + (o.discount ? "\nDiscount (" + o.coupon + "): -" + tk(o.discount) : "") + "\nDelivery: " + (o.shipping ? tk(o.shipping) : "Free") + "\nTotal: " + tk(o.total) +
      "\n\nPayment: " + PAYN[o.pay] + (o.txn ? "\nPaid from: " + o.payFrom + "\nTransaction ID: " + o.txn : "") +
      "\n\nName: " + o.name + "\nPhone: " + o.phone + (o.phone2 ? ", " + o.phone2 : "") + "\nAddress: " + o.address + ", " + o.upazila + ", " + o.district + (o.note ? "\nNote: " + o.note : "");
  }

  /* order confirmation */
  PAGES.order = function () {
    var o = store.get(K.orders, []).filter(function (x) { return x.id === q.id; })[0], box = $("#done");
    if (!o) { box.innerHTML = '<div class="notfound"><b>' + I("box") + '</b><h1>We could not find this order on this device</h1><p class="muted">If you placed it on another phone, you can still track it with your order ID.</p><a class="btn" href="track.html' + (q.id ? "?id=" + encodeURIComponent(q.id) : "") + '">Track order</a></div>'; return; }
    box.innerHTML = '<div class="done-top"><div class="ok">' + I("check") + "</div><h1>Thank you, " + E(o.name.split(" ")[0]) + '!</h1><p class="muted">Your order has been placed. We will call <b>' + E(o.phone) + "</b> within a few hours to confirm it.</p>" +
      '<div class="oid">Order ID <b>' + E(o.id) + '</b><button type="button" class="copy" data-copy="' + E(o.id) + '" aria-label="Copy order ID">' + I("copy") + "</button></div></div>" +
      '<div class="note good">' + I("whatsapp") + '<div><b>Send your order on WhatsApp</b><br>WhatsApp should have opened with your order details. If it did not, tap the button below and press send. This helps us confirm faster.<div class="mt"><a class="btn wa sm" href="' + wa(orderText(o)) + '" target="_blank" rel="noopener">' + I("whatsapp") + "Send order on WhatsApp</a></div></div></div>" +
      (o.pay !== "cod" ? '<div class="note mt">' + I("info") + "<div>We will check your " + PAYN[o.pay] + " payment (Transaction ID <b>" + E(o.txn) + "</b>) and confirm your order.</div></div>" : "") +
      '<div class="box"><h3>Items</h3><div class="co-items">' + o.items.map(function (i) { return '<div class="line"><span class="ph"><img src="' + E(i.image) + '" alt="" width="58" height="72"><em>' + i.qty + "</em></span><div><h4>" + E(i.name) + '</h4><div class="var">' + E(i.color) + (i.size !== "Free size" ? " · " + E(i.size) : "") + '</div></div><b class="lp">' + tk(i.price * i.qty) + "</b></div>"; }).join("") + "</div>" +
      '<div class="srow"><span>Subtotal</span><b>' + tk(o.subtotal) + "</b></div>" + (o.discount ? '<div class="srow"><span>Discount (' + E(o.coupon) + ')</span><span class="dis">−' + tk(o.discount) + "</span></div>" : "") + '<div class="srow"><span>Delivery</span><b>' + (o.shipping ? tk(o.shipping) : "Free") + '</b></div><div class="srow tot"><span>Total</span><span>' + tk(o.total) + "</span></div></div>" +
      '<div class="box"><h3>Delivery &amp; payment</h3><dl class="kv"><dt>Name</dt><dd>' + E(o.name) + "</dd><dt>Phone</dt><dd>" + E(o.phone) + (o.phone2 ? ", " + E(o.phone2) : "") + "</dd><dt>Address</dt><dd>" + E(o.address) + ", " + E(o.upazila) + ", " + E(o.district) + "</dd><dt>Delivery</dt><dd>" + E(o.zone === "inside" ? D.insideLabel : D.outsideLabel) + ", about " + E(o.zone === "inside" ? D.insideDays : D.outsideDays) + "</dd><dt>Payment</dt><dd>" + PAYN[o.pay] + (o.txn ? " · Txn " + E(o.txn) : "") + "</dd><dt>Placed</dt><dd>" + fmtDate(o.at) + ", " + fmtTime(o.at) + "</dd></dl></div>" +
      '<div class="center mt" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn o" href="track.html?id=' + encodeURIComponent(o.id) + "&phone=" + encodeURIComponent(o.phone) + '">Track this order</a><a class="btn" href="shop.html">Continue shopping</a></div>';
    box.addEventListener("click", function (e) { var c = e.target.closest("[data-copy]"); if (c && navigator.clipboard) navigator.clipboard.writeText(c.getAttribute("data-copy")).then(function () { toast("Order ID copied"); }); });
    if (q.new) history.replaceState(null, "", "order.html?id=" + encodeURIComponent(o.id));
  };

  /* track order (status is worked out from the order time, as a guide) */
  PAGES.track = function () {
    var f = $("#trF"), out = $("#trOut");
    if (q.id) $("#tId").value = q.id; if (q.phone) $("#tPhone").value = q.phone;
    var STEPS = [["Order placed", "We have received your order.", 0], ["Confirmed", "Our team called and confirmed your order.", 3], ["Packed", "Your items are checked, folded and packed.", 18], ["Handed to courier", "Your parcel is on its way to your area.", 26], ["Out for delivery", "The delivery person will call you before arriving.", 0], ["Delivered", "Enjoy your purchase! Exchange within 3 days if needed.", 0]];
    var show = function () {
      var id = $("#tId").value.trim().toUpperCase().replace(/\s/g, ""), ph = $("#tPhone").value.trim(), ok = true;
      var m = id.match(/^([A-Z]{1,4})(\d{2})(\d{2})(\d{2})-(\d{4})$/);
      $("#tId").closest(".field").classList.toggle("bad", !m); if (!m) ok = false;
      $("#tPhone").closest(".field").classList.toggle("bad", !phoneOk(ph)); if (!phoneOk(ph)) ok = false;
      if (!ok) { out.innerHTML = ""; return; }
      var o = store.get(K.orders, []).filter(function (x) { return x.id === id; })[0];
      if (o && phoneNorm(ph) !== o.phone) { out.innerHTML = '<div class="note bad mt">' + I("alert") + "<div>The phone number does not match this order. Please use the number you gave at checkout.</div></div>"; return; }
      var placed = o ? o.at : new Date(2000 + +m[2], +m[3] - 1, +m[4], 12, 0).getTime();
      if (placed > Date.now() + 864e5 || isNaN(placed)) { out.innerHTML = '<div class="note bad mt">' + I("alert") + "<div>We could not find an order with this ID. Please check it and try again.</div></div>"; return; }
      var inside = o ? o.zone === "inside" : true, hrs = (Date.now() - placed) / 36e5;
      var at = [0, 3, 18, 26, inside ? 44 : 62, inside ? 50 : 76], times = at.map(function (h) { return placed + h * 36e5; });
      var cur = 0; at.forEach(function (h, i) { if (hrs >= h) cur = i; });
      out.innerHTML = '<div class="box"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:18px"><div><div class="small muted">Order ID</div><b style="font-size:18px">' + E(id) + '</b></div><div><div class="small muted">Status</div><b style="font-size:18px;color:' + (cur === 5 ? "var(--good)" : "var(--accent)") + '">' + STEPS[cur][0] + "</b></div>" + (o ? '<div><div class="small muted">Total</div><b style="font-size:18px">' + tk(o.total) + "</b></div>" : "") + "</div>" +
        '<ol class="timeline">' + STEPS.map(function (s, i) { var st = i < cur ? "done" : i === cur ? (cur === 5 ? "done" : "now") : ""; return '<li class="' + st + '"><span class="dot">' + (i < cur || cur === 5 ? I("check") : "") + "</span><b>" + s[0] + "</b><span>" + (i <= cur ? fmtDate(times[i]) + ", " + fmtTime(times[i]) + " · " : (i === 5 ? "Expected by " + fmtDate(times[5]) + " · " : "")) + s[1] + "</span></li>"; }).join("") + "</ol>" +
        (o ? '<p class="small muted">Shipping to ' + E(o.upazila) + ", " + E(o.district) + ". Payment: " + PAYN[o.pay] + ".</p>" : "") +
        '<div class="note mt">' + I("phone") + '<div>Need help with this order? Call <a href="tel:' + E(C.phone) + '">' + E(C.phone) + '</a> or <a href="' + wa("Hi, I want an update on my order " + id + ".") + '" target="_blank" rel="noopener">message us on WhatsApp</a>.</div></div></div>';
    };
    f.addEventListener("submit", function (e) { e.preventDefault(); show(); });
    if (q.id && q.phone) show();
    var mine = store.get(K.orders, []).slice(0, 5);
    if (mine.length) $("#myOrders").innerHTML = '<h3 class="mt" style="font-size:13px;letter-spacing:.1em;text-transform:uppercase;margin-bottom:10px">Orders on this device</h3><div class="chips" style="flex-wrap:wrap;padding:0">' + mine.map(function (o) { return '<a class="chip" href="track.html?id=' + encodeURIComponent(o.id) + "&phone=" + encodeURIComponent(o.phone) + '">' + E(o.id) + " · " + tk(o.total) + "</a>"; }).join("") + "</div>";
  };

  /* contact */
  PAGES.contact = function () {
    var f = $("#ctF"); if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var ok = true;
      [["ctN", function (v) { return v.length >= 2; }], ["ctP", phoneOk], ["ctM", function (v) { return v.length >= 5; }]].forEach(function (x) { var el = $("#" + x[0]), good = x[1](el.value.trim()); el.closest(".field").classList.toggle("bad", !good); if (!good) ok = false; });
      if (!ok) return;
      window.open(wa("Name: " + $("#ctN").value.trim() + "\nPhone: " + $("#ctP").value.trim() + "\nTopic: " + $("#ctT").value + (($("#ctO") || {}).value ? "\nOrder ID: " + $("#ctO").value.trim() : "") + "\n\n" + $("#ctM").value.trim()), "_blank", "noopener");
      $("#ctDone").hidden = false; f.reset();
    });
  };

  PAGES.notfound = function () {
    $("#nfGrid").innerHTML = PRODS.slice().sort(function (a, b) { return b.sold - a.sold; }).slice(0, 4).map(function (p) { return card(p); }).join("");
  };

  /* ---------- boot ---------- */
  shell();
  if (PAGES[page]) PAGES[page]();
  setBottomPad();
  window.SHOP_API = { Cart: Cart, Wish: Wish, couponCheck: couponCheck, shipFee: shipFee, priceOf: priceOf };
})();
