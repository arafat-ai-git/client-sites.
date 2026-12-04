/* Dashboards for admin, accountant and teacher */
(function () {
  "use strict";
  var E = UI.esc, I = UI.icon, M = DB.money;

  // last day with school (today, or the latest school day before it)
  function attDay() {
    var d = DB.today();
    for (var i = 0; i < 14; i++) { if (DB.isSchoolDay(d)) return d; d = DB.addDays(d, -1); }
    return DB.today();
  }
  function dayNote(d) {
    var t = DB.today(); if (d === t) return "Today";
    var h = DB.holidayOn(t), wd = DB.DAY[DB.parse(t).getDay()];
    return (h ? h.title : wd === "Fri" ? "Friday is the weekly holiday" : "No classes today") + " · showing " + DB.fmtDate(d);
  }
  App.attDay = attDay; App.dayNote = dayNote;

  function monthlyCollection() {
    var y = DB.currentSession().id, cur = +DB.today().slice(5, 7), out = [];
    var by = {}; DB.data.payments.forEach(function (p) { if (!p.void && p.date.slice(0, 4) === y) { var k = p.date.slice(0, 7); by[k] = (by[k] || 0) + p.total; } });
    for (var m = 1; m <= cur; m++) { var k = y + "-" + DB.pad(m); out.push({ label: DB.MON[m - 1], value: by[k] || 0, tip: "<b>" + M(by[k] || 0) + "</b>" + DB.MON_FULL[m - 1] + " " + y }); }
    return out;
  }
  function sizes() { var s = {}; DB.students().forEach(function (x) { s[x.sectionId] = (s[x.sectionId] || 0) + 1; }); return s; }
  function attendanceTrend() {
    var sz = sizes(), by = {};
    Object.keys(DB.data.attendance).forEach(function (d) {
      var r = DB.data.attendance[d], k = d.slice(0, 7); by[k] = by[k] || [0, 0];
      Object.keys(r).forEach(function (sec) { by[k][0] += (sz[sec] || 0) - r[sec].a.length; by[k][1] += sz[sec] || 0; });
    });
    return Object.keys(by).sort().map(function (k) { var v = by[k][1] ? Math.round(by[k][0] * 1000 / by[k][1]) / 10 : 0; return { label: DB.MON[+k.slice(5) - 1], value: v, tip: "<b>" + v + "%</b>" + DB.monthLabel(k, false, true) }; });
  }
  function latestPublished() { return DB.list("exams").filter(function (e) { return e.published && DB.data.marks[e.id]; }).sort(function (a, b) { return a.end < b.end ? 1 : -1; })[0]; }
  function classPass(ex) {
    return DB.classes().map(function (c) { var r = DB.computeClass(ex.id, c.id).rows, pass = r.filter(function (x) { return x.pass; }).length, pct = r.length ? Math.round(pass * 1000 / r.length) / 10 : 0; return { label: String(c.num), value: pct, tip: "<b>" + pct + "% passed</b>" + c.name + " · " + pass + " of " + r.length }; });
  }
  function overdueTotal() { var t = 0, n = 0; DB.students().forEach(function (s) { var d = DB.dues(s.id); var od = d.months.filter(function (m) { return m.overdue; }); if (od.length) { n++; t += DB.sum(od, function (m) { return m.due; }); } }); return { amount: t, students: n }; }
  App.overdueTotal = overdueTotal;

  function stat(href, icon, label, val, sub) { return '<a class="card stat" href="' + href + '"><span class="lbl">' + I(icon) + E(label) + '</span><span class="val">' + val + '</span><span class="sub">' + sub + "</span></a>"; }

  function adminDash(el) {
    var c = DB.cfg(), d = attDay(), st = DB.dayStats(d), tdy = DB.today();
    var monthKey = tdy.slice(0, 7), monthPays = DB.payments(monthKey + "-01", monthKey + "-31"), monthSum = DB.sum(monthPays, function (p) { return p.total; });
    var todayPays = DB.payments(tdy, tdy), od = overdueTotal();
    var staff = DB.staffDay(d), tcount = DB.teachers().length, tpresent = Object.keys(staff).filter(function (k) { return staff[k].s === "P"; }).length, tlate = Object.keys(staff).filter(function (k) { return staff[k].s === "P" && DB.isLate(staff[k].in); }).length;
    var pendingApps = DB.list("admissions").filter(function (a) { return a.status === "pending"; });
    var pendingLeaves = DB.list("leaves").filter(function (l) { return l.status === "pending"; });
    var ex = latestPublished();
    var hour = new Date().getHours(), greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    el.innerHTML =
      '<div class="page-head"><div><h2>' + greet + '</h2><p>' + DB.fmtDate(tdy) + " · " + E(c.institutionName) + " · Session " + E(DB.currentSession().name) + "</p></div>" +
      '<div class="actions"><a class="btn" href="#/students?add=1">' + I("user-plus") + 'Add student</a><a class="btn" href="#/notices?new=1">' + I("megaphone") + 'New notice</a><a class="btn btn-p" href="#/fees">' + I("money") + "Collect fees</a></div></div>" +
      (d !== tdy ? '<div class="alert">' + I("info") + "<div>" + E(dayNote(d)) + ".</div></div>" : "") +
      '<div class="stats five">' +
        stat("#/students", "users", "Total students", DB.group(DB.students().length), DB.students().filter(function (s) { return s.gender === "F"; }).length + " girls · " + DB.students().filter(function (s) { return s.gender === "M"; }).length + " boys") +
        stat("#/att-reports?date=" + d, "clipboard", (d === tdy ? "Today's" : "Last day's") + " attendance", st.taken ? st.pct + "%" : "—", st.taken ? st.present + " present · " + st.absent + " absent · " + st.taken + "/" + st.sections + " classes" : "Not taken yet") +
        stat("#/fee-reports?tab=monthly", "money", "Collected this month", M(monthSum), monthPays.length + " receipts · today " + M(DB.sum(todayPays, function (p) { return p.total; }))) +
        stat("#/dues", "alert", "Overdue fees", M(od.amount), od.students + " students owe past months") +
        stat("#/staff-att?date=" + d, "briefcase", "Teachers present", tpresent + "/" + tcount, tlate ? tlate + " came late" : "Everyone on time") +
      "</div>" +
      '<div class="grid g-2-1" style="margin-top:16px">' +
        '<div class="card"><div class="card-h"><h3>Monthly fee collection</h3><a class="link small" href="#/fee-reports?tab=monthly">Report</a></div><div class="card-b"><div id="chFees"></div></div></div>' +
        '<div class="card"><div class="card-h"><h3>Needs your attention</h3></div><ul class="list">' +
          '<li><span class="note-cat">' + I("user-plus") + '</span><div class="grow"><b>' + pendingApps.length + ' admission applications</b><small>Waiting for review</small></div><a class="btn btn-sm" href="#/admissions">Review</a></li>' +
          '<li><span class="note-cat">' + I("flag") + '</span><div class="grow"><b>' + pendingLeaves.length + ' leave requests</b><small>From teachers</small></div><a class="btn btn-sm" href="#/staff-att?tab=leave">Open</a></li>' +
          '<li><span class="note-cat">' + I("clipboard") + '</span><div class="grow"><b>' + (st.sections - st.taken) + ' classes without attendance</b><small>' + E(DB.fmtDate(d)) + '</small></div><a class="btn btn-sm" href="#/att-reports?date=' + d + '">See</a></li>' +
          '<li><span class="note-cat">' + I("alert") + '</span><div class="grow"><b>' + st.absent + ' students absent</b><small>Guardians can be sent an SMS</small></div><a class="btn btn-sm" href="#/att-reports?tab=absent&date=' + d + '">List</a></li>' +
        "</ul></div>" +
      "</div>" +
      '<div class="grid g2">' +
        '<div class="card"><div class="card-h"><h3>Attendance trend</h3><span class="small muted">Monthly average, ' + E(DB.currentSession().name) + '</span></div><div class="card-b"><div id="chAtt"></div></div></div>' +
        '<div class="card"><div class="card-h"><h3>Pass rate by class</h3><span class="small muted">' + (ex ? E(ex.name) : "No published exam") + '</span></div><div class="card-b"><div id="chRes"></div><p class="small muted" style="margin:6px 0 0">Class number on the axis. Hover a bar for details.</p></div></div>' +
      "</div>" +
      '<div class="grid g2">' +
        '<div class="card"><div class="card-h"><h3>Latest payments</h3><a class="link small" href="#/fee-reports">All</a></div><div class="table-wrap"><table class="t"><tbody>' +
          DB.data.payments.slice(-6).reverse().map(function (p) { var s = DB.student(p.studentId); return '<tr><td><div class="person">' + UI.avatar(s ? s.name : "?", s && s.photo) + "<div><b>" + E(s ? s.name : p.studentId) + "</b><small>" + E(s ? DB.secLabel(s.sectionId) + " · Roll " + s.roll : "") + '</small></div></div></td><td class="small muted nowrap">' + DB.fmtDate(p.date) + "<br>" + E(p.method) + '</td><td class="num"><b>' + M(p.total) + '</b><br><button class="link small" data-receipt="' + p.id + '">Receipt</button></td></tr>'; }).join("") +
        "</tbody></table></div></div>" +
        '<div class="card"><div class="card-h"><h3>Notices</h3><a class="link small" href="#/notices">Manage</a></div><ul class="list">' +
          DB.list("notices").slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 5).map(function (n) { return '<li><span class="note-cat">' + I("megaphone") + '</span><div class="grow"><b>' + E(n.title) + "</b><small>" + DB.fmtDate(n.date) + " · " + E(n.category) + (n.published ? "" : " · draft") + "</small></div></li>"; }).join("") +
        "</ul></div>" +
      "</div>";
    UI.bar(UI.$("#chFees", el), monthlyCollection(), { label: "Monthly fee collection", fmt: function (v) { return "৳" + (v >= 100000 ? (v / 100000).toFixed(1).replace(".0", "") + "L" : Math.round(v / 1000) + "k"); } });
    UI.line(UI.$("#chAtt", el), attendanceTrend(), { label: "Attendance trend", min: 80, max: 100, fmt: function (v) { return Math.round(v) + "%"; } });
    if (ex) UI.bar(UI.$("#chRes", el), classPass(ex), { label: "Pass rate by class", max: 100, fmt: function (v) { return Math.round(v) + "%"; } }); else UI.$("#chRes", el).innerHTML = UI.empty("Publish an exam to see results here.");
    el.addEventListener("click", function (e) { var b = e.target.closest("[data-receipt]"); if (b) UI.openPrint("receipt", { id: b.getAttribute("data-receipt") }); });
  }

  function accountantDash(el) {
    var tdy = DB.today(), monthKey = tdy.slice(0, 7), monthPays = DB.payments(monthKey + "-01", monthKey + "-31"), todayPays = DB.payments(tdy, tdy), od = overdueTotal();
    var exp = DB.list("transactions").filter(function (t) { return t.type === "expense" && t.date.slice(0, 7) === monthKey; });
    el.innerHTML =
      '<div class="page-head"><div><h2>Accounts overview</h2><p>' + DB.fmtDate(tdy) + '</p></div><div class="actions"><a class="btn" href="#/dues">' + I("alert") + 'Due list</a><a class="btn btn-p" href="#/fees">' + I("money") + "Collect fees</a></div></div>" +
      '<div class="stats four">' +
        stat("#/fee-reports?tab=daily&date=" + tdy, "receipt", "Collected today", M(DB.sum(todayPays, function (p) { return p.total; })), todayPays.length + " receipts") +
        stat("#/fee-reports?tab=monthly", "money", "Collected this month", M(DB.sum(monthPays, function (p) { return p.total; })), monthPays.length + " receipts") +
        stat("#/dues", "alert", "Overdue fees", M(od.amount), od.students + " students") +
        stat("#/accounts", "wallet", "Expenses this month", M(DB.sum(exp, function (t) { return t.amount; })), exp.length + " entries") +
      "</div>" +
      '<div class="grid g-2-1" style="margin-top:16px"><div class="card"><div class="card-h"><h3>Monthly fee collection</h3></div><div class="card-b"><div id="chFees"></div></div></div>' +
      '<div class="card"><div class="card-h"><h3>Collection by method</h3><span class="small muted">This month</span></div><div class="card-b">' +
        ["Cash", "bKash", "Nagad", "Bank"].map(function (m) { var s = DB.sum(monthPays.filter(function (p) { return p.method === m; }), function (p) { return p.total; }), tot = DB.sum(monthPays, function (p) { return p.total; }) || 1; return '<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;margin-bottom:5px"><b style="color:var(--ink)">' + m + "</b><span>" + M(s) + "</span></div>" + UI.meter(s * 100 / tot, "info") + "</div>"; }).join("") +
      "</div></div></div>" +
      '<div class="card"><div class="card-h"><h3>Recent receipts</h3><a class="link small" href="#/fee-reports">All</a></div><div class="table-wrap"><table class="t stack"><thead><tr><th>Receipt</th><th>Student</th><th>Date</th><th>Method</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
        DB.data.payments.slice(-8).reverse().map(function (p) { var s = DB.student(p.studentId); return '<tr><td data-l="Receipt" class="mono">' + p.id + '</td><td data-l="Student">' + E(s ? s.name : "") + '<br><span class="small muted">' + E(s ? DB.secLabel(s.sectionId) + ", Roll " + s.roll : "") + '</span></td><td data-l="Date">' + DB.fmtDate(p.date) + '</td><td data-l="Method">' + E(p.method) + '</td><td data-l="Amount" class="num"><b>' + M(p.total) + '</b></td><td><button class="btn btn-xs" data-receipt="' + p.id + '">' + I("print") + "Print</button></td></tr>"; }).join("") +
      "</tbody></table></div></div>";
    UI.bar(UI.$("#chFees", el), monthlyCollection(), { label: "Monthly fee collection", fmt: function (v) { return "৳" + Math.round(v / 1000) + "k"; } });
    el.addEventListener("click", function (e) { var b = e.target.closest("[data-receipt]"); if (b) UI.openPrint("receipt", { id: b.getAttribute("data-receipt") }); });
  }

  function teacherDash(el) {
    var t = App.me(), tdy = DB.today(), day = DB.routineDay(tdy), schoolDay = DB.isSchoolDay(tdy);
    var my = []; DB.sections().forEach(function (s) { var r = (DB.data.routine[s.id] || {})[day] || []; r.forEach(function (c, i) { if (c && c.t === t.id) my.push({ p: i, sec: s, sub: DB.subject(c.s) }); }); });
    my.sort(function (a, b) { return a.p - b.p; });
    var rec = DB.staffDay(tdy)[t.id], ct = App.classTeacherOf();
    var hw = DB.list("homework").filter(function (h) { return h.teacherId === t.id; }).length;
    var ex = DB.list("exams").filter(function (e) { return !e.published; })[0];
    el.innerHTML =
      '<div class="page-head"><div><h2>Welcome, ' + E(t.name) + '</h2><p>' + DB.fmtDate(tdy) + " · " + E(t.designation) + " · " + E(t.subject) + "</p></div>" +
      '<div class="actions">' + (schoolDay ? (rec && rec.in ? '<span class="badge good">' + I("check") + "Checked in at " + rec.in + "</span>" : '<button class="btn btn-p" id="checkIn">' + I("clock") + "Check in now</button>") : '<span class="badge">' + E(dayNote(attDay()).split(" · ")[0]) + "</span>") + "</div></div>" +
      '<div class="stats four">' +
        stat("#/routine?teacher=" + t.id, "calendar", "Classes today", schoolDay ? my.length : 0, schoolDay ? (my[0] ? "First at " + DB.data.periods[my[0].p][0] : "No periods today") : "No classes today") +
        stat("#/attendance", "clipboard", "Class teacher of", ct.length ? ct.map(function (s) { return DB.secLabel(s.id); }).join(", ") : "—", ct.length ? "Take attendance every morning" : "Subject teacher") +
        stat("#/homework", "homework", "Homework posted", hw, "This session") +
        stat("#/marks", "edit", "Marks entry", ex ? "Open" : "—", ex ? E(ex.name) : "No exam open") +
      "</div>" +
      '<div class="grid g2" style="margin-top:16px">' +
        '<div class="card"><div class="card-h"><h3>My classes ' + (schoolDay ? "today" : "on " + E(day || "")) + '</h3><a class="link small" href="#/routine?teacher=' + t.id + '">Full routine</a></div>' +
          (schoolDay && my.length ? '<ul class="list">' + my.map(function (m) { return '<li><span class="note-cat"><b>' + (m.p + 1) + '</b></span><div class="grow"><b>' + E(m.sub ? m.sub.name : "") + "</b><small>" + E(DB.secLabel(m.sec.id)) + " · Room " + E(m.sec.room) + " · " + DB.data.periods[m.p][0] + "–" + DB.data.periods[m.p][1] + '</small></div><a class="btn btn-sm" href="#/attendance?section=' + m.sec.id + '">Attendance</a></li>'; }).join("") + "</ul>" : UI.empty(schoolDay ? "You have no periods today." : "No classes today. Enjoy the day off.", "calendar")) +
        "</div>" +
        '<div class="card"><div class="card-h"><h3>My sections: attendance status</h3></div><ul class="list">' +
          App.mySections().map(function (s) { var a = DB.att(attDay(), s.id); return '<li><div class="grow"><b>' + E(DB.secLabel(s.id)) + "</b><small>" + (s.teacherId === t.id ? "Class teacher · " : "") + DB.students({ sectionId: s.id }).length + " students</small></div>" + (a ? '<span class="badge good">' + I("check") + "Taken · " + a.a.length + " absent</span>" : '<a class="btn btn-sm btn-p" href="#/attendance?section=' + s.id + '">Take</a>') + "</li>"; }).join("") +
        "</ul></div>" +
      "</div>" +
      '<div class="card"><div class="card-h"><h3>Notices</h3><a class="link small" href="#/notices">All</a></div><ul class="list">' +
        DB.list("notices").filter(function (n) { return n.published; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 4).map(function (n) { return '<li><span class="note-cat">' + I("megaphone") + '</span><div class="grow"><b>' + E(n.title) + "</b><small>" + DB.fmtDate(n.date) + "</small></div></li>"; }).join("") +
      "</ul></div>";
    var ci = UI.$("#checkIn", el);
    if (ci) ci.addEventListener("click", function () { var tm = DB.nowTime(); DB.setStaff(tdy, t.id, { s: "P", in: tm, out: null }); UI.toast("Checked in at " + tm + (DB.isLate(tm) ? " (late)" : "")); App.rerender(); });
  }

  App.route("dashboard", {
    title: function () { return App.user.role === "teacher" ? "My Day" : "Dashboard"; }, roles: ["admin", "accountant", "teacher"],
    render: function (el) { if (App.user.role === "teacher") teacherDash(el); else if (App.user.role === "accountant") accountantDash(el); else adminDash(el); }
  });
})();
