# client-sites

Static business websites (plain HTML, CSS and JS, no build step). Each folder is its own site and deploys to Vercel separately.

| Folder | Business |
|---|---|
| `restaurant/` | Dhaka Spice House, a Bangladeshi and Mughlai restaurant in Dhanmondi |
| `salon/` | Glow Studio, a women's beauty salon in Banani |

## Before going live
1. Set the phone number, WhatsApp number and links in each site's `js/config.js`.
2. Replace the images in each `images/` folder. See `IMAGES.md` for the list and prompts.
3. If the site uses a custom domain, replace the `*.vercel.app` address in `index.html` (canonical and og tags), `robots.txt` and `sitemap.xml`.

## Deploy on Vercel
New Project → import this repo → set **Root Directory** to `restaurant` (or `salon`) → Framework: **Other** → Deploy. There's no build command and no output directory to set.

## Run locally
```
npx serve restaurant
```
