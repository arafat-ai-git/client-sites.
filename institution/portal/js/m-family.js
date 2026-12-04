/* Student & guardian app: mobile-first, Bangla by default */
(function () {
  "use strict";
  var E = UI.esc, I = UI.icon, T = function (en, bn) { return App.t(en, bn); };
  var bn = function () { return App.lang === "bn"; };
  var N = function (x) { return bn() ? DB.bnNum(String(x)) : String(x); };
  var M = function (x) { return DB.money(x, bn()); };
  var D8 = function (d) { return DB.fmtDate(d, bn()); };
  var MONTHS = function (k) { return DB.monthLabel(k, bn(), true); };
  var DAYS_BN = { Sat: "শনি", Sun: "রবি", Mon: "সোম", Tue: "মঙ্গল", Wed: "বুধ", Thu: "বৃহঃ", Fri: "শুক্র" };
  var dayName = function (d) { return bn() ? DAYS_BN[d] : d; };
  var ROLES = ["student", "guardian"];

  function kids() {
    var u = App.user;
    if (u.role === "student") return [DB.student(u.id)].filter(Boolean);
    return DB.students({ phone: u.id });
  }
  function kid() {
    var list = kids(), id = localStorage.getItem("inst_kid");
    return list.filter(function (s) { return s.id === id; })[0] || list[0];
  }
  function switcher() {
    var list = kids(); if (list.length < 2) return "";
    var cur = kid();
    return '<div class="kid-switch" role="tablist" aria-label="' + T("Children", "সন্তান") + '">' + list.map(function (s) { return '<button type="button" role="tab" data-kid="' + s.id + '" class="' + (s.id === cur.id ? "on" : "") + '" aria-selected="' + (s.id === cur.id) + '">' + UI.avatar(s.name, s.photo, "sm") + "<span><b>" + E(bn() ? s.nameBn || s.name : s.name.split(" ")[0]) + "</b><small>" + E(DB.clsLabel(s.classId, bn())) + "</small></span></button>"; }).join("") + "</div>";
  }
  function bindSwitch(el) { el.addEventListener("click", function (e) { var b = e.target.closest("[data-kid]"); if (b) { localStorage.setItem("inst_kid", b.dataset.kid); App.rerender(); } }); }
  function name(s) { return bn() ? s.nameBn || s.name : s.name; }
  function head(title, sub) { return '<div class="page-head"><div><h2>' + title + "</h2>" + (sub ? "<p>" + sub + "</p>" : "") + "</div></div>"; }
  function noKid(el) { el.innerHTML = UI.empty(T("No student is linked to this login. Please contact the office.", "এই লগইনের সাথে কোনো শিক্ষার্থী যুক্ত নেই। অফিসে যোগাযোগ করুন।"), "user"); }
  function lastResult(s) {
    var ex = DB.list("exams").filter(function (e) { return e.published && DB.data.marks[e.id]; }).sort(function (a, b) { return a.end < b.end ? 1 : -1; })[0];
    return ex ? { ex: ex, r: DB.result(ex.id, s.id) } : null;
  }
  function attToday(s) {
    var d = App.attDay(), rec = DB.att(d, s.sectionId);
    if (!rec) return { d: d, st: null };
    return { d: d, st: rec.a.indexOf(s.id) >= 0 ? "A" : "P" };
  }

  /* ---------- home ---------- */
  App.route("f-home", {
    title: function () { return T("Home", "হোম"); }, roles: ROLES,
    render: function (el) {
      var s = kid(); if (!s) return noKid(el);
      var sec = DB.section(s.sectionId), ct = DB.teacher(sec.teacherId) || {}, c = DB.cfg();
      var at = attToday(s), mo = DB.today().slice(0, 7), ma = DB.studentAtt(s.id, mo + "-01", DB.today()), du = DB.dues(s.id), lr = lastResult(s);
      var hw = DB.list("homework").filter(function (h) { return h.sectionId === s.sectionId && h.due >= DB.today(); }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
      var notices = DB.list("notices").filter(function (n) { return n.published; }).sort(function (a, b) { return (b.pinned - a.pinned) || (a.date < b.date ? 1 : -1); }).slice(0, 3);
      var greet = App.user.role === "guardian" ? T("Hello, ", "আসসালামু আলাইকুম, ") + E(App.user.name) : T("Hello, ", "স্বাগতম, ") + E(name(s).split(" ")[0]);
      if (App.user.role === "guardian" && s.religion && s.religion !== "Islam") greet = T("Hello, ", "নমস্কার, ") + E(App.user.name);
      var todayTxt = at.st === null ? T("Not taken yet", "এখনো নেওয়া হয়নি") : at.st === "P" ? T("Present", "উপস্থিত") : T("Absent", "অনুপস্থিত");
      el.innerHTML = '<p class="muted" style="margin:0 0 10px">' + greet + "</p>" + switcher() +
        '<div class="hero-card"><div class="row">' + UI.avatar(s.name, s.photo, "lg") + "<div><h2>" + E(name(s)) + "</h2><small>" + E(DB.secLabel(s.sectionId, bn())) + " · " + T("Roll ", "রোল ") + N(s.roll) + "<br>" + T("ID ", "আইডি ") + N(s.id) + "</small></div></div>" +
        '<div style="margin-top:12px;font-size:13px;opacity:.9">' + T("Class teacher: ", "শ্রেণি শিক্ষক: ") + E(bn() ? ct.nameBn || ct.name || "—" : ct.name || "—") + (ct.phone ? ' · <a href="tel:' + E(ct.phone) + '" style="color:#fff">' + N(ct.phone) + "</a>" : "") + "</div></div>" +
        '<div class="tiles">' +
          '<a class="tile ' + (at.st === "A" ? "bad" : at.st === "P" ? "good" : "") + '" href="#/f-attendance"><div class="k">' + I("clipboard") + (at.d === DB.today() ? T("Today", "আজ") : D8(at.d)) + '</div><div class="v">' + todayTxt + '</div><div class="s">' + T("This month ", "এই মাসে ") + N(ma.pct) + "%</div></a>" +
          '<a class="tile ' + (du.count ? "bad" : "good") + '" href="#/f-fees"><div class="k">' + I("money") + T("Fees due", "বকেয়া বেতন") + '</div><div class="v">' + (du.count ? M(du.total) : T("Clear", "পরিশোধিত")) + '</div><div class="s">' + (du.count ? N(du.count) + T(" month(s)", " মাস") : T("Thank you", "ধন্যবাদ")) + "</div></a>" +
          '<a class="tile" href="#/f-results"><div class="k">' + I("award") + T("Last result", "সর্বশেষ ফলাফল") + '</div><div class="v">' + (lr && lr.r && lr.r.complete ? (lr.r.pass ? N(lr.r.gpa.toFixed(2)) : "F") : "—") + '</div><div class="s">' + (lr && lr.r && lr.r.complete ? T("Position ", "মেধাক্রম ") + N(lr.r.posSection) + " · " + E(bn() ? lr.ex.nameBn || lr.ex.name : lr.ex.name) : T("Not published", "প্রকাশিত হয়নি")) + "</div></a>" +
          '<a class="tile" href="#/f-more?tab=homework"><div class="k">' + I("homework") + T("Homework", "বাড়ির কাজ") + '</div><div class="v">' + N(hw.length) + '</div><div class="s">' + (hw[0] ? T("Next due ", "পরবর্তী জমা ") + D8(hw[0].due) : T("Nothing due", "কিছু বাকি নেই")) + "</div></a>" +
        "</div>" +
        todayClasses(s) +
        '<div class="card" style="margin-top:14px"><div class="card-h"><h3>' + T("Notices", "নোটিশ") + '</h3><a class="small" href="#/f-more?tab=notices">' + T("All", "সব") + "</a></div><ul class=\"list\">" +
          notices.map(function (n) { return '<li><span class="note-cat">' + I(n.pinned ? "flag" : "megaphone") + '</span><div class="grow"><b>' + E(bn() ? n.titleBn || n.title : n.title) + "</b><small>" + D8(n.date) + '</small></div><button class="btn btn-xs" data-n="' + n.id + '">' + T("Read", "পড়ুন") + "</button></li>"; }).join("") + "</ul></div>" +
        '<p class="small muted center" style="margin-top:18px">' + E(bn() ? c.institutionNameBn || c.institutionName : c.institutionName) + " · " + N(c.phone) + "</p>";
      bindSwitch(el); bindNotice(el);
    }
  });
  function todayClasses(s) {
    var d = App.attDay(), dn = DB.routineDay(DB.today()), row = dn ? (DB.data.routine[s.sectionId] || {})[dn] || [] : [];
    if (!dn || !DB.isSchoolDay(DB.today()) || !row.filter(Boolean).length) return "";
    return '<div class="card" style="margin-top:14px"><div class="card-h"><h3>' + T("Today's classes", "আজকের ক্লাস") + '</h3><a class="small" href="#/f-more?tab=routine">' + T("Full routine", "পূর্ণ রুটিন") + '</a></div><ul class="list">' +
      row.map(function (c, i) { if (!c) return ""; var sub = DB.subject(c.s) || {}, t = DB.teacher(c.t) || {}; return '<li><span class="note-cat"><b>' + N(i + 1) + '</b></span><div class="grow"><b>' + E(bn() ? sub.nameBn || sub.name : sub.name) + "</b><small>" + N(DB.data.periods[i][0]) + "–" + N(DB.data.periods[i][1]) + " · " + E(bn() ? t.nameBn || t.name : t.name) + "</small></div></li>"; }).join("") + "</ul></div>";
  }
  function bindNotice(el) {
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-n]"); if (!b) return; var n = DB.get("notices", b.dataset.n);
      UI.modal({ title: bn() ? n.titleBn || n.title : n.title, body: '<p class="small muted" style="margin-top:0">' + D8(n.date) + '</p><p style="white-space:pre-line">' + E(bn() ? n.bodyBn || n.body : n.body) + "</p>" });
    });
  }

  /* ---------- attendance ---------- */
  App.route("f-attendance", {
    title: function () { return T("Attendance", "উপস্থিতি"); }, roles: ROLES,
    render: function (el, q) {
      var s = kid(); if (!s) return noKid(el);
      var y = DB.currentSession().id, cur = DB.today().slice(0, 7), k = q.month || cur;
      var from = k + "-01", last = new Date(+k.slice(0, 4), +k.slice(5, 7), 0).getDate(), to = k + "-" + DB.pad(last);
      var mAtt = DB.studentAtt(s.id, from, to > DB.today() ? DB.today() : to), yAtt = DB.studentAtt(s.id);
      var opts = []; for (var m = +cur.slice(5); m >= 1; m--) opts.push([y + "-" + DB.pad(m), MONTHS(y + "-" + DB.pad(m))]);
      var order = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"], first = DB.parse(from).getDay(), lead = (first + 1) % 7;
      var cells = ""; for (var i = 0; i < lead; i++) cells += "<span></span>";
      for (var dd = 1; dd <= last; dd++) {
        var date = k + "-" + DB.pad(dd), rec = DB.att(date, s.sectionId), cls = "d";
        if (date > DB.today()) cls += "";
        else if (!DB.isSchoolDay(date) && !rec) cls += " h";
        else if (rec) cls += rec.a.indexOf(s.id) >= 0 ? " a" : " p";
        if (date === DB.today()) cls += " today";
        cells += '<span class="' + cls + '" title="' + E(D8(date)) + '">' + N(dd) + "</span>";
      }
      el.innerHTML = switcher() + head(T("Attendance", "উপস্থিতি"), E(name(s)) + " · " + E(DB.secLabel(s.sectionId, bn()))) +
        '<div class="tiles" style="margin-top:0"><div class="tile"><div class="k">' + T("This month", "এই মাসে") + '</div><div class="v">' + N(mAtt.pct) + '%</div><div class="s">' + N(mAtt.present) + T(" present, ", " দিন উপস্থিত, ") + N(mAtt.absent) + T(" absent", " দিন অনুপস্থিত") + '</div></div><div class="tile ' + (yAtt.pct < 75 ? "bad" : "good") + '"><div class="k">' + T("This year", "এই বছরে") + '</div><div class="v">' + N(yAtt.pct) + '%</div><div class="s">' + N(yAtt.days) + T(" school days", " কর্মদিবস") + "</div></div></div>" +
        (yAtt.pct < 75 ? '<div class="alert bad" style="margin-top:14px">' + I("alert") + "<div>" + T("Attendance is below 75%. Regular attendance is required to sit for exams.", "উপস্থিতি ৭৫%-এর নিচে। পরীক্ষায় অংশ নিতে নিয়মিত উপস্থিতি প্রয়োজন।") + "</div></div>" : "") +
        '<div class="card" style="margin-top:14px"><div class="card-h"><select class="input" id="mo" style="width:auto">' + UI.options(opts, k) + '</select><span class="small muted">' + '<span class="badge good">' + T("Present", "উপস্থিত") + '</span> <span class="badge bad">' + T("Absent", "অনুপস্থিত") + "</span></span></div>" +
        '<div class="card-b"><div class="month-grid">' + order.map(function (d) { return '<span class="h">' + dayName(d) + "</span>"; }).join("") + cells + "</div></div></div>" +
        (mAtt.absentDates.length ? '<div class="card" style="margin-top:14px"><div class="card-h"><h3>' + T("Absent on", "অনুপস্থিত ছিল") + '</h3></div><ul class="list">' + mAtt.absentDates.map(function (d) { return '<li><span class="note-cat" style="background:var(--bad-bg);color:var(--bad)">' + I("x-circle") + '</span><div class="grow"><b>' + D8(d) + "</b><small>" + dayName(DB.DAY[DB.parse(d).getDay()]) + "</small></div></li>"; }).join("") + "</ul></div>" : "");
      bindSwitch(el);
      UI.$("#mo", el).addEventListener("change", function () { App.setQuery({ month: this.value }); });
    }
  });

  /* ---------- results ---------- */
  App.route("f-results", {
    title: function () { return T("Results", "ফলাফল"); }, roles: ROLES,
    render: function (el, q) {
      var s = kid(); if (!s) return noKid(el);
      var exams = DB.list("exams").filter(function (e) { return e.published && DB.data.marks[e.id]; }).sort(function (a, b) { return a.end < b.end ? 1 : -1; });
      if (!exams.length) { el.innerHTML = switcher() + head(T("Results", "ফলাফল")) + UI.empty(T("No result has been published yet.", "এখনো কোনো ফলাফল প্রকাশিত হয়নি।"), "award"); bindSwitch(el); return; }
      var ex = exams.filter(function (e) { return e.id === q.exam; })[0] || exams[0], r = DB.result(ex.id, s.id);
      el.innerHTML = switcher() + head(T("Report card", "রিপোর্ট কার্ড"), E(name(s)) + " · " + E(DB.secLabel(s.sectionId, bn())) + " · " + T("Roll ", "রোল ") + N(s.roll)) +
        '<div class="filters" style="margin-bottom:12px"><select class="input" id="ex" style="max-width:none">' + UI.options(exams.map(function (e) { return [e.id, bn() ? e.nameBn || e.name : e.name]; }), ex.id) + "</select></div>" +
        (!r || !r.complete ? UI.empty(T("The result is not complete yet.", "ফলাফল এখনো সম্পূর্ণ হয়নি।"), "award") :
        '<div class="hero-card"><div class="row" style="justify-content:space-between"><div><small>' + T("GPA", "জিপিএ") + '</small><h2 style="font-size:34px;line-height:1.1">' + (r.pass ? N(r.gpa.toFixed(2)) : "0.00") + '</h2><small>' + T("Grade ", "গ্রেড ") + E(r.grade) + " · " + (r.pass ? T("Passed", "উত্তীর্ণ") : T("Failed", "অকৃতকার্য")) + '</small></div><div style="text-align:right"><small>' + T("Position in section", "শাখায় মেধাক্রম") + '</small><h2 style="font-size:28px">' + N(r.posSection) + '<small style="font-size:14px">/' + N(r.sectionSize) + "</small></h2><small>" + T("In class ", "শ্রেণিতে ") + N(r.posClass) + "/" + N(r.classSize) + "</small></div></div></div>" +
        '<div class="card" style="margin-top:14px"><div class="table-wrap"><table class="t"><thead><tr><th>' + T("Subject", "বিষয়") + '</th><th class="num">' + T("Marks", "নম্বর") + '</th><th class="center">' + T("Grade", "গ্রেড") + '</th><th class="num">' + T("GP", "জিপি") + "</th></tr></thead><tbody>" +
          r.lines.map(function (l) { return "<tr><td>" + E(bn() ? l.subject.nameBn || l.subject.name : l.subject.name) + '</td><td class="num">' + (l.absent ? T("Absent", "অনুপস্থিত") : N(l.mark)) + '<span class="muted small">/' + N(l.subject.full) + '</span></td><td class="center"><span class="badge ' + (l.fail ? "bad" : l.grade === "A+" ? "good" : "") + '">' + E(l.grade) + '</span></td><td class="num">' + N((l.gp || 0).toFixed(2)) + "</td></tr>"; }).join("") +
          '</tbody><tfoot><tr><td>' + T("Total", "মোট") + '</td><td class="num">' + N(r.total) + "/" + N(r.full) + '</td><td class="center">' + E(r.grade) + '</td><td class="num">' + N(r.pass ? r.gpa.toFixed(2) : "0.00") + "</td></tr></tfoot></table></div></div>" +
        '<button class="btn btn-p btn-block" id="pr" style="margin-top:14px">' + I("print") + T("Download / print marksheet", "মার্কশিট ডাউনলোড / প্রিন্ট") + "</button>");
      bindSwitch(el);
      UI.$("#ex", el).addEventListener("change", function () { App.setQuery({ exam: this.value }); });
      var pr = UI.$("#pr", el); if (pr) pr.addEventListener("click", function () { UI.openPrint("marksheet", { exam: ex.id, student: s.id }); });
    }
  });

  /* ---------- fees ---------- */
  App.route("f-fees", {
    title: function () { return T("Fees", "বেতন ও ফি"); }, roles: ROLES,
    render: function (el) {
      var s = kid(); if (!s) return noKid(el);
      var inv = DB.invoices(s.id), du = DB.dues(s.id), c = DB.cfg();
      var paidList = DB.ledger(s.id).filter(function (p) { return !p.void; });
      el.innerHTML = switcher() + head(T("Fees", "বেতন ও ফি"), E(name(s)) + " · " + E(DB.secLabel(s.sectionId, bn()))) +
        '<div class="hero-card" style="background:' + (du.count ? "var(--bad)" : "var(--good)") + '"><small>' + (du.count ? T("Total due", "মোট বকেয়া") : T("All paid up to this month", "এই মাস পর্যন্ত সব পরিশোধিত")) + '</small><h2 style="font-size:30px;margin:4px 0">' + M(du.total) + "</h2><small>" + (du.count ? du.months.map(function (m) { return DB.monthLabel(m.month, bn()); }).join(", ") + (du.fine ? " · " + T("incl. late fine ", "বিলম্ব ফি সহ ") + M(du.fine) : "") : T("Thank you for paying on time.", "সময়মতো পরিশোধের জন্য ধন্যবাদ।")) + "</small></div>" +
        (du.count ? '<div class="pay-btns" style="margin-top:12px"><button class="pay-btn bkash" data-pay="bKash">' + I("mobile") + T("Pay with bKash", "বিকাশে পরিশোধ") + '</button><button class="pay-btn nagad" data-pay="Nagad">' + I("mobile") + T("Pay with Nagad", "নগদে পরিশোধ") + "</button></div>" : "") +
        '<div class="card" style="margin-top:14px"><div class="card-h"><h3>' + T("Month by month", "মাসভিত্তিক") + " " + N(DB.currentSession().id) + '</h3></div><ul class="list">' +
        inv.map(function (m) {
          var st = m.status === "paid" ? ['<span class="badge good">' + T("Paid", "পরিশোধিত") + "</span>"] : m.status === "upcoming" ? ['<span class="badge">' + T("Upcoming", "আসন্ন") + "</span>"] : ['<span class="badge ' + (m.overdue ? "bad" : "warn") + '">' + (m.status === "partial" ? T("Partly paid", "আংশিক") : T("Due", "বকেয়া")) + "</span>"];
          return '<li><div class="grow"><b>' + MONTHS(m.month) + "</b><small>" + m.items.map(function (it) { return E(bn() ? DB.FEE_LABEL_BN[it.head] || it.head : DB.FEE_LABEL[it.head] || it.head); }).join(", ") + '</small></div><b class="num" style="margin-right:8px">' + M(m.status === "paid" ? m.total : m.due) + "</b>" + st[0] + "</li>";
        }).join("") + "</ul></div>" +
        (paidList.length ? '<div class="card" style="margin-top:14px"><div class="card-h"><h3>' + T("Receipts", "রসিদ") + '</h3></div><ul class="list">' + paidList.slice(0, 12).map(function (p) { return '<li><span class="note-cat">' + I("receipt") + '</span><div class="grow"><b>' + M(p.total) + "</b><small>" + D8(p.date) + " · " + E(p.method) + " · " + E(p.id) + '</small></div><button class="btn btn-xs" data-rc="' + p.id + '">' + I("print") + T("Receipt", "রসিদ") + "</button></li>"; }).join("") + "</ul></div>" : "") +
        '<p class="small muted" style="margin-top:14px">' + T("Tuition is due by the " + c.feeDueDay + "th of each month. A late fine of " + DB.money(c.lateFine) + " applies after that.", "প্রতি মাসের " + N(c.feeDueDay) + " তারিখের মধ্যে বেতন দিতে হবে। এরপর " + M(c.lateFine) + " বিলম্ব ফি যোগ হবে।") + "</p>";
      bindSwitch(el);
      el.addEventListener("click", function (e) {
        var rc = e.target.closest("[data-rc]"); if (rc) UI.openPrint("receipt", { id: rc.dataset.rc });
        var pb = e.target.closest("[data-pay]"); if (pb) payModal(s, du, pb.dataset.pay);
      });
    }
  });
  function payModal(s, du, method) {
    var c = DB.cfg();
    var m = UI.modal({
      title: method === "bKash" ? T("Pay with bKash", "বিকাশে পরিশোধ") : T("Pay with Nagad", "নগদে পরিশোধ"),
      body: '<dl class="kv"><dt>' + T("Student", "শিক্ষার্থী") + "</dt><dd>" + E(name(s)) + " (" + N(s.id) + ")</dd><dt>" + T("Months", "মাস") + "</dt><dd>" + du.months.map(function (x) { return DB.monthLabel(x.month, bn()); }).join(", ") + "</dd><dt>" + T("Amount", "পরিমাণ") + "</dt><dd><b>" + M(du.total) + "</b></dd></dl>" +
        '<div class="alert info" style="margin-top:14px">' + I("info") + "<div>" + T("Online payment is being set up. Until then, pay at the school office or send money to the office " + method + " number " + c.phone + " with the student ID " + s.id + " as reference, then show the message to the office.", "অনলাইন পেমেন্ট চালুর কাজ চলছে। ততদিন স্কুল অফিসে অথবা অফিসের " + method + " নম্বর " + N(c.phone) + "-এ রেফারেন্স হিসেবে শিক্ষার্থীর আইডি " + N(s.id) + " লিখে টাকা পাঠান এবং মেসেজটি অফিসে দেখান।") + "</div></div>",
      foot: '<button class="btn" data-close>' + T("Close", "বন্ধ") + '</button><a class="btn btn-p" href="tel:' + E(c.phone) + '">' + I("phone") + T("Call office", "অফিসে কল") + "</a>"
    });
    return m;
  }

  /* ---------- more: homework, routine, exam routine, notices ---------- */
  App.route("f-more", {
    title: function () { return T("More", "আরও"); }, roles: ROLES,
    render: function (el, q) {
      var s = kid(); if (!s) return noKid(el);
      var tab = q.tab || "homework";
      var tabs = [["homework", T("Homework", "বাড়ির কাজ")], ["routine", T("Class routine", "ক্লাস রুটিন")], ["exams", T("Exam routine", "পরীক্ষার রুটিন")], ["notices", T("Notices", "নোটিশ")]];
      el.innerHTML = switcher() + '<div class="tabs">' + tabs.map(function (t) { return '<a href="#/f-more?tab=' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + '</div><div id="tb"></div>';
      var box = UI.$("#tb", el);
      ({ homework: hwTab, routine: rtTab, exams: exTab, notices: ntTab })[tab](box, s);
      bindSwitch(el); bindNotice(el);
    }
  });
  function hwTab(box, s) {
    var list = DB.list("homework").filter(function (h) { return h.sectionId === s.sectionId; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 20);
    box.innerHTML = list.length ? '<div class="card"><ul class="list">' + list.map(function (h) { var sub = DB.subject(h.subjectId) || {}, open = h.due >= DB.today(); return '<li style="align-items:flex-start"><span class="note-cat">' + I("homework") + '</span><div class="grow"><b>' + E(h.title) + "</b><small>" + E(bn() ? sub.nameBn || sub.name : sub.name) + " · " + T("given ", "দেওয়া ") + D8(h.date) + "</small>" + (h.details ? '<div class="small" style="margin-top:4px">' + E(h.details) + "</div>" : "") + '</div><span class="badge ' + (open ? "warn" : "") + '">' + (open ? T("Due ", "জমা ") : T("Closed ", "শেষ ")) + D8(h.due) + "</span></li>"; }).join("") + "</ul></div>" : UI.empty(T("No homework.", "কোনো বাড়ির কাজ নেই।"), "homework");
  }
  function rtTab(box, s) {
    var r = DB.data.routine[s.sectionId] || {}, days = DB.data.routineDays || ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"], todayD = DB.routineDay(DB.today());
    box.innerHTML = days.map(function (d) {
      var row = (r[d] || []).map(function (c, i) { if (!c) return ""; var sub = DB.subject(c.s) || {}, t = DB.teacher(c.t) || {}; return '<li><span class="note-cat"><b>' + N(i + 1) + '</b></span><div class="grow"><b>' + E(bn() ? sub.nameBn || sub.name : sub.name) + "</b><small>" + N(DB.data.periods[i][0]) + "–" + N(DB.data.periods[i][1]) + " · " + E(bn() ? t.nameBn || t.name : t.name) + "</small></div></li>"; }).join("");
      return '<div class="card" style="margin-bottom:12px' + (d === todayD ? ";border-color:var(--primary)" : "") + '"><div class="card-h"><h3>' + (bn() ? DAYS_BN[d] + "বার" : { Sat: "Saturday", Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday" }[d]) + "</h3>" + (d === todayD ? '<span class="badge info">' + T("Today", "আজ") + "</span>" : "") + '</div><ul class="list">' + row + "</ul></div>";
    }).join("");
  }
  function exTab(box, s) {
    var list = DB.data.examRoutine.filter(function (r) { return r.classId === s.classId && r.date >= DB.today(); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    box.innerHTML = list.length ? '<div class="card"><div class="card-h"><h3>' + E((function () { var e = DB.exam(list[0].examId); return bn() ? e.nameBn || e.name : e.name; })()) + '</h3></div><ul class="list">' + list.map(function (r) { var sub = DB.subject(r.subjectId) || {}; return '<li><span class="note-cat">' + I("calendar") + '</span><div class="grow"><b>' + E(bn() ? sub.nameBn || sub.name : sub.name) + "</b><small>" + D8(r.date) + " · " + N(r.start) + "–" + N(r.end) + (r.room ? " · " + E(r.room) : "") + "</small></div></li>"; }).join("") + "</ul></div>" : UI.empty(T("No upcoming exams.", "সামনে কোনো পরীক্ষা নেই।"), "calendar");
  }
  function ntTab(box) {
    var list = DB.list("notices").filter(function (n) { return n.published; }).sort(function (a, b) { return (b.pinned - a.pinned) || (a.date < b.date ? 1 : -1); });
    box.innerHTML = '<div class="card"><ul class="list">' + list.map(function (n) { return '<li><span class="note-cat">' + I(n.pinned ? "flag" : "megaphone") + '</span><div class="grow"><b>' + E(bn() ? n.titleBn || n.title : n.title) + "</b><small>" + D8(n.date) + '</small></div><button class="btn btn-xs" data-n="' + n.id + '">' + T("Read", "পড়ুন") + "</button></li>"; }).join("") + "</ul></div>";
  }
})();
