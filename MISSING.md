# Missing Content & Assets (`MISSING.md`)

Everything below was **not** found in `VIRAJ_THUKRUL.pdf` or on `github.com/virajthukrul0404-stack`, so it is either left `null` or clearly marked as a `[PLACEHOLDER]` in `src/data/content.ts`. Supply these whenever ready (now or after the UI is built):

1. **Personal Photos & Avatar**
   - **Round Avatar**: used in the CTA (`Let's create something real.`) and scroll progress knob on the Home/About timeline. (GitHub avatar `https://avatars.githubusercontent.com/u/255799034?v=4` is currently used as a fallback; supply a local `/public/images/avatar.jpg` if preferred.)
   - **Quick Glance Fan**: supplied via `public/assets/portraits/portrait-1.jpg` through `portrait-4.jpg`.

2. **Project Mockup Screenshots (2 phone + 1 laptop per project, plus 3 Bento cards)**
   - **Clario** (`https://clario-blond.vercel.app`): 1 desktop screenshot + 2 mobile screenshots (also used in the Bento "Built Clario" 3-phone fan).
   - **LegalEase AI** (`https://legal-ease-founders.vercel.app/`): 1 desktop screenshot + 2 mobile screenshots (note: `docs/screenshots/analyze-page.png` and `docs/screenshots/report-dashboard.png` are referenced in the LegalEase AI README).
   - **Campus Complaint System**: 1 desktop screenshot + 2 mobile screenshots (the GitHub repo lists screenshots under `./screenshots/` in its README if you want to reuse those).

3. **Live URL for Campus Complaint System**
   - Supplied: `https://college-complaint-system-uf8j.onrender.com/` (rendered via `liveUrl` in `src/data/content.ts`).

4. **Testimonials ("The Voices Behind")**
   - Currently showing `"coming soon."` until real quotes (name, role/organization, quote, and optional avatar) are supplied.

5. **Optional Pages / Socials**
   - **Additional Socials**: X (Twitter), Instagram, or Telegram links for `/links` and the footer (only LinkedIn, GitHub, and Email were provided).
   - **Blogs (`/blogs`)**: Populated with 3 experience posts (FixForward 2026 / Clario, Google Build with AI Bootcamp Mumbai, OpenAI Codex Meetup Mumbai).
   - **Uses (`/uses`)**: Software/stack items are populated from your resume; hardware/desk gear (`Laptop, Monitor, Peripherals`) is marked as `[PLACEHOLDER]`.
   - **Guestbook (`/guestbook`)**: Static local preview entries vs. connecting a backend/database later.
