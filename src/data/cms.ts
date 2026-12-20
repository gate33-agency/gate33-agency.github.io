// Edit mode (Shifaa's dashboard): the address of the Cloudflare Worker that signs her in and saves her edits to this repo.
// Set it here once the Worker is deployed (cms-worker/README.md). While empty, /login/ says the dashboard is not
// connected yet and no page loads the editor. PUBLIC_CMS_API overrides it for local tests.
export const CMS_API: string = import.meta.env.PUBLIC_CMS_API || 'https://edit.gate33.net';

// Site API (site-api/ Worker): sends the forms to the team by email and gives Ask Gate its AI replies.
// While empty, the forms stay in preview (nothing is sent; the Academy form opens WhatsApp) and Ask Gate uses its
// built-in replies. PUBLIC_SITE_API / PUBLIC_TURNSTILE_SITE_KEY override them for local tests.
export const SITE_API: string = import.meta.env.PUBLIC_SITE_API ?? 'https://api.gate33.net'; // live 20 Dec 2026 (Worker gate33-site-api)
export const TURNSTILE_KEY: string = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '0x4AAAAAAG499HwNIjLU0zZH'; // public site key, widget "gate33.net forms"
