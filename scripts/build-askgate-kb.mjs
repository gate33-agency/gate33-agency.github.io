// After the build: turns the site's own pages into plain text for Ask Gate's AI (dist/askgate-kb/<lang>.txt).
// The site API Worker reads this file, so Ask Gate always answers from what the site says now, including
// prices and offers changed in edit mode. Shekel prices are taken from data-ils; hidden and decorative parts are skipped.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { parse } from 'node-html-parser';

const DIST = 'dist';
const SKIP = 'header, footer, nav, script, style, svg, noscript, template, [data-ag], .drawer, .gate-entry, .offer-bar, [hidden], [aria-hidden="true"], .breadcrumbs, .skip-link, video, picture, form, .is-after-offer';
const services = readdirSync(`${DIST}/en/services`).filter((d) => existsSync(`${DIST}/en/services/${d}/index.html`));

const words = (n) => n.childNodes.map((c) => (c.nodeType === 3 ? c.text : ` ${words(c)} `)).join('').replace(/\s+/g, ' ').replace(/ ([.,:;!?،؛])/g, '$1').trim();

function pageText(file, only) {
  const root = parse(readFileSync(file, 'utf8'));
  let main = root.querySelector('main') || root.querySelector('body');
  if (only) main = main.querySelector(only) || main;
  main.querySelectorAll('[data-ils]').forEach((e) => { const v = e.getAttribute('data-ils'); if (v) e.set_content(v); });
  main.querySelectorAll(SKIP).forEach((e) => e.remove());
  const out = [];
  const walk = (n) => {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) continue;
      const tag = c.rawTagName?.toLowerCase();
      if (/^h[1-4]$/.test(tag)) { out.push(`\n${'#'.repeat(+tag[1] + 1)} ${words(c)}`); continue; }
      if (['p', 'li', 'dt', 'dd', 'td', 'th', 'figcaption', 'blockquote', 'summary', 'button', 'a', 'span', 'strong', 'small', 'label'].includes(tag) && !c.querySelector('p, li, h2, h3, h4, ul, ol, div')) {
        const t = words(c); if (t) out.push((tag === 'li' ? '- ' : '') + t); continue;
      }
      walk(c);
    }
  };
  walk(main);
  return out.filter((l, i, a) => l !== a[i - 1]).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

mkdirSync(`${DIST}/askgate-kb`, { recursive: true });
for (const lang of ['en', 'ar']) {
  const P = (p) => `${DIST}/${lang}/${p}index.html`;
  const parts = [
    `Site: https://gate-33.com/${lang}/ · Service slugs (for cards): ${services.join(', ')} · Campaigns in order: 0, 1, 2 as listed on the campaigns page.`,
    `# PAGE: Home\n${pageText(P(''))}`,
    `# PAGE: Services\n${pageText(P('services/'))}`,
    ...services.map((s) => `# PAGE: Service (slug ${s})\n${pageText(P(`services/${s}/`))}`),
    `# PAGE: Campaigns and prices\n${pageText(P('packages/'))}`,
    `# PAGE: Academy\n${pageText(P('academy/'))}`,
    `# PAGE: Work\n${pageText(P('work/'))}`,
    `# PAGE: About\n${pageText(P('about/'))}`,
    `# PAGE: Contact\n${pageText(P('contact/'))}`,
    `# PAGE: Campaign terms\n${pageText(P('terms/'), '#campaigns')}`,
  ];
  const txt = parts.join('\n\n') + '\n';
  writeFileSync(`${DIST}/askgate-kb/${lang}.txt`, txt);
  console.log(`askgate-kb/${lang}.txt: ${Math.round(txt.length / 1000)}k characters`);
}
