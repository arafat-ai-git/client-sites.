/* Portal UI helpers: escaping, icons, modal, toast, charts, CSV, pagination */
(function () {
  "use strict";
  var ICONS = "../images/icons.svg";
  var esc = function (s) { return s === null || s === undefined ? "" : String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var icon = function (n, cls) { return '<svg class="i' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="' + ICONS + "#" + n + '"/></svg>'; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var initials = function (name) { var p = String(name || "").replace(/^(Md\.|Moulana|Hafez|Hafeza|Mufti|Mst\.)\s+/i, "").replace(/^(Md\.)\s+/i, "").split(/\s+/).filter(Boolean); return ((p[0] || "")[0] || "") + ((p[1] || "")[0] || ""); };
  var COLORS = ["#1d3f8f", "#0e7c66", "#7b3fa0", "#b5541c", "#1f6f9e", "#8a6d1b", "#a8324a", "#3f6b2a"];
  var hue = function (s) { var h = 0; String(s).split("").forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return COLORS[h % COLORS.length]; };
  function avatar(name, photo, cls, prefix) {
    if (photo) return '<span class="avatar ' + (cls || "") + '"><img src="' + esc(photo.indexOf("data:") === 0 ? photo : (prefix === undefined ? "../" : prefix) + photo) + '" alt=""></span>';
    return '<span class="avatar ' + (cls || "") + '" style="background:' + hue(name) + '">' + esc(initials(name).toUpperCase()) + "</span>";
  }

  function toast(msg, type) {
    var box = $(".toasts"); if (!box) { box = document.createElement("div"); box.className = "toasts"; box.setAttribute("role", "status"); document.body.appendChild(box); }
    var t = document.createElement("div"); t.className = "toast " + (type || "good");
    t.innerHTML = icon(type === "error" ? "alert" : type === "info" ? "info" : "check-circle") + "<span>" + esc(msg) + "</span>";
    box.appendChild(t); setTimeout(function () { t.style.opacity = "0"; t.style.transition = "opacity .3s"; setTimeout(function () { t.remove(); }, 300); }, 2800);
  }

  function modal(o) {
    var bg = document.createElement("div"); bg.className = "modal-bg";
    bg.innerHTML = '<div class="modal ' + (o.wide ? "wide" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '"><div class="modal-h"><h3>' + esc(o.title) + '</h3><button class="icon-btn" type="button" data-close aria-label="Close">' + icon("close") + '</button></div><div class="modal-b">' + (o.body || "") + "</div>" + (o.foot ? '<div class="modal-f">' + o.foot + "</div>" : "") + "</div>";
    document.body.appendChild(bg); document.body.style.overflow = "hidden";
    requestAnimationFrame(function () { bg.classList.add("open"); });
    var prev = document.activeElement;
    var close = function () { bg.remove(); if (!$(".modal-bg")) document.body.style.overflow = ""; document.removeEventListener("keydown", key); if (prev && prev.focus) prev.focus(); if (o.onClose) o.onClose(); };
    var key = function (e) { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", key);
    bg.addEventListener("click", function (e) { if (e.target === bg || e.target.closest("[data-close]")) close(); });
    var m = { el: bg.querySelector(".modal"), close: close };
    if (o.onOpen) o.onOpen(m);
    var f = bg.querySelector("input:not([type=hidden]), select, textarea"); if (f && !o.noFocus) setTimeout(function () { f.focus(); }, 50);
    return m;
  }
  function confirmBox(msg, okText, danger) {
    return new Promise(function (res) {
      var done = false;
      var m = modal({ title: "Please confirm", body: "<p style='margin:0'>" + esc(msg) + "</p>", noFocus: true, foot: '<button class="btn" data-close>Cancel</button><button class="btn ' + (danger ? "btn-bad solid" : "btn-p") + '" data-ok>' + esc(okText || "Confirm") + "</button>", onClose: function () { if (!done) res(false); } });
      m.el.querySelector("[data-ok]").addEventListener("click", function () { done = true; m.close(); res(true); });
    });
  }

  function formData(form) {
    var o = {};
    $$("input, select, textarea", form).forEach(function (el) {
      if (!el.name) return;
      if (el.type === "checkbox") o[el.name] = el.checked;
      else if (el.type === "radio") { if (el.checked) o[el.name] = el.value; }
      else o[el.name] = el.value.trim();
    });
    return o;
  }
  var PHONE = /^(\+?88)?01[3-9]\d{8}$/;
  function validate(form) {
    var ok = true, first = null;
    $$(".field", form).forEach(function (f) { f.classList.remove("err"); });
    $$("[required], [data-phone], [data-min]", form).forEach(function (el) {
      var f = el.closest(".field"), v = (el.value || "").trim(), bad = false;
      if (el.hasAttribute("required") && !v) bad = true;
      if (!bad && v && el.hasAttribute("data-phone") && !PHONE.test(v.replace(/[\s-]/g, ""))) bad = true;
      if (!bad && v && el.type === "number" && ((el.min !== "" && +v < +el.min) || (el.max !== "" && +v > +el.max))) bad = true;
      if (bad) { ok = false; if (f) f.classList.add("err"); if (!first) first = el; }
    });
    if (first) first.focus();
    return ok;
  }
  function field(label, input, opts) {
    opts = opts || {};
    return '<div class="field ' + (opts.cls || "") + '"><label' + (opts.id ? ' for="' + opts.id + '"' : "") + ">" + label + (opts.req ? ' <span style="color:var(--bad)">*</span>' : "") + "</label>" + input + (opts.hint ? '<span class="hint">' + opts.hint + "</span>" : "") + '<span class="err-t">' + (opts.err || "This field is required.") + "</span></div>";
  }
  function options(list, sel, blank) {
    return (blank !== undefined ? '<option value="">' + esc(blank) + "</option>" : "") + list.map(function (o) { var v = Array.isArray(o) ? o[0] : o.value, l = Array.isArray(o) ? o[1] : o.label; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? " selected" : "") + ">" + esc(l) + "</option>"; }).join("");
  }
  var classOpts = function (sel, blank) { return options(DB.classes().map(function (c) { return [c.id, c.name]; }), sel, blank); };
  var sectionOpts = function (classId, sel, blank) { return options(DB.sections(classId).map(function (s) { return [s.id, classId ? "Section " + s.name : DB.secLabel(s.id)]; }), sel, blank); };
  var examOpts = function (sel, blank, onlyWithMarks) { return options(DB.list("exams").filter(function (e) { return !onlyWithMarks || DB.data.marks[e.id]; }).map(function (e) { return [e.id, e.name]; }), sel, blank); };
  var allSectionOpts = function (sel, blank) { return options(DB.sections().map(function (s) { return [s.id, DB.secLabel(s.id)]; }), sel, blank); };

  function paginate(arr, page, size) { size = size || 25; var pages = Math.max(1, Math.ceil(arr.length / size)); page = Math.min(Math.max(1, page || 1), pages); return { rows: arr.slice((page - 1) * size, page * size), page: page, pages: pages, total: arr.length, from: arr.length ? (page - 1) * size + 1 : 0, to: Math.min(arr.length, page * size) }; }
  function pager(p) { if (p.pages <= 1) return '<div class="pager"><span>' + p.total + " record" + (p.total === 1 ? "" : "s") + "</span></div>"; return '<div class="pager"><span>' + p.from + "–" + p.to + " of " + p.total + '</span><span class="actions"><button class="btn btn-sm" data-page="' + (p.page - 1) + '"' + (p.page <= 1 ? " disabled" : "") + ">" + icon("chev-left") + 'Prev</button><button class="btn btn-sm" data-page="' + (p.page + 1) + '"' + (p.page >= p.pages ? " disabled" : "") + ">Next" + icon("chev-right") + "</button></span></div>"; }

  function csv(name, rows) {
    var txt = rows.map(function (r) { return r.map(function (c) { c = c === null || c === undefined ? "" : String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n");
    var blob = new Blob(["﻿" + txt], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function openPrint(type, params) {
    var q = Object.keys(params || {}).map(function (k) { return k + "=" + encodeURIComponent(params[k]); }).join("&");
    window.open("print.html?type=" + type + (q ? "&" + q : ""), "_blank");
  }

  /* ---------- charts: single series, inline SVG, hover tooltips ---------- */
  function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function shortNum(v) { return v >= 100000 ? (v / 100000).toFixed(v % 100000 ? 1 : 0) + "L" : v >= 1000 ? Math.round(v / 1000) + "k" : String(Math.round(v)); }
  function chartShell(el, svg) { el.classList.add("chart"); el.innerHTML = svg + '<div class="tip"></div>'; return el.querySelector(".tip"); }
  function bindTip(el, tip, W) {
    $$("[data-tip]", el).forEach(function (n) {
      var show = function () { var svg = el.querySelector("svg"), r = svg.getBoundingClientRect(), k = r.width / W; tip.innerHTML = n.getAttribute("data-tip"); tip.style.left = (+n.getAttribute("data-x") * k) + "px"; tip.style.top = (+n.getAttribute("data-y") * k) + "px"; tip.classList.add("on"); var hl = el.querySelector('[data-key="' + n.getAttribute("data-k") + '"]'); if (hl) hl.classList.add("hl"); };
      var hide = function () { tip.classList.remove("on"); $$(".hl", el).forEach(function (x) { x.classList.remove("hl"); }); };
      n.addEventListener("mouseenter", show); n.addEventListener("mouseleave", hide); n.addEventListener("click", show); n.addEventListener("focus", show); n.addEventListener("blur", hide);
    });
  }
  function bar(el, data, o) {
    o = o || {}; var W = 640, H = o.h || 240, L = 44, B = 26, T = 12, R = 6;
    var max = o.max || niceMax(Math.max.apply(null, data.map(function (d) { return d.value; }).concat([0])));
    var iw = W - L - R, ih = H - T - B, bw = iw / data.length, w = Math.min(34, bw * 0.62);
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.label || "") + '">';
    for (var g = 0; g <= 4; g++) { var y = T + ih - ih * g / 4; s += '<line class="grid-l" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text class="axis-t" x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + (o.fmt ? o.fmt(max * g / 4) : shortNum(max * g / 4)) + "</text>"; }
    data.forEach(function (d, i) {
      var x = L + bw * i + (bw - w) / 2, h = max ? ih * d.value / max : 0, y = T + ih - h, r = Math.min(4, h, w / 2);
      var path = h > 0 ? "M" + x + "," + (T + ih) + "V" + (y + r) + "Q" + x + "," + y + " " + (x + r) + "," + y + "H" + (x + w - r) + "Q" + (x + w) + "," + y + " " + (x + w) + "," + (y + r) + "V" + (T + ih) + "Z" : "";
      if (path) s += '<path class="bar" data-key="' + i + '" d="' + path + '"/>';
      s += '<text class="axis-t" x="' + (x + w / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(d.label) + "</text>";
      s += '<rect class="hit" tabindex="0" x="' + (L + bw * i) + '" y="' + T + '" width="' + bw + '" height="' + ih + '" data-k="' + i + '" data-x="' + (x + w / 2) + '" data-y="' + Math.max(y, T + 10) + '" data-tip="' + esc(d.tip || ("<b>" + d.value + "</b>" + d.label)) + '"/>';
    });
    s += "</svg>";
    bindTip(el, chartShell(el, s), W);
  }
  function line(el, data, o) {
    o = o || {}; var W = 640, H = o.h || 240, L = 44, B = 26, T = 12, R = 10;
    var vals = data.map(function (d) { return d.value; });
    var min = o.min !== undefined ? o.min : 0, max = o.max || niceMax(Math.max.apply(null, vals));
    var iw = W - L - R, ih = H - T - B, step = data.length > 1 ? iw / (data.length - 1) : 0;
    var X = function (i) { return L + step * i; }, Y = function (v) { return T + ih - ih * (v - min) / (max - min); };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.label || "") + '">';
    for (var g = 0; g <= 4; g++) { var gv = min + (max - min) * g / 4, y = Y(gv); s += '<line class="grid-l" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text class="axis-t" x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + (o.fmt ? o.fmt(gv) : shortNum(gv)) + "</text>"; }
    var pts = data.map(function (d, i) { return X(i) + "," + Y(d.value); });
    if (pts.length) { s += '<path class="area" d="M' + X(0) + "," + (T + ih) + "L" + pts.join("L") + "L" + X(data.length - 1) + "," + (T + ih) + 'Z"/><path class="line" d="M' + pts.join("L") + '"/>'; }
    var every = Math.ceil(data.length / (o.ticks || 8));
    data.forEach(function (d, i) {
      if (i % every === 0 || i === data.length - 1) s += '<text class="axis-t" x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(d.label) + "</text>";
      s += '<g class="pt" data-key="' + i + '"></g>';
      s += '<rect class="hit" tabindex="0" x="' + (X(i) - Math.max(step / 2, 6)) + '" y="' + T + '" width="' + Math.max(step, 12) + '" height="' + ih + '" data-k="' + i + '" data-x="' + X(i) + '" data-y="' + Y(d.value) + '" data-tip="' + esc(d.tip || ("<b>" + d.value + "</b>" + d.label)) + '"/>';
    });
    if (data.length) { var li = data.length - 1; s += '<circle class="dot" cx="' + X(li) + '" cy="' + Y(data[li].value) + '" r="4.5"/>'; }
    s += '<line class="x-line" x1="0" x2="0" y1="' + T + '" y2="' + (T + ih) + '" style="display:none"/><circle class="dot hov" r="4.5" style="display:none"/></svg>';
    var tip = chartShell(el, s); bindTip(el, tip, W);
    var xl = el.querySelector(".x-line"), hv = el.querySelector(".hov");
    $$(".hit", el).forEach(function (h) {
      h.addEventListener("mouseenter", function () { var x = h.getAttribute("data-x"), y = h.getAttribute("data-y"); xl.setAttribute("x1", x); xl.setAttribute("x2", x); xl.style.display = ""; hv.setAttribute("cx", x); hv.setAttribute("cy", y); hv.style.display = ""; });
      h.addEventListener("mouseleave", function () { xl.style.display = "none"; hv.style.display = "none"; });
    });
  }
  function meter(pct, cls) { pct = Math.max(0, Math.min(100, pct)); return '<div class="meter ' + (cls || (pct >= 90 ? "good" : pct >= 75 ? "" : pct >= 60 ? "warn" : "bad")) + '"><span style="width:' + pct + '%"></span></div>'; }
  function empty(msg, ic) { return '<div class="empty">' + icon(ic || "info") + "<div>" + esc(msg) + "</div></div>"; }

  function resizePhoto(file, size) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) return rej(new Error("Choose an image file"));
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          var s = size || 240, c = document.createElement("canvas"), k = Math.max(s / img.width, s / img.height);
          c.width = s; c.height = Math.round(s * 1.2) === s ? s : s;
          if (size && size > 400) { c.width = Math.min(img.width, size); c.height = Math.round(img.height * c.width / img.width); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return res(c.toDataURL("image/png")); }
          var w = img.width * k, h = img.height * k;
          c.getContext("2d").drawImage(img, (s - w) / 2, (s - h) / 2, w, h);
          res(c.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = rej; img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  window.UI = { esc: esc, icon: icon, $: $, $$: $$, avatar: avatar, initials: initials, toast: toast, modal: modal, confirm: confirmBox, formData: formData, validate: validate, field: field, options: options, classOpts: classOpts, sectionOpts: sectionOpts, allSectionOpts: allSectionOpts, examOpts: examOpts, paginate: paginate, pager: pager, csv: csv, openPrint: openPrint, bar: bar, line: line, meter: meter, empty: empty, resizePhoto: resizePhoto, PHONE: PHONE };
})();
