/*
 * Data layer. Every page and portal screen reads and writes through this file only.
 * Today the data lives in the browser (localStorage). To move to Supabase, keep these
 * function names and replace their bodies with Supabase queries (see README).
 */
(function () {
  "use strict";
  var KEY = "inst_db_v1", SESSION_KEY = "inst_session_v1";
  var D = null, cache = {};

  /* ---------- small helpers ---------- */
  var pad = function (n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; };
  var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var parse = function (s) { return new Date(s + "T00:00:00"); };
  var addDays = function (s, k) { var x = parse(s); x.setDate(x.getDate() + k); return iso(x); };
  var today = function () { return iso(new Date()); };
  var nowTime = function () { var d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MON_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var MON_BN = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
  var DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var BN_DIG = "০১২৩৪৫৬৭৮৯";
  var bnNum = function (s) { return String(s).replace(/[0-9]/g, function (d) { return BN_DIG[d]; }); };
  var fmtDate = function (s, bn) { if (!s) return ""; var d = parse(s.slice(0, 10)); var t = pad(d.getDate()) + " " + (bn ? MON_BN[d.getMonth()] : MON[d.getMonth()]) + " " + d.getFullYear(); return bn ? bnNum(t) : t; };
  var monthLabel = function (key, bn, full) { var m = +key.slice(5, 7) - 1, y = key.slice(0, 4); return bn ? bnNum((MON_BN[m]) + " " + y) : (full ? MON_FULL[m] : MON[m]) + " " + y; };
  var group = function (n) { // Bangladeshi grouping: 1,00,000
    var neg = n < 0; n = Math.round(Math.abs(n)); var s = String(n);
    if (s.length > 3) { var last = s.slice(-3), rest = s.slice(0, -3); rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ","); s = rest + "," + last; }
    return (neg ? "-" : "") + s;
  };
  var money = function (n, bn) { var s = "৳" + group(n || 0); return bn ? bnNum(s) : s; };
  var sum = function (arr, f) { return arr.reduce(function (a, b) { return a + (f ? f(b) : b); }, 0); };

  /* ---------- load / save ---------- */
  function baseCfg() { return window.INST_CONFIG || {}; }
  function cfg() {
    var c = Object.assign({}, baseCfg(), (D && D.settings) || {});
    c.isMadrasa = c.type === "madrasa";
    c.colorsActive = c.isMadrasa ? Object.assign({}, baseCfg().madrasaColors || {}, (D && D.settings && D.settings.madrasaColors) || {}) : Object.assign({}, baseCfg().colors || {}, (D && D.settings && D.settings.colors) || {});
    c.headTitle = c.isMadrasa ? "Super" : "Headmaster";
    c.headTitleBn = c.isMadrasa ? "সুপার" : "প্রধান শিক্ষক";
    c.studentWord = c.isMadrasa ? "Student" : "Student";
    return c;
  }
  function load() {
    if (D) return D;
    try { D = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { D = null; }
    if (!D || D.v !== 1 || (!D.touched && D.seededOn !== today())) {
      var keep = D && D.v === 1 ? D.settings : null;
      D = window.INST_SEED.generate(Object.assign({}, baseCfg(), keep || {}), new Date());
      if (keep) D.settings = keep;
      persist(true);
    }
    return D;
  }
  function persist(seeding) {
    cache = {};
    if (seeding !== true) D.touched = true;
    try { localStorage.setItem(KEY, JSON.stringify(D)); return true; }
    catch (e) { console.error(e); if (window.UI && UI.toast) UI.toast("Storage is full. Export a backup and clear old records.", "error"); return false; }
  }
  function reset(type) {
    var c = Object.assign({}, baseCfg(), (D && D.settings) || {});
    if (type) c.type = type;
    var keep = D && D.settings ? D.settings : {};
    D = window.INST_SEED.generate(c, new Date());
    D.settings = keep; if (type) D.settings.type = type;
    persist(true);
  }
  function nextSeq(name) { D.seq[name] = (D.seq[name] || 0) + 1; return D.seq[name]; }
  function uid(prefix) { return prefix + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 1296).toString(36).toUpperCase(); }

  /* ---------- lookups ---------- */
  function idx(name) {
    if (!cache["i_" + name]) { var m = {}; (D[name] || []).forEach(function (x) { m[x.id] = x; }); cache["i_" + name] = m; }
    return cache["i_" + name];
  }
  var get = function (name, id) { return idx(name)[id] || null; };
  var classes = function () { return D.classes; };
  var cls = function (id) { return get("classes", id); };
  var sections = function (classId) { return classId ? D.sections.filter(function (s) { return s.classId === classId; }) : D.sections; };
  var section = function (id) { return get("sections", id); };
  var subjects = function (classId) { return D.subjects.filter(function (s) { return !classId || s.classId === classId; }).sort(function (a, b) { return a.order - b.order; }); };
  var subject = function (id) { return get("subjects", id); };
  var teacher = function (id) { return get("teachers", id); };
  var teachers = function (all) { return D.teachers.filter(function (t) { return all || t.status !== "left"; }); };
  var student = function (id) { return get("students", id); };
  var secLabel = function (secId, bn) { var s = section(secId); if (!s) return ""; var c = cls(s.classId); return bn ? c.nameBn + " (" + s.name + ")" : c.name + " " + s.name; };
  var clsLabel = function (classId, bn) { var c = cls(classId); return c ? (bn ? c.nameBn : c.name) : ""; };

  function students(f) {
    f = f || {};
    var q = (f.q || "").toLowerCase().trim();
    return D.students.filter(function (s) {
      if (!f.all && s.status !== "active") return false;
      if (f.status && s.status !== f.status) return false;
      if (f.classId && s.classId !== f.classId) return false;
      if (f.sectionId && s.sectionId !== f.sectionId) return false;
      if (f.phone && s.guardianPhone !== f.phone) return false;
      if (q && (s.name + " " + s.nameBn + " " + s.id + " " + s.guardianPhone + " " + s.father + " roll " + s.roll).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) { return (+a.classId.slice(1) - +b.classId.slice(1)) || (a.sectionId < b.sectionId ? -1 : a.sectionId > b.sectionId ? 1 : 0) || a.roll - b.roll; });
  }
  function addStudent(s) {
    var y = String(new Date().getFullYear());
    D.seq.student = D.seq.student || {};
    var n = (D.seq.student[y] || 0) + 1;
    while (get("students", y + pad(n, 4))) n++;
    D.seq.student[y] = n;
    s.id = y + pad(n, 4);
    if (!s.roll) s.roll = Math.max.apply(null, [0].concat(students({ sectionId: s.sectionId }).map(function (x) { return x.roll; }))) + 1;
    s.status = s.status || "active";
    s.admissionDate = s.admissionDate || today();
    D.students.push(s); persist(); return s;
  }
  function updateStudent(id, patch) { var s = student(id); if (!s) return null; Object.assign(s, patch); persist(); return s; }

  /* ---------- generic records ---------- */
  function list(name) { return D[name] || []; }
  function add(name, obj, prefix) {
    D[name] = D[name] || [];
    if (!obj.id) { var p = prefix || name.slice(0, 2).toUpperCase(), w = name === "transactions" ? 4 : 3; do { obj.id = p + pad(nextSeq(name), w); } while (get(name, obj.id)); }
    D[name].push(obj); persist(); return obj;
  }
  function update(name, id, patch) { var x = get(name, id); if (x) { Object.assign(x, patch); persist(); } return x; }
  function remove(name, id) { D[name] = D[name].filter(function (x) { return x.id !== id; }); persist(); }

  /* ---------- calendar ---------- */
  function holidayOn(date) { for (var i = 0; i < D.holidays.length; i++) { var h = D.holidays[i]; if (date >= h.from && date <= h.to) return h; } return null; }
  function isSchoolDay(date) { var c = cfg(); return (c.weekend || [5]).indexOf(parse(date).getDay()) < 0 && !holidayOn(date); }
  function schoolDays(from, to) { var out = []; for (var d = from; d <= to; d = addDays(d, 1)) if (isSchoolDay(d)) out.push(d); return out; }
  function currentSession() { return D.sessions.filter(function (s) { return s.current; })[0] || D.sessions[0]; }
  function routineDay(date) { var n = parse(date).getDay(); return ({ 6: "Sat", 0: "Sun", 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu" })[n] || null; }

  /* ---------- fees ---------- */
  var FEE_LABEL = { tuition: "Tuition fee", session: "Session fee", admission: "Admission fee", exam: "Exam fee", transport: "Transport fee", other: "Other" };
  var FEE_LABEL_BN = { tuition: "মাসিক বেতন", session: "সেশন ফি", admission: "ভর্তি ফি", exam: "পরীক্ষা ফি", transport: "পরিবহন ফি", other: "অন্যান্য" };
  function discountPct(s) { if (!s.discount) return 0; var d = D.discounts.filter(function (x) { return x.id === s.discount; })[0]; return d ? d.pct : 0; }
  function charges(s, m) {
    var f = D.fees[s.classId]; if (!f) return [];
    var y = currentSession().id, items = [], disc = discountPct(s);
    var tu = Math.round(f.tuition * (100 - disc) / 100);
    if (tu > 0) items.push({ head: "tuition", amount: tu, full: f.tuition });
    var newThisYear = s.admissionDate && s.admissionDate.slice(0, 4) === y, admM = newThisYear ? +s.admissionDate.slice(5, 7) : 1;
    var sessM = (D.feeMonths.session || [1])[0];
    if (m === Math.max(sessM, admM) && !s.noSessionFee) items.push({ head: "session", amount: f.session });
    if (newThisYear && m === admM && !s.noAdmissionFee) items.push({ head: "admission", amount: f.admission });
    if ((D.feeMonths.exam || []).indexOf(m) >= 0) items.push({ head: "exam", amount: f.exam });
    if (s.transport) items.push({ head: "transport", amount: f.transport });
    (s.extraCharges || []).forEach(function (x) { if (+x.month.slice(5) === m) items.push({ head: x.head || "other", amount: x.amount, label: x.label }); });
    return items.filter(function (x) { return x.amount > 0; });
  }
  function paidMap(stId) {
    var k = "pm_" + stId; if (cache[k]) return cache[k];
    var m = {};
    D.payments.forEach(function (p) { if (p.studentId === stId && !p.void) p.items.forEach(function (it) { var key = it.month + "|" + it.head; m[key] = (m[key] || 0) + it.amount; }); });
    return (cache[k] = m);
  }
  function invoices(stId) {
    var s = student(stId); if (!s) return [];
    var y = currentSession().id, t = today(), curKey = t.slice(0, 7), c = cfg(), pm = paidMap(stId), out = [];
    var startM = s.admissionDate && s.admissionDate.slice(0, 4) === y ? +s.admissionDate.slice(5, 7) : 1;
    for (var m = startM; m <= 12; m++) {
      var key = y + "-" + pad(m), items = charges(s, m).map(function (it) {
        var paid = Math.min(it.amount, pm[key + "|" + it.head] || 0);
        return Object.assign({}, it, { month: key, paid: paid, due: it.amount - paid });
      });
      var total = sum(items, function (i) { return i.amount; }), paid = sum(items, function (i) { return i.paid; });
      var dueDate = key + "-" + pad(c.feeDueDay || 10);
      var status = paid >= total ? "paid" : key > curKey ? "upcoming" : paid > 0 ? "partial" : "due";
      out.push({ month: key, items: items, total: total, paid: paid, due: total - paid, status: status, dueDate: dueDate, overdue: status !== "paid" && status !== "upcoming" && t > dueDate });
    }
    return out;
  }
  function dues(stId) {
    var inv = invoices(stId).filter(function (i) { return i.status === "due" || i.status === "partial"; });
    var c = cfg(), overdue = inv.filter(function (i) { return i.overdue; }).length;
    var amount = sum(inv, function (i) { return i.due; });
    return { months: inv, count: inv.length, amount: amount, fine: overdue * (c.lateFine || 0), overdueCount: overdue, total: amount + overdue * (c.lateFine || 0) };
  }
  function collect(p) {
    var y = currentSession().id;
    p.id = "MR-" + y + "-" + pad(nextSeq("receipt"), 5);
    p.date = p.date || today(); p.time = p.time || nowTime();
    p.total = sum(p.items, function (i) { return i.amount; }) + (+p.fine || 0);
    D.payments.push(p); persist(); return p;
  }
  function ledger(stId) { return D.payments.filter(function (p) { return p.studentId === stId; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }); }
  function payments(from, to) { return D.payments.filter(function (p) { return !p.void && p.date >= from && p.date <= to; }); }
  function lastDayOf(k) { var d = new Date(+k.slice(0, 4), +k.slice(5, 7), 0); return k + "-" + pad(d.getDate()); }
  function cashbookRows(k) {
    var from = k + "-01", to = lastDayOf(k), rows = [], feeDays = {};
    payments(from, to).forEach(function (p) { feeDays[p.date] = (feeDays[p.date] || 0) + p.total; });
    Object.keys(feeDays).forEach(function (d) { rows.push({ date: d, head: "Fee collection", note: "Student fees (receipts)", inc: feeDays[d], exp: 0 }); });
    D.transactions.forEach(function (t) { if (t.date >= from && t.date <= to) rows.push({ date: t.date, head: t.category, note: t.note || "", inc: t.type === "income" ? t.amount : 0, exp: t.type === "expense" ? t.amount : 0 }); });
    Object.keys(D.salaries).forEach(function (sk) {
      var r = D.salaries[sk], byDate = {};
      Object.keys(r).forEach(function (id) { var x = r[id]; if (x.paid && x.date && x.date >= from && x.date <= to) byDate[x.date] = (byDate[x.date] || 0) + x.basic + x.allowance - x.deduction; });
      Object.keys(byDate).forEach(function (d) { rows.push({ date: d, head: "Salary", note: "Teacher salary for " + MON_FULL[+sk.slice(5) - 1] + " " + sk.slice(0, 4), inc: 0, exp: byDate[d] }); });
    });
    rows.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : b.inc - a.inc; });
    return rows;
  }
  function cashbook(k) {
    var key = "cb_" + k; if (cache[key]) return cache[key];
    var y = k.slice(0, 4), bal = D.openingBalance || 0;
    for (var m = 1; m < +k.slice(5, 7); m++) cashbookRows(y + "-" + pad(m)).forEach(function (r) { bal += r.inc - r.exp; });
    var rows = cashbookRows(k), open = bal;
    rows.forEach(function (r) { bal += r.inc - r.exp; r.bal = bal; });
    return (cache[key] = { rows: rows, opening: open, closing: bal, inc: sum(rows, function (r) { return r.inc; }), exp: sum(rows, function (r) { return r.exp; }) });
  }
  function itemsSummary(items) {
    var by = {}; items.forEach(function (it) { (by[it.head] = by[it.head] || []).push(it.month); });
    return Object.keys(by).map(function (h) { var ms = by[h].map(function (m) { return MON[+m.slice(5) - 1]; }); return (FEE_LABEL[h] || h) + (h === "tuition" || h === "transport" ? " (" + ms.join(", ") + ")" : ""); });
  }
  function salaryTotal(monthKey) { var r = D.salaries[monthKey]; if (!r) return 0; return sum(Object.keys(r), function (k) { return r[k].basic + r[k].allowance - r[k].deduction; }); }

  /* ---------- attendance ---------- */
  function att(date, secId) { return D.attendance[date] && D.attendance[date][secId] || null; }
  function saveAtt(date, secId, absentIds, by) { D.attendance[date] = D.attendance[date] || {}; D.attendance[date][secId] = { a: absentIds, by: by, at: nowTime() }; persist(); }
  function studentAtt(stId, from, to) {
    var s = student(stId); if (!s) return null;
    var days = 0, abs = [], start = from || currentSession().start, end = to || today();
    if (s.admissionDate > start) start = s.admissionDate;
    Object.keys(D.attendance).forEach(function (d) {
      if (d < start || d > end) return;
      var r = D.attendance[d][s.sectionId]; if (!r) return;
      days++; if (r.a.indexOf(stId) >= 0) abs.push(d);
    });
    return { days: days, absent: abs.length, present: days - abs.length, pct: days ? Math.round((days - abs.length) * 1000 / days) / 10 : 0, absentDates: abs.sort() };
  }
  function dayStats(date) {
    var rec = D.attendance[date] || {}, total = 0, present = 0, taken = 0;
    var bySec = {};
    D.students.forEach(function (s) { if (s.status === "active") bySec[s.sectionId] = (bySec[s.sectionId] || 0) + 1; });
    Object.keys(rec).forEach(function (sec) { taken++; total += bySec[sec] || 0; present += (bySec[sec] || 0) - rec[sec].a.length; });
    return { taken: taken, sections: D.sections.length, total: total, present: present, absent: total - present, pct: total ? Math.round(present * 1000 / total) / 10 : 0 };
  }
  function staffDay(date) { return D.staffAttendance[date] || {}; }
  function setStaff(date, tid, rec) { D.staffAttendance[date] = D.staffAttendance[date] || {}; D.staffAttendance[date][tid] = rec; persist(); }
  function isLate(time) { return !!time && time > (cfg().lateAfter || "08:15"); }

  /* ---------- exams & results ---------- */
  function gradeOf(mark, full) {
    var pct = full ? mark * 100 / full : mark, g = cfg().grading;
    for (var i = 0; i < g.length; i++) if (pct >= g[i].min) return g[i];
    return g[g.length - 1];
  }
  function gradeForGpa(gpa) { var g = cfg().grading.slice().sort(function (a, b) { return b.gp - a.gp; }); for (var i = 0; i < g.length; i++) if (gpa >= g[i].gp) return g[i].grade; return "F"; }
  function exam(id) { return get("exams", id); }
  function computeClass(examId, classId) {
    var key = "r_" + examId + "_" + classId; if (cache[key]) return cache[key];
    var ex = exam(examId) || {}, mk = D.marks[examId] || {}, list = students({ classId: classId });
    var subs = subjects(classId).map(function (x) { return ex.full ? Object.assign({}, x, { full: +ex.full, pass: ex.pass !== undefined ? +ex.pass : Math.ceil(ex.full * 0.33) }) : x; });
    var rows = list.map(function (s) {
      var lines = subs.map(function (sub) {
        var v = mk[sub.id] ? mk[sub.id][s.id] : undefined, has = v !== undefined && v !== null && v !== "";
        var ab = v === "AB", num = ab ? 0 : +v;
        var g = has ? gradeOf(num, sub.full) : null, fail = has ? (ab || num < (sub.pass || 0)) : false;
        if (fail) g = cfg().grading[cfg().grading.length - 1];
        return { subject: sub, mark: has ? num : null, grade: g ? g.grade : "", gp: g ? g.gp : null, fail: fail, absent: ab };
      });
      var entered = lines.filter(function (l) { return l.mark !== null; });
      var total = sum(entered, function (l) { return l.mark; }), full = sum(subs, function (x) { return x.full; });
      var fails = lines.filter(function (l) { return l.fail; }).length;
      var complete = entered.length === subs.length;
      var gpa = complete && !fails ? Math.round(sum(lines, function (l) { return l.gp; }) / lines.length * 100) / 100 : 0;
      return { student: s, lines: lines, total: total, full: full, pct: full ? Math.round(total * 1000 / full) / 10 : 0, fails: fails, complete: complete, gpa: gpa, grade: complete ? (fails ? "F" : gradeForGpa(gpa)) : "", pass: complete && !fails };
    });
    var rank = function (arr) {
      return arr.slice().sort(function (a, b) { return (b.pass - a.pass) || (b.gpa - a.gpa) || (b.total - a.total) || (a.student.roll - b.student.roll); });
    };
    rank(rows).forEach(function (r, i) { r.posClass = i + 1; });
    var bySec = {};
    rows.forEach(function (r) { (bySec[r.student.sectionId] = bySec[r.student.sectionId] || []).push(r); });
    Object.keys(bySec).forEach(function (k) { rank(bySec[k]).forEach(function (r, i) { r.posSection = i + 1; }); });
    rows.forEach(function (r) { r.classSize = rows.length; r.sectionSize = bySec[r.student.sectionId].length; });
    var out = { rows: rows, subjects: subs, highest: {} };
    subs.forEach(function (sub) { var h = 0; rows.forEach(function (r) { r.lines.forEach(function (l) { if (l.subject.id === sub.id && l.mark > h) h = l.mark; }); }); out.highest[sub.id] = h; });
    return (cache[key] = out);
  }
  function result(examId, stId) { var s = student(stId); if (!s) return null; var c = computeClass(examId, s.classId); return c.rows.filter(function (r) { return r.student.id === stId; })[0] || null; }
  function publicResult(examId, classId, roll, sectionId) {
    var ex = exam(examId); if (!ex || !ex.published) return { error: "not_published" };
    var st = students({ classId: classId }).filter(function (s) { return s.roll === +roll && (!sectionId || s.sectionId === sectionId); });
    if (!st.length) return { error: "not_found" };
    return { matches: st.map(function (s) { return result(examId, s.id); }) };
  }
  function setMark(examId, subId, stId, val) {
    D.marks[examId] = D.marks[examId] || {}; D.marks[examId][subId] = D.marks[examId][subId] || {};
    if (val === "" || val === null || val === undefined) delete D.marks[examId][subId][stId]; else D.marks[examId][subId][stId] = val === "AB" ? "AB" : +val;
  }

  /* ---------- auth (browser-only; Supabase Auth replaces this) ---------- */
  function login(username, password) {
    username = String(username || "").trim(); password = String(password || "");
    var u = D.users.filter(function (x) { return x.username.toLowerCase() === username.toLowerCase(); })[0];
    if (u && u.password === password) return setSession({ role: u.role, id: u.id, name: u.name });
    var t = D.teachers.filter(function (x) { return x.id.toLowerCase() === username.toLowerCase(); })[0];
    if (t && t.password === password && t.status !== "left") return setSession({ role: "teacher", id: t.id, name: t.name });
    var s = student(username);
    if (s && (s.password || "student123") === password) return setSession({ role: "student", id: s.id, name: s.name });
    var phone = username.replace(/[^0-9]/g, "").replace(/^88/, "");
    var kids = D.students.filter(function (x) { return x.guardianPhone === phone && x.status === "active"; });
    var gpass = (D.guardianPasswords || {})[phone] || "guardian123";
    if (kids.length && password === gpass) return setSession({ role: "guardian", id: phone, name: kids[0].guardianName });
    return null;
  }
  function setSession(s) { s.at = Date.now(); localStorage.setItem(SESSION_KEY, JSON.stringify(s)); return s; }
  function session() { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; } }
  function logout() { localStorage.removeItem(SESSION_KEY); }

  /* ---------- theme ---------- */
  function applyTheme(root) {
    var c = cfg(), el = root || document.documentElement;
    el.style.setProperty("--primary", c.colorsActive.primary || "#1d3f8f");
    el.style.setProperty("--accent", c.colorsActive.accent || "#e3a21a");
    el.setAttribute("data-type", c.isMadrasa ? "madrasa" : "school");
  }
  function logoSrc(prefix) { var c = cfg(); if (c.logoData) return c.logoData; return (prefix || "") + (c.logo || "images/logo.svg"); }

  load();
  window.DB = {
    get data() { return D; },
    save: persist, reset: reset, cfg: cfg, applyTheme: applyTheme, logoSrc: logoSrc, nextSeq: nextSeq, uid: uid,
    pad: pad, iso: iso, parse: parse, addDays: addDays, today: today, nowTime: nowTime, fmtDate: fmtDate, monthLabel: monthLabel, money: money, group: group, bnNum: bnNum, sum: sum,
    MON: MON, MON_FULL: MON_FULL, MON_BN: MON_BN, DAY: DAY, FEE_LABEL: FEE_LABEL, FEE_LABEL_BN: FEE_LABEL_BN,
    classes: classes, cls: cls, sections: sections, section: section, subjects: subjects, subject: subject, teachers: teachers, teacher: teacher, students: students, student: student,
    secLabel: secLabel, clsLabel: clsLabel, addStudent: addStudent, updateStudent: updateStudent,
    list: list, get: get, add: add, update: update, remove: remove,
    holidayOn: holidayOn, isSchoolDay: isSchoolDay, schoolDays: schoolDays, currentSession: currentSession, routineDay: routineDay,
    discountPct: discountPct, charges: charges, invoices: invoices, dues: dues, collect: collect, ledger: ledger, payments: payments, salaryTotal: salaryTotal, cashbook: cashbook, itemsSummary: itemsSummary, lastDayOf: lastDayOf,
    att: att, saveAtt: saveAtt, studentAtt: studentAtt, dayStats: dayStats, staffDay: staffDay, setStaff: setStaff, isLate: isLate,
    gradeOf: gradeOf, gradeForGpa: gradeForGpa, exam: exam, computeClass: computeClass, result: result, publicResult: publicResult, setMark: setMark,
    login: login, session: session, logout: logout,
    exportJSON: function () { return JSON.stringify(D); },
    importJSON: function (txt) { var x = JSON.parse(txt); if (!x || x.v !== 1 || !x.students) throw new Error("Not a valid backup file"); D = x; persist(); }
  };
})();
