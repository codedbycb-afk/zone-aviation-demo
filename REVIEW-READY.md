# Zone Aviation demo: dynamic features, ready for review

Branch `dynamic-features`, on top of `main` (cbb21d5). **Not pushed.** It is still a static site (GitHub Pages, no backend, no build step).
Built and tested on the mini on 2026-12-05 (vm8).

## Features

Every rate, aircraft and Zone fact comes from the existing site or the 11/23 rate sheet that is already on it. The FAA facts cite their rule.
Anything Zone still has to confirm sits in the yellow review-note style ("Needs Triston" / "Vedda to-do"), so the "Review notes: off" toggle hides it.

| # | Feature | Where | What it does | How it degrades |
|---|---|---|---|---|
| 1 | **Live field conditions** | Home, "Conditions right now", plus a pill per airport in the top bar | Latest NOAA observation for KLPR and KBKL: wind, visibility, ceiling, sky, temp/dewpoint, raw METAR when NOAA has one, and the observation time and age. The **flight category** (VFR/MVFR/IFR/LIFR) is worked out in the page from ceiling and visibility using the FAA cut-offs. The **KCLE TAF** (Cleveland Hopkins area forecast) sits in a disclosure. Refresh button, plus an auto-refresh every 10 min while the tab is visible. | Each card fetches on its own with a 10 s timeout. On failure the card says "Couldn't load live weather for KLPR (reason)" and links to aviationweather.gov, the top-bar pills hide, and the status line says it's unavailable. A report over 2.5 h old shows no category ("This report is old"). A missing ceiling or visibility gives no category, never a guessed "VFR". Without JS a `<noscript>` link goes to aviationweather.gov. Every card carries "Not for flight planning", with a link to 1800wxbrief.com. |
| 2 | **Sunrise / sunset / end of civil twilight** | Each weather card and the discovery planner | Calculated in the page (NOAA solar formula), America/New_York time, from each airport's coordinates. "Night" = end of civil twilight (14 CFR 1.1). | No network needed, so it shows even when the weather fails. |
| 3 | **Rental & membership calculator** | Rent & Own, `#calc`. Linked from each fleet card and from Learn to Fly. | Pick an aircraft, yearly hours, dual hours and an instruction rate. Shows non-member vs member totals (dues included), animated bars, a verdict, the hours where membership pays for itself, and a line-by-line breakdown. Uses only the 11/23 rates and fees. | Plain form controls, so it works with the keyboard and on any screen. Note for Triston: "Instruction is billed on top of the aircraft rate and membership is a flat yearly fee — right?" |
| 4 | **Fleet filter, sort and compare** | Rent & Own | The existing airport filter, plus sort (member rate, fuel burn, newest) and a live "Showing N of 13" count. Tick up to 3 aircraft and a sticky bar opens a **comparison dialog** (base, year, avionics, burn, both rates, membership fee, break-even hours, "lowest" markers). Smooth re-ordering through the View Transitions API. | No View Transitions support, or reduced motion: it re-renders instantly. The dialog is a native `<dialog>` (focus trap, Esc, focus goes back to the button). |
| 5 | **Animated hero** | Home | An SVG KLPR→KBKL route with a plane flying it in both directions. The "25 nm apart" figure is computed from the coordinates. Count-up stats: years since 1997, aircraft, airports, simulators, all computed from site data. | Reduced motion: the plane sits still mid-route and the stats show final numbers. The animation pauses when the hero is off-screen or the tab is hidden. |
| 6 | **"Your path to the left seat"**: 8-step Private Pilot timeline | Learn to Fly, `#path` | Accessible tabs (arrow keys, Home/End) with a progress track: Discovery → Medical → Ground → Dual → Solo → Cross-country → Written → Checkride. Each step has a plain explanation, FAA minimums and a source line (14 CFR 61.23/61.35/61.83/61.87/61.103/61.109, or "Zone Aviation …"). The last step's button is "Start with a discovery flight". | Without JS a `<noscript>` line shows. Note for Triston: confirm the order, add typical weeks per step. |
| 7 | **Discovery flight planner** | Every "Book/Request a discovery flight" button | A 4-step dialog: airport (each with today's sunset and live category) → who's flying (me / gift, passenger) → when (days, time of day, today's sunset) → review. **It ends in the existing contact method:** it fills the Contact form (topic, airport, message), routes there and focuses Name. It also offers tel: links for the airport and a `mailto:info@zoneaviation.com` with the details filled in. | Without JS (or without `<dialog>`), the buttons stay plain links to `#contact`, as before. |
| 8 | **FAQ accordion + scroll reveal** | Learn to Fly FAQ; cards site-wide | The FAQ keeps one item open at a time (`<details name>`), with a smooth open where supported (`interpolate-size`) and +/× markers. Cards, tables and panels fade in as they scroll into view. | Reduced motion, or no IntersectionObserver: everything is visible at once. The reveal only adds `opacity:0` when JS is running (`.js` class), so content is never hidden without JS. |

Also improved along the way: a skip link, focus moves to the page `<h1>` on route change, `document.title` per page, Esc closes the phone menu, airport phone numbers are `tel:` links, scrollable tables can be focused with the keyboard, footer heading order is fixed, and small teal text on the light background moved from #007C99 (4.46:1, fails AA) to #00687F (5.89:1). Brand teal is unchanged on buttons and fills.

## Security (static site)

- **Strict CSP** via `<meta http-equiv>`: `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src https://api.weather.gov; base-uri 'none'; form-action 'self'; object-src 'none'; manifest-src 'none'; media-src 'none'; worker-src 'none'; require-trusted-types-for 'script'; trusted-types 'none'`.
  - The only outside host the page talks to is `api.weather.gov`.
  - No `'unsafe-inline'` and no `'unsafe-eval'`. All 40 old inline `style=""` attributes became classes, and the inline `<script>` moved to `js/app.js` + `js/data.js`.
  - **Trusted Types `'none'`**: the browser refuses every HTML-string sink (`innerHTML`, `insertAdjacentHTML`, string timers…), so an HTML-injection bug can't be added later by accident. Verified in Chromium.
- **No innerHTML anywhere.** Every node is built with the DOM API (a small `h()` helper that turns strings into text nodes and throws on `on*` attributes).
- **Weather data is handled as untrusted:**
  - Numbers are checked with `Number.isFinite`.
  - Sky-cover codes are whitelisted.
  - The raw METAR is shown only if it matches `^[A-Z0-9 /+\-$=]{10,300}$`.
  - The TAF ID must be a UUID, and TAF text is stripped to `[A-Z0-9 /+-=\n]` and capped at 1,500 characters.
  - Everything reaches the page through `textContent` only.
  - Fetches use `credentials:'omit'`, `referrerPolicy:'no-referrer'` and a 10 s abort.
- **No inline event handlers, no eval, no `new Function`, no trackers or analytics, no third-party scripts.**
- **No runtime CDN:** the Google Fonts link is gone. Roboto / Roboto Condensed / Roboto Mono are vendored as latin-subset woff2 in `fonts/` (Fontsource 5.3.0, OFL-1.1, licence in `fonts/OFL.txt`, 8 files, 190 KB). So no SRI is needed: nothing external is loaded.
- **External links:** all are `target="_blank" rel="noopener noreferrer"`, and `<meta name="referrer" content="strict-origin-when-cross-origin">` is set.
- **`noindex, nofollow`** is kept.
- **Contact details:** no emails beyond `info@zoneaviation.com`. The contact form is still preview-only and sends nothing.
- **Secrets check:**
  - The working tree and the full git history (`git log --all -p`) were grepped for keys, tokens, passwords, `ghp_`/`github_pat`, AWS keys and private-key headers: **none found**.
  - The history holds only `index.html`, `img/` and `.nojekyll`.
  - The aircraft photos carry no GPS EXIF.
- **Known limits, needing a host with real headers (GitHub Pages can't set them):**
  - `frame-ancestors` (clickjacking), HSTS preload and `X-Content-Type-Options` can't be set from a `<meta>` tag. Meta-CSP ignores `frame-ancestors`, so it's left out rather than logging a warning.
  - If the site moves to Netlify or Cloudflare Pages, add those as headers.
- **For Cam to know (not changed):**
  - The one existing commit's author is `Cam <cam@Camariass-MacBook-Pro.local>`, a laptop hostname, not a secret.
  - `img/site/` (2.6 MB of old zoneaviation.com originals) is published but unused by the page. Prune it if you like.

## Tests

The harness is `review/harness/test.mjs`: Playwright 1.65.2 with Chromium (headless shell 159) and WebKit, plus axe-core 4.14.1. It ran against a local static server.

**Result: 158 checks, 0 failures** (`review/test-results.txt`):

- **Phone 390×844 and desktop 1366×900, in both engines, on all 5 pages:**
  - no sideways scroll (every element is measured);
  - all images load;
  - internal `#` links resolve;
  - every `_blank` link has `noopener noreferrer`;
  - **0 CSP violations, 0 console errors or warnings, 0 failed requests, 0 4xx/5xx**.
- **Live weather rendered** from NOAA in both engines. At test time (≈8:10 PM ET 12/05): KLPR **IFR** (OVC 600, 10+ sm) and KBKL **MVFR** (OVC 2,300). This matches aviationweather.gov's METARs (KLPR OVC006, KBKL OVC023).
- **Weather API blocked:** both cards show the aviationweather.gov fallback link, sun times still show, the TAF shows its failure link, the pills hide, and there are no uncaught errors.
- **Interactions** (Chromium and WebKit, phone and desktop):
  - Planner: validates step 1, shows one step at a time, offers the mailto, fills the contact form and focuses Name.
  - Contact preview message works.
  - Fleet: KBKL filter gives 7 aircraft; member-rate sort puts the CTLS first; compare shows Warrior 30 h / SR22 23 h break-even and is visible; Esc closes it.
  - Calculator: Warrior, 40 h, 25 dual gives $10,333 non-member vs $10,133 member, "saves $200 … from 30 hours".
  - Path tabs move with the arrow keys; the FAQ keeps one item open; the first Tab lands on the skip link.
- **Reduced motion:** the plane stays static and the stats show final values. With motion allowed, the plane moves.
- **Chromium CSP/Trusted Types:** `insertAdjacentHTML` throws, and string timers and injected inline `<script>` never run.
- **axe** (WCAG 2 A/AA + best practice) on all 5 pages × 2 sizes × 2 engines: **0 violations**.
- **Harness note:** WebKit logs one "inline style refused" per screenshot. That style is injected by Playwright's screenshot code: a probe showed 0 violations before a screenshot and 1 after. The harness discounts exactly those (21) and reports them as a note. The page itself has none.

To rerun: `cd review/harness && npm i playwright axe-core && npx playwright install chromium webkit`, serve the repo root (`python3 -m http.server <port> --bind 127.0.0.1`), then run `node test.mjs http://127.0.0.1:<port>/ ../`.

## Screenshots

These are in `review/`, which is gitignored (46 MB) so it isn't published to Pages. Each is named `<engine>-<size>-<shot>.png` for `chromium`/`webkit` × `phone`/`desktop`:

- `home`, `learn-to-fly`, `rent-own`, `about`, `contact`: full page, reduced motion;
- `hero-motion`: first screen with the animation running;
- `planner-review`: the planner's last step;
- `compare`: the comparison dialog (Warrior vs SR22);
- `calculator`;
- `path`: the timeline on step 3;
- `chromium-desktop-weather-offline.png`, `webkit-desktop-weather-offline.png`: NOAA blocked, the fallback state.

## Files

`index.html` (markup + CSP), `css/site.css`, `js/data.js` (all site data, frozen), `js/app.js` (behaviour), `fonts/` (vendored), `.gitignore`, `REVIEW-READY.md`. No new images.
