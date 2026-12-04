/*
 * Institution settings. Change these for each client.
 * Everything on the website, portal, receipts, result cards, admit cards
 * and ID cards reads from here. Admins can also change most of these from
 * Portal → Settings (those changes are saved in the browser and override this file).
 */
window.INST_CONFIG = {
  institutionName: "Alokdhara Model School",
  institutionNameBn: "আলোকধারা মডেল স্কুল",
  shortName: "AMS",
  type: "school",                 // "school" or "madrasa"
  logo: "images/logo.svg",        // path from the institution folder
  eiin: "XXXXXX",
  established: 1998,
  address: "12 College Road, Ward No. 4, Sadar",
  addressBn: "১২ কলেজ রোড, ওয়ার্ড নং ৪, সদর",
  phone: "01XXXXXXXXX",
  phone2: "01XXXXXXXXX",
  whatsapp: "01XXXXXXXXX",
  email: "info@alokdhara.edu.bd",
  facebookUrl: "https://www.facebook.com/",
  mapQuery: "",                    // e.g. "Alokdhara Model School" once the school is on Google Maps
  colors: { primary: "#1d3f8f", accent: "#e3a21a" },
  madrasaColors: { primary: "#0e5a3c", accent: "#c79a2b" },
  admissionOpen: true,
  admissionTicker: "Admission going on for the 2027 session, Class 1 to 9. Apply online or visit the school office.",
  admissionTickerBn: "২০২৭ শিক্ষাবর্ষে ১ম থেকে ৯ম শ্রেণিতে ভর্তি চলছে। অনলাইনে আবেদন করুন অথবা স্কুল অফিসে যোগাযোগ করুন।",
  currency: "৳",
  lateFine: 50,                    // per overdue month, added at collection
  feeDueDay: 10,                   // tuition is due by this day of each month
  weekend: [5],                    // 0 = Sunday ... 5 = Friday
  schoolStart: "08:00",
  lateAfter: "08:15",              // teachers checking in after this are marked late
  grading: [
    { min: 80, grade: "A+", gp: 5.00 },
    { min: 70, grade: "A",  gp: 4.00 },
    { min: 60, grade: "A-", gp: 3.50 },
    { min: 50, grade: "B",  gp: 3.00 },
    { min: 40, grade: "C",  gp: 2.00 },
    { min: 33, grade: "D",  gp: 1.00 },
    { min: 0,  grade: "F",  gp: 0.00 }
  ],
  developerUrl: "https://your-website-url.com"
};
