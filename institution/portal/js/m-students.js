/* Students: list, profile, add/edit, documents, admission applications */
(function () {
  "use strict";
  var E = UI.esc, I = UI.icon, M = DB.money;
  var RELIGIONS = ["Islam", "Hinduism", "Buddhism", "Christianity", "Other"];
  var BLOOD = ["", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

  function dueBadge(s) { var d = DB.dues(s.id), od = d.months.filter(function (m) { return m.overdue; }); return od.length ? '<span class="badge bad">' + od.length + " mo · " + M(DB.sum(od, function (m) { return m.due; })) + "</span>" : '<span class="badge good">Clear</span>'; }

  /* ---------- list ---------- */
  App.route("students", {
    title: "Students", roles: ["admin", "accountant", "teacher"],
    render: function (el, q) {
      var canEdit = App.can("admin");
      var cls = q.class || "", sec = q.section || "", status = q.status || "active";
      var list = DB.students({ classId: cls, sectionId: sec, q: q.q, status: status, all: true });
      var pg = UI.paginate(list, +q.page || 1, 25);
      el.innerHTML =
        '<div class="page-head"><div><h2>Students</h2><p>' + DB.students().length + " active students in " + DB.sections().length + " sections</p></div>" +
        '<div class="actions">' + (sec ? '<button class="btn" data-print="idcards">' + I("id-card") + 'ID cards</button><button class="btn" data-print="admit">' + I("ticket") + "Admit cards</button>" : "") +
        '<button class="btn" id="exp">' + I("download") + "Export CSV</button>" + (canEdit ? '<button class="btn btn-p" id="addSt">' + I("user-plus") + "Add student</button>" : "") + "</div></div>" +
        '<div class="card"><div class="card-h"><div class="filters">' +
          '<label class="search-wrap">' + I("search") + '<input class="input" id="q" type="search" placeholder="Name, ID, roll or phone" value="' + E(q.q || "") + '" aria-label="Search students"></label>' +
          '<select class="input" id="fc" aria-label="Class">' + UI.classOpts(cls, "All classes") + "</select>" +
          '<select class="input" id="fs" aria-label="Section"' + (cls ? "" : " disabled") + ">" + UI.sectionOpts(cls, sec, "All sections") + "</select>" +
          '<select class="input" id="fst" aria-label="Status">' + UI.options([["active", "Active"], ["passed", "Passed out (Class 10)"], ["left", "Left / transferred"]], status) + "</select>" +
        "</div></div>" +
        (list.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th>Student</th><th>Class</th><th class="num">Roll</th><th>Guardian</th><th>Fees</th><th></th></tr></thead><tbody>' +
          pg.rows.map(function (s) {
            return '<tr class="row-link" data-id="' + s.id + '"><td class="lead"><div class="person">' + UI.avatar(s.name, s.photo) + "<div><b>" + E(s.name) + '</b><small>ID ' + s.id + " · " + (s.gender === "F" ? "Girl" : "Boy") + (s.discount ? " · " + E(s.discount === "sibling" ? "Sibling" : s.discount === "poor" ? "Poor fund" : "Scholarship") : "") + '</small></div></div></td><td data-l="Class">' + E(DB.secLabel(s.sectionId)) + '</td><td data-l="Roll" class="num">' + s.roll + '</td><td data-l="Guardian">' + E(s.guardianName) + '<br><span class="small muted">' + E(s.guardianPhone) + '</span></td><td data-l="Fees">' + (s.status === "active" ? dueBadge(s) : '<span class="badge">' + E(s.status === "left" ? "Left" : s.status) + "</span>") + '</td><td class="right"><a class="btn btn-xs" href="#/student/' + s.id + '">Open</a></td></tr>';
          }).join("") + "</tbody></table></div>" + UI.pager(pg) : UI.empty("No students match these filters.", "users")) +
        "</div>";
      var t;
      UI.$("#q", el).addEventListener("input", function () { var v = this.value; clearTimeout(t); t = setTimeout(function () { App.setQuery({ q: v, page: "" }, true); App.rerender(); var i = UI.$("#q"); i.focus(); i.setSelectionRange(v.length, v.length); }, 250); });
      UI.$("#fc", el).addEventListener("change", function () { App.setQuery({ class: this.value, section: "", page: "" }); });
      UI.$("#fs", el).addEventListener("change", function () { App.setQuery({ section: this.value, page: "" }); });
      UI.$("#fst", el).addEventListener("change", function () { App.setQuery({ status: this.value, page: "" }); });
      el.addEventListener("click", function (e) {
        var pb = e.target.closest("[data-page]"); if (pb) { App.setQuery({ page: pb.getAttribute("data-page") }); return; }
        var pr = e.target.closest("[data-print]"); if (pr) { if (pr.getAttribute("data-print") === "admit") pickExam(function (ex) { UI.openPrint("admit", { section: sec, exam: ex }); }); else UI.openPrint("idcards", { section: sec }); return; }
        var r = e.target.closest("tr[data-id]"); if (r && !e.target.closest("a,button")) App.go("student/" + r.getAttribute("data-id"));
      });
      UI.$("#exp", el).addEventListener("click", function () {
        UI.csv("students" + (sec ? "-" + sec : cls ? "-" + cls : "") + ".csv", [["Student ID", "Name", "Name (Bangla)", "Class", "Section", "Roll", "Gender", "Date of birth", "Blood group", "Father", "Mother", "Guardian", "Guardian phone", "Address", "Admission date", "Status"]].concat(list.map(function (s) { var c = DB.cls(s.classId); return [s.id, s.name, s.nameBn, c.name, DB.section(s.sectionId).name, s.roll, s.gender, s.dob, s.blood, s.father, s.mother, s.guardianName, s.guardianPhone, s.address, s.admissionDate, s.status]; })));
      });
      var ab = UI.$("#addSt", el); if (ab) ab.addEventListener("click", function () { studentForm(null, { classId: cls, sectionId: sec }); });
      if (q.add && canEdit) { App.setQuery({ add: "" }, true); studentForm(null, {}); }
    }
  });

  function pickExam(cb) {
    var m = UI.modal({ title: "Choose exam", body: UI.field("Exam", '<select class="input" id="pe">' + UI.examOpts(DB.list("exams").slice(-1)[0].id) + "</select>"), foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="peOk">' + I("print") + "Print</button>" });
    m.el.querySelector("#peOk").addEventListener("click", function () { var v = m.el.querySelector("#pe").value; m.close(); cb(v); });
  }
  App.pickExam = pickExam;

  /* ---------- add / edit form ---------- */
  function studentForm(s, preset) {
    var isNew = !s; s = s || Object.assign({ gender: "M", religion: "Islam", guardianRelation: "Father", admissionDate: DB.today() }, preset || {});
    var classId = s.classId || "c1";
    var photo = s.photo || null;
    var body = '<form id="stForm" novalidate>' +
      '<div class="profile-head" style="margin-bottom:16px"><span id="phPrev">' + UI.avatar(s.name || "New", photo, "lg") + '</span><div><label class="btn btn-sm">' + I("camera") + 'Upload photo<input type="file" accept="image/*" id="ph" hidden></label> ' + (photo ? '<button type="button" class="btn btn-sm btn-bad" id="phDel">Remove</button>' : "") + '<p class="small muted" style="margin:6px 0 0">A square passport photo works best.</p></div></div>' +
      '<div class="form cols-2">' +
        UI.field("Full name (English)", '<input class="input" name="name" required value="' + E(s.name) + '">', { req: 1 }) +
        UI.field("Full name (Bangla)", '<input class="input bnf" name="nameBn" value="' + E(s.nameBn) + '">') +
        UI.field("Class", '<select class="input" name="classId" id="fClass" required>' + UI.classOpts(classId) + "</select>", { req: 1 }) +
        UI.field("Section", '<select class="input" name="sectionId" id="fSec" required>' + UI.sectionOpts(classId, s.sectionId) + "</select>", { req: 1 }) +
        UI.field("Roll", '<input class="input" name="roll" type="number" min="1" max="200" value="' + E(s.roll || "") + '">', { hint: isNew ? "Leave empty to give the next roll number" : "", err: "Enter a roll between 1 and 200." }) +
        UI.field("Gender", '<select class="input" name="gender">' + UI.options([["M", "Boy"], ["F", "Girl"]], s.gender) + "</select>") +
        UI.field("Date of birth", '<input class="input" type="date" name="dob" required value="' + E(s.dob) + '">', { req: 1 }) +
        UI.field("Blood group", '<select class="input" name="blood">' + UI.options(BLOOD.map(function (b) { return [b, b || "Not known"]; }), s.blood) + "</select>") +
        UI.field("Religion", '<select class="input" name="religion">' + UI.options(RELIGIONS.map(function (r) { return [r, r]; }), s.religion) + "</select>") +
        UI.field("Admission date", '<input class="input" type="date" name="admissionDate" value="' + E(s.admissionDate) + '">') +
        UI.field("Father's name", '<input class="input" name="father" required value="' + E(s.father) + '">', { req: 1 }) +
        UI.field("Mother's name", '<input class="input" name="mother" required value="' + E(s.mother) + '">', { req: 1 }) +
        UI.field("Guardian's name", '<input class="input" name="guardianName" value="' + E(s.guardianName) + '">', { hint: "Leave empty if the father is the guardian" }) +
        UI.field("Relation", '<select class="input" name="guardianRelation">' + UI.options(["Father", "Mother", "Brother", "Sister", "Uncle", "Aunt", "Grandparent", "Other"].map(function (r) { return [r, r]; }), s.guardianRelation) + "</select>") +
        UI.field("Guardian's mobile", '<input class="input" name="guardianPhone" inputmode="tel" data-phone required value="' + E(s.guardianPhone) + '" placeholder="01XXXXXXXXX">', { req: 1, err: "Enter a valid Bangladeshi mobile number.", hint: "Used for SMS and the guardian portal login" }) +
        UI.field("Fee discount", '<select class="input" name="discount">' + UI.options([["", "None"]].concat(DB.data.discounts.map(function (d) { return [d.id, d.name + " (" + d.pct + "%)"]; })), s.discount || "") + "</select>") +
        UI.field("Address", '<textarea class="input" name="address" rows="2" required>' + E(s.address) + "</textarea>", { req: 1, cls: "full" }) +
        '<div class="field full"><label class="check"><input type="checkbox" name="transport"' + (s.transport ? " checked" : "") + "> Uses school transport (" + M((DB.data.fees[classId] || {}).transport) + "/month)</label></div>" +
      "</div></form>";
    var m = UI.modal({ title: isNew ? "Add student" : "Edit " + s.name, wide: true, body: body, foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="stSave">' + I("check") + (isNew ? "Add student" : "Save changes") + "</button>" });
    var f = m.el.querySelector("#stForm");
    f.querySelector("#fClass").addEventListener("change", function () { f.querySelector("#fSec").innerHTML = UI.sectionOpts(this.value); });
    f.addEventListener("change", function (e) {
      if (e.target.id !== "ph") return;
      UI.resizePhoto(e.target.files[0], 240).then(function (d) { photo = d; f.querySelector("#phPrev").innerHTML = UI.avatar("", d, "lg"); }).catch(function (er) { UI.toast(er.message, "error"); });
    });
    var del = f.querySelector("#phDel"); if (del) del.addEventListener("click", function () { photo = null; f.querySelector("#phPrev").innerHTML = UI.avatar(s.name, null, "lg"); del.remove(); });
    m.el.querySelector("#stSave").addEventListener("click", function () {
      if (!UI.validate(f)) return;
      var d = UI.formData(f);
      d.roll = d.roll ? +d.roll : 0; d.guardianPhone = d.guardianPhone.replace(/[\s-]/g, "").replace(/^\+?88/, "");
      if (!d.guardianName) { d.guardianName = d.father; d.guardianRelation = "Father"; }
      d.discount = d.discount || null; d.photo = photo;
      if (d.roll) { var clash = DB.students({ sectionId: d.sectionId }).filter(function (x) { return x.roll === d.roll && x.id !== s.id; })[0]; if (clash) { UI.toast("Roll " + d.roll + " is already given to " + clash.name + ".", "error"); return; } }
      if (isNew) { var st = DB.addStudent(d); m.close(); UI.toast("Student added. ID " + st.id + ", roll " + st.roll + "."); App.go("student/" + st.id); }
      else { if (!d.roll) delete d.roll; DB.updateStudent(s.id, d); m.close(); UI.toast("Changes saved."); App.rerender(); }
    });
  }
  App.studentForm = studentForm;

  /* ---------- profile ---------- */
  App.route("student", {
    title: "Student profile", roles: ["admin", "accountant", "teacher"], parent: "students",
    render: function (el, q, id) {
      var s = DB.student(id);
      if (!s) { el.innerHTML = UI.empty("We couldn't find that student.", "user"); return; }
      var tab = q.tab || "profile", canEdit = App.can("admin"), canFee = App.can("admin", "accountant");
      var a = DB.studentAtt(s.id), d = DB.dues(s.id);
      el.innerHTML =
        '<p style="margin:0 0 12px"><a class="link small" href="#/students?class=' + s.classId + "&section=" + s.sectionId + '">' + I("chev-left") + " Back to " + E(DB.secLabel(s.sectionId)) + "</a></p>" +
        '<div class="card"><div class="card-b"><div class="profile-head">' + UI.avatar(s.name, s.photo, "lg") + '<div style="flex:1;min-width:200px"><h2>' + E(s.name) + ' <span class="bnf muted" style="font-weight:500;font-size:16px">' + E(s.nameBn || "") + "</span></h2>" +
          '<div class="tags"><span class="badge info">ID ' + s.id + '</span><span class="badge">' + E(DB.secLabel(s.sectionId)) + '</span><span class="badge">Roll ' + s.roll + "</span>" + (s.status !== "active" ? '<span class="badge bad">' + (s.status === "left" ? "Left" : E(s.status)) + "</span>" : "") + (s.blood ? '<span class="badge">' + I("heart") + E(s.blood) + "</span>" : "") + "</div></div>" +
          '<div class="actions">' + (canFee && s.status === "active" ? '<a class="btn btn-p" href="#/fees?student=' + s.id + '">' + I("money") + "Collect fee</a>" : "") + (canEdit ? '<button class="btn" id="edit">' + I("edit") + "Edit</button>" : "") + "</div></div>" +
          '<div class="stats" style="margin-top:16px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' +
            '<div class="card stat"><span class="lbl">Attendance</span><span class="val">' + a.pct + '%</span><span class="sub">' + a.absent + " absent of " + a.days + " days</span></div>" +
            '<div class="card stat"><span class="lbl">Fees due</span><span class="val" style="color:' + (d.overdueCount ? "var(--bad)" : "var(--good)") + '">' + M(d.amount) + '</span><span class="sub">' + (d.count ? d.count + " month(s)" + (d.fine ? " + " + M(d.fine) + " fine" : "") : "All paid") + "</span></div>" +
            '<div class="card stat"><span class="lbl">Guardian</span><span class="val" style="font-size:16px">' + E(s.guardianName) + '</span><span class="sub"><a href="tel:' + E(s.guardianPhone) + '">' + E(s.guardianPhone) + "</a> · " + E(s.guardianRelation) + "</span></div>" +
          "</div></div></div>" +
        '<div class="tabs" style="margin-top:16px">' + [["profile", "Profile"], ["fees", "Fees & ledger"], ["attendance", "Attendance"], ["results", "Results"], ["documents", "Documents"]].map(function (t) { return '<a href="#/student/' + s.id + "?tab=" + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + "</div>" +
        '<div id="tabBody"></div>';
      var body = UI.$("#tabBody", el);
      if (tab === "profile") body.innerHTML = profileTab(s);
      else if (tab === "fees") feesTab(body, s);
      else if (tab === "attendance") attTab(body, s);
      else if (tab === "results") resultsTab(body, s);
      else docsTab(body, s);
      var eb = UI.$("#edit", el); if (eb) eb.addEventListener("click", function () { studentForm(s); });
    }
  });

  function profileTab(s) {
    var c = DB.cls(s.classId), sec = DB.section(s.sectionId), ct = DB.teacher(sec.teacherId);
    var sib = DB.students({ phone: s.guardianPhone }).filter(function (x) { return x.id !== s.id; });
    return '<div class="grid g2"><div class="card"><div class="card-h"><h3>Personal</h3></div><div class="card-b"><dl class="kv">' +
      "<dt>Name (Bangla)</dt><dd class='bnf'>" + E(s.nameBn || "—") + "</dd><dt>Gender</dt><dd>" + (s.gender === "F" ? "Female" : "Male") + "</dd><dt>Date of birth</dt><dd>" + DB.fmtDate(s.dob) + "</dd><dt>Blood group</dt><dd>" + E(s.blood || "—") + "</dd><dt>Religion</dt><dd>" + E(s.religion) + "</dd><dt>Address</dt><dd>" + E(s.address) + "</dd>" +
      "</dl></div></div>" +
      '<div class="card"><div class="card-h"><h3>Academic & family</h3></div><div class="card-b"><dl class="kv">' +
      "<dt>Class</dt><dd>" + E(c.name) + ", Section " + E(sec.name) + ", Roll " + s.roll + "</dd><dt>Class teacher</dt><dd>" + E(ct ? ct.name : "—") + "</dd><dt>Admitted on</dt><dd>" + DB.fmtDate(s.admissionDate) + "</dd><dt>Father</dt><dd>" + E(s.father) + "</dd><dt>Mother</dt><dd>" + E(s.mother) + "</dd><dt>Guardian</dt><dd>" + E(s.guardianName) + " (" + E(s.guardianRelation) + ")<br>" + E(s.guardianPhone) + "</dd>" +
      "<dt>Fee discount</dt><dd>" + (s.discount ? E((DB.data.discounts.filter(function (x) { return x.id === s.discount; })[0] || {}).name) + " (" + DB.discountPct(s) + "% of tuition)" : "None") + "</dd><dt>Transport</dt><dd>" + (s.transport ? "Uses school transport" : "No") + "</dd>" +
      (sib.length ? "<dt>Siblings here</dt><dd>" + sib.map(function (x) { return '<a href="#/student/' + x.id + '">' + E(x.name) + "</a> (" + E(DB.secLabel(x.sectionId)) + ")"; }).join("<br>") + "</dd>" : "") +
      "</dl></div></div></div>";
  }

  function feesTab(body, s) {
    var inv = DB.invoices(s.id), led = DB.ledger(s.id), L = DB.FEE_LABEL;
    body.innerHTML = '<div class="grid g2"><div class="card"><div class="card-h"><h3>Monthly invoices ' + E(DB.currentSession().name) + '</h3><button class="btn btn-sm" id="pLed">' + I("print") + 'Print ledger</button></div><div class="table-wrap"><table class="t stack"><thead><tr><th>Month</th><th>Items</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>' +
      inv.map(function (i) { return '<tr><td data-l="Month" class="lead"><b>' + DB.monthLabel(i.month, false, true) + '</b></td><td data-l="Items" class="small">' + i.items.map(function (x) { return E(x.label || L[x.head]) + " " + M(x.amount); }).join("<br>") + '</td><td data-l="Amount" class="num">' + M(i.total) + (i.paid && i.due ? '<br><span class="small muted">paid ' + M(i.paid) + "</span>" : "") + '</td><td data-l="Status">' + ({ paid: '<span class="badge good">Paid</span>', due: '<span class="badge ' + (i.overdue ? "bad" : "warn") + '">' + (i.overdue ? "Overdue" : "Due " + DB.fmtDate(i.dueDate).slice(0, 6)) + "</span>", partial: '<span class="badge warn">Part paid</span>', upcoming: '<span class="badge">Upcoming</span>' })[i.status] + "</td></tr>"; }).join("") +
      '</tbody></table></div></div><div class="card"><div class="card-h"><h3>Payment history</h3></div>' +
      (led.length ? '<div class="table-wrap"><table class="t"><tbody>' + led.map(function (p) { return "<tr><td><b class='mono'>" + p.id + '</b><br><span class="small muted">' + DB.fmtDate(p.date) + " · " + E(p.method) + (p.txn ? " · " + E(p.txn) : "") + '</span></td><td class="small">' + summarizeItems(p.items) + '</td><td class="num"><b>' + M(p.total) + '</b><br><button class="link small" data-receipt="' + p.id + '">Receipt</button></td></tr>'; }).join("") + "</tbody></table></div>" : UI.empty("No payments yet.", "receipt")) +
      "</div></div>";
    body.addEventListener("click", function (e) { var b = e.target.closest("[data-receipt]"); if (b) UI.openPrint("receipt", { id: b.getAttribute("data-receipt") }); });
    UI.$("#pLed", body).addEventListener("click", function () { UI.openPrint("ledger", { student: s.id }); });
  }
  function summarizeItems(items) {
    var by = {}; items.forEach(function (it) { (by[it.head] = by[it.head] || []).push(it.month); });
    return Object.keys(by).map(function (h) { var ms = by[h].map(function (m) { return DB.MON[+m.slice(5) - 1]; }); return E(DB.FEE_LABEL[h] || h) + (h === "tuition" || h === "transport" ? " (" + ms.join(", ") + ")" : ""); }).join("<br>");
  }
  App.summarizeItems = summarizeItems;

  function attTab(body, s) {
    var y = DB.currentSession().id, rows = [], a = DB.studentAtt(s.id);
    for (var m = 1; m <= +DB.today().slice(5, 7); m++) { var k = y + "-" + DB.pad(m), r = DB.studentAtt(s.id, k + "-01", k + "-31"); if (r.days) rows.push([k, r]); }
    body.innerHTML = '<div class="card"><div class="card-h"><h3>Attendance ' + y + '</h3><span class="small muted">' + a.present + " present · " + a.absent + " absent · " + a.pct + '%</span></div><div class="table-wrap"><table class="t"><thead><tr><th>Month</th><th class="num">Days</th><th class="num">Present</th><th class="num">Absent</th><th style="width:30%">Rate</th><th>Absent on</th></tr></thead><tbody>' +
      rows.map(function (x) { var r = x[1]; return "<tr><td><b>" + DB.monthLabel(x[0], false, true) + '</b></td><td class="num">' + r.days + '</td><td class="num">' + r.present + '</td><td class="num">' + r.absent + "</td><td>" + UI.meter(r.pct) + '<span class="small muted">' + r.pct + '%</span></td><td class="small muted">' + r.absentDates.map(function (d) { return +d.slice(8); }).join(", ") + "</td></tr>"; }).join("") +
      "</tbody></table></div></div>";
  }

  function resultsTab(body, s) {
    var exs = DB.list("exams").filter(function (e) { return DB.data.marks[e.id]; });
    if (!exs.length) { body.innerHTML = UI.empty("No exam results yet.", "award"); return; }
    body.innerHTML = exs.map(function (ex) {
      var r = DB.result(ex.id, s.id);
      if (!r) return "";
      return '<div class="card"><div class="card-h"><h3>' + E(ex.name) + (ex.published ? "" : ' <span class="badge warn">Not published</span>') + '</h3><div class="actions"><span class="badge ' + (r.pass ? "good" : "bad") + '">GPA ' + r.gpa.toFixed(2) + " · " + E(r.grade || "—") + '</span><span class="badge info">Position ' + r.posSection + " in section · " + r.posClass + ' in class</span><button class="btn btn-sm" data-ms="' + ex.id + '">' + I("print") + 'Marksheet</button></div></div><div class="table-wrap"><table class="t"><thead><tr><th>Subject</th><th class="num">Full</th><th class="num">Marks</th><th class="num">Grade</th><th class="num">GP</th></tr></thead><tbody>' +
        r.lines.map(function (l) { return "<tr><td>" + E(l.subject.name) + '</td><td class="num">' + l.subject.full + '</td><td class="num">' + (l.mark === null ? "—" : l.mark) + '</td><td class="num"><span class="badge ' + (l.fail ? "bad" : "") + '">' + E(l.grade || "—") + '</span></td><td class="num">' + (l.gp === null ? "—" : l.gp.toFixed(2)) + "</td></tr>"; }).join("") +
        '</tbody><tfoot><tr><td>Total</td><td class="num">' + r.full + '</td><td class="num">' + r.total + '</td><td class="num">' + E(r.grade) + '</td><td class="num">' + r.gpa.toFixed(2) + "</td></tr></tfoot></table></div></div>";
    }).join("");
    body.addEventListener("click", function (e) { var b = e.target.closest("[data-ms]"); if (b) UI.openPrint("marksheet", { exam: b.getAttribute("data-ms"), student: s.id }); });
  }

  function docsTab(body, s) {
    var canEdit = App.can("admin");
    var docs = [
      ["idcard", "id-card", "Student ID card", "Front and back, CR80 card size, with photo and guardian contact."],
      ["admit", "ticket", "Admit card", "For a chosen exam, with exam routine and rules."],
      ["testimonial", "award", "Testimonial", "Certificate of study and good conduct, on letterhead."],
      ["tc", "file", "Transfer certificate (TC)", "Issue when the student leaves. Marks the student as left."],
      ["ledger", "receipt", "Fee ledger", "Full payment history for the session."]
    ];
    body.innerHTML = '<div class="grid g2">' + docs.map(function (d) { return '<div class="card"><div class="card-b" style="display:flex;gap:14px;align-items:flex-start"><span class="note-cat">' + I(d[1]) + '</span><div style="flex:1"><h3 style="font-size:15px">' + d[2] + '</h3><p class="small muted" style="margin:4px 0 10px">' + d[3] + '</p><button class="btn btn-sm' + (d[0] === "tc" ? "" : " btn-p") + '" data-doc="' + d[0] + '"' + (d[0] === "tc" && !canEdit ? " disabled" : "") + ">" + I("print") + (d[0] === "tc" ? (s.tc ? "Reprint TC" : "Issue TC") : "Print") + "</button></div></div></div>"; }).join("") + "</div>";
    body.addEventListener("click", function (e) {
      var b = e.target.closest("[data-doc]"); if (!b) return;
      var k = b.getAttribute("data-doc");
      if (k === "idcard") UI.openPrint("idcards", { student: s.id });
      else if (k === "admit") pickExam(function (ex) { UI.openPrint("admit", { student: s.id, exam: ex }); });
      else if (k === "ledger") UI.openPrint("ledger", { student: s.id });
      else if (k === "testimonial") certForm(s, "testimonial");
      else certForm(s, "tc");
    });
  }

  function certForm(s, kind) {
    var tc = kind === "tc", prev = (tc ? s.tc : s.testimonial) || {};
    var d = DB.dues(s.id);
    var body = (tc && d.amount ? '<div class="alert warn">' + I("alert") + "<div>This student still owes " + M(d.amount) + ". Most schools clear dues before issuing a TC.</div></div>" : "") +
      '<form class="form cols-2" id="cf" novalidate>' +
      (tc ? UI.field("Leaving date", '<input class="input" type="date" name="date" required value="' + E(prev.date || DB.today()) + '">', { req: 1 }) +
        UI.field("Reason for leaving", '<select class="input" name="reason">' + UI.options(["Guardian's transfer of job", "Change of residence", "Admission to another institution", "Completed the course", "Guardian's request"].map(function (x) { return [x, x]; }), prev.reason) + "</select>") +
        UI.field("Last class passed", '<input class="input" name="lastPassed" value="' + E(prev.lastPassed || (DB.cls("c" + Math.max(1, +s.classId.slice(1) - 1)) || {}).name || "") + '">') +
        UI.field("Dues cleared up to", '<input class="input" name="paidUpTo" value="' + E(prev.paidUpTo || DB.monthLabel(DB.today().slice(0, 7), false, true)) + '">')
        : UI.field("Purpose", '<input class="input" name="purpose" value="' + E(prev.purpose || "for admission to another institution") + '">', { cls: "full" })) +
      UI.field("Conduct", '<select class="input" name="conduct">' + UI.options(["Very good", "Good", "Satisfactory"].map(function (x) { return [x, x]; }), prev.conduct || "Very good") + "</select>") +
      UI.field("Certificate no.", '<input class="input" name="no" value="' + E(prev.no || (tc ? "TC" : "TM") + "-" + DB.currentSession().id + "-" + DB.pad(DB.nextSeq(tc ? "tc" : "tm"), 3)) + '">') +
      "</form>";
    var m = UI.modal({ title: tc ? "Transfer certificate" : "Testimonial", body: body, foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="cfOk">' + I("print") + (tc ? (prev.no ? "Save & print" : "Issue & print") : "Print") + "</button>" });
    m.el.querySelector("#cfOk").addEventListener("click", function () {
      var f = m.el.querySelector("#cf"); if (!UI.validate(f)) return;
      var data = UI.formData(f); data.issued = DB.today();
      if (tc) { s.tc = data; s.status = "left"; s.leftOn = data.date; } else s.testimonial = data;
      DB.save(); m.close();
      UI.openPrint(kind, { student: s.id });
      if (tc) { UI.toast("TC issued. " + s.name + " is now marked as left."); App.rerender(); }
    });
  }

  /* ---------- admissions ---------- */
  App.route("admissions", {
    title: "Admission Applications", roles: ["admin"],
    render: function (el, q) {
      var tab = q.tab || "pending", all = DB.list("admissions");
      var list = all.filter(function (a) { return a.status === tab; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      var count = function (s) { return all.filter(function (a) { return a.status === s; }).length; };
      el.innerHTML = '<div class="page-head"><div><h2>Admission applications</h2><p>Applications from the website\'s online admission form and the office.</p></div><div class="actions"><button class="btn btn-p" id="newApp">' + I("plus") + "New application</button></div></div>" +
        '<div class="tabs">' + [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"]].map(function (t) { return '<a href="#/admissions?tab=' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + " (" + count(t[0]) + ")</a>"; }).join("") + "</div>" +
        '<div class="card">' + (list.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th>Applicant</th><th>Class</th><th>Guardian</th><th>Applied</th><th></th></tr></thead><tbody>' +
          list.map(function (a) { return '<tr><td class="lead"><div class="person">' + UI.avatar(a.name, a.photo) + "<div><b>" + E(a.name) + '</b><small class="mono">' + a.id + (a.source === "website" ? " · Online" : "") + '</small></div></div></td><td data-l="Class">' + E(DB.clsLabel(a.classId)) + (a.session ? '<br><span class="small muted">Session ' + E(a.session) + "</span>" : "") + '</td><td data-l="Guardian">' + E(a.father) + '<br><span class="small muted">' + E(a.guardianPhone) + '</span></td><td data-l="Applied">' + DB.fmtDate(a.date) + '</td><td class="right"><button class="btn btn-sm' + (tab === "pending" ? " btn-p" : "") + '" data-app="' + a.id + '">' + (tab === "pending" ? "Review" : "View") + "</button></td></tr>"; }).join("") +
          "</tbody></table></div>" : UI.empty(tab === "pending" ? "No applications waiting. New online applications will appear here." : "Nothing here yet.", "user-plus")) + "</div>";
      el.addEventListener("click", function (e) { var b = e.target.closest("[data-app]"); if (b) review(DB.get("admissions", b.getAttribute("data-app"))); });
      UI.$("#newApp", el).addEventListener("click", function () { studentForm(null, {}); });
    }
  });
  function review(a) {
    var secs = DB.sections(a.classId).map(function (s) { return [s.id, "Section " + s.name + " (" + DB.students({ sectionId: s.id }).length + " students)"]; });
    var smallest = DB.sections(a.classId).slice().sort(function (x, y) { return DB.students({ sectionId: x.id }).length - DB.students({ sectionId: y.id }).length; })[0];
    var body = '<dl class="kv">' + [["Application", a.id], ["Applied on", DB.fmtDate(a.date)], ["Class", DB.clsLabel(a.classId) + (a.session ? ", session " + a.session : "")], ["Name", a.name + (a.nameBn ? " / " + a.nameBn : "")], ["Gender", a.gender === "F" ? "Female" : "Male"], ["Date of birth", DB.fmtDate(a.dob)], ["Birth registration", a.birthReg || "—"], ["Blood group", a.blood || "—"], ["Father", a.father], ["Mother", a.mother], ["Mobile", a.guardianPhone], ["Address", a.address], ["Previous school", a.prevSchool || "—"]].map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + E(r[1]) + "</dd>"; }).join("") + "</dl>" +
      (a.status === "pending" ? '<hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><div class="form cols-2">' + UI.field("Put in section", '<select class="input" id="apSec">' + UI.options(secs, smallest.id) + "</select>") + UI.field("Roll", '<input class="input" id="apRoll" type="number" min="1" placeholder="Next roll">', { hint: "Leave empty for the next roll" }) + "</div>" : a.studentId ? '<p class="alert good" style="margin-top:14px">' + I("check-circle") + '<span>Admitted as <a href="#/student/' + a.studentId + '">' + a.studentId + "</a></span></p>" : "");
    var m = UI.modal({ title: a.name, wide: true, body: body, foot: a.status === "pending" ? '<button class="btn btn-bad" id="apRej">Reject</button><button class="btn btn-p" id="apOk">' + I("check") + "Approve & admit</button>" : '<button class="btn" data-close>Close</button>' });
    if (a.status !== "pending") return;
    m.el.querySelector("#apRej").addEventListener("click", function () { UI.confirm("Reject the application from " + a.name + "?", "Reject", true).then(function (ok) { if (!ok) return; DB.update("admissions", a.id, { status: "rejected", decided: DB.today() }); m.close(); UI.toast("Application rejected."); App.rerender(); }); });
    m.el.querySelector("#apOk").addEventListener("click", function () {
      var sec = m.el.querySelector("#apSec").value, roll = +m.el.querySelector("#apRoll").value || 0;
      if (roll && DB.students({ sectionId: sec }).some(function (x) { return x.roll === roll; })) { UI.toast("That roll is taken in this section.", "error"); return; }
      var st = DB.addStudent({ name: a.name, nameBn: a.nameBn || "", gender: a.gender, religion: a.religion || "Islam", classId: a.classId, sectionId: sec, roll: roll, dob: a.dob, blood: a.blood || "", father: a.father, fatherBn: "", mother: a.mother, motherBn: "", guardianName: a.father, guardianRelation: "Father", guardianPhone: a.guardianPhone, address: a.address, addressBn: "", admissionDate: DB.today(), transport: false, discount: null, photo: a.photo || null, birthReg: a.birthReg, prevSchool: a.prevSchool });
      DB.update("admissions", a.id, { status: "approved", decided: DB.today(), studentId: st.id });
      m.close(); UI.toast(a.name + " admitted: ID " + st.id + ", " + DB.secLabel(sec) + ", roll " + st.roll + ".");
      App.go("student/" + st.id);
    });
  }
})();
