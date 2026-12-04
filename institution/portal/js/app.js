/* Portal shell: session guard, role navigation, hash router */
(function () {
  "use strict";
  var E = UI.esc, I = UI.icon;
  var NAV = {
    admin: [
      ["", [["dashboard", "Dashboard", "grid"]]],
      ["People", [["students", "Students", "users"], ["admissions", "Admissions", "user-plus", "admissions"], ["teachers", "Teachers & Staff", "briefcase"]]],
      ["Daily work", [["attendance", "Student Attendance", "clipboard"], ["att-reports", "Attendance Reports", "chart"], ["staff-att", "Teacher Attendance", "clock", "leaves"]]],
      ["Fees & Accounts", [["fees", "Collect Fees", "money"], ["dues", "Due List", "alert"], ["fee-reports", "Fee Reports", "receipt"], ["accounts", "Income & Expense", "wallet"], ["salary", "Salary Sheet", "bank"], ["fee-structure", "Fee Structure", "settings"]]],
      ["Exams & Academics", [["exams", "Exams", "file"], ["marks", "Marks Entry", "edit"], ["results", "Results", "award"], ["routine", "Class Routine", "calendar"], ["exam-routine", "Exam Routine", "clock"], ["qbank", "Question Bank", "question"], ["qpaper", "Question Paper", "print"], ["homework", "Homework", "homework"], ["classes", "Classes & Subjects", "layers"]]],
      ["Office", [["notices", "Notices", "megaphone"], ["promotion", "Promotion", "arrow-up"], ["settings", "Settings", "settings"]]]
    ],
    accountant: [
      ["", [["dashboard", "Dashboard", "grid"]]],
      ["Fees & Accounts", [["fees", "Collect Fees", "money"], ["dues", "Due List", "alert"], ["fee-reports", "Fee Reports", "receipt"], ["accounts", "Income & Expense", "wallet"], ["salary", "Salary Sheet", "bank"], ["fee-structure", "Fee Structure", "settings"]]],
      ["Office", [["students", "Students", "users"], ["notices", "Notices", "megaphone"]]]
    ],
    teacher: [
      ["", [["dashboard", "My Day", "grid"]]],
      ["Classwork", [["attendance", "Take Attendance", "clipboard"], ["marks", "Enter Marks", "edit"], ["homework", "Homework", "homework"], ["qbank", "Question Bank", "question"], ["qpaper", "Question Paper", "print"], ["routine", "Routine", "calendar"], ["att-reports", "Attendance Reports", "chart"]]],
      ["Me", [["my-attendance", "My Attendance", "clock"], ["leave", "Leave Requests", "flag"], ["notices", "Notices", "megaphone"]]]
    ]
  };
  var FAM_NAV = [["f-home", "Home", "হোম", "home"], ["f-attendance", "Attendance", "উপস্থিতি", "clipboard"], ["f-results", "Results", "ফলাফল", "award"], ["f-fees", "Fees", "বেতন", "money"], ["f-more", "More", "আরও", "list"]];

  var App = {
    routes: {}, user: null, params: {}, name: "",
    route: function (name, def) { this.routes[name] = def; },
    lang: localStorage.getItem("inst_lang") || null,
    t: function (en, bn) { return App.lang === "bn" && bn ? bn : en; },
    isFam: function () { return App.user && (App.user.role === "student" || App.user.role === "guardian"); },
    go: function (h) { location.hash = "#/" + h; },
    refresh: function () { render(); },
    can: function () { var r = App.user && App.user.role; return Array.prototype.indexOf.call(arguments, r) >= 0; },
    me: function () { return App.user.role === "teacher" ? DB.teacher(App.user.id) : null; },
    // sections a teacher works with: class teacher of, or teaches in the routine
    mySections: function () {
      if (App.user.role !== "teacher") return DB.sections();
      var id = App.user.id, set = {};
      DB.sections().forEach(function (s) { if (s.teacherId === id) set[s.id] = 1; var r = DB.data.routine[s.id] || {}; Object.keys(r).forEach(function (d) { (r[d] || []).forEach(function (c) { if (c && c.t === id) set[s.id] = 1; }); }); });
      return DB.sections().filter(function (s) { return set[s.id]; });
    },
    mySubjects: function (classId) {
      var subs = DB.subjects(classId);
      if (App.user.role !== "teacher") return subs;
      var id = App.user.id, set = {};
      DB.sections(classId).forEach(function (s) { var r = DB.data.routine[s.id] || {}; Object.keys(r).forEach(function (d) { (r[d] || []).forEach(function (c) { if (c && c.t === id) set[c.s] = 1; }); }); });
      return subs.filter(function (s) { return s.teacherId === id || set[s.id]; });
    },
    classTeacherOf: function () { return App.user.role === "teacher" ? DB.sections().filter(function (s) { return s.teacherId === App.user.id; }) : []; },
    roleLabel: function (r) { return ({ admin: "Administrator", accountant: "Accountant", teacher: "Teacher", student: App.t("Student", "শিক্ষার্থী"), guardian: App.t("Guardian", "অভিভাবক") })[r] || r; }
  };
  window.App = App;

  function parseHash() {
    var h = location.hash.replace(/^#\/?/, ""), q = {}, parts = h.split("?");
    (parts[1] || "").split("&").forEach(function (kv) { if (!kv) return; var p = kv.split("="); q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ""); });
    var seg = parts[0].split("/");
    return { name: seg[0], arg: seg[1] ? decodeURIComponent(seg[1]) : "", q: q };
  }
  App.setQuery = function (patch, silent) {
    var p = parseHash(), q = Object.assign({}, p.q, patch);
    Object.keys(q).forEach(function (k) { if (q[k] === "" || q[k] === null || q[k] === undefined) delete q[k]; });
    var qs = Object.keys(q).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(q[k]); }).join("&");
    var h = "#/" + p.name + (p.arg ? "/" + p.arg : "") + (qs ? "?" + qs : "");
    if (silent) history.replaceState(null, "", h); else location.hash = h;
  };

  function badgeCount(key) {
    if (key === "admissions") return DB.list("admissions").filter(function (a) { return a.status === "pending"; }).length;
    if (key === "leaves") return DB.list("leaves").filter(function (l) { return l.status === "pending"; }).length;
    return 0;
  }

  function layout() {
    var c = DB.cfg(), u = App.user, fam = App.isFam();
    document.body.className = fam ? "fam" + (App.lang === "bn" ? " lang-bn" : "") : "";
    var nav = fam ? "" : (NAV[u.role] || []).map(function (g) {
      return (g[0] ? '<div class="sb-group">' + E(g[0]) + "</div>" : "") + g[1].map(function (it) {
        var n = it[3] ? badgeCount(it[3]) : 0;
        return '<a href="#/' + it[0] + '" data-nav="' + it[0] + '">' + I(it[2]) + "<span>" + E(it[1]) + "</span>" + (n ? '<span class="count">' + n + "</span>" : "") + "</a>";
      }).join("");
    }).join("");
    var photo = u.role === "teacher" ? (DB.teacher(u.id) || {}).photo : u.role === "student" ? (DB.student(u.id) || {}).photo : null;
    var bell = u.role === "admin" ? badgeCount("admissions") + badgeCount("leaves") : 0;
    document.getElementById("app").innerHTML =
      '<aside class="sidebar" id="sidebar" aria-label="Portal menu">' +
        '<a class="sb-brand" href="#/dashboard"><img src="' + E(DB.logoSrc("../")) + '" alt=""><span><b>' + E(c.institutionName) + "</b><small>" + E(App.roleLabel(u.role)) + " portal</small></span></a>" +
        '<nav class="sb-nav">' + nav + "</nav>" +
        '<div class="sb-foot"><a href="../index.html">' + I("globe") + " View website</a></div>" +
      "</aside>" +
      '<div class="main">' +
        '<header class="topbar">' +
          (fam ? '<img src="' + E(DB.logoSrc("../")) + '" alt="" style="width:34px;height:34px;object-fit:contain">' : '<button class="icon-btn nav-btn" type="button" id="navBtn" aria-label="Open menu" aria-controls="sidebar">' + I("menu") + "</button>") +
          '<h1 id="pageTitle"></h1>' +
          (fam ? '<button class="btn btn-sm" type="button" id="langBtn">' + (App.lang === "bn" ? "English" : "বাংলা") + "</button>" : "") +
          (u.role === "admin" ? '<a class="icon-btn" href="#/' + (badgeCount("admissions") ? "admissions" : "staff-att?tab=leave") + '" aria-label="Pending requests">' + I("bell") + (bell ? '<span class="dot"></span>' : "") + "</a>" : "") +
          '<button class="user-chip" type="button" id="userBtn" aria-haspopup="true" aria-expanded="false">' + UI.avatar(u.name, photo) + '<span class="who"><b>' + E(u.name) + "</b><small>" + E(App.roleLabel(u.role)) + "</small></span></button>" +
          '<div class="menu" id="userMenu">' +
            (u.role === "teacher" ? '<a href="#/my-attendance">' + I("clock") + " My attendance</a>" : "") +
            (u.role === "admin" ? '<a href="#/settings">' + I("settings") + " Settings</a>" : "") +
            '<button type="button" id="pwBtn">' + I("key") + " " + App.t("Change password", "পাসওয়ার্ড পরিবর্তন") + "</button>" +
            '<a href="../index.html">' + I("globe") + " " + App.t("Website", "ওয়েবসাইট") + "</a>" +
            '<button type="button" id="logoutBtn">' + I("logout") + " " + App.t("Log out", "লগ আউট") + "</button>" +
          "</div>" +
        "</header>" +
        '<main class="content" id="view" tabindex="-1"></main>' +
      "</div>" +
      (fam ? '<nav class="bottom-nav" aria-label="Main">' + FAM_NAV.map(function (n) { return '<a href="#/' + n[0] + '" data-nav="' + n[0] + '">' + I(n[3]) + "<span>" + (App.lang === "bn" ? n[2] : n[1]) + "</span></a>"; }).join("") + "</nav>" : "");

    var sb = document.getElementById("sidebar");
    var nb = document.getElementById("navBtn");
    if (nb) nb.addEventListener("click", function (e) { e.stopPropagation(); sb.classList.toggle("open"); nb.setAttribute("aria-expanded", sb.classList.contains("open")); });
    document.addEventListener("click", function (e) { if (sb.classList.contains("open") && !e.target.closest(".sidebar")) sb.classList.remove("open"); });
    sb.addEventListener("click", function (e) { if (e.target.closest("a")) sb.classList.remove("open"); });
    var ub = document.getElementById("userBtn"), um = document.getElementById("userMenu");
    ub.addEventListener("click", function (e) { e.stopPropagation(); um.classList.toggle("open"); ub.setAttribute("aria-expanded", um.classList.contains("open")); });
    document.addEventListener("click", function () { um.classList.remove("open"); });
    document.getElementById("logoutBtn").addEventListener("click", function () { DB.logout(); location.href = "index.html"; });
    document.getElementById("pwBtn").addEventListener("click", changePassword);
    var lb = document.getElementById("langBtn");
    if (lb) lb.addEventListener("click", function () { App.lang = App.lang === "bn" ? "en" : "bn"; localStorage.setItem("inst_lang", App.lang); layout(); render(); });
  }

  function changePassword() {
    var m = UI.modal({
      title: App.t("Change password", "পাসওয়ার্ড পরিবর্তন"),
      body: '<form class="form" id="pwForm" novalidate>' + UI.field(App.t("Current password", "বর্তমান পাসওয়ার্ড"), '<input class="input" type="password" name="old" required autocomplete="current-password">') + UI.field(App.t("New password", "নতুন পাসওয়ার্ড"), '<input class="input" type="password" name="pw" required minlength="6" autocomplete="new-password">', { hint: App.t("At least 6 characters", "কমপক্ষে ৬ অক্ষর") }) + "</form>",
      foot: '<button class="btn" data-close>' + App.t("Cancel", "বাতিল") + '</button><button class="btn btn-p" id="pwSave">' + App.t("Save", "সংরক্ষণ") + "</button>"
    });
    m.el.querySelector("#pwSave").addEventListener("click", function () {
      var f = m.el.querySelector("#pwForm"); if (!UI.validate(f)) return;
      var d = UI.formData(f), u = App.user, rec, cur;
      if (d.pw.length < 6) { UI.toast(App.t("Use at least 6 characters.", "কমপক্ষে ৬ অক্ষর দিন।"), "error"); return; }
      if (u.role === "admin" || u.role === "accountant") { rec = DB.get("users", u.id); cur = rec.password; }
      else if (u.role === "teacher") { rec = DB.teacher(u.id); cur = rec.password; }
      else if (u.role === "student") { rec = DB.student(u.id); cur = rec.password || "student123"; }
      else { DB.data.guardianPasswords = DB.data.guardianPasswords || {}; cur = DB.data.guardianPasswords[u.id] || "guardian123"; }
      if (d.old !== cur) { UI.toast(App.t("Current password is wrong.", "বর্তমান পাসওয়ার্ড ভুল।"), "error"); return; }
      if (rec) rec.password = d.pw; else DB.data.guardianPasswords[u.id] = d.pw;
      DB.save(); m.close(); UI.toast(App.t("Password changed.", "পাসওয়ার্ড পরিবর্তন হয়েছে।"));
    });
  }

  function render() {
    var p = parseHash(), u = App.user, fam = App.isFam();
    var home = fam ? "f-home" : "dashboard";
    if (!p.name) { location.replace("#/" + home); return; }
    var def = App.routes[p.name];
    var allowed = def && (def.roles || ["admin"]).indexOf(u.role) >= 0;
    App.params = p.q; App.arg = p.arg; App.name = p.name;
    var view = document.getElementById("view");
    UI.$$("[data-nav]").forEach(function (a) { var on = a.getAttribute("data-nav") === p.name || (def && def.parent === a.getAttribute("data-nav")); a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (!allowed) { view.innerHTML = UI.empty(def ? "You don't have access to this page." : "Page not found.", "lock") + '<p class="center"><a class="btn" href="#/' + home + '">Go to dashboard</a></p>'; document.getElementById("pageTitle").textContent = ""; return; }
    var title = typeof def.title === "function" ? def.title() : def.title;
    document.getElementById("pageTitle").textContent = title;
    document.title = title + " · " + DB.cfg().institutionName;
    var fresh = view.cloneNode(false); view.parentNode.replaceChild(fresh, view); view = fresh; // drops listeners from the previous page
    try { def.render(view, p.q, p.arg); } catch (e) { console.error(e); view.innerHTML = UI.empty("Something went wrong loading this page. Please reload.", "alert"); }
    if (!App._keepScroll) window.scrollTo(0, 0);
    App._keepScroll = false;
  }
  App.rerender = function () { App._keepScroll = true; render(); };
  App.relayout = function () { layout(); render(); };

  document.addEventListener("DOMContentLoaded", function () {
    DB.applyTheme();
    var s = DB.session();
    if (!s) { location.replace("index.html"); return; }
    if (s.role === "teacher" && !DB.teacher(s.id)) { DB.logout(); location.replace("index.html"); return; }
    if (s.role === "student" && !DB.student(s.id)) { DB.logout(); location.replace("index.html"); return; }
    App.user = s;
    if (!App.lang) App.lang = App.isFam() ? "bn" : "en";
    if (!App.isFam()) App.lang = "en";
    document.documentElement.lang = App.lang === "bn" ? "bn" : "en";
    layout();
    window.addEventListener("hashchange", render);
    render();
  });
})();
