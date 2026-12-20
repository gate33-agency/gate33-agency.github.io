// Applies the dashboard's free edits (src/content/cms/site.json) to the built pages, after Astro has written them:
//   text   — { en: { "<original text>": "<new text>" }, ar: { … } }: every text block on the site whose text equals the
//            original (spaces normalised) gets the new text, in that page's language. data-ot keeps the original.
//   hidden — section ids (route:index:class); the section stays in the page with data-off and is hidden by CSS.
// It also marks every editable text block (data-t) and every page section (data-sec) for edit mode.
// Images are swapped earlier, in Picture.astro.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';

export const norm = (s) => String(s).replace(/[\u00A0\u2009\u202F]/g, ' ').replace(/\u00AD|[\u2066-\u2069\u200B-\u200D\u2063]/g, '').replace(/\s+/g, ' ').trim();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const INLINE = new Set(['span', 'em', 'strong', 'b', 'i', 'br', 'a', 'small', 'sup', 'sub', 'bdi', 'bdo', 'mark', 'abbr', 'wbr', 'time', 'u', 's']);
const SKIP = new Set(['script', 'style', 'noscript', 'svg', 'template', 'title', 'head', 'textarea', 'select', 'option', 'iframe', 'video', 'picture']);

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) { const p = join(dir, f); if (statSync(p).isDirectory()) walk(p, out); else if (f.endsWith('.html')) out.push(p); }
  return out;
}
// A text block: has its own text, holds only inline elements, is not data the dashboard edits elsewhere.
function isBlock(el) {
  const tag = el.tagName && el.tagName.toLowerCase();
  if (!tag || SKIP.has(tag) || INLINE.has(tag) && tag !== 'a' && tag !== 'span') return false;
  if (!el.childNodes.some((n) => n.nodeType === 3 && norm(n.rawText))) return false;
  if (el.querySelectorAll('*').some((c) => !INLINE.has(c.tagName.toLowerCase()) || c.hasAttribute('data-cms') || c.hasAttribute('data-ils') || c.hasAttribute('data-count'))) return false;
  for (let p = el; p && p.tagName; p = p.parentNode) {
    const t = p.tagName.toLowerCase();
    if (SKIP.has(t) || p.hasAttribute('data-cms') || p.hasAttribute('data-ils') || p.hasAttribute('data-count') || p.hasAttribute('data-no-edit')) return false;
  }
  const txt = norm(el.textContent);
  return txt.length > 0 && txt.length <= 1500;
}

export function applyTo(html, file, site) {
  const root = parse(html, { comment: true });
  const lang = (root.querySelector('html')?.getAttribute('lang') || 'en').slice(0, 2);
  const map = (site.text && site.text[lang]) || {};
  const body = root.querySelector('body');
  if (!body) return html;
  // Outer-most blocks: a paragraph with a link inside is one block (the link is part of its text).
  const all = new Set(body.querySelectorAll('*').filter(isBlock));
  const blocks = [...all].filter((el) => { for (let p = el.parentNode; p && p.tagName; p = p.parentNode) if (all.has(p)) return false; return true; });
  const hideText = new Set(((site.hideText || {})[lang]) || []);
  const sig = (el) => { const out = []; for (let p = el; p && p.tagName && p.tagName.toLowerCase() !== 'body'; p = p.parentNode) out.push(p.tagName.toLowerCase() + '.' + ((p.getAttribute('class') || '').split(/\s+/)[0] || '')); return out.join('<'); };
  const keys = [];
  for (const el of blocks) {
    const orig = norm(el.textContent);
    keys.push([orig, sig(el)]);
    el.setAttribute('data-t', '');
    if (hideText.has(orig)) {
      // A menu link sits alone in its list item: hide the item, so no empty bullet or gap is left.
      const p = el.parentNode, alone = p && p.tagName && p.tagName.toLowerCase() === 'li' && p.childNodes.filter((n) => n.nodeType === 1).length === 1;
      (alone ? p : el).setAttribute('data-off', '');
      el.setAttribute('data-thide', '');
    }
    if (Object.prototype.hasOwnProperty.call(map, orig) && norm(map[orig]) && norm(map[orig]) !== orig) {
      const raw = el.textContent, lead = /^[\s\u00A0]/.test(raw) ? ' ' : '', trail = /[\s\u00A0]$/.test(raw) ? ' ' : '';
      el.set_content(lead + esc(map[orig].trim()).replace(/\r?\n/g, '<br>') + trail);
      el.setAttribute('data-ot', orig);
    }
  }
  // Sections: main's own children, plus the sections inside a wrapper div (case pages).
  const main = body.querySelector('main');
  if (main) {
    const parts = file.split(/[\\/]/).filter(Boolean).slice(1, -1); const route = '/' + parts.join('/') + (parts.length ? '/' : '');
    const kids = main.childNodes.filter((n) => n.nodeType === 1);
    const secs = [];
    for (const k of kids) {
      const inner = k.tagName.toLowerCase() === 'div' ? k.childNodes.filter((n) => n.nodeType === 1 && n.tagName.toLowerCase() === 'section') : [];
      if (inner.length) secs.push(...inner); else secs.push(k);
    }
    const hidden = new Set(site.hidden || []), bgs = site.bg || {};
    secs.forEach((s, i) => {
      const id = `${route}:${i}:${(s.getAttribute('class') || s.tagName.toLowerCase()).split(/\s+/)[0]}`;
      s.setAttribute('data-sec', id);
      if (hidden.has(id)) s.setAttribute('data-off', '');
      if (bgs[id]) s.setAttribute('data-bg', bgs[id]);
    });
    // Order: sections keep their parent; within each parent they take the saved order (unknown ones keep their place).
    const want = (site.order || {})[route];
    if (Array.isArray(want) && want.length) {
      const rank = (n) => { const i = want.indexOf(n.getAttribute('data-sec')); return i < 0 ? 1e6 : i; };
      for (const parent of new Set(secs.map((x) => x.parentNode))) {
        const slots = parent.childNodes.map((n, i) => (n.nodeType === 1 && n.hasAttribute('data-sec') ? i : -1)).filter((i) => i > -1);
        const nodes = slots.map((i) => parent.childNodes[i]);
        const first = nodes[0];
        const sorted = [first, ...nodes.slice(1).map((n, k) => [n, k]).sort((a, b) => (rank(a[0]) - rank(b[0])) || (a[1] - b[1])).map((x) => x[0])];
        if (parent === main) slots.forEach((slot, k) => { parent.childNodes[slot] = sorted[k]; });
        else { const ord = nodes.map((n, k) => [n, k]).sort((a, b) => (rank(a[0]) - rank(b[0])) || (a[1] - b[1])).map((x) => x[0]); slots.forEach((slot, k) => { parent.childNodes[slot] = ord[k]; }); }
      }
    }
  }
  // Home hero: a photo instead of the film (the poster image, which can itself be replaced from the dashboard).
  if (site.heroMedia === 'image') {
    body.querySelectorAll('[data-hero-video], [data-hero-toggle]').forEach((n) => n.remove());
    const hero = body.querySelector('[data-hero]'); if (hero) hero.setAttribute('class', `${hero.getAttribute('class') || ''} no-video`.trim());
  }
  if (site.header && /^(start|end)$/.test(site.header)) body.querySelector('[data-header]')?.setAttribute('data-hdr', site.header);
  // Brand colours: a small stylesheet after the others, so the tokens take the new values everywhere.
  if (site.theme && Object.keys(site.theme).length) {
    const head = root.querySelector('head');
    if (head) head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="/theme.css?v=${site.__themeV || 1}">`);
  }
  return { html: root.toString(), keys };
}

export default function siteOverrides() {
  return {
    name: 'gate33-site-overrides',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const site = JSON.parse(readFileSync('src/content/cms/site.json', 'utf8'));
        const root = fileURLToPath(dir);
        const T = site.theme || {}, ok = (v) => /^#[0-9a-f]{6}$/i.test(v);
        const css = Object.keys(T).filter((k) => /^(lavender|ink|purple|yellow)$/.test(k) && ok(T[k])).map((k) => `--${k}: ${T[k]};${k === 'ink' ? ` --line: ${T[k]};` : ''}`).join(' ');
        if (css) { writeFileSync(join(root, 'theme.css'), `/* Brand colours set from the dashboard (site.json theme). */\n:root { ${css} }\n`); site.__themeV = Buffer.from(css).toString('base64').replace(/[^a-z0-9]/gi, '').slice(-10); }
        else site.theme = {};
        let n = 0;
        const byRoute = {};
        for (const f of walk(root)) {
          const rel = f.slice(root.length).replace(/\\/g, '/');
          const m = /^\/?(en|ar)\//.exec(rel);
          if (!m) continue; // site pages only (not login, edit, 404)
          const html = readFileSync(f, 'utf8');
          const route = rel.replace(/^\/?(en|ar)\//, '/x/');
          const out = applyTo(html, route, site);
          (byRoute[route] = byRoute[route] || {})[m[1]] = out.keys;
          if (out.html !== html) { writeFileSync(f, out.html); n++; }
        }
        // Arabic <-> English pairs: the same block on the two versions of a page (same position, same structure).
        const pairs = { en: {}, ar: {} };
        for (const r of Object.values(byRoute)) {
          if (!r.en || !r.ar) continue;
          const sigs = (l) => r[l].map((k) => k[1]);
          // Align by structure: walk both lists, pair blocks whose structure matches.
          let i = 0, j = 0;
          while (i < r.en.length && j < r.ar.length) {
            if (r.en[i][1] === r.ar[j][1]) {
              const e = r.en[i][0], a = r.ar[j][0];
              if (e !== a) { if (!(e in pairs.en)) pairs.en[e] = a; if (!(a in pairs.ar)) pairs.ar[a] = e; }
              i++; j++;
            } else if (sigs('ar').indexOf(r.en[i][1], j) < 0) i++; else j++;
          }
        }
        mkdirSync(join(root, 'edit'), { recursive: true });
        writeFileSync(join(root, 'edit', 'pairs.json'), JSON.stringify(pairs));
        console.log(`site overrides: ${n} pages marked, ${Object.keys(pairs.en).length} text pairs`);
      },
    },
  };
}
