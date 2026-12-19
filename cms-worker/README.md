# Gate33 edit mode API

Shifaa signs in at `/login/` with an email and password. The site then opens in edit mode: every price, testimonial,
project detail and contact detail on the page can be clicked and edited, with the change shown on the page at once.
**Save and publish** sends the edits here; this Worker checks them and commits them to `main` as one commit, and the
GitHub Actions deploy publishes the site (about a minute). The page polls `/cms-version.txt` until the new commit is live.

The editor (`public/edit/edit.js` and `edit.css`) loads only in a browser that holds a valid session. Visitors never load it.

## What the Worker allows
- Only the four files in `src/content/cms/` (pricing, testimonials, cases, contact).
- The shape of each file stays the same: no fields or items added or removed, and the item identities (`id`, `name`,
  `service`, `page`, `slug`) never change. Prices must look like `4,500` (or `quote`), years `2025`, links `https://…`.
- Sessions last 30 days and are signed with `SESSION_SECRET`. Removing an editor from `USERS` ends their access at once.
- Five wrong passwords lock sign-in from that address for ten minutes.

## Deploy (once Cloudflare access is ready)
1. `cd cms-worker && npx wrangler login`
2. Make a password hash for each editor: `node hash-password.mjs` (the password is typed hidden; only the hash is printed).
3. Set the secrets:
   - `npx wrangler secret put USERS` → `[{"email":"…","name":"شفاء","hash":"pbkdf2$…"}]`
   - `npx wrangler secret put SESSION_SECRET` → a long random string (`openssl rand -base64 48`)
   - `npx wrangler secret put GITHUB_TOKEN` → the fine-grained token "Gate33 dashboard" (this repo only, Contents: read and write)
4. `npx wrangler deploy`, attach it to `edit.gate-33.com`, then put the Worker address (for example `https://edit.gate-33.com`) in `src/data/cms.ts`
   and push. Check that `ALLOWED_ORIGINS` in `wrangler.toml` lists the live site addresses.

## Test locally
Build with `PUBLIC_CMS_API=http://localhost:8787 npx astro build` and run the Worker against a test repository.
The Worker code runs unchanged on Node 22 (it uses only `fetch`, `crypto.subtle` and `Request`/`Response`).

## Security notes
- Sign-in lockout inside the Worker is per instance; add a Cloudflare rate-limiting rule for `edit.gate-33.com/login` (see site-api/README.md, step 9).
- To sign every editor out at once (lost laptop, staff change), set a new `SESSION_SECRET`.
- The GitHub token must be fine-grained: this repository only, Contents read and write, nothing else, with an expiry date.
