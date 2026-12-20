// The commit this build came from (Cloudflare Pages: CF_PAGES_COMMIT_SHA). Edit mode polls it after a save to know when the new version is live.
export const GET = () => new Response(process.env.CF_PAGES_COMMIT_SHA ?? process.env.GITHUB_SHA ?? 'local', { headers: { 'content-type': 'text/plain' } });
