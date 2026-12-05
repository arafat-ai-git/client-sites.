# client-sites

Static business websites (plain HTML, CSS and JS, no build step). Each folder is its own site and deploys to Vercel separately.

| Folder | Business |
|---|---|
| `restaurant/` | Dhaka Spice House, a Bangladeshi and Mughlai restaurant in Dhanmondi |
| `salon/` | Glow Studio, a women's beauty salon in Banani |
| `hotel/` | Saltwind Resort & Spa, a 14-page beach resort site on Marine Drive, Cox's Bazar |
| `institution/` | Alokdhara Model School: a 13-page school or madrasa website plus a full Class 1–10 management portal |
| `shop/` | Sutorong: a 15-page fashion store (saree, panjabi, three-piece, kurti, kids wear) with cart, wishlist, checkout and order tracking |

## Before going live
1. Set the phone number, WhatsApp number and links in each site's `js/config.js`.
2. Replace the images in each `images/` folder. See `IMAGES.md` for the list and prompts.
3. If the site uses a custom domain, replace the `*.vercel.app` address in the HTML pages (canonical and og tags), `robots.txt` and `sitemap.xml`.

## Deploy on Vercel
New Project → import this repo → set **Root Directory** to `restaurant` (or `salon`, `hotel`, `institution`, `shop`) → Framework: **Other** → Deploy. There's no build command and no output directory to set.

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

## Institution: school or madrasa
One codebase works for both a school and a madrasa. Set `type` in `institution/js/config.js` to `"school"` or `"madrasa"`. Madrasa mode switches the colours to green and gold, adds Islamic accents and the Bismillah line on prints, and changes the words (Super instead of Headmaster, madrasa subjects such as Quran, Arabic and Fiqh).

**Editing content.** Everything shown on the site, receipts, ID cards, admit cards and marksheets comes from `institution/js/config.js`: name in English and Bangla, logo, type, EIIN, address, phones, WhatsApp, email, Facebook, map, colours, admission ticker, late fine, grading scale and the footer credit link (`developerUrl`). The admin can also change most of these from **Portal → Settings**.

**The portal** is at `/portal/` (for example `https://<site>/portal/`). Sign-in details for the starting data:

| Role | Username | Password |
|---|---|---|
| Admin (headmaster or office) | `admin` | `admin123` |
| Accountant | `accounts` | `accounts123` |
| Teacher | Teacher ID, e.g. `T003` | `teacher123` |
| Student | Student ID (shown in Students list) | `student123` |
| Guardian | Guardian's phone number | `guardian123` |

Change every password in **Settings → Users** before handing over.

**What the portal does:** students and admissions, daily attendance with absent SMS queue, teacher attendance, fee collection with receipts, dues and reminders, fee reports, income and expense, cashbook, salary sheet, exams and marks entry, GPA results with merit position, class routine with clash check, exam routine, question bank and question paper maker, homework, notices, promotion to the next class, settings and backup. Guardians and students get a Bangla-first family app with attendance, results, fees, homework, routine and notices.

**Prints (A4):** money receipt, student ledger, ID cards, admit cards, testimonial, transfer certificate, marksheet, tabulation sheet, attendance register, dues list, collection report, salary sheet, cashbook, question paper, class routine and exam routine. Each opens in a new tab with a Print button.

**Where the data lives today.** The portal keeps its data in the browser (localStorage) and starts with realistic starting data. Each device and browser has its own copy, so this is for showing and trying the system. Use **Settings → Data → Backup** to save a copy. For real use with many staff on different phones, move the data to Supabase (see below).

**For real use later**
- Supabase: login for the 5 roles, database tables for students, guardians, teachers, attendance, invoices and payments, exams and marks, routine, notices, admissions and settings, storage for photos and logos, and row-level security so guardians only see their own children.
- SMS gateway (paid, per SMS): to actually send the absent and due reminders that the portal now queues.
- bKash or Nagad merchant payment gateway (paid): for online fee payment from the family app.
- A custom domain such as `school-name.edu.bd` (optional).

## Shop: fashion store
A customer-facing store with no backend. The shop name, colours and numbers are placeholders you replace for each client.

| File | What's in it |
|---|---|
| `shop/js/config.js` | Shop name (English and Bangla), logo, tagline, colours, phones, WhatsApp, email, Facebook, Messenger, Instagram, YouTube, address, hours, delivery charges and days, free-delivery limit, bKash and Nagad numbers, coupon codes, flash sale end time, home slider, festival banner (`activeFestival`: `eid`, `puja` or `boishakh`), top announcements, order ID prefix, site URL and the footer credit link (`developerUrl`) |
| `shop/js/products.js` | Categories and all products: name, category, fabric, price, old price, flash sale price, colours, sizes, stock per size, photos, tags (`new`, `best`), festival collections, rating, sold count, SKU, description and details |
| `shop/js/locations.js` | All 64 districts and their upazilas for the checkout address form |

**How orders work.** The bag, wishlist and past orders are saved in the customer's browser. When a customer places an order, WhatsApp opens with the full order (items, total, address, payment and bKash or Nagad Transaction ID) addressed to the shop's WhatsApp number, and they land on a confirmation page with the order ID. The Track Order page works out a status timeline from the order date, as a guide. Delivery is charged automatically: districts in `insideDistricts` get the inside charge, every other district gets the outside charge.

**Adding a product.** Copy one line in `products.js`, give it a new `id`, and put its photos in `shop/images/products/` as `<id>-1.jpg` and `<id>-2.jpg`. Set a size's stock to `0` to show it as sold out. Add the product link to `sitemap.xml` if you want it listed.

**For real use later**
- Admin panel to add products, change stock and manage orders.
- Supabase database so orders, stock and reviews are shared across all devices.
- Payment gateway (bKash or Nagad merchant API, or a card gateway) for automatic online payment.
- Courier API to book parcels and track them for real.
- SMS for order confirmation and delivery updates.

