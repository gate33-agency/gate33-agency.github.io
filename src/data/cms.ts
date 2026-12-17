// Edit mode (Shifaa's dashboard): the address of the Cloudflare Worker that signs her in and saves her edits to this repo.
// Set it here once the Worker is deployed (cms-worker/README.md). While empty, /login/ says the dashboard is not
// connected yet and no page loads the editor. PUBLIC_CMS_API overrides it for local tests.
export const CMS_API: string = import.meta.env.PUBLIC_CMS_API || '';
