# Viraj Thukrul — Portfolio

Personal portfolio for **Viraj Thukrul** (`virajthukrul0404@gmail.com`), built with **React 18, Vite, TypeScript, React Router, Tailwind CSS, GSAP + ScrollTrigger, Framer Motion, Lenis, Three.js (`@react-three/fiber` / `drei`), and Lucide Icons**.

---

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## 1. How to Edit Content

All portfolio copy, links, skills, projects, timeline entries, testimonials, and footer columns live in a single typed file:

- [`src/data/content.ts`](src/data/content.ts)

Key sections inside `siteContent`:
- `profile` — Name, monogram (`VT`), Mumbai location, email, `showPhone` toggle (`false` by default), GitHub username (`virajthukrul0404-stack`), and `avatarImage`.
- `hero` — Top pill badge (`Top 5 · FixForward 2026`), display headline, and corner captions.
- `bento` — Profile card, `PHILOSOPHY +` interactive chips, `Available for work` card, remote timezones (`UK`, `India`, `USA`), and featured `Built Clario` card.
- `projects` — Clario, LegalEase AI, and Campus Complaint System (summary, bullets, tech stack, GitHub & live URLs, accent gradients, and mockup image slots).
- `skills`, `ribbons`, `quickGlance`, `testimonials`, `curtains`, `aboutPage`, `blogsPage`, `usesPage`, and `footer`.

See [`MISSING.md`](MISSING.md) for the exact list of placeholder items and missing assets you can supply anytime.

---

## 2. How to Replace Photos & Project Mockups

1. Place your image files inside `public/images/` (for example: `public/images/avatar.jpg`, `public/images/glance-1.jpg`, `public/images/clario-desktop.png`).
2. Update the matching paths in [`src/data/content.ts`](src/data/content.ts):
   - **Avatar** (CTA & timeline knob): set `profile.avatarImage: "/images/avatar.jpg"`.
   - **Quick Glance Fan (3 portrait photos)**: replace `src: null` entries inside `quickGlance.photos` with `"/images/glance-1.jpg"`, etc., and set `isPlaceholder: false`.
   - **Project Mockups** (2 mobile + 1 desktop per project): update `mockups.desktop`, `mockups.mobilePrimary`, and `mockups.mobileSecondary` inside each entry in `projects`, and set `isPlaceholder: false`.
   - **Testimonials**: replace the `isPlaceholder: true` items in `testimonials.items`.
   - **Last Played Song**: currently set to **Humraah** by **Sachet Tandon** (*Malang*) using `public/images/humraah.webp` as the default fallback.

---

## 3. Live Spotify Connectivity (Optional)

The `"Last Played"` card automatically polls `/api/spotify` ([`api/spotify.ts`](api/spotify.ts)) when deployed on Vercel and falls back to **Humraah** whenever Spotify env vars are not set.

To enable live **Now Playing / Recently Played** from your Spotify account:
1. Create an app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and add `http://127.0.0.1:3000/callback` (or any localhost redirect URI).
2. Authorize your account once with scopes `user-read-currently-playing user-read-recently-played` to obtain a **Refresh Token**.
3. Add these 3 Environment Variables in your Vercel Project Settings:
   - `SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
   - `SPOTIFY_REFRESH_TOKEN`
4. Redeploy — the card will automatically display your live Spotify track, artist, album art, and direct track link!

---

## 4. Deploy to Vercel

This repo includes [`vercel.json`](vercel.json) with SPA rewrites (`/(.*) -> /index.html`) so direct navigation and refreshes on `/about`, `/projects`, `/links`, etc. work out of the box.

### Option A — Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

### Option B — GitHub + Vercel Dashboard
1. Push this repository to GitHub.
2. Import the project in [vercel.com/new](https://vercel.com/new).
3. Keep default Vite settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.
