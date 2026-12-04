/* Attendance: take (one tap per student), reports, absent list, teacher attendance, leave */
(function () {
  "use strict";
  var E = UI.esc, I = UI.icon;

  function queueSms(list, text) {
    DB.data.sms = DB.data.sms || [];
    list.forEach(function (x) { DB.data.sms.push({ id: DB.uid("SMS"), to: x.phone, text: text(x), date: DB.today(), time: DB.nowTime(), status: "queued", studentId: x.id }); });
    DB.save();
    UI.toast(list.length + " SMS queued. They go out once the SMS gateway is connected.", "info");
  }
  App.queueSms = queueSms;
  var absentMsg = function (s, date) { var c = DB.cfg(); return "Dear guardian, " + s.name + " (" + DB.secLabel(s.sectionId) + ", Roll " + s.roll + ") was absent on " + DB.fmtDate(date) + ". - " + (c.shortName || c.institutionName); };

  /* ---------- take attendance ---------- */
  App.route("attendance", {
    title: "Take Attendance", roles: ["admin", "teacher"],
    render: function (el, q) {
      var mine = App.mySections(), ct = App.classTeacherOf();
      var secId = q.section || (ct[0] && ct[0].id) || (mine[0] && mine[0].id) || "c1A";
      if (!mine.some(function (s) { return s.id === secId; })) secId = mine[0] ? mine[0].id : secId;
      var date = q.date || DB.today(), max = DB.today();
      var list = DB.students({ sectionId: secId }), rec = DB.att(date, secId);
      var absent = {}; (rec ? rec.a : []).forEach(function (id) { absent[id] = 1; });
      var holiday = !DB.isSchoolDay(date), h = DB.holidayOn(date);
      var by = rec && rec.by ? (DB.teacher(rec.by) || DB.get("users", rec.by) || {}).name : "";
      el.innerHTML =
        '<div class="page-head"><div><h2>Take attendance</h2><p>Everyone starts as present. Tap a student to mark them absent, then save.</p></div></div>' +
        '<div class="card"><div class="card-h"><div class="filters">' +
          '<select class="input" id="sec" aria-label="Section">' + UI.options(mine.map(function (s) { return [s.id, DB.secLabel(s.id) + (s.teacherId === App.user.id ? " (my class)" : "")]; }), secId) + "</select>" +
          '<input class="input" type="date" id="dt" value="' + date + '" max="' + max + '" aria-label="Date">' +
        "</div>" + (rec ? '<span class="badge good">' + I("check") + "Saved at " + E(rec.at) + (by ? " by " + E(by) : "") + "</span>" : '<span class="badge warn">Not taken yet</span>') + "</div>" +
        (holiday ? '<div class="alert warn" style="margin:14px 14px 0">' + I("calendar") + "<div>" + E(DB.fmtDate(date)) + " is " + (h ? E(h.title) : "the weekly holiday") + ". You can still save attendance if the school was open.</div></div>" : "") +
        '<div class="att-bar"><div class="att-count"><span class="p" id="cP"></span><span class="a" id="cA"></span><span class="muted" id="cT"></span></div><div class="actions"><button class="btn btn-sm" id="allP">' + I("refresh") + 'All present</button><button class="btn btn-p" id="save">' + I("check") + (rec ? "Update" : "Save") + " attendance</button></div></div>" +
        (list.length ? '<div class="att-grid" id="grid">' + list.map(function (s) { return '<button type="button" class="att-card' + (absent[s.id] ? " abs" : "") + '" data-id="' + s.id + '" aria-pressed="' + (absent[s.id] ? "true" : "false") + '"><span class="roll">' + s.roll + "</span><span><b>" + E(s.name) + "</b><small>" + (absent[s.id] ? "Absent" : "Present") + "</small></span></button>"; }).join("") + "</div>" : UI.empty("No students in this section.", "users")) +
        "</div>" + '<div id="after"></div>';
      var grid = UI.$("#grid", el);
      function count() { var a = Object.keys(absent).length; UI.$("#cP", el).textContent = (list.length - a) + " present"; UI.$("#cA", el).textContent = a + " absent"; UI.$("#cT", el).textContent = "of " + list.length; }
      count();
      if (grid) grid.addEventListener("click", function (e) {
        var b = e.target.closest(".att-card"); if (!b) return;
        var id = b.getAttribute("data-id"); if (absent[id]) delete absent[id]; else absent[id] = 1;
        b.classList.toggle("abs", !!absent[id]); b.setAttribute("aria-pressed", absent[id] ? "true" : "false"); b.querySelector("small").textContent = absent[id] ? "Absent" : "Present"; count();
      });
      UI.$("#allP", el).addEventListener("click", function () { absent = {}; UI.$$(".att-card", el).forEach(function (b) { b.classList.remove("abs"); b.setAttribute("aria-pressed", "false"); b.querySelector("small").textContent = "Present"; }); count(); });
      UI.$("#sec", el).addEventListener("change", function () { App.setQuery({ section: this.value }); });
      UI.$("#dt", el).addEventListener("change", function () { if (this.value > max) this.value = max; App.setQuery({ date: this.value }); });
      UI.$("#save", el).addEventListener("click", function () {
        var ids = Object.keys(absent);
        DB.saveAtt(date, secId, ids, App.user.id);
        UI.toast("Attendance saved for " + DB.secLabel(secId) + ": " + (list.length - ids.length) + " present, " + ids.length + " absent.");
        App.rerender();
        setTimeout(function () { var af = UI.$("#after"); if (af) showAbsent(af, ids.map(DB.student), date); }, 0);
      });
      if (rec && rec.a.length) showAbsent(UI.$("#after", el), rec.a.map(DB.student).filter(Boolean), date);
    }
  });
  function showAbsent(box, studs, date) {
    if (!studs.length) { box.innerHTML = ""; return; }
    var sent = (DB.data.sms || []).filter(function (m) { return m.date === DB.today() && studs.some(function (s) { return s.id === m.studentId; }); }).length;
    box.innerHTML = '<div class="card" style="margin-top:16px"><div class="card-h"><h3>Absent (' + studs.length + ')</h3><button class="btn btn-sm btn-p" id="smsAll">' + I("send") + "Send SMS to all guardians</button></div><ul class='list'>" +
      studs.map(function (s) { return '<li><span class="note-cat"><b>' + s.roll + '</b></span><div class="grow"><b>' + E(s.name) + "</b><small>" + E(s.guardianName) + " · " + E(s.guardianPhone) + '</small></div><a class="btn btn-sm" href="tel:' + E(s.guardianPhone) + '">' + I("phone") + "Call</a></li>"; }).join("") + "</ul>" +
      (sent ? '<p class="small muted" style="padding:0 16px 12px;margin:0">' + sent + " SMS already queued today for this class.</p>" : "") + "</div>";
    UI.$("#smsAll", box).addEventListener("click", function () { queueSms(studs.map(function (s) { return { id: s.id, phone: s.guardianPhone, s: s }; }), function (x) { return absentMsg(x.s, date); }); showAbsent(box, studs, date); });
  }

  /* ---------- reports ---------- */
  App.route("att-reports", {
    title: "Attendance Reports", roles: ["admin", "teacher"],
    render: function (el, q) {
      var tab = q.tab || "daily";
      el.innerHTML = '<div class="page-head"><div><h2>Attendance reports</h2><p>Daily summary, monthly register, yearly percentage and today\'s absent list.</p></div></div>' +
        '<div class="tabs">' + [["daily", "Daily"], ["monthly", "Monthly register"], ["yearly", "Yearly %"], ["absent", "Absent list"]].map(function (t) { return '<a href="#/att-reports?tab=' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + '</div><div id="rep"></div>';
      var box = UI.$("#rep", el);
      ({ daily: daily, monthly: monthly, yearly: yearly, absent: absentList })[tab](box, q);
    }
  });
  function secsForUser() { return App.user.role === "teacher" ? App.mySections() : DB.sections(); }
  function daily(box, q) {
    var date = q.date || App.attDay(), rec = DB.data.attendance[date] || {}, st = DB.dayStats(date);
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><input class="input" type="date" id="dt" value="' + date + '" max="' + DB.today() + '"></div><span class="small muted">' + (st.taken ? st.pct + "% present overall · " + st.taken + " of " + st.sections + " classes taken" : DB.isSchoolDay(date) ? "Not taken yet" : "Holiday") + "</span></div>" +
      '<div class="table-wrap"><table class="t stack"><thead><tr><th>Class</th><th class="num">Students</th><th class="num">Present</th><th class="num">Absent</th><th style="width:22%">Rate</th><th>Taken by</th></tr></thead><tbody>' +
      secsForUser().map(function (s) {
        var n = DB.students({ sectionId: s.id }).length, r = rec[s.id];
        if (!r) return '<tr><td class="lead"><b>' + E(DB.secLabel(s.id)) + '</b></td><td data-l="Students" class="num">' + n + '</td><td data-l="Present" class="num">—</td><td data-l="Absent" class="num">—</td><td data-l="Rate"><span class="badge warn">Not taken</span></td><td data-l="Taken by"><a class="btn btn-xs" href="#/attendance?section=' + s.id + "&date=" + date + '">Take now</a></td></tr>';
        var p = n - r.a.length, pct = n ? Math.round(p * 1000 / n) / 10 : 0, by = DB.teacher(r.by) || DB.get("users", r.by);
        return '<tr><td class="lead"><b>' + E(DB.secLabel(s.id)) + '</b></td><td data-l="Students" class="num">' + n + '</td><td data-l="Present" class="num">' + p + '</td><td data-l="Absent" class="num">' + (r.a.length ? '<a href="#/att-reports?tab=absent&date=' + date + "&section=" + s.id + '">' + r.a.length + "</a>" : 0) + '</td><td data-l="Rate">' + UI.meter(pct) + '<span class="small muted">' + pct + '%</span></td><td data-l="Taken by" class="small">' + E(by ? by.name : "") + " · " + E(r.at) + "</td></tr>";
      }).join("") + "</tbody></table></div></div>";
    UI.$("#dt", box).addEventListener("change", function () { App.setQuery({ date: this.value }); });
  }
  function monthly(box, q) {
    var secs = secsForUser(), sec = q.section || (App.classTeacherOf()[0] || secs[0]).id, month = q.month || DB.today().slice(0, 7);
    var days = Object.keys(DB.data.attendance).filter(function (d) { return d.slice(0, 7) === month && DB.data.attendance[d][sec]; }).sort();
    var studs = DB.students({ sectionId: sec });
    var months = []; for (var m = 1; m <= +DB.today().slice(5, 7); m++) months.push([DB.currentSession().id + "-" + DB.pad(m), DB.MON_FULL[m - 1]]);
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="sec">' + UI.options(secs.map(function (s) { return [s.id, DB.secLabel(s.id)]; }), sec) + '</select><select class="input" id="mo">' + UI.options(months, month) + '</select></div><button class="btn btn-sm" id="pr">' + I("print") + "Print register</button></div>" +
      (days.length ? '<div class="table-wrap"><table class="t" style="font-size:12.5px"><thead><tr><th>Roll</th><th>Name</th>' + days.map(function (d) { return '<th class="center" style="padding:8px 4px">' + +d.slice(8) + "</th>"; }).join("") + '<th class="num">P</th><th class="num">A</th><th class="num">%</th></tr></thead><tbody>' +
        studs.map(function (s) { var a = 0; var cells = days.map(function (d) { var ab = DB.data.attendance[d][sec].a.indexOf(s.id) >= 0; if (ab) a++; return '<td class="center" style="padding:6px 4px;' + (ab ? "color:var(--bad);font-weight:700" : "color:#9aa3b2") + '">' + (ab ? "A" : "•") + "</td>"; }).join(""); var pct = Math.round((days.length - a) * 1000 / days.length) / 10; return "<tr><td>" + s.roll + '</td><td class="nowrap">' + E(s.name) + "</td>" + cells + '<td class="num">' + (days.length - a) + '</td><td class="num">' + a + '</td><td class="num"><b>' + pct + "</b></td></tr>"; }).join("") +
        "</tbody></table></div>" : UI.empty("No attendance saved for this class in that month.", "calendar")) + "</div>";
    UI.$("#sec", box).addEventListener("change", function () { App.setQuery({ section: this.value }); });
    UI.$("#mo", box).addEventListener("change", function () { App.setQuery({ month: this.value }); });
    UI.$("#pr", box).addEventListener("click", function () { UI.openPrint("register", { section: sec, month: month }); });
  }
  function yearly(box, q) {
    var secs = secsForUser(), sec = q.section || (App.classTeacherOf()[0] || secs[0]).id;
    var rows = DB.students({ sectionId: sec }).map(function (s) { return [s, DB.studentAtt(s.id)]; });
    var sort = q.sort || "pct";
    rows.sort(function (a, b) { return sort === "roll" ? a[0].roll - b[0].roll : a[1].pct - b[1].pct; });
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="sec">' + UI.options(secs.map(function (s) { return [s.id, DB.secLabel(s.id)]; }), sec) + '</select><select class="input" id="so">' + UI.options([["pct", "Lowest attendance first"], ["roll", "By roll"]], sort) + '</select></div><button class="btn btn-sm" id="csv">' + I("download") + "CSV</button></div>" +
      '<div class="table-wrap"><table class="t stack"><thead><tr><th>Student</th><th class="num">Days</th><th class="num">Present</th><th class="num">Absent</th><th style="width:28%">Attendance</th></tr></thead><tbody>' +
      rows.map(function (r) { var s = r[0], a = r[1]; return '<tr><td class="lead"><a href="#/student/' + s.id + '?tab=attendance"><b>' + s.roll + ". " + E(s.name) + '</b></a></td><td data-l="Days" class="num">' + a.days + '</td><td data-l="Present" class="num">' + a.present + '</td><td data-l="Absent" class="num">' + a.absent + '</td><td data-l="Attendance">' + UI.meter(a.pct) + '<span class="small ' + (a.pct < 75 ? "" : "muted") + '" style="' + (a.pct < 75 ? "color:var(--bad);font-weight:700" : "") + '">' + a.pct + "%" + (a.pct < 75 ? " · below 75%" : "") + "</span></td></tr>"; }).join("") + "</tbody></table></div></div>";
    UI.$("#sec", box).addEventListener("change", function () { App.setQuery({ section: this.value }); });
    UI.$("#so", box).addEventListener("change", function () { App.setQuery({ sort: this.value }); });
    UI.$("#csv", box).addEventListener("click", function () { UI.csv("attendance-" + sec + ".csv", [["Roll", "Student ID", "Name", "Days", "Present", "Absent", "Percent"]].concat(rows.map(function (r) { return [r[0].roll, r[0].id, r[0].name, r[1].days, r[1].present, r[1].absent, r[1].pct]; }))); });
  }
  function absentList(box, q) {
    var date = q.date || App.attDay(), rec = DB.data.attendance[date] || {}, sec = q.section || "";
    var secs = secsForUser().map(function (s) { return s.id; });
    var studs = []; Object.keys(rec).forEach(function (k) { if ((!sec || k === sec) && secs.indexOf(k) >= 0) rec[k].a.forEach(function (id) { var s = DB.student(id); if (s) studs.push(s); }); });
    studs.sort(function (a, b) { return (+a.classId.slice(1) - +b.classId.slice(1)) || (a.sectionId < b.sectionId ? -1 : 1) || a.roll - b.roll; });
    var queued = (DB.data.sms || []).filter(function (m) { return m.date === DB.today(); }).map(function (m) { return m.studentId; });
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><input class="input" type="date" id="dt" value="' + date + '" max="' + DB.today() + '"><select class="input" id="sec">' + UI.options(secsForUser().map(function (s) { return [s.id, DB.secLabel(s.id)]; }), sec, "All classes") + "</select></div>" + (studs.length ? '<button class="btn btn-sm btn-p" id="smsAll">' + I("send") + "Send SMS to all (" + studs.length + ")</button>" : "") + "</div>" +
      (studs.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th>Student</th><th>Class</th><th>Guardian</th><th>This year</th><th></th></tr></thead><tbody>' +
        studs.map(function (s) { var a = DB.studentAtt(s.id); return '<tr><td class="lead"><div class="person">' + UI.avatar(s.name, s.photo) + '<div><b>' + E(s.name) + "</b><small>Roll " + s.roll + '</small></div></div></td><td data-l="Class">' + E(DB.secLabel(s.sectionId)) + '</td><td data-l="Guardian">' + E(s.guardianName) + '<br><a class="small" href="tel:' + E(s.guardianPhone) + '">' + E(s.guardianPhone) + '</a></td><td data-l="This year">' + a.pct + "% · " + a.absent + ' days absent</td><td class="right">' + (queued.indexOf(s.id) >= 0 ? '<span class="badge info">SMS queued</span>' : '<button class="btn btn-xs" data-sms="' + s.id + '">' + I("send") + "SMS</button>") + "</td></tr>"; }).join("") +
        "</tbody></table></div>" : UI.empty(Object.keys(rec).length ? "No one was absent. Full attendance!" : "Attendance has not been taken for this date yet.", "check-circle")) + "</div>" +
      '<p class="small muted">SMS messages are queued here. Connecting an SMS gateway (for example a local bulk SMS provider) sends them automatically.</p>';
    UI.$("#dt", box).addEventListener("change", function () { App.setQuery({ date: this.value }); });
    UI.$("#sec", box).addEventListener("change", function () { App.setQuery({ section: this.value }); });
    var all = UI.$("#smsAll", box); if (all) all.addEventListener("click", function () { queueSms(studs.map(function (s) { return { id: s.id, phone: s.guardianPhone, s: s }; }), function (x) { return absentMsg(x.s, date); }); App.rerender(); });
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-sms]"); if (!b) return; var s = DB.student(b.getAttribute("data-sms")); queueSms([{ id: s.id, phone: s.guardianPhone, s: s }], function (x) { return absentMsg(x.s, date); }); App.rerender(); });
  }

  /* ---------- teacher attendance (admin) ---------- */
  App.route("staff-att", {
    title: "Teacher Attendance", roles: ["admin"],
    render: function (el, q) {
      var tab = q.tab || "day";
      el.innerHTML = '<div class="page-head"><div><h2>Teacher attendance</h2><p>Check-in times, late marks and leave requests.</p></div></div>' +
        '<div class="tabs">' + [["day", "Daily"], ["month", "Monthly report"], ["leave", "Leave requests"]].map(function (t) { var n = t[0] === "leave" ? DB.list("leaves").filter(function (l) { return l.status === "pending"; }).length : 0; return '<a href="#/staff-att?tab=' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + (n ? " (" + n + ")" : "") + "</a>"; }).join("") + '</div><div id="rep"></div>';
      ({ day: staffDay, month: staffMonth, leave: leaves })[tab](UI.$("#rep", el), q);
    }
  });
  function staffDay(box, q) {
    var date = q.date || App.attDay(), rec = DB.staffDay(date), c = DB.cfg();
    var ts = DB.teachers(), pres = ts.filter(function (t) { return rec[t.id] && rec[t.id].s === "P"; }).length;
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><input class="input" type="date" id="dt" value="' + date + '" max="' + DB.today() + '"></div><span class="small muted">' + pres + " of " + ts.length + " present · late after " + E(c.lateAfter) + "</span></div>" +
      '<div class="table-wrap"><table class="t stack"><thead><tr><th>Teacher</th><th>Status</th><th>Check-in</th><th>Check-out</th><th></th></tr></thead><tbody>' +
      ts.map(function (t) {
        var r = rec[t.id], st = !r ? '<span class="badge">Not checked in</span>' : r.s === "P" ? (DB.isLate(r.in) ? '<span class="badge warn">Late</span>' : '<span class="badge good">Present</span>') : r.s === "L" ? '<span class="badge info">On leave</span>' : '<span class="badge bad">Absent</span>';
        return '<tr><td class="lead"><div class="person">' + UI.avatar(t.name, null) + "<div><b>" + E(t.name) + "</b><small>" + E(t.designation) + '</small></div></div></td><td data-l="Status">' + st + '</td><td data-l="Check-in" class="mono">' + (r && r.in ? r.in : "—") + '</td><td data-l="Check-out" class="mono">' + (r && r.out ? r.out : "—") + '</td><td class="right"><span class="actions" style="justify-content:flex-end">' + (!r || !r.in ? '<button class="btn btn-xs" data-in="' + t.id + '">Mark present</button>' : r.out ? "" : '<button class="btn btn-xs" data-out="' + t.id + '">Check out</button>') + (!r ? '<button class="btn btn-xs btn-bad" data-abs="' + t.id + '">Absent</button>' : "") + "</span></td></tr>";
      }).join("") + "</tbody></table></div></div>";
    UI.$("#dt", box).addEventListener("change", function () { App.setQuery({ date: this.value }); });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-in],[data-out],[data-abs]"); if (!b) return;
      var id = b.getAttribute("data-in") || b.getAttribute("data-out") || b.getAttribute("data-abs"), r = DB.staffDay(date)[id];
      if (b.hasAttribute("data-in")) { var t = date === DB.today() ? DB.nowTime() : c.schoolStart; DB.setStaff(date, id, { s: "P", in: t, out: null }); }
      else if (b.hasAttribute("data-out")) { r.out = DB.nowTime(); DB.setStaff(date, id, r); }
      else DB.setStaff(date, id, { s: "A" });
      App.rerender();
    });
  }
  function staffMonth(box, q) {
    var month = q.month || DB.today().slice(0, 7);
    var days = Object.keys(DB.data.staffAttendance).filter(function (d) { return d.slice(0, 7) === month; }).sort();
    var months = []; for (var m = 1; m <= +DB.today().slice(5, 7); m++) months.push([DB.currentSession().id + "-" + DB.pad(m), DB.MON_FULL[m - 1]]);
    var rows = DB.teachers().map(function (t) { var p = 0, l = 0, a = 0, lv = 0; days.forEach(function (d) { var r = DB.data.staffAttendance[d][t.id]; if (!r) return; if (r.s === "P") { p++; if (DB.isLate(r.in)) l++; } else if (r.s === "L") lv++; else a++; }); return [t, p, l, a, lv]; });
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="mo">' + UI.options(months, month) + '</select></div><button class="btn btn-sm" id="csv">' + I("download") + "CSV</button></div>" +
      '<div class="table-wrap"><table class="t stack"><thead><tr><th>Teacher</th><th class="num">Working days</th><th class="num">Present</th><th class="num">Late</th><th class="num">Leave</th><th class="num">Absent</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td class="lead"><b>' + E(r[0].name) + '</b></td><td data-l="Working days" class="num">' + days.length + '</td><td data-l="Present" class="num">' + r[1] + '</td><td data-l="Late" class="num">' + (r[2] ? '<span class="badge warn">' + r[2] + "</span>" : 0) + '</td><td data-l="Leave" class="num">' + r[4] + '</td><td data-l="Absent" class="num">' + (r[3] ? '<span class="badge bad">' + r[3] + "</span>" : 0) + "</td></tr>"; }).join("") + "</tbody></table></div></div>";
    UI.$("#mo", box).addEventListener("change", function () { App.setQuery({ month: this.value }); });
    UI.$("#csv", box).addEventListener("click", function () { UI.csv("teacher-attendance-" + month + ".csv", [["Teacher ID", "Name", "Working days", "Present", "Late", "Leave", "Absent"]].concat(rows.map(function (r) { return [r[0].id, r[0].name, days.length, r[1], r[2], r[4], r[3]]; }))); });
  }
  function leaveRows(list, admin) {
    return list.length ? '<div class="table-wrap"><table class="t stack"><thead><tr>' + (admin ? "<th>Teacher</th>" : "") + "<th>Dates</th><th>Type</th><th>Reason</th><th>Status</th>" + (admin ? "<th></th>" : "") + "</tr></thead><tbody>" +
      list.map(function (l) { var t = DB.teacher(l.teacherId), days = Math.round((DB.parse(l.to) - DB.parse(l.from)) / 864e5) + 1; return "<tr>" + (admin ? '<td class="lead"><b>' + E(t ? t.name : l.teacherId) + "</b></td>" : "") + '<td data-l="Dates">' + DB.fmtDate(l.from) + (l.to !== l.from ? " – " + DB.fmtDate(l.to) : "") + '<br><span class="small muted">' + days + " day" + (days > 1 ? "s" : "") + '</span></td><td data-l="Type">' + E(l.type) + '</td><td data-l="Reason" class="small">' + E(l.reason) + '</td><td data-l="Status">' + ({ pending: '<span class="badge warn">Pending</span>', approved: '<span class="badge good">Approved</span>', rejected: '<span class="badge bad">Rejected</span>' })[l.status] + "</td>" + (admin ? '<td class="right">' + (l.status === "pending" ? '<span class="actions" style="justify-content:flex-end"><button class="btn btn-xs btn-good" data-ok="' + l.id + '">Approve</button><button class="btn btn-xs btn-bad" data-no="' + l.id + '">Reject</button></span>' : "") + "</td>" : "") + "</tr>"; }).join("") + "</tbody></table></div>" : UI.empty("No leave requests.", "flag");
  }
  function leaves(box) {
    var list = DB.list("leaves").slice().sort(function (a, b) { return (a.status === "pending" ? 0 : 1) - (b.status === "pending" ? 0 : 1) || (a.applied < b.applied ? 1 : -1); });
    box.innerHTML = '<div class="card">' + leaveRows(list, true) + "</div>";
    box.addEventListener("click", function (e) {
      var ok = e.target.closest("[data-ok]"), no = e.target.closest("[data-no]"); if (!ok && !no) return;
      var l = DB.get("leaves", (ok || no).getAttribute(ok ? "data-ok" : "data-no"));
      l.status = ok ? "approved" : "rejected"; l.decided = DB.today();
      if (ok) for (var d = l.from; d <= l.to; d = DB.addDays(d, 1)) if (DB.isSchoolDay(d)) { DB.data.staffAttendance[d] = DB.data.staffAttendance[d] || {}; DB.data.staffAttendance[d][l.teacherId] = { s: "L" }; }
      DB.save(); UI.toast("Leave " + l.status + "."); App.relayout();
    });
  }

  /* ---------- teacher: my attendance & leave ---------- */
  App.route("my-attendance", {
    title: "My Attendance", roles: ["teacher"],
    render: function (el, q) {
      var t = App.me(), tdy = DB.today(), r = DB.staffDay(tdy)[t.id], month = q.month || tdy.slice(0, 7);
      var days = Object.keys(DB.data.staffAttendance).filter(function (d) { return d.slice(0, 7) === month; }).sort();
      var p = 0, l = 0, a = 0, lv = 0;
      days.forEach(function (d) { var x = DB.data.staffAttendance[d][t.id]; if (!x) return; if (x.s === "P") { p++; if (DB.isLate(x.in)) l++; } else if (x.s === "L") lv++; else a++; });
      var months = []; for (var m = 1; m <= +tdy.slice(5, 7); m++) months.push([DB.currentSession().id + "-" + DB.pad(m), DB.MON_FULL[m - 1]]);
      el.innerHTML = '<div class="page-head"><div><h2>My attendance</h2><p>School starts at ' + E(DB.cfg().schoolStart) + ". Check-ins after " + E(DB.cfg().lateAfter) + " are marked late.</p></div></div>" +
        '<div class="card"><div class="card-b" style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between"><div><b style="color:var(--ink);font-size:16px">' + DB.fmtDate(tdy) + "</b><br>" +
        (!DB.isSchoolDay(tdy) ? '<span class="muted">No classes today.</span>' : r && r.in ? '<span class="muted">Checked in at <b>' + r.in + "</b>" + (DB.isLate(r.in) ? ' <span class="badge warn">Late</span>' : "") + (r.out ? " · checked out at <b>" + r.out + "</b>" : "") + "</span>" : r && r.s === "L" ? '<span class="badge info">On leave today</span>' : '<span class="muted">You have not checked in yet.</span>') + "</div>" +
        (DB.isSchoolDay(tdy) ? (!r ? '<button class="btn btn-p" id="cin" style="height:46px;padding:0 22px">' + I("clock") + "Check in</button>" : r.in && !r.out ? '<button class="btn" id="cout" style="height:46px;padding:0 22px">' + I("logout") + "Check out</button>" : "") : "") + "</div></div>" +
        '<div class="stats four" style="margin-top:16px">' + [["Present", p], ["Late", l], ["Leave", lv], ["Absent", a]].map(function (x) { return '<div class="card stat"><span class="lbl">' + x[0] + '</span><span class="val">' + x[1] + '</span><span class="sub">of ' + days.length + " working days</span></div>"; }).join("") + "</div>" +
        '<div class="card" style="margin-top:16px"><div class="card-h"><h3>Daily log</h3><select class="input" id="mo" style="width:auto;height:34px">' + UI.options(months, month) + "</select></div><div class=\"table-wrap\"><table class=\"t\"><thead><tr><th>Date</th><th>Status</th><th>In</th><th>Out</th></tr></thead><tbody>" +
        days.slice().reverse().map(function (d) { var x = DB.data.staffAttendance[d][t.id]; return "<tr><td>" + DB.fmtDate(d) + " <span class='muted small'>" + DB.DAY[DB.parse(d).getDay()] + "</span></td><td>" + (!x ? '<span class="badge">—</span>' : x.s === "P" ? (DB.isLate(x.in) ? '<span class="badge warn">Late</span>' : '<span class="badge good">Present</span>') : x.s === "L" ? '<span class="badge info">Leave</span>' : '<span class="badge bad">Absent</span>') + '</td><td class="mono">' + (x && x.in || "—") + '</td><td class="mono">' + (x && x.out || "—") + "</td></tr>"; }).join("") + "</tbody></table></div></div>";
      var ci = UI.$("#cin", el), co = UI.$("#cout", el);
      if (ci) ci.addEventListener("click", function () { var tm = DB.nowTime(); DB.setStaff(tdy, t.id, { s: "P", in: tm, out: null }); UI.toast("Checked in at " + tm + (DB.isLate(tm) ? ". Marked late." : ".")); App.rerender(); });
      if (co) co.addEventListener("click", function () { r.out = DB.nowTime(); DB.setStaff(tdy, t.id, r); UI.toast("Checked out at " + r.out + "."); App.rerender(); });
      UI.$("#mo", el).addEventListener("change", function () { App.setQuery({ month: this.value }); });
    }
  });
  App.route("leave", {
    title: "Leave Requests", roles: ["teacher"],
    render: function (el) {
      var t = App.me(), list = DB.list("leaves").filter(function (l) { return l.teacherId === t.id; }).sort(function (a, b) { return a.applied < b.applied ? 1 : -1; });
      el.innerHTML = '<div class="page-head"><div><h2>Leave requests</h2><p>Requests go to the ' + E(DB.cfg().headTitle.toLowerCase()) + " for approval.</p></div><div class=\"actions\"><button class=\"btn btn-p\" id=\"newL\">" + I("plus") + "Request leave</button></div></div><div class=\"card\">" + leaveRows(list, false) + "</div>";
      UI.$("#newL", el).addEventListener("click", function () {
        var m = UI.modal({ title: "Request leave", body: '<form class="form cols-2" id="lf" novalidate>' + UI.field("From", '<input class="input" type="date" name="from" required min="' + DB.today() + '" value="' + DB.addDays(DB.today(), 1) + '">', { req: 1 }) + UI.field("To", '<input class="input" type="date" name="to" required min="' + DB.today() + '" value="' + DB.addDays(DB.today(), 1) + '">', { req: 1 }) + UI.field("Type", '<select class="input" name="type">' + UI.options(["Casual leave", "Sick leave", "Maternity leave", "Duty leave", "Other"].map(function (x) { return [x, x]; })) + "</select>", { cls: "full" }) + UI.field("Reason", '<textarea class="input" name="reason" required rows="3"></textarea>', { req: 1, cls: "full" }) + "</form>", foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="lok">Send request</button>' });
        m.el.querySelector("#lok").addEventListener("click", function () {
          var f = m.el.querySelector("#lf"); if (!UI.validate(f)) return;
          var d = UI.formData(f); if (d.to < d.from) { UI.toast("The end date is before the start date.", "error"); return; }
          d.teacherId = t.id; d.status = "pending"; d.applied = DB.today();
          DB.add("leaves", d, "L"); m.close(); UI.toast("Leave request sent."); App.rerender();
        });
      });
    }
  });
})();
