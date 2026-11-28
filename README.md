[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/taozhupipi/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/taozhupipi/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# DealBeacon — Black Friday 2026 deal finder

A static deal finder for Black Friday and Cyber Monday 2026, built for the [make.fun black-friday-deal-finder-01 bounty](https://make.fun/bounty/black-friday-deal-finder-01) ($250 USDC).

Every deal on the site was found and checked by hand on Nov 28, 2026: the price was read at the store itself or in a deals source that names the store. Each card shows the product, its store, a link to it there, the sale price, the usual price, the discount, when the price was checked, where it was read — and an honest verdict: **New low**, **Strong price**, **Routine sale**, or **Watch the was-price** when the was-price itself needs a second look.

## What it does

- 37 checked deals across Tech, Home & Kitchen, and Toys, from Amazon, Best Buy, Target and Walmart
- Search by product, brand or store; filter by category, store and minimum discount; sort by biggest discount, biggest saving, or price
- A detail page for every deal (`#/deal/<id>`) with the full check note
- A strip of sitewide sale events (Nike, adidas, Ulta) kept separate from the checked product deals
- Works on desktop and on a phone, from static files with no network request

## Run it

Serve `app/` with any static server and open `index.html` — for example, from the repository root:

```sh
python3 -m http.server 8080 --directory app
```

then open http://localhost:8080.

(There is no build step and no dependency to install. The site loads nothing from another origin; store links are plain links, not loads.)

## Hand it in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`vendor/makefun-frontend.ts` is the kit's copy, unchanged.

## Layout

- `app/index.html` — the page: hero, search and filters, best picks, all deals, sitewide sales, method note
- `app/styles.css` — all styling, system fonts, no webfonts, no images
- `app/app.js` — rendering, search, filters, sorting, hash-routed deal pages
- `app/deals.js` — the 37 checked deals plus the 3 sitewide sale events
- `screenshots/` — 4 real browser renders of the site (desktop home, filtered view, deal page, phone view)
- `main.ts` — the hand-in program

