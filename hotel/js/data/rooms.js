/*
  ROOMS & SUITES
  Edit prices, text and photos here. The Rooms page, each room's detail page,
  the booking page and the home page all read from this list.

  id          used in links: room.html?id=sea-view  (lowercase, no spaces)
  price       per night in Taka, before 10% service charge and 15% VAT
  size        square metres
  maxAdults / maxGuests   per room (guests = adults + children)
  view        "sea" or "garden" (used by the filter on the Rooms page)
  images      files inside /images (first one is the main photo)
  amenities   keys from the AMENITY list at the bottom of this file
*/
window.SW_ROOMS = [
  {
    id: "deluxe",
    name: "Deluxe Room",
    tagline: "Quiet, garden-facing and the easiest way to stay with us",
    price: 11500,
    size: 32,
    bed: "King or twin beds",
    maxAdults: 2,
    maxGuests: 3,
    view: "garden",
    viewLabel: "Garden & pool view",
    floor: "Floors 2–4",
    images: ["room-deluxe-1.jpg", "room-deluxe-2.jpg", "room-deluxe-3.jpg"],
    summary: "A calm room on the garden side, looking over the palms and the pool terrace. You can't see the sea from here, but the beach gate is a three-minute walk.",
    description: [
      "Our Deluxe Rooms face east, over the coconut palms and the pool terrace, so they stay cool and quiet in the afternoon. The beds are dressed in 300-thread-count cotton, the floors are warm teak, and the walls carry hand-woven jute panels made by a women's cooperative in Ramu.",
      "The bathroom has a rain shower with good pressure, local soaps made with coconut oil and plenty of hot water. A sensible room for short stays, families on a budget and anyone who plans to spend the day on the beach anyway."
    ],
    highlights: ["Breakfast for two at Tidewater", "Free access to the infinity pool and gym", "Three-minute walk to the beach gate"],
    amenities: ["wifi", "ac", "tv", "coffee", "minibar", "safe", "shower", "slippers"]
  },
  {
    id: "sea-view",
    name: "Sea View Room",
    tagline: "The Bay of Bengal from your pillow",
    price: 15500,
    size: 34,
    bed: "King or twin beds",
    maxAdults: 2,
    maxGuests: 3,
    view: "sea",
    viewLabel: "Sea view",
    floor: "Floors 3–6",
    images: ["room-sea-view-1.jpg", "room-sea-view-2.jpg", "room-sea-view-3.jpg"],
    summary: "Floor-to-ceiling glass facing west over Marine Drive and the open sea. Watch the fishing boats go out in the morning and the sun set over the water.",
    description: [
      "Every Sea View Room faces due west, so the sea fills the window from the moment you open the curtains. The bed is placed to face the glass, with a reading chair and a small writing desk beside it.",
      "In the evening the light turns gold across the room. Ask for a higher floor when you book and we'll do our best to give you one."
    ],
    highlights: ["Breakfast for two at Tidewater", "Sunset views from the room", "Turn-down service every evening"],
    amenities: ["sea", "wifi", "ac", "tv", "coffee", "minibar", "safe", "shower", "slippers", "turndown"]
  },
  {
    id: "premium-sea-view",
    name: "Premium Sea View",
    tagline: "A private balcony over the surf",
    price: 19500,
    size: 42,
    bed: "King bed",
    maxAdults: 2,
    maxGuests: 3,
    view: "sea",
    viewLabel: "Sea view with balcony",
    floor: "Floors 6–9",
    images: ["room-premium-sea-view-1.jpg", "room-premium-sea-view-2.jpg", "room-premium-sea-view-3.jpg"],
    summary: "More space, a deep bathtub and a balcony with two loungers on the upper floors, high enough to hear the surf without the traffic.",
    description: [
      "Premium Sea View rooms sit on the upper floors, where the view opens out across the whole bay. The balcony has two teak loungers and a small table, made for tea at sunrise.",
      "Inside you'll find a king bed, a sofa that seats two, and a bathroom with a deep soaking tub next to the window. These rooms also come with a Nespresso machine and evening canapés from Skydeck Café."
    ],
    highlights: ["Private balcony with loungers", "Soaking tub with a sea view", "Evening canapés and Nespresso"],
    amenities: ["sea", "balcony", "wifi", "ac", "tv", "coffee", "minibar", "safe", "bathtub", "slippers", "turndown"]
  },
  {
    id: "family-suite",
    name: "Family Suite",
    tagline: "Two rooms, one door, room for everyone",
    price: 28000,
    size: 68,
    bed: "1 king bed + 2 single beds",
    maxAdults: 4,
    maxGuests: 6,
    view: "sea",
    viewLabel: "Sea view",
    floor: "Floors 2–5",
    images: ["room-family-suite-1.jpg", "room-family-suite-2.jpg", "room-family-suite-3.jpg"],
    summary: "A sea-facing master bedroom plus a separate room with two single beds, joined by a small living area. Parents get their own space; children get theirs.",
    description: [
      "The Family Suite was designed after years of watching families squeeze into two rooms down a corridor. Here the master bedroom faces the sea, the second bedroom has two single beds, and a sitting area with a dining table sits between them.",
      "Children under 12 eat free at the breakfast buffet, and the suites are on the lower floors, close to the pool and Sandpiper Kids Club. Baby cots, bottle warmers and bed rails are free on request."
    ],
    highlights: ["Separate children's room", "Kids under 12 eat breakfast free", "Close to the pool and kids' club"],
    amenities: ["sea", "wifi", "ac", "tv", "coffee", "minibar", "safe", "bathtub", "shower", "kids", "slippers"]
  },
  {
    id: "honeymoon-suite",
    name: "Honeymoon Suite",
    tagline: "A jacuzzi on the balcony and nothing between you and the sea",
    price: 34000,
    size: 60,
    bed: "King four-poster bed",
    maxAdults: 2,
    maxGuests: 2,
    view: "sea",
    viewLabel: "Sea view with balcony jacuzzi",
    floor: "Floor 9",
    images: ["room-honeymoon-suite-1.jpg", "room-honeymoon-suite-2.jpg", "room-honeymoon-suite-3.jpg"],
    summary: "Our most romantic room, on the ninth floor. A four-poster bed facing the sea, a private outdoor jacuzzi and a bath for two.",
    description: [
      "There are only four Honeymoon Suites, all on the ninth floor at the quiet end of the building. The four-poster bed looks straight out to sea, and the wraparound balcony has a private jacuzzi screened from the neighbours.",
      "On your first evening we decorate the room with rajanigandha and rose petals, and leave a small cake from our pastry kitchen. Tell us the occasion when you book, and we'll take care of the rest."
    ],
    highlights: ["Private balcony jacuzzi", "Flowers and cake on arrival", "Late check-out until 2 PM"],
    amenities: ["sea", "balcony", "jacuzzi", "wifi", "ac", "tv", "coffee", "minibar", "safe", "bathtub", "slippers", "turndown"]
  },
  {
    id: "presidential-suite",
    name: "Presidential Suite",
    tagline: "The whole top corner, with a butler on call",
    price: 95000,
    size: 180,
    bed: "King bed + twin guest room",
    maxAdults: 4,
    maxGuests: 5,
    view: "sea",
    viewLabel: "Panoramic sea view",
    floor: "Floor 10",
    images: ["room-presidential-suite-1.jpg", "room-presidential-suite-2.jpg", "room-presidential-suite-3.jpg"],
    summary: "The corner of the tenth floor, with sea on two sides. A living room, a dining room for eight, a study, two bedrooms and a butler.",
    description: [
      "The Presidential Suite takes up the south-west corner of the top floor, with glass on two sides and a terrace that runs the length of the living room. There's a dining room that seats eight, a study, a guest bedroom with twin beds and a master suite with a dressing room and a marble bathroom.",
      "A personal butler looks after the suite from arrival to departure: unpacking, pressing, private dining and arranging cars. Airport transfers in our Land Cruiser are included both ways."
    ],
    highlights: ["Personal butler", "Return airport transfers included", "Private dining for up to eight"],
    amenities: ["sea", "balcony", "butler", "wifi", "ac", "tv", "coffee", "minibar", "safe", "bathtub", "shower", "transfer", "slippers", "turndown"]
  }
];

/* Amenity names and icons used on the room pages */
window.SW_AMENITY = {
  sea: ["waves", "Sea view"],
  balcony: ["sun", "Private balcony"],
  jacuzzi: ["bubbles", "Balcony jacuzzi"],
  butler: ["bell", "Butler service"],
  transfer: ["car", "Airport transfers"],
  kids: ["balloon", "Kids' amenities"],
  wifi: ["wifi", "Fast Wi-Fi"],
  ac: ["snow", "Air conditioning"],
  tv: ["tv", "55\" smart TV"],
  coffee: ["coffee", "Tea & coffee"],
  minibar: ["glass", "Minibar"],
  safe: ["lock", "In-room safe"],
  bathtub: ["bath", "Bathtub"],
  shower: ["bath", "Rain shower"],
  slippers: ["leaf", "Robes & slippers"],
  turndown: ["moon", "Turn-down service"]
};
