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
   - **Testimonials & Last Played**: replace the `isPlaceholder: true` items in `testimonials.items` and `curtains.musicCard`.

---

## 3. Deploy to Vercel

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
