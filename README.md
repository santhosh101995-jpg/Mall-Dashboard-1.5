# M3M Mall Intelligence — PWA + Google Sheets

This is the M3M Mall Intelligence dashboard, configured as:

- A **Progressive Web App** (PWA) — installs to the home screen on iOS and Android, opens fullscreen, works offline.
- A **Google Sheets-backed** data layer — paste numbers into a sheet, the app reads them live. No code commits needed for monthly updates.

---

## All files are at the repo root (no subfolders)

```
App.jsx                       — the full dashboard component
main.jsx                      — entry point; registers the service worker
index.html                    — loads /main.jsx; SET YOUR GOOGLE SHEET URL HERE
package.json
vite.config.js                — configured to copy root files into dist on build
vercel.json                   — Vercel SPA routing + correct headers for PWA files
.gitignore
manifest.webmanifest          — PWA install metadata
sw.js                         — service worker (offline caching)
apple-touch-icon.png          — iOS home-screen icon (180×180)
icon-192.png                  — standard PWA icon
icon-512.png                  — high-res PWA icon
icon-maskable-512.png         — Android adaptive icon
m3m_store_data_template.csv   — paste this into your Google Sheet
README.md                     — this file
```

GitHub web upload accepts these directly — no folders to worry about.

---

## Initial deploy (one-time)

1. Upload all files to GitHub (existing repo or new one).
2. On Vercel: Import the repo → Framework Preset **Vite** → Deploy.
3. The app is live with the bundled snapshot data (Aug'25 – Apr'26).

---

## Setting up the Google Sheet (one-time, ~10 minutes)

### Step 1 — Create the sheet

1. Go to `sheets.google.com` → New sheet.
2. File → Import → Upload → choose `m3m_store_data_template.csv` from this package.
3. Select **Replace spreadsheet** → Import data.
4. The sheet now has all 411 stores with 9 months of sales data.

### Step 2 — Publish the sheet as CSV

1. In Google Sheets: **File → Share → Publish to web**
2. In the dialog:
   - First dropdown: **Sheet1** (or whichever tab has your data)
   - Second dropdown: **Comma-separated values (.csv)**
3. Click **Publish** → Confirm → Copy the URL it shows.

The URL looks something like:
```
https://docs.google.com/spreadsheets/d/e/.../pub?gid=0&single=true&output=csv
```

### Step 3 — Point the app at your sheet

1. On GitHub, open `index.html`.
2. Click the pencil icon to edit.
3. Find this line:
   ```js
   window.__M3M_SHEET_URL__ = '';
   ```
4. Paste your published CSV URL between the quotes:
   ```js
   window.__M3M_SHEET_URL__ = 'https://docs.google.com/spreadsheets/d/e/.../pub?output=csv';
   ```
5. Scroll down → **Commit changes**. Vercel redeploys automatically.

The app will now fetch from your sheet on every page load.

---

## Monthly updates

Every month:

1. Open your Google Sheet.
2. Add a new column to the right (e.g. `May'26` next to `Apr'26`).
   **Format must be `Mmm'YY` exactly** — three-letter month, apostrophe, two-digit year.
   Examples that work: `Jan'27`, `Dec'25`, `May'26`.
   Examples that DON'T work: `May-26`, `May 2026`, `5/26`.
3. Paste the new month's sales figures down the column (one per store).
4. Save.

That's it. No code, no commits, no deploys.

---

## Installing the app on a phone (PWA)

### iPhone

1. Open the Vercel URL in **Safari** (not Chrome — must be Safari on iOS).
2. Tap the **Share** button (square with up arrow) at the bottom.
3. Scroll down → **Add to Home Screen**.
4. Edit the name if you want (default: "M3M Intel") → Add.

### Android

1. Open the Vercel URL in **Chrome**.
2. Tap the three-dot menu → **Add to Home Screen** / **Install app**.
3. Confirm.

### Offline behaviour

Once installed, the app caches itself on first launch and works offline with the last data it successfully fetched.

---

## Local development

```bash
npm install
npm run dev          # development server with hot reload at http://localhost:5173
npm run build        # production build to ./dist
npm run preview      # preview the production build locally
```

---

## Troubleshooting

**"Using bundled snapshot · could not reach live sheet" banner appears.**
- The published-to-web URL hasn't been pasted into `index.html` yet — still empty `''`.
- Sheet isn't published (File → Share → Publish to web wasn't completed).
- The URL is the regular sheet share link, not the published CSV URL. The right URL contains `/pub?` and `output=csv`.

**Data isn't refreshing on phone after I updated the sheet.**
Google takes 1–5 minutes to refresh the published CSV after edits. Also: close and reopen the PWA.

**Phone doesn't show "Add to Home Screen".**
- iOS: must be Safari, not Chrome.
- Android: must be Chrome. Site must be served over HTTPS — Vercel handles this.

**I added a new store / new month but it didn't appear.**
- `project` column must match one of the 6 exact names (no typos, no extra spaces).
- New month column header must be exactly `Mmm'YY` format.
