// Gate33 edit mode API (Cloudflare Worker).
// Signs the editor in with email + password, reads the site data files from the repo, and saves edits as one commit
// on main (GitHub Actions then rebuilds and publishes the site). The GitHub token never leaves this Worker.
//
// Secrets (wrangler secret put …):
//   GITHUB_TOKEN    fine-grained token, only this repo, Contents: read and write
//   SESSION_SECRET  long random string used to sign sign-in sessions
//   USERS           JSON list of editors: [{"email":"…","name":"…","hash":"pbkdf2$100000$<salt b64>$<hash b64>"}]
//                   (make a hash with: node cms-worker/hash-password.mjs)
// Vars (wrangler.toml):
//   REPO, BRANCH, ALLOWED_ORIGINS (comma separated), GITHUB_API (optional, for tests)

const FILES = {
  pricing: 'src/content/cms/pricing.json',
  testimonials: 'src/content/cms/testimonials.json',
  cases: 'src/content/cms/cases.json',
  contact: 'src/content/cms/contact.json',
  site: 'src/content/cms/site.json',
};
const FILE_LABEL = { pricing: 'prices and timelines', testimonials: 'testimonials', cases: 'project details', contact: 'contact details', site: 'texts, images and sections' };
const SESSION_DAYS = 30;
const LOCKED = new Set(['id', 'name', 'service', 'page', 'slug']); // identify an item: never changed from the dashboard
const RULES = {
  price: /^(quote|[0-9]{1,3}(,[0-9]{3})*)$/, // campaigns: the regular monthly price
  amount: /^(quote|[0-9]{1,3}(,[0-9]{3})*)$/,
  price_ils: /^([0-9]{1,3}(,[0-9]{3})*)?$/,
  amount_ils: /^([0-9]{1,3}(,[0-9]{3})*)?$/,
  year: /^([0-9]{4})?$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone_tel: /^\+?[0-9]{6,15}$/,
  whatsapp_url: /^https:\/\/\S+$/,
  instagram_url: /^https:\/\/\S+$/,
  price_jan: /^[0-9]{1,3}(,[0-9]{3})*$/,
  remaining: /^[0-9]{1,3}$/, total: /^[0-9]{1,3}$/, discount: /^[0-9]{1,2}$/, visit: /^[0-9]{1,5}$/, referral: /^[0-9]{1,2}$/, cap: /^[0-9]{1,2}$/,
};
const MAX_LEN = 1500;
const failures = new Map(); // best effort, per isolate: ip -> { n, until }

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const cors = allowed.includes(origin)
      ? { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-max-age': '86400', vary: 'origin' }
      : {};
    const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors } });
    if (req.method === 'OPTIONS') return new Response(null, { status: allowed.includes(origin) ? 204 : 403, headers: cors });
    if (origin && !allowed.includes(origin)) return json({ error: 'origin' }, 403);

    const url = new URL(req.url);
    try {
      if (url.pathname === '/login' && req.method === 'POST') return json(...(await login(req, env)));
      const user = await session(req, env);
      if (!user) return json({ error: 'auth' }, 401);
      if (url.pathname === '/me' && req.method === 'GET') return json({ email: user.email, name: user.name, exp: user.exp });
      if (url.pathname === '/data' && req.method === 'GET') return json(await readAll(env));
      if (url.pathname === '/save' && req.method === 'POST') return json(...(await save(req, env, user)));
      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: 'server', detail: String(e && e.message || e).slice(0, 300) }, 500);
    }
  },
};

// ---------- sign-in ----------
async function login(req, env) {
  const ip = req.headers.get('cf-connecting-ip') || 'x';
  const f = failures.get(ip);
  if (f && f.until > Date.now()) return [{ error: 'wait' }, 429];
  let body; try { body = await req.json(); } catch { return [{ error: 'bad' }, 400]; }
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const users = JSON.parse(env.USERS || '[]');
  const u = users.find((x) => String(x.email).toLowerCase() === email);
  const ok = u ? await checkPassword(password, u.hash) : (await checkPassword(password, 'pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAA'), false);
  if (!ok) {
    const n = (f && !(f.until && f.until <= Date.now()) ? f.n : 0) + 1;
    failures.set(ip, { n, until: n >= 5 ? Date.now() + 10 * 60 * 1000 : 0 });
    await new Promise((r) => setTimeout(r, 600));
    return [{ error: 'credentials' }, 401];
  }
  failures.delete(ip);
  const exp = Date.now() + SESSION_DAYS * 864e5;
  const token = await sign({ email: u.email, name: u.name || u.email, exp }, env.SESSION_SECRET);
  return [{ token, name: u.name || u.email, email: u.email, exp }, 200];
}

async function checkPassword(password, stored) {
  const [kind, iter, saltB64, hashB64] = String(stored).split('$');
  if (kind !== 'pbkdf2') return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64d(saltB64), iterations: Number(iter) }, key, 256));
  const want = b64d(hashB64);
  if (want.length !== bits.length) return false;
  let diff = 0; for (let i = 0; i < bits.length; i++) diff |= bits[i] ^ want[i];
  return diff === 0;
}

async function hmacKey(secret) {
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET missing or too short');
  return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
async function sign(payload, secret) {
  const p = b64u(new TextEncoder().encode(JSON.stringify(payload)));
  const s = new Uint8Array(await crypto.subtle.sign('HMAC', await hmacKey(secret), new TextEncoder().encode(p)));
  return `${p}.${b64u(s)}`;
}
async function session(req, env) {
  const m = /^Bearer (.+)$/.exec(req.headers.get('authorization') || '');
  if (!m) return null;
  const [p, s] = m[1].split('.');
  if (!p || !s) return null;
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(env.SESSION_SECRET), b64ud(s), new TextEncoder().encode(p));
  if (!ok) return null;
  const user = JSON.parse(new TextDecoder().decode(b64ud(p)));
  if (!user.exp || user.exp < Date.now()) return null;
  // A removed editor loses access at once, even with a valid session.
  const users = JSON.parse(env.USERS || '[]');
  if (!users.some((x) => String(x.email).toLowerCase() === String(user.email).toLowerCase())) return null;
  return user;
}

// ---------- GitHub ----------
function gh(env) {
  const api = env.GITHUB_API || 'https://api.github.com';
  return async (path, init = {}) => {
    const r = await fetch(`${api}/repos/${env.REPO}${path}`, {
      ...init,
      headers: { authorization: `Bearer ${env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'gate33-edit-mode', 'x-github-api-version': '2022-11-28', ...(init.body ? { 'content-type': 'application/json' } : {}) },
    });
    if (!r.ok) throw new Error(`GitHub ${init.method || 'GET'} ${path.split('?')[0]}: ${r.status}`);
    return r.json();
  };
}
const head = async (env) => (await gh(env)(`/git/ref/heads/${env.BRANCH || 'main'}`)).object.sha;
async function readFile(env, name, ref) {
  const r = await gh(env)(`/contents/${FILES[name]}?ref=${ref}`);
  return JSON.parse(new TextDecoder().decode(b64d(r.content.replace(/\n/g, ''))));
}
async function readAll(env) {
  const sha = await head(env);
  const files = {};
  await Promise.all(Object.keys(FILES).map(async (n) => { files[n] = await readFile(env, n, sha); }));
  return { head: sha, files };
}

async function save(req, env, user) {
  let body; try { body = await req.json(); } catch { return [{ error: 'bad' }, 400]; }
  const names = Object.keys(body.files || {});
  if (!names.length || names.some((n) => !FILES[n])) return [{ error: 'bad' }, 400];
  const g = gh(env);
  const cur = await head(env);
  const changes = [];
  for (const n of names) {
    const now = await readFile(env, n, cur);
    if (body.base && body.base !== cur) {
      const then = await readFile(env, n, body.base);
      if (JSON.stringify(then) !== JSON.stringify(now)) return [{ error: 'conflict', file: n }, 409];
    }
    const problems = [];
    const clean = n === 'site' ? checkSite(body.files[n], problems) : check(now, body.files[n], [], problems);
    if (problems.length) return [{ error: 'invalid', file: n, problems: problems.slice(0, 20) }, 422];
    if (JSON.stringify(clean) !== JSON.stringify(now)) changes.push({ n, clean });
  }
  // New images (resized in the editor's browser: WebP, or JPEG where the browser cannot encode WebP, e.g. Safari/iPhone):
  // checked, then stored as blobs in the same commit.
  const ups = Array.isArray(body.uploads) ? body.uploads : [];
  if (ups.length > 16) return [{ error: 'invalid', problems: ['too many images at once'] }, 422];
  const blobs = [];
  let total = 0;
  for (const u of ups) {
    const m = u && typeof u.path === 'string' ? /^public\/images\/uploads\/[a-z0-9-]{1,100}-[0-9]{2,4}\.(webp|jpg)$/.exec(u.path) : null;
    if (!m || typeof u.data !== 'string') return [{ error: 'invalid', problems: ['image name'] }, 422];
    let bytes; try { bytes = b64d(u.data); } catch { return [{ error: 'invalid', problems: ['image data'] }, 422]; }
    total += bytes.length;
    const isWebp = String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (!(m[1] === 'webp' ? isWebp : isJpeg) || bytes.length > 3e6 || total > 24e6) return [{ error: 'invalid', problems: ['image must be a WebP or JPEG under 3 MB'] }, 422];
    blobs.push({ path: u.path, data: u.data });
  }
  if (!changes.length && !blobs.length) return [{ ok: true, commit: cur, unchanged: true }, 200];
  const entries = changes.map(({ n, clean }) => ({ path: FILES[n], mode: '100644', type: 'blob', content: JSON.stringify(clean, null, 2) + '\n' }));
  for (const b of blobs) {
    const blob = await g('/git/blobs', { method: 'POST', body: JSON.stringify({ content: b.data, encoding: 'base64' }) });
    entries.push({ path: b.path, mode: '100644', type: 'blob', sha: blob.sha });
  }
  const base = await g(`/git/commits/${cur}`);
  const tree = await g('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree: entries }) });
  const message = `Dashboard (${user.name}): update ${changes.map((c) => FILE_LABEL[c.n]).concat(blobs.length ? [`${blobs.length} image file(s)`] : []).join(', ')}`;
  const commit = await g('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: tree.sha, parents: [cur], author: { name: `${user.name} (Gate33 dashboard)`, email: user.email } }) });
  await g(`/git/refs/heads/${env.BRANCH || 'main'}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });
  return [{ ok: true, commit: commit.sha }, 200];
}

// The new data must keep the exact shape of the current file: same keys, same list lengths (except plain text lists),
// same item identities, same value types; text is trimmed of control characters and checked against field rules.
function check(now, next, path, problems) {
  const where = path.join('.') || '(root)';
  if (Array.isArray(now)) {
    if (!Array.isArray(next)) { problems.push(`${where}: list expected`); return now; }
    const textList = now.every((x) => typeof x === 'string');
    if (textList) {
      if (next.length < 1 || next.length > 12 || !next.every((x) => typeof x === 'string')) { problems.push(`${where}: 1–12 text options`); return now; }
      return next.map((x, i) => text(x, [...path, i], problems));
    }
    if (next.length !== now.length) { problems.push(`${where}: items cannot be added or removed`); return now; }
    return now.map((x, i) => check(x, next[i], [...path, i], problems));
  }
  if (now && typeof now === 'object') {
    if (!next || typeof next !== 'object' || Array.isArray(next)) { problems.push(`${where}: object expected`); return now; }
    const a = Object.keys(now).sort().join(), b = Object.keys(next).sort().join();
    if (a !== b) { problems.push(`${where}: fields cannot be added or removed`); return now; }
    const out = {};
    for (const k of Object.keys(now)) {
      if (LOCKED.has(k)) { if (next[k] !== now[k]) problems.push(`${where}.${k}: cannot be changed`); out[k] = now[k]; continue; }
      out[k] = check(now[k], next[k], [...path, k], problems);
    }
    return out;
  }
  if (typeof now === 'boolean') { if (typeof next !== 'boolean') problems.push(`${where}: true/false expected`); return typeof next === 'boolean' ? next : now; }
  return text(next, path, problems);
}
function text(v, path, problems) {
  const where = path.join('.');
  if (typeof v !== 'string') { problems.push(`${where}: text expected`); return ''; }
  const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (s.length > MAX_LEN) problems.push(`${where}: too long`);
  const rule = RULES[path[path.length - 1]];
  if (rule && !rule.test(s)) problems.push(`${where}: format`);
  return s;
}

// site.json: free text (original -> new, per language), replaced images (original base -> uploaded files), hidden sections.
const ctl = (v) => String(v).replace(/[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
function checkSite(next, problems) {
  const out = { text: { en: {}, ar: {} }, images: {}, hidden: [] };
  if (!next || typeof next !== 'object' || Array.isArray(next)) { problems.push('site: object expected'); return out; }
  let n = 0;
  for (const lang of ['en', 'ar']) {
    const m = next.text && next.text[lang];
    if (m == null) continue;
    if (typeof m !== 'object' || Array.isArray(m)) { problems.push(`text.${lang}: object expected`); continue; }
    for (const [k, v] of Object.entries(m)) {
      if (++n > 4000) { problems.push('text: too many entries'); break; }
      const kk = ctl(k), vv = typeof v === 'string' ? ctl(v) : '';
      if (!kk || kk.length > 1500 || !vv || vv.length > 3000) { problems.push(`text.${lang}: empty or too long`); continue; }
      out.text[lang][kk] = vv;
    }
  }
  const imgs = next.images || {};
  if (typeof imgs !== 'object' || Array.isArray(imgs)) problems.push('images: object expected');
  else for (const [k, v] of Object.entries(imgs).slice(0, 500)) {
    const ok = /^[a-z0-9][a-z0-9/_-]{0,120}$/i.test(k) && v && /^uploads\/[a-z0-9-]{1,100}$/.test(v.base) && Array.isArray(v.widths) && v.widths.length >= 1 && v.widths.length <= 6
      && v.widths.every((w) => Number.isInteger(w) && w >= 16 && w <= 2400) && Number.isInteger(v.w) && Number.isInteger(v.h) && v.w > 0 && v.h > 0 && v.w <= 10000 && v.h <= 10000;
    if (!ok) { problems.push(`images.${k}: invalid`); continue; }
    out.images[k] = { base: v.base, widths: v.widths.slice().sort((a, b) => a - b), w: v.w, h: v.h, ...(v.ext === 'jpg' ? { ext: 'jpg' } : {}) };
  }
  const SEC = /^\/[a-z0-9/_-]*:[0-9]{1,3}:[a-z0-9_-]{1,60}$/i;
  const hid = next.hidden || [];
  if (!Array.isArray(hid) || hid.length > 500 || !hid.every((x) => typeof x === 'string' && SEC.test(x))) problems.push('hidden: invalid');
  else out.hidden = [...new Set(hid)];
  // Hidden bits of text (menu links, lines), per language.
  out.hideText = { en: [], ar: [] };
  for (const lang of ['en', 'ar']) {
    const l = (next.hideText || {})[lang] || [];
    if (!Array.isArray(l) || l.length > 500) { problems.push(`hideText.${lang}: invalid`); continue; }
    out.hideText[lang] = [...new Set(l.map((x) => (typeof x === 'string' ? ctl(x) : '')).filter((x) => x && x.length <= 1500))];
  }
  // Brand colours: four tokens, six-digit hex.
  out.theme = {};
  for (const [k, v] of Object.entries(next.theme || {})) {
    if (!/^(lavender|ink|purple|yellow)$/.test(k) || !/^#[0-9a-f]{6}$/i.test(String(v))) { problems.push(`theme.${k}: invalid`); continue; }
    out.theme[k] = String(v).toLowerCase();
  }
  // Section backgrounds (light tones only) and section order per page.
  out.bg = {};
  for (const [k, v] of Object.entries(next.bg || {}).slice(0, 500)) {
    if (!SEC.test(k) || !/^(lavender|white|soft)$/.test(v)) { problems.push('bg: invalid'); continue; }
    out.bg[k] = v;
  }
  out.order = {};
  for (const [k, v] of Object.entries(next.order || {}).slice(0, 100)) {
    if (!/^\/[a-z0-9/_-]*$/i.test(k) || !Array.isArray(v) || v.length > 40 || !v.every((x) => typeof x === 'string' && SEC.test(x) && x.startsWith(k + ':'))) { problems.push('order: invalid'); continue; }
    out.order[k] = [...new Set(v)];
  }
  out.header = /^(start|end)$/.test(next.header || '') ? next.header : '';
  out.heroMedia = next.heroMedia === 'image' ? 'image' : '';
  return out;
}

// ---------- base64 ----------
function b64d(s) { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
function b64u(u) { let b = ''; for (const x of u) b += String.fromCharCode(x); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64ud(s) { return b64d(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)); }
