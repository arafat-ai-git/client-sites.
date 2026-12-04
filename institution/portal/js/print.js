/* Print documents. Opened as print.html?type=...; every header reads from settings. */
(function () {
  "use strict";
  var E = function (s) { return s === null || s === undefined ? "" : String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var M = function (n) { return DB.money(n); };
  var q = {}; location.search.slice(1).split("&").forEach(function (kv) { if (!kv) return; var p = kv.split("="); q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ""); });
  var c, doc, user;

  /* ---------- helpers ---------- */
  function landscape() { document.getElementById("pageSize").textContent = "@page { size: A4 landscape; margin: 10mm; }"; }
  function page(html, cls) { return '<section class="page ' + (cls || "") + '">' + html + "</section>"; }
  function logo() { return E(DB.logoSrc("../")); }
  function letterhead(small) {
    return '<div class="bism">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div><header class="lh' + (small ? " sm" : "") + '"><img src="' + logo() + '" alt=""><div><h1>' + E(c.institutionName) + "</h1>" + (c.institutionNameBn ? '<div class="bnn">' + E(c.institutionNameBn) + "</div>" : "") +
      "<p>" + E(c.address) + "</p><p>" + (c.eiin ? "EIIN: " + E(c.eiin) + " · " : "") + (c.established ? "Estd. " + E(c.established) + " · " : "") + "Phone: " + E(c.phone) + (c.email ? " · " + E(c.email) : "") + "</p></div><span></span></header>";
  }
  function title(t, sub) { return '<div class="doc-title"><span>' + E(t) + "</span></div>" + (sub ? '<div class="doc-sub">' + sub + "</div>" : ""); }
  function signs(list) { return '<div class="sign-row">' + list.map(function (s) { return '<div class="sign">' + E(s) + "</div>"; }).join("") + "</div>"; }
  function printed() { return '<div class="meta-line"><span>Printed on ' + DB.fmtDate(DB.today()) + " at " + DB.nowTime() + "</span><span>" + E(c.institutionName) + "</span></div>"; }
  function photoBox(s, cls) { return s.photo ? '<img src="' + E(s.photo.indexOf("data:") === 0 ? s.photo : "../" + s.photo) + '" alt="">' : '<span class="' + (cls || "") + '">' + E(initials(s.name)) + "</span>"; }
  function initials(n) { var p = String(n || "").replace(/^(Md\.|Mst\.)\s+/i, "").split(/\s+/); return ((p[0] || "")[0] || "") + ((p[1] || "")[0] || ""); }
  function fail(msg) { doc.innerHTML = '<div class="err"><h2>Nothing to print</h2><p>' + E(msg) + "</p></div>"; }
  function studentsFor() {
    if (q.student) { var s = DB.student(q.student); return s ? [s] : []; }
    if (q.section) return DB.students({ sectionId: q.section });
    if (q.class) return DB.students({ classId: q.class });
    return [];
  }
  function chunk(a, n) { var out = []; for (var i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; }
  function headName(h) { return DB.FEE_LABEL[h] || h; }

  // number to words, Bangladeshi system (lakh, crore)
  var ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  var TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  function two(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""); }
  function three(n) { return (n >= 100 ? ONES[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " : "") : "") + (n % 100 ? two(n % 100) : ""); }
  function words(n) {
    n = Math.round(n); if (!n) return "Zero";
    var out = [], cr = Math.floor(n / 1e7), lk = Math.floor(n / 1e5) % 100, th = Math.floor(n / 1000) % 100, rest = n % 1000;
    if (cr) out.push(words(cr) + " Crore"); if (lk) out.push(two(lk) + " Lakh"); if (th) out.push(two(th) + " Thousand"); if (rest) out.push(three(rest));
    return out.join(" ");
  }

  /* ---------- receipt ---------- */
  function receipt() {
    var p = DB.data.payments.filter(function (x) { return x.id === q.id; })[0]; if (!p) return fail("Receipt not found.");
    var s = DB.student(p.studentId) || {};
    if (!allowedStudent(s)) return fail("You can only print your own receipts.");
    var by = DB.get("users", p.by) || {};
    var lines = {}; p.items.forEach(function (it) { var k = it.head + "|" + (it.label || ""); (lines[k] = lines[k] || { head: it.head, label: it.label, months: [], amount: 0 }); lines[k].months.push(it.month); lines[k].amount += it.amount; });
    var copy = function (tag) {
      return '<div class="rc avoid"><span class="copy-tag">' + tag + "</span>" + letterhead(true) +
        '<div class="kvp"><span>Receipt no.</span><b>' + E(p.id) + "</b><span>Date</span><b>" + DB.fmtDate(p.date) + " " + E(p.time || "") + "</b>" +
        "<span>Student</span><b>" + E(s.name) + "</b><span>Student ID</span><b>" + E(s.id) + "</b>" +
        "<span>Class</span><b>" + E(DB.secLabel(s.sectionId)) + ", Roll " + E(s.roll) + "</b><span>Payment</span><b>" + E(p.method) + (p.txn ? " · " + E(p.txn) : "") + "</b></div>" +
        '<table class="pt"><thead><tr><th style="width:28px">#</th><th>Particulars</th><th>Month(s)</th><th class="num">Amount</th></tr></thead><tbody>' +
        Object.keys(lines).map(function (k, i) { var l = lines[k]; return "<tr><td>" + (i + 1) + "</td><td>" + E(l.label || headName(l.head)) + "</td><td>" + l.months.map(function (m) { return DB.MON[+m.slice(5) - 1] + " " + m.slice(2, 4); }).join(", ") + '</td><td class="num">' + M(l.amount) + "</td></tr>"; }).join("") +
        (p.fine ? '<tr><td></td><td>Late fine</td><td></td><td class="num">' + M(p.fine) + "</td></tr>" : "") +
        '</tbody></table><div class="tot"><span>In words: <i>' + words(p.total) + ' Taka only</i></span><b>' + M(p.total) + "</b></div>" +
        (p.note ? '<p class="muted" style="margin:6px 0 0">Note: ' + E(p.note) + "</p>" : "") +
        '<div class="sign-row" style="margin-top:28px"><div class="sign">Received by' + (by.name ? "<br>" + E(by.name) : "") + '</div><div class="sign">Accountant / ' + E(c.headTitle) + "</div></div>" +
        (p.void ? '<div class="paid-stamp void-stamp">CANCELLED</div>' : '<div class="paid-stamp">PAID</div>') + "</div>";
    };
    document.title = "Receipt " + p.id;
    doc.innerHTML = page(copy("Office copy") + '<div class="cut"></div>' + copy("Student copy"));
  }
  function allowedStudent(s) {
    if (!user) return false;
    if (user.role === "student") return s.id === user.id;
    if (user.role === "guardian") return s.guardianPhone === user.id;
    return true;
  }

  /* ---------- ledger ---------- */
  function ledger() {
    var s = DB.student(q.student); if (!s || !allowedStudent(s)) return fail("Student not found.");
    var inv = DB.invoices(s.id), pays = DB.ledger(s.id).slice().reverse(), d = DB.dues(s.id);
    document.title = "Ledger " + s.id;
    doc.innerHTML = page(letterhead() + title("Student fee ledger", "Session " + DB.currentSession().id) +
      '<div class="kvp"><span>Student</span><b>' + E(s.name) + "</b><span>ID</span><b>" + E(s.id) + "</b><span>Class</span><b>" + E(DB.secLabel(s.sectionId)) + ", Roll " + s.roll + "</b><span>Guardian</span><b>" + E(s.guardianName) + " · " + E(s.guardianPhone) + "</b></div>" +
      '<table class="pt"><thead><tr><th>Month</th><th>Charges</th><th class="num">Billed</th><th class="num">Paid</th><th class="num">Due</th><th>Status</th></tr></thead><tbody>' +
      inv.map(function (m) { return "<tr><td>" + DB.monthLabel(m.month, false, true) + "</td><td>" + m.items.map(function (it) { return E(it.label || headName(it.head)); }).join(", ") + '</td><td class="num">' + M(m.total) + '</td><td class="num">' + M(m.paid) + '</td><td class="num">' + (m.due ? M(m.due) : "—") + "</td><td>" + (m.status === "paid" ? "Paid" : m.status === "upcoming" ? "Upcoming" : m.overdue ? "Overdue" : m.status === "partial" ? "Part paid" : "Due") + "</td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td colspan="2">Total</td><td class="num">' + M(DB.sum(inv, function (m) { return m.total; })) + '</td><td class="num">' + M(DB.sum(inv, function (m) { return m.paid; })) + '</td><td class="num">' + M(DB.sum(inv, function (m) { return m.due; })) + "</td><td></td></tr></tfoot></table>" +
      '<h3 style="margin:16px 0 6px;font-size:13px">Payments</h3><table class="pt"><thead><tr><th>Receipt</th><th>Date</th><th>Details</th><th>Method</th><th class="num">Fine</th><th class="num">Amount</th></tr></thead><tbody>' +
      (pays.length ? pays.map(function (p) { return "<tr" + (p.void ? ' style="text-decoration:line-through;color:#888"' : "") + "><td>" + E(p.id) + "</td><td>" + DB.fmtDate(p.date) + "</td><td>" + E(DB.itemsSummary(p.items).join("; ")) + "</td><td>" + E(p.method) + '</td><td class="num">' + (p.fine ? M(p.fine) : "—") + '</td><td class="num">' + M(p.total) + "</td></tr>"; }).join("") : '<tr><td colspan="6" class="c muted">No payments</td></tr>') +
      "</tbody></table>" + '<p style="margin-top:12px"><b>Due up to ' + DB.monthLabel(DB.today().slice(0, 7), false, true) + ": " + M(d.total) + "</b>" + (d.fine ? " (including late fine " + M(d.fine) + ")" : "") + "</p>" + signs(["Accountant", c.headTitle]) + printed());
  }

  /* ---------- ID cards ---------- */
  function idcards() {
    var list = studentsFor(); if (!list.length) return fail("No students selected.");
    var y = DB.currentSession().id;
    var front = function (s) {
      return '<div class="idc"><div class="top"><img src="' + logo() + '" alt=""><div><b>' + E(c.institutionName) + "</b><small>" + E(c.address) + '</small></div></div><div class="body"><div class="ph">' + photoBox(s) + '</div><div class="info"><div class="nm">' + E(s.name) + "</div>" +
        "<div><span>ID</span><b>" + E(s.id) + "</b></div><div><span>Class</span>" + E(DB.secLabel(s.sectionId)) + "</div><div><span>Roll</span>" + s.roll + "</div><div><span>Blood</span>" + E(s.blood || "—") + "</div><div><span>Guardian</span>" + E(s.guardianPhone) + '</div></div></div><div class="band"><span>STUDENT ID CARD</span><span>Valid: Dec ' + y + "</span></div></div>";
    };
    var back = function (s) {
      return '<div class="idc back"><h4>Instructions</h4><ol><li>This card must be carried in school every day.</li><li>The card is not transferable.</li><li>Loss of the card must be reported to the office at once.</li></ol>' +
        '<div class="ret">If found, please return to:<br><b>' + E(c.institutionName) + "</b><br>" + E(c.address) + "<br>Phone: " + E(c.phone) + '</div><div class="sig">' + E(c.headTitle) + '</div><div class="band"><span>' + E(c.shortName || "") + "</span><span>" + E(c.phone) + "</span></div></div>";
    };
    document.title = "ID cards";
    doc.innerHTML = chunk(list, 5).map(function (g) { return page('<div class="idgrid">' + g.map(function (s) { return front(s) + back(s); }).join("") + "</div>"); }).join("");
    document.getElementById("tbNote").textContent = list.length + " cards · front and back side by side. Print at 100% scale on card paper or A4 and laminate.";
  }

  /* ---------- admit cards ---------- */
  function admit() {
    var ex = DB.exam(q.exam); if (!ex) return fail("Choose an exam.");
    var list = studentsFor(); if (!list.length) return fail("No students selected.");
    var one = function (s) {
      var rt = DB.data.examRoutine.filter(function (r) { return r.examId === ex.id && r.classId === s.classId; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      return '<div class="admit avoid">' + letterhead(true) + '<div class="doc-title" style="margin:6px 0 8px"><span>Admit card</span></div><div class="row"><div class="grow"><div class="kvp" style="grid-template-columns:auto 1fr"><span>Exam</span><b>' + E(ex.name) + "</b><span>Name</span><b>" + E(s.name) + "</b><span>Student ID</span><b>" + E(s.id) + "</b><span>Class</span><b>" + E(DB.secLabel(s.sectionId)) + "</b><span>Roll</span><b>" + s.roll + "</b><span>Father</span><b>" + E(s.father) + '</b></div></div><div class="ph">' + photoBox(s) + "</div></div>" +
        (rt.length ? '<table class="pt tight"><thead><tr><th>Date</th><th>Subject</th><th>Time</th></tr></thead><tbody>' + rt.map(function (r) { return "<tr><td>" + DB.fmtDate(r.date) + "</td><td>" + E((DB.subject(r.subjectId) || {}).name) + "</td><td>" + E(r.start + "–" + r.end) + "</td></tr>"; }).join("") + "</tbody></table>" : "") +
        '<ol class="rules"><li>Bring this card to every exam. No card, no entry.</li><li>Be in the exam hall 15 minutes before the start.</li><li>Mobile phones and notes are not allowed in the hall.</li></ol>' + signs(["Class teacher", c.headTitle]) + "</div>";
    };
    document.title = "Admit cards";
    doc.innerHTML = chunk(list, 2).map(function (g) { return page(g.map(one).join("")); }).join("");
  }

  /* ---------- testimonial / TC ---------- */
  function cert(kind) {
    var s = DB.student(q.student); if (!s) return fail("Student not found.");
    var t = (kind === "tc" ? s.tc : s.testimonial) || {}, he = s.gender === "F" ? "She" : "He", his = s.gender === "F" ? "her" : "his", son = s.gender === "F" ? "daughter" : "son";
    var r = lastResult(s);
    var body = kind === "tc"
      ? "This is to certify that <b>" + E(s.name) + "</b>, " + son + " of <b>" + E(s.father) + "</b> and <b>" + E(s.mother) + "</b>, of " + E(s.address) + ", was a student of this institution. " + he + " was admitted on <b>" + DB.fmtDate(s.admissionDate) + "</b> and left on <b>" + DB.fmtDate(t.date || DB.today()) + "</b> while reading in <b>" + E(DB.clsLabel(s.classId)) + "</b> (Section " + E(DB.section(s.sectionId).name) + ", Roll " + s.roll + "). The last class " + he.toLowerCase() + " passed was <b>" + E(t.lastPassed || "—") + "</b>. " + his.charAt(0).toUpperCase() + his.slice(1) + " date of birth according to the admission register is <b>" + DB.fmtDate(s.dob) + "</b>. All dues have been cleared up to <b>" + E(t.paidUpTo || "—") + "</b>. Reason for leaving: <b>" + E(t.reason || "—") + "</b>. " + his.charAt(0).toUpperCase() + his.slice(1) + " conduct and character were <b>" + E((t.conduct || "Good").toLowerCase()) + "</b>. I wish " + (s.gender === "F" ? "her" : "him") + " every success in life."
      : "This is to certify that <b>" + E(s.name) + "</b>, " + son + " of <b>" + E(s.father) + "</b> and <b>" + E(s.mother) + "</b>, of " + E(s.address) + ", is a regular student of <b>" + E(DB.clsLabel(s.classId)) + "</b> (Section " + E(DB.section(s.sectionId).name) + ", Roll " + s.roll + ") of this institution in the session " + DB.currentSession().id + ". " + his.charAt(0).toUpperCase() + his.slice(1) + " date of birth according to our register is <b>" + DB.fmtDate(s.dob) + "</b>." + (r && r.r && r.r.complete ? " " + he + " " + (r.r.pass ? "passed" : "sat for") + " the " + E(r.ex.name) + (r.r.pass ? " with GPA <b>" + r.r.gpa.toFixed(2) + "</b>" : "") + "." : "") + " To the best of my knowledge, " + he.toLowerCase() + " bears a <b>" + E((t.conduct || "Very good").toLowerCase()) + "</b> moral character and did not take part in any activity against the state or discipline. This certificate is issued " + E(t.purpose || "on request") + ". I wish " + (s.gender === "F" ? "her" : "him") + " every success in life.";
    document.title = (kind === "tc" ? "Transfer certificate " : "Testimonial ") + s.id;
    doc.innerHTML = page('<div class="cert"><img class="watermark" src="' + logo() + '" alt="">' + letterhead() + '<div class="no"><span>No: ' + E(t.no || "—") + "</span><span>Date: " + DB.fmtDate(t.issued || DB.today()) + "</span></div>" + title(kind === "tc" ? "Transfer Certificate" : "Testimonial") +
      '<div class="txt">' + body + "</div>" + '<div class="sign-row" style="margin-top:70px"><div class="sign">Prepared by<br>Office assistant</div><div class="sign">' + E(c.headTitle) + "<br>" + E(c.institutionName) + "</div></div></div>");
  }
  function lastResult(s) {
    var ex = DB.list("exams").filter(function (e) { return e.published && e.kind === "term" && DB.data.marks[e.id]; }).sort(function (a, b) { return a.end < b.end ? 1 : -1; })[0];
    return ex ? { ex: ex, r: DB.result(ex.id, s.id) } : null;
  }

  /* ---------- marksheet ---------- */
  function marksheet() {
    var ex = DB.exam(q.exam); if (!ex) return fail("Exam not found.");
    var list = studentsFor().filter(allowedStudent); if (!list.length) return fail("No students selected.");
    if (user.role === "student" || user.role === "guardian") { if (!ex.published) return fail("This result is not published yet."); }
    var g = c.grading;
    var one = function (s) {
      var r = DB.result(ex.id, s.id); if (!r) return "";
      var ct = DB.teacher(DB.section(s.sectionId).teacherId) || {}, att = DB.studentAtt(s.id);
      return page(letterhead() + title("Academic transcript", E(ex.name)) +
        '<div class="ms-head"><div class="kvp"><span>Name</span><b>' + E(s.name) + "</b><span>Student ID</span><b>" + E(s.id) + "</b><span>Father</span><b>" + E(s.father) + "</b><span>Mother</span><b>" + E(s.mother) + "</b><span>Class</span><b>" + E(DB.clsLabel(s.classId)) + "</b><span>Section / Roll</span><b>" + E(DB.section(s.sectionId).name) + " / " + s.roll + "</b><span>Date of birth</span><b>" + DB.fmtDate(s.dob) + "</b><span>Attendance</span><b>" + att.pct + "%</b></div>" +
        '<div class="gp-box"><span class="muted">GPA</span><b>' + (r.complete ? (r.pass ? r.gpa.toFixed(2) : "0.00") : "—") + "</b><span>" + (r.complete ? (r.pass ? "Grade " + r.grade + " · Passed" : "Failed") : "Incomplete") + "</span></div></div>" +
        '<table class="pt" style="margin-top:8px"><thead><tr><th style="width:28px">#</th><th>Subject</th><th class="num">Full marks</th><th class="num">Highest</th><th class="num">Obtained</th><th class="c">Grade</th><th class="num">Grade point</th></tr></thead><tbody>' +
        r.lines.map(function (l, i) { var C = DB.computeClass(ex.id, s.classId); return "<tr><td>" + (i + 1) + "</td><td>" + E(l.subject.name) + '</td><td class="num">' + l.subject.full + '</td><td class="num">' + C.highest[l.subject.id] + '</td><td class="num' + (l.fail ? " f" : "") + '">' + (l.absent ? "Absent" : l.mark === null ? "—" : l.mark) + '</td><td class="c' + (l.fail ? " f" : "") + '">' + E(l.grade) + '</td><td class="num">' + (l.gp === null ? "—" : l.gp.toFixed(2)) + "</td></tr>"; }).join("") +
        '</tbody><tfoot><tr><td colspan="2">Total</td><td class="num">' + r.full + '</td><td></td><td class="num">' + r.total + '</td><td class="c">' + E(r.grade) + '</td><td class="num">' + (r.complete && r.pass ? r.gpa.toFixed(2) : "0.00") + "</td></tr></tfoot></table>" +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px"><table class="pt"><tbody><tr><th>Position in section</th><td class="num">' + (r.complete ? r.posSection + " of " + r.sectionSize : "—") + "</td></tr><tr><th>Position in class</th><td class=\"num\">" + (r.complete ? r.posClass + " of " + r.classSize : "—") + "</td></tr><tr><th>Percentage</th><td class=\"num\">" + r.pct + "%</td></tr><tr><th>Failed subjects</th><td class=\"num\">" + r.fails + "</td></tr></tbody></table>" +
        '<table class="pt scale"><thead><tr><th>Marks %</th><th>Grade</th><th>GP</th></tr></thead><tbody>' + g.map(function (x, i) { var hi = i === 0 ? 100 : g[i - 1].min - 1; return "<tr><td>" + x.min + "–" + hi + "</td><td>" + E(x.grade) + "</td><td>" + x.gp.toFixed(2) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
        '<p class="muted" style="font-size:10.5px">A student must pass every subject. Failing any subject gives an overall F. Merit position is decided by pass, GPA and then total marks.</p>' +
        signs(["Class teacher" + (ct.name ? ": " + ct.name : ""), "Guardian", c.headTitle]) + printed());
    };
    document.title = "Marksheet " + (list.length === 1 ? list[0].id : "");
    doc.innerHTML = list.map(one).join("");
  }

  /* ---------- tabulation ---------- */
  function tabulation() {
    var ex = DB.exam(q.exam); if (!ex) return fail("Exam not found.");
    landscape();
    var C = DB.computeClass(ex.id, q.class), rows = C.rows.filter(function (r) { return !q.section || r.student.sectionId === q.section; }).sort(function (a, b) { return (a.student.sectionId < b.student.sectionId ? -1 : a.student.sectionId > b.student.sectionId ? 1 : 0) || a.student.roll - b.student.roll; });
    var pk = q.section ? "posSection" : "posClass", done = rows.filter(function (r) { return r.complete; }), pass = done.filter(function (r) { return r.pass; }).length;
    document.title = "Tabulation " + DB.clsLabel(q.class);
    doc.innerHTML = page(letterhead(true) + title("Tabulation sheet", E(ex.name) + " · " + E(q.section ? DB.secLabel(q.section) : DB.clsLabel(q.class))) +
      '<table class="pt tight"><thead><tr><th>Roll</th><th>Name</th>' + (q.section ? "" : "<th>Sec</th>") + C.subjects.map(function (s) { return '<th class="c">' + E(s.name.length > 12 ? s.name.replace(/ and /, " & ").slice(0, 14) : s.name) + "</th>"; }).join("") + '<th class="num">Total</th><th class="num">GPA</th><th class="c">Grade</th><th class="num">Pos.</th></tr></thead><tbody>' +
      rows.map(function (r) { return "<tr><td>" + r.student.roll + '</td><td style="white-space:nowrap">' + E(r.student.name) + "</td>" + (q.section ? "" : "<td>" + E(DB.section(r.student.sectionId).name) + "</td>") + r.lines.map(function (l) { return '<td class="c' + (l.fail ? " f" : "") + '">' + (l.absent ? "AB" : l.mark === null ? "—" : l.mark) + '<br><span class="muted">' + E(l.grade) + "</span></td>"; }).join("") + '<td class="num">' + r.total + '</td><td class="num">' + (r.complete ? r.gpa.toFixed(2) : "—") + '</td><td class="c' + (r.pass ? "" : " f") + '">' + E(r.grade || "—") + '</td><td class="num">' + (r.complete ? r[pk] : "—") + "</td></tr>"; }).join("") +
      "</tbody></table>" + '<p style="margin:8px 0 0"><b>Summary:</b> ' + done.length + " examinees · " + pass + " passed · " + (done.length - pass) + " failed · pass rate " + (done.length ? Math.round(pass * 1000 / done.length) / 10 : 0) + "% · GPA 5.00: " + done.filter(function (r) { return r.grade === "A+"; }).length + "</p>" +
      signs(["Class teacher", "Exam committee", c.headTitle]) + printed(), "land");
  }

  /* ---------- attendance register ---------- */
  function register() {
    landscape();
    var sec = q.section, k = q.month, days = Object.keys(DB.data.attendance).filter(function (d) { return d.slice(0, 7) === k && DB.data.attendance[d][sec]; }).sort();
    var studs = DB.students({ sectionId: sec });
    if (!days.length) return fail("No attendance saved for this class in that month.");
    document.title = "Attendance " + DB.secLabel(sec) + " " + k;
    doc.innerHTML = page(letterhead(true) + title("Attendance register", E(DB.secLabel(sec)) + " · " + DB.monthLabel(k, false, true)) +
      '<table class="pt tight"><thead><tr><th>Roll</th><th>Name</th>' + days.map(function (d) { return '<th class="c">' + +d.slice(8) + "</th>"; }).join("") + '<th class="num">P</th><th class="num">A</th><th class="num">%</th></tr></thead><tbody>' +
      studs.map(function (s) { var a = 0, cells = days.map(function (d) { var ab = DB.data.attendance[d][sec].a.indexOf(s.id) >= 0; if (ab) a++; return '<td class="c' + (ab ? " f" : "") + '">' + (ab ? "A" : "P") + "</td>"; }).join(""); return "<tr><td>" + s.roll + '</td><td style="white-space:nowrap">' + E(s.name) + "</td>" + cells + '<td class="num">' + (days.length - a) + '</td><td class="num">' + a + '</td><td class="num">' + Math.round((days.length - a) * 1000 / days.length) / 10 + "</td></tr>"; }).join("") +
      "</tbody></table>" + signs(["Class teacher", c.headTitle]) + printed(), "land");
  }

  /* ---------- dues ---------- */
  function dues() {
    var rows = DB.students({ classId: q.class || undefined, sectionId: q.section || undefined }).map(function (s) { return { s: s, d: DB.dues(s.id) }; }).filter(function (r) { return r.d.count >= (+q.min || 1); });
    var tot = DB.sum(rows, function (r) { return r.d.total; });
    document.title = "Due list";
    doc.innerHTML = page(letterhead() + title("Due list", (q.section ? E(DB.secLabel(q.section)) : q.class ? E(DB.clsLabel(q.class)) : "All classes") + " · up to " + DB.monthLabel(DB.today().slice(0, 7), false, true)) +
      '<table class="pt"><thead><tr><th>#</th><th>Student</th><th>Class</th><th class="num">Roll</th><th>Guardian phone</th><th>Months due</th><th class="num">Fees</th><th class="num">Fine</th><th class="num">Total</th></tr></thead><tbody>' +
      rows.map(function (r, i) { return "<tr><td>" + (i + 1) + "</td><td>" + E(r.s.name) + "<br><span class=\"muted\">" + E(r.s.id) + "</span></td><td>" + E(DB.secLabel(r.s.sectionId)) + '</td><td class="num">' + r.s.roll + "</td><td>" + E(r.s.guardianPhone) + "</td><td>" + r.d.months.map(function (m) { return DB.MON[+m.month.slice(5) - 1]; }).join(", ") + '</td><td class="num">' + M(r.d.amount) + '</td><td class="num">' + (r.d.fine ? M(r.d.fine) : "—") + '</td><td class="num"><b>' + M(r.d.total) + "</b></td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td colspan="6">' + rows.length + ' students</td><td class="num">' + M(DB.sum(rows, function (r) { return r.d.amount; })) + '</td><td class="num">' + M(DB.sum(rows, function (r) { return r.d.fine; })) + '</td><td class="num">' + M(tot) + "</td></tr></tfoot></table>" + signs(["Accountant", c.headTitle]) + printed());
  }

  /* ---------- collection ---------- */
  function collection() {
    var list = DB.payments(q.from, q.to).sort(function (a, b) { return (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) || (a.time < b.time ? -1 : 1); });
    var tot = DB.sum(list, function (p) { return p.total; }), byM = {}, byH = {};
    list.forEach(function (p) { byM[p.method] = (byM[p.method] || 0) + p.total; p.items.forEach(function (it) { byH[it.head] = (byH[it.head] || 0) + it.amount; }); if (p.fine) byH.fine = (byH.fine || 0) + p.fine; });
    var label = q.from === q.to ? DB.fmtDate(q.from) : DB.monthLabel(q.month || q.from.slice(0, 7), false, true);
    document.title = "Collection " + label;
    var summary = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:12px"><table class="pt"><thead><tr><th>Fee head</th><th class="num">Amount</th></tr></thead><tbody>' + Object.keys(byH).map(function (h) { return "<tr><td>" + E(h === "fine" ? "Late fine" : headName(h)) + '</td><td class="num">' + M(byH[h]) + "</td></tr>"; }).join("") + '</tbody></table><table class="pt"><thead><tr><th>Method</th><th class="num">Amount</th></tr></thead><tbody>' + Object.keys(byM).map(function (h) { return "<tr><td>" + E(h) + '</td><td class="num">' + M(byM[h]) + "</td></tr>"; }).join("") + '</tbody><tfoot><tr><td>Total</td><td class="num">' + M(tot) + "</td></tr></tfoot></table></div>";
    var detail = q.from === q.to ? '<table class="pt"><thead><tr><th>Receipt</th><th>Time</th><th>Student</th><th>Class</th><th>Details</th><th>Method</th><th class="num">Amount</th></tr></thead><tbody>' + list.map(function (p) { var s = DB.student(p.studentId) || {}; return "<tr><td>" + E(p.id) + "</td><td>" + E(p.time) + "</td><td>" + E(s.name) + "</td><td>" + E(s.sectionId ? DB.secLabel(s.sectionId) : "") + "</td><td>" + E(DB.itemsSummary(p.items).join("; ")) + "</td><td>" + E(p.method) + '</td><td class="num">' + M(p.total) + "</td></tr>"; }).join("") + '</tbody><tfoot><tr><td colspan="6">' + list.length + ' receipts</td><td class="num">' + M(tot) + "</td></tr></tfoot></table>"
      : (function () { var days = {}; list.forEach(function (p) { (days[p.date] = days[p.date] || { n: 0, t: 0 }); days[p.date].n++; days[p.date].t += p.total; }); return '<table class="pt"><thead><tr><th>Date</th><th class="num">Receipts</th><th class="num">Amount</th></tr></thead><tbody>' + Object.keys(days).sort().map(function (d) { return "<tr><td>" + DB.fmtDate(d) + '</td><td class="num">' + days[d].n + '</td><td class="num">' + M(days[d].t) + "</td></tr>"; }).join("") + '</tbody><tfoot><tr><td>Total</td><td class="num">' + list.length + '</td><td class="num">' + M(tot) + "</td></tr></tfoot></table>"; })();
    doc.innerHTML = page(letterhead() + title(q.from === q.to ? "Daily collection report" : "Monthly collection report", label) + summary + detail + signs(["Accountant", c.headTitle]) + printed());
  }

  /* ---------- salary sheet ---------- */
  function salary() {
    var rec = DB.data.salaries[q.month]; if (!rec) return fail("No salary sheet for this month.");
    var ids = Object.keys(rec).sort(), t = { b: 0, a: 0, d: 0 };
    document.title = "Salary " + q.month;
    doc.innerHTML = page(letterhead() + title("Salary sheet", DB.monthLabel(q.month, false, true)) +
      '<table class="pt"><thead><tr><th>#</th><th>Name</th><th>Designation</th><th class="num">Basic</th><th class="num">Allowance</th><th class="num">Deduction</th><th class="num">Net pay</th><th>Signature</th></tr></thead><tbody>' +
      ids.map(function (id, i) { var x = rec[id], tc = DB.teacher(id) || {}; t.b += x.basic; t.a += x.allowance; t.d += x.deduction; return "<tr><td>" + (i + 1) + "</td><td>" + E(tc.name) + '<br><span class="muted">' + E(id) + "</span></td><td>" + E(tc.designation) + '</td><td class="num">' + M(x.basic) + '</td><td class="num">' + M(x.allowance) + '</td><td class="num">' + (x.deduction ? M(x.deduction) : "—") + '</td><td class="num"><b>' + M(x.basic + x.allowance - x.deduction) + '</b></td><td style="width:90px"></td></tr>'; }).join("") +
      '</tbody><tfoot><tr><td colspan="3">Total</td><td class="num">' + M(t.b) + '</td><td class="num">' + M(t.a) + '</td><td class="num">' + M(t.d) + '</td><td class="num">' + M(t.b + t.a - t.d) + "</td><td></td></tr></tfoot></table>" +
      "<p>In words: <i>" + words(t.b + t.a - t.d) + " Taka only</i></p>" + signs(["Accountant", c.headTitle, "President, governing body"]) + printed());
  }

  /* ---------- cash book ---------- */
  function cashbook() {
    var cb = DB.cashbook(q.month);
    document.title = "Cash book " + q.month;
    doc.innerHTML = page(letterhead() + title("Cash book", DB.monthLabel(q.month, false, true)) +
      '<table class="pt"><thead><tr><th>Date</th><th>Head</th><th>Details</th><th class="num">Received</th><th class="num">Paid</th><th class="num">Balance</th></tr></thead><tbody><tr><td colspan="5"><b>Opening balance</b></td><td class="num"><b>' + M(cb.opening) + "</b></td></tr>" +
      cb.rows.map(function (r) { return "<tr><td>" + DB.fmtDate(r.date) + "</td><td>" + E(r.head) + '</td><td class="muted">' + E(r.note) + '</td><td class="num">' + (r.inc ? M(r.inc) : "") + '</td><td class="num">' + (r.exp ? M(r.exp) : "") + '</td><td class="num">' + M(r.bal) + "</td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td colspan="3">Total · closing balance</td><td class="num">' + M(cb.inc) + '</td><td class="num">' + M(cb.exp) + '</td><td class="num">' + M(cb.closing) + "</td></tr></tfoot></table>" + signs(["Accountant", c.headTitle]) + printed());
  }

  /* ---------- question paper ---------- */
  function qpaper() {
    var p = (DB.data.papers || []).filter(function (x) { return x.id === q.id; })[0]; if (!p) return fail("Question paper not found. Build it again.");
    var qs = p.q.map(function (id) { return DB.get("qbank", id); }).filter(Boolean), sub = DB.subject(p.subjectId) || {};
    var mk = function (x) { return x.marks || (x.type === "cq" ? 10 : 1); }, total = DB.sum(qs, mk);
    var L = ["ক", "খ", "গ", "ঘ"], cq = qs.filter(function (x) { return x.type === "cq"; }), sh = qs.filter(function (x) { return x.type === "short"; }), mc = qs.filter(function (x) { return x.type === "mcq"; });
    var partMarks = [1, 2, 3, 4];
    var sec = function (t, list, sum) { return list.length ? '<div class="sec">' + t + " — " + sum + " marks</div>" : ""; };
    document.title = "Question paper " + sub.name;
    doc.innerHTML = page('<div class="qp">' + letterhead(true) + "<h2>" + E(p.title) + '</h2><div class="meta"><span>Class: ' + E(DB.clsLabel(p.classId)) + "</span><span>Subject: " + E(sub.name) + "</span><span>Time: " + E(p.time) + "</span><span>Full marks: " + total + "</span></div>" +
      '<p class="muted" style="margin:0 0 6px;font-size:11px">The figures in the right margin show full marks. Answer all questions.' + (p.date ? " Date: " + DB.fmtDate(p.date) + "." : "") + "</p>" +
      sec("Creative questions", cq, DB.sum(cq, mk)) + (cq.length ? '<ol class="qs">' + cq.map(function (x) { return "<li><div>" + E(x.stem) + '</div><ul class="parts">' + (x.parts || []).map(function (pt, i) { return "<li><span>" + L[i] + ". " + E(pt) + '</span><span class="mk">' + partMarks[i] + "</span></li>"; }).join("") + "</ul></li>"; }).join("") + "</ol>" : "") +
      sec("Short questions", sh, DB.sum(sh, mk)) + (sh.length ? '<ol class="qs" start="' + (cq.length + 1) + '">' + sh.map(function (x) { return '<li><div style="display:flex;justify-content:space-between;gap:10px"><span>' + E(x.text) + '</span><span class="mk">' + mk(x) + "</span></div></li>"; }).join("") + "</ol>" : "") +
      sec("Multiple choice questions", mc, DB.sum(mc, mk)) + (mc.length ? '<ol class="qs">' + mc.map(function (x) { return "<li><div>" + E(x.text) + '</div><div class="opts">' + x.options.map(function (o, i) { return "<span>" + L[i] + ") " + E(o) + "</span>"; }).join("") + "</div></li>"; }).join("") + "</ol>" : "") +
      "</div>");
    document.getElementById("tbNote").textContent = qs.length + " questions · full marks " + total;
  }

  /* ---------- routines ---------- */
  function routine() {
    landscape();
    var days = DB.data.routineDays || ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"], full = { Sat: "Saturday", Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday" };
    var per = DB.data.periods, br = DB.data.breakAfter;
    var head = "<tr><th>Day</th>" + per.map(function (p, i) { return (i === br ? '<th class="brk">Break</th>' : "") + "<th>" + (i + 1) + "<br><small>" + p[0] + "–" + p[1] + "</small></th>"; }).join("") + "</tr>";
    var body = days.map(function (d) {
      return "<tr><td><b>" + full[d] + "</b></td>" + per.map(function (_, i) {
        var b = i === br ? '<td class="brk"></td>' : "";
        if (q.section) { var cell = ((DB.data.routine[q.section] || {})[d] || [])[i]; return b + "<td>" + (cell ? "<b>" + E((DB.subject(cell.s) || {}).name) + "</b><small>" + E((DB.teacher(cell.t) || {}).name || "") + "</small>" : "—") + "</td>"; }
        var hits = Object.keys(DB.data.routine).filter(function (sid) { var x = (DB.data.routine[sid][d] || [])[i]; return x && x.t === q.teacher; });
        return b + "<td>" + (hits.length ? hits.map(function (sid) { return "<b>" + E(DB.secLabel(sid)) + "</b><small>" + E((DB.subject(DB.data.routine[sid][d][i].s) || {}).name) + "</small>"; }).join("") : "—") + "</td>";
      }).join("") + "</tr>";
    }).join("");
    var who = q.section ? DB.secLabel(q.section) + " · Room " + DB.section(q.section).room : (DB.teacher(q.teacher) || {}).name;
    document.title = "Routine " + who;
    doc.innerHTML = page(letterhead(true) + title("Class routine", E(who) + " · Session " + DB.currentSession().id) + '<table class="pt routine-t"><thead>' + head + "</thead><tbody>" + body + "</tbody></table>" + signs([c.headTitle]) + printed(), "land");
  }
  function examroutine() {
    var ex = DB.exam(q.exam); if (!ex) return fail("Exam not found.");
    var list = DB.data.examRoutine.filter(function (r) { return r.examId === ex.id && (!q.class || r.classId === q.class); }).sort(function (a, b) { return (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) || (+a.classId.slice(1) - +b.classId.slice(1)); });
    document.title = "Exam routine";
    doc.innerHTML = page(letterhead() + title("Exam routine", E(ex.name) + (q.class ? " · " + E(DB.clsLabel(q.class)) : "")) +
      '<table class="pt"><thead><tr><th>Date</th><th>Day</th><th>Class</th><th>Subject</th><th>Time</th><th>Room</th></tr></thead><tbody>' +
      list.map(function (r) { return "<tr><td>" + DB.fmtDate(r.date) + "</td><td>" + DB.DAY[DB.parse(r.date).getDay()] + "</td><td>" + E(DB.clsLabel(r.classId)) + "</td><td>" + E((DB.subject(r.subjectId) || {}).name) + "</td><td>" + E(r.start + "–" + r.end) + "</td><td>" + E(r.room || "") + "</td></tr>"; }).join("") +
      '</tbody></table><ol style="font-size:11px;color:var(--muted);margin-top:12px;padding-left:18px"><li>Students must bring their admit card.</li><li>Students must be seated 15 minutes before the exam starts.</li></ol>' + signs([c.headTitle]) + printed());
  }

  // scale A4 pages down to fit small screens (print is unaffected)
  function fit() { var pg = doc.querySelector(".page"); if (!pg) return; doc.style.zoom = ""; var w = pg.offsetWidth + 20; doc.style.zoom = window.innerWidth < w ? String(Math.max(0.3, (window.innerWidth - 4) / w)) : ""; }
  var TYPES = { receipt: receipt, ledger: ledger, idcards: idcards, admit: admit, testimonial: function () { cert("testimonial"); }, tc: function () { cert("tc"); }, marksheet: marksheet, tabulation: tabulation, register: register, dues: dues, collection: collection, salary: salary, cashbook: cashbook, qpaper: qpaper, routine: routine, examroutine: examroutine };
  var FAMILY_OK = { receipt: 1, ledger: 1, marksheet: 1 };

  document.addEventListener("DOMContentLoaded", function () {
    doc = document.getElementById("doc");
    DB.applyTheme(); c = DB.cfg(); user = DB.session();
    document.body.setAttribute("data-type", c.isMadrasa ? "madrasa" : "school");
    if (!user) { doc.innerHTML = '<div class="err"><h2>Please log in</h2><p>Log in to the portal to print documents.</p><p><a href="index.html">Go to login</a></p></div>'; return; }
    var fn = TYPES[q.type];
    if (!fn) return fail("Unknown document.");
    if ((user.role === "student" || user.role === "guardian") && !FAMILY_OK[q.type]) return fail("This document is printed by the office.");
    try { fn(); } catch (e) { console.error(e); fail("Could not prepare this document."); }
    fit(); window.addEventListener("resize", fit);
    window.addEventListener("beforeprint", function () { doc.style.zoom = ""; });
    window.addEventListener("afterprint", fit);
    if (q.auto) setTimeout(function () { window.print(); }, 400);
  });
})();
