/* Public website: header, footer, language toggle, and the live parts of each page (all read from config + db.js) */
(function () {
  "use strict";
  var c, html = document.documentElement;
  var E = function (s) { return s === null || s === undefined ? "" : String(s).replace(/[&<>"']/g, function (x) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[x]; }); };
  var I = function (n) { return '<svg class="i" aria-hidden="true"><use href="images/icons.svg#' + n + '"/></svg>'; };
  var bn = function () { return html.getAttribute("data-lang") === "bn"; };
  // both languages in the markup; CSS shows one
  var T = function (en, b) { return '<span class="l-en">' + en + '</span><span class="l-bn">' + (b || en) + "</span>"; };
  var TT = function (en, b) { return bn() ? (b || en) : en; };
  var N = function (x) { return DB.bnNum(String(x)); };
  var NN = function (x) { return T(String(x), N(x)); };
  var D8 = function (d) { return T(DB.fmtDate(d), DB.fmtDate(d, true)); };
  var M = function (n) { return T(DB.money(n), DB.money(n, true)); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var q = {}; location.search.slice(1).split("&").forEach(function (kv) { if (!kv) return; var p = kv.split("="); q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " ")); });
  var page = document.body.getAttribute("data-page");
  var waNum = "";
  var wa = function (text) { return "https://wa.me/" + waNum + (text ? "?text=" + encodeURIComponent(text) : ""); };
  var waShare = function (text) { return "https://wa.me/?text=" + encodeURIComponent(text); };

  var NAV = [
    ["index.html", "Home", "হোম"], ["about.html", "About", "আমাদের কথা"], ["academic.html", "Academic", "একাডেমিক"], ["admission.html", "Admission", "ভর্তি"],
    ["notices.html", "Notices", "নোটিশ"], ["results.html", "Results", "ফলাফল"], ["teachers.html", "Teachers", "শিক্ষকবৃন্দ"], ["gallery.html", "Gallery", "গ্যালারি"],
    ["events.html", "Events", "ইভেন্ট"], ["contact.html", "Contact", "যোগাযোগ"]
  ];

  function nameEn() { return c.institutionName; }
  function nameBn() { return c.institutionNameBn || c.institutionName; }

  /* ---------- shell ---------- */
  function shell() {
    var here = location.pathname.split("/").pop() || "index.html";
    var ticker = c.admissionOpen ? '<div class="ticker" role="region" aria-label="' + E(TT("Admission notice", "ভর্তি বিজ্ঞপ্তি")) + '"><div class="wrap"><span class="tag">' + T("Admission going on", "ভর্তি চলছে") + '</span><div class="track"><span class="move">' + T(E(c.admissionTicker), E(c.admissionTickerBn)) + '</span></div><a href="admission.html">' + T("Apply now →", "আবেদন করুন →") + "</a></div></div>" : "";
    var top = '<div class="top-strip"><div class="wrap"><div class="grp"><a href="tel:' + E(c.phone) + '">' + I("phone") + NN(c.phone) + '</a><a class="hide-sm" href="mailto:' + E(c.email) + '">' + I("mail") + E(c.email) + "</a></div>" +
      '<div class="grp"><span class="hide-sm">' + T("EIIN", "ইআইআইএন") + ": " + NN(c.eiin) + '</span><a href="portal/index.html">' + I("login") + T("Portal login", "পোর্টাল লগইন") + "</a></div></div></div>";
    var head = '<header class="site-h"><div class="wrap"><a class="brand" href="index.html"><img src="' + E(DB.logoSrc("")) + '" alt="" width="48" height="48"><span><b>' + T(E(nameEn()), E(nameBn())) + "</b><small>" + T(E(c.address), E(c.addressBn)) + "</small></span></a>" +
      '<nav class="nav" id="nav" aria-label="' + E(TT("Main menu", "প্রধান মেনু")) + '"><button class="menu-btn nav-close" type="button" id="navClose" aria-label="Close menu">' + I("close") + "</button>" +
      NAV.map(function (n) { return '<a href="' + n[0] + '"' + (here === n[0] ? ' aria-current="page"' : "") + ">" + T(n[1], n[2]) + "</a>"; }).join("") +
      '<a class="nav-extra" href="faq.html">' + T("FAQ", "সাধারণ প্রশ্ন") + '</a><a class="nav-extra" href="portal/index.html">' + T("Portal login", "পোর্টাল লগইন") + "</a></nav>" +
      '<div class="h-actions"><button class="lang-btn" type="button" id="langBtn" aria-label="Switch language">' + T("বাংলা", "English") + '</button><a class="btn btn-p btn-sm btn-login" href="portal/index.html" aria-label="Login">' + I("login") + "<span>" + T("Login", "লগইন") + '</span></a><button class="menu-btn" type="button" id="navBtn" aria-label="Open menu" aria-controls="nav" aria-expanded="false">' + I("menu") + "</button></div></div></header><div class=\"scrim\" id=\"scrim\"></div>";
    var hs = document.getElementById("site-header"); if (hs) hs.outerHTML = ticker + top + head;
    var ff = document.getElementById("site-footer");
    if (ff) ff.outerHTML = '<footer class="site-f"><div class="wrap"><div class="f-grid"><div><div class="f-brand"><img src="' + E(DB.logoSrc("")) + '" alt=""><div><b>' + T(E(nameEn()), E(nameBn())) + '</b><span class="small">' + T("Estd. " + E(c.established), "স্থাপিত " + N(c.established)) + " · EIIN " + NN(c.eiin) + "</span></div></div>" +
      "<p>" + T("A Class 1–10 " + (c.isMadrasa ? "madrasa" : "school") + " where children learn with care, discipline and good values.", "১ম থেকে ১০ম শ্রেণির একটি " + (c.isMadrasa ? "মাদ্রাসা" : "বিদ্যালয়") + ", যেখানে যত্ন, শৃঙ্খলা ও মূল্যবোধের সাথে শিশুরা শেখে।") + '</p><div class="social">' + (c.facebookUrl ? '<a href="' + E(c.facebookUrl) + '" target="_blank" rel="noopener" aria-label="Facebook">' + I("facebook") + "</a>" : "") + '<a class="wa-link" href="' + wa() + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + I("whatsapp") + '</a><a href="mailto:' + E(c.email) + '" aria-label="Email">' + I("mail") + "</a></div></div>" +
      "<div><h4>" + T("Quick links", "দ্রুত লিংক") + "</h4><ul>" + [["admission.html", "Admission", "ভর্তি"], ["results.html", "Check result", "ফলাফল দেখুন"], ["notices.html", "Notice board", "নোটিশ বোর্ড"], ["academic.html#routine", "Class routine", "ক্লাস রুটিন"], ["academic.html#calendar", "Academic calendar", "একাডেমিক ক্যালেন্ডার"], ["faq.html", "FAQ", "সাধারণ প্রশ্ন"]].map(function (l) { return '<li><a href="' + l[0] + '">' + T(l[1], l[2]) + "</a></li>"; }).join("") + "</ul></div>" +
      "<div><h4>" + T("For families", "অভিভাবকদের জন্য") + "</h4><ul>" + [["portal/index.html", "Student portal", "শিক্ষার্থী পোর্টাল"], ["portal/index.html", "Guardian portal", "অভিভাবক পোর্টাল"], ["portal/index.html", "Pay fees online", "অনলাইনে বেতন"], ["teachers.html", "Our teachers", "শিক্ষকবৃন্দ"], ["events.html", "Events", "ইভেন্ট"], ["gallery.html", "Photo gallery", "ছবি গ্যালারি"]].map(function (l) { return '<li><a href="' + l[0] + '">' + T(l[1], l[2]) + "</a></li>"; }).join("") + "</ul></div>" +
      '<div><h4>' + T("Contact", "যোগাযোগ") + '</h4><ul class="f-contact"><li>' + I("pin") + "<span>" + T(E(c.address), E(c.addressBn)) + "</span></li><li>" + I("phone") + '<span><a href="tel:' + E(c.phone) + '">' + NN(c.phone) + "</a>" + (c.phone2 ? '<br><a href="tel:' + E(c.phone2) + '">' + NN(c.phone2) + "</a>" : "") + "</span></li><li>" + I("mail") + '<a href="mailto:' + E(c.email) + '">' + E(c.email) + "</a></li><li>" + I("clock") + "<span>" + T("Sat–Thu, 8:00 AM – 2:00 PM", "শনি–বৃহস্পতি, সকাল ৮টা – দুপুর ২টা") + "</span></li></ul></div></div>" +
      '<div class="f-bottom"><span>© ' + NN(new Date().getFullYear()) + " " + T(E(nameEn()), E(nameBn())) + ". " + T("All rights reserved.", "সর্বস্বত্ব সংরক্ষিত।") + '</span><span>Designed &amp; Developed by <a href="' + E(c.developerUrl || "#") + '" target="_blank" rel="noopener">Yasin Arafat</a></span></div></div></footer>' +
      '<a class="wa" href="' + wa(TT("Assalamu alaikum, I would like to know about admission at ", "আসসালামু আলাইকুম, ভর্তি সম্পর্কে জানতে চাই: ") + TT(nameEn(), nameBn())) + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' + I("whatsapp") + '</a><button class="to-top" type="button" id="toTop" aria-label="Back to top">' + I("arrow-up") + "</button>";

    var nav = $("#nav"), scrim = $("#scrim"), nb = $("#navBtn");
    var close = function () { nav.classList.remove("open"); scrim.classList.remove("on"); nb.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; document.body.classList.remove("menu-open"); };
    nb.addEventListener("click", function () { nav.classList.add("open"); scrim.classList.add("on"); nb.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden"; document.body.classList.add("menu-open"); });
    $("#navClose").addEventListener("click", close); scrim.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    $("#langBtn").addEventListener("click", function () { setLang(bn() ? "en" : "bn"); if ($("select")) location.reload(); });
    var tt = $("#toTop"); window.addEventListener("scroll", function () { tt.classList.toggle("on", window.scrollY > 700); }, { passive: true }); tt.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }
  function setLang(l) { html.setAttribute("data-lang", l); html.lang = l === "bn" ? "bn" : "en"; localStorage.setItem("inst_site_lang", l); document.title = docTitle(); }
  function docTitle() { var base = document.body.getAttribute("data-title-" + (bn() ? "bn" : "en")) || ""; var n = bn() ? nameBn() : nameEn(); return base ? base + " | " + n : n + (bn() ? " | " + (c.isMadrasa ? "মাদ্রাসা" : "স্কুল") : " | Class 1–10 " + (c.isMadrasa ? "Madrasa" : "School")); }

  // fill [data-cfg] placeholders from settings
  function fillCfg() {
    $$("[data-cfg]").forEach(function (el) { var k = el.getAttribute("data-cfg"), v = c[k]; if (k === "name") el.innerHTML = T(E(nameEn()), E(nameBn())); else if (k === "address") el.innerHTML = T(E(c.address), E(c.addressBn)); else if (k === "head") el.innerHTML = T(c.headTitle, c.headTitleBn); else if (v !== undefined) el.innerHTML = /^[\d\s+()-]+$/.test(String(v)) ? NN(v) : E(v); });
    $$("[data-tel]").forEach(function (a) { a.href = "tel:" + c.phone; });
    $$("[data-wa]").forEach(function (a) { a.href = wa(a.getAttribute("data-wa")); a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-mail]").forEach(function (a) { a.href = "mailto:" + c.email; });
    $$("img[data-madrasa-src]").forEach(function (im) { if (c.isMadrasa) im.src = im.getAttribute("data-madrasa-src"); });
  }

  /* ---------- shared bits ---------- */
  function notices(limit, cat) {
    return DB.list("notices").filter(function (n) { return n.published && (!cat || n.category === cat); }).sort(function (a, b) { return (b.pinned - a.pinned) || (a.date < b.date ? 1 : -1); }).slice(0, limit || 999);
  }
  var CAT = { general: ["General", "সাধারণ"], academic: ["Academic", "একাডেমিক"], exam: ["Exam", "পরীক্ষা"], result: ["Result", "ফলাফল"], admission: ["Admission", "ভর্তি"], fees: ["Fees", "বেতন-ফি"], holiday: ["Holiday", "ছুটি"], event: ["Event", "অনুষ্ঠান"] };
  function nItem(n) {
    var d = DB.parse(n.date), cat = CAT[n.category] || [n.category, n.category];
    return '<li><a href="notices.html?id=' + E(n.id) + '"><span class="ndate"><b>' + NN(d.getDate()) + "</b><span>" + T(DB.MON[d.getMonth()], DB.MON_BN[d.getMonth()]) + "</span></span><span><h3>" + T(E(n.title), E(n.titleBn)) + "</h3><small>" + D8(n.date) + " · " + T(cat[0], cat[1]) + "</small></span>" + (n.pinned ? '<span class="chip pin">' + T("Important", "জরুরি") + "</span>" : '<span class="chip">' + T(cat[0], cat[1]) + "</span>") + "</a></li>";
  }
  function evCard(e) {
    var past = e.date < DB.today();
    return '<article class="card ev' + (past ? " past" : "") + '"><img src="' + E(e.image) + '" alt="" loading="lazy" width="800" height="500"><div class="card-b"><div class="when"><span>' + I("calendar") + D8(e.date) + "</span><span>" + I("clock") + T(E(e.time), N(E(e.time)).replace(/^(.+?)\s*(AM|PM)$/, function (m, t, ap) { return (ap == "AM" ? "সকাল " : "বিকাল ") + t; })) + "</span><span>" + I("pin") + T(E(e.place), E(e.placeBn)) + "</span></div><h3>" + T(E(e.title), E(e.titleBn)) + "</h3><p>" + T(E(e.text), E(e.textBn)) + "</p>" + (past ? "" : '<span class="chip" style="margin-top:12px">' + T("Upcoming", "আসন্ন") + "</span>") + "</div></article>";
  }
  function head() { return DB.teacher("T001") || DB.teachers()[0]; }
  function passRate() {
    var ex = DB.list("exams").filter(function (e) { return e.published && e.kind === "term" && DB.data.marks[e.id]; }).sort(function (a, b) { return a.end < b.end ? 1 : -1; })[0];
    if (!ex) return null; var n = 0, p = 0, ap = 0;
    DB.classes().forEach(function (cl) { DB.computeClass(ex.id, cl.id).rows.forEach(function (r) { if (r.complete) { n++; if (r.pass) p++; if (r.grade === "A+") ap++; } }); });
    return { ex: ex, pct: n ? Math.round(p * 1000 / n) / 10 : 0, aplus: ap };
  }

  /* ---------- pages ---------- */
  var PAGES = {};
  PAGES.home = function () {
    var st = DB.students().length, tc = DB.teachers().length, pr = passRate();
    $$("[data-stat]").forEach(function (el) { var k = el.getAttribute("data-stat"), v = k === "students" ? st : k === "teachers" ? tc : k === "years" ? new Date().getFullYear() - (+c.established || 2000) : k === "pass" ? (pr ? pr.pct + "%" : "—") : k === "aplus" ? (pr ? pr.aplus : "—") : k === "sections" ? DB.sections().length : ""; el.innerHTML = NN(v); });
    var nl = $("#homeNotices"); if (nl) nl.innerHTML = notices(5).map(nItem).join("");
    var ev = $("#homeEvents"); if (ev) { var up = DB.list("events").filter(function (e) { return e.date >= DB.today(); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }); var list = up.concat(DB.list("events").filter(function (e) { return e.date < DB.today(); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })).slice(0, 3); ev.innerHTML = list.map(evCard).join(""); }
    principal();
    resultForm($("#quickResult"), true);
  };
  function principal() {
    var box = $("#principal"); if (!box) return; var h = head();
    var full = box.hasAttribute("data-full");
    var en = ["Dear parents and students,", "Every child who walks through our gate is a trust placed in our hands. Our duty is not only to finish the syllabus, but to help each child become honest, curious and kind.", "Our teachers know their students by name. We keep classes small, take attendance every day and tell guardians early when a child needs more help. With the online portal, you can now see attendance, results, homework and fees from your phone.", "I invite you to visit us, talk to our teachers and see how our students learn. Together, we will build a bright future for them."];
    var bnT = ["প্রিয় অভিভাবক ও শিক্ষার্থীরা,", "আমাদের প্রতিষ্ঠানে আসা প্রতিটি শিশু আমাদের কাছে একটি আমানত। শুধু সিলেবাস শেষ করা নয়, প্রতিটি শিশুকে সৎ, কৌতূহলী ও সহানুভূতিশীল মানুষ হিসেবে গড়ে তোলাই আমাদের দায়িত্ব।", "আমাদের শিক্ষকরা প্রত্যেক শিক্ষার্থীকে নামে চেনেন। আমরা প্রতিদিন হাজিরা নিই এবং কোনো শিক্ষার্থীর বাড়তি সাহায্য দরকার হলে দ্রুত অভিভাবককে জানাই। অনলাইন পোর্টালের মাধ্যমে এখন মোবাইল থেকেই উপস্থিতি, ফলাফল, বাড়ির কাজ ও বেতনের তথ্য দেখা যায়।", "আপনাদের আমন্ত্রণ জানাই, আসুন, শিক্ষকদের সাথে কথা বলুন এবং দেখুন আমাদের শিক্ষার্থীরা কীভাবে শেখে। একসাথে আমরা তাদের উজ্জ্বল ভবিষ্যৎ গড়ব।"];
    if (c.isMadrasa) { en[0] = "Assalamu alaikum, dear guardians and students,"; bnT[0] = "আসসালামু আলাইকুম, প্রিয় অভিভাবক ও শিক্ষার্থীরা,"; en[1] += " Alongside general education, we nurture love for the Quran, sound Islamic knowledge and good akhlaq."; bnT[1] += " সাধারণ শিক্ষার পাশাপাশি আমরা কুরআনের প্রতি ভালোবাসা, বিশুদ্ধ দ্বীনি জ্ঞান ও উত্তম আখলাক গড়ে তুলি।"; }
    var paras = full ? en.map(function (p, i) { return "<p>" + T(p, bnT[i]) + "</p>"; }).join("") : "<p>" + T(en[1], bnT[1]) + "</p><p>" + T(en[2], bnT[2]) + "</p>";
    box.innerHTML = '<img src="' + (c.isMadrasa ? "images/principal-madrasa.jpg" : "images/principal.jpg") + '" alt="' + E(h.name) + '" loading="lazy" width="560" height="700"><div><span class="kicker">' + T("Message from the " + c.headTitle, c.headTitleBn + "-এর বাণী") + "</span><blockquote>" + paras + "</blockquote><cite><b>" + T(E(h.name), E(h.nameBn)) + "</b>" + T(c.headTitle, c.headTitleBn) + ", " + T(E(nameEn()), E(nameBn())) + "<br><span class=\"muted\">" + E(h.qualification) + "</span></cite>" + (full ? "" : '<a class="btn btn-o btn-sm mt" href="about.html#message">' + T("Read the full message", "পুরো বাণী পড়ুন") + "</a>") + "</div>";
  }

  PAGES.about = function () {
    principal();
    var gb = $("#governing"); if (gb) {
      var h = head();
      var rows = [["Md. Abdul Kader", "মোঃ আব্দুল কাদের", "President", "সভাপতি", "Guardian member (elected)", "অভিভাবক সদস্য (নির্বাচিত)"], [h.name, h.nameBn, "Member secretary", "সদস্য সচিব", c.headTitle, c.headTitleBn], ["Rahima Khatun", "রহিমা খাতুন", "Member", "সদস্য", "Female guardian member", "সংরক্ষিত মহিলা অভিভাবক সদস্য"], ["Md. Shafiul Alam", "মোঃ শফিউল আলম", "Member", "সদস্য", "Guardian member", "অভিভাবক সদস্য"], ["Abul Hossain", "আবুল হোসেন", "Member", "সদস্য", "Guardian member", "অভিভাবক সদস্য"], [(DB.teacher("T003") || {}).name, (DB.teacher("T003") || {}).nameBn, "Member", "সদস্য", "Teacher representative", "শিক্ষক প্রতিনিধি"], [(DB.teacher("T008") || {}).name, (DB.teacher("T008") || {}).nameBn, "Member", "সদস্য", "Teacher representative", "শিক্ষক প্রতিনিধি"], ["Dr. Nazrul Islam", "ডা. নজরুল ইসলাম", "Member", "সদস্য", "Donor member", "দাতা সদস্য"]];
      gb.innerHTML = rows.map(function (r, i) { return "<tr><td>" + NN(i + 1) + "</td><td><b>" + T(E(r[0]), E(r[1])) + "</b></td><td>" + T(r[2], r[3]) + "</td><td>" + T(E(r[4]), E(r[5])) + "</td></tr>"; }).join("");
    }
    $$("[data-stat]").forEach(function (el) { var k = el.getAttribute("data-stat"); el.innerHTML = NN(k === "students" ? DB.students().length : k === "teachers" ? DB.teachers().length : k === "sections" ? DB.sections().length : k === "years" ? new Date().getFullYear() - (+c.established || 2000) : ""); });
  };

  PAGES.academic = function () {
    // classes table
    var ct = $("#classTable"); if (ct) ct.innerHTML = DB.classes().map(function (cl) { var secs = DB.sections(cl.id), n = DB.students({ classId: cl.id }).length, num = cl.num; return "<tr><td><b>" + T(E(cl.name), E(cl.nameBn)) + "</b></td><td>" + NN(secs.length) + " (" + secs.map(function (s) { return E(s.name); }).join(", ") + ')</td><td class="num">' + NN(n) + "</td><td>" + NN(DB.subjects(cl.id).length) + "</td><td>" + T(num <= 2 ? "8:00–11:15" : num <= 5 ? "8:00–12:15" : "8:00–1:00 PM", num <= 2 ? "৮:০০–১১:১৫" : num <= 5 ? "৮:০০–১২:১৫" : "৮:০০–১:০০") + "</td></tr>"; }).join("");
    // subjects by class
    var tabs = $("#subjTabs"), box = $("#subjBox");
    if (tabs) {
      tabs.innerHTML = DB.classes().map(function (cl, i) { return '<button type="button" data-c="' + cl.id + '" class="' + (i === 5 ? "on" : "") + '">' + T(E(cl.name.replace("Class ", "")), E(cl.nameBn.replace(" শ্রেণি", ""))) + "</button>"; }).join("");
      var show = function (cid) { box.innerHTML = DB.subjects(cid).map(function (s) { return "<div>" + I("book") + "<span><b>" + T(E(s.name), E(s.nameBn)) + "</b><small>" + T("Full marks " + s.full + " · Pass " + s.pass, "পূর্ণমান " + N(s.full) + " · পাস " + N(s.pass)) + "</small></span></div>"; }).join(""); };
      tabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; $$("button", tabs).forEach(function (x) { x.classList.toggle("on", x === b); }); show(b.dataset.c); });
      show("c6");
    }
    // routine
    var rs = $("#rtSec"), rb = $("#rtBox");
    if (rs) {
      rs.innerHTML = DB.sections().map(function (s) { return '<option value="' + s.id + '">' + E(TT(DB.secLabel(s.id), DB.secLabel(s.id, true))) + "</option>"; }).join("");
      rs.value = "c6A";
      var full = { Sat: ["Saturday", "শনিবার"], Sun: ["Sunday", "রবিবার"], Mon: ["Monday", "সোমবার"], Tue: ["Tuesday", "মঙ্গলবার"], Wed: ["Wednesday", "বুধবার"], Thu: ["Thursday", "বৃহস্পতিবার"] };
      var draw = function () {
        var r = DB.data.routine[rs.value] || {}, per = DB.data.periods, br = DB.data.breakAfter, n = +rs.value.slice(1, -1), np = n <= 2 ? 4 : n <= 5 ? 5 : 6;
        rb.innerHTML = '<table class="tb rt"><thead><tr><th>' + T("Day", "বার") + "</th>" + per.slice(0, np).map(function (p, i) { return (i === br ? '<th class="brk">' + T("Break", "বিরতি") + "</th>" : "") + "<th>" + NN(i + 1) + "<small>" + NN(p[0] + "–" + p[1]) + "</small></th>"; }).join("") + "</tr></thead><tbody>" +
          (DB.data.routineDays || []).map(function (d) { return "<tr><td><b>" + T(full[d][0], full[d][1]) + "</b></td>" + per.slice(0, np).map(function (_, i) { var x = (r[d] || [])[i], sub = x && DB.subject(x.s), t = x && DB.teacher(x.t); return (i === br ? '<td class="brk"></td>' : "") + "<td>" + (sub ? "<b>" + T(E(sub.name), E(sub.nameBn)) + "</b><small>" + T(E(t ? t.name : ""), E(t ? t.nameBn : "")) + "</small>" : '<span class="muted">' + T("Library", "লাইব্রেরি") + "</span>") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
      };
      rs.addEventListener("change", draw); draw();
    }
    // calendar: exams + holidays
    var cal = $("#calBox");
    if (cal) {
      var items = DB.data.holidays.map(function (h) { return { from: h.from, to: h.to, t: h.title, tb: h.titleBn, k: ["Holiday", "ছুটি"] }; }).concat(DB.list("exams").map(function (e) { return { from: e.start, to: e.end, t: e.name, tb: e.nameBn, k: ["Exam", "পরীক্ষা"] }; })).concat(DB.list("events").map(function (e) { return { from: e.date, to: e.date, t: e.title, tb: e.titleBn, k: ["Event", "অনুষ্ঠান"] }; }));
      var hk = {}; items.forEach(function (x) { if (x.k[0] === "Holiday") hk[x.from] = x; });
      items = items.filter(function (x) { if (x.k[0] !== "Event" || !hk[x.from]) return true; var h = hk[x.from]; return h.t.split(" ")[0] !== x.t.split(" ")[0] && x.t.indexOf(h.t) < 0; });
      items.sort(function (a, b) { return a.from < b.from ? -1 : a.from > b.from ? 1 : (a.k[0] === "Holiday" ? -1 : 1); });
      cal.innerHTML = items.map(function (x) { return "<tr><td>" + D8(x.from) + (x.to !== x.from ? " – " + D8(x.to) : "") + "</td><td><b>" + T(E(x.t), E(x.tb)) + '</b></td><td><span class="chip' + (x.k[0] === "Holiday" ? " pin" : "") + '">' + T(x.k[0], x.k[1]) + "</span></td></tr>"; }).join("");
    }
    var sy = $("#sylBox"); if (sy) sy.innerHTML = DB.classes().map(function (cl) { return '<div class="dl"><span><b>' + T(E(cl.name) + " syllabus " + DB.currentSession().id, E(cl.nameBn) + "র সিলেবাস " + N(DB.currentSession().id)) + '</b><br><span class="muted small">' + T(DB.subjects(cl.id).length + " subjects · half-yearly and annual exam", N(DB.subjects(cl.id).length) + "টি বিষয় · অর্ধবার্ষিক ও বার্ষিক পরীক্ষা") + '</span></span><a class="btn btn-o btn-sm" href="syllabus.html?class=' + cl.id + '">' + I("download") + T("Download", "ডাউনলোড") + "</a></div>"; }).join("");
  };

  PAGES.syllabus = function () {
    var cl = DB.cls(q.class) || DB.cls("c6"), box = $("#syl");
    var subs = DB.subjects(cl.id), exs = DB.list("exams").filter(function (e) { return e.kind === "term"; });
    $("#sylTitle").innerHTML = T(E(cl.name) + " syllabus " + DB.currentSession().id, E(cl.nameBn) + "র সিলেবাস " + N(DB.currentSession().id));
    box.innerHTML = '<div class="tw"><table class="tb"><thead><tr><th>' + T("Subject", "বিষয়") + "</th><th>" + T("Full marks", "পূর্ণমান") + "</th><th>" + T("Pass marks", "পাস নম্বর") + "</th><th>" + T("Half-yearly exam", "অর্ধবার্ষিক পরীক্ষা") + "</th><th>" + T("Annual exam", "বার্ষিক পরীক্ষা") + "</th></tr></thead><tbody>" +
      subs.map(function (s) { return "<tr><td><b>" + T(E(s.name), E(s.nameBn)) + "</b></td><td>" + NN(s.full) + "</td><td>" + NN(s.pass) + "</td><td>" + T("Chapters 1–6", "১ম–৬ষ্ঠ অধ্যায়") + "</td><td>" + T("Full book", "সম্পূর্ণ বই") + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<p class="muted mt">' + T("Textbooks are those prescribed by the national curriculum board for the session. Exam dates: ", "জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড নির্ধারিত পাঠ্যবই অনুসরণ করা হবে। পরীক্ষার তারিখ: ") + exs.map(function (e) { return T(E(e.name), E(e.nameBn)) + " (" + D8(e.start) + ")"; }).join("; ") + ".</p>";
  };

  PAGES.admission = function () {
    var rel = $("#aRel"); if (rel) rel.innerHTML = [["Islam", "ইসলাম"], ["Hinduism", "হিন্দু"], ["Buddhism", "বৌদ্ধ"], ["Christianity", "খ্রিস্টান"], ["Other", "অন্যান্য"]].map(function (r) { return '<option value="' + r[0] + '">' + TT(r[0], r[1]) + "</option>"; }).join("");
    var ft = $("#feeTable"); if (ft) ft.innerHTML = DB.classes().map(function (cl) { var f = DB.data.fees[cl.id]; return "<tr><td><b>" + T(E(cl.name), E(cl.nameBn)) + '</b></td><td class="num">' + M(f.admission) + '</td><td class="num">' + M(f.session) + '</td><td class="num">' + M(f.tuition) + '</td><td class="num">' + M(f.exam) + "</td></tr>"; }).join("");
    $$("[data-fine]").forEach(function (el) { el.innerHTML = M(c.lateFine); });
    var form = $("#admForm"); if (!form) return;
    var sel = $("#aClass"); sel.innerHTML = '<option value="">' + E(TT("Select class", "শ্রেণি নির্বাচন করুন")) + "</option>" + DB.classes().filter(function (x) { return x.num <= 9; }).map(function (cl) { return '<option value="' + cl.id + '">' + E(TT(cl.name, cl.nameBn)) + "</option>"; }).join("");
    if (!c.admissionOpen) { form.innerHTML = '<div class="note">' + I("info") + "<div>" + T("Online admission is closed right now. Please contact the office.", "অনলাইন ভর্তি এখন বন্ধ। অফিসে যোগাযোগ করুন।") + "</div></div>"; return; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, first = null;
      $$(".field", form).forEach(function (f) { f.classList.remove("err"); });
      $$("[required]", form).forEach(function (el) { var v = el.value.trim(), bad = !v || (el.name === "guardianPhone" && !/^(\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ""))) || (el.type === "checkbox" && !el.checked); if (bad) { ok = false; el.closest(".field").classList.add("err"); if (!first) first = el; } });
      if (!ok) { first.focus(); return; }
      var d = {}; $$("input, select, textarea", form).forEach(function (el) { if (el.name) d[el.name] = el.type === "checkbox" ? el.checked : el.value.trim(); });
      var ny = String(+DB.currentSession().id + 1), n = DB.list("admissions").length + 1, id;
      do { id = "APP-" + ny + "-" + DB.pad(n++, 4); } while (DB.get("admissions", id));
      DB.add("admissions", { id: id, date: DB.today(), classId: d.classId, session: ny, name: d.name, nameBn: d.nameBn, gender: d.gender, dob: d.dob, blood: d.blood, religion: d.religion, father: d.father, mother: d.mother, guardianPhone: d.guardianPhone.replace(/[\s-]/g, ""), address: d.address, prevSchool: d.prevSchool, birthReg: d.birthReg, status: "pending", source: "website" });
      var msg = TT("Admission application " + id + "\nStudent: " + d.name + "\nClass: " + DB.clsLabel(d.classId) + "\nGuardian phone: " + d.guardianPhone, "ভর্তির আবেদন " + id + "\nশিক্ষার্থী: " + d.name + "\nশ্রেণি: " + DB.clsLabel(d.classId, true) + "\nঅভিভাবকের ফোন: " + d.guardianPhone);
      $("#admBox").innerHTML = '<div class="success-box"><div class="big">' + I("check") + "</div><h2>" + T("Application received", "আবেদন গ্রহণ করা হয়েছে") + "</h2><p>" + T("Keep this application number. The office will call you within 2 working days.", "আবেদন নম্বরটি সংরক্ষণ করুন। ২ কর্মদিবসের মধ্যে অফিস থেকে আপনাকে ফোন করা হবে।") + '</p><div class="appno">' + E(id) + '</div><p class="muted">' + T("Next step: bring the birth registration certificate, two passport-size photos and the last report card to the office for the admission exam.", "পরবর্তী ধাপ: ভর্তি পরীক্ষার জন্য জন্ম নিবন্ধন সনদ, দুই কপি পাসপোর্ট সাইজের ছবি ও সর্বশেষ রিপোর্ট কার্ড নিয়ে অফিসে আসুন।") + '</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn btn-p wa-link" href="' + wa(msg) + '" target="_blank" rel="noopener">' + I("whatsapp") + T("Also send on WhatsApp", "হোয়াটসঅ্যাপেও পাঠান") + '</a><button class="btn btn-o" type="button" onclick="window.print()">' + I("print") + T("Print", "প্রিন্ট") + "</button></div></div>";
      $("#admBox").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  PAGES.notices = function () {
    var box = $("#noticeBox"), chips = $("#noticeCats");
    if (q.id) {
      var n = DB.get("notices", q.id);
      if (!n || !n.published) { box.innerHTML = '<div class="empty">' + T("This notice was not found.", "নোটিশটি পাওয়া যায়নি।") + '<p><a href="notices.html">' + T("All notices", "সব নোটিশ") + "</a></p></div>"; chips.remove(); return; }
      chips.remove();
      var cat = CAT[n.category] || [n.category, n.category];
      box.innerHTML = '<article class="card"><div class="card-b" style="padding:30px"><p><a href="notices.html">← ' + T("All notices", "সব নোটিশ") + '</a></p><span class="chip">' + T(cat[0], cat[1]) + "</span>" + (n.pinned ? ' <span class="chip pin">' + T("Important", "জরুরি") + "</span>" : "") + '<h2 style="margin:12px 0 6px;font-size:26px">' + T(E(n.title), E(n.titleBn)) + '</h2><p class="muted">' + T("Published on ", "প্রকাশের তারিখ: ") + D8(n.date) + '</p><div style="white-space:pre-line;font-size:17px;color:var(--ink)">' + T(E(n.body), E(n.bodyBn || n.body)) + '</div><p class="mt muted">' + T("By order,", "আদেশক্রমে,") + "<br><b>" + T(c.headTitle, c.headTitleBn) + "</b><br>" + T(E(nameEn()), E(nameBn())) + '</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-o btn-sm no-print" onclick="window.print()">' + I("print") + T("Print", "প্রিন্ট") + '</button><a class="btn btn-o btn-sm no-print" href="' + waShare(TT(n.title, n.titleBn) + " - " + location.href) + '" target="_blank" rel="noopener">' + I("whatsapp") + T("Share", "শেয়ার") + "</a></div></div></article>";
      document.body.setAttribute("data-title-en", n.title); document.body.setAttribute("data-title-bn", n.titleBn || n.title); document.title = docTitle();
      return;
    }
    var cur = q.cat || "";
    chips.innerHTML = '<button type="button" data-cat="" class="' + (cur ? "" : "on") + '">' + T("All", "সব") + "</button>" + Object.keys(CAT).filter(function (k) { return notices().some(function (n) { return n.category === k; }); }).map(function (k) { return '<button type="button" data-cat="' + k + '" class="' + (cur === k ? "on" : "") + '">' + T(CAT[k][0], CAT[k][1]) + "</button>"; }).join("");
    var draw = function () { var l = notices(0, cur); box.innerHTML = l.length ? '<div class="card"><ul class="nlist">' + l.map(nItem).join("") + "</ul></div>" : '<div class="empty">' + T("No notices in this category.", "এই বিভাগে কোনো নোটিশ নেই।") + "</div>"; };
    chips.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; cur = b.dataset.cat; $$("button", chips).forEach(function (x) { x.classList.toggle("on", x === b); }); history.replaceState(null, "", cur ? "?cat=" + cur : "notices.html"); draw(); });
    draw();
  };

  function resultForm(form, quick) {
    if (!form) return;
    var exams = DB.list("exams").filter(function (e) { return e.published && DB.data.marks[e.id]; }).sort(function (a, b) { return a.end < b.end ? 1 : -1; });
    var es = $("[name=exam]", form), cs = $("[name=class]", form), ss = $("[name=section]", form);
    if (es) es.innerHTML = exams.length ? exams.map(function (e) { return '<option value="' + e.id + '">' + E(TT(e.name, e.nameBn)) + "</option>"; }).join("") : '<option value="">' + E(TT("No result published yet", "এখনো কোনো ফলাফল প্রকাশিত হয়নি")) + "</option>";
    cs.innerHTML = '<option value="">' + E(TT("Class", "শ্রেণি")) + "</option>" + DB.classes().map(function (cl) { return '<option value="' + cl.id + '">' + E(TT(cl.name, cl.nameBn)) + "</option>"; }).join("");
    var fillSec = function () { if (!ss) return; ss.innerHTML = '<option value="">' + E(TT("Any section", "যেকোনো শাখা")) + "</option>" + (cs.value ? DB.sections(cs.value).map(function (s) { return '<option value="' + s.id + '">' + E(TT("Section ", "শাখা ") + s.name) + "</option>"; }).join("") : ""); };
    cs.addEventListener("change", fillSec); fillSec();
    $("[name=roll]", form).placeholder = TT("Roll no.", "রোল নম্বর");
    if (quick) { form.addEventListener("submit", function (e) { e.preventDefault(); if (!cs.value || !$("[name=roll]", form).value) { form.querySelector(cs.value ? "[name=roll]" : "[name=class]").focus(); return; } location.href = "results.html?class=" + cs.value + "&roll=" + encodeURIComponent($("[name=roll]", form).value) + "&exam=" + (exams[0] ? exams[0].id : ""); }); return; }
    if (q.class) { cs.value = q.class; fillSec(); }
    if (q.roll) $("[name=roll]", form).value = q.roll;
    if (q.exam && es) es.value = q.exam;
    if (q.section && ss) ss.value = q.section;
    form.addEventListener("submit", function (e) { e.preventDefault(); show(); });
    if (q.class && q.roll) show();
    function show() {
      var out = $("#resBox"), roll = $("[name=roll]", form).value.trim().replace(/[০-৯]/g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); });
      $$(".field", form).forEach(function (f) { f.classList.remove("err"); });
      if (!cs.value) { cs.closest(".field").classList.add("err"); return; }
      if (!/^\d+$/.test(roll)) { $("[name=roll]", form).closest(".field").classList.add("err"); return; }
      var r = DB.publicResult(es.value, cs.value, roll, ss.value);
      if (r.error) { out.innerHTML = '<div class="note bad">' + I("alert") + "<div>" + (r.error === "not_published" ? T("This result has not been published yet.", "এই ফলাফল এখনো প্রকাশিত হয়নি।") : T("No student found with this class and roll. Check the roll number and section.", "এই শ্রেণি ও রোলে কোনো শিক্ষার্থী পাওয়া যায়নি। রোল নম্বর ও শাখা আবার দেখুন।")) + "</div></div>"; return; }
      if (r.matches.length > 1) { out.innerHTML = '<div class="note">' + I("info") + "<div>" + T("This roll is in more than one section. Tap your section:", "এই রোল একাধিক শাখায় আছে। আপনার শাখা বেছে নিন:") + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' + r.matches.map(function (m) { return '<button type="button" class="btn btn-o btn-sm" data-sec="' + m.student.sectionId + '">' + T("Section ", "শাখা ") + E(DB.get("sections", m.student.sectionId) ? DB.get("sections", m.student.sectionId).name : "") + " · " + T(E(m.student.name), E(m.student.nameBn)) + "</button>"; }).join("") + "</div></div></div>"; $$("[data-sec]", out).forEach(function (b) { b.addEventListener("click", function () { ss.value = b.getAttribute("data-sec"); show(); }); }); return; }
      var x = r.matches[0], s = x.student, ex = DB.exam(es.value);
      out.innerHTML = '<div class="card res-card"><div class="res-top"><dl><dt>' + T("Name", "নাম") + "</dt><dd>" + T(E(s.name), E(s.nameBn)) + "</dd><dt>" + T("Class", "শ্রেণি") + "</dt><dd>" + T(E(DB.secLabel(s.sectionId)), E(DB.secLabel(s.sectionId, true))) + "</dd><dt>" + T("Roll", "রোল") + "</dt><dd>" + NN(s.roll) + "</dd><dt>" + T("Exam", "পরীক্ষা") + "</dt><dd>" + T(E(ex.name), E(ex.nameBn)) + "</dd>" + (x.complete ? "<dt>" + T("Position", "মেধাক্রম") + "</dt><dd>" + T(x.posSection + " in section · " + x.posClass + " in class", "শাখায় " + N(x.posSection) + " · শ্রেণিতে " + N(x.posClass)) + "</dd>" : "") + "</dl>" +
        '<div class="gpa' + (x.pass ? "" : " fail") + '"><span>' + T("GPA", "জিপিএ") + "</span><b>" + (x.complete ? NN(x.pass ? x.gpa.toFixed(2) : "0.00") : "—") + "</b><span>" + (x.complete ? (x.pass ? T("Passed · Grade ", "উত্তীর্ণ · গ্রেড ") + E(x.grade) : T("Failed", "অকৃতকার্য")) : T("Incomplete", "অসম্পূর্ণ")) + "</span></div></div>" +
        '<div class="tw"><table class="tb"><thead><tr><th>' + T("Subject", "বিষয়") + '</th><th class="num">' + T("Marks", "প্রাপ্ত নম্বর") + "</th><th>" + T("Grade", "গ্রেড") + '</th><th class="num">' + T("Grade point", "গ্রেড পয়েন্ট") + "</th></tr></thead><tbody>" +
        x.lines.map(function (l) { return "<tr><td>" + T(E(l.subject.name), E(l.subject.nameBn)) + '</td><td class="num">' + (l.absent ? T("Absent", "অনুপস্থিত") : l.mark === null ? "—" : NN(l.mark)) + '</td><td><span class="gr' + (l.fail ? " f" : l.grade === "A+" ? " ap" : "") + '">' + E(l.grade || "—") + '</span></td><td class="num">' + (l.gp === null ? "—" : NN(l.gp.toFixed(2))) + "</td></tr>"; }).join("") +
        '</tbody></table></div><div class="card-b" style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line)"><span class="muted">' + T("Total ", "মোট ") + NN(x.total) + "/" + NN(x.full) + '</span><span class="no-print" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-o btn-sm" type="button" onclick="window.print()">' + I("print") + T("Print", "প্রিন্ট") + '</button><a class="btn btn-p btn-sm" href="portal/index.html">' + I("login") + T("Full report card in the portal", "পোর্টালে পূর্ণ রিপোর্ট কার্ড") + "</a></span></div></div>";
      out.scrollIntoView({ behavior: "smooth", block: "nearest" });
      history.replaceState(null, "", "results.html?exam=" + es.value + "&class=" + cs.value + "&roll=" + roll + (ss.value ? "&section=" + ss.value : ""));
    }
  }
  PAGES.results = function () { resultForm($("#resForm"), false); };

  PAGES.teachers = function () {
    var box = $("#tchBox"); if (!box) return;
    box.innerHTML = DB.teachers().map(function (t, i) { return '<article class="card tch"><img src="' + E(t.photo || "images/teacher-" + DB.pad(i + 1) + ".jpg") + '" alt="' + E(t.name) + '" loading="lazy" width="480" height="504"><div class="card-b"><h3>' + T(E(t.name), E(t.nameBn)) + '</h3><div class="d">' + T(E(t.designation), E(t.designationBn)) + '</div><div class="s">' + T(E(t.subject), E(t.subjectBn)) + " · " + E(t.qualification) + "</div></div></article>"; }).join("");
    $$("[data-stat]").forEach(function (el) { el.innerHTML = NN(DB.teachers().length); });
  };

  var ALBUMS = [
    ["campus", "Campus", "ক্যাম্পাস", ["Main building and school field", "Library reading room", "Science laboratory", "Computer lab"], ["মূল ভবন ও স্কুল মাঠ", "লাইব্রেরি পাঠকক্ষ", "বিজ্ঞানাগার", "কম্পিউটার ল্যাব"]],
    ["sports", "Sports day", "ক্রীড়া প্রতিযোগিতা", ["100 metre race, Class 8 girls", "March past by the four houses", "Sack race for Class 2", "Prize giving ceremony"], ["১০০ মিটার দৌড়, ৮ম শ্রেণি (মেয়ে)", "চার হাউসের মার্চ পাস্ট", "২য় শ্রেণির বস্তা দৌড়", "পুরস্কার বিতরণী"]],
    ["culture", "Culture & national days", "সংস্কৃতি ও জাতীয় দিবস", ["Prabhat pheri on 21 February", "Victory Day parade", "Annual cultural programme", "Art competition"], ["২১ ফেব্রুয়ারির প্রভাতফেরি", "বিজয় দিবসের কুচকাওয়াজ", "বার্ষিক সাংস্কৃতিক অনুষ্ঠান", "চিত্রাঙ্কন প্রতিযোগিতা"]],
    ["classroom", "Classroom", "শ্রেণিকক্ষ", ["Class 3 Bangla reading", "Group work in Class 7", "Science practical, Class 9", "New book day"], ["৩য় শ্রেণির বাংলা পাঠ", "৭ম শ্রেণির দলগত কাজ", "৯ম শ্রেণির বিজ্ঞান ব্যবহারিক", "বই উৎসব"]]
  ];
  PAGES.gallery = function () {
    var tabs = $("#albums"), grid = $("#galGrid"), list = [], cur = q.album || "";
    tabs.innerHTML = '<button type="button" data-a="" class="' + (cur ? "" : "on") + '">' + T("All photos", "সব ছবি") + "</button>" + ALBUMS.map(function (a) { return '<button type="button" data-a="' + a[0] + '" class="' + (cur === a[0] ? "on" : "") + '">' + T(a[1], a[2]) + "</button>"; }).join("");
    var draw = function () {
      list = []; ALBUMS.forEach(function (a) { if (!cur || cur === a[0]) a[3].forEach(function (cap, i) { list.push({ src: "images/gallery/" + a[0] + "-" + (i + 1) + ".jpg", en: cap, bn: a[4][i] }); }); });
      grid.innerHTML = list.map(function (p, i) { return '<button type="button" data-i="' + i + '" aria-label="' + E(TT(p.en, p.bn)) + '"><img src="' + p.src + '" alt="' + E(p.en) + '" loading="lazy" width="600" height="600"></button>'; }).join("");
    };
    tabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; cur = b.dataset.a; $$("button", tabs).forEach(function (x) { x.classList.toggle("on", x === b); }); draw(); });
    draw();
    var lb = $("#lb"), img = $("img", lb), cap = $("figcaption", lb), at = 0, last;
    var open = function (i) { at = (i + list.length) % list.length; img.src = list[at].src; img.alt = list[at].en; cap.innerHTML = T(E(list[at].en), E(list[at].bn)) + ' <span class="muted">· ' + NN(at + 1) + "/" + NN(list.length) + "</span>"; lb.classList.add("open"); document.body.style.overflow = "hidden"; $(".x", lb).focus(); };
    var close = function () { lb.classList.remove("open"); document.body.style.overflow = ""; if (last) last.focus(); };
    grid.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { last = b; open(+b.dataset.i); } });
    $(".x", lb).addEventListener("click", close); $(".pv", lb).addEventListener("click", function () { open(at - 1); }); $(".nx", lb).addEventListener("click", function () { open(at + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) { if (!lb.classList.contains("open")) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") open(at - 1); if (e.key === "ArrowRight") open(at + 1); });
    var sx = 0; lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true }); lb.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) open(at + (dx < 0 ? 1 : -1)); });
  };

  PAGES.events = function () {
    var all = DB.list("events"), up = all.filter(function (e) { return e.date >= DB.today(); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }), past = all.filter(function (e) { return e.date < DB.today(); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    $("#evUp").innerHTML = up.length ? up.map(evCard).join("") : '<div class="empty">' + T("No upcoming events right now.", "এই মুহূর্তে কোনো আসন্ন অনুষ্ঠান নেই।") + "</div>";
    $("#evPast").innerHTML = past.map(evCard).join("");
  };

  PAGES.contact = function () {
    var mp = $("#mapBox"); if (mp && c.mapQuery) mp.innerHTML = '<iframe class="map" title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=' + encodeURIComponent(c.mapQuery) + '&output=embed"></iframe>';
    var f = $("#contactForm"); if (!f) return;
    if (!waNum) {
      var sb = $("[type=submit]", f); if (sb) sb.innerHTML = I("mail") + T("Send message", "মেসেজ পাঠান");
      var dn = $("#cfDone div"); if (dn) dn.innerHTML = T("Your email app opened with the message. Press send there. You can also call the office.", "আপনার মেসেজসহ ইমেইল অ্যাপ খোলা হয়েছে। সেখানে সেন্ড চাপুন। চাইলে অফিসে ফোনও করতে পারেন।");
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var ok = true;
      $$(".field", f).forEach(function (x) { x.classList.remove("err"); });
      $$("[required]", f).forEach(function (el) { if (!el.value.trim() || (el.name === "phone" && !/^(\+?88)?01[3-9]\d{8}$/.test(el.value.replace(/[\s-]/g, "")))) { ok = false; el.closest(".field").classList.add("err"); } });
      if (!ok) { $(".field.err .input", f).focus(); return; }
      var d = {}; $$("input, select, textarea", f).forEach(function (el) { d[el.name] = el.value.trim(); });
      var cmsg = TT("Name: ", "নাম: ") + d.name + "\n" + TT("Phone: ", "ফোন: ") + d.phone + "\n" + TT("Subject: ", "বিষয়: ") + d.topic + "\n\n" + d.message; if (waNum) window.open(wa(cmsg), "_blank", "noopener"); else location.href = "mailto:" + c.email + "?subject=" + encodeURIComponent(d.topic || "Enquiry") + "&body=" + encodeURIComponent(cmsg);
      $("#cfDone").hidden = false; f.reset();
    });
  };

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    c = DB.cfg(); DB.applyTheme();
    waNum = (function () { var n = String(c.whatsapp || c.phone || "").replace(/\D/g, ""); if (n.indexOf("0") === 0) n = "88" + n; return /^8801\d{9}$/.test(n) ? n : ""; })();
    html.classList.toggle("no-wa", !waNum);
    var saved = localStorage.getItem("inst_site_lang");
    html.setAttribute("data-lang", saved || "en"); html.lang = saved === "bn" ? "bn" : "en";
    shell(); fillCfg();
    if (PAGES[page]) { try { PAGES[page](); } catch (e) { console.error(e); } }
    document.title = docTitle();
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -40px 0px" }); $$(".reveal").forEach(function (el) { io.observe(el); }); } else $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  });
})();
