/* Exams: create & publish, fast marks grid, results with GPA and merit, marksheet and tabulation */
(function () {
  "use strict";
  var E = UI.esc, I = UI.icon;
  var KINDS = [["term", "Term exam"], ["ct", "Class exam"], ["model", "Model exam"], ["pre", "Pre-final exam"]];
  function status(ex) { var t = DB.today(); return t < ex.start ? ["Upcoming", "info"] : t <= ex.end ? ["Running", "warn"] : ["Finished", ""]; }
  function progress(ex) {
    var mk = DB.data.marks[ex.id] || {}, subs = DB.subjects(), done = 0;
    subs.forEach(function (s) { var n = DB.students({ classId: s.classId }).length, m = mk[s.id] ? Object.keys(mk[s.id]).length : 0; if (n && m >= n) done++; });
    return { done: done, total: subs.length, pct: subs.length ? Math.round(done * 100 / subs.length) : 0 };
  }

  /* ---------- exams list ---------- */
  App.route("exams", {
    title: "Exams", roles: ["admin"],
    render: function (el) {
      var list = DB.list("exams").slice().sort(function (a, b) { return a.start < b.start ? 1 : -1; });
      el.innerHTML = '<div class="page-head"><div><h2>Exams</h2><p>Create exams, follow marks entry and publish results to the website and the student portal.</p></div><div class="actions"><a class="btn" href="#/settings?tab=grading">' + I("award") + 'Grading rules</a><button class="btn btn-p" id="add">' + I("plus") + "New exam</button></div></div>" +
        '<div class="card">' + (list.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th>Exam</th><th>Dates</th><th>Status</th><th style="width:20%">Marks entered</th><th>Result</th><th></th></tr></thead><tbody>' +
        list.map(function (ex) {
          var st = status(ex), p = progress(ex);
          return '<tr><td class="lead"><b>' + E(ex.name) + '</b><br><span class="small muted">' + E((KINDS.filter(function (k) { return k[0] === ex.kind; })[0] || ["", ""])[1]) + (ex.full ? " · out of " + ex.full : "") + '</span></td><td data-l="Dates" class="nowrap">' + DB.fmtDate(ex.start) + " – " + DB.fmtDate(ex.end) + '</td><td data-l="Status"><span class="badge ' + st[1] + '">' + st[0] + '</span></td><td data-l="Marks entered">' + UI.meter(p.pct, p.pct === 100 ? "good" : "x") + '<span class="small muted">' + p.done + " of " + p.total + " subjects</span></td>" +
            '<td data-l="Result">' + (ex.published ? '<span class="badge good">' + I("check") + "Published</span>" : '<span class="badge">Not published</span>') + "</td>" +
            '<td class="right nowrap"><a class="btn btn-xs" href="#/marks?exam=' + ex.id + '">Marks</a> <a class="btn btn-xs" href="#/results?exam=' + ex.id + '">Results</a> <button class="btn btn-xs" data-ed="' + ex.id + '" aria-label="Edit">' + I("edit") + '</button> <button class="btn btn-xs btn-bad" data-del="' + ex.id + '" aria-label="Delete">' + I("trash") + "</button></td></tr>";
        }).join("") + "</tbody></table></div>" : UI.empty("No exams yet. Create the first one.", "clipboard")) + "</div>";
      UI.$("#add", el).addEventListener("click", function () { examForm(); });
      el.addEventListener("click", function (e) {
        var ed = e.target.closest("[data-ed]"), del = e.target.closest("[data-del]");
        if (ed) examForm(DB.exam(ed.getAttribute("data-ed")));
        if (del) { var ex = DB.exam(del.getAttribute("data-del")); UI.confirm("Delete " + ex.name + "? All marks entered for it will be removed too.", "Delete exam", true).then(function (ok) { if (!ok) return; delete DB.data.marks[ex.id]; DB.data.examRoutine = DB.data.examRoutine.filter(function (r) { return r.examId !== ex.id; }); DB.remove("exams", ex.id); UI.toast("Exam deleted.", "info"); App.rerender(); }); }
      });
    }
  });
  function examForm(ex) {
    var isNew = !ex; ex = ex || { kind: "term", start: DB.today(), end: DB.addDays(DB.today(), 10) };
    var m = UI.modal({
      title: isNew ? "New exam" : "Edit exam",
      body: '<form class="form cols-2" id="ef" novalidate>' +
        UI.field("Exam name (English)", '<input class="input" name="name" value="' + E(ex.name || "") + '" required placeholder="e.g. Pre-final Examination ' + DB.currentSession().id + '">', { req: true, cls: "full" }) +
        UI.field("Exam name (Bangla)", '<input class="input" name="nameBn" value="' + E(ex.nameBn || "") + '" placeholder="যেমন: প্রাক-নির্বাচনী পরীক্ষা">', { cls: "full" }) +
        UI.field("Type", '<select class="input" name="kind">' + UI.options(KINDS, ex.kind) + "</select>") +
        UI.field("Full marks per subject", '<input class="input" type="number" name="full" min="5" max="200" value="' + E(ex.full || "") + '" placeholder="Default 100">', { hint: "Leave empty to use each subject's full marks." }) +
        UI.field("Starts", '<input class="input" type="date" name="start" value="' + E(ex.start) + '" required>', { req: true }) +
        UI.field("Ends", '<input class="input" type="date" name="end" value="' + E(ex.end) + '" required>', { req: true, err: "End date must be on or after the start date." }) +
        '<label class="check full"><input type="checkbox" name="published"' + (ex.published ? " checked" : "") + "> Results published (visible on the website and in the student portal)</label></form>",
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="es">Save</button>'
    });
    UI.$("#es", m.el).addEventListener("click", function () {
      var f = UI.$("#ef", m.el); if (!UI.validate(f)) return;
      var d = UI.formData(f);
      if (d.end < d.start) { f.querySelector("[name=end]").closest(".field").classList.add("err"); return; }
      d.full = d.full ? +d.full : null; if (d.full) d.pass = Math.ceil(d.full * 0.33); else d.pass = undefined;
      if (d.published && !ex.published) d.publishedOn = DB.today();
      if (isNew) { d.id = (d.kind + d.start.replace(/-/g, "")).slice(0, 14); if (DB.exam(d.id)) d.id += DB.uid("").slice(-3); DB.data.exams.push(d); DB.save(); }
      else DB.update("exams", ex.id, d);
      m.close(); UI.toast("Exam saved."); App.rerender();
    });
  }

  /* ---------- marks entry ---------- */
  App.route("marks", {
    title: "Marks Entry", roles: ["admin", "teacher"],
    render: function (el, q) {
      var exams = DB.list("exams").slice().sort(function (a, b) { return a.start < b.start ? 1 : -1; });
      var ex = DB.exam(q.exam) || exams.filter(function (x) { return !x.published && DB.today() >= x.start; })[0] || exams[0];
      var secs = App.mySections();
      if (!ex || !secs.length) { el.innerHTML = UI.empty("Nothing to enter yet.", "clipboard"); return; }
      var sec = DB.section(q.section) && secs.some(function (s) { return s.id === q.section; }) ? DB.section(q.section) : (App.classTeacherOf()[0] || secs[0]);
      var subs = App.mySubjects(sec.classId); if (!subs.length) subs = App.can("admin") ? DB.subjects(sec.classId) : [];
      var sub = subs.filter(function (s) { return s.id === q.subject; })[0] || subs[0];
      var head = '<div class="page-head"><div><h2>Marks entry</h2><p>Type a mark and press Enter to move down. Type <b>AB</b> for absent. Marks save as you go.</p></div></div>' +
        '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="ex">' + UI.options(exams.map(function (x) { return [x.id, x.name]; }), ex.id) + '</select><select class="input" id="sec">' + UI.options(secs.map(function (s) { return [s.id, DB.secLabel(s.id)]; }), sec.id) + "</select>" +
        '<select class="input" id="sub">' + UI.options(subs.map(function (s) { return [s.id, s.name]; }), sub ? sub.id : "") + '</select></div><span id="sv" class="small muted"></span></div>';
      if (!sub) { el.innerHTML = head + UI.empty("You do not teach any subject in this class.", "book") + "</div>"; bind(); return; }
      var full = ex.full || sub.full, pass = ex.full ? (ex.pass || Math.ceil(full * 0.33)) : sub.pass;
      var list = DB.students({ sectionId: sec.id }), mk = (DB.data.marks[ex.id] || {})[sub.id] || {};
      var locked = ex.published && !App.can("admin");
      el.innerHTML = head +
        (ex.published ? '<div class="alert ' + (locked ? "warn" : "info") + '" style="margin:14px 14px 0">' + I("lock") + "<div>Results for this exam are published. " + (locked ? "Ask the admin to unpublish before changing marks." : "Changes will show on the website right away.") + "</div></div>" : "") +
        '<div class="att-bar"><div class="att-count"><span>' + E(sub.name) + '</span><span class="muted">Full marks ' + full + " · Pass " + pass + '</span></div><div class="actions"><span class="small muted" id="cnt"></span>' + (locked ? "" : '<button class="btn btn-sm" id="clr">' + I("refresh") + "Clear column</button>") + "</div></div>" +
        '<div class="table-wrap"><table class="t"><thead><tr><th style="width:60px">Roll</th><th>Student</th><th class="center" style="width:110px">Marks</th><th class="center">Grade</th></tr></thead><tbody>' +
        list.map(function (s, i) {
          var v = mk[s.id], val = v === undefined ? "" : v;
          return "<tr><td><b>" + s.roll + "</b></td><td>" + E(s.name) + '</td><td class="center"><input class="mk-input" inputmode="numeric" data-st="' + s.id + '" data-i="' + i + '" value="' + E(val) + '" aria-label="Marks for ' + E(s.name) + '"' + (locked ? " disabled" : "") + '></td><td class="center" data-g="' + s.id + '"></td></tr>';
        }).join("") + "</tbody></table></div></div>";
      bind();
      var inputs = UI.$$(".mk-input", el);
      function grade(inp) {
        var v = inp.value.trim().toUpperCase(), cell = UI.$('[data-g="' + inp.dataset.st + '"]', el);
        inp.classList.remove("bad", "f");
        if (v === "") { cell.innerHTML = ""; return true; }
        if (v === "AB" || v === "A") { cell.innerHTML = '<span class="badge bad">Absent</span>'; inp.classList.add("f"); return true; }
        var n = +v; if (!/^\d+(\.\d)?$/.test(v) || n > full) { inp.classList.add("bad"); cell.innerHTML = '<span class="small" style="color:var(--bad)">0–' + full + " or AB</span>"; return false; }
        var g = n < pass ? { grade: "F" } : DB.gradeOf(n, full); if (g.grade === "F") inp.classList.add("f");
        cell.innerHTML = '<span class="badge ' + (g.grade === "F" ? "bad" : g.grade === "A+" ? "good" : "") + '">' + g.grade + "</span>"; return true;
      }
      function count() { var n = inputs.filter(function (x) { return x.value.trim() !== ""; }).length; UI.$("#cnt", el).textContent = n + " of " + inputs.length + " entered"; }
      var tm;
      function saveOne(inp) {
        if (!grade(inp)) return;
        var v = inp.value.trim().toUpperCase(); if (v === "A") { v = "AB"; inp.value = "AB"; }
        DB.setMark(ex.id, sub.id, inp.dataset.st, v);
        clearTimeout(tm); tm = setTimeout(function () { DB.save(); var sv = UI.$("#sv", el); if (sv) { sv.innerHTML = I("check") + " Saved " + DB.nowTime(); } }, 300);
        count();
      }
      inputs.forEach(function (inp) {
        grade(inp);
        inp.addEventListener("input", function () { saveOne(inp); });
        inp.addEventListener("focus", function () { inp.select(); });
        inp.addEventListener("keydown", function (e) {
          var i = +inp.dataset.i;
          if (e.key === "Enter" || e.key === "ArrowDown") { e.preventDefault(); if (inputs[i + 1]) inputs[i + 1].focus(); else inp.blur(); }
          if (e.key === "ArrowUp") { e.preventDefault(); if (inputs[i - 1]) inputs[i - 1].focus(); }
        });
      });
      count();
      var clr = UI.$("#clr", el); if (clr) clr.addEventListener("click", function () { UI.confirm("Clear all marks of " + sub.name + " for " + DB.secLabel(sec.id) + "?", "Clear", true).then(function (ok) { if (!ok) return; list.forEach(function (s) { DB.setMark(ex.id, sub.id, s.id, ""); }); DB.save(); App.rerender(); }); });
      function bind() {
        UI.$("#ex", el).addEventListener("change", function () { App.setQuery({ exam: this.value }); });
        UI.$("#sec", el).addEventListener("change", function () { App.setQuery({ section: this.value, subject: "" }); });
        UI.$("#sub", el).addEventListener("change", function () { App.setQuery({ subject: this.value }); });
      }
    }
  });

  /* ---------- results ---------- */
  App.route("results", {
    title: "Results", roles: ["admin"],
    render: function (el, q) {
      var exams = DB.list("exams").filter(function (x) { return DB.data.marks[x.id]; }).sort(function (a, b) { return a.start < b.start ? 1 : -1; });
      if (!exams.length) { el.innerHTML = '<div class="page-head"><div><h2>Results</h2></div></div><div class="card">' + UI.empty("No marks have been entered for any exam yet.", "award") + "</div>"; return; }
      var ex = DB.exam(q.exam) && DB.data.marks[q.exam] ? DB.exam(q.exam) : exams[0];
      var classId = q.class || "c6", sec = q.section || "", view = q.view || "merit";
      var C = DB.computeClass(ex.id, classId), rows = C.rows.filter(function (r) { return !sec || r.student.sectionId === sec; });
      var done = rows.filter(function (r) { return r.complete; }), pass = done.filter(function (r) { return r.pass; });
      var aplus = done.filter(function (r) { return r.grade === "A+"; }).length;
      var avg = pass.length ? Math.round(DB.sum(pass, function (r) { return r.gpa; }) / pass.length * 100) / 100 : 0;
      var posKey = sec ? "posSection" : "posClass";
      if (view === "merit") rows.sort(function (a, b) { return a[posKey] - b[posKey]; }); else rows.sort(function (a, b) { return (a.student.sectionId < b.student.sectionId ? -1 : a.student.sectionId > b.student.sectionId ? 1 : 0) || a.student.roll - b.student.roll; });
      el.innerHTML = '<div class="page-head"><div><h2>Results</h2><p>GPA on the 5.00 scale. A failed subject means an overall fail. Merit position is by pass, GPA, then total marks.</p></div><div class="actions">' +
        (ex.published ? '<button class="btn" id="pub">' + I("eye") + "Unpublish</button>" : '<button class="btn btn-p" id="pub">' + I("send") + "Publish result</button>") + "</div></div>" +
        '<div class="stats four"><div class="card stat"><span class="lbl">' + I("users") + 'Examinees</span><span class="val">' + done.length + '</span><span class="sub">' + (rows.length - done.length ? rows.length - done.length + " incomplete" : "all marks entered") + '</span></div><div class="card stat"><span class="lbl">' + I("check-circle") + 'Pass rate</span><span class="val">' + (done.length ? Math.round(pass.length * 1000 / done.length) / 10 : 0) + '%</span><span class="sub">' + pass.length + " passed · " + (done.length - pass.length) + ' failed</span></div>' +
        '<div class="card stat"><span class="lbl">' + I("star") + 'GPA 5.00 (A+)</span><span class="val">' + aplus + '</span></div><div class="card stat"><span class="lbl">' + I("trend") + 'Average GPA</span><span class="val">' + avg.toFixed(2) + '</span><span class="sub">of those who passed</span></div></div>' +
        '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="ex">' + UI.options(exams.map(function (x) { return [x.id, x.name]; }), ex.id) + '</select><select class="input" id="cl">' + UI.classOpts(classId) + '</select><select class="input" id="sec">' + UI.sectionOpts(classId, sec, "Whole class") + '</select><select class="input" id="vw">' + UI.options([["merit", "Merit order"], ["roll", "Roll order"]], view) + "</select></div>" +
        '<div class="actions"><button class="btn btn-sm" id="csv">' + I("download") + 'CSV</button><button class="btn btn-sm" id="tab">' + I("table") + 'Tabulation sheet</button><button class="btn btn-sm" id="ms">' + I("print") + "All marksheets</button></div></div>" +
        '<div class="table-wrap"><table class="t stack"><thead><tr><th class="num">Pos.</th><th>Student</th><th>Section</th><th class="num">Total</th><th class="num">GPA</th><th>Grade</th><th>Failed in</th><th></th></tr></thead><tbody>' +
        rows.map(function (r) {
          var s = r.student, fl = r.lines.filter(function (l) { return l.fail; }).map(function (l) { return l.subject.name + (l.absent ? " (AB)" : ""); });
          return '<tr><td data-l="Position" class="num"><b>' + (r.complete ? r[posKey] : "—") + '</b></td><td class="lead"><a href="#/student/' + s.id + '?tab=results"><b>' + s.roll + ". " + E(s.name) + '</b></a></td><td data-l="Section">' + E(DB.section(s.sectionId).name) + '</td><td data-l="Total" class="num">' + r.total + " / " + r.full + '</td><td data-l="GPA" class="num"><b>' + (r.complete ? r.gpa.toFixed(2) : "—") + '</b></td><td data-l="Grade">' + (r.complete ? '<span class="badge ' + (r.pass ? (r.grade === "A+" ? "good" : "") : "bad") + '">' + r.grade + "</span>" : '<span class="badge warn">Incomplete</span>') + '</td><td data-l="Failed in" class="small">' + E(fl.join(", ") || "—") + '</td><td class="right"><button class="btn btn-xs" data-ms="' + s.id + '">' + I("print") + "Marksheet</button></td></tr>";
        }).join("") + "</tbody></table></div></div>" +
        '<div class="card"><div class="card-h"><h3>Subject summary</h3></div><div class="table-wrap"><table class="t stack"><thead><tr><th>Subject</th><th class="num">Highest</th><th class="num">Average</th><th class="num">A+</th><th class="num">Failed</th><th style="width:22%">Pass rate</th></tr></thead><tbody>' +
        C.subjects.map(function (sub) {
          var ls = rows.map(function (r) { return r.lines.filter(function (l) { return l.subject.id === sub.id; })[0]; }).filter(function (l) { return l && l.mark !== null; });
          var f = ls.filter(function (l) { return l.fail; }).length, ap = ls.filter(function (l) { return l.grade === "A+"; }).length, av = ls.length ? Math.round(DB.sum(ls, function (l) { return l.mark; }) * 10 / ls.length) / 10 : 0, pr = ls.length ? Math.round((ls.length - f) * 1000 / ls.length) / 10 : 0;
          return '<tr><td class="lead"><b>' + E(sub.name) + '</b></td><td data-l="Highest" class="num">' + C.highest[sub.id] + '</td><td data-l="Average" class="num">' + av + '</td><td data-l="A+" class="num">' + ap + '</td><td data-l="Failed" class="num">' + f + '</td><td data-l="Pass rate">' + UI.meter(pr) + '<span class="small muted">' + pr + "%</span></td></tr>";
        }).join("") + "</tbody></table></div></div>";
      UI.$("#ex", el).addEventListener("change", function () { App.setQuery({ exam: this.value }); });
      UI.$("#cl", el).addEventListener("change", function () { App.setQuery({ class: this.value, section: "" }); });
      UI.$("#sec", el).addEventListener("change", function () { App.setQuery({ section: this.value }); });
      UI.$("#vw", el).addEventListener("change", function () { App.setQuery({ view: this.value }); });
      UI.$("#tab", el).addEventListener("click", function () { UI.openPrint("tabulation", { exam: ex.id, class: classId, section: sec }); });
      UI.$("#ms", el).addEventListener("click", function () { UI.openPrint("marksheet", { exam: ex.id, class: classId, section: sec }); });
      UI.$("#csv", el).addEventListener("click", function () {
        UI.csv("result-" + ex.id + "-" + classId + (sec ? "-" + sec : "") + ".csv", [["Position", "Roll", "Student ID", "Name", "Section"].concat(C.subjects.map(function (s) { return s.name; })).concat(["Total", "GPA", "Grade"])].concat(rows.map(function (r) { return [r.complete ? r[posKey] : "", r.student.roll, r.student.id, r.student.name, DB.section(r.student.sectionId).name].concat(r.lines.map(function (l) { return l.absent ? "AB" : l.mark === null ? "" : l.mark; })).concat([r.total, r.complete ? r.gpa.toFixed(2) : "", r.grade]); })));
      });
      el.addEventListener("click", function (e) { var b = e.target.closest("[data-ms]"); if (b) UI.openPrint("marksheet", { exam: ex.id, student: b.getAttribute("data-ms") }); });
      UI.$("#pub", el).addEventListener("click", function () {
        if (ex.published) { UI.confirm("Unpublish " + ex.name + "? Students and the website will no longer see it.", "Unpublish", true).then(function (ok) { if (ok) { DB.update("exams", ex.id, { published: false }); UI.toast("Result unpublished.", "info"); App.rerender(); } }); return; }
        var inc = 0; DB.classes().forEach(function (c) { inc += DB.computeClass(ex.id, c.id).rows.filter(function (r) { return !r.complete; }).length; });
        UI.confirm((inc ? inc + " students still have missing marks. " : "") + "Publish " + ex.name + " to the website and the student/guardian portal?", "Publish").then(function (ok) {
          if (!ok) return; DB.update("exams", ex.id, { published: true, publishedOn: DB.today() });
          DB.add("notices", { date: DB.today(), category: "exam", title: "Result of " + ex.name + " published", titleBn: (ex.nameBn || ex.name) + "-এর ফলাফল প্রকাশিত", body: "The result of the " + ex.name + " has been published. Check it on the Results page of the website with class and roll, or in the student portal.", bodyBn: (ex.nameBn || ex.name) + "-এর ফলাফল প্রকাশিত হয়েছে। ওয়েবসাইটের ফলাফল পাতায় শ্রেণি ও রোল দিয়ে অথবা স্টুডেন্ট পোর্টালে দেখা যাবে।", pinned: false, published: true }, "N");
          UI.toast("Result published. A notice was posted too."); App.rerender();
        });
      });
    }
  });
})();
