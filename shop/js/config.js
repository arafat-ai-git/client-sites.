/*
 * Shop settings. Change these for each client.
 * Everything on the site (name, phones, delivery charges, coupons, payment numbers)
 * reads from here. Products live in js/products.js.
 */
window.SHOP = {
  shopName: "Sutorong",
  shopNameBn: "সুতোরং",
  logo: "images/logo.svg",                 // replace with the client's logo (SVG or PNG)
  tagline: "Everyday elegance, festive glow",
  colors: { ink: "#151515", accent: "#a8174e", gold: "#c8963e", cream: "#f6f1ea" },

  phone: "01XXXXXXXXX",
  phone2: "",
  whatsapp: "01XXXXXXXXX",                // orders and the floating chat button go here
  email: "hello@sutorong.com",
  facebookUrl: "https://www.facebook.com/",
  messengerUrl: "https://m.me/",            // e.g. https://m.me/yourpagename
  instagramUrl: "",
  youtubeUrl: "",
  address: "Shop 12, Level 2, Rose Garden Plaza, Main Road",
  hours: "Every day, 10 AM – 9 PM",

  // Delivery. A district listed in insideDistricts gets the "inside" charge, every other district gets "outside".
  delivery: {
    insideLabel: "Inside Dhaka",
    outsideLabel: "Outside Dhaka",
    insideDistricts: ["Dhaka"],
    inside: 70,
    outside: 130,
    insideDays: "1–2 days",
    outsideDays: "2–4 days",
    freeAbove: 5000                         // set 0 to turn off free delivery
  },

  // Payment numbers shown at checkout. type is "Personal", "Agent" or "Merchant".
  payment: {
    cod: true,
    bkash: { number: "01XXXXXXXXX", type: "Personal" },
    nagad: { number: "01XXXXXXXXX", type: "Personal" }
  },

  // Coupon codes. type: "percent" (value = %), "flat" (value = Taka off) or "ship" (free delivery).
  coupons: [
    { code: "WELCOME10", type: "percent", value: 10, min: 1500, maxOff: 500, note: "10% off your first order (up to ৳500)" },
    { code: "SAVE300", type: "flat", value: 300, min: 3500, note: "৳300 off on orders over ৳3,500" },
    { code: "FREESHIP", type: "ship", min: 2500, note: "Free delivery on orders over ৳2,500" }
  ],

  // Flash sale. When endsAt passes and autoRenew is on, the timer rolls to the next midnight.
  flashSale: { title: "Flash Sale", endsAt: "2026-12-31T23:59:00+06:00", autoRenew: true },

  // Home page slider. link can be any page, e.g. "shop.html?cat=saree"
  heroSlides: [
    { image: "images/banners/hero-1.jpg", kicker: "New season", title: "Draped in <em>colour</em>, woven with care", text: "Jamdani, half silk and katan sarees picked for invitations, office days and every celebration in between.", button: "Shop sarees", link: "shop.html?cat=saree" },
    { image: "images/banners/hero-2.jpg", kicker: "For him", title: "Panjabi that <em>fits</em> the occasion", text: "Soft cotton for Jummah, rich silk and jacquard for Eid evenings. Sizes 38 to 46.", button: "Shop panjabi", link: "shop.html?cat=panjabi" },
    { image: "images/banners/hero-3.jpg", kicker: "Up to 20% off", title: "Everyday <em>kurti</em> & three-piece", text: "Breathable fabrics, easy prints and honest prices. Cash on delivery all over Bangladesh.", button: "Shop the sale", link: "shop.html?sale=1" }
  ],

  // Festival banner on the home page: "eid", "puja" or "boishakh"
  activeFestival: "eid",
  festivals: {
    eid: { kicker: "Eid collection", title: "Eid, dressed in <em>joy</em>", text: "Matching panjabi for father and son, festive three-pieces and katan sarees. Order early for delivery before Chand Raat.", image: "images/banners/fest-eid.jpg" },
    puja: { kicker: "Puja collection", title: "Red, white and <em>radiant</em>", text: "Handloom red-and-white sarees, festive kurtis and lehenga sets for the little ones, ready for every pandal visit.", image: "images/banners/fest-puja.jpg" },
    boishakh: { kicker: "Boishakh collection", title: "Welcome the new year in <em>colour</em>", text: "Red-white sarees, block-print panjabi and bright kurtis for the first day of Boishakh.", image: "images/banners/fest-boishakh.jpg" }
  },

  announcements: [
    "Cash on delivery all over Bangladesh",
    "Free delivery on orders over ৳5,000",
    "Easy 3-day size exchange"
  ],

  orderPrefix: "SR",
  siteUrl: "https://sutorong-shop.vercel.app",
  developerUrl: "https://your-website-url.com"
};
