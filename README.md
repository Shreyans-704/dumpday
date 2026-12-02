# DumpDay — 100 photos. One collage.

A Gen Z photo collage website. Upload 10 / 25 / 50 / 100 photos in the browser and get a
beautiful, share-ready collage in seconds. No signup, no app install, no backend —
collages are made client-side on Canvas, so photos never leave the device.

Live domain (not connected yet): **dumpday.app**

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Canvas-based collage engine (`lib/layouts.ts` + `components/CollageEditor.tsx`)
- No database, no backend, no payments yet

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (verified passing)
npm run start    # serve the production build
```

## What's in the MVP

- Landing page: hero ("100 photos. One collage.") with the real collage photo, How it works
  (3 steps), Layout Library (all 12 layouts with their real tile photos — clicking one
  loads it into the editor), Live examples (Birthday, Trip, College, Couple, Month Dump —
  tapping one opens the editor with that occasion's layout), About, Pricing, Portfolio
  (6 projects with real covers and descriptions), community gallery placeholder, feedback
  form (single step). No waitlist anywhere — the site is launching, not collecting one.
- Working collage editor: drag-and-drop / file upload for 4–100 photos, 12 layouts, 5 sizes
  (Post 1:1, Post 4:5, Story 9:16, Wallpaper 9:19.5, Poster A4), Shuffle, drag-to-swap,
  remove photo, sample photos, PNG/JPG HD export with a small DumpDay watermark on free exports.
  Magazine Cover renders as a newspaper cover (DumpDay masthead, hero photo, headline);
  Film Strip renders as real black strips with white sprocket holes; Y2K Sticker Bomb adds
  thick white sticker borders, tilts and star badges on the gradient — in the preview and
  in the export.
- Dark mode toggle (header), mobile-first, hero contrast fixed vs the Wix prototype.
- Scroll animations: sections reveal on scroll with staggered slide/zoom/tilt; the hero
  collage drifts and lags behind the scroll; photos shift inside their frames with a
  subtle continuous drift. Respects prefers-reduced-motion and never hides content.
- Feedback form (Template Request / Bug Report / Idea, validated, stored in browser
  localStorage for now).
- Placeholder pages for Razorpay readiness: /about, /contact, /pricing, /terms, /privacy,
  /refunds. Pricing mentions UPI; no checkout is built yet.

## Next steps

### 1. Push to GitHub (from your computer)

```bash
cd dumpday
git init
git add .
git commit -m "DumpDay MVP: landing + working collage editor"
git branch -M main
git remote add origin https://github.com/Shreyans-704/dumpday.git
git push -u origin main
```

Create the empty `dumpday` repo on github.com/Shreyans-704 first. `node_modules/` and
`.next/` are git-ignored — do not commit them.

### 2. Deploy to Vercel

- Go to vercel.com → Add New → Project → Import the `dumpday` GitHub repo.
- Framework preset: Next.js. No build settings to change (`npm run build`).
- Deploy, test the preview URL, then in Vercel → Domains add `dumpday.app` and follow the
  DNS instructions in Name.com. Do this only when the preview is approved.

### 3. Download as a zip (no GitHub / Vercel)

Zip the project folder **without** `node_modules/` and `.next/` (about 508 MB with them,
under 1 MB without), then unzip on your computer and run `npm install && npm run dev`.
