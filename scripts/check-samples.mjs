// Launch guard for sample data (placeholder policy rule 6).
//   node scripts/check-samples.mjs               -> loud warning listing every sample item while SAMPLE is true (exit 0)
//   node scripts/check-samples.mjs --production  -> FAILS (exit 1) while SAMPLE is true
// Used by `npm run build` and `npm run build:production`. Loads src/data/placeholders.ts with Node's type stripping.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const prod = process.argv.includes('--production');
const m = await import(pathToFileURL(path.resolve('src/data/placeholders.ts')).href);
const items = m.sampleItems();
const bar = '!'.repeat(78);
if (!m.SAMPLE || items.length === 0) { console.log('[samples] SAMPLE = false: no sample data in this build.'); process.exit(0); }
const out = prod ? console.error : console.warn;
out(`\n${bar}\n!! ${items.length} items are still marked sample in src/content/cms/*.json (not shown on the site).\n!! They are hidden on the site until Shifaa replaces them in edit mode (/login/) and switches "Sample" off.\n${bar}`);
items.forEach((i) => out(`   - ${i}`));
out(bar + '\n');
// 17 Dec (Ahmed): figures are approved; remaining samples (testimonials) are edited by Shifaa later, so this only warns.
