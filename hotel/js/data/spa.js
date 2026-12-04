/*
  LONA SPA: TREATMENTS
  category   one of the keys in SW_SPA_CATEGORIES
  options    each duration (minutes) with its price in Taka
*/
window.SW_SPA_CATEGORIES = {
  massage: "Massages",
  facial: "Facials",
  body: "Body rituals",
  journey: "Couples & journeys"
};

window.SW_SPA = [
  { id: "signature", category: "massage", name: "Lona Signature Massage",
    desc: "Our own blend of long Balinese strokes and gentle stretching, with warm coconut oil and a little sea salt. The one to book if you only book one.",
    options: [{ min: 60, price: 6500 }, { min: 90, price: 8900 }] },
  { id: "balinese", category: "massage", name: "Balinese Massage",
    desc: "Slow, rhythmic pressure and palm work to ease a long journey out of your back and shoulders.",
    options: [{ min: 60, price: 5800 }, { min: 90, price: 7900 }] },
  { id: "deep-tissue", category: "massage", name: "Deep Tissue Massage",
    desc: "Firm, focused work on tight muscles. Good after a day of walking the beach or a week at a desk.",
    options: [{ min: 60, price: 6200 }, { min: 90, price: 8500 }] },
  { id: "hot-stone", category: "massage", name: "Hot Stone Massage",
    desc: "Smooth river stones from the Sangu, warmed and worked along the spine to loosen the deepest knots.",
    options: [{ min: 90, price: 9500 }] },
  { id: "reflexology", category: "massage", name: "Foot Reflexology",
    desc: "A warm foot soak with lemongrass, then pressure-point work on the feet and lower legs.",
    options: [{ min: 45, price: 3500 }] },
  { id: "head-neck", category: "massage", name: "Head, Neck & Shoulders",
    desc: "A short, firm massage with warm oil for headaches and screen-tired shoulders.",
    options: [{ min: 30, price: 2800 }] },

  { id: "sea-minerals", category: "facial", name: "Sea Minerals Facial",
    desc: "Cleansing, a gentle peel and a seaweed mask to calm skin after sun and salt water.",
    options: [{ min: 60, price: 5500 }] },
  { id: "hydrating", category: "facial", name: "Deep Hydration Facial",
    desc: "Hyaluronic serum, a cooling cucumber mask and a lymphatic face massage. Skin looks rested afterwards.",
    options: [{ min: 60, price: 5200 }] },
  { id: "gentlemen", category: "facial", name: "Gentleman's Facial",
    desc: "Steam, deep cleansing and a hot towel finish, made for beard and shaving-sensitive skin.",
    options: [{ min: 45, price: 4200 }] },

  { id: "coconut-scrub", category: "body", name: "Coconut & Sea Salt Scrub",
    desc: "Fresh grated coconut, Cox's Bazar sea salt and lime to polish away dry skin, then a warm shower and body lotion.",
    options: [{ min: 45, price: 4500 }] },
  { id: "turmeric-wrap", category: "body", name: "Turmeric & Sandalwood Wrap",
    desc: "Our nod to the gaye holud: a warm turmeric, sandalwood and gram flour wrap that leaves skin soft and glowing.",
    options: [{ min: 60, price: 5900 }] },
  { id: "aloe-wrap", category: "body", name: "After-Sun Aloe Wrap",
    desc: "Cold aloe vera and cucumber to cool skin that has seen too much sun.",
    options: [{ min: 45, price: 4200 }] },

  { id: "couples-sunset", category: "journey", name: "Couples' Sunset Ritual",
    desc: "Side by side in our sea-facing couples' suite: a scrub, a 60-minute massage and fresh coconut on the terrace as the sun goes down. Price is for two.",
    options: [{ min: 120, price: 18500 }] },
  { id: "half-day", category: "journey", name: "Half-Day Retreat",
    desc: "Steam, a scrub, a 90-minute signature massage, a facial and a light lunch in the relaxation lounge.",
    options: [{ min: 180, price: 14500 }] },
  { id: "bride-glow", category: "journey", name: "Bride-to-Be Glow",
    desc: "A turmeric wrap, a hydrating facial, a manicure and a pedicure for the week before the wedding. Female therapists only.",
    options: [{ min: 150, price: 12500 }] }
];
