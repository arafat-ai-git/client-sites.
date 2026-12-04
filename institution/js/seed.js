/*
 * First-run data for the institution. Builds a full academic year:
 * classes, sections, subjects, teachers, ~500 students, fees and payments,
 * attendance, two exams with marks, notices, events, routine, question bank.
 * The generator is deterministic, so every browser starts with the same records.
 * When the data moves to Supabase this file becomes a one-time import script.
 */
(function () {
  "use strict";

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var R = rng(20260101);
  var rnd = function (a, b) { return Math.floor(R() * (b - a + 1)) + a; };
  var pick = function (arr) { return arr[Math.floor(R() * arr.length)]; };
  var chance = function (p) { return R() < p; };
  var pad = function (n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; };
  var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var bn = function (x) { return String(x).replace(/[0-9]/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };
  var gauss = function () { var u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  var BOYS = [["Arif","আরিফ"],["Tanvir","তানভীর"],["Rakib","রাকিব"],["Sakib","সাকিব"],["Nayeem","নাঈম"],["Fahim","ফাহিম"],["Rafi","রাফি"],["Imran","ইমরান"],["Sabbir","সাব্বির"],["Shihab","শিহাব"],["Tamim","তামিম"],["Mahin","মাহিন"],["Ayan","আয়ান"],["Rayhan","রায়হান"],["Zubair","জুবায়ের"],["Siam","সিয়াম"],["Hasib","হাসিব"],["Nafis","নাফিস"],["Arman","আরমান"],["Junaid","জুনায়েদ"],["Abrar","আবরার"],["Mahir","মাহির"],["Rifat","রিফাত"],["Sajid","সাজিদ"],["Towhid","তৌহিদ"],["Abir","আবির"],["Ehsan","এহসান"],["Fardin","ফারদিন"],["Tahsin","তাহসিন"],["Raihan","রাইহান"],["Mushfiq","মুশফিক"],["Shafin","শাফিন"]];
  var GIRLS = [["Nusrat","নুসরাত"],["Tasnim","তাসনিম"],["Sadia","সাদিয়া"],["Fariha","ফারিহা"],["Anika","আনিকা"],["Raisa","রাইসা"],["Tahmina","তাহমিনা"],["Sumaiya","সুমাইয়া"],["Lamia","লামিয়া"],["Nabila","নাবিলা"],["Mim","মীম"],["Jannat","জান্নাত"],["Afrin","আফরিন"],["Sanjida","সানজিদা"],["Maliha","মালিহা"],["Ishrat","ইশরাত"],["Tanha","তানহা"],["Samia","সামিয়া"],["Nowshin","নওশীন"],["Rumana","রুমানা"],["Fatema","ফাতেমা"],["Ayesha","আয়েশা"],["Mariam","মরিয়ম"],["Humaira","হুমায়রা"],["Zarin","জারিন"],["Tasfia","তাসফিয়া"],["Ritu","ঋতু"],["Orin","ওরিন"]];
  var SUR = [["Hossain","হোসেন"],["Rahman","রহমান"],["Ahmed","আহমেদ"],["Islam","ইসলাম"],["Khan","খান"],["Chowdhury","চৌধুরী"],["Uddin","উদ্দিন"],["Karim","করিম"],["Haque","হক"],["Alam","আলম"],["Sarker","সরকার"],["Talukder","তালুকদার"],["Bhuiyan","ভূঁইয়া"],["Molla","মোল্লা"],["Sheikh","শেখ"],["Mahmud","মাহমুদ"]];
  var GSUR = [["Akter","আক্তার"],["Sultana","সুলতানা"],["Islam","ইসলাম"],["Rahman","রহমান"],["Khatun","খাতুন"],["Jahan","জাহান"],["Haque","হক"],["Chowdhury","চৌধুরী"]];
  var HB = [["Arnob","অর্নব"],["Shuvo","শুভ"],["Pritom","প্রীতম"],["Sourav","সৌরভ"],["Dipto","দীপ্ত"]];
  var HG = [["Priya","প্রিয়া"],["Ananya","অনন্যা"],["Puja","পূজা"],["Mou","মৌ"],["Tithi","তিথি"]];
  var HS = [["Das","দাস"],["Saha","সাহা"],["Ghosh","ঘোষ"],["Paul","পাল"],["Roy","রায়"]];
  var FATHER = [["Abdul Karim","আব্দুল করিম"],["Mizanur Rahman","মিজানুর রহমান"],["Shahidul Islam","শহিদুল ইসলাম"],["Abul Kalam","আবুল কালাম"],["Jahangir Alam","জাহাঙ্গীর আলম"],["Nazrul Islam","নজরুল ইসলাম"],["Rafiqul Islam","রফিকুল ইসলাম"],["Delwar Hossain","দেলোয়ার হোসেন"],["Mosharraf Hossain","মোশাররফ হোসেন"],["Anisur Rahman","আনিসুর রহমান"],["Habibur Rahman","হাবিবুর রহমান"],["Golam Mostafa","গোলাম মোস্তফা"],["Alamgir Kabir","আলমগীর কবির"],["Saiful Islam","সাইফুল ইসলাম"],["Kamal Uddin","কামাল উদ্দিন"],["Monirul Haque","মনিরুল হক"],["Shamsul Alam","শামসুল আলম"],["Aminul Islam","আমিনুল ইসলাম"]];
  var MOTHER = [["Rokeya Begum","রোকেয়া বেগম"],["Shahnaz Parvin","শাহনাজ পারভীন"],["Nasima Akter","নাসিমা আক্তার"],["Rina Begum","রিনা বেগম"],["Salma Khatun","সালমা খাতুন"],["Hasina Akter","হাসিনা আক্তার"],["Morium Begum","মরিয়ম বেগম"],["Nazma Akter","নাজমা আক্তার"],["Rehana Parvin","রেহানা পারভীন"],["Shirin Akter","শিরিন আক্তার"],["Kulsum Begum","কুলসুম বেগম"],["Farida Yasmin","ফরিদা ইয়াসমিন"],["Jesmin Nahar","জেসমিন নাহার"],["Lovely Akter","লাভলী আক্তার"]];
  var HFATHER = [["Gopal Chandra Das","গোপাল চন্দ্র দাস"],["Ratan Kumar Saha","রতন কুমার সাহা"],["Swapan Ghosh","স্বপন ঘোষ"]];
  var HMOTHER = [["Mitali Rani Das","মিতালী রানী দাস"],["Shikha Saha","শিখা সাহা"],["Rina Ghosh","রিনা ঘোষ"]];
  var AREAS = [["College Road","কলেজ রোড"],["Station Road","স্টেশন রোড"],["Hospital Road","হাসপাতাল রোড"],["Bazar Road","বাজার রোড"],["Masjid Road","মসজিদ রোড"],["School Para","স্কুল পাড়া"],["Uttar Para","উত্তর পাড়া"],["Dakshin Para","দক্ষিণ পাড়া"],["Paschim Para","পশ্চিম পাড়া"],["Notun Bazar","নতুন বাজার"]];
  var BLOOD = ["A+","A+","B+","B+","B+","O+","O+","O+","AB+","A-","O-","B-"];

  var CLASS_NAMES = [["One","প্রথম"],["Two","দ্বিতীয়"],["Three","তৃতীয়"],["Four","চতুর্থ"],["Five","পঞ্চম"],["Six","ষষ্ঠ"],["Seven","সপ্তম"],["Eight","অষ্টম"],["Nine","নবম"],["Ten","দশম"]];

  // [code, English, Bangla, area] ; area links a subject to teachers
  var SUBJ = {
    school: {
      a: [["ban","Bangla","বাংলা","bn"],["eng","English","ইংরেজি","en"],["math","Mathematics","গণিত","math"],["rel","Religion & Moral Education","ধর্ম ও নৈতিক শিক্ষা","rel"]],
      b: [["ban","Bangla","বাংলা","bn"],["eng","English","ইংরেজি","en"],["math","Mathematics","গণিত","math"],["bgs","Bangladesh & Global Studies","বাংলাদেশ ও বিশ্বপরিচয়","soc"],["sci","Primary Science","প্রাথমিক বিজ্ঞান","sci"],["rel","Religion & Moral Education","ধর্ম ও নৈতিক শিক্ষা","rel"]],
      c: [["ban","Bangla","বাংলা","bn"],["eng","English","ইংরেজি","en"],["math","Mathematics","গণিত","math"],["sci","Science","বিজ্ঞান","sci"],["hss","History & Social Science","ইতিহাস ও সামাজিক বিজ্ঞান","soc"],["dt","Digital Technology","ডিজিটাল প্রযুক্তি","ict"],["ll","Life & Livelihood","জীবন ও জীবিকা","ll"],["wb","Wellbeing","স্বাস্থ্য সুরক্ষা","pe"],["rel","Religion","ধর্ম শিক্ষা","rel"],["art","Arts & Culture","শিল্প ও সংস্কৃতি","art"]],
      d: [["ban","Bangla","বাংলা","bn"],["eng","English","ইংরেজি","en"],["math","Mathematics","গণিত","math"],["phy","Physics","পদার্থবিজ্ঞান","phy"],["chem","Chemistry","রসায়ন","chem"],["bio","Biology","জীববিজ্ঞান","bio"],["bgs","Bangladesh & Global Studies","বাংলাদেশ ও বিশ্বপরিচয়","soc"],["ict","ICT","তথ্য ও যোগাযোগ প্রযুক্তি","ict"],["rel","Religion & Moral Education","ধর্ম ও নৈতিক শিক্ষা","rel"]]
    },
    madrasa: {
      a: [["quran","Quran Majid & Tajweed","কুরআন মজিদ ও তাজভীদ","quran"],["arb","Arabic","আরবি","arb"],["ban","Bangla","বাংলা","bn"],["eng","English","ইংরেজি","en"],["math","Mathematics","গণিত","math"]],
      b: [["quran","Quran Majid & Tajweed","কুরআন মজিদ ও তাজভীদ","quran"],["arb","Arabic","আরবি","arb"],["fiqh","Aqaid & Fiqh","আকাইদ ও ফিকহ","fiqh"],["ban","Bangla","বাংলা","bn"],["eng","English","ইংরেজি","en"],["math","Mathematics","গণিত","math"],["bgs","Bangladesh & Global Studies","বাংলাদেশ ও বিশ্বপরিচয়","soc"],["sci","Science","বিজ্ঞান","sci"]],
      c: [["quran","Quran Majid & Tajweed","কুরআন মজিদ ও তাজভীদ","quran"],["hadith","Hadith Sharif","হাদিস শরিফ","hadith"],["arb1","Arabic 1st Paper","আরবি ১ম পত্র","arb"],["arb2","Arabic 2nd Paper","আরবি ২য় পত্র","arb"],["fiqh","Aqaid & Fiqh","আকাইদ ও ফিকহ","fiqh"],["ban","Bangla","বাংলা","bn"],["eng","English","ইংরেজি","en"],["math","Mathematics","গণিত","math"],["sci","Science","বিজ্ঞান","sci"],["bgs","Bangladesh & Global Studies","বাংলাদেশ ও বিশ্বপরিচয়","soc"]],
      d: [["quran","Quran Majid & Tajweed","কুরআন মজিদ ও তাজভীদ","quran"],["hadith","Hadith Sharif","হাদিস শরিফ","hadith"],["arb1","Arabic 1st Paper","আরবি ১ম পত্র","arb"],["arb2","Arabic 2nd Paper","আরবি ২য় পত্র","arb"],["fiqh","Aqaid & Fiqh","আকাইদ ও ফিকহ","fiqh"],["ban","Bangla","বাংলা","bn"],["eng","English","ইংরেজি","en"],["math","Mathematics","গণিত","math"],["bgs","Bangladesh & Global Studies","বাংলাদেশ ও বিশ্বপরিচয়","soc"],["ict","ICT","তথ্য ও যোগাযোগ প্রযুক্তি","ict"]]
    }
  };
  function band(n) { return n <= 2 ? "a" : n <= 5 ? "b" : n <= 8 ? "c" : "d"; }

  // [name, nameBn, designation, designationBn, subject label, subjectBn, areas, level(p = primary, s = secondary, x = both), qualification, gender]
  var TEACHERS = {
    school: [
      ["Md. Nurul Islam","মোঃ নুরুল ইসলাম","Headmaster","প্রধান শিক্ষক","Mathematics","গণিত",["math"],"s","M.Sc. (Mathematics), B.Ed.","m"],
      ["Shahana Parvin","শাহানা পারভীন","Assistant Headmaster","সহকারী প্রধান শিক্ষক","English","ইংরেজি",["en"],"s","M.A. (English), B.Ed.","f"],
      ["Md. Kamrul Hasan","মোঃ কামরুল হাসান","Senior Teacher","সিনিয়র শিক্ষক","Physics","পদার্থবিজ্ঞান",["phy","sci"],"s","M.Sc. (Physics), B.Ed.","m"],
      ["Rokeya Sultana","রোকেয়া সুলতানা","Senior Teacher","সিনিয়র শিক্ষক","Bangla","বাংলা",["bn"],"s","M.A. (Bangla), B.Ed.","f"],
      ["Md. Zahidul Islam","মোঃ জাহিদুল ইসলাম","Senior Teacher","সিনিয়র শিক্ষক","Chemistry","রসায়ন",["chem","sci"],"s","M.Sc. (Chemistry), B.Ed.","m"],
      ["Farzana Akter","ফারজানা আক্তার","Assistant Teacher","সহকারী শিক্ষক","Biology","জীববিজ্ঞান",["bio","sci"],"s","M.Sc. (Botany), B.Ed.","f"],
      ["Md. Mizanur Rahman","মোঃ মিজানুর রহমান","Assistant Teacher","সহকারী শিক্ষক","Mathematics","গণিত",["math"],"s","B.Sc. (Hons), M.Sc.","m"],
      ["Nasrin Jahan","নাসরিন জাহান","Assistant Teacher","সহকারী শিক্ষক","English","ইংরেজি",["en"],"s","B.A. (Hons), M.A. (English)","f"],
      ["Md. Saiful Alam","মোঃ সাইফুল আলম","Assistant Teacher","সহকারী শিক্ষক","ICT","তথ্য ও যোগাযোগ প্রযুক্তি",["ict"],"s","B.Sc. in CSE","m"],
      ["Subrata Kumar Das","সুব্রত কুমার দাস","Assistant Teacher","সহকারী শিক্ষক","Science","বিজ্ঞান",["sci","phy"],"s","M.Sc. (Physics)","m"],
      ["Taslima Begum","তাসলিমা বেগম","Assistant Teacher","সহকারী শিক্ষক","Bangla","বাংলা",["bn"],"s","M.A. (Bangla), B.Ed.","f"],
      ["Md. Abu Taher","মোঃ আবু তাহের","Assistant Teacher","সহকারী শিক্ষক","Islam & Moral Education","ইসলাম ও নৈতিক শিক্ষা",["rel"],"x","Kamil (Hadith), B.A.","m"],
      ["Moushumi Saha","মৌসুমী সাহা","Assistant Teacher","সহকারী শিক্ষক","Arts & Culture","শিল্প ও সংস্কৃতি",["art"],"x","B.F.A., M.F.A.","f"],
      ["Md. Rashedul Karim","মোঃ রাশেদুল করিম","Assistant Teacher","সহকারী শিক্ষক","Social Science","সমাজবিজ্ঞান",["soc"],"s","M.S.S. (Political Science)","m"],
      ["Sharmin Sultana","শারমিন সুলতানা","Assistant Teacher","সহকারী শিক্ষক","Mathematics","গণিত",["math"],"s","M.Sc. (Mathematics)","f"],
      ["Md. Habibur Rahman","মোঃ হাবিবুর রহমান","Assistant Teacher","সহকারী শিক্ষক","Physical Education","শারীরিক শিক্ষা",["pe","ll"],"x","B.P.Ed., M.P.Ed.","m"],
      ["Jesmin Ara","জেসমিন আরা","Assistant Teacher (Primary)","সহকারী শিক্ষক (প্রাথমিক)","Bangla","বাংলা",["bn","soc"],"p","B.A., C-in-Ed","f"],
      ["Md. Anwar Hossain","মোঃ আনোয়ার হোসেন","Assistant Teacher (Primary)","সহকারী শিক্ষক (প্রাথমিক)","Mathematics","গণিত",["math","sci"],"p","B.Sc., C-in-Ed","m"],
      ["Kohinoor Akter","কোহিনূর আক্তার","Assistant Teacher (Primary)","সহকারী শিক্ষক (প্রাথমিক)","English","ইংরেজি",["en","rel"],"p","B.A. (Hons) English","f"],
      ["Md. Shafiqul Islam","মোঃ শফিকুল ইসলাম","Assistant Teacher","সহকারী শিক্ষক","Life & Livelihood","জীবন ও জীবিকা",["ll","ict"],"s","B.Sc. (Agriculture)","m"]
    ],
    madrasa: [
      ["Moulana Md. Abdur Rahim","মাওলানা মোঃ আব্দুর রহিম","Super","সুপার","Hadith","হাদিস",["hadith"],"s","Kamil (Hadith), M.A.","m"],
      ["Moulana Md. Nurul Amin","মাওলানা মোঃ নুরুল আমিন","Assistant Super","সহকারী সুপার","Arabic","আরবি",["arb"],"s","Kamil (Tafsir), M.A. (Arabic)","m"],
      ["Hafez Md. Shamsul Haque","হাফেজ মোঃ শামসুল হক","Senior Teacher","সিনিয়র শিক্ষক","Quran & Tajweed","কুরআন ও তাজভীদ",["quran"],"s","Hafez, Kamil (Tafsir)","m"],
      ["Moulana Md. Ruhul Amin","মাওলানা মোঃ রুহুল আমিন","Senior Teacher","সিনিয়র শিক্ষক","Hadith","হাদিস",["hadith","fiqh"],"s","Kamil (Hadith)","m"],
      ["Mufti Md. Abdullah Al Mamun","মুফতি মোঃ আব্দুল্লাহ আল মামুন","Senior Teacher","সিনিয়র শিক্ষক","Fiqh","ফিকহ",["fiqh"],"s","Kamil (Fiqh), Iftaa","m"],
      ["Moulana Md. Jashim Uddin","মাওলানা মোঃ জসিম উদ্দিন","Assistant Teacher","সহকারী শিক্ষক","Arabic","আরবি",["arb"],"s","Kamil (Adab)","m"],
      ["Md. Kamrul Hasan","মোঃ কামরুল হাসান","Assistant Teacher","সহকারী শিক্ষক","Mathematics","গণিত",["math"],"s","M.Sc. (Mathematics), B.Ed.","m"],
      ["Rokeya Sultana","রোকেয়া সুলতানা","Assistant Teacher","সহকারী শিক্ষক","Bangla","বাংলা",["bn"],"s","M.A. (Bangla), B.Ed.","f"],
      ["Farzana Akter","ফারজানা আক্তার","Assistant Teacher","সহকারী শিক্ষক","Science","বিজ্ঞান",["sci"],"s","M.Sc. (Botany)","f"],
      ["Nasrin Jahan","নাসরিন জাহান","Assistant Teacher","সহকারী শিক্ষক","English","ইংরেজি",["en"],"s","M.A. (English)","f"],
      ["Md. Saiful Alam","মোঃ সাইফুল আলম","Assistant Teacher","সহকারী শিক্ষক","ICT","তথ্য ও যোগাযোগ প্রযুক্তি",["ict"],"s","B.Sc. in CSE","m"],
      ["Md. Rashedul Karim","মোঃ রাশেদুল করিম","Assistant Teacher","সহকারী শিক্ষক","Social Science","সমাজবিজ্ঞান",["soc"],"s","M.S.S.","m"],
      ["Taslima Begum","তাসলিমা বেগম","Assistant Teacher","সহকারী শিক্ষক","Bangla","বাংলা",["bn"],"s","M.A. (Bangla)","f"],
      ["Sharmin Sultana","শারমিন সুলতানা","Assistant Teacher","সহকারী শিক্ষক","Mathematics","গণিত",["math","sci"],"s","M.Sc. (Mathematics)","f"],
      ["Hafeza Ayesha Siddika","হাফেজা আয়েশা সিদ্দিকা","Ebtedayi Teacher","ইবতেদায়ি শিক্ষক","Quran & Tajweed","কুরআন ও তাজভীদ",["quran","fiqh"],"p","Hafeza, Fazil","f"],
      ["Md. Mizanur Rahman","মোঃ মিজানুর রহমান","Assistant Teacher","সহকারী শিক্ষক","English","ইংরেজি",["en"],"s","B.A. (Hons) English","m"],
      ["Jesmin Ara","জেসমিন আরা","Ebtedayi Teacher","ইবতেদায়ি শিক্ষক","Bangla","বাংলা",["bn","soc"],"p","B.A., C-in-Ed","f"],
      ["Md. Anwar Hossain","মোঃ আনোয়ার হোসেন","Ebtedayi Teacher","ইবতেদায়ি শিক্ষক","Mathematics","গণিত",["math","sci"],"p","B.Sc., C-in-Ed","m"],
      ["Moulana Md. Habibur Rahman","মাওলানা মোঃ হাবিবুর রহমান","Ebtedayi Teacher","ইবতেদায়ি শিক্ষক","Arabic","আরবি",["arb","fiqh","quran"],"p","Fazil, B.A.","m"],
      ["Kohinoor Akter","কোহিনূর আক্তার","Ebtedayi Teacher","ইবতেদায়ি শিক্ষক","English","ইংরেজি",["en"],"p","B.A. (Hons) English","f"]
    ]
  };

  function holidays(y) {
    // Public holidays and vacations used for the academic calendar and school-day counts.
    return [
      [y + "-01-01", y + "-01-01", "New Year's Book Day", "নববর্ষ ও বই উৎসব"],
      [y + "-02-21", y + "-02-21", "International Mother Language Day", "আন্তর্জাতিক মাতৃভাষা দিবস"],
      [y + "-03-17", y + "-03-17", "Birthday of the Father of the Nation", "জাতির পিতার জন্মদিন"],
      [y + "-03-15", y + "-03-31", "Ramadan and Eid-ul-Fitr vacation", "রমজান ও ঈদুল ফিতরের ছুটি"],
      [y + "-03-26", y + "-03-26", "Independence Day", "স্বাধীনতা দিবস"],
      [y + "-04-14", y + "-04-14", "Pohela Boishakh", "পহেলা বৈশাখ"],
      [y + "-05-01", y + "-05-01", "May Day", "মে দিবস"],
      [y + "-05-24", y + "-06-04", "Eid-ul-Adha vacation", "ঈদুল আজহার ছুটি"],
      [y + "-08-05", y + "-08-05", "July Mass Uprising Day", "জুলাই গণঅভ্যুত্থান দিবস"],
      [y + "-09-04", y + "-09-04", "Eid-e-Miladunnabi", "ঈদে মিলাদুন্নবী"],
      [y + "-10-18", y + "-10-22", "Durga Puja vacation", "দুর্গাপূজার ছুটি"],
      [y + "-12-16", y + "-12-16", "Victory Day", "বিজয় দিবস"],
      [y + "-12-25", y + "-12-31", "Winter vacation", "শীতকালীন ছুটি"]
    ];
  }

  function generate(cfg, today) {
    R = rng(20260101);
    var type = cfg.type === "madrasa" ? "madrasa" : "school";
    var Y = today.getFullYear();
    var todayIso = iso(today);
    var hol = holidays(Y);
    var isHoliday = function (d) { var s = iso(d); for (var i = 0; i < hol.length; i++) if (s >= hol[i][0] && s <= hol[i][1]) return true; return false; };
    var weekend = cfg.weekend || [5];
    var isSchoolDay = function (d) { return weekend.indexOf(d.getDay()) < 0 && !isHoliday(d); };
    var feeMul = type === "madrasa" ? 0.7 : 1;
    var r50 = function (n) { return Math.round(n * feeMul / 50) * 50; };

    var D = {
      v: 1, seededOn: todayIso, type: type, settings: {},
      sessions: [{ id: String(Y), name: String(Y), start: Y + "-01-01", end: Y + "-12-31", current: true }, { id: String(Y - 1), name: String(Y - 1), start: (Y - 1) + "-01-01", end: (Y - 1) + "-12-31", current: false, closed: true }],
      holidays: hol.map(function (h, i) { return { id: "H" + (i + 1), from: h[0], to: h[1], title: h[2], titleBn: h[3] }; }),
      classes: [], sections: [], subjects: [], teachers: [], students: [], users: [],
      fees: {}, payments: [], attendance: {}, staffAttendance: {}, leaves: [],
      exams: [], marks: {}, notices: [], events: [], admissions: [], transactions: [], salaries: {},
      periods: [["08:00","08:45"],["08:45","09:30"],["09:30","10:15"],["10:45","11:30"],["11:30","12:15"],["12:15","13:00"]],
      breakAfter: 3, openingBalance: 185000, routine: {}, examRoutine: [], qbank: [], homework: [], sms: [], seq: {}
    };

    // Classes, sections, fees
    for (var n = 1; n <= 10; n++) {
      var cid = "c" + n;
      D.classes.push({ id: cid, num: n, name: "Class " + CLASS_NAMES[n - 1][0], nameBn: CLASS_NAMES[n - 1][1] + " শ্রেণি" });
      D.fees[cid] = {
        tuition: r50(n <= 2 ? 700 : n <= 5 ? 800 : n <= 8 ? 1000 : 1200),
        admission: r50(n <= 5 ? 3000 : 4000),
        session: r50(n <= 5 ? 1500 : n <= 8 ? 2000 : 2500),
        exam: r50(n <= 5 ? 300 : n <= 8 ? 400 : 500),
        transport: r50(800)
      };
    }
    D.feeMonths = { session: [1], exam: [6, 11] };
    D.discounts = [
      { id: "sibling", name: "Sibling discount", nameBn: "ভাই-বোন ছাড়", pct: 10 },
      { id: "scholarship", name: "Merit scholarship", nameBn: "মেধা বৃত্তি", pct: 50 },
      { id: "poor", name: "Poor fund (free studentship)", nameBn: "দরিদ্র তহবিল (ফ্রি)", pct: 100 }
    ];

    // Teachers
    TEACHERS[type].forEach(function (t, i) {
      var id = "T" + pad(i + 1, 3);
      D.teachers.push({
        id: id, name: t[0], nameBn: t[1], designation: t[2], designationBn: t[3], subject: t[4], subjectBn: t[5],
        areas: t[6], level: t[7], qualification: t[8], gender: t[9],
        phone: "01" + pick(["7", "8", "9", "5", "3"]) + pad(rnd(10000000, 99999999), 8),
        email: t[0].toLowerCase().replace(/^(md\.|moulana|hafez|hafeza|mufti)\s+/g, "").replace(/md\.\s*/g, "").replace(/[^a-z ]/g, "").trim().split(/\s+/).join(".") + "@" + (cfg.email || "info@school.edu.bd").split("@")[1],
        joined: (Y - rnd(1, 24)) + "-" + pad(rnd(1, 12)) + "-01",
        blood: pick(BLOOD), salary: i === 0 ? 32000 : i === 1 ? 26000 : i < 5 ? 21000 : t[7] === "p" ? 12500 : 15000 + rnd(0, 6) * 500,
        photo: "images/teacher-" + pad(i + 1) + ".jpg", password: "teacher123", status: "active"
      });
    });
    var teacherFor = function (area, n, offset) {
      var lvl = n <= 5 ? "p" : "s";
      var c = D.teachers.filter(function (t) { return t.areas.indexOf(area) >= 0 && (t.level === lvl || t.level === "x"); });
      if (!c.length) c = D.teachers.filter(function (t) { return t.areas.indexOf(area) >= 0; });
      if (!c.length) c = D.teachers.filter(function (t) { return t.level === lvl; });
      return c[(offset || 0) % c.length].id;
    };

    // Sections and subjects
    D.classes.forEach(function (c) {
      ["A", "B"].forEach(function (s, si) {
        D.sections.push({ id: c.id + s, classId: c.id, name: s, room: String(100 * Math.ceil(c.num / 4) + c.num * 2 + si), teacherId: null });
      });
      SUBJ[type][band(c.num)].forEach(function (s, si) {
        D.subjects.push({ id: c.id + "-" + s[0], classId: c.id, code: s[0], name: s[1], nameBn: s[2], area: s[3], full: 100, pass: 33, order: si, teacherId: teacherFor(s[3], c.num, c.num) });
      });
    });
    // class teachers
    var used = {};
    D.sections.forEach(function (sec, i) {
      var n = +sec.classId.slice(1), lvl = n <= 5 ? "p" : "s";
      var c = D.teachers.filter(function (t) { return (t.level === lvl || t.level === "x") && !used[t.id] && t.id !== "T001"; });
      if (!c.length) c = D.teachers.filter(function (t) { return !used[t.id] && t.id !== "T001"; });
      if (c.length) { sec.teacherId = c[i % c.length].id; used[sec.teacherId] = 1; }
    });

    // Students
    var seq = 0, guardians = [];
    var muslimOnly = type === "madrasa";
    D.sections.forEach(function (sec) {
      var n = +sec.classId.slice(1), count = rnd(23, 27), list = [];
      for (var k = 0; k < count; k++) {
        var hindu = !muslimOnly && chance(0.08), girl = chance(0.48);
        var first = hindu ? pick(girl ? HG : HB) : pick(girl ? GIRLS : BOYS);
        var sur = hindu ? pick(HS) : pick(girl ? (chance(0.5) ? GSUR : SUR) : SUR);
        var fa = hindu ? pick(HFATHER) : pick(FATHER), mo = hindu ? pick(HMOTHER) : pick(MOTHER);
        var sibling = null;
        if (guardians.length > 30 && chance(0.07)) {
          var g = guardians[rnd(0, guardians.length - 1)];
          if (g.n !== n && !g.hindu === !hindu) sibling = g;
        }
        var area = sibling ? sibling.area : pick(AREAS), house = rnd(2, 180), ward = rnd(1, 9);
        var admY = Math.max(Y - (n - 1) - (n === 1 ? 0 : 0), Y - rnd(0, n - 1));
        if (n === 1) admY = Y;
        if (n > 1 && chance(0.06)) admY = Y; // newly admitted this year
        var st = {
          id: "", name: first[0] + " " + sur[0], nameBn: first[1] + " " + sur[1], gender: girl ? "F" : "M",
          religion: hindu ? "Hinduism" : "Islam",
          classId: sec.classId, sectionId: sec.id, roll: 0,
          dob: (Y - n - 5 - (chance(0.3) ? 1 : 0)) + "-" + pad(rnd(1, 12)) + "-" + pad(rnd(1, 28)),
          blood: pick(BLOOD),
          father: sibling ? sibling.father : "Md. " + fa[0], fatherBn: sibling ? sibling.fatherBn : "মোঃ " + fa[1],
          mother: sibling ? sibling.mother : mo[0], motherBn: sibling ? sibling.motherBn : mo[1],
          guardianName: "", guardianRelation: "Father",
          guardianPhone: sibling ? sibling.phone : "01" + pick(["7", "7", "8", "9", "1", "5", "3"]) + pad(rnd(10000000, 99999999), 8),
          address: sibling ? sibling.address : "House " + house + ", " + area[0] + ", Ward No. " + ward + ", Sadar",
          addressBn: sibling ? sibling.addressBn : bn("বাসা " + house + ", " + area[1] + ", ওয়ার্ড নং " + ward + ", সদর"),
          admissionDate: admY + "-01-" + pad(rnd(2, 15)),
          transport: chance(0.1), discount: null, photo: null, status: "active",
          ability: Math.max(28, Math.min(96, 64 + gauss() * 15)), absentRate: Math.max(0.01, Math.min(0.2, 0.05 + gauss() * 0.035)),
          payHabit: R()
        };
        if (hindu) { st.father = fa[0]; st.fatherBn = fa[1]; if (sibling) { st.father = sibling.father; st.fatherBn = sibling.fatherBn; } }
        if (!hindu && !sibling) { st.father = "Md. " + fa[0]; }
        st.guardianName = st.father;
        if (chance(0.08)) { st.guardianName = st.mother; st.guardianRelation = "Mother"; }
        if (sibling) { st.guardianName = sibling.gname; st.guardianRelation = sibling.grel; st.discount = "sibling"; }
        else if (chance(0.03)) st.discount = "poor";
        else if (chance(0.035)) st.discount = "scholarship";
        list.push(st);
        if (!sibling) guardians.push({ n: n, hindu: hindu, father: st.father, fatherBn: st.fatherBn, mother: st.mother, motherBn: st.motherBn, phone: st.guardianPhone, address: st.address, addressBn: st.addressBn, area: area, gname: st.guardianName, grel: st.guardianRelation });
      }
      // roll by previous result (ability) like real schools
      list.sort(function (a, b) { return b.ability - a.ability + (R() - 0.5) * 12; });
      list.forEach(function (st, i) { st.roll = i + 1; D.students.push(st); });
    });
    D.students.sort(function (a, b) { return a.admissionDate < b.admissionDate ? -1 : a.admissionDate > b.admissionDate ? 1 : 0; });
    var perYear = {};
    D.students.forEach(function (st) {
      var y = st.admissionDate.slice(0, 4); perYear[y] = (perYear[y] || 0) + 1;
      st.id = y + pad(perYear[y], 4);
    });
    D.seq.student = perYear;
    D.students.sort(function (a, b) { return a.sectionId === b.sectionId ? a.roll - b.roll : (+a.classId.slice(1) - +b.classId.slice(1)) || (a.sectionId < b.sectionId ? -1 : 1); });

    // School days so far
    var days = [];
    for (var d = new Date(Y, 0, 2); iso(d) <= todayIso; d.setDate(d.getDate() + 1)) if (isSchoolDay(d)) days.push(iso(d));
    D.schoolDaysSeeded = days.length;

    // Student attendance (stores only absent ids per section per day)
    var bySec = {};
    D.students.forEach(function (s) { (bySec[s.sectionId] = bySec[s.sectionId] || []).push(s); });
    var nowMin = today.getHours() * 60 + today.getMinutes();
    days.forEach(function (day) {
      var rec = {};
      D.sections.forEach(function (sec, si) {
        if (day === todayIso && si % 3 === 2) return; // a few sections not taken yet today
        var abs = [];
        (bySec[sec.id] || []).forEach(function (s) { if (R() < s.absentRate * (day.slice(5, 7) === "07" ? 1.6 : 1)) abs.push(s.id); });
        rec[sec.id] = { a: abs, by: sec.teacherId, at: "08:" + pad(rnd(5, 40)) };
      });
      D.attendance[day] = rec;
    });

    // Teacher attendance and leaves
    days.forEach(function (day) {
      var rec = {};
      D.teachers.forEach(function (t, ti) {
        if (day === todayIso && ti % 6 === 5) return;
        if (R() < 0.03) { rec[t.id] = { s: "A" }; return; }
        var m = 7 * 60 + 35 + Math.floor(Math.abs(gauss()) * 18) + (R() < 0.08 ? 20 : 0);
        var time = pad(Math.floor(m / 60)) + ":" + pad(m % 60);
        rec[t.id] = { s: "P", in: time, out: day === todayIso ? null : "14:" + pad(rnd(0, 40)) };
      });
      D.staffAttendance[day] = rec;
    });
    var addDays = function (s, k) { var x = new Date(s + "T00:00:00"); x.setDate(x.getDate() + k); return iso(x); };
    D.leaves = [
      { id: "L1", teacherId: "T007", from: addDays(todayIso, -40), to: addDays(todayIso, -38), type: "Sick leave", reason: "Fever and doctor's advice to rest.", status: "approved", applied: addDays(todayIso, -41) },
      { id: "L2", teacherId: "T011", from: addDays(todayIso, -15), to: addDays(todayIso, -15), type: "Casual leave", reason: "Family wedding.", status: "approved", applied: addDays(todayIso, -20) },
      { id: "L3", teacherId: "T004", from: addDays(todayIso, 3), to: addDays(todayIso, 4), type: "Casual leave", reason: "Need to visit my mother in the village.", status: "pending", applied: addDays(todayIso, -1) },
      { id: "L4", teacherId: "T015", from: addDays(todayIso, 6), to: addDays(todayIso, 6), type: "Casual leave", reason: "Bank and land office work.", status: "pending", applied: todayIso },
      { id: "L5", teacherId: "T018", from: addDays(todayIso, -70), to: addDays(todayIso, -66), type: "Sick leave", reason: "Minor surgery.", status: "approved", applied: addDays(todayIso, -72) }
    ];
    D.leaves.forEach(function (l) {
      if (l.status !== "approved") return;
      for (var x = l.from; x <= l.to; x = addDays(x, 1)) if (D.staffAttendance[x]) D.staffAttendance[x][l.teacherId] = { s: "L" };
    });

    // Fees and payments
    var curM = today.getMonth() + 1, payments = [];
    var monthHeads = function (st, m) {
      var f = D.fees[st.classId], items = [];
      var disc = st.discount ? D.discounts.filter(function (x) { return x.id === st.discount; })[0].pct : 0;
      items.push(["tuition", Math.round(f.tuition * (100 - disc) / 100)]);
      if (m === 1) { items.push(["session", f.session]); if (st.admissionDate.slice(0, 4) === String(Y)) items.push(["admission", f.admission]); }
      if (D.feeMonths.exam.indexOf(m) >= 0) items.push(["exam", f.exam]);
      if (st.transport) items.push(["transport", f.transport]);
      return items.filter(function (x) { return x[1] > 0; });
    };
    var methodPick = function () { var r = R(); return r < 0.58 ? "Cash" : r < 0.83 ? "bKash" : r < 0.95 ? "Nagad" : "Bank"; };
    D.students.forEach(function (st) {
      // how many months this student has paid (current month usually not yet)
      var h = st.payHabit, paidTo;
      if (h < 0.62) paidTo = curM - (today.getDate() > 12 && chance(0.6) ? 0 : 1);
      else if (h < 0.84) paidTo = curM - rnd(2, 3);
      else if (h < 0.95) paidTo = curM - rnd(4, 6);
      else paidTo = curM - rnd(7, 9);
      paidTo = Math.max(0, Math.min(curM, paidTo));
      var m = 1;
      while (m <= paidTo) {
        var span = chance(0.18) ? Math.min(paidTo - m + 1, rnd(2, 3)) : 1;
        var items = [];
        for (var k = 0; k < span; k++) monthHeads(st, m + k).forEach(function (it) { items.push({ head: it[0], month: Y + "-" + pad(m + k), amount: it[1] }); });
        var last = m + span - 1;
        var day = Math.min(28, rnd(1, 14) + (chance(0.2) ? rnd(5, 12) : 0));
        var date = Y + "-" + pad(last) + "-" + pad(day);
        if (date > todayIso) date = todayIso;
        var late = day > (cfg.feeDueDay || 10) ? (cfg.lateFine || 50) : 0;
        var total = items.reduce(function (a, b) { return a + b.amount; }, 0);
        if (total > 0) payments.push({ studentId: st.id, date: date, method: methodPick(), items: items, fine: late, total: total + late, by: "U02" });
        m += span;
      }
    });
    payments.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    payments.forEach(function (p, i) { p.id = "MR-" + Y + "-" + pad(i + 1, 5); p.time = pad(rnd(8, 13)) + ":" + pad(rnd(0, 59)); if (p.method !== "Cash") p.txn = (p.method === "Bank" ? "CHQ" : "") + Math.floor(R() * 1e10).toString(36).toUpperCase(); });
    D.payments = payments;
    D.seq.receipt = payments.length;

    // Other income, expenses, salaries
    var tx = [], tid = 0;
    var addTx = function (date, type, cat, amount, note, method) { if (date <= todayIso) tx.push({ id: "TX" + pad(++tid, 4), date: date, type: type, category: cat, amount: amount, note: note, method: method || "Cash" }); };
    for (var mm = 1; mm <= curM; mm++) {
      var p = Y + "-" + pad(mm) + "-";
      addTx(p + "08", "expense", "Electricity", rnd(14, 22) * 500, "Electricity bill", "Bank");
      addTx(p + "09", "expense", "Internet", 2500, "Broadband bill", "bKash");
      addTx(p + "12", "expense", "Stationery", rnd(6, 18) * 250, "Office stationery and chalk/markers");
      addTx(p + "15", "expense", "Cleaning", 9000, "Cleaning staff wages");
      addTx(p + "18", "expense", "Security", 12000, "Night guard wages");
      if (mm % 3 === 0) addTx(p + "20", "expense", "Maintenance", rnd(8, 30) * 500, pick(["Ceiling fan repair", "Toilet repair", "Classroom painting", "Generator servicing", "Water pump repair"]));
      if (mm === 6 || mm === 11) addTx(p + "05", "expense", "Exam expenses", rnd(30, 45) * 500, "Question printing and answer scripts");
      if (mm === 1) addTx(p + "20", "income", "Admission form sale", rnd(60, 90) * 200, "Admission forms for the new session");
      if (mm === 2) { addTx(p + "10", "expense", "Events", 38000, "Annual sports day"); addTx(p + "11", "income", "Donation", 25000, "Donation from the governing body for sports day", "Bank"); }
      if (mm === 3) addTx(p + "26", "expense", "Events", 12000, "Independence Day programme");
      if (mm === 8) addTx(p + "14", "income", "Hall rent", 8000, "School hall rent for a community programme");
      if (mm % 4 === 2) addTx(p + "24", "income", "Certificate fee", rnd(10, 25) * 200, "Testimonial and transfer certificate fees");
    }
    D.transactions = tx;
    D.seq.transactions = tid;
    for (var sm = 1; sm <= curM; sm++) {
      var key = Y + "-" + pad(sm);
      if (sm === curM && today.getDate() < 5) continue;
      var rec2 = {};
      D.teachers.forEach(function (t) { rec2[t.id] = { basic: t.salary, allowance: Math.round(t.salary * 0.1 / 100) * 100, deduction: 0, paid: sm < curM, date: sm < curM ? Y + "-" + pad(sm + 1 > 12 ? 12 : sm + 1) + "-0" + rnd(1, 5) : null }; });
      if (sm < curM) D.salaries[key] = rec2;
    }
    // Salaries for the previous month are paid in the first days of the current month
    Object.keys(D.salaries).forEach(function (k) {
      var mm = +k.slice(5), payDate = mm === 12 ? null : Y + "-" + pad(mm + 1) + "-0" + rnd(2, 5);
      Object.keys(D.salaries[k]).forEach(function (id) { D.salaries[k][id].date = payDate && payDate <= todayIso ? payDate : null; D.salaries[k][id].paid = !!D.salaries[k][id].date; });
    });

    // Exams and marks
    D.exams = [
      { id: "hy" + Y, name: "Half-Yearly Examination " + Y, nameBn: "অর্ধবার্ষিক পরীক্ষা " + Y, kind: "term", start: Y + "-06-14", end: Y + "-06-25", published: true, publishedOn: Y + "-07-08" },
      { id: "an" + Y, name: "Annual Examination " + Y, nameBn: "বার্ষিক পরীক্ষা " + Y, kind: "term", start: Y + "-11-09", end: Y + "-11-23", published: true, publishedOn: Y + "-12-01" },
      { id: "ct" + Y + "d", name: "Class Exam, December " + Y, nameBn: "শ্রেণি পরীক্ষা, ডিসেম্বর " + Y, kind: "ct", full: 25, pass: 9, start: addDays(todayIso, 4), end: addDays(todayIso, 8), published: false }
    ];
    [D.exams[0], D.exams[1]].forEach(function (ex, ei) {
      if (ex.end > todayIso) { ex.published = false; return; }
      var mk = {};
      D.subjects.forEach(function (sub) {
        var bucket = mk[sub.id] = {};
        var diff = (sub.code === "math" || sub.code === "eng" || sub.code === "phy" ? -5 : sub.code === "rel" || sub.code === "art" || sub.code === "wb" ? 7 : 0);
        (D.students.filter(function (s) { return s.classId === sub.classId; })).forEach(function (s) {
          var v = s.ability + diff + gauss() * 9 + ei * 1.5;
          bucket[s.id] = Math.round(Math.max(12, Math.min(99, v)));
        });
      });
      D.marks[ex.id] = mk;
    });

    // Routine: classes 1-2 have 4 periods, 3-5 have 5, 6-10 have 6. No teacher is booked twice.
    var dayNames = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];
    var nPer = function (secId) { var n = +secId.slice(1, -1); return n <= 2 ? 4 : n <= 5 ? 5 : 6; };
    var remain = {};
    D.sections.forEach(function (sec) {
      var subs = D.subjects.filter(function (s) { return s.classId === sec.classId; });
      var slots = dayNames.length * nPer(sec.id), q = {}, i = 0;
      subs.forEach(function (s) { q[s.id] = 0; });
      var core = subs.filter(function (s) { return ["ban", "eng", "math", "quran", "arb", "arb1"].indexOf(s.code) >= 0; });
      while (i < slots) { subs.forEach(function (s) { if (i < slots) { q[s.id]++; i++; } }); core.forEach(function (s) { if (i < slots) { q[s.id]++; i++; } }); }
      remain[sec.id] = q;
      D.routine[sec.id] = {};
      dayNames.forEach(function (dn) { D.routine[sec.id][dn] = []; });
    });
    var load = {};
    dayNames.forEach(function (dn, di) {
      D.periods.forEach(function (_, pi) {
        var free = {}; D.teachers.forEach(function (t) { free[t.id] = !(t.id === "T001" && (pi % 3 !== 1)); });
        var order = D.sections.slice().sort(function (a, b) { return ((+b.classId.slice(1)) - (+a.classId.slice(1))) || (a.id < b.id ? -1 : 1); });
        if ((di + pi) % 2) order.reverse();
        order.forEach(function (sec) {
          if (pi >= nPer(sec.id)) { D.routine[sec.id][dn].push(null); return; }
          var n = +sec.classId.slice(1), lvl = n <= 5 ? "p" : "s", q = remain[sec.id];
          var today2 = D.routine[sec.id][dn];
          var cands = Object.keys(q).filter(function (k) { return q[k] > 0; }).sort(function (a, b) { return (q[b] - q[a]) || (R() - 0.5); });
          var cell = null;
          for (var ci = 0; ci < cands.length && !cell; ci++) {
            var sub = D.subjects.filter(function (s) { return s.id === cands[ci]; })[0];
            if (today2.filter(function (c) { return c && c.s === sub.id; }).length >= 2) continue;
            var pref = sec.name === "A" ? [sub.teacherId] : [];
            var pool = pref.concat(D.teachers.filter(function (t) { return t.areas.indexOf(sub.area) >= 0 && (t.level === lvl || t.level === "x"); }).map(function (t) { return t.id; }))
              .concat(D.teachers.filter(function (t) { return t.areas.indexOf(sub.area) >= 0; }).map(function (t) { return t.id; }));
            for (var pj = 0; pj < pool.length; pj++) if (free[pool[pj]]) { cell = { s: sub.id, t: pool[pj] }; break; }
          }
          if (!cell && cands.length) {
            var any = D.teachers.filter(function (t) { return free[t.id] && (t.level === lvl || t.level === "x"); }).sort(function (a, b) { return (load[a.id] || 0) - (load[b.id] || 0); })[0]
              || D.teachers.filter(function (t) { return free[t.id]; })[0];
            var sub2 = cands.filter(function (k) { return today2.filter(function (c) { return c && c.s === k; }).length < 2; })[0] || cands[0];
            if (any) cell = { s: sub2, t: any.id };
          }
          if (cell) { free[cell.t] = false; q[cell.s]--; load[cell.t] = (load[cell.t] || 0) + 1; }
          today2.push(cell);
        });
      });
    });
    D.routineDays = dayNames;

    // Exam routine for the upcoming class exam
    var ct = D.exams[2], ctDay = ct.start, order = ["ban", "eng", "math", "sci", "quran", "arb", "arb1", "hadith"];
    var ctDates = [];
    for (var cd = ct.start; ctDates.length < 4; cd = addDays(cd, 1)) { var dd = new Date(cd + "T00:00:00"); if (isSchoolDay(dd)) ctDates.push(cd); }
    var exId = 0;
    D.classes.forEach(function (c) {
      var subs = D.subjects.filter(function (s) { return s.classId === c.id && order.indexOf(s.code) >= 0; }).sort(function (a, b) { return order.indexOf(a.code) - order.indexOf(b.code); }).slice(0, 4);
      subs.forEach(function (s, i) { D.examRoutine.push({ id: "ER" + (++exId), examId: ct.id, classId: c.id, subjectId: s.id, date: ctDates[i], start: "10:00", end: "11:00", room: "Own classroom" }); });
    });
    ct.end = ctDates[ctDates.length - 1];

    // Notices
    var N = function (daysAgo, cat, title, titleBn, body, bodyBn, pinned) { D.notices.push({ id: "N" + pad(D.notices.length + 1, 3), date: addDays(todayIso, -daysAgo), category: cat, title: title, titleBn: titleBn, body: body, bodyBn: bodyBn, pinned: !!pinned, published: true, by: "U01" }); };
    N(0, "admission", "Admission for the " + (Y + 1) + " session (Class 1 to 9)", (Y + 1) + " শিক্ষাবর্ষে ভর্তি বিজ্ঞপ্তি (১ম থেকে ৯ম শ্রেণি)",
      "Admission forms for the " + (Y + 1) + " session are available online and at the school office from 9 AM to 1 PM (Saturday to Thursday). Class 1 admission is by lottery; Class 2 to 9 admission is by a written exam. Last date to apply: 20 December " + Y + ".\n\nDocuments needed: birth registration certificate (online copy), two passport-size photos, and the previous school's transfer certificate (Class 2 and above).",
      (Y + 1) + " শিক্ষাবর্ষের ভর্তি ফরম অনলাইনে এবং স্কুল অফিসে সকাল ৯টা থেকে দুপুর ১টা (শনি থেকে বৃহস্পতিবার) পাওয়া যাচ্ছে। ১ম শ্রেণিতে লটারির মাধ্যমে এবং ২য় থেকে ৯ম শ্রেণিতে লিখিত পরীক্ষার মাধ্যমে ভর্তি করা হবে। আবেদনের শেষ তারিখ: ২০ ডিসেম্বর " + Y + "।\n\nপ্রয়োজনীয় কাগজ: জন্ম নিবন্ধন সনদের অনলাইন কপি, দুই কপি পাসপোর্ট সাইজের ছবি এবং আগের স্কুলের ছাড়পত্র (২য় শ্রেণি ও তার উপরে)।", true);
    N(3, "result", "Annual Examination " + Y + " results published", "বার্ষিক পরীক্ষা " + Y + " এর ফলাফল প্রকাশিত",
      "Results of the Annual Examination " + Y + " for Class 1 to 10 are now available. Guardians can check results on the website (Results page) with class, roll and exam, or from the guardian portal. Report cards will be handed over on parents' day.",
      "১ম থেকে ১০ম শ্রেণির বার্ষিক পরীক্ষা " + Y + " এর ফলাফল প্রকাশিত হয়েছে। অভিভাবকগণ ওয়েবসাইটের ফলাফল পাতায় শ্রেণি, রোল ও পরীক্ষা দিয়ে অথবা অভিভাবক পোর্টাল থেকে ফলাফল দেখতে পারবেন। অভিভাবক দিবসে রিপোর্ট কার্ড দেওয়া হবে।", true);
    N(2, "exam", "December class exam routine", "ডিসেম্বর মাসের শ্রেণি পরীক্ষার রুটিন",
      "The December class exams will be held in the students' own classrooms from 10:00 to 11:00 AM. See the exam routine in the student portal. Students must bring their admit cards.",
      "ডিসেম্বর মাসের শ্রেণি পরীক্ষা নিজ নিজ শ্রেণিকক্ষে সকাল ১০টা থেকে ১১টা পর্যন্ত অনুষ্ঠিত হবে। পরীক্ষার রুটিন শিক্ষার্থী পোর্টালে দেখা যাবে। প্রবেশপত্র সঙ্গে আনতে হবে।");
    N(5, "event", "Victory Day celebration on 16 December", "১৬ ডিসেম্বর বিজয় দিবস উদযাপন",
      "The school will celebrate Victory Day with flag hoisting at 8:00 AM, a rally, and art and essay competitions. All students are requested to attend in school uniform.",
      "সকাল ৮টায় জাতীয় পতাকা উত্তোলন, র‍্যালি, চিত্রাঙ্কন ও রচনা প্রতিযোগিতার মাধ্যমে বিজয় দিবস উদযাপন করা হবে। সকল শিক্ষার্থীকে স্কুল ড্রেস পরে উপস্থিত থাকার অনুরোধ করা হলো।");
    N(9, "general", "Parents' day and report card distribution", "অভিভাবক দিবস ও রিপোর্ট কার্ড বিতরণ",
      "Parents' day will be held on 12 December from 9:00 AM. Class teachers will discuss each student's progress and hand over the annual report cards. Please clear any outstanding fees before collecting the report card.",
      "১২ ডিসেম্বর সকাল ৯টা থেকে অভিভাবক দিবস অনুষ্ঠিত হবে। শ্রেণি শিক্ষকগণ প্রত্যেক শিক্ষার্থীর অগ্রগতি নিয়ে আলোচনা করবেন এবং বার্ষিক রিপোর্ট কার্ড দেবেন। রিপোর্ট কার্ড নেওয়ার আগে বকেয়া বেতন পরিশোধ করুন।");
    N(12, "fees", "Last date for December tuition fees", "ডিসেম্বর মাসের বেতন পরিশোধের শেষ তারিখ",
      "December tuition fees must be paid by 10 December. A late fine of ৳" + (cfg.lateFine || 50) + " per month applies after the due date. Fees can be paid at the school office, by bKash or Nagad.",
      "ডিসেম্বর মাসের বেতন ১০ ডিসেম্বরের মধ্যে পরিশোধ করতে হবে। নির্ধারিত তারিখের পর প্রতি মাসে ৳" + (cfg.lateFine || 50) + " বিলম্ব ফি প্রযোজ্য। বেতন স্কুল অফিসে, বিকাশ বা নগদে পরিশোধ করা যাবে।");
    N(26, "exam", "Annual Examination " + Y + " routine", "বার্ষিক পরীক্ষা " + Y + " এর রুটিন",
      "The Annual Examination will start on 9 November. Exams begin at 10:00 AM. Admit cards will be given from the office after clearing fees up to October.",
      "বার্ষিক পরীক্ষা ৯ নভেম্বর শুরু হবে। পরীক্ষা সকাল ১০টায় শুরু। অক্টোবর পর্যন্ত বেতন পরিশোধ করে অফিস থেকে প্রবেশপত্র সংগ্রহ করতে হবে।");
    N(41, "holiday", "Durga Puja vacation", "দুর্গাপূজার ছুটি",
      "The school will remain closed from 18 to 22 October for Durga Puja. Classes resume on 24 October.",
      "দুর্গাপূজা উপলক্ষে ১৮ থেকে ২২ অক্টোবর স্কুল বন্ধ থাকবে। ২৪ অক্টোবর থেকে যথারীতি ক্লাস চলবে।");
    N(58, "academic", "Science fair registration", "বিজ্ঞান মেলায় নিবন্ধন",
      "Students of Class 6 to 10 can register projects for the inter-class science fair with their science teachers. Groups of up to three students are allowed.",
      "৬ষ্ঠ থেকে ১০ম শ্রেণির শিক্ষার্থীরা বিজ্ঞান শিক্ষকের কাছে আন্তঃশ্রেণি বিজ্ঞান মেলার প্রকল্প নিবন্ধন করতে পারবে। সর্বোচ্চ তিনজনের দল করা যাবে।");
    N(80, "general", "Dengue awareness: keep your home and school clean", "ডেঙ্গু সচেতনতা: বাড়ি ও স্কুল পরিষ্কার রাখুন",
      "Please make sure children wear full-sleeve clothes and use mosquito repellent. Do not let water collect in flower pots, tyres or containers at home.",
      "শিশুদের ফুলহাতা জামা পরান এবং মশা নিরোধক ব্যবহার করুন। বাড়িতে ফুলের টব, টায়ার বা পাত্রে পানি জমতে দেবেন না।");
    N(147, "result", "Half-Yearly Examination " + Y + " results", "অর্ধবার্ষিক পরীক্ষা " + Y + " এর ফলাফল",
      "Half-Yearly results have been published. Guardians can check them on the website or the guardian portal.",
      "অর্ধবার্ষিক পরীক্ষার ফলাফল প্রকাশিত হয়েছে। অভিভাবকগণ ওয়েবসাইট বা অভিভাবক পোর্টালে ফলাফল দেখতে পারবেন।");
    N(190, "holiday", "Eid-ul-Adha vacation", "ঈদুল আজহার ছুটি",
      "The school will remain closed from 24 May to 4 June for Eid-ul-Adha. Classes resume on 6 June.",
      "ঈদুল আজহা উপলক্ষে ২৪ মে থেকে ৪ জুন স্কুল বন্ধ থাকবে। ৬ জুন থেকে ক্লাস শুরু হবে।");

    // Events
    D.events = [
      { id: "E1", date: Y + "-12-16", time: "8:00 AM", title: "Victory Day celebration", titleBn: "বিজয় দিবস উদযাপন", place: "School field", placeBn: "স্কুল মাঠ", image: "images/event-victory.jpg", text: "Flag hoisting, a rally, and art and essay competitions for all classes.", textBn: "পতাকা উত্তোলন, র‍্যালি এবং সব শ্রেণির জন্য চিত্রাঙ্কন ও রচনা প্রতিযোগিতা।" },
      { id: "E2", date: Y + "-12-12", time: "9:00 AM", title: "Parents' day", titleBn: "অভিভাবক দিবস", place: "Classrooms", placeBn: "শ্রেণিকক্ষ", image: "images/event-parents.jpg", text: "Meet the class teachers and collect annual report cards.", textBn: "শ্রেণি শিক্ষকের সাথে আলোচনা ও বার্ষিক রিপোর্ট কার্ড সংগ্রহ।" },
      { id: "E3", date: (Y + 1) + "-01-01", time: "9:00 AM", title: "New book day", titleBn: "বই উৎসব", place: "School field", placeBn: "স্কুল মাঠ", image: "images/event-books.jpg", text: "Free textbooks for the new session handed out to every student.", textBn: "নতুন শিক্ষাবর্ষের বিনামূল্যের পাঠ্যবই বিতরণ।" },
      { id: "E4", date: (Y + 1) + "-01-28", time: "8:30 AM", title: "Annual sports day", titleBn: "বার্ষিক ক্রীড়া প্রতিযোগিতা", place: "School field", placeBn: "স্কুল মাঠ", image: "images/event-sports.jpg", text: "Races, high jump, sack race and the guardians' musical chairs.", textBn: "দৌড়, উচ্চলাফ, বস্তা দৌড় এবং অভিভাবকদের মিউজিক্যাল চেয়ার।" },
      { id: "E5", date: Y + "-09-14", time: "10:00 AM", title: "Inter-class science fair", titleBn: "আন্তঃশ্রেণি বিজ্ঞান মেলা", place: "School hall", placeBn: "স্কুল হল", image: "images/event-science.jpg", text: "42 projects by students of Class 6 to 10. Class 9 won the best project award.", textBn: "৬ষ্ঠ থেকে ১০ম শ্রেণির শিক্ষার্থীদের ৪২টি প্রকল্প। সেরা প্রকল্পের পুরস্কার পেয়েছে ৯ম শ্রেণি।" },
      { id: "E6", date: Y + "-02-21", time: "7:00 AM", title: "International Mother Language Day", titleBn: "আন্তর্জাতিক মাতৃভাষা দিবস", place: "School Shaheed Minar", placeBn: "স্কুলের শহীদ মিনার", image: "images/event-language.jpg", text: "Prabhat pheri, floral tributes and a cultural programme.", textBn: "প্রভাতফেরি, পুষ্পস্তবক অর্পণ ও সাংস্কৃতিক অনুষ্ঠান।" }
    ];

    // Admission applications
    var app = function (daysAgo, cls, name, nameBn, g, father, mother, phone, prev, status) {
      D.admissions.push({ id: "APP-" + (Y + 1) + "-" + pad(D.admissions.length + 1, 4), date: addDays(todayIso, -daysAgo), classId: cls, session: String(Y + 1), name: name, nameBn: nameBn, gender: g, dob: (Y - +cls.slice(1) - 4) + "-" + pad(rnd(1, 12)) + "-" + pad(rnd(1, 28)), blood: pick(BLOOD), religion: "Islam", father: father, mother: mother, guardianPhone: phone, address: "House " + rnd(2, 99) + ", " + pick(AREAS)[0] + ", Sadar", prevSchool: prev, status: status, birthReg: String(Y - 8) + pad(rnd(1e9, 9e9), 13) });
    };
    var ph = function () { return "01" + pick(["7", "8", "9", "1"]) + pad(rnd(10000000, 99999999), 8); };
    app(1, "c1", "Ariyan Hossain", "আরিয়ান হোসেন", "M", "Md. Belal Hossain", "Sharmin Akter", ph(), "", "pending");
    app(1, "c1", "Mahira Islam", "মাহিরা ইসলাম", "F", "Md. Tariqul Islam", "Nazia Sultana", ph(), "", "pending");
    app(2, "c6", "Raiyan Ahmed", "রাইয়ান আহমেদ", "M", "Md. Faruk Ahmed", "Rupa Akter", ph(), "Sunflower Kindergarten", "pending");
    app(3, "c3", "Tahia Rahman", "তাহিয়া রহমান", "F", "Md. Lutfor Rahman", "Mousumi Akter", ph(), "Green Bud Kindergarten", "pending");
    app(4, "c9", "Sadman Sakib", "সাদমান সাকিব", "M", "Md. Abdul Malek", "Parvin Akter", ph(), "Upazila Government High School", "pending");
    app(5, "c1", "Arisha Khan", "আরিশা খান", "F", "Md. Rezaul Khan", "Tanjila Khan", ph(), "", "pending");
    app(6, "c2", "Ahnaf Tahmid", "আহনাফ তাহমিদ", "M", "Md. Kawsar Hamid", "Sabina Yasmin", ph(), "Little Stars School", "pending");
    app(8, "c4", "Nuzhat Tabassum", "নুজহাত তাবাসসুম", "F", "Md. Shahin Alam", "Ruma Akter", ph(), "Rose Garden School", "rejected");
    app(10, "c7", "Farhan Labib", "ফারহান লাবিব", "M", "Md. Mohsin Ali", "Salma Begum", ph(), "Model High School", "pending");
    app(12, "c1", "Inaya Chowdhury", "ইনায়া চৌধুরী", "F", "Md. Arif Chowdhury", "Nadia Chowdhury", ph(), "", "pending");

    // Question bank (a starter set; teachers add more)
    var Q = function (cls, code, ch, type, text, extra) {
      var sub = D.subjects.filter(function (s) { return s.classId === cls && s.code === code; })[0];
      if (!sub) return;
      var q = { id: "Q" + pad(D.qbank.length + 1, 4), classId: cls, subjectId: sub.id, chapter: ch, type: type, text: text, by: sub.teacherId, added: addDays(todayIso, -rnd(5, 120)) };
      for (var k in extra) q[k] = extra[k];
      D.qbank.push(q);
    };
    var mcq = function (o, a) { return { options: o, answer: a, marks: 1 }; };
    Q("c6", "math", "1. Natural numbers and fractions", "mcq", "৩৬ ও ৪৮ এর গ.সা.গু. কত?", mcq(["৬", "১২", "২৪", "১৪৪"], 1));
    Q("c6", "math", "1. Natural numbers and fractions", "mcq", "নিচের কোনটি মৌলিক সংখ্যা?", mcq(["২১", "২৭", "২৯", "৩৩"], 2));
    Q("c6", "math", "1. Natural numbers and fractions", "mcq", "৩/৪ এর সমতুল ভগ্নাংশ কোনটি?", mcq(["৬/৯", "৯/১২", "১২/১৫", "৮/১২"], 1));
    Q("c6", "math", "2. Ratio and percentage", "mcq", "৫০ এর ২০% কত?", mcq(["৫", "১০", "১৫", "২০"], 1));
    Q("c6", "math", "2. Ratio and percentage", "mcq", "২:৩ অনুপাতের ব্যস্ত অনুপাত কোনটি?", mcq(["৩:২", "২:৩", "৪:৬", "৬:৪"], 0));
    Q("c6", "math", "3. Algebraic expressions", "mcq", "a = 2, b = 3 হলে a² + b² এর মান কত?", mcq(["১০", "১৩", "২৫", "৫"], 1));
    Q("c6", "math", "3. Algebraic expressions", "mcq", "৩x + ৫ = ২০ হলে x = ?", mcq(["৩", "৪", "৫", "৬"], 2));
    Q("c6", "math", "1. Natural numbers and fractions", "cq", "", { stem: "তিনটি সংখ্যা ১২, ১৮ ও ৩০।", parts: ["গ.সা.গু. কাকে বলে?", "সংখ্যা তিনটির মৌলিক উৎপাদকে বিশ্লেষণ কর।", "সংখ্যা তিনটির গ.সা.গু. ও ল.সা.গু. নির্ণয় কর।", "কোন ক্ষুদ্রতম সংখ্যাকে ১২, ১৮ ও ৩০ দ্বারা ভাগ করলে প্রতিক্ষেত্রে ৫ অবশিষ্ট থাকে?"], marks: 10 });
    Q("c6", "math", "2. Ratio and percentage", "cq", "", { stem: "রহিম ও করিমের বয়সের অনুপাত ৩:৫। তাদের বয়সের সমষ্টি ৪০ বছর।", parts: ["অনুপাত কাকে বলে?", "৩:৫ কে শতকরায় প্রকাশ কর।", "রহিম ও করিমের বর্তমান বয়স নির্ণয় কর।", "কত বছর পর তাদের বয়সের অনুপাত ২:৩ হবে?"], marks: 10 });
    Q("c6", "math", "3. Algebraic expressions", "cq", "", { stem: "P = 2x + 3y এবং Q = x − y।", parts: ["বীজগাণিতিক রাশি কাকে বলে?", "P + Q নির্ণয় কর।", "x = 3, y = 2 হলে P × Q এর মান নির্ণয় কর।", "দেখাও যে, 2P − 3Q = x + 9y।"], marks: 10 });
    Q("c6", "math", "1. Natural numbers and fractions", "short", "১ থেকে ৩০ পর্যন্ত মৌলিক সংখ্যাগুলো লেখ।", { marks: 2 });
    Q("c6", "math", "2. Ratio and percentage", "short", "একটি জিনিস ৮০০ টাকায় কিনে ৯২০ টাকায় বিক্রি করলে শতকরা কত লাভ হয়?", { marks: 2 });
    Q("c6", "math", "3. Algebraic expressions", "short", "সরল কর: 5a − 3b + 2a + 7b", { marks: 2 });
    Q("c8", "sci", "1. Classification of living things", "mcq", "কোনটি মেরুদণ্ডী প্রাণী?", mcq(["কেঁচো", "প্রজাপতি", "ব্যাঙ", "শামুক"], 2));
    Q("c8", "sci", "2. Light", "mcq", "আলোর বেগ প্রতি সেকেন্ডে প্রায় কত?", mcq(["৩ লক্ষ কিমি", "৩ হাজার কিমি", "৩০০ কিমি", "৩ কোটি কিমি"], 0));
    Q("c8", "sci", "3. Acids, bases and salts", "mcq", "লেবুর রসে কোন এসিড থাকে?", mcq(["হাইড্রোক্লোরিক এসিড", "সাইট্রিক এসিড", "সালফিউরিক এসিড", "নাইট্রিক এসিড"], 1));
    Q("c8", "sci", "2. Light", "cq", "", { stem: "রাফি একটি সমতল দর্পণের সামনে ২ মিটার দূরে দাঁড়িয়ে আছে।", parts: ["প্রতিফলন কাকে বলে?", "সমতল দর্পণে প্রতিবিম্ব অবাস্তব হয় কেন?", "রাফি ও তার প্রতিবিম্বের মধ্যে দূরত্ব নির্ণয় কর।", "রাফি দর্পণের দিকে ০.৫ মিটার এগিয়ে গেলে প্রতিবিম্বের অবস্থান কীভাবে বদলাবে, বিশ্লেষণ কর।"], marks: 10 });
    Q("c8", "sci", "3. Acids, bases and salts", "cq", "", { stem: "মিনা লাল লিটমাস কাগজ সাবান পানিতে ডুবিয়ে দেখল কাগজটি নীল হয়ে গেছে।", parts: ["ক্ষার কাকে বলে?", "লিটমাস কাগজ কেন নির্দেশক হিসেবে ব্যবহৃত হয়?", "সাবান পানির প্রকৃতি ব্যাখ্যা কর।", "দৈনন্দিন জীবনে এসিড ও ক্ষারের ব্যবহার বিশ্লেষণ কর।"], marks: 10 });
    Q("c9", "eng", "Unit 1: Good citizens", "mcq", "Choose the correct word: A good citizen ___ the law.", mcq(["obeys", "obey", "obeying", "obeyed to"], 0));
    Q("c9", "eng", "Unit 1: Good citizens", "mcq", "The synonym of 'responsible' is:", mcq(["careless", "accountable", "lazy", "rude"], 1));
    Q("c9", "eng", "Unit 2: Pastimes", "short", "Write a paragraph on 'Your favourite pastime' in about 120 words.", { marks: 10 });
    Q("c9", "eng", "Unit 1: Good citizens", "short", "Write a letter to your friend about the duties of a good citizen.", { marks: 10 });
    Q("c9", "phy", "1. Physical quantities and measurement", "mcq", "বলের এসআই একক কী?", mcq(["জুল", "নিউটন", "ওয়াট", "প্যাসকেল"], 1));
    Q("c9", "phy", "2. Motion", "mcq", "স্থির অবস্থান থেকে চলন্ত বস্তুর আদিবেগ কত?", mcq(["০", "১", "৯.৮", "অসীম"], 0));
    Q("c9", "phy", "2. Motion", "cq", "", { stem: "একটি গাড়ি স্থির অবস্থান থেকে ২ মি/সে² সমত্বরণে চলতে শুরু করল।", parts: ["ত্বরণ কাকে বলে?", "সমবেগ ও সমত্বরণের পার্থক্য লেখ।", "৫ সেকেন্ড পরে গাড়িটির বেগ নির্ণয় কর।", "প্রথম ১০ সেকেন্ডে গাড়িটি কত দূরত্ব অতিক্রম করবে? লেখচিত্রের সাহায্যে বিশ্লেষণ কর।"], marks: 10 });
    Q("c5", "ban", "কবিতা: আমাদের গ্রাম", "mcq", "'আমাদের গ্রাম' কবিতাটি কার লেখা?", mcq(["কাজী নজরুল ইসলাম", "বন্দে আলী মিয়া", "জসীমউদ্দীন", "সুকুমার রায়"], 1));
    Q("c5", "ban", "ব্যাকরণ: সমার্থক শব্দ", "mcq", "'পাখি' শব্দের সমার্থক শব্দ কোনটি?", mcq(["বিহঙ্গ", "তরু", "নীর", "অনল"], 0));
    Q("c5", "ban", "ব্যাকরণ: সমার্থক শব্দ", "short", "বিপরীত শব্দ লেখ: দিন, আলো, সুখ, ধনী।", { marks: 4 });
    if (type === "madrasa") {
      Q("c6", "arb1", "الدرس الأول", "mcq", "\"কিতাব\" শব্দের আরবি বহুবচন কোনটি?", mcq(["كتب", "كاتب", "مكتب", "كتابة"], 0));
      Q("c6", "quran", "Tajweed: Makharij", "mcq", "মাখরাজ কয়টি?", mcq(["১৭টি", "২৯টি", "১৪টি", "৭টি"], 0));
      Q("c6", "fiqh", "Taharat", "short", "অজুর ফরজ কয়টি ও কী কী? লেখ।", { marks: 4 });
    }

    // Homework
    var HW = function (sec, code, daysAgo, dueIn, title, details) {
      var sub = D.subjects.filter(function (s) { return s.classId === sec.slice(0, -1) && s.code === code; })[0];
      if (!sub) return;
      var cell = D.routine[sec] && D.routine[sec].Sat ? null : null;
      D.homework.push({ id: "HW" + pad(D.homework.length + 1, 3), sectionId: sec, subjectId: sub.id, teacherId: sub.teacherId, date: addDays(todayIso, -daysAgo), due: addDays(todayIso, dueIn), title: title, details: details });
    };
    HW("c6A", "math", 0, 2, "অনুশীলনী ১.৩: ১ থেকে ১০ নম্বর", "খাতায় সমাধান করে আনবে। ৮ ও ৯ নম্বরে ধাপগুলো পরিষ্কার লিখবে।");
    HW("c6A", "eng", 1, 3, "Write a paragraph: My school", "About 120 words. Use at least five new words from Unit 3.");
    HW("c6B", "math", 0, 2, "অনুশীলনী ১.৩: ১ থেকে ৮ নম্বর", "খাতায় সমাধান করে আনবে।");
    HW("c8A", "sci", 1, 4, "আলোর প্রতিফলনের চিত্র", "সমতল দর্পণে প্রতিফলনের চিত্র এঁকে আপতন কোণ ও প্রতিফলন কোণ চিহ্নিত কর।");
    HW("c9A", "phy", 2, 3, "Motion: problems 1–6", "Solve problems 1 to 6 from the exercise. Show units in every step.");
    HW("c9B", "eng", 0, 1, "Letter writing", "Write a letter to your friend about how you spent the winter vacation.");
    HW("c5A", "ban", 0, 1, "কবিতা মুখস্থ: আমাদের গ্রাম", "প্রথম দুই স্তবক মুখস্থ করে আসবে এবং খাতায় লিখবে।");
    HW("c3A", "math", 1, 2, "নামতা ১২ ও ১৩", "নামতা ১২ ও ১৩ খাতায় তিনবার করে লেখ।");
    HW("c1A", "eng", 0, 1, "Write A to Z", "Write capital and small letters A to Z twice.");
    HW("c10A", "math", 3, 2, "বীজগণিত: অনুশীলনী ৩.১", "উদাহরণ দেখে ১ থেকে ১২ নম্বর সমাধান কর।");

    // Users (staff logins). Teachers log in with their ID, students with student ID, guardians with phone number.
    D.users = [
      { id: "U01", username: "admin", password: "admin123", role: "admin", name: type === "madrasa" ? "Office Admin" : "Office Admin", nameBn: "অফিস অ্যাডমিন" },
      { id: "U02", username: "accounts", password: "accounts123", role: "accountant", name: "Md. Jamal Uddin", nameBn: "মোঃ জামাল উদ্দিন" }
    ];

    // trim generator-only fields
    D.students.forEach(function (s) { s.ability = undefined; delete s.ability; delete s.absentRate; delete s.payHabit; });
    // Bangla text always uses Bangla digits
    [D.notices, D.exams, D.events].forEach(function (arr) { (arr || []).forEach(function (o) { Object.keys(o).forEach(function (k) { if (/Bn$/.test(k) && typeof o[k] === "string") o[k] = bn(o[k]); }); }); });
    D.seq.notices = D.notices.length; D.seq.admissions = D.admissions.length; D.seq.qbank = D.qbank.length; D.seq.homework = D.homework.length; D.seq.leaves = D.leaves.length; D.seq.events = D.events.length; D.seq.exams = 0;
    return D;
  }

  window.INST_SEED = { generate: generate, subjectSets: SUBJ, teacherSets: TEACHERS };
})();
