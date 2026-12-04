/* Academic tools: class routine (with clash check), exam routine, question bank, question paper, homework, classes & subjects */
(function () {
  "use strict";
  var E = UI.esc, I = UI.icon;
  var DAYS_FULL = { Sat: "Saturday", Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday" };
  function days() { return DB.data.routineDays || ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"]; }
  function periodLabel(i) { var p = DB.data.periods[i]; return p ? p[0] + "–" + p[1] : ""; }
  function busy(day, pi, tid, exceptSec) {
    var out = [];
    Object.keys(DB.data.routine).forEach(function (sid) { if (sid === exceptSec) return; var c = (DB.data.routine[sid][day] || [])[pi]; if (c && c.t === tid) out.push(sid); });
    return out;
  }
  function clashes() {
    var map = {};
    days().forEach(function (d) { DB.data.periods.forEach(function (_, pi) { var seen = {}; Object.keys(DB.data.routine).forEach(function (sid) { var c = (DB.data.routine[sid][d] || [])[pi]; if (!c) return; (seen[c.t] = seen[c.t] || []).push(sid); }); Object.keys(seen).forEach(function (t) { if (seen[t].length > 1) seen[t].forEach(function (sid) { map[sid + "|" + d + "|" + pi] = { t: t, with: seen[t] }; }); }); }); });
    return map;
  }
  App.routineClashes = clashes;

  /* ---------- class routine ---------- */
  App.route("routine", {
    title: "Class Routine", roles: ["admin", "teacher"],
    render: function (el, q) {
      var admin = App.can("admin"), mode = q.teacher || (!admin && !q.section) ? "teacher" : "section";
      var tid = q.teacher || (admin ? "T001" : App.user.id), secId = q.section || (App.classTeacherOf()[0] || DB.sections()[0]).id;
      var cl = clashes(), nClash = Object.keys(cl).length;
      el.innerHTML = '<div class="page-head"><div><h2>Class routine</h2><p>' + (admin ? "Tap a period to change the subject or teacher. A teacher booked in two classes at the same time is shown in red." : "Your weekly periods and each class's routine.") + '</p></div><div class="actions"><button class="btn" id="pr">' + I("print") + "Print</button></div></div>" +
        (admin && nClash ? '<div class="alert bad">' + I("alert") + "<div><b>" + nClash / 2 + " clash" + (nClash > 2 ? "es" : "") + "</b> found: a teacher is booked in two classes in the same period. Fix the red cells.</div></div>" : "") +
        '<div class="card"><div class="card-h"><div class="filters"><div class="seg" id="md"><button type="button" data-v="section" class="' + (mode === "section" ? "on" : "") + '">By class</button><button type="button" data-v="teacher" class="' + (mode === "teacher" ? "on" : "") + '">By teacher</button></div>' +
        (mode === "section" ? '<select class="input" id="sec">' + UI.allSectionOpts(secId) + "</select>" : '<select class="input" id="tch"' + (admin ? "" : " disabled") + ">" + UI.options(DB.teachers().map(function (t) { return [t.id, t.name]; }), tid) + "</select>") +
        "</div>" + (mode === "section" ? '<span class="small muted">Room ' + E(DB.section(secId).room) + " · Class teacher: " + E((DB.teacher(DB.section(secId).teacherId) || {}).name || "—") + "</span>" : '<span class="small muted" id="load"></span>') + "</div>" +
        '<div class="table-wrap"><table class="t routine"><thead><tr><th>Day</th>' + DB.data.periods.map(function (p, i) { return (i === DB.data.breakAfter ? '<th class="rt-break">Break</th>' : "") + "<th>Period " + (i + 1) + '<br><span class="small" style="text-transform:none;letter-spacing:0">' + periodLabel(i) + "</span></th>"; }).join("") + "</tr></thead><tbody>" +
        days().map(function (d) {
          return "<tr><td><b>" + DAYS_FULL[d] + "</b></td>" + DB.data.periods.map(function (_, pi) {
            var br = pi === DB.data.breakAfter ? '<td class="rt-break">' + (d === days()[0] ? "10:15–10:45" : "") + "</td>" : "";
            if (mode === "section") {
              var c = (DB.data.routine[secId][d] || [])[pi], key = secId + "|" + d + "|" + pi, n = DB.section(secId).classId.slice(1);
              var exists = pi < (n <= 2 ? 4 : n <= 5 ? 5 : 6) || c;
              if (!exists) return br + '<td><span class="rt-cell free">—</span></td>';
              if (!c) return br + '<td><span class="rt-cell free' + (admin ? " edit" : "") + '" data-cell="' + d + "|" + pi + '"' + (admin ? ' tabindex="0" role="button"' : "") + ">Library / free</span></td>";
              var sub = DB.subject(c.s) || {}, t = DB.teacher(c.t) || {};
              return br + '<td><span class="rt-cell' + (cl[key] ? " clash" : "") + (admin ? " edit" : "") + '" data-cell="' + d + "|" + pi + '"' + (admin ? ' tabindex="0" role="button"' : "") + (cl[key] ? ' title="Also in ' + E(cl[key].with.filter(function (x) { return x !== secId; }).map(function (x) { return DB.secLabel(x); }).join(", ")) + '"' : "") + "><b>" + E(sub.name) + "</b>" + E(t.name ? t.name.replace(/^(Md\.|Mst\.|Moulana|Hafez|Mufti)\s+/, "") : "") + "</span></td>";
            }
            var hits = busy(d, pi, tid);
            if (!hits.length) return br + '<td><span class="rt-cell free">—</span></td>';
            return br + "<td>" + hits.map(function (sid) { var c2 = DB.data.routine[sid][d][pi]; return '<span class="rt-cell' + (hits.length > 1 ? " clash" : "") + '"><b>' + E(DB.secLabel(sid)) + "</b>" + E((DB.subject(c2.s) || {}).name) + "</span>"; }).join("") + "</td>";
          }).join("") + "</tr>";
        }).join("") + "</tbody></table></div></div>";
      if (mode === "teacher") { var n = 0; days().forEach(function (d) { DB.data.periods.forEach(function (_, pi) { n += busy(d, pi, tid).length; }); }); UI.$("#load", el).textContent = n + " periods a week"; }
      UI.$("#md", el).addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.v === "teacher") App.setQuery({ teacher: tid, section: "" }); else App.setQuery({ teacher: "", section: secId }); });
      var s = UI.$("#sec", el); if (s) s.addEventListener("change", function () { App.setQuery({ section: this.value }); });
      var t = UI.$("#tch", el); if (t) t.addEventListener("change", function () { App.setQuery({ teacher: this.value }); });
      UI.$("#pr", el).addEventListener("click", function () { UI.openPrint("routine", mode === "section" ? { section: secId } : { teacher: tid }); });
      if (admin && mode === "section") el.addEventListener("click", function (e) { var c = e.target.closest("[data-cell]"); if (c) cellForm(secId, c.dataset.cell.split("|")[0], +c.dataset.cell.split("|")[1]); });
      if (admin && mode === "section") el.addEventListener("keydown", function (e) { var c = e.target.closest("[data-cell]"); if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); c.click(); } });
    }
  });
  function cellForm(secId, day, pi) {
    var row = DB.data.routine[secId][day], cur = row[pi] || {}, classId = DB.section(secId).classId;
    var tOpts = function (sel) { return DB.teachers().map(function (t) { var b = busy(day, pi, t.id, secId); return [t.id, t.name + (b.length ? "  (busy: " + DB.secLabel(b[0]) + ")" : "")]; }); };
    var m = UI.modal({
      title: DB.secLabel(secId) + " · " + DAYS_FULL[day] + ", period " + (pi + 1),
      body: '<form class="form" id="cf">' + UI.field("Subject", '<select class="input" name="s" id="cs">' + UI.options(DB.subjects(classId).map(function (s) { return [s.id, s.name]; }), cur.s, "Free period / library") + "</select>") +
        UI.field("Teacher", '<select class="input" name="t" id="ct">' + UI.options(tOpts(), cur.t, "—") + "</select>") + '<div id="cw"></div></form>',
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="cok">Save</button>'
    });
    var cs = UI.$("#cs", m.el), ct = UI.$("#ct", m.el), cw = UI.$("#cw", m.el);
    function warn() { var b = ct.value ? busy(day, pi, ct.value, secId) : []; cw.innerHTML = b.length ? '<div class="alert bad">' + I("alert") + "<div>" + E(DB.teacher(ct.value).name) + " already has " + E(DB.secLabel(b[0])) + " in this period. Pick another teacher or change that class first.</div></div>" : ""; return !b.length; }
    cs.addEventListener("change", function () { var sub = DB.subject(cs.value); if (sub && !ct.value) ct.value = sub.teacherId; warn(); });
    ct.addEventListener("change", warn); warn();
    UI.$("#cok", m.el).addEventListener("click", function () {
      if (cs.value && !ct.value) { ct.closest(".field").classList.add("err"); return; }
      if (cs.value && !warn()) { UI.toast("That teacher is busy in this period.", "error"); return; }
      while (row.length <= pi) row.push(null);
      row[pi] = cs.value ? { s: cs.value, t: ct.value } : null;
      DB.save(); m.close(); UI.toast("Routine updated."); App.rerender();
    });
  }

  /* ---------- exam routine ---------- */
  App.route("exam-routine", {
    title: "Exam Routine", roles: ["admin"],
    render: function (el, q) {
      var exams = DB.list("exams").slice().sort(function (a, b) { return a.start < b.start ? 1 : -1; });
      var ex = DB.exam(q.exam) || exams.filter(function (x) { return x.end >= DB.today(); })[0] || exams[0];
      if (!ex) { el.innerHTML = UI.empty("Create an exam first.", "clipboard"); return; }
      var classId = q.class || "";
      var list = DB.data.examRoutine.filter(function (r) { return r.examId === ex.id && (!classId || r.classId === classId); }).sort(function (a, b) { return (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) || (+a.classId.slice(1) - +b.classId.slice(1)) || (a.start < b.start ? -1 : 1); });
      var bad = erClashes(ex.id);
      el.innerHTML = '<div class="page-head"><div><h2>Exam routine</h2><p>Date and time of each paper. A class with two papers at the same time is flagged.</p></div><div class="actions"><button class="btn" id="pr">' + I("print") + 'Print</button><button class="btn btn-p" id="add">' + I("plus") + "Add paper</button></div></div>" +
        (Object.keys(bad).length ? '<div class="alert bad">' + I("alert") + "<div>Some classes have two papers at the same time. They are marked below.</div></div>" : "") +
        '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="ex">' + UI.options(exams.map(function (x) { return [x.id, x.name]; }), ex.id) + '</select><select class="input" id="cl">' + UI.classOpts(classId, "All classes") + "</select></div><span class=\"small muted\">" + list.length + " papers</span></div>" +
        (list.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th>Date</th><th>Class</th><th>Subject</th><th>Time</th><th>Room</th><th></th></tr></thead><tbody>' +
          list.map(function (r) { return "<tr" + (bad[r.id] ? ' style="background:var(--bad-bg)"' : "") + '><td class="lead"><b>' + DB.fmtDate(r.date) + "</b> <span class=\"small muted\">" + DB.DAY[DB.parse(r.date).getDay()] + '</span></td><td data-l="Class">' + E(DB.clsLabel(r.classId)) + '</td><td data-l="Subject">' + E((DB.subject(r.subjectId) || {}).name) + (bad[r.id] ? ' <span class="badge bad">Clash</span>' : "") + '</td><td data-l="Time">' + E(r.start + "–" + r.end) + '</td><td data-l="Room">' + E(r.room || "") + '</td><td class="right nowrap"><button class="btn btn-xs" data-ed="' + r.id + '">' + I("edit") + '</button> <button class="btn btn-xs btn-bad" data-del="' + r.id + '">' + I("trash") + "</button></td></tr>"; }).join("") +
          "</tbody></table></div>" : UI.empty("No papers scheduled yet.", "calendar")) + "</div>";
      UI.$("#ex", el).addEventListener("change", function () { App.setQuery({ exam: this.value }); });
      UI.$("#cl", el).addEventListener("change", function () { App.setQuery({ class: this.value }); });
      UI.$("#pr", el).addEventListener("click", function () { UI.openPrint("examroutine", { exam: ex.id, class: classId }); });
      UI.$("#add", el).addEventListener("click", function () { erForm(ex, { classId: classId || "c1", date: ex.start, start: "10:00", end: "13:00", room: "" }); });
      el.addEventListener("click", function (e) {
        var ed = e.target.closest("[data-ed]"), del = e.target.closest("[data-del]");
        if (ed) erForm(ex, DB.data.examRoutine.filter(function (r) { return r.id === ed.dataset.ed; })[0]);
        if (del) UI.confirm("Remove this paper from the routine?", "Remove", true).then(function (ok) { if (ok) { DB.data.examRoutine = DB.data.examRoutine.filter(function (r) { return r.id !== del.dataset.del; }); DB.save(); App.rerender(); } });
      });
    }
  });
  function overlap(a, b) { return a.date === b.date && a.classId === b.classId && a.start < b.end && b.start < a.end; }
  function erClashes(examId) { var l = DB.data.examRoutine.filter(function (r) { return r.examId === examId; }), bad = {}; l.forEach(function (a, i) { l.slice(i + 1).forEach(function (b) { if (overlap(a, b)) { bad[a.id] = 1; bad[b.id] = 1; } }); }); return bad; }
  function erForm(ex, r) {
    var isNew = !r.id;
    var m = UI.modal({
      title: isNew ? "Add paper" : "Edit paper",
      body: '<form class="form cols-2" id="rf" novalidate>' + UI.field("Class", '<select class="input" name="classId" id="rc">' + UI.classOpts(r.classId) + "</select>") + UI.field("Subject", '<select class="input" name="subjectId" id="rs"></select>') +
        UI.field("Date", '<input class="input" type="date" name="date" value="' + E(r.date) + '" required>', { req: true }) + UI.field("Room", '<input class="input" name="room" value="' + E(r.room || "") + '" placeholder="e.g. Hall room">') +
        UI.field("Starts", '<input class="input" type="time" name="start" value="' + E(r.start) + '" required>', { req: true }) + UI.field("Ends", '<input class="input" type="time" name="end" value="' + E(r.end) + '" required>', { req: true, err: "Must be after the start time." }) + '<div id="rw" class="full"></div></form>',
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="rok">Save</button>'
    });
    var rc = UI.$("#rc", m.el), rs = UI.$("#rs", m.el);
    function subs() { rs.innerHTML = UI.options(DB.subjects(rc.value).map(function (s) { return [s.id, s.name]; }), r.subjectId); }
    subs(); rc.addEventListener("change", subs);
    UI.$("#rok", m.el).addEventListener("click", function () {
      var f = UI.$("#rf", m.el); if (!UI.validate(f)) return;
      var d = UI.formData(f); if (d.end <= d.start) { f.querySelector("[name=end]").closest(".field").classList.add("err"); return; }
      d.examId = ex.id;
      var c = DB.data.examRoutine.filter(function (x) { return x.id !== r.id && x.examId === ex.id && overlap(x, d); })[0];
      if (c) { UI.$("#rw", m.el).innerHTML = '<div class="alert bad">' + I("alert") + "<div>" + E(DB.clsLabel(d.classId)) + " already has " + E(DB.subject(c.subjectId).name) + " at " + E(c.start + "–" + c.end) + " on this day.</div></div>"; return; }
      if (isNew) { d.id = "ER" + DB.nextSeq("examRoutine") + DB.uid("").slice(-3); DB.data.examRoutine.push(d); } else Object.assign(r, d);
      DB.save(); m.close(); UI.toast("Exam routine saved."); App.rerender();
    });
  }

  /* ---------- question bank ---------- */
  var QT = { mcq: "MCQ", cq: "Creative (CQ)", short: "Short / written" };
  App.route("qbank", {
    title: "Question Bank", roles: ["admin", "teacher"],
    render: function (el, q) {
      var secs = App.mySections(), classIds = []; secs.forEach(function (s) { if (classIds.indexOf(s.classId) < 0) classIds.push(s.classId); });
      var classId = q.class && classIds.indexOf(q.class) >= 0 ? q.class : (classIds.indexOf("c6") >= 0 ? "c6" : classIds[0]);
      var subs = App.mySubjects(classId); var subId = q.subject || "";
      var list = DB.list("qbank").filter(function (x) { return x.classId === classId && (!subId || x.subjectId === subId) && (!q.type || x.type === q.type) && (!q.q || (x.text + " " + (x.stem || "") + " " + x.chapter).toLowerCase().indexOf(q.q.toLowerCase()) >= 0); });
      if (!App.can("admin")) { var mine = subs.map(function (s) { return s.id; }); list = list.filter(function (x) { return mine.indexOf(x.subjectId) >= 0; }); }
      var pg = UI.paginate(list, +q.page || 1, 20);
      el.innerHTML = '<div class="page-head"><div><h2>Question bank</h2><p>MCQ, creative and short questions by class, subject and chapter. Use them to build question papers.</p></div><div class="actions"><a class="btn" href="#/qpaper?class=' + classId + '">' + I("file") + 'Make question paper</a><button class="btn btn-p" id="add">' + I("plus") + "Add question</button></div></div>" +
        '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="cl">' + UI.options(classIds.map(function (c) { return [c, DB.clsLabel(c)]; }), classId) + '</select><select class="input" id="sb">' + UI.options(subs.map(function (s) { return [s.id, s.name]; }), subId, "All subjects") + '</select><select class="input" id="ty">' + UI.options(Object.keys(QT).map(function (k) { return [k, QT[k]]; }), q.type || "", "All types") + '</select><div class="search-wrap">' + I("search") + '<input class="input" id="qq" placeholder="Search questions" value="' + E(q.q || "") + '"></div></div><span class="small muted">' + list.length + " questions</span></div>" +
        (list.length ? pg.rows.map(qItem).join("") + UI.pager(pg) : UI.empty("No questions here yet. Add the first one.", "question")) + "</div>";
      UI.$("#cl", el).addEventListener("change", function () { App.setQuery({ class: this.value, subject: "", page: "" }); });
      UI.$("#sb", el).addEventListener("change", function () { App.setQuery({ subject: this.value, page: "" }); });
      UI.$("#ty", el).addEventListener("change", function () { App.setQuery({ type: this.value, page: "" }); });
      UI.$("#qq", el).addEventListener("change", function () { App.setQuery({ q: this.value, page: "" }); });
      UI.$("#add", el).addEventListener("click", function () { qForm({ classId: classId, subjectId: subId || (subs[0] && subs[0].id), type: q.type || "mcq" }); });
      el.addEventListener("click", function (e) {
        var p = e.target.closest("[data-page]"); if (p) return App.setQuery({ page: p.dataset.page });
        var ed = e.target.closest("[data-qed]"), del = e.target.closest("[data-qdel]");
        if (ed) qForm(DB.get("qbank", ed.dataset.qed));
        if (del) UI.confirm("Delete this question?", "Delete", true).then(function (ok) { if (ok) { DB.remove("qbank", del.dataset.qdel); UI.toast("Question deleted.", "info"); App.rerender(); } });
      });
    }
  });
  var BN_L = ["ক", "খ", "গ", "ঘ"];
  function qItem(x) {
    var sub = DB.subject(x.subjectId) || {};
    var body = x.type === "mcq" ? "<p>" + E(x.text) + '</p><div class="q-opts">' + x.options.map(function (o, i) { return '<span class="' + (i === x.answer ? "ok" : "") + '">' + BN_L[i] + ") " + E(o) + (i === x.answer ? " ✓" : "") + "</span>"; }).join("") + "</div>"
      : x.type === "cq" ? "<p>" + E(x.stem) + "</p><ol type=\"a\">" + (x.parts || []).map(function (p) { return "<li>" + E(p) + "</li>"; }).join("") + "</ol>" : "<p>" + E(x.text) + "</p>";
    return '<div class="q-item"><div class="q-meta"><span class="badge info">' + QT[x.type] + '</span><span class="badge">' + E(sub.name) + '</span><span class="small muted">' + E(x.chapter) + " · " + (x.marks || (x.type === "cq" ? 10 : 1)) + ' marks</span><span style="flex:1"></span><button class="btn btn-xs" data-qed="' + x.id + '" aria-label="Edit">' + I("edit") + '</button><button class="btn btn-xs btn-bad" data-qdel="' + x.id + '" aria-label="Delete">' + I("trash") + "</button></div>" + body + "</div>";
  }
  function qForm(x) {
    var isNew = !x.id, subs = App.mySubjects(x.classId);
    var chapters = []; DB.list("qbank").forEach(function (y) { if (y.subjectId === x.subjectId && chapters.indexOf(y.chapter) < 0) chapters.push(y.chapter); });
    var m = UI.modal({
      title: isNew ? "Add question" : "Edit question", wide: true,
      body: '<form class="form cols-3" id="qf" novalidate>' + UI.field("Subject", '<select class="input" name="subjectId">' + UI.options(subs.map(function (s) { return [s.id, s.name]; }), x.subjectId) + "</select>") +
        UI.field("Type", '<select class="input" name="type" id="qt">' + UI.options(Object.keys(QT).map(function (k) { return [k, QT[k]]; }), x.type) + "</select>") +
        UI.field("Marks", '<input class="input" type="number" min="1" max="20" name="marks" value="' + E(x.marks || (x.type === "cq" ? 10 : x.type === "short" ? 2 : 1)) + '">') +
        UI.field("Chapter", '<input class="input" name="chapter" list="chs" value="' + E(x.chapter || "") + '" required><datalist id="chs">' + chapters.map(function (c) { return '<option value="' + E(c) + '">'; }).join("") + "</datalist>", { req: true, cls: "full" }) +
        '<div class="full" id="qbody"></div></form>',
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="qok">Save</button>'
    });
    var qt = UI.$("#qt", m.el), box = UI.$("#qbody", m.el);
    function body() {
      var t = qt.value;
      box.innerHTML = t === "mcq" ? '<div class="form cols-2">' + UI.field("Question", '<textarea class="input" name="text" required>' + E(x.text || "") + "</textarea>", { req: true, cls: "full" }) + [0, 1, 2, 3].map(function (i) { return UI.field("Option " + BN_L[i] + ' <label class="check small" style="float:right;font-weight:500"><input type="radio" name="answer" value="' + i + '"' + ((x.answer || 0) === i ? " checked" : "") + "> Correct</label>", '<input class="input" name="o' + i + '" value="' + E((x.options || [])[i] || "") + '" required>', { req: true }); }).join("") + "</div>"
        : t === "cq" ? '<div class="form">' + UI.field("Stem (scenario)", '<textarea class="input" name="stem" required>' + E(x.stem || "") + "</textarea>", { req: true }) + ["a) Knowledge", "b) Comprehension", "c) Application", "d) Higher ability"].map(function (l, i) { return UI.field(l, '<input class="input" name="p' + i + '" value="' + E((x.parts || [])[i] || "") + '" required>', { req: true }); }).join("") + "</div>"
        : UI.field("Question", '<textarea class="input" name="text" required>' + E(x.text || "") + "</textarea>", { req: true });
    }
    body(); qt.addEventListener("change", function () { var mk = m.el.querySelector("[name=marks]"); mk.value = qt.value === "cq" ? 10 : qt.value === "short" ? 2 : 1; body(); });
    UI.$("#qok", m.el).addEventListener("click", function () {
      var f = UI.$("#qf", m.el); if (!UI.validate(f)) return;
      var d = UI.formData(f), o = { classId: x.classId, subjectId: d.subjectId, type: d.type, chapter: d.chapter, marks: +d.marks || 1 };
      if (d.type === "mcq") { o.text = d.text; o.options = [d.o0, d.o1, d.o2, d.o3]; o.answer = +d.answer || 0; }
      else if (d.type === "cq") { o.text = ""; o.stem = d.stem; o.parts = [d.p0, d.p1, d.p2, d.p3]; }
      else o.text = d.text;
      if (isNew) { o.by = App.user.id; o.added = DB.today(); DB.add("qbank", o, "Q"); } else { delete x.options; delete x.parts; delete x.stem; DB.update("qbank", x.id, o); }
      m.close(); UI.toast("Question saved."); App.rerender();
    });
  }

  /* ---------- question paper generator ---------- */
  App.route("qpaper", {
    title: "Question Paper", roles: ["admin", "teacher"],
    render: function (el, q) {
      var secs = App.mySections(), classIds = []; secs.forEach(function (s) { if (classIds.indexOf(s.classId) < 0) classIds.push(s.classId); });
      var classId = q.class && classIds.indexOf(q.class) >= 0 ? q.class : (classIds.indexOf("c6") >= 0 ? "c6" : classIds[0]);
      var subs = App.mySubjects(classId).filter(function (s) { return DB.list("qbank").some(function (x) { return x.subjectId === s.id; }); });
      var sub = subs.filter(function (s) { return s.id === q.subject; })[0] || subs[0];
      var pool = sub ? DB.list("qbank").filter(function (x) { return x.subjectId === sub.id; }) : [];
      var chapters = []; pool.forEach(function (x) { if (chapters.indexOf(x.chapter) < 0) chapters.push(x.chapter); }); chapters.sort();
      var cnt = function (t) { return pool.filter(function (x) { return x.type === t; }).length; };
      var exams = DB.list("exams");
      el.innerHTML = '<div class="page-head"><div><h2>Question paper</h2><p>Pick chapters and how many questions of each type. Questions are drawn at random from the bank and printed with the ' + (DB.cfg().isMadrasa ? "madrasa" : "school") + " header.</p></div></div>" +
        '<div class="grid g-1-2"><div class="card"><div class="card-h"><h3>Settings</h3></div><div class="card-b"><form class="form" id="pf" novalidate>' +
        UI.field("Class", '<select class="input" id="cl">' + UI.options(classIds.map(function (c) { return [c, DB.clsLabel(c)]; }), classId) + "</select>") +
        UI.field("Subject", '<select class="input" id="sb">' + (subs.length ? UI.options(subs.map(function (s) { return [s.id, s.name]; }), sub && sub.id) : '<option value="">No questions in the bank yet</option>') + "</select>") +
        UI.field("Exam title", '<input class="input" name="title" list="exl" value="' + E((exams.filter(function (x) { return x.end >= DB.today(); })[0] || {}).name || "") + '" required><datalist id="exl">' + exams.map(function (x) { return '<option value="' + E(x.name) + '">'; }).join("") + "</datalist>", { req: true }) +
        '<div class="form cols-2">' + UI.field("Time", '<input class="input" name="time" value="2 hours 30 minutes">') + UI.field("Date", '<input class="input" type="date" name="date" value="' + DB.today() + '">') + "</div>" +
        (chapters.length ? '<div class="field"><span class="lbl-t">Chapters</span><div style="display:grid;gap:6px">' + chapters.map(function (c) { return '<label class="check"><input type="checkbox" name="ch" value="' + E(c) + '" checked> ' + E(c) + "</label>"; }).join("") + "</div></div>" : "") +
        '<div class="form cols-3">' + UI.field("MCQ", '<input class="input" type="number" min="0" name="nm" value="' + Math.min(cnt("mcq"), 10) + '">', { hint: cnt("mcq") + " in bank" }) + UI.field("Creative", '<input class="input" type="number" min="0" name="nc" value="' + Math.min(cnt("cq"), 3) + '">', { hint: cnt("cq") + " in bank" }) + UI.field("Short", '<input class="input" type="number" min="0" name="ns" value="' + Math.min(cnt("short"), 3) + '">', { hint: cnt("short") + " in bank" }) + "</div>" +
        '<button class="btn btn-p btn-block" type="submit"' + (sub ? "" : " disabled") + ">" + I("refresh") + "Build paper</button></form></div></div>" +
        '<div class="card"><div class="card-h"><h3>Preview</h3><div class="actions" id="pa"></div></div><div id="pv">' + UI.empty("Build a paper to see it here.", "file") + "</div></div></div>";
      UI.$("#cl", el).addEventListener("change", function () { App.setQuery({ class: this.value, subject: "" }); });
      UI.$("#sb", el).addEventListener("change", function () { App.setQuery({ subject: this.value }); });
      UI.$("#pf", el).addEventListener("submit", function (e) {
        e.preventDefault(); var f = this; if (!UI.validate(f)) return;
        var d = UI.formData(f), chs = UI.$$("[name=ch]", f).filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
        var from = pool.filter(function (x) { return !chapters.length || chs.indexOf(x.chapter) >= 0; });
        var take = function (t, n) { var l = from.filter(function (x) { return x.type === t; }).slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = l[i]; l[i] = l[j]; l[j] = tmp; } return l.slice(0, Math.max(0, n)); };
        var picked = take("cq", +d.nc).concat(take("short", +d.ns)).concat(take("mcq", +d.nm));
        if (!picked.length) { UI.toast("No questions match. Pick more chapters or add questions.", "error"); return; }
        var paper = { id: "P" + Date.now().toString(36), classId: classId, subjectId: sub.id, title: d.title, time: d.time, date: d.date, q: picked.map(function (x) { return x.id; }), by: App.user.id, made: DB.today() };
        DB.data.papers = (DB.data.papers || []).slice(-19); DB.data.papers.push(paper); DB.save();
        var total = DB.sum(picked, function (x) { return x.marks || (x.type === "cq" ? 10 : 1); });
        UI.$("#pv", el).innerHTML = '<div class="card-b" style="border-bottom:1px solid var(--line-2)"><b>' + E(d.title) + "</b><br><span class=\"small muted\">" + E(DB.clsLabel(classId)) + " · " + E(sub.name) + " · " + picked.length + " questions · Full marks " + total + "</span></div>" + picked.map(qItem).join("").replace(/<button[^>]*data-q(ed|del)[^>]*>.*?<\/button>/g, "");
        UI.$("#pa", el).innerHTML = '<button class="btn btn-sm" id="rb">' + I("refresh") + 'Shuffle again</button><button class="btn btn-sm btn-p" id="pp">' + I("print") + "Print paper</button>";
        UI.$("#rb", el).addEventListener("click", function () { UI.$("#pf", el).requestSubmit(); });
        UI.$("#pp", el).addEventListener("click", function () { UI.openPrint("qpaper", { id: paper.id }); });
      });
    }
  });

  /* ---------- homework ---------- */
  App.route("homework", {
    title: "Homework", roles: ["admin", "teacher"],
    render: function (el, q) {
      var secs = App.mySections(), sec = q.section || "";
      var list = DB.list("homework").filter(function (h) { return secs.some(function (s) { return s.id === h.sectionId; }) && (!sec || h.sectionId === sec) && (App.can("admin") || h.teacherId === App.user.id || DB.section(h.sectionId).teacherId === App.user.id); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      el.innerHTML = '<div class="page-head"><div><h2>Homework</h2><p>Homework shows up in the student and guardian app right away.</p></div><div class="actions"><button class="btn btn-p" id="add">' + I("plus") + "Give homework</button></div></div>" +
        '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="sec">' + UI.options(secs.map(function (s) { return [s.id, DB.secLabel(s.id)]; }), sec, "All my classes") + "</select></div></div>" +
        (list.length ? '<ul class="list">' + list.map(function (h) { var sub = DB.subject(h.subjectId) || {}, over = h.due < DB.today(); return '<li><span class="note-cat">' + I("homework") + '</span><div class="grow"><b>' + E(h.title) + '</b><small>' + E(DB.secLabel(h.sectionId)) + " · " + E(sub.name) + " · given " + DB.fmtDate(h.date) + "</small>" + (h.details ? '<div class="small" style="margin-top:3px">' + E(h.details) + "</div>" : "") + '</div><span class="badge ' + (over ? "" : "warn") + '">' + (over ? "Closed " : "Due ") + DB.fmtDate(h.due) + '</span><button class="btn btn-xs" data-ed="' + h.id + '" aria-label="Edit">' + I("edit") + '</button><button class="btn btn-xs btn-bad" data-del="' + h.id + '" aria-label="Delete">' + I("trash") + "</button></li>"; }).join("") + "</ul>" : UI.empty("No homework given yet.", "homework")) + "</div>";
      UI.$("#sec", el).addEventListener("change", function () { App.setQuery({ section: this.value }); });
      UI.$("#add", el).addEventListener("click", function () { hwForm({ sectionId: sec || (App.classTeacherOf()[0] || secs[0]).id, date: DB.today(), due: DB.addDays(DB.today(), 2) }); });
      el.addEventListener("click", function (e) {
        var ed = e.target.closest("[data-ed]"), del = e.target.closest("[data-del]");
        if (ed) hwForm(DB.get("homework", ed.dataset.ed));
        if (del) UI.confirm("Delete this homework?", "Delete", true).then(function (ok) { if (ok) { DB.remove("homework", del.dataset.del); App.rerender(); } });
      });
    }
  });
  function hwForm(h) {
    var isNew = !h.id, secs = App.mySections();
    var m = UI.modal({
      title: isNew ? "Give homework" : "Edit homework",
      body: '<form class="form cols-2" id="hf" novalidate>' + UI.field("Class", '<select class="input" name="sectionId" id="hs">' + UI.options(secs.map(function (s) { return [s.id, DB.secLabel(s.id)]; }), h.sectionId) + "</select>") + UI.field("Subject", '<select class="input" name="subjectId" id="hb"></select>') +
        UI.field("Title", '<input class="input" name="title" value="' + E(h.title || "") + '" required placeholder="e.g. Exercise 3.2, questions 1–5">', { req: true, cls: "full" }) +
        UI.field("Details", '<textarea class="input" name="details">' + E(h.details || "") + "</textarea>", { cls: "full" }) +
        UI.field("Given on", '<input class="input" type="date" name="date" value="' + E(h.date) + '" required>', { req: true }) + UI.field("Due date", '<input class="input" type="date" name="due" value="' + E(h.due) + '" required>', { req: true, err: "Due date must be on or after the given date." }) + "</form>",
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="hok">Save</button>'
    });
    var hs = UI.$("#hs", m.el), hb = UI.$("#hb", m.el);
    function subs() { var l = App.mySubjects(DB.section(hs.value).classId); if (!l.length) l = DB.subjects(DB.section(hs.value).classId); hb.innerHTML = UI.options(l.map(function (s) { return [s.id, s.name]; }), h.subjectId); }
    subs(); hs.addEventListener("change", subs);
    UI.$("#hok", m.el).addEventListener("click", function () {
      var f = UI.$("#hf", m.el); if (!UI.validate(f)) return;
      var d = UI.formData(f); if (d.due < d.date) { f.querySelector("[name=due]").closest(".field").classList.add("err"); return; }
      if (isNew) { d.teacherId = App.user.role === "teacher" ? App.user.id : (DB.subject(d.subjectId) || {}).teacherId; DB.add("homework", d, "HW"); } else DB.update("homework", h.id, d);
      m.close(); UI.toast("Homework saved."); App.rerender();
    });
  }

  /* ---------- classes, sections, subjects, sessions ---------- */
  App.route("classes", {
    title: "Classes & Subjects", roles: ["admin"],
    render: function (el, q) {
      var tab = q.tab || "sections";
      el.innerHTML = '<div class="page-head"><div><h2>Classes & subjects</h2><p>Sections, class teachers, rooms, subjects and academic sessions.</p></div></div>' +
        '<div class="tabs">' + [["sections", "Classes & sections"], ["subjects", "Subjects"], ["sessions", "Sessions & holidays"]].map(function (t) { return '<a href="#/classes?tab=' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + '</div><div id="rep"></div>';
      ({ sections: sectionsTab, subjects: subjectsTab, sessions: sessionsTab })[tab](UI.$("#rep", el), q);
    }
  });
  function sectionsTab(box) {
    box.innerHTML = '<div class="card"><div class="table-wrap"><table class="t stack"><thead><tr><th>Class</th><th>Section</th><th>Room</th><th>Class teacher</th><th class="num">Students</th><th></th></tr></thead><tbody>' +
      DB.classes().map(function (c) { var ss = DB.sections(c.id); return ss.map(function (s, i) { return '<tr><td class="lead">' + (i === 0 ? "<b>" + E(c.name) + '</b> <span class="small muted">' + E(c.nameBn) + "</span>" : '<span class="small muted">' + E(c.name) + "</span>") + '</td><td data-l="Section">' + E(s.name) + '</td><td data-l="Room">' + E(s.room) + '</td><td data-l="Class teacher">' + E((DB.teacher(s.teacherId) || {}).name || "—") + '</td><td data-l="Students" class="num">' + DB.students({ sectionId: s.id }).length + '</td><td class="right nowrap"><button class="btn btn-xs" data-sec="' + s.id + '">' + I("edit") + "Edit</button>" + (i === ss.length - 1 ? ' <button class="btn btn-xs" data-addsec="' + c.id + '">' + I("plus") + "Section</button>" : "") + "</td></tr>"; }).join(""); }).join("") + "</tbody></table></div></div>";
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-sec]"), a = e.target.closest("[data-addsec]");
      if (b) secForm(DB.section(b.dataset.sec));
      if (a) { var ss = DB.sections(a.dataset.addsec), name = String.fromCharCode(65 + ss.length); secForm({ classId: a.dataset.addsec, name: name, room: "", teacherId: "" }); }
    });
  }
  function secForm(s) {
    var isNew = !s.id;
    var m = UI.modal({
      title: isNew ? "New section in " + DB.clsLabel(s.classId) : DB.secLabel(s.id),
      body: '<form class="form cols-2" id="sf" novalidate>' + UI.field("Section name", '<input class="input" name="name" value="' + E(s.name) + '" required maxlength="12">', { req: true }) + UI.field("Room", '<input class="input" name="room" value="' + E(s.room) + '">') +
        UI.field("Class teacher", '<select class="input" name="teacherId">' + UI.options(DB.teachers().map(function (t) { var o = DB.sections().filter(function (x) { return x.teacherId === t.id && x.id !== s.id; })[0]; return [t.id, t.name + (o ? " (now " + DB.secLabel(o.id) + ")" : "")]; }), s.teacherId, "—") + "</select>", { cls: "full" }) + "</form>",
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="sok">Save</button>'
    });
    UI.$("#sok", m.el).addEventListener("click", function () {
      var f = UI.$("#sf", m.el); if (!UI.validate(f)) return; var d = UI.formData(f);
      if (DB.sections(s.classId).some(function (x) { return x.id !== s.id && x.name.toLowerCase() === d.name.toLowerCase(); })) { f.querySelector("[name=name]").closest(".field").classList.add("err"); UI.toast("That section name is already used in this class.", "error"); return; }
      if (d.teacherId) DB.sections().forEach(function (x) { if (x.id !== s.id && x.teacherId === d.teacherId) x.teacherId = null; });
      if (isNew) { var id = s.classId + d.name.replace(/\s+/g, ""); DB.data.sections.push({ id: id, classId: s.classId, name: d.name, room: d.room, teacherId: d.teacherId || null }); DB.data.routine[id] = {}; days().forEach(function (dn) { DB.data.routine[id][dn] = []; }); DB.save(); }
      else DB.update("sections", s.id, { name: d.name, room: d.room, teacherId: d.teacherId || null });
      m.close(); UI.toast("Section saved."); App.rerender();
    });
  }
  function subjectsTab(box, q) {
    var classId = q.class || "c6", subs = DB.subjects(classId);
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="cl">' + UI.classOpts(classId) + '</select></div><button class="btn btn-sm btn-p" id="add">' + I("plus") + "Add subject</button></div>" +
      '<div class="table-wrap"><table class="t stack"><thead><tr><th>Subject</th><th>Bangla name</th><th class="num">Full marks</th><th class="num">Pass marks</th><th>Main teacher</th><th></th></tr></thead><tbody>' +
      subs.map(function (s) { return '<tr><td class="lead"><b>' + E(s.name) + '</b></td><td data-l="Bangla name">' + E(s.nameBn) + '</td><td data-l="Full marks" class="num">' + s.full + '</td><td data-l="Pass marks" class="num">' + s.pass + '</td><td data-l="Main teacher">' + E((DB.teacher(s.teacherId) || {}).name || "—") + '</td><td class="right nowrap"><button class="btn btn-xs" data-ed="' + s.id + '">' + I("edit") + '</button> <button class="btn btn-xs btn-bad" data-del="' + s.id + '">' + I("trash") + "</button></td></tr>"; }).join("") + "</tbody></table></div></div>";
    UI.$("#cl", box).addEventListener("change", function () { App.setQuery({ class: this.value }); });
    UI.$("#add", box).addEventListener("click", function () { subForm({ classId: classId, full: 100, pass: 33 }); });
    box.addEventListener("click", function (e) {
      var ed = e.target.closest("[data-ed]"), del = e.target.closest("[data-del]");
      if (ed) subForm(DB.subject(ed.dataset.ed));
      if (del) { var s = DB.subject(del.dataset.del), used = Object.keys(DB.data.marks).some(function (k) { return DB.data.marks[k][s.id] && Object.keys(DB.data.marks[k][s.id]).length; }); UI.confirm("Delete " + s.name + " from " + DB.clsLabel(s.classId) + "?" + (used ? " Marks already entered for it will no longer count in results." : ""), "Delete", true).then(function (ok) { if (!ok) return; DB.remove("subjects", s.id); Object.keys(DB.data.routine).forEach(function (sid) { Object.keys(DB.data.routine[sid]).forEach(function (d) { DB.data.routine[sid][d] = DB.data.routine[sid][d].map(function (c) { return c && c.s === s.id ? null : c; }); }); }); DB.save(); App.rerender(); }); }
    });
  }
  function subForm(s) {
    var isNew = !s.id;
    var m = UI.modal({
      title: isNew ? "Add subject to " + DB.clsLabel(s.classId) : s.name,
      body: '<form class="form cols-2" id="bf" novalidate>' + UI.field("Name (English)", '<input class="input" name="name" value="' + E(s.name || "") + '" required>', { req: true }) + UI.field("Name (Bangla)", '<input class="input" name="nameBn" value="' + E(s.nameBn || "") + '">') +
        UI.field("Full marks", '<input class="input" type="number" min="10" max="200" name="full" value="' + s.full + '" required>', { req: true, err: "Between 10 and 200." }) + UI.field("Pass marks", '<input class="input" type="number" min="1" max="200" name="pass" value="' + s.pass + '" required>', { req: true, err: "Must be less than full marks." }) +
        UI.field("Main teacher", '<select class="input" name="teacherId">' + UI.options(DB.teachers().map(function (t) { return [t.id, t.name + " · " + t.subject]; }), s.teacherId, "—") + "</select>", { cls: "full" }) + "</form>",
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="bok">Save</button>'
    });
    UI.$("#bok", m.el).addEventListener("click", function () {
      var f = UI.$("#bf", m.el); if (!UI.validate(f)) return; var d = UI.formData(f); d.full = +d.full; d.pass = +d.pass;
      if (d.pass >= d.full) { f.querySelector("[name=pass]").closest(".field").classList.add("err"); return; }
      if (isNew) { d.classId = s.classId; d.code = d.name.toLowerCase().replace(/[^a-z]+/g, "").slice(0, 6) || "sub"; d.area = d.code; d.order = DB.subjects(s.classId).length; d.id = s.classId + "-" + d.code + DB.uid("").slice(-3).toLowerCase(); DB.data.subjects.push(d); DB.save(); }
      else DB.update("subjects", s.id, d);
      m.close(); UI.toast("Subject saved."); App.rerender();
    });
  }
  function sessionsTab(box) {
    var hol = DB.data.holidays.slice().sort(function (a, b) { return a.from < b.from ? -1 : 1; });
    box.innerHTML = '<div class="grid g-1-2"><div class="card"><div class="card-h"><h3>Academic sessions</h3><button class="btn btn-sm" id="ns">' + I("plus") + "New session</button></div><ul class=\"list\">" +
      DB.data.sessions.slice().sort(function (a, b) { return a.id < b.id ? 1 : -1; }).map(function (s) { return '<li><span class="note-cat">' + I("calendar") + '</span><div class="grow"><b>Session ' + E(s.name) + "</b><small>" + DB.fmtDate(s.start) + " – " + DB.fmtDate(s.end) + "</small></div>" + (s.current ? '<span class="badge good">Current</span>' : s.closed ? '<span class="badge">Closed</span>' : '<span class="badge info">Next</span>') + "</li>"; }).join("") +
      '</ul><p class="small muted" style="padding:0 16px 14px;margin:0">To move students to the new session, use <a href="#/promotion">Promotion</a> after the annual result.</p></div>' +
      '<div class="card"><div class="card-h"><h3>Holidays ' + DB.currentSession().id + '</h3><button class="btn btn-sm btn-p" id="nh">' + I("plus") + "Add holiday</button></div>" +
      '<div class="table-wrap"><table class="t stack"><thead><tr><th>Holiday</th><th>From</th><th>To</th><th class="num">Days</th><th></th></tr></thead><tbody>' +
      hol.map(function (h) { var n = Math.round((DB.parse(h.to) - DB.parse(h.from)) / 864e5) + 1; return '<tr><td class="lead"><b>' + E(h.title) + '</b><br><span class="small muted">' + E(h.titleBn || "") + '</span></td><td data-l="From">' + DB.fmtDate(h.from) + '</td><td data-l="To">' + DB.fmtDate(h.to) + '</td><td data-l="Days" class="num">' + n + '</td><td class="right"><button class="btn btn-xs btn-bad" data-hdel="' + h.id + '" aria-label="Delete">' + I("trash") + "</button></td></tr>"; }).join("") + "</tbody></table></div></div></div>";
    UI.$("#ns", box).addEventListener("click", function () {
      var y = String(+DB.data.sessions.map(function (s) { return s.id; }).sort().pop() + 1);
      UI.confirm("Create session " + y + "? It starts on 1 January " + y + ".", "Create").then(function (ok) { if (!ok) return; DB.data.sessions.push({ id: y, name: y, start: y + "-01-01", end: y + "-12-31", current: false }); DB.save(); App.rerender(); });
    });
    UI.$("#nh", box).addEventListener("click", function () {
      var m = UI.modal({ title: "Add holiday", body: '<form class="form cols-2" id="hf" novalidate>' + UI.field("Title", '<input class="input" name="title" required>', { req: true, cls: "full" }) + UI.field("Title (Bangla)", '<input class="input" name="titleBn">', { cls: "full" }) + UI.field("From", '<input class="input" type="date" name="from" required>', { req: true }) + UI.field("To", '<input class="input" type="date" name="to" required>', { req: true, err: "Must be on or after the start." }) + "</form>", foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="hok">Save</button>' });
      UI.$("#hok", m.el).addEventListener("click", function () { var f = UI.$("#hf", m.el); if (!UI.validate(f)) return; var d = UI.formData(f); if (d.to < d.from) { f.querySelector("[name=to]").closest(".field").classList.add("err"); return; } DB.add("holidays", d, "H"); m.close(); UI.toast("Holiday added."); App.rerender(); });
    });
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-hdel]"); if (b) UI.confirm("Delete this holiday?", "Delete", true).then(function (ok) { if (ok) { DB.remove("holidays", b.dataset.hdel); App.rerender(); } }); });
  }
})();
