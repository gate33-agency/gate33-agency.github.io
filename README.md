# Gate33 website

The website of Gate33 Agency, a creative and marketing agency serving Israel, the UAE and the GCC. Bilingual: English (`/en/`) and Arabic (`/ar/`, right to left), built from one codebase with one set of components.

**Status: pre-launch.** The site is live for review at https://gate33-agency.github.io and will move to https://gate-33.com on Cloudflare Pages. Search engines are blocked (`robots.txt` + `noindex`) until launch.

## Stack

- [Astro](https://astro.build) 5, static output: every page is plain HTML at build time, no server.
- TypeScript data files for all copy, prices and facts (`src/data`, `src/content/cms`).
- Hand-written CSS with design tokens (`src/styles/tokens.css`), full RTL support, no CSS framework.
- GSAP + Lenis for motion, with reduced-motion and no-JavaScript fallbacks. Self-hosted fonts (Montserrat, Readex Pro).
- Two Cloudflare Workers for the few things a static site cannot do:
  - `cms-worker/`: edit mode. The owner signs in at `/login/` and edits prices, offers, testimonials, project details and contact details on the page itself; the Worker commits the change and the site redeploys.
  - `site-api/`: forms → email (Resend, with Cloudflare Turnstile spam checks) and Ask Gate's AI replies (Claude API).

## Run locally

```
npm ci
npm run dev      # http://localhost:4321
npm run build    # checks sample content, builds dist/, writes dist/askgate-kb/ (Ask Gate's knowledge text)
npm run preview
```

Useful URL flags: `?entry=off` skips the gate animation, `?cur=aed` shows AED instead of shekels.

## Structure

```
src/pages            routes: /[lang]/… plus /login/, sitemap, 404
src/components       page templates and UI parts (Header, HomePage, CasePage, AskGate, Drawer, …)
src/data             bilingual copy and site data (services, campaigns, academy, cases, legal, Ask Gate)
src/content/cms      the four JSON files edit mode can change (pricing, testimonials, cases, contact)
src/scripts          interface scripts; motion/ holds the GSAP motion system; site-api.js talks to the site API
src/styles           tokens.css, global.css (imports global/*.css in cascade order) and one file per page type
public               fonts, images, video, share images, boot.js / cur.js / login.js, edit mode, _headers, _redirects
cms-worker           edit mode API (Cloudflare Worker) + README
site-api             forms + Ask Gate API (Cloudflare Worker) + README
scripts              asset pipeline, Ask Gate knowledge builder, QA scripts
```

## Content rules

- English is UK English; Arabic is formal Modern Standard Arabic for a Gulf audience; Western digits in both.
- Every number, price or quote that is not confirmed is marked sample in the data and checked by `scripts/check-samples.mjs`.
- English and Arabic always carry the same content.

## Security

- Content Security Policy in `public/_headers` (applied by Cloudflare Pages): scripts, styles and fonts from the site only, no inline scripts or styles, no framing. Third parties allowed: Cloudflare Turnstile and the two Worker addresses.
- Data embedded in pages is escaped; user input is only ever inserted as text.
- No secrets in this repository. Tokens and keys live only as Cloudflare Worker secrets (see each Worker's README).
- Edit mode: PBKDF2 password hashes, signed sessions, origin checks, field-by-field validation, and only four data files can change.
- Forms: Turnstile check, hidden honeypot field, length limits, rate limits, HTML-escaped emails; nothing is stored.

## Deployment

Pushes to `main` build and publish through `.github/workflows/deploy.yml` (GitHub Pages during review; Cloudflare Pages at launch). URLs are root-relative, so the site must be served from a domain root. Launch steps are listed in each Worker's README.

## Rights

All client work, logos, photography and film shown here belong to Gate33 Agency and its clients. No licence is granted to reuse them.
