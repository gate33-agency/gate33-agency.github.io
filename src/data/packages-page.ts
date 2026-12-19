// /<lang>/packages/ copy: the three monthly campaigns (19 Dec 2026, Shifaa's GATE33_campaigns_for_dev).
// Campaign data: packages.ts. Prices: src/content/cms/pricing.json. Payment and cancellation terms are not written
// here until Shifaa sends them (the FAQ only states what her file states).
import type { Lang } from './types';
import { bindAll } from './text';
import pricing from '../content/cms/pricing.json' with { type: 'json' };
import type { Faq } from './service-pages';

export interface PackagesPageCopy {
  meta: { title: string; description: string };
  crumb: string; overline: string; headline: string; intro: string; cta: string; addonsLink: string;
  offerOver: string; offerTitle: string; offerLine: string;
  cardsOver: string; cardsTitle: string; cardsLine: string;
  addonsOver: string; termsTitle: string; terms: string[]; termsLink: string;
  askOver: string; askTitle: string; askLine: string; askCta: string; briefCta: string;
  faqOver: string; faqTitle: string; faq: Faq[];
  ctaOver: string; ctaTitle: string; ctaLine: string; ctaBrief: string; ctaAsk: string;
}

const a = pricing.addons;
const en: PackagesPageCopy = {
  meta: {
    title: 'Monthly Campaigns: Content, Production and Full Launch | Gate33',
    description: 'Three monthly campaigns from Gate33: Content + Strategy, Monthly Production and Full Launch. Prices in shekels a month, excl. VAT.',
  },
  crumb: 'Campaigns',
  overline: 'Monthly campaigns',
  headline: 'Three monthly campaigns, one team behind each.',
  intro: 'Choose the campaign that fits where your brand is now: planned content, a monthly shoot and paid ads, or a full launch with a new identity, a website and a film.',
  cta: 'Help me choose',
  addonsLink: 'Add-ons and discounts',
  offerOver: 'Founding offer',
  offerTitle: 'January 2027 prices for the first 10 clients',
  offerLine: 'The January 2027 founding prices are open to the first 10 clients only and are valid until 31 January 2027. From February, each campaign’s regular monthly price applies.',
  cardsOver: 'The campaigns',
  cardsTitle: 'Choose where to start',
  cardsLine: 'Prices are in shekels a month and exclude VAT.',
  addonsOver: 'Extras',
  termsTitle: 'Payment and cancellation',
  terms: [
    'Monthly, paid in advance. The first month is paid when you confirm, before work begins.',
    'The ad budget spent on the platforms is not included and is paid to the platforms directly.',
    'Cancel any time with 30 days’ written notice. A month already paid is not refunded.',
    'Full Launch has a minimum term of 6 months.',
  ],
  termsLink: 'Full payment and cancellation terms',
  askOver: 'Not sure which one?',
  askTitle: 'Tell us about your business',
  askLine: 'Ask Gate can compare the campaigns with you. Or send a short brief, and we will recommend one.',
  askCta: 'Help me choose',
  briefCta: 'Send my brief',
  faqOver: 'Questions',
  faqTitle: 'About the campaigns',
  faq: [
    { q: 'Are the prices monthly, and do they include VAT?', a: 'Every price is in shekels a month and excludes VAT.' },
    { q: 'What is the January 2027 founding offer?', a: `The founding prices are open to the first 10 clients and are valid until 31 January 2027. From February, the regular monthly price of each campaign applies.` },
    { q: 'Can I add a shoot, a website or a logo to my campaign?', a: `Yes. Any add-on to an active campaign, such as a shoot, a website design, a logo design or GEO, comes with a ${a.discount}% discount.` },
    { q: 'Do you visit my shop or company?', a: `Yes, as an extra: each visit is ${a.visit} ILS. Content + Strategy does not include visits.` },
    { q: 'Is there a referral discount?', a: `Yes. You get ${a.referral}% off for each new client you refer, on Monthly Production and Full Launch. Discounts add up to ${a.cap}% at most, and the founding offer is not combined with any other discount.` },
    { q: 'What is GEO?', a: 'GEO improves how your brand appears in AI search engines. It is an optional extra service and is not included in the three campaigns.' },
    { q: 'How do I order a campaign?', a: 'Press Order now on the campaign. Ask Gate takes it from there, or connects you with the team, and we confirm the start with you.' },
  ],
  ctaOver: 'Let’s talk',
  ctaTitle: 'Need something outside a campaign?',
  ctaLine: 'Send a short brief or use Ask Gate. Identities, websites, films, products and events are quoted on scope.',
  ctaBrief: 'Send my brief',
  ctaAsk: 'Ask Gate',
};

const ar: PackagesPageCopy = {
  meta: {
    title: 'الحملات الشهرية: المحتوى والإنتاج والانطلاقة الشاملة | Gate33',
    description: 'ثلاث حملات شهرية من Gate33: المحتوى والاستراتيجية، والإنتاج الشهري، والانطلاقة الشاملة. الأسعار بالشيكل شهرياً، غير شاملة ضريبة القيمة المضافة.',
  },
  crumb: 'الحملات',
  overline: 'الحملات الشهرية',
  headline: 'ثلاث حملات شهرية، وفريق واحد وراء كل حملة.',
  intro: 'اختر الحملة التي تناسب مرحلة علامتك الآن: محتوى مخطَّط له، أو تصوير شهري وإعلانات ممولة، أو انطلاقة شاملة بهوية جديدة وموقع وفيلم.',
  cta: 'ساعدني في الاختيار',
  addonsLink: 'الإضافات والخصومات',
  offerOver: 'العرض التأسيسي',
  offerTitle: 'أسعار يناير 2027 لأول 10 عملاء',
  offerLine: 'أسعار يناير 2027 التأسيسية متاحة لأول 10 عملاء فقط، وسارية حتى 31 يناير 2027. ومن فبراير يُطبَّق السعر الشهري المعتاد لكل حملة.',
  cardsOver: 'الحملات',
  cardsTitle: 'اختر نقطة البداية',
  cardsLine: 'الأسعار بالشيكل شهرياً، وغير شاملة ضريبة القيمة المضافة.',
  addonsOver: 'الإضافات',
  termsTitle: 'الدفع والإلغاء',
  terms: [
    'اشتراك شهري يُدفع مقدماً، ويُدفع الشهر الأول عند تأكيد الطلب وقبل بدء العمل.',
    'لا تشمل الأسعار ميزانية الإعلانات التي تُصرف على المنصات، ويدفعها العميل للمنصات مباشرة.',
    'يمكن الإلغاء في أي وقت بإشعار مكتوب قبل 30 يوماً، ولا يُسترَد الشهر المدفوع.',
    'لحملة الانطلاقة الشاملة حدٌّ أدنى للاشتراك مدته 6 أشهر.',
  ],
  termsLink: 'شروط الدفع والإلغاء كاملة',
  askOver: 'لست متأكداً أيّها يناسبك؟',
  askTitle: 'حدّثنا عن مشروعك',
  askLine: 'يمكن لـ«اسأل Gate» أن يقارن الحملات معك، أو أرسل موجز مشروعك لنقترح عليك الحملة الأنسب.',
  askCta: 'ساعدني في الاختيار',
  briefCta: 'أرسل موجز مشروعي',
  faqOver: 'الأسئلة الشائعة',
  faqTitle: 'عن الحملات',
  faq: [
    { q: 'هل الأسعار شهرية، وهل تشمل ضريبة القيمة المضافة؟', a: 'كل الأسعار بالشيكل شهرياً، وغير شاملة ضريبة القيمة المضافة.' },
    { q: 'ما العرض التأسيسي لشهر يناير 2027؟', a: 'الأسعار التأسيسية متاحة لأول 10 عملاء، وسارية حتى 31 يناير 2027. ومن فبراير يُطبَّق السعر الشهري المعتاد لكل حملة.' },
    { q: 'هل يمكن إضافة تصوير أو موقع أو شعار إلى حملتي؟', a: `نعم، أي إضافة لحملة قائمة، مثل التصوير أو تصميم موقع أو تصميم شعار أو GEO، تحصل على خصم ${a.discount}%.` },
    { q: 'هل تزورون المحل أو الشركة؟', a: `نعم، كخدمة إضافية بقيمة ${a.visit} شيكل لكل زيارة، ولا تشمل حملة المحتوى والاستراتيجية الزيارات.` },
    { q: 'هل يوجد خصم إحالة؟', a: `نعم، تحصل على خصم ${a.referral}% لكل عميل جديد تحيله، في حملتي الإنتاج الشهري والانطلاقة الشاملة. ولا يتجاوز مجموع الخصومات ${a.cap}%، ولا يُجمع العرض التأسيسي مع أي خصم آخر.` },
    { q: 'ما خدمة GEO؟', a: 'تحسّن GEO ظهور علامتك في محركات البحث بالذكاء الاصطناعي، وهي خدمة اختيارية غير مشمولة في الحملات الثلاث.' },
    { q: 'كيف أطلب حملة؟', a: 'اضغط «اطلب الآن» على الحملة، ويتابع معك «اسأل Gate» أو يوصلك بالفريق، ثم نؤكّد معك موعد البدء.' },
  ],
  ctaOver: 'لنتحدّث',
  ctaTitle: 'تحتاج إلى شيء خارج الحملات؟',
  ctaLine: 'أرسل موجز مشروعك أو استعن بـ«اسأل Gate». وتُسعَّر الهويات والمواقع والأفلام والمنتجات والفعاليات حسب نطاق كل مشروع.',
  ctaBrief: 'أرسل موجز مشروعي',
  ctaAsk: 'اسأل Gate',
};

const skip = ['meta', 'intro', 'cardsLine', 'offerLine', 'askLine', 'ctaLine', 'a', 'terms'];
const bound = { en: bindAll(en, 'en', skip), ar: bindAll(ar, 'ar', skip) };
export const packagesPage = (lang: Lang): PackagesPageCopy => bound[lang];
