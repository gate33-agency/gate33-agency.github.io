// 17 Dec 2026 (Ahmed): the figures below are approved as they are, and Shifaa edits them herself in the dashboard
// (edit mode: /login/, then the site itself; see cms-worker/README.md). They live in src/content/cms/*.json; this file only reshapes them for the components.
// SAMPLE = true keeps every value rendering; the "Sample" marker now shows ONLY on items still marked sample
// in the data (the invented testimonials, until Shifaa replaces each one and unticks "Sample").
import pricing from '../content/cms/pricing.json' with { type: 'json' };
import contactData from '../content/cms/contact.json' with { type: 'json' };
import quotes from '../content/cms/testimonials.json' with { type: 'json' };

export const SAMPLE = true;

// Edit mode (/login → the site in edit mode): elements carry data-cms="<file>:<path>" so the editor knows which data
// item they show. Visitors never load the editor; the attribute is inert.
import casesData from '../content/cms/cases.json' with { type: 'json' };
export const cmsPkg = (i: number) => `pricing:campaigns.${i}`;
export const cmsOffer = 'pricing:offer';
export const cmsFrom = (service: string) => `pricing:service_from.${pricing.service_from.findIndex((f) => f.service === service)}`;
export const cmsCase = (slug: string) => { const i = casesData.items.findIndex((c) => c.slug === slug); return i < 0 ? undefined : `cases:items.${i}`; };

type T = { en: string; ar: string };
export interface Sample<V = T> { id: string; value: V; sample: true }
/** A sample slot that now holds a confirmed value (no Sample marker). */
export type Slot<V = T> = Sample<V> | { id: string; value: V; sample?: undefined };
const t = (en: string, ar: string): T => ({ en, ar });
const r = <V = T>(id: string, value: V): Real<V> => ({ id, value });

export const sampleLabel: T = t('Sample', 'نموذج تجريبي');
export const tbc: T = t('To be confirmed', 'قيد التأكيد');

// Currency: 19 Dec (Ahmed): shekels for every visitor. The page is built in AED and an inline script in BaseLayout swaps
// every figure to its ILS value (?cur=aed shows AED, for checking). Each AED figure has its ILS figure in the dashboard.
// The campaigns are priced in shekels only.
const ILS_OF: Record<string, string> = {};
for (const f of pricing.service_from) if (f.amount && f.amount_ils) ILS_OF[f.amount] = f.amount_ils;
export const ils = (aed?: string | null): string | undefined => (aed ? ILS_OF[aed] : undefined);
export const curLabel = { en: { aed: 'AED', ils: 'ILS' }, ar: { aed: 'درهم', ils: 'شيكل' } };
// Prices quoted per project: the value 'quote' renders as this text.
export const isQuote = (v?: string | null) => v === 'quote';
export const quoteLabel: T = t('Quoted per project', 'حسب نطاق المشروع');
export const quoteNote: T = t('Scope, timeline and price are set in your proposal', 'يُحدَّد النطاق والمدة والسعر في عرض السعر');

// Campaigns (they replaced the packages, 19 Dec): prices and copy in src/data/packages.ts.

// Service starting points, shown as "Projects from AED …" on each service hero.
export const serviceFrom: Record<string, Slot<{ amount: string; unit?: T; note?: T }>> = Object.fromEntries(
  pricing.service_from.map((f) => [f.service, { id: `from.${f.service}`, value: {
    amount: f.amount,
    ...(f.unit_en ? { unit: t(f.unit_en, f.unit_ar) } : {}),
    ...(f.note_en ? { note: t(f.note_en, f.note_ar) } : {}),
  } }]),
);

// Timelines used inside FAQ answers and forms.
export interface Real<V = T> { id: string; value: V }
const tl = pricing.timelines as Record<string, string>;
const tk = (k: string) => r(`timeline.${k}`, t(tl[`${k}_en`], tl[`${k}_ar`]));
export const timelines = {
  logo: tk('logo'), identity: tk('identity'), film: tk('film'), website: tk('website'), store: tk('store'),
  campaign: tk('campaign'), audit: tk('audit'), reply: tk('reply'), revisions: tk('revisions'),
};

// Budget ranges offered on the proposal forms.
export const budgetRangesIls = { en: pricing.budget_ranges.ils_en, ar: pricing.budget_ranges.ils_ar };
export const adBudgetRangesIls = { en: pricing.ad_budget_ranges.ils_en, ar: pricing.ad_budget_ranges.ils_ar };
export const budgetRanges = r('form.budget-ranges', { en: pricing.budget_ranges.aed_en, ar: pricing.budget_ranges.aed_ar });
export const adBudgetRanges = r('form.ad-budget-ranges', { en: pricing.ad_budget_ranges.aed_en, ar: pricing.ad_budget_ranges.aed_ar });

// Home "In numbers": real figures, rendered from home.<lang>.ts.
export const results: (Sample<string> | null)[] = [null, null, null, null];

// Case-study "Results (sample)" blocks, keyed by case slug. Empty until approved for a given case.
export const caseResults: Record<string, Sample<{ value: string; label: T }[]>> = {};

// Testimonials, one per page (home + each service). Items marked sample are invented quotes: they keep the visible
// "Sample" marker and the generic attribution until Shifaa replaces the quote, adds the client and unticks "Sample".
// 19 Dec (Shifaa's review): quotes still marked sample are not shown at all until a real quote with written consent
// replaces them (Shifaa adds it in edit mode → All data → Client testimonials, and switches Sample off).
export const hasQuote = (id: string) => !!testimonials[id] && !testimonials[id].sample;
export const attribution: T = t('Client name · Role, Company', 'اسم العميل · المنصب، الشركة');
export interface Quote { id: string; value: T; sample?: true; by?: T; cms: string }
export const testimonials: Record<string, Quote> = Object.fromEntries(
  quotes.items.map((q, i) => ({ q, i })).filter(({ q }) => q.quote_en || q.quote_ar).map(({ q, i }) => {
    const by = q.name_en ? t([q.name_en, q.role_en].filter(Boolean).join(' · '), [q.name_ar || q.name_en, q.role_ar].filter(Boolean).join(' · ')) : undefined;
    return [q.page, { id: `testimonial.${q.page}`, cms: `testimonials:items.${i}`, value: t(q.quote_en, q.quote_ar), ...(q.sample ? { sample: true as const } : {}), ...(by ? { by } : {}) }];
  }),
);

// Contact (Shifaa's answers, 19 Nov; editable in the dashboard). No street address or office.
const c = contactData;
export const contact = {
  email: { value: c.email },
  phone: { display: c.phone_display, tel: c.phone_tel },
  whatsapp: { url: c.whatsapp_url },
  instagram: { handle: c.instagram_handle, url: c.instagram_url },
  markets: { value: t(c.markets_en, c.markets_ar) },
  hours: { value: t(c.hours_en, c.hours_ar) },
};

/** Every sample item (id + short value), for the build guard. */
export function sampleItems(): string[] {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (!v || typeof v !== 'object') return;
    if ((v as Sample).sample === true) {
      const val = (v as Sample<unknown>).value as unknown;
      const show = typeof val === 'string' ? val : (val as T).en ?? (val as { price?: string; amount?: string }).price ?? (val as { amount?: string }).amount ?? '';
      out.push(`${(v as Sample).id}${show ? ` = ${String(show).replace(/ /g, ' ').slice(0, 60)}` : ''}`);
      return;
    }
    Object.values(v as object).forEach(walk);
  };
  walk({ serviceFrom, timelines, budgetRanges, adBudgetRanges, results, caseResults, testimonials });
  return out;
}
