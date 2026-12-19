# Gate33 site API

A small Cloudflare Worker that gives the static site two things it cannot do alone. Nothing is stored here.

- `POST /form`: the contact form, the proposal sheet and the Academy registration. Each request is checked (Cloudflare Turnstile, a hidden honeypot field, required fields, email format, length limits, five sends per address every ten minutes) and emailed to the team with Resend. The email's reply-to is the visitor's address.
- `POST /ask`: Ask Gate's AI replies. The Worker reads the site's own text from `https://gate-33.com/askgate-kb/<lang>.txt` (made at every build by `scripts/build-askgate-kb.mjs`, so prices and offers changed in edit mode are included), and asks Claude with fixed rules: answer only from the site, formal MSA or UK English, no invented prices or promises, short replies, one optional card. Twenty questions per address every ten minutes. If anything fails, Ask Gate falls back to its built-in replies.

Only requests from the site's own addresses (`ALLOWED_ORIGINS`) are accepted.

## Deploy (once Cloudflare access is ready)

1. `cd site-api && npx wrangler login`
2. Email: create a Resend account in Gate33's name, verify the domain `gate-33.com` (DNS records in Cloudflare), create an API key.
3. Spam check: in Cloudflare, Turnstile → add a widget for `gate-33.com` → copy the site key and the secret key.
4. AI: create an Anthropic Console account in Gate33's name, add prepaid credit, **set a monthly spend limit**, create an API key.
5. Secrets (typed into the terminal, never into chat or files):
   - `npx wrangler secret put RESEND_API_KEY`
   - `npx wrangler secret put TURNSTILE_SECRET`
   - `npx wrangler secret put ANTHROPIC_API_KEY`
6. Check `wrangler.toml` (`MAIL_TO`, `MAIL_FROM`, `ALLOWED_ORIGINS`). Set `ASK_ON = "1"` when Ask Gate's AI should go live.
7. `npx wrangler deploy` and attach the Worker to `api.gate-33.com` (Workers → Settings → Domains).
8. In the site: set `PUBLIC_SITE_API=https://api.gate-33.com` and `PUBLIC_TURNSTILE_SITE_KEY=<site key>` as build variables in Cloudflare Pages (or as the defaults in `src/data/cms.ts`), then redeploy.
9. Cloudflare → Security → WAF → Rate limiting rules: limit `api.gate-33.com/*` and `edit.gate-33.com/login` per IP (for example 30 requests a minute). The in-Worker limits are per instance only.

## Test locally

The Worker runs unchanged on Node 22. Build the site with `PUBLIC_SITE_API=http://localhost:8788` and run the Worker with fake Resend, Turnstile and Claude endpoints (`RESEND_API`, `TURNSTILE_API`, `ANTHROPIC_API` vars).
