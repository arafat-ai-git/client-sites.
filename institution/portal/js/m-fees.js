/* Fees & accounts: collect, dues, reports, income/expense, cash book, salary, fee structure */
(function () {
  "use strict";
  var E = UI.esc, I = UI.icon, M = DB.money;
  var METHODS = ["Cash", "bKash", "Nagad", "Bank"];
  var monthName = function (k) { return DB.MON_FULL[+k.slice(5, 7) - 1] + " " + k.slice(0, 4); };
  var headLabel = function (it) { return it.label || DB.FEE_LABEL[it.head] || it.head; };

  /* ---------- collect fees ---------- */
  App.route("fees", {
    title: "Collect Fees", roles: ["admin", "accountant"],
    render: function (el, q) {
      el.innerHTML = '<div class="page-head"><div><h2>Collect fees</h2><p>Find a student by name, ID, roll or guardian phone. Pick the months being paid and print the receipt.</p></div>' +
        '<div class="actions"><a class="btn" href="#/dues">' + I("alert") + 'Due list</a><a class="btn" href="#/fee-reports">' + I("chart") + "Reports</a></div></div>" +
        '<div class="card"><div class="card-b"><div class="filters"><div class="search-wrap">' + I("search") + '<input class="input" id="q" placeholder="Student name, ID or guardian phone" value="' + E(q.q || "") + '" autocomplete="off"></div>' +
        '<select class="input" id="cl">' + UI.classOpts(q.class || "", "All classes") + '</select></div><div id="hits"></div></div></div><div id="pay"></div>';
      var qi = UI.$("#q", el), cl = UI.$("#cl", el), hits = UI.$("#hits", el);
      function search() {
        var t = qi.value.trim();
        if (!t && !cl.value) { hits.innerHTML = '<p class="small muted" style="margin:12px 0 0">Type at least 2 letters, or choose a class.</p>'; return; }
        if (t && t.length < 2 && !cl.value) { hits.innerHTML = ""; return; }
        var list = DB.students({ q: t, classId: cl.value || undefined }).slice(0, 12);
        hits.innerHTML = list.length ? '<ul class="list" style="margin-top:10px;border:1px solid var(--line-2);border-radius:10px">' + list.map(function (s) {
          var d = DB.dues(s.id);
          return '<li class="row-link" data-pick="' + s.id + '" style="cursor:pointer">' + UI.avatar(s.name, s.photo) + '<div class="grow"><b>' + E(s.name) + "</b><small>" + E(s.id) + " · " + E(DB.secLabel(s.sectionId)) + " · Roll " + s.roll + " · " + E(s.guardianPhone) + "</small></div>" +
            (d.count ? '<span class="badge ' + (d.overdueCount ? "bad" : "warn") + '">' + M(d.total) + " due</span>" : '<span class="badge good">Clear</span>') + "</li>";
        }).join("") + "</ul>" : UI.empty("No student found.", "search");
      }
      var tm; qi.addEventListener("input", function () { clearTimeout(tm); tm = setTimeout(search, 150); });
      cl.addEventListener("change", search);
      hits.addEventListener("click", function (e) { var li = e.target.closest("[data-pick]"); if (li) App.setQuery({ student: li.getAttribute("data-pick"), q: qi.value, class: cl.value }); });
      if (q.student && DB.student(q.student)) payPanel(UI.$("#pay", el), DB.student(q.student));
      else search();
    }
  });

  function payPanel(box, s) {
    var inv = DB.invoices(s.id), c = DB.cfg();
    var open = inv.filter(function (i) { return i.status === "due" || i.status === "partial"; });
    var future = inv.filter(function (i) { return i.status === "upcoming"; });
    var rows = open.concat(future.slice(0, 2));
    var disc = DB.discountPct(s), dn = s.discount ? (DB.data.discounts.filter(function (x) { return x.id === s.discount; })[0] || {}).name : "";
    box.innerHTML = '<div class="grid g-2-1" style="margin-top:16px"><div class="card"><div class="card-h"><div class="person">' + UI.avatar(s.name, s.photo) + '<div><b>' + E(s.name) + "</b><small>" + E(s.id) + " · " + E(DB.secLabel(s.sectionId)) + " · Roll " + s.roll + "</small></div></div>" +
      '<div class="actions">' + (disc ? '<span class="badge info">' + E(dn) + " " + disc + "%</span>" : "") + '<a class="btn btn-sm" href="#/student/' + s.id + '?tab=fees">' + I("user") + "Profile</a></div></div>" +
      (rows.length ? '<div class="table-wrap"><table class="t"><thead><tr><th style="width:36px"></th><th>Month</th><th>Heads</th><th class="num">Due</th><th>Status</th></tr></thead><tbody>' +
        rows.map(function (m, i) {
          var heads = m.items.filter(function (it) { return it.due > 0; }).map(function (it) { return headLabel(it) + " " + M(it.due); }).join(", ");
          var st = m.status === "upcoming" ? '<span class="badge">Advance</span>' : m.overdue ? '<span class="badge bad">Overdue</span>' : m.status === "partial" ? '<span class="badge warn">Partly paid</span>' : '<span class="badge warn">Due</span>';
          return '<tr><td><input type="checkbox" class="check" data-m="' + i + '"' + (m.status !== "upcoming" ? " checked" : "") + ' aria-label="Pay ' + E(monthName(m.month)) + '"></td><td class="nowrap"><b>' + E(monthName(m.month)) + '</b></td><td class="small">' + E(heads) + '</td><td class="num">' + M(m.due) + "</td><td>" + st + "</td></tr>";
        }).join("") + "</tbody></table></div>" : UI.empty("All fees are paid for this year.", "check-circle")) + "</div>" +
      '<div class="card"><div class="card-h"><h3>Payment</h3></div><div class="card-b"><form class="form" id="pf" novalidate>' +
        '<dl class="kv" style="margin:0"><dt>Months</dt><dd id="sMon">0</dd><dt>Fees</dt><dd id="sAmt">' + M(0) + "</dd></dl>" +
        UI.field("Late fine", '<input class="input" type="number" min="0" name="fine" id="fine" value="0">', { hint: "Late fine is " + M(c.lateFine || 0) + " per overdue month. Set 0 to waive." }) +
        UI.field("Payment method", '<div class="seg" id="meth">' + METHODS.map(function (m, i) { return '<button type="button" data-v="' + m + '" class="' + (i ? "" : "on") + '">' + m + "</button>"; }).join("") + "</div>") +
        '<div id="txnF" style="display:none">' + UI.field("Transaction ID", '<input class="input" name="txn" id="txn" placeholder="e.g. 9KX2LM5QP1">', { req: true, err: "Enter the transaction or cheque number." }) + "</div>" +
        UI.field("Note", '<input class="input" name="note" placeholder="Optional">') +
        '<div style="border-top:1px solid var(--line-2);padding-top:12px;display:flex;justify-content:space-between;align-items:center"><span class="muted">Total</span><b style="font-size:22px" id="sTot">' + M(0) + "</b></div>" +
        '<button class="btn btn-p btn-block" id="go" type="submit">' + I("receipt") + "Collect & print receipt</button></form></div></div></div>" +
      ledgerCard(s);
    var method = "Cash", fineTouched = false;
    function picked() { return UI.$$("[data-m]", box).filter(function (x) { return x.checked; }).map(function (x) { return rows[+x.getAttribute("data-m")]; }); }
    function recalc() {
      var p = picked(), amt = DB.sum(p, function (m) { return m.due; }), od = p.filter(function (m) { return m.overdue; }).length;
      if (!fineTouched) UI.$("#fine", box).value = od * (c.lateFine || 0);
      UI.$("#sMon", box).textContent = p.length ? p.map(function (m) { return DB.MON[+m.month.slice(5) - 1]; }).join(", ") : "None selected";
      UI.$("#sAmt", box).textContent = M(amt);
      UI.$("#sTot", box).textContent = M(amt + (+UI.$("#fine", box).value || 0));
      UI.$("#go", box).disabled = !p.length;
    }
    UI.$$("[data-m]", box).forEach(function (x) { x.addEventListener("change", recalc); });
    UI.$("#fine", box).addEventListener("input", function () { fineTouched = true; recalc(); });
    UI.$("#meth", box).addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; method = b.getAttribute("data-v");
      UI.$$("#meth button", box).forEach(function (x) { x.classList.toggle("on", x === b); });
      UI.$("#txnF", box).style.display = method === "Cash" ? "none" : "";
      UI.$("#txn", box).required = method !== "Cash";
    });
    recalc();
    UI.$("#pf", box).addEventListener("submit", function (e) {
      e.preventDefault();
      var p = picked(); if (!p.length) return;
      if (!UI.validate(UI.$("#pf", box))) return;
      var fine = Math.max(0, +UI.$("#fine", box).value || 0), items = [];
      p.forEach(function (m) { m.items.forEach(function (it) { if (it.due > 0) items.push({ head: it.head, month: m.month, amount: it.due, label: it.label }); }); });
      var d = UI.formData(UI.$("#pf", box));
      var r = DB.collect({ studentId: s.id, method: method, txn: method === "Cash" ? "" : d.txn, items: items, fine: fine, note: d.note, by: App.user.id });
      UI.toast("Received " + M(r.total) + ". Receipt " + r.id);
      UI.openPrint("receipt", { id: r.id });
      App.rerender();
    });
  }
  function ledgerCard(s) {
    var L = DB.ledger(s.id).slice(0, 8);
    return '<div class="card"><div class="card-h"><h3>Recent payments</h3><button class="btn btn-sm" onclick="UI.openPrint(\'ledger\',{student:\'' + s.id + '\'})">' + I("print") + "Print ledger</button></div>" +
      (L.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th>Receipt</th><th>Date</th><th>Months</th><th>Method</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
        L.map(function (p) { return '<tr' + (p.void ? ' style="opacity:.55"' : "") + '><td class="lead"><b>' + E(p.id) + "</b>" + (p.void ? ' <span class="badge bad">Cancelled</span>' : "") + '</td><td data-l="Date">' + DB.fmtDate(p.date) + '</td><td data-l="Months">' + App.summarizeItems(p.items) + '</td><td data-l="Method">' + E(p.method) + '</td><td data-l="Amount" class="num">' + M(p.total) + '</td><td class="right nowrap"><button class="btn btn-xs" onclick="UI.openPrint(\'receipt\',{id:\'' + p.id + '\'})">' + I("print") + "Receipt</button>" +
          (App.can("admin") && !p.void ? ' <button class="btn btn-xs btn-bad" data-void="' + p.id + '">Cancel</button>' : "") + "</td></tr>"; }).join("") + "</tbody></table></div>" : UI.empty("No payments yet.", "receipt")) + "</div>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-void]"); if (!b) return;
    var id = b.getAttribute("data-void");
    UI.confirm("Cancel receipt " + id + "? The months will show as due again. This is kept in the records.", "Cancel receipt", true).then(function (ok) {
      if (!ok) return; var p = DB.data.payments.filter(function (x) { return x.id === id; })[0]; if (!p) return;
      p.void = true; p.voidBy = App.user.id; p.voidOn = DB.today(); DB.save(); UI.toast("Receipt " + id + " cancelled.", "info"); App.rerender();
    });
  });

  /* ---------- due list ---------- */
  function dueRows(classId, sectionId, minMonths) {
    return DB.students({ classId: classId || undefined, sectionId: sectionId || undefined }).map(function (s) { return { s: s, d: DB.dues(s.id) }; })
      .filter(function (r) { return r.d.count >= (minMonths || 1); });
  }
  var dueMsg = function (s, d) { var c = DB.cfg(); return "Dear guardian, " + M(d.total) + " fees are due for " + s.name + " (" + DB.secLabel(s.sectionId) + ", Roll " + s.roll + ") for " + d.months.map(function (m) { return DB.MON[+m.month.slice(5) - 1]; }).join(", ") + ". Please pay at the office or by bKash/Nagad. - " + (c.shortName || c.institutionName); };
  App.route("dues", {
    title: "Due List", roles: ["admin", "accountant"],
    render: function (el, q) {
      var rows = dueRows(q.class, q.section, +q.min || 1);
      rows.sort(function (a, b) { return q.sort === "roll" ? (+a.s.classId.slice(1) - +b.s.classId.slice(1)) || (a.s.sectionId < b.s.sectionId ? -1 : 1) || a.s.roll - b.s.roll : b.d.total - a.d.total; });
      var total = DB.sum(rows, function (r) { return r.d.total; }), od = rows.filter(function (r) { return r.d.overdueCount; }).length;
      var pg = UI.paginate(rows, +q.page || 1, 30);
      var queued = {}; (DB.data.sms || []).forEach(function (m) { if (m.date === DB.today() && m.kind === "due") queued[m.studentId] = 1; });
      el.innerHTML = '<div class="page-head"><div><h2>Due list</h2><p>Students with unpaid fees up to this month. Send a reminder to one guardian or all at once.</p></div><div class="actions">' +
        '<button class="btn" id="csv">' + I("download") + 'CSV</button><button class="btn" id="pr">' + I("print") + 'Print</button><button class="btn btn-p" id="smsAll"' + (rows.length ? "" : " disabled") + ">" + I("send") + "Remind all (" + rows.length + ")</button></div></div>" +
        '<div class="stats four"><div class="card stat"><span class="lbl">' + I("users") + 'Students with dues</span><span class="val">' + rows.length + '</span></div><div class="card stat"><span class="lbl">' + I("wallet") + 'Total due</span><span class="val">' + M(total) + '</span><span class="sub">including late fine</span></div>' +
        '<div class="card stat"><span class="lbl">' + I("alert") + 'Overdue</span><span class="val">' + od + '</span><span class="sub">past the ' + DB.cfg().feeDueDay + 'th of the month</span></div><div class="card stat"><span class="lbl">' + I("calendar") + 'Months due</span><span class="val">' + DB.sum(rows, function (r) { return r.d.count; }) + "</span></div></div>" +
        '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="cl">' + UI.classOpts(q.class || "", "All classes") + '</select><select class="input" id="sec">' + (q.class ? UI.sectionOpts(q.class, q.section || "", "All sections") : '<option value="">All sections</option>') + "</select>" +
        '<select class="input" id="min">' + UI.options([["1", "1+ months"], ["2", "2+ months"], ["3", "3+ months"], ["6", "6+ months"]], q.min || "1") + '</select><select class="input" id="so">' + UI.options([["amt", "Highest due"], ["roll", "By class and roll"]], q.sort || "amt") + "</select></div></div>" +
        (rows.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th>Student</th><th>Class</th><th>Months due</th><th class="num">Fees</th><th class="num">Fine</th><th class="num">Total</th><th></th></tr></thead><tbody>' +
          pg.rows.map(function (r) { var s = r.s, d = r.d; return '<tr><td class="lead"><div class="person">' + UI.avatar(s.name, s.photo) + '<div><b>' + E(s.name) + "</b><small>" + E(s.guardianPhone) + '</small></div></div></td><td data-l="Class">' + E(DB.secLabel(s.sectionId)) + " · " + s.roll + '</td><td data-l="Months due"><span class="badge ' + (d.count >= 3 ? "bad" : "warn") + '">' + d.count + "</span> <span class=\"small muted\">" + d.months.map(function (m) { return DB.MON[+m.month.slice(5) - 1]; }).join(", ") + '</span></td><td data-l="Fees" class="num">' + M(d.amount) + '</td><td data-l="Fine" class="num">' + (d.fine ? M(d.fine) : "—") + '</td><td data-l="Total" class="num"><b>' + M(d.total) + '</b></td><td class="right nowrap"><a class="btn btn-xs btn-p" href="#/fees?student=' + s.id + '">Collect</a> ' +
            (queued[s.id] ? '<span class="badge info">Reminded</span>' : '<button class="btn btn-xs" data-rem="' + s.id + '">' + I("send") + "Remind</button>") + "</td></tr>"; }).join("") +
          "</tbody></table></div>" + UI.pager(pg) : UI.empty("No dues for this selection.", "check-circle")) + "</div>";
      UI.$("#cl", el).addEventListener("change", function () { App.setQuery({ class: this.value, section: "", page: "" }); });
      UI.$("#sec", el).addEventListener("change", function () { App.setQuery({ section: this.value, page: "" }); });
      UI.$("#min", el).addEventListener("change", function () { App.setQuery({ min: this.value, page: "" }); });
      UI.$("#so", el).addEventListener("change", function () { App.setQuery({ sort: this.value }); });
      el.addEventListener("click", function (e) {
        var p = e.target.closest("[data-page]"); if (p) { App.setQuery({ page: p.getAttribute("data-page") }); return; }
        var b = e.target.closest("[data-rem]"); if (!b) return;
        var r = rows.filter(function (x) { return x.s.id === b.getAttribute("data-rem"); })[0];
        remind([r]); App.rerender();
      });
      UI.$("#smsAll", el).addEventListener("click", function () { UI.confirm("Send a fee reminder SMS to " + rows.length + " guardians?", "Send reminders").then(function (ok) { if (ok) { remind(rows); App.rerender(); } }); });
      UI.$("#csv", el).addEventListener("click", function () { UI.csv("due-list-" + DB.today() + ".csv", [["Student ID", "Name", "Class", "Roll", "Guardian", "Phone", "Months", "Fees", "Fine", "Total"]].concat(rows.map(function (r) { return [r.s.id, r.s.name, DB.secLabel(r.s.sectionId), r.s.roll, r.s.guardianName, r.s.guardianPhone, r.d.months.map(function (m) { return DB.MON[+m.month.slice(5) - 1]; }).join(" "), r.d.amount, r.d.fine, r.d.total]; }))); });
      UI.$("#pr", el).addEventListener("click", function () { UI.openPrint("dues", { class: q.class || "", section: q.section || "", min: q.min || 1 }); });
    }
  });
  function remind(rows) {
    DB.data.sms = DB.data.sms || [];
    rows.forEach(function (r) { DB.data.sms.push({ id: DB.uid("SMS"), kind: "due", to: r.s.guardianPhone, text: dueMsg(r.s, r.d), date: DB.today(), time: DB.nowTime(), status: "queued", studentId: r.s.id }); });
    DB.save();
    UI.toast(rows.length + " reminder SMS queued. They go out once the SMS gateway is connected.", "info");
  }
  App.dueRows = dueRows;

  /* ---------- reports ---------- */
  App.route("fee-reports", {
    title: "Fee Reports", roles: ["admin", "accountant"],
    render: function (el, q) {
      var tab = q.tab || "daily";
      el.innerHTML = '<div class="page-head"><div><h2>Collection reports</h2><p>Daily and monthly collection, by fee head and payment method.</p></div></div>' +
        '<div class="tabs">' + [["daily", "Daily"], ["monthly", "Monthly"], ["class", "Class-wise"]].map(function (t) { return '<a href="#/fee-reports?tab=' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + '</div><div id="rep"></div>';
      ({ daily: daily, monthly: monthly, class: classWise })[tab](UI.$("#rep", el), q);
    }
  });
  function byHead(list) { var h = {}; list.forEach(function (p) { p.items.forEach(function (it) { h[it.head] = (h[it.head] || 0) + it.amount; }); if (p.fine) h.fine = (h.fine || 0) + p.fine; }); return h; }
  function byMethod(list) { var h = {}; list.forEach(function (p) { h[p.method] = (h[p.method] || 0) + p.total; }); return h; }
  function breakdown(h, labels) {
    var keys = Object.keys(h).sort(function (a, b) { return h[b] - h[a]; }), t = DB.sum(keys, function (k) { return h[k]; });
    return keys.length ? '<ul class="list">' + keys.map(function (k) { var pct = t ? Math.round(h[k] * 100 / t) : 0; return '<li><div class="grow"><b>' + E(labels ? labels[k] || (k === "fine" ? "Late fine" : k) : k) + "</b>" + UI.meter(pct, "x") + '</div><b class="num">' + M(h[k]) + "</b></li>"; }).join("") + "</ul>" : UI.empty("Nothing collected.", "wallet");
  }
  function daily(box, q) {
    var date = q.date || DB.today(), list = DB.payments(date, date).sort(function (a, b) { return a.time < b.time ? -1 : 1; });
    var tot = DB.sum(list, function (p) { return p.total; });
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><input class="input" type="date" id="dt" value="' + date + '" max="' + DB.today() + '"></div><div class="actions"><span class="small muted">' + list.length + " receipts · <b>" + M(tot) + '</b></span><button class="btn btn-sm" id="csv">' + I("download") + 'CSV</button><button class="btn btn-sm" id="pr">' + I("print") + "Print</button></div></div>" +
      (list.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th>Receipt</th><th>Time</th><th>Student</th><th>Months</th><th>Method</th><th class="num">Amount</th></tr></thead><tbody>' +
        list.map(function (p) { var s = DB.student(p.studentId) || { name: "—", sectionId: "" }; return '<tr><td class="lead"><button class="link" onclick="UI.openPrint(\'receipt\',{id:\'' + p.id + '\'})">' + E(p.id) + '</button></td><td data-l="Time">' + E(p.time) + '</td><td data-l="Student">' + E(s.name) + ' <span class="small muted">' + E(s.sectionId ? DB.secLabel(s.sectionId) : "") + '</span></td><td data-l="Months">' + App.summarizeItems(p.items) + '</td><td data-l="Method">' + E(p.method) + '</td><td data-l="Amount" class="num">' + M(p.total) + "</td></tr>"; }).join("") +
        '</tbody><tfoot><tr><td colspan="5">Total</td><td class="num">' + M(tot) + "</td></tr></tfoot></table></div>" : UI.empty("No collection on " + DB.fmtDate(date) + ".", "wallet")) + "</div>" +
      (list.length ? '<div class="grid g2"><div class="card"><div class="card-h"><h3>By fee head</h3></div>' + breakdown(byHead(list), DB.FEE_LABEL) + '</div><div class="card"><div class="card-h"><h3>By payment method</h3></div>' + breakdown(byMethod(list)) + "</div></div>" : "");
    UI.$("#dt", box).addEventListener("change", function () { App.setQuery({ date: this.value }); });
    UI.$("#pr", box).addEventListener("click", function () { UI.openPrint("collection", { from: date, to: date }); });
    UI.$("#csv", box).addEventListener("click", function () { UI.csv("collection-" + date + ".csv", payRows(list)); });
  }
  function payRows(list) { return [["Receipt", "Date", "Time", "Student ID", "Student", "Class", "Months", "Method", "Txn ID", "Fees", "Fine", "Total"]].concat(list.map(function (p) { var s = DB.student(p.studentId) || {}; return [p.id, p.date, p.time, p.studentId, s.name, s.sectionId ? DB.secLabel(s.sectionId) : "", App.summarizeItems(p.items).replace(/<br>/g, "; "), p.method, p.txn || "", p.total - (p.fine || 0), p.fine || 0, p.total]; })); }
  function monthOpts() { var y = DB.currentSession().id, out = []; for (var m = +DB.today().slice(5, 7); m >= 1; m--) out.push([y + "-" + DB.pad(m), DB.MON_FULL[m - 1] + " " + y]); return out; }
  function lastDay(k) { var d = new Date(+k.slice(0, 4), +k.slice(5, 7), 0); return k + "-" + DB.pad(d.getDate()); }
  function monthly(box, q) {
    var k = q.month || DB.today().slice(0, 7), from = k + "-01", to = lastDay(k), list = DB.payments(from, to), tot = DB.sum(list, function (p) { return p.total; });
    var days = {}; list.forEach(function (p) { days[p.date] = (days[p.date] || 0) + p.total; });
    var data = []; for (var d = from; d <= to && d <= DB.today(); d = DB.addDays(d, 1)) if (DB.isSchoolDay(d) || days[d]) data.push({ label: String(+d.slice(8)), value: days[d] || 0, tip: "<b>" + M(days[d] || 0) + "</b>" + DB.fmtDate(d) });
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="mo">' + UI.options(monthOpts(), k) + '</select></div><div class="actions"><span class="small muted">' + list.length + " receipts · <b>" + M(tot) + '</b></span><button class="btn btn-sm" id="csv">' + I("download") + 'CSV</button><button class="btn btn-sm" id="pr">' + I("print") + "Print</button></div></div>" +
      '<div class="card-b"><h3 style="font-size:14px;margin-bottom:8px">Collection per day</h3><div id="ch"></div></div></div>' +
      '<div class="grid g2"><div class="card"><div class="card-h"><h3>By fee head</h3></div>' + breakdown(byHead(list), DB.FEE_LABEL) + '</div><div class="card"><div class="card-h"><h3>By payment method</h3></div>' + breakdown(byMethod(list)) + "</div></div>";
    UI.bar(UI.$("#ch", box), data, { h: 200, label: "Collection per day" });
    UI.$("#mo", box).addEventListener("change", function () { App.setQuery({ month: this.value }); });
    UI.$("#pr", box).addEventListener("click", function () { UI.openPrint("collection", { from: from, to: to, month: k }); });
    UI.$("#csv", box).addEventListener("click", function () { UI.csv("collection-" + k + ".csv", payRows(list)); });
  }
  function classWise(box, q) {
    var k = q.month || DB.today().slice(0, 7);
    var rows = DB.classes().map(function (c) {
      var studs = DB.students({ classId: c.id }), billed = 0, paid = 0;
      studs.forEach(function (s) { DB.invoices(s.id).forEach(function (i) { if (i.month === k) { billed += i.total; paid += i.paid; } }); });
      return { c: c, n: studs.length, billed: billed, paid: paid, pct: billed ? Math.round(paid * 1000 / billed) / 10 : 100 };
    });
    var tb = DB.sum(rows, function (r) { return r.billed; }), tp = DB.sum(rows, function (r) { return r.paid; });
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="mo">' + UI.options(monthOpts(), k) + '</select></div><button class="btn btn-sm" id="csv">' + I("download") + "CSV</button></div>" +
      '<div class="table-wrap"><table class="t stack"><thead><tr><th>Class</th><th class="num">Students</th><th class="num">Billed</th><th class="num">Received</th><th class="num">Outstanding</th><th style="width:22%">Collected</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td class="lead"><b>' + E(r.c.name) + '</b></td><td data-l="Students" class="num">' + r.n + '</td><td data-l="Billed" class="num">' + M(r.billed) + '</td><td data-l="Received" class="num">' + M(r.paid) + '</td><td data-l="Outstanding" class="num">' + M(r.billed - r.paid) + '</td><td data-l="Collected">' + UI.meter(r.pct) + '<span class="small muted">' + r.pct + "%</span></td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td>Total</td><td class="num">' + DB.sum(rows, function (r) { return r.n; }) + '</td><td class="num">' + M(tb) + '</td><td class="num">' + M(tp) + '</td><td class="num">' + M(tb - tp) + "</td><td>" + (tb ? Math.round(tp * 1000 / tb) / 10 : 0) + "%</td></tr></tfoot></table></div></div>";
    UI.$("#mo", box).addEventListener("change", function () { App.setQuery({ month: this.value }); });
    UI.$("#csv", box).addEventListener("click", function () { UI.csv("class-collection-" + k + ".csv", [["Class", "Students", "Billed", "Received", "Outstanding", "Percent"]].concat(rows.map(function (r) { return [r.c.name, r.n, r.billed, r.paid, r.billed - r.paid, r.pct]; }))); });
  }

  /* ---------- income / expense + cash book ---------- */
  var CATS = { income: ["Admission form sale", "Donation", "Certificate fee", "Hall rent", "Government grant", "Other income"], expense: ["Electricity", "Internet", "Stationery", "Cleaning", "Security", "Maintenance", "Exam expenses", "Events", "Furniture", "Books & library", "Other expense"] };
  App.route("accounts", {
    title: "Accounts", roles: ["admin", "accountant"],
    render: function (el, q) {
      var tab = q.tab || "entries";
      el.innerHTML = '<div class="page-head"><div><h2>Accounts</h2><p>Other income and expenses, and the cash book that combines them with fees and salaries.</p></div><div class="actions"><button class="btn btn-p" id="add">' + I("plus") + "New entry</button></div></div>" +
        '<div class="tabs">' + [["entries", "Income & expense"], ["cashbook", "Cash book"]].map(function (t) { return '<a href="#/accounts?tab=' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + '</div><div id="rep"></div>';
      UI.$("#add", el).addEventListener("click", function () { txForm(); });
      (tab === "cashbook" ? cashbook : entries)(UI.$("#rep", el), q);
      if (q.new) txForm();
    }
  });
  function entries(box, q) {
    var k = q.month || DB.today().slice(0, 7), type = q.type || "";
    var list = DB.list("transactions").filter(function (t) { return t.date.slice(0, 7) === k && (!type || t.type === type); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var inc = DB.sum(list.filter(function (t) { return t.type === "income"; }), function (t) { return t.amount; }), exp = DB.sum(list.filter(function (t) { return t.type === "expense"; }), function (t) { return t.amount; });
    box.innerHTML = '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="mo">' + UI.options(monthOpts(), k) + '</select><select class="input" id="ty">' + UI.options([["income", "Income only"], ["expense", "Expense only"]], type, "Income and expense") + '</select></div><div class="actions"><span class="small"><span style="color:var(--good)">+' + M(inc) + '</span> · <span style="color:var(--bad)">−' + M(exp) + '</span></span><button class="btn btn-sm" id="csv">' + I("download") + "CSV</button></div></div>" +
      (list.length ? '<div class="table-wrap"><table class="t stack"><thead><tr><th>Date</th><th>Category</th><th>Note</th><th>Method</th><th class="num">Amount</th><th></th></tr></thead><tbody>' +
        list.map(function (t) { return '<tr><td class="lead"><b>' + DB.fmtDate(t.date) + '</b></td><td data-l="Category"><span class="badge ' + (t.type === "income" ? "good" : "") + '">' + E(t.category) + '</span></td><td data-l="Note">' + E(t.note || "") + '</td><td data-l="Method">' + E(t.method) + '</td><td data-l="Amount" class="num" style="color:' + (t.type === "income" ? "var(--good)" : "var(--ink)") + '">' + (t.type === "income" ? "+" : "−") + M(t.amount) + '</td><td class="right nowrap"><button class="btn btn-xs" data-ed="' + t.id + '" aria-label="Edit">' + I("edit") + '</button> <button class="btn btn-xs btn-bad" data-del="' + t.id + '" aria-label="Delete">' + I("trash") + "</button></td></tr>"; }).join("") +
        "</tbody></table></div>" : UI.empty("No entries for this month.", "wallet")) + "</div>";
    UI.$("#mo", box).addEventListener("change", function () { App.setQuery({ month: this.value }); });
    UI.$("#ty", box).addEventListener("change", function () { App.setQuery({ type: this.value }); });
    UI.$("#csv", box).addEventListener("click", function () { UI.csv("accounts-" + k + ".csv", [["ID", "Date", "Type", "Category", "Note", "Method", "Amount"]].concat(list.map(function (t) { return [t.id, t.date, t.type, t.category, t.note, t.method, t.amount]; }))); });
    box.addEventListener("click", function (e) {
      var ed = e.target.closest("[data-ed]"), del = e.target.closest("[data-del]");
      if (ed) txForm(DB.get("transactions", ed.getAttribute("data-ed")));
      if (del) UI.confirm("Delete this entry?", "Delete", true).then(function (ok) { if (ok) { DB.remove("transactions", del.getAttribute("data-del")); UI.toast("Entry deleted.", "info"); App.rerender(); } });
    });
  }
  function txForm(t) {
    t = t || { type: "expense", date: DB.today(), method: "Cash" };
    var m = UI.modal({
      title: t.id ? "Edit entry" : "New entry",
      body: '<form class="form cols-2" id="tf" novalidate>' +
        UI.field("Type", '<select class="input" name="type" id="tty">' + UI.options([["expense", "Expense"], ["income", "Income"]], t.type) + "</select>") +
        UI.field("Date", '<input class="input" type="date" name="date" value="' + E(t.date) + '" max="' + DB.today() + '" required>', { req: true }) +
        UI.field("Category", '<select class="input" name="category" id="tca"></select>', { req: true }) +
        UI.field("Amount (৳)", '<input class="input" type="number" name="amount" min="1" value="' + E(t.amount || "") + '" required>', { req: true, err: "Enter an amount above 0." }) +
        UI.field("Method", '<select class="input" name="method">' + UI.options(METHODS, t.method) + "</select>") +
        UI.field("Voucher / reference", '<input class="input" name="ref" value="' + E(t.ref || "") + '">') +
        UI.field("Note", '<input class="input" name="note" value="' + E(t.note || "") + '">', { cls: "full" }) + "</form>",
      foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="ts">Save</button>'
    });
    var ty = UI.$("#tty", m.el), ca = UI.$("#tca", m.el);
    function cats() { var l = CATS[ty.value].slice(); if (t.category && l.indexOf(t.category) < 0 && t.type === ty.value) l.unshift(t.category); ca.innerHTML = UI.options(l, t.category); }
    cats(); ty.addEventListener("change", cats);
    UI.$("#ts", m.el).addEventListener("click", function () {
      var f = UI.$("#tf", m.el); if (!UI.validate(f)) return;
      var d = UI.formData(f); d.amount = +d.amount;
      if (t.id) DB.update("transactions", t.id, d); else { d.by = App.user.id; DB.add("transactions", d, "TX"); }
      m.close(); UI.toast("Entry saved."); App.rerender();
    });
  }
  App.cashbook = DB.cashbook;
  function cashbook(box, q) {
    var k = q.month || DB.today().slice(0, 7), cb = App.cashbook(k);
    box.innerHTML = '<div class="stats four"><div class="card stat"><span class="lbl">' + I("wallet") + 'Opening balance</span><span class="val">' + M(cb.opening) + '</span></div><div class="card stat"><span class="lbl">' + I("arrow-up") + 'Received</span><span class="val">' + M(cb.inc) + '</span></div><div class="card stat"><span class="lbl">' + I("cash") + 'Paid out</span><span class="val">' + M(cb.exp) + '</span></div><div class="card stat"><span class="lbl">' + I("bank") + 'Closing balance</span><span class="val">' + M(cb.closing) + "</span></div></div>" +
      '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="mo">' + UI.options(monthOpts(), k) + '</select></div><div class="actions"><button class="btn btn-sm" id="csv">' + I("download") + 'CSV</button><button class="btn btn-sm" id="pr">' + I("print") + "Print</button></div></div>" +
      '<div class="table-wrap"><table class="t"><thead><tr><th>Date</th><th>Head</th><th>Details</th><th class="num">Received</th><th class="num">Paid</th><th class="num">Balance</th></tr></thead><tbody>' +
      '<tr><td colspan="5"><b>Opening balance</b></td><td class="num"><b>' + M(cb.opening) + "</b></td></tr>" +
      cb.rows.map(function (r) { return '<tr><td class="nowrap">' + DB.fmtDate(r.date) + "</td><td>" + E(r.head) + '</td><td class="small muted">' + E(r.note) + '</td><td class="num">' + (r.inc ? M(r.inc) : "") + '</td><td class="num">' + (r.exp ? M(r.exp) : "") + '</td><td class="num">' + M(r.bal) + "</td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td colspan="3">Total · closing balance</td><td class="num">' + M(cb.inc) + '</td><td class="num">' + M(cb.exp) + '</td><td class="num">' + M(cb.closing) + "</td></tr></tfoot></table></div></div>";
    UI.$("#mo", box).addEventListener("change", function () { App.setQuery({ month: this.value }); });
    UI.$("#pr", box).addEventListener("click", function () { UI.openPrint("cashbook", { month: k }); });
    UI.$("#csv", box).addEventListener("click", function () { UI.csv("cashbook-" + k + ".csv", [["Date", "Head", "Details", "Received", "Paid", "Balance"], ["", "Opening balance", "", "", "", cb.opening]].concat(cb.rows.map(function (r) { return [r.date, r.head, r.note, r.inc || "", r.exp || "", r.bal]; }))); });
  }

  /* ---------- salary sheet ---------- */
  App.route("salary", {
    title: "Salary Sheet", roles: ["admin", "accountant"],
    render: function (el, q) {
      var y = DB.currentSession().id, k = q.month || (y + "-" + DB.pad(Math.max(1, +DB.today().slice(5, 7) - (DB.data.salaries[DB.today().slice(0, 7)] ? 0 : 1))));
      var rec = DB.data.salaries[k];
      var opts = monthOpts();
      el.innerHTML = '<div class="page-head"><div><h2>Salary sheet</h2><p>Monthly teacher salaries: basic, allowance, deductions and payment.</p></div></div>' +
        '<div class="card"><div class="card-h"><div class="filters"><select class="input" id="mo">' + UI.options(opts, k) + '</select></div><div class="actions">' +
        (rec ? '<button class="btn btn-sm" id="csv">' + I("download") + 'CSV</button><button class="btn btn-sm" id="pr">' + I("print") + "Print sheet</button>" + (Object.keys(rec).some(function (id) { return !rec[id].paid; }) ? '<button class="btn btn-sm btn-p" id="payAll">' + I("check") + "Mark all paid</button>" : "") : "") + "</div></div>" +
        (rec ? sheet(rec) : '<div class="empty">' + I("calendar") + "<div>The salary sheet for " + E(monthName(k)) + ' is not prepared yet.</div><button class="btn btn-p" id="mk" style="margin-top:12px">' + I("plus") + "Prepare sheet</button></div>") + "</div>";
      UI.$("#mo", el).addEventListener("change", function () { App.setQuery({ month: this.value }); });
      var mk = UI.$("#mk", el); if (mk) mk.addEventListener("click", function () {
        var r = {}; DB.teachers().forEach(function (t) { r[t.id] = { basic: t.salary || 0, allowance: Math.round((t.salary || 0) * 0.1 / 100) * 100, deduction: 0, paid: false, date: null }; });
        DB.data.salaries[k] = r; DB.save(); UI.toast("Salary sheet prepared."); App.rerender();
      });
      if (!rec) return;
      UI.$("#pr", el).addEventListener("click", function () { UI.openPrint("salary", { month: k }); });
      UI.$("#csv", el).addEventListener("click", function () { UI.csv("salary-" + k + ".csv", [["ID", "Name", "Designation", "Basic", "Allowance", "Deduction", "Net", "Paid on"]].concat(Object.keys(rec).map(function (id) { var t = DB.teacher(id) || {}, x = rec[id]; return [id, t.name, t.designation, x.basic, x.allowance, x.deduction, x.basic + x.allowance - x.deduction, x.date || ""]; }))); });
      var pa = UI.$("#payAll", el); if (pa) pa.addEventListener("click", function () { UI.confirm("Mark all unpaid salaries for " + monthName(k) + " as paid today?", "Mark paid").then(function (ok) { if (!ok) return; Object.keys(rec).forEach(function (id) { if (!rec[id].paid) { rec[id].paid = true; rec[id].date = DB.today(); } }); DB.save(); UI.toast("Salaries marked as paid."); App.rerender(); }); });
      el.addEventListener("click", function (e) {
        var b = e.target.closest("[data-sal]"); if (!b) return;
        var id = b.getAttribute("data-sal"), x = rec[id], t = DB.teacher(id);
        var m = UI.modal({
          title: t.name + " · " + monthName(k),
          body: '<form class="form cols-3" id="sf" novalidate>' + UI.field("Basic", '<input class="input" type="number" min="0" name="basic" value="' + x.basic + '">') + UI.field("Allowance", '<input class="input" type="number" min="0" name="allowance" value="' + x.allowance + '">') + UI.field("Deduction", '<input class="input" type="number" min="0" name="deduction" value="' + x.deduction + '">') +
            UI.field("Deduction note", '<input class="input" name="dnote" value="' + E(x.dnote || "") + '" placeholder="e.g. unpaid leave, advance">', { cls: "full" }) +
            '<label class="check full"><input type="checkbox" name="paid"' + (x.paid ? " checked" : "") + "> Paid</label></form>",
          foot: '<button class="btn" data-close>Cancel</button><button class="btn btn-p" id="ss">Save</button>'
        });
        UI.$("#ss", m.el).addEventListener("click", function () {
          var d = UI.formData(UI.$("#sf", m.el));
          x.basic = Math.max(0, +d.basic || 0); x.allowance = Math.max(0, +d.allowance || 0); x.deduction = Math.max(0, +d.deduction || 0); x.dnote = d.dnote;
          if (d.paid && !x.paid) x.date = DB.today(); if (!d.paid) x.date = null; x.paid = d.paid;
          DB.save(); m.close(); UI.toast("Saved."); App.rerender();
        });
      });
    }
  });
  function sheet(rec) {
    var ids = Object.keys(rec).sort(), tot = { b: 0, a: 0, d: 0 };
    return '<div class="table-wrap"><table class="t stack"><thead><tr><th>Teacher</th><th class="num">Basic</th><th class="num">Allowance</th><th class="num">Deduction</th><th class="num">Net pay</th><th>Status</th><th></th></tr></thead><tbody>' +
      ids.map(function (id) { var t = DB.teacher(id) || { name: id, designation: "" }, x = rec[id]; tot.b += x.basic; tot.a += x.allowance; tot.d += x.deduction; return '<tr><td class="lead"><div class="person">' + UI.avatar(t.name, t.photo) + "<div><b>" + E(t.name) + "</b><small>" + E(id) + " · " + E(t.designation) + '</small></div></div></td><td data-l="Basic" class="num">' + M(x.basic) + '</td><td data-l="Allowance" class="num">' + M(x.allowance) + '</td><td data-l="Deduction" class="num">' + (x.deduction ? M(x.deduction) : "—") + '</td><td data-l="Net pay" class="num"><b>' + M(x.basic + x.allowance - x.deduction) + '</b></td><td data-l="Status">' + (x.paid ? '<span class="badge good">Paid ' + (x.date ? DB.fmtDate(x.date) : "") + "</span>" : '<span class="badge warn">Unpaid</span>') + '</td><td class="right"><button class="btn btn-xs" data-sal="' + id + '">' + I("edit") + "Edit</button></td></tr>"; }).join("") +
      '</tbody><tfoot><tr><td>Total (' + ids.length + ')</td><td class="num">' + M(tot.b) + '</td><td class="num">' + M(tot.a) + '</td><td class="num">' + M(tot.d) + '</td><td class="num">' + M(tot.b + tot.a - tot.d) + "</td><td></td><td></td></tr></tfoot></table></div>";
  }

  /* ---------- fee structure ---------- */
  App.route("fee-structure", {
    title: "Fee Structure", roles: ["admin", "accountant"],
    render: function (el) {
      var c = DB.cfg(), heads = ["tuition", "admission", "session", "exam", "transport"], edit = App.can("admin");
      el.innerHTML = '<div class="page-head"><div><h2>Fee structure</h2><p>Fees per class, discounts and late fine. Changes apply to all invoices that are not yet paid.</p></div>' + (edit ? '<div class="actions"><button class="btn btn-p" id="sv">' + I("check") + "Save changes</button></div>" : "") + "</div>" +
        '<div class="card"><div class="card-h"><h3>Fees per class (৳)</h3><span class="small muted">Tuition is monthly. Session fee is charged in January (or the admission month), exam fee in ' + (DB.data.feeMonths.exam || []).map(function (m) { return DB.MON_FULL[m - 1]; }).join(" and ") + ".</span></div>" +
        '<div class="table-wrap"><table class="t" id="ft"><thead><tr><th>Class</th>' + heads.map(function (h) { return '<th class="num">' + E(DB.FEE_LABEL[h]) + "</th>"; }).join("") + '<th class="num">Yearly (approx.)</th></tr></thead><tbody>' +
        DB.classes().map(function (cl) { var f = DB.data.fees[cl.id]; return "<tr><td><b>" + E(cl.name) + "</b></td>" + heads.map(function (h) { return '<td class="num">' + (edit ? '<input class="mk-input" style="width:88px" type="number" min="0" step="50" data-c="' + cl.id + '" data-h="' + h + '" value="' + f[h] + '" aria-label="' + E(cl.name + " " + DB.FEE_LABEL[h]) + '">' : M(f[h])) + "</td>"; }).join("") + '<td class="num" data-y="' + cl.id + '">' + M(f.tuition * 12 + f.session + f.exam * (DB.data.feeMonths.exam || []).length) + "</td></tr>"; }).join("") + "</tbody></table></div></div>" +
        '<div class="grid g2"><div class="card"><div class="card-h"><h3>Discounts</h3><span class="small muted">Applied to the tuition fee</span></div><div class="card-b"><div class="form">' +
          DB.data.discounts.map(function (d) { var n = DB.students().filter(function (s) { return s.discount === d.id; }).length; return UI.field(E(d.name) + ' <span class="muted small">(' + n + " students)</span>", edit ? '<input class="input" type="number" min="0" max="100" data-disc="' + d.id + '" value="' + d.pct + '">' : "<b>" + d.pct + "%</b>", { hint: "Percent off tuition" }); }).join("") + "</div></div></div>" +
        '<div class="card"><div class="card-h"><h3>Due date and late fine</h3></div><div class="card-b"><div class="form cols-2">' +
          UI.field("Due day of month", edit ? '<input class="input" type="number" min="1" max="28" id="dd" value="' + c.feeDueDay + '">' : "<b>" + c.feeDueDay + "</b>") +
          UI.field("Late fine per month (৳)", edit ? '<input class="input" type="number" min="0" id="lf" value="' + c.lateFine + '">' : "<b>" + M(c.lateFine) + "</b>") +
          UI.field("Exam fee months", edit ? '<input class="input" id="em" value="' + (DB.data.feeMonths.exam || []).join(", ") + '">' : "", { hint: "Month numbers, e.g. 6, 11", cls: "full" }) +
        "</div></div></div></div>";
      if (!edit) return;
      UI.$("#ft", el).addEventListener("input", function (e) { var i = e.target; if (!i.dataset.c) return; var row = i.closest("tr"), v = {}; UI.$$("[data-h]", row).forEach(function (x) { v[x.dataset.h] = +x.value || 0; }); UI.$("[data-y]", row).textContent = M(v.tuition * 12 + v.session + v.exam * (DB.data.feeMonths.exam || []).length); });
      UI.$("#sv", el).addEventListener("click", function () {
        var bad = false;
        UI.$$("[data-c]", el).forEach(function (i) { var v = +i.value; if (i.value === "" || v < 0) { bad = true; i.classList.add("bad"); } else { i.classList.remove("bad"); DB.data.fees[i.dataset.c][i.dataset.h] = Math.round(v); } });
        UI.$$("[data-disc]", el).forEach(function (i) { var d = DB.data.discounts.filter(function (x) { return x.id === i.dataset.disc; })[0]; d.pct = Math.max(0, Math.min(100, +i.value || 0)); });
        var dd = Math.max(1, Math.min(28, +UI.$("#dd", el).value || 10)), lf = Math.max(0, +UI.$("#lf", el).value || 0);
        var em = UI.$("#em", el).value.split(/[^0-9]+/).map(Number).filter(function (n) { return n >= 1 && n <= 12; });
        DB.data.feeMonths.exam = em;
        DB.data.settings = Object.assign({}, DB.data.settings, { feeDueDay: dd, lateFine: lf });
        if (bad) { UI.toast("Some fees are not valid. Please check the red boxes.", "error"); return; }
        DB.save(); UI.toast("Fee structure saved."); App.rerender();
      });
    }
  });
})();
