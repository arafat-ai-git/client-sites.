/* Office: notices (shared with the website), teachers, promotion, settings */
(function () {
  "use strict";
  var E = UI.esc, I = UI.icon;
  var CATS = [["general", "General"], ["academic", "Academic"], ["exam", "Exam"], ["result", "Result"], ["admission", "Admission"], ["fees", "Fees"], ["holiday", "Holiday"], ["event", "Event"]];
  var catName = function (k) { return (CATS.filter(function (c) { return c[0] === k; })[0] || ["", k])[1]; };
  App.noticeCats = CATS;

  /* ---------- notices ---------- */
  App.route("notices", {
    title: "Notices", roles: ["admin", "accountant", "teacher"],
    render: function (el, q) {
      var edit = App.can("admin", "accountant");
      var list = DB.list("notices").filter(function (n) { return (!q.cat || n.category === q.cat) && (edit || n.published); }).sort(function (a, b) { return (b.pinned - a.pinned) || (a.date < b.date ? 1 : -1); });
      var pg = UI.paginate(list, +q.page || 1, 15);
      el.innerHTML = '<div class="page-head"><div><h2>Notices</h2><p>' + (edit ? "Published notices appear on the website notice board and in the student and guardian app." : "Notices from the office.") + "</p></div>" + (edit ? '<div class="actions"><a class="btn" href="../notices.html" target="_blank" rel="noopener">' + I("external") + 'Website notice board</a><button class="btn btn-p" id="add">' + I("plus") + "New notice</button></div>" : "") + "</div>" +
        '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="cat">' + UI.options(CATS, q.cat || "", "All categories") + '</select></div><span class="small muted">' + list.length + " notices</span></div>" +
        (list.length ? '<ul class="list">' + pg.rows.map(function (n) {
          return '<li style="align-items:flex-start"><span class="note-cat">' + I(n.pinned ? "flag" : "megaphone") + '</span><div class="grow"><b>' + E(n.title) + "</b><small>" + DB.fmtDate(n.date) + " · " + E(catName(n.category)) + (n.pinned ? " · Pinned" : "") + "</small>" +
            '<div class="small" style="margin-top:4px;color:var(--text)">' + E(n.body.length > 220 ? n.body.slice(0, 220) + "…" : n.body) + "</div></div>" +
            (edit ? '<div class="actions" style="flex:none">' + (n.published ? '<span class="badge good">Live</span>' : '<span class="badge">Draft</span>') + '<button class="btn btn-xs" data-ed="' + n.id + '" aria-label="Edit">' + I("edit") + '</button><button class="btn btn-xs btn-bad" data-del="' + n.id + '" aria-label="Delete">' + I("trash") + "</button></div>" : '<button class="btn btn-xs" data-view="' + n.id + '">Read</button>') + "</li>";
        }).join("") + "</ul>" + UI.pager(pg) : UI.empty("No notices.", "megaphone")) + "</div>";
      UI.$("#cat", el).addEventListener("change", function () { App.setQuery({ cat: this.value, page: "" }); });
      var add = UI.$("#add", el); if (add) add.addEventListener("click", function () { noticeForm(); });
      el.addEventListener("click", function (e) {
        var p = e.target.closest("[data-page]"); if (p) return App.setQuery({ page: p.dataset.page });
        var ed = e.target.closest("[data-ed]"), del = e.target.closest("[data-del]"), v = e.target.closest("[data-view]");
        if (ed) noticeForm(DB.get("notices", ed.dataset.ed));
        if (del) UI.confirm("Delete this notice? It will be removed from the website too.", "Delete", true).then(function (ok) { if (ok) { DB.remove("notices", del.dataset.del); UI.toast("Notice deleted.", "info"); App.rerender(); } });
        if (v) { var n = DB.get("notices", v.dataset.view); UI.modal({ title: n.title, body: '<p class="small muted" style="margin-top:0">' + DB.fmtDate(n.date) + " · " + E(catName(n.category)) + '</p><p style="white-space:pre-line">' + E(n.body) + "</p>" + (n.bodyBn ? '<hr style="border:0;border-top:1px solid var(--line-2)"><p style="white-space:pre-line;font-family:var(--bn)">' + E(n.bodyBn) + "</p>" : "") }); }
      });
      if (q.new && edit) noticeForm();
    }
  });
  function noticeForm(n) {
    var isNew = !n; n = n || { date: DB.today(), category: "general", published: true };
    var m = UI.modal({
      title: isNew ? "New notice" : "Edit notice", wide: true,
      body: '<form class="form cols-2" id="nf" novalidate>' +
        UI.field("Title (English)", '<input class="input" name="title" value="' + E(n.title || "") + '" required maxlength="140">', { req: true }) + UI.field("Title (Bangla)", '<input class="input" name="titleBn" value="' + E(n.titleBn || "") + '" maxlength="140">') +
        UI.field("Details (English)", '<textarea class="input" name="body" rows="6" required>' + E(n.body || "") + "</textarea>", { req: true }) + UI.field("Details (Bangla)", '<textarea class="input" name="bodyBn" rows="6">' + E(n.bodyBn || "") + "</textarea>") +
        UI.field("Category", '<select class="input" name="category">' + UI.options(CATS, n.category) + "</select>") + UI.field("Date", '<input class="input" type="date" name="date" value="' + E(n.date) + '" required>', { req: true }) +
        '<label class="check"><input type="checkbox" name="published"' + (n.published ? " checked" : "") + '> Publish on the website and app</label><label class="check"><input type="checkbox" name="pinned"' + (n.pinned ? " checked" : "") + "> Pin to the top</label></form>",
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="nok">Save</button>'
    });
    UI.$("#nok", m.el).addEventListener("click", function () {
      var f = UI.$("#nf", m.el); if (!UI.validate(f)) return; var d = UI.formData(f);
      if (isNew) { d.by = App.user.id; DB.add("notices", d, "N"); } else DB.update("notices", n.id, d);
      m.close(); UI.toast(d.published ? "Notice published." : "Notice saved as draft."); App.rerender();
    });
  }

  /* ---------- teachers ---------- */
  App.route("teachers", {
    title: "Teachers", roles: ["admin"],
    render: function (el, q) {
      var all = DB.teachers(true).filter(function (t) { return (q.status || "active") === "all" || (q.status === "left" ? t.status === "left" : t.status !== "left"); }).filter(function (t) { return !q.q || (t.name + " " + t.id + " " + t.subject + " " + t.phone).toLowerCase().indexOf(q.q.toLowerCase()) >= 0; });
      var today = DB.staffDay(App.attDay());
      el.innerHTML = '<div class="page-head"><div><h2>Teachers & staff</h2><p>' + DB.teachers().length + ' active teachers. Teachers log in with their ID and password.</p></div><div class="actions"><button class="btn" id="csv">' + I("download") + 'CSV</button><button class="btn btn-p" id="add">' + I("user-plus") + "Add teacher</button></div></div>" +
        '<div class="card"><div class="card-h"><div class="filters"><div class="search-wrap">' + I("search") + '<input class="input" id="qq" placeholder="Name, ID, subject or phone" value="' + E(q.q || "") + '"></div><select class="input" id="st">' + UI.options([["active", "Working"], ["left", "Left"], ["all", "All"]], q.status || "active") + "</select></div></div>" +
        '<div class="table-wrap"><table class="t stack"><thead><tr><th>Teacher</th><th>Subject</th><th>Class teacher</th><th>Phone</th><th>Today</th><th></th></tr></thead><tbody>' +
        all.map(function (t) {
          var ct = DB.sections().filter(function (s) { return s.teacherId === t.id; })[0], a = today[t.id];
          var st = !a ? '<span class="badge">—</span>' : a.s === "L" ? '<span class="badge info">Leave</span>' : a.s === "A" ? '<span class="badge bad">Absent</span>' : '<span class="badge ' + (DB.isLate(a.in) ? "warn" : "good") + '">' + (DB.isLate(a.in) ? "Late " : "In ") + E(a.in || "") + "</span>";
          return '<tr><td class="lead"><div class="person">' + UI.avatar(t.name, t.photo) + "<div><b>" + E(t.name) + "</b><small>" + E(t.id) + " · " + E(t.designation) + '</small></div></div></td><td data-l="Subject">' + E(t.subject) + '</td><td data-l="Class teacher">' + (ct ? E(DB.secLabel(ct.id)) : "—") + '</td><td data-l="Phone"><a href="tel:' + E(t.phone) + '">' + E(t.phone) + '</a></td><td data-l="Today">' + (t.status === "left" ? '<span class="badge">Left</span>' : st) + '</td><td class="right nowrap"><a class="btn btn-xs" href="#/routine?teacher=' + t.id + '">Routine</a> <button class="btn btn-xs" data-ed="' + t.id + '">' + I("edit") + "Edit</button></td></tr>";
        }).join("") + "</tbody></table></div></div>";
      UI.$("#qq", el).addEventListener("change", function () { App.setQuery({ q: this.value }); });
      UI.$("#st", el).addEventListener("change", function () { App.setQuery({ status: this.value }); });
      UI.$("#add", el).addEventListener("click", function () { teacherForm(); });
      UI.$("#csv", el).addEventListener("click", function () { UI.csv("teachers.csv", [["ID", "Name", "Designation", "Subject", "Qualification", "Phone", "Email", "Joined", "Blood", "Salary", "Status"]].concat(all.map(function (t) { return [t.id, t.name, t.designation, t.subject, t.qualification, t.phone, t.email, t.joined, t.blood, t.salary, t.status]; }))); });
      el.addEventListener("click", function (e) { var b = e.target.closest("[data-ed]"); if (b) teacherForm(DB.teacher(b.dataset.ed)); });
    }
  });
  function teacherForm(t) {
    var isNew = !t; t = t || { status: "active", joined: DB.today(), gender: "M", designation: "Assistant Teacher", designationBn: "সহকারী শিক্ষক", password: "teacher123", level: "x", areas: [] };
    var photo = t.photo;
    var m = UI.modal({
      title: isNew ? "Add teacher" : t.name, wide: true,
      body: '<div class="profile-head" style="margin-bottom:14px"><span id="ph">' + UI.avatar(t.name || "New", photo, "lg") + '</span><label class="btn btn-sm">' + I("camera") + 'Photo<input type="file" accept="image/*" id="pf" hidden></label>' + (isNew ? "" : '<span class="badge info">ID ' + E(t.id) + "</span>") + "</div>" +
        '<form class="form cols-3" id="tf" novalidate>' +
        UI.field("Full name", '<input class="input" name="name" value="' + E(t.name || "") + '" required>', { req: true }) + UI.field("Name (Bangla)", '<input class="input" name="nameBn" value="' + E(t.nameBn || "") + '">') +
        UI.field("Gender", '<select class="input" name="gender">' + UI.options([["M", "Male"], ["F", "Female"]], t.gender) + "</select>") +
        UI.field("Designation", '<input class="input" name="designation" list="dsg" value="' + E(t.designation || "") + '" required><datalist id="dsg"><option value="Headmaster"><option value="Assistant Headmaster"><option value="Senior Teacher"><option value="Assistant Teacher"><option value="Super"><option value="Assistant Super"><option value="Moulavi"><option value="Office Assistant"></datalist>', { req: true }) +
        UI.field("Main subject", '<input class="input" name="subject" value="' + E(t.subject || "") + '" required>', { req: true }) + UI.field("Qualification", '<input class="input" name="qualification" value="' + E(t.qualification || "") + '">') +
        UI.field("Mobile", '<input class="input" name="phone" value="' + E(t.phone || "") + '" required data-phone inputmode="tel">', { req: true, err: "Enter a valid 11-digit mobile number." }) + UI.field("Email", '<input class="input" type="email" name="email" value="' + E(t.email || "") + '">') +
        UI.field("Blood group", '<select class="input" name="blood">' + UI.options(["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"], t.blood, "—") + "</select>") +
        UI.field("Joined", '<input class="input" type="date" name="joined" value="' + E(t.joined || "") + '">') + UI.field("Monthly salary (৳)", '<input class="input" type="number" min="0" name="salary" value="' + E(t.salary || "") + '" required>', { req: true }) +
        UI.field("Status", '<select class="input" name="status">' + UI.options([["active", "Working"], ["left", "Left"]], t.status) + "</select>") +
        UI.field("Login password", '<input class="input" name="password" value="' + E(t.password || "") + '" required minlength="6">', { req: true, hint: "The teacher logs in with their ID and this password.", cls: "full" }) + "</form>",
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="tok">Save</button>'
    });
    UI.$("#pf", m.el).addEventListener("change", function () { UI.resizePhoto(this.files[0], 240).then(function (d) { photo = d; UI.$("#ph", m.el).innerHTML = UI.avatar("", d, "lg"); }).catch(function (e) { UI.toast(e.message, "error"); }); });
    UI.$("#tok", m.el).addEventListener("click", function () {
      var f = UI.$("#tf", m.el); if (!UI.validate(f)) return; var d = UI.formData(f); d.salary = +d.salary; d.photo = photo;
      if (d.password.length < 6) { f.querySelector("[name=password]").closest(".field").classList.add("err"); return; }
      if (isNew) { var n = DB.data.teachers.length + 1, id; do { id = "T" + DB.pad(n++, 3); } while (DB.teacher(id)); d.id = id; d.areas = []; d.level = "x"; DB.data.teachers.push(d); DB.save(); UI.toast("Teacher added. Login ID: " + id); }
      else { DB.update("teachers", t.id, d); if (d.status === "left") DB.sections().forEach(function (s) { if (s.teacherId === t.id) s.teacherId = null; }); DB.save(); UI.toast("Saved."); }
      m.close(); App.rerender();
    });
  }

  /* ---------- promotion ---------- */
  function nextYear() { return String(+DB.currentSession().id + 1); }
  function classState(c) {
    var studs = DB.students({ classId: c.id }), ny = nextYear();
    var done = studs.filter(function (s) { return s.session === ny; }).length;
    return { total: studs.length, done: done, pending: studs.length - done };
  }
  App.route("promotion", {
    title: "Promotion", roles: ["admin"],
    render: function (el, q) {
      var exams = DB.list("exams").filter(function (e) { return e.kind === "term" && DB.data.marks[e.id]; }).sort(function (a, b) { return a.end < b.end ? 1 : -1; });
      var ex = DB.exam(q.exam) || exams[0], ny = nextYear();
      var states = DB.classes().map(function (c) { return { c: c, st: classState(c) }; });
      // promote from the top class down so the next class is free
      var nextUp = states.slice().reverse().filter(function (x) { return x.st.pending > 0; })[0];
      var classId = q.class || (nextUp ? nextUp.c.id : "c10");
      var idx = +classId.slice(1), target = idx < 10 ? "c" + (idx + 1) : null;
      var blocked = target && states[idx].st.pending > 0;
      el.innerHTML = '<div class="page-head"><div><h2>Promotion to ' + ny + '</h2><p>Move a whole class up after the annual result. Passed students go to the next class with new rolls by merit. Class Ten students who pass are marked as passed out.</p></div></div>' +
        '<div class="alert warn">' + I("alert") + '<div>Promotion changes every student in the class. <button class="link" id="bk">Download a backup first</button>. Promote from Class Ten downwards so the next class is already empty.</div></div>' +
        '<div class="card"><div class="table-wrap"><table class="t stack"><thead><tr><th>Class</th><th class="num">Students</th><th>Status</th><th></th></tr></thead><tbody>' +
        states.map(function (x) { return '<tr' + (x.c.id === classId ? ' style="background:var(--info-bg)"' : "") + '><td class="lead"><b>' + E(x.c.name) + '</b></td><td data-l="Students" class="num">' + x.st.total + '</td><td data-l="Status">' + (!x.st.total ? '<span class="badge">No students</span>' : x.st.pending ? '<span class="badge warn">Not promoted</span>' : '<span class="badge good">Done for ' + ny + "</span>") + '</td><td class="right"><a class="btn btn-xs" href="#/promotion?class=' + x.c.id + (ex ? "&exam=" + ex.id : "") + '">Select</a></td></tr>'; }).join("") + "</tbody></table></div></div>" +
        '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="ex">' + UI.options(exams.map(function (e) { return [e.id, e.name]; }), ex && ex.id) + "</select><b>" + E(DB.clsLabel(classId)) + " → " + (target ? E(DB.clsLabel(target)) : "Passed out") + '</b></div><button class="btn btn-p" id="go"' + (blocked || !ex || !classState(DB.cls(classId)).pending ? " disabled" : "") + ">" + I("arrow-up") + "Promote class</button></div>" +
        (blocked ? '<div class="alert info" style="margin:14px">' + I("info") + "<div>" + E(DB.clsLabel(target)) + " still has students for this year. Promote " + E(DB.clsLabel(target)) + " first.</div></div>" : "") +
        '<div id="list"></div></div>';
      UI.$("#bk", el).addEventListener("click", backup);
      UI.$("#ex", el).addEventListener("change", function () { App.setQuery({ exam: this.value }); });
      if (!ex) { UI.$("#list", el).innerHTML = UI.empty("No annual result found.", "award"); return; }
      var rows = DB.computeClass(ex.id, classId).rows.filter(function (r) { return r.student.session !== ny; });
      rows.sort(function (a, b) { return a.posClass - b.posClass; });
      var keep = {}; rows.forEach(function (r) { keep[r.student.id] = r.pass ? "up" : "stay"; });
      UI.$("#list", el).innerHTML = rows.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th class="num">Merit</th><th>Student</th><th>Result</th><th>Decision</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td data-l="Merit" class="num">' + r.posClass + '</td><td class="lead"><b>' + E(r.student.name) + '</b><br><span class="small muted">' + E(DB.secLabel(r.student.sectionId)) + ", roll " + r.student.roll + '</span></td><td data-l="Result">' + (r.complete ? '<span class="badge ' + (r.pass ? "good" : "bad") + '">' + (r.pass ? "GPA " + r.gpa.toFixed(2) : "Failed (" + r.fails + ")") + "</span>" : '<span class="badge warn">Incomplete</span>') + '</td><td data-l="Decision"><select class="input" style="height:32px;width:auto" data-dec="' + r.student.id + '">' + UI.options([["up", target ? "Promote" : "Passed out"], ["stay", "Keep in class"]], keep[r.student.id]) + "</select></td></tr>"; }).join("") + "</tbody></table></div>" : UI.empty("Everyone in this class is already done.", "check-circle");
      UI.$$("[data-dec]", el).forEach(function (s) { s.addEventListener("change", function () { keep[s.dataset.dec] = s.value; }); });
      UI.$("#go", el).addEventListener("click", function () {
        var up = rows.filter(function (r) { return keep[r.student.id] === "up"; }), stay = rows.length - up.length;
        UI.confirm(up.length + " students will " + (target ? "move to " + DB.clsLabel(target) : "be marked as passed out") + (stay ? " and " + stay + " will stay in " + DB.clsLabel(classId) : "") + ". Continue?", "Promote").then(function (ok) {
          if (!ok) return;
          promote(classId, target, rows, keep, ny);
          UI.toast(DB.clsLabel(classId) + " promoted."); App.rerender();
        });
      });
    }
  });
  function promote(classId, target, rows, keep, ny) {
    var bySec = {};
    rows.forEach(function (r) {
      var s = r.student;
      if (keep[s.id] !== "up") { s.session = ny; s.repeat = true; return; }
      if (!target) { s.status = "passed"; s.passedYear = DB.currentSession().id; s.session = ny; return; }
      var letter = DB.section(s.sectionId).name, ts = DB.sections(target).filter(function (x) { return x.name === letter; })[0] || DB.sections(target)[0];
      (bySec[ts.id] = bySec[ts.id] || []).push(r);
    });
    Object.keys(bySec).forEach(function (sid) {
      var list = bySec[sid].sort(function (a, b) { return (b.pass - a.pass) || (b.gpa - a.gpa) || (b.total - a.total) || (a.student.roll - b.student.roll); });
      list.forEach(function (r, i) { var s = r.student; s.prevClass = { classId: s.classId, sectionId: s.sectionId, roll: s.roll, session: DB.currentSession().id }; s.classId = target; s.sectionId = sid; s.roll = i + 1; s.session = ny; s.repeat = false; });
      // students kept back in the target class follow after the promoted ones
      var n = list.length;
      DB.students({ sectionId: sid }).filter(function (s) { return s.repeat; }).sort(function (a, b) { return a.roll - b.roll; }).forEach(function (s) { s.roll = ++n; });
    });
    DB.save();
  }
  function backup() {
    var blob = new Blob([DB.exportJSON()], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = (DB.cfg().shortName || "school").toLowerCase() + "-backup-" + DB.today() + ".json"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    UI.toast("Backup downloaded.");
  }

  /* ---------- settings ---------- */
  App.route("settings", {
    title: "Settings", roles: ["admin"],
    render: function (el, q) {
      var tab = q.tab || "general";
      el.innerHTML = '<div class="page-head"><div><h2>Settings</h2><p>Institution details used on the website, portal, receipts, cards and reports.</p></div></div>' +
        '<div class="tabs">' + [["general", "Institution"], ["contact", "Contact & website"], ["look", "Type & look"], ["grading", "Grading"], ["users", "Logins"], ["data", "Backup & data"]].map(function (t) { return '<a href="#/settings?tab=' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + '</div><div id="rep"></div>';
      ({ general: general, contact: contact, look: look, grading: grading, users: users, data: dataTab })[tab](UI.$("#rep", el));
    }
  });
  function saveSettings(patch, msg) {
    DB.data.settings = Object.assign({}, DB.data.settings || {}, patch); DB.save(); DB.applyTheme();
    UI.toast(msg || "Settings saved."); App.relayout();
  }
  function inp(name, c, opts) { opts = opts || {}; return '<input class="input" name="' + name + '" value="' + E(c[name] === undefined ? "" : c[name]) + '"' + (opts.req ? " required" : "") + (opts.type ? ' type="' + opts.type + '"' : "") + (opts.extra || "") + ">"; }
  function formCard(title, body, id) { return '<div class="card"><div class="card-h"><h3>' + title + '</h3></div><div class="card-b"><form class="form cols-2" id="' + id + '" novalidate>' + body + '<div class="full"><button class="btn btn-p" type="submit">' + I("check") + "Save</button></div></form></div></div>"; }
  function general(box) {
    var c = DB.cfg();
    box.innerHTML = formCard("Institution", UI.field("Name (English)", inp("institutionName", c, { req: true }), { req: true }) + UI.field("Name (Bangla)", inp("institutionNameBn", c)) +
      UI.field("Short name", inp("shortName", c, { req: true, extra: ' maxlength="10"' }), { req: true, hint: "Used on receipts, ID cards and SMS." }) + UI.field("EIIN", inp("eiin", c, { extra: ' maxlength="8"' })) +
      UI.field("Established (year)", inp("established", c, { type: "number" })) + UI.field("School starts at", inp("schoolStart", c, { type: "time" })) +
      UI.field("Teachers late after", inp("lateAfter", c, { type: "time" }), { hint: "Check-in after this time is marked late." }) + UI.field("Weekly holiday", '<select class="input" name="weekend">' + UI.options([["5", "Friday"], ["5,6", "Friday and Saturday"], ["0", "Sunday"]], (c.weekend || [5]).join(",")) + "</select>"), "gf");
    UI.$("#gf", box).addEventListener("submit", function (e) { e.preventDefault(); if (!UI.validate(this)) return; var d = UI.formData(this); d.weekend = d.weekend.split(",").map(Number); d.established = +d.established || ""; saveSettings(d); });
  }
  function contact(box) {
    var c = DB.cfg();
    box.innerHTML = formCard("Contact", UI.field("Address (English)", inp("address", c, { req: true }), { req: true, cls: "full" }) + UI.field("Address (Bangla)", inp("addressBn", c), { cls: "full" }) +
      UI.field("Phone", inp("phone", c, { req: true }), { req: true }) + UI.field("Second phone", inp("phone2", c)) + UI.field("WhatsApp number", inp("whatsapp", c), { hint: "Used for the green chat button on the website." }) + UI.field("Email", inp("email", c, { type: "email" })) +
      UI.field("Facebook page link", inp("facebookUrl", c)) + UI.field("Google Maps search", inp("mapQuery", c), { hint: "Name or address as it appears on Google Maps." }), "cf") +
      formCard("Website", '<label class="check full"><input type="checkbox" name="admissionOpen"' + (c.admissionOpen ? " checked" : "") + "> Admission is open (shows the moving banner and the online form)</label>" +
      UI.field("Admission banner (English)", inp("admissionTicker", c), { cls: "full" }) + UI.field("Admission banner (Bangla)", inp("admissionTickerBn", c), { cls: "full" }) + UI.field("Developer website", inp("developerUrl", c), { cls: "full", hint: "Linked from the footer credit." }), "wf");
    UI.$("#cf", box).addEventListener("submit", function (e) { e.preventDefault(); if (!UI.validate(this)) return; saveSettings(UI.formData(this)); });
    UI.$("#wf", box).addEventListener("submit", function (e) { e.preventDefault(); saveSettings(UI.formData(this)); });
  }
  function look(box) {
    var c = DB.cfg(), col = c.colorsActive;
    box.innerHTML = '<div class="grid g2"><div class="card"><div class="card-h"><h3>Logo</h3></div><div class="card-b"><div class="profile-head"><img src="' + E(DB.logoSrc("../")) + '" alt="Current logo" style="width:84px;height:84px;object-fit:contain;border:1px solid var(--line);border-radius:12px;padding:6px;background:#fff">' +
      '<div class="actions"><label class="btn">' + I("upload") + 'Upload logo<input type="file" accept="image/*" id="lg" hidden></label>' + (c.logoData ? '<button class="btn btn-bad" id="lgx">Use default</button>' : "") + '</div></div><p class="small muted">A square PNG with a clear background works best.</p></div></div>' +
      '<div class="card"><div class="card-h"><h3>Colours</h3></div><div class="card-b"><form class="form cols-2" id="kf">' + UI.field("Main colour", '<input class="input" type="color" name="primary" value="' + E(col.primary) + '" style="padding:4px">') + UI.field("Accent colour", '<input class="input" type="color" name="accent" value="' + E(col.accent) + '" style="padding:4px">') + '<div class="full actions"><button class="btn btn-p" type="submit">' + I("check") + 'Save colours</button><button class="btn" type="button" id="kx">Reset</button></div></form></div></div></div>' +
      '<div class="card"><div class="card-h"><h3>Institution type</h3></div><div class="card-b"><p style="margin-top:0">Now: <b>' + (c.isMadrasa ? "Madrasa" : "School") + "</b>. Madrasa mode changes labels (Super instead of Headmaster), subjects (Quran, Arabic, Fiqh, Hadith) and adds Islamic design accents.</p>" +
      '<div class="form cols-2"><label class="check"><input type="radio" name="ty" value="school"' + (c.isMadrasa ? "" : " checked") + "> School</label><label class=\"check\"><input type=\"radio\" name=\"ty\" value=\"madrasa\"" + (c.isMadrasa ? " checked" : "") + "> Madrasa</label>" +
      '<label class="check full"><input type="checkbox" id="rs" checked> Also rebuild subjects, teachers and starting records for this type (recommended for a new installation)</label></div><button class="btn btn-p" id="tyGo" style="margin-top:12px">' + I("refresh") + "Apply type</button></div></div>";
    UI.$("#lg", box).addEventListener("change", function () { UI.resizePhoto(this.files[0], 512).then(function (d) { saveSettings({ logoData: d }, "Logo updated."); }).catch(function (e) { UI.toast(e.message, "error"); }); });
    var lx = UI.$("#lgx", box); if (lx) lx.addEventListener("click", function () { saveSettings({ logoData: null }, "Default logo restored."); });
    var key = c.isMadrasa ? "madrasaColors" : "colors";
    UI.$("#kf", box).addEventListener("submit", function (e) { e.preventDefault(); var d = UI.formData(this), p = {}; p[key] = { primary: d.primary, accent: d.accent }; saveSettings(p, "Colours saved."); });
    UI.$("#kx", box).addEventListener("click", function () { var p = {}; p[key] = null; saveSettings(p, "Colours reset."); });
    UI.$("#tyGo", box).addEventListener("click", function () {
      var ty = (UI.$$("[name=ty]", box).filter(function (x) { return x.checked; })[0] || {}).value, rs = UI.$("#rs", box).checked;
      if (ty === c.type && !rs) return UI.toast("Nothing to change.", "info");
      UI.confirm(rs ? "This replaces all current records (students, fees, results) with fresh starting records for a " + ty + ". Download a backup first if you need them. Continue?" : "Switch to " + ty + " mode and keep current records?", rs ? "Rebuild" : "Switch", rs).then(function (ok) {
        if (!ok) return;
        DB.data.settings = Object.assign({}, DB.data.settings, { type: ty });
        if (rs) { DB.reset(ty); DB.logout(); location.href = "index.html"; return; }
        saveSettings({ type: ty }, "Type changed.");
      });
    });
  }
  function grading(box) {
    var g = DB.cfg().grading;
    box.innerHTML = '<div class="card"><div class="card-h"><h3>Grading scale</h3><span class="small muted">Marks are converted to percent first. Failing any subject gives an F overall.</span></div><div class="table-wrap"><table class="t" id="gt"><thead><tr><th>From (%)</th><th>Grade</th><th>Grade point</th><th></th></tr></thead><tbody>' +
      g.map(function (r) { return row(r); }).join("") + '</tbody></table></div><div class="card-b actions"><button class="btn" id="ga">' + I("plus") + 'Add row</button><button class="btn btn-p" id="gs">' + I("check") + 'Save grading</button><button class="btn" id="gr">Bangladesh 5.00 default</button></div></div>';
    function row(r) { return '<tr><td><input class="mk-input" type="number" min="0" max="100" data-k="min" value="' + r.min + '"></td><td><input class="mk-input" data-k="grade" value="' + E(r.grade) + '"></td><td><input class="mk-input" type="number" step="0.01" min="0" max="5" data-k="gp" value="' + r.gp.toFixed(2) + '"></td><td class="right"><button class="btn btn-xs btn-bad" data-rm aria-label="Remove">' + I("trash") + "</button></td></tr>"; }
    var tb = UI.$("#gt tbody", box);
    UI.$("#ga", box).addEventListener("click", function () { tb.insertAdjacentHTML("beforeend", row({ min: 0, grade: "", gp: 0 })); });
    tb.addEventListener("click", function (e) { var b = e.target.closest("[data-rm]"); if (b) b.closest("tr").remove(); });
    UI.$("#gr", box).addEventListener("click", function () { saveSettings({ grading: window.INST_CONFIG.grading }, "Grading reset to the 5.00 scale."); });
    UI.$("#gs", box).addEventListener("click", function () {
      var rows = UI.$$("tr", tb).map(function (tr) { var o = {}; UI.$$("[data-k]", tr).forEach(function (i) { o[i.dataset.k] = i.dataset.k === "grade" ? i.value.trim() : +i.value; }); return o; });
      rows.sort(function (a, b) { return b.min - a.min; });
      var mins = rows.map(function (r) { return r.min; });
      if (!rows.length || rows[rows.length - 1].min !== 0 || rows.some(function (r) { return !r.grade || isNaN(r.gp) || r.min < 0 || r.min > 100; }) || mins.some(function (m, i) { return mins.indexOf(m) !== i; })) { UI.toast("Check the rows: each needs a grade, a unique start percent, and one row must start at 0.", "error"); return; }
      saveSettings({ grading: rows }, "Grading saved. Results are recalculated.");
    });
  }
  function users(box) {
    var us = DB.list("users");
    box.innerHTML = '<div class="card"><div class="card-h"><h3>Office logins</h3></div><div class="table-wrap"><table class="t stack"><thead><tr><th>Name</th><th>Role</th><th>Username</th><th></th></tr></thead><tbody>' +
      us.map(function (u) { return '<tr><td class="lead"><b>' + E(u.name) + '</b></td><td data-l="Role">' + E(App.roleLabel(u.role)) + '</td><td data-l="Username"><code>' + E(u.username) + '</code></td><td class="right"><button class="btn btn-xs" data-u="' + u.id + '">' + I("key") + "Edit</button></td></tr>"; }).join("") + "</tbody></table></div></div>" +
      '<div class="card"><div class="card-h"><h3>Reset a password</h3></div><div class="card-b"><form class="form cols-3" id="rp" novalidate>' + UI.field("Who", '<select class="input" name="kind">' + UI.options([["teacher", "Teacher (ID)"], ["student", "Student (ID)"], ["guardian", "Guardian (phone)"]], "teacher") + "</select>") +
      UI.field("ID or phone", '<input class="input" name="who" required>', { req: true, err: "Not found." }) + UI.field("New password", '<input class="input" name="pw" required minlength="6" value="">', { req: true, err: "At least 6 characters." }) + '<div class="full"><button class="btn btn-p" type="submit">' + I("key") + "Reset password</button></div></form>" +
      '<p class="small muted">Teachers log in with their teacher ID, students with their student ID, guardians with the mobile number on record.</p></div></div>';
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-u]"); if (!b) return; var u = DB.get("users", b.dataset.u);
      var m = UI.modal({ title: u.name, body: '<form class="form" id="uf" novalidate>' + UI.field("Name", '<input class="input" name="name" value="' + E(u.name) + '" required>', { req: true }) + UI.field("Username", '<input class="input" name="username" value="' + E(u.username) + '" required>', { req: true, err: "Required and must be unique." }) + UI.field("New password", '<input class="input" name="password" placeholder="Leave empty to keep">', { hint: "At least 6 characters." }) + "</form>", foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="uok">Save</button>' });
      UI.$("#uok", m.el).addEventListener("click", function () {
        var f = UI.$("#uf", m.el); if (!UI.validate(f)) return; var d = UI.formData(f);
        if (us.some(function (x) { return x.id !== u.id && x.username === d.username; })) { f.querySelector("[name=username]").closest(".field").classList.add("err"); return; }
        if (d.password && d.password.length < 6) { UI.toast("Password needs at least 6 characters.", "error"); return; }
        u.name = d.name; u.username = d.username; if (d.password) u.password = d.password; DB.save(); m.close(); UI.toast("Login updated."); App.rerender();
      });
    });
    UI.$("#rp", box).addEventListener("submit", function (e) {
      e.preventDefault(); if (!UI.validate(this)) return; var d = UI.formData(this), f = this;
      if (d.pw.length < 6) { f.querySelector("[name=pw]").closest(".field").classList.add("err"); return; }
      var ok = false;
      if (d.kind === "teacher") { var t = DB.teacher(d.who.toUpperCase()); if (t) { t.password = d.pw; ok = true; } }
      else if (d.kind === "student") { var s = DB.student(d.who); if (s) { s.password = d.pw; ok = true; } }
      else if (DB.students({ phone: d.who }).length) { DB.data.guardianPasswords = DB.data.guardianPasswords || {}; DB.data.guardianPasswords[d.who] = d.pw; ok = true; }
      if (!ok) { f.querySelector("[name=who]").closest(".field").classList.add("err"); return; }
      DB.save(); f.reset(); UI.toast("Password reset.");
    });
  }
  function dataTab(box) {
    var size = 0; try { size = (localStorage.getItem("inst_db_v1") || "").length; } catch (e) { size = 0; }
    var sms = (DB.data.sms || []).length;
    box.innerHTML = '<div class="grid g2"><div class="card"><div class="card-h"><h3>Backup</h3></div><div class="card-b"><p style="margin-top:0">Download all records as one file, keep it safe, and restore it on any computer.</p><div class="actions"><button class="btn btn-p" id="ex">' + I("download") + 'Download backup</button><label class="btn">' + I("upload") + 'Restore backup<input type="file" accept="application/json,.json" id="im" hidden></label></div>' +
      '<p class="small muted">Records are stored in this browser (' + Math.round(size / 1024) + ' KB). Connect the online database to share them between computers.</p></div></div>' +
      '<div class="card"><div class="card-h"><h3>SMS queue</h3></div><div class="card-b"><p style="margin-top:0"><b>' + sms + "</b> messages waiting. They are sent once an SMS gateway is connected.</p>" + (sms ? '<div class="actions"><button class="btn" id="sx">' + I("download") + 'Export list</button><button class="btn btn-bad" id="sc">Clear queue</button></div>' : "") + "</div></div></div>" +
      '<div class="card"><div class="card-h"><h3>Start fresh</h3></div><div class="card-b"><p style="margin-top:0">Rebuild all records from the starting set. Settings (name, logo, colours) are kept. This cannot be undone.</p><button class="btn btn-bad solid" id="rs">' + I("refresh") + "Rebuild all records</button></div></div>";
    UI.$("#ex", box).addEventListener("click", backup);
    UI.$("#im", box).addEventListener("change", function () {
      var file = this.files[0]; if (!file) return; var r = new FileReader();
      r.onload = function () { UI.confirm("Replace all current records with the backup from " + file.name + "?", "Restore", true).then(function (ok) { if (!ok) return; try { DB.importJSON(r.result); UI.toast("Backup restored."); App.relayout(); } catch (e) { UI.toast(e.message, "error"); } }); };
      r.readAsText(file);
    });
    var sx = UI.$("#sx", box); if (sx) sx.addEventListener("click", function () { UI.csv("sms-queue.csv", [["Date", "Time", "To", "Message", "Status"]].concat(DB.data.sms.map(function (m) { return [m.date, m.time, m.to, m.text, m.status]; }))); });
    var sc = UI.$("#sc", box); if (sc) sc.addEventListener("click", function () { UI.confirm("Clear all queued SMS?", "Clear", true).then(function (ok) { if (ok) { DB.data.sms = []; DB.save(); App.rerender(); } }); });
    UI.$("#rs", box).addEventListener("click", function () { UI.confirm("Rebuild all records? Current students, fees, attendance and results will be replaced.", "Rebuild", true).then(function (ok) { if (!ok) return; DB.reset(); DB.logout(); location.href = "index.html"; }); });
  }
})();
