/*
  OFFERS & PACKAGES
  Shown on the Offers page and the home page. "Book Package" opens the booking
  page with the offer applied.

  validFrom / validTo   stay dates, format YYYY-MM-DD. Offers disappear from the
                        website automatically after validTo.
  discount              percent off the room rate
  rooms                 room ids the offer works with (see rooms.js), or "all"
  minNights             minimum stay
  checkInDays           (optional) allowed check-in weekdays: 0 Sun, 1 Mon ... 6 Sat
  advanceDays           (optional) must book at least this many days before arrival
*/
window.SW_OFFERS = [
  {
    id: "honeymoon",
    title: "Honeymoon by the Sea",
    label: "Save 15%",
    image: "offer-honeymoon.jpg",
    summary: "Three slow days for the two of you, with a candle-lit dinner on the sand and a couples' massage at Lona Spa.",
    includes: [
      "15% off the Honeymoon Suite or Premium Sea View",
      "Candle-lit seafood dinner on the beach, one evening",
      "60-minute couples' massage at Lona Spa",
      "Flowers and cake on arrival",
      "Late check-out until 2 PM"
    ],
    discount: 15,
    rooms: ["honeymoon-suite", "premium-sea-view"],
    minNights: 2,
    validFrom: "2026-12-01",
    validTo: "2027-06-30",
    terms: "Minimum two nights. The beach dinner depends on weather and moves to the Skydeck if it rains. Not combinable with other offers."
  },
  {
    id: "family",
    title: "Family Beach Break",
    label: "Kids stay & eat free",
    image: "offer-family.jpg",
    summary: "Winter holidays sorted. Children under 12 stay and eat free, and they get a free day at Sandpiper Kids Club.",
    includes: [
      "12% off the Family Suite or Sea View Room",
      "Children under 12 eat free at every buffet",
      "One free day at Sandpiper Kids Club per child",
      "Sand-castle kit and a pool float for each child",
      "Early check-in at 11 AM, when available"
    ],
    discount: 12,
    rooms: ["family-suite", "sea-view"],
    minNights: 2,
    validFrom: "2026-12-10",
    validTo: "2027-02-28",
    terms: "Minimum two nights. Up to two children under 12 per room. Valid for stays during the winter school holidays."
  },
  {
    id: "weekend",
    title: "Weekend Escape",
    label: "Save 10%",
    image: "offer-weekend.jpg",
    summary: "Fly in on Thursday evening, be back at your desk on Sunday. Two nights, airport pickup and a sunset at the Skydeck.",
    includes: [
      "10% off any room for two nights or more",
      "Free airport pickup on arrival",
      "Sunset tea and snacks at Skydeck Café",
      "Late check-out until 1 PM on Saturday"
    ],
    discount: 10,
    rooms: "all",
    minNights: 2,
    checkInDays: [4, 5],
    validFrom: "2026-12-01",
    validTo: "2027-03-31",
    terms: "Check-in on a Thursday or Friday. Minimum two nights. Not valid from 20 Dec to 5 Jan."
  },
  {
    id: "corporate",
    title: "Corporate Stay",
    label: "Save 18%",
    image: "offer-corporate.jpg",
    summary: "A weekday rate for teams and business travellers, with breakfast, fast Wi-Fi and laundry for one shirt a day.",
    includes: [
      "18% off Deluxe and Sea View rooms",
      "Breakfast, and 24-hour Wi-Fi on a dedicated network",
      "One shirt pressed free every day",
      "Free use of the Coral meeting room for two hours"
    ],
    discount: 18,
    rooms: ["deluxe", "sea-view"],
    minNights: 1,
    checkInDays: [0, 1, 2, 3],
    validFrom: "2026-12-01",
    validTo: "2027-12-31",
    terms: "Check-in Sunday to Wednesday. A company trade licence or visiting card is needed at check-in."
  },
  {
    id: "early-bird",
    title: "Early Bird",
    label: "Save 20%",
    image: "offer-early-bird.jpg",
    summary: "Plan ahead and pay less. Book at least 30 days before you arrive and take 20% off any room or suite.",
    includes: [
      "20% off any room or suite",
      "Breakfast for two every morning",
      "Free upgrade to the next room type, when available"
    ],
    discount: 20,
    rooms: "all",
    minNights: 2,
    advanceDays: 30,
    validFrom: "2026-12-01",
    validTo: "2027-09-30",
    terms: "Book at least 30 days before arrival. Minimum two nights. A 30% advance is needed to hold the booking, and it can't be refunded."
  }
];
