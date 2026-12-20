// Applies the dashboard's free edits (src/content/cms/site.json) to the built pages, after Astro has written them:
//   text   — { en: { "<original text>": "<new text>" }, ar: { … } }: every text block on the site whose text equals the
//            original (spaces normalised) gets the new text, in that page's language. data-ot keeps the original.
//   hidden — section ids (route:index:class); the section stays in the page with data-off and is hidden by CSS.
// It also marks every editable text block (data-t) and every page section (data-sec) for edit mode.
// Images are swapped earlier, in Picture.astro.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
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
  for (const el of blocks) {
    const orig = norm(el.textContent);
    el.setAttribute('data-t', '');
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
    const hidden = new Set(site.hidden || []);
    secs.forEach((s, i) => {
      const id = `${route}:${i}:${(s.getAttribute('class') || s.tagName.toLowerCase()).split(/\s+/)[0]}`;
      s.setAttribute('data-sec', id);
      if (hidden.has(id)) s.setAttribute('data-off', '');
    });
  }
  return root.toString();
}

export default function siteOverrides() {
  return {
    name: 'gate33-site-overrides',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const site = JSON.parse(readFileSync('src/content/cms/site.json', 'utf8'));
        const root = fileURLToPath(dir);
        let n = 0;
        for (const f of walk(root)) {
          const rel = f.slice(root.length).replace(/\\/g, '/');
          if (!/^\/?(en|ar)\//.test(rel)) continue; // site pages only (not login, edit, 404)
          // route without the language: /en/academy/index.html -> academy
          const html = readFileSync(f, 'utf8');
          const out = applyTo(html, rel.replace(/^\/?(en|ar)\//, '/x/'), site);
          if (out !== html) { writeFileSync(f, out); n++; }
        }
        console.log(`site overrides: ${n} pages marked`);
      },
    },
  };
}
