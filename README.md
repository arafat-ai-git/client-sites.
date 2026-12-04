# client-sites

Static business websites (plain HTML, CSS and JS, no build step). Each folder is its own site and deploys to Vercel separately.

| Folder | Business |
|---|---|
| `restaurant/` | Dhaka Spice House, a Bangladeshi and Mughlai restaurant in Dhanmondi |
| `salon/` | Glow Studio, a women's beauty salon in Banani |
| `hotel/` | Saltwind Resort & Spa, a 14-page beach resort site on Marine Drive, Cox's Bazar |

## Before going live
1. Set the phone number, WhatsApp number and links in each site's `js/config.js`.
2. Replace the images in each `images/` folder. See `IMAGES.md` for the list and prompts.
3. If the site uses a custom domain, replace the `*.vercel.app` address in the HTML pages (canonical and og tags), `robots.txt` and `sitemap.xml`.

## Deploy on Vercel
New Project → import this repo → set **Root Directory** to `restaurant` (or `salon`, `hotel`) → Framework: **Other** → Deploy. There's no build command and no output directory to set.

## Run locally
```
npx serve restaurant
```

## Hotel: editing content
The hotel site keeps its content in small data files, so you can change prices and text without touching the pages:

| File | What's in it |
|---|---|
| `hotel/js/config.js` | Phone numbers, WhatsApp, emails, social links, map address, footer credit link |
| `hotel/js/data/rooms.js` | The 6 room types: prices, sizes, beds, photos, descriptions, amenities |
| `hotel/js/data/offers.js` | Offers and packages: discount, rooms, minimum nights, valid dates (expired offers hide themselves) |
| `hotel/js/data/spa.js` | Spa treatments, durations and prices |
| `hotel/js/data/reviews.js` | Guest reviews on the home page |
| `hotel/js/data/gallery.js` | Gallery albums and captions |

Bookings, table bookings, spa bookings and enquiries are sent to the WhatsApp number in `config.js`. Nothing is stored on a server yet.
