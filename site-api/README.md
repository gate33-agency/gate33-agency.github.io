# Gate33 site API

A small Cloudflare Worker that gives the static site two things it cannot do alone. Nothing is stored here.

- `POST /form`: the contact form, the proposal sheet and the Academy registration. Each request is checked (Cloudflare Turnstile, a hidden honeypot field, required fields, email format, length limits, five sends per address every ten minutes) and emailed to the team through Cloudflare Email Routing (send_email binding `MAILER`, from forms@gate33.net to gate33agency@gmail.com, the inbox hello@gate33.net forwards to). No outside mail service or key. The email's reply-to is the visitor's address.
- `POST /ask`: Ask Gate's AI replies. The Worker reads the site's own text from `https://gate33.net/askgate-kb/<lang>.txt` (made at every build by `scripts/build-askgate-kb.mjs`, so prices and offers changed in edit mode are included), and asks Claude with fixed rules: answer only from the site, formal MSA or UK English, no invented prices or promises, short replies, one optional card. Twenty questions per address every ten minutes. If anything fails, Ask Gate falls back to its built-in replies.

Only requests from the site's own addresses (`ALLOWED_ORIGINS`) are accepted.

## Deploy (Cloudflare Workers Builds, from this repo)

Live set-up (20 Dec 2026): Worker `gate33-site-api` is connected to the GitHub repo with root directory `site-api`; every push to main redeploys it with `wrangler.toml` (custom domain api.gate33.net, MAILER binding, vars).

1. Email needs nothing extra: Email Routing is on for gate33.net and gate33agency@gmail.com is a verified destination. MAIL_TO must stay a verified destination.
2. Spam check: Cloudflare → Turnstile widget for gate33.net. Its secret is the Worker secret `TURNSTILE_SECRET`; its site key is the Pages build variable `PUBLIC_TURNSTILE_SITE_KEY`.
3. AI: Anthropic Console (platform.claude.com) account in Gate33's name, prepaid credit, **monthly spend limit**. The API key is pasted by Gate33 directly into the Worker secret `ANTHROPIC_API_KEY` (Workers → gate33-site-api → Settings → Variables and Secrets), never into chat or files. Then set `ASK_ON = "1"` in wrangler.toml.
4. Site: Pages build variables `PUBLIC_SITE_API=https://api.gate33.net` and `PUBLIC_TURNSTILE_SITE_KEY`, then redeploy.
5. Cloudflare → Security → WAF → Rate limiting rules: limit `api.gate33.net/*` per IP. The in-Worker limits are per instance only.

## Test locally

The Worker runs unchanged on Node 22. Build the site with `PUBLIC_SITE_API=http://localhost:8788` and run the Worker with fake mail, Turnstile and Claude endpoints (`MAIL_API`, `TURNSTILE_API`, `ANTHROPIC_API` vars). Without `MAIL_API` the Worker builds a MIME message and calls `env.MAILER.send()`.
