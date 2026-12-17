// The commit this build came from. Edit mode polls it after a save to know when the new version is live.
export const GET = () => new Response(process.env.GITHUB_SHA ?? 'local', { headers: { 'content-type': 'text/plain' } });
