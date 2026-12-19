// The three monthly campaigns (Shifaa, GATE33_campaigns_for_dev, 19 Dec 2026). They replace the four packages.
// ONE source of truth for Home (#packages), /<lang>/packages/ and Ask Gate. Prices are in shekels a month, excl. VAT,
// and live in src/content/cms/pricing.json (campaigns, offer, addons) so they can be changed in edit mode.
// The January 2027 founding price shows next to the regular price until the offer ends (31 Jan 2027, or no places
// left); after that only the regular price shows (BaseLayout adds html.offer-ended once the date has passed).
import type { Lang, Pkg } from './types';
import pricing from '../content/cms/pricing.json' with { type: 'json' };

type T = { en: string; ar: string };
const t = (en: string, ar: string): T => ({ en, ar });
const nb = ' ';

export const OFFER_ENDS = '2027-01-31T23:59:59+02:00';
export const offer = {
  remaining: Number(pricing.offer.remaining) || 0,
  total: Number(pricing.offer.total) || 10,
};
export const offerOn = offer.remaining > 0;

export interface CampaignDef {
  slug: string;
  name: T;
  line: T;
  short: T;           // one line, for the services-index teaser
  items: T[];
  excludes?: T;
}

export const campaignDefs: CampaignDef[] = [
  {
    slug: 'content-strategy',
    name: t('Content + Strategy', 'المحتوى والاستراتيجية'),
    short: t('Planned content and a paid ad every month.', 'محتوى مخطَّط له وإعلان ممول كل شهر.'),
    line: t(
      'The base every other campaign builds on. We decide what to post, why and for whom, so each month’s posts serve a clear goal and your time is saved because the content is planned ahead.',
      'الأساس الذي تُبنى عليه كل الحملات الأخرى. نحدّد فيها ماذا ننشر، ولماذا، ولمن، فتصير منشورات الشهر مرتبطة بهدف واضح بدل أن تكون عشوائية، وتوفّر وقتك وجهدك لأن المحتوى يُخطَّط له مسبقاً.',
    ),
    items: [
      t('Monthly content strategy', 'استراتيجية محتوى شهرية'),
      t(`Up to 8 social media designs a${nb}month`, 'حتى 8 تصاميم للتواصل الاجتماعي شهرياً'),
      t(`One paid ad campaign a${nb}month`, 'حملة إعلانية ممولة واحدة شهرياً'),
    ],
    excludes: t('Does not include shoots, reels, meetings or store visits.', 'لا تشمل التصوير أو الريلز أو اللقاءات أو زيارات المحل.'),
  },
  {
    slug: 'monthly-production',
    name: t('Monthly Production', 'الإنتاج الشهري'),
    short: t('A monthly shoot, designs and two paid campaigns.', 'يوم تصوير وتصاميم وحملتان ممولتان كل شهر.'),
    line: t('Strategy, a monthly shoot and paid ads, produced for you every month.', 'استراتيجية، ويوم تصوير، وإعلانات ممولة، يُنتَج كل ذلك لك شهرياً.'),
    items: [
      t('Monthly content strategy', 'استراتيجية محتوى شهرية'),
      t('One shoot day a month, up to 3 hours, with up to 4 reels and photos', 'يوم تصوير واحد شهرياً حتى 3 ساعات، يشمل حتى 4 ريلز وصوراً'),
      t(`Up to 12 social media designs a${nb}month`, 'حتى 12 تصميماً للتواصل الاجتماعي شهرياً'),
      t(`Two paid ad campaigns a${nb}month`, 'حملتان إعلانيتان ممولتان شهرياً'),
      t('One meeting a month, at the office or on Zoom', 'لقاء واحد شهرياً، في المكتب أو عبر Zoom'),
      t('Identity upgrade (logo, colours, fonts) at no extra cost, for clients with an existing brand', 'ترقية الهوية (الشعار، والألوان، والخطوط) دون زيادة في السعر، للعملاء الذين لديهم علامة قائمة'),
    ],
  },
  {
    slug: 'full-launch',
    name: t('Full Launch', 'الانطلاقة الشاملة'),
    short: t('Identity, website and film, then monthly content.', 'هوية وموقع وفيلم، ثم محتوى كل شهر.'),
    line: t('A new or upgraded identity, a website and a film, then content every month.', 'هوية جديدة أو مطوَّرة، وموقع، وفيلم، ثم محتوى كل شهر.'),
    items: [
      t('Logo design, or an identity upgrade (logo, colours, fonts) for clients with an existing brand', 'تصميم شعار، أو ترقية الهوية (الشعار، والألوان، والخطوط) بدلاً منه للعملاء الذين لديهم علامة قائمة'),
      t('Introductory website of up to 4 pages (not a sales or e-commerce site); languages set before publishing', 'موقع تعريفي حتى 4 صفحات (وليس موقع مبيعات أو تجارة إلكترونية)، وتُحدَّد لغاته قبل النشر'),
      t('Brand introduction film and one photo shoot', 'فيلم تعريفي للعلامة، وجلسة تصوير واحدة للصور'),
      t('Monthly content and strategy', 'محتوى واستراتيجية شهرية'),
      t(`One paid ad a${nb}month`, 'إعلان ممول واحد شهرياً'),
      t('6 AI videos a year; you choose the month for each', '6 فيديوهات بالذكاء الاصطناعي سنوياً، ويختار العميل شهر كل فيديو'),
    ],
  },
];

/** Card copy for Home, Ask Gate and the packages page. */
export const packageItems = (lang: Lang): Pkg[] =>
  campaignDefs.map((p) => ({ name: p.name[lang], line: p.line[lang], items: p.items.map((i) => i[lang]), slug: p.slug, ...(p.excludes ? { excludes: p.excludes[lang] } : {}) }));

/** Prices (shekels a month, excl. VAT): January 2027 founding price and the regular price. */
export const campaignPrices = pricing.campaigns.map((c) => ({ jan: c.price_jan, price: c.price }));

const a = pricing.addons;
export const campaignCopy = {
  en: {
    cur: 'ILS', month: 'a month', perMonth: 'ILS / month', vat: 'excl. VAT',
    jan: 'January 2027 price', after: 'from February', regular: 'Monthly price',
    order: 'Order now', excludesLabel: 'Not included',
    offer: `January 2027 Founding Offer · First ${offer.total} clients only · Prices valid until 31 January 2027`,
    offerShort: 'January founding offer',
    left: (n: number) => `${n} of ${offer.total} places left`,
    addonsTitle: 'Add-ons and discounts',
    addons: [
      `Any add-on to an active campaign (shoot, website design, logo design or GEO): ${a.discount}% off`,
      `A visit to your shop or company: ${a.visit} ILS extra per visit`,
      `Referral discount: ${a.referral}% for each new client you refer, on campaigns 2 and 3 only`,
      `Discounts add up to ${a.cap}% at most, and the founding offer is not combined with any other discount`,
    ],
    geo: 'GEO (visibility in AI search engines) is an optional extra service, not included in the three campaigns.',
  },
  ar: {
    cur: 'شيكل', month: 'شهرياً', perMonth: 'شيكل شهرياً', vat: 'غير شامل ضريبة القيمة المضافة',
    jan: 'سعر يناير 2027', after: 'من فبراير', regular: 'السعر الشهري',
    order: 'اطلب الآن', excludesLabel: 'غير مشمول',
    offer: `عرض يناير 2027 التأسيسي · متاح لأول ${offer.total} عملاء فقط · الأسعار سارية حتى 31 يناير 2027`,
    offerShort: 'عرض يناير التأسيسي',
    left: (n: number) => `المتبقي ${n} من ${offer.total}`,
    addonsTitle: 'الإضافات والخصومات',
    addons: [
      `أي إضافة لحملة قائمة (تصوير، أو تصميم موقع، أو تصميم شعار، أو GEO): خصم ${a.discount}%`,
      `زيارة للمحل أو الشركة عند العميل: ${a.visit} شيكل إضافية لكل زيارة`,
      `خصم الإحالة: ${a.referral}% لكل عميل جديد تحيله، للحملتين 2 و3 فقط`,
      `أقصى مجموع للخصومات ${a.cap}%، والعرض التأسيسي لا يُجمع مع خصم آخر`,
    ],
    geo: 'GEO (تحسين الظهور في محركات الذكاء الاصطناعي) خدمة اختيارية، غير مشمولة في الحملات الثلاث.',
  },
};
