// Cyrin · The Blue House — case study (Stage 4B-2). Copy source: /home/claude/content/work/cyrin.md only (from the deck).
// Images: deck pages rendered by scripts/build-assets.mjs into public/images/cyrin/pNN-{480,800,1200,1600}.webp.
// The applications are concept visualisations (deck mockups): captions say "identity applications", never "installed".
// Not on the page (open, see todo): verified results, client testimonial, market, year, confirmed sector and brief.
import type { CaseStudy, T } from '../case-studies';
import type { Img } from '../media';

const t = (en: string, ar: string): T => ({ en, ar });
const W = [480, 800, 1200, 1600];
const p = (n: string, en: string, ar: string): Img => ({ base: `cyrin/p${n}`, widths: W, w: 1700, h: 956, alt: { en, ar } });

const img = {
  cover: p('02', 'The Cyrin · The Blue House wordmark beside a black horse in a dark room', 'الكلمة الشعار لسيرين · ذا بلو هاوس بجانب حصان أسود في مساحة معتمة'),
  concept: p('03', 'Concept page: the C drawn as a horseshoe and the dot as a point of identity, over an oversized Cyrin wordmark', 'صفحة الفكرة: حرف C مرسوم على هيئة حدوة حصان، والنقطة علامةً للهوية، فوق الكلمة الشعار بحجم كبير'),
  palette: p('08', 'Cyrin colour palette: near-black, deep navy, charcoal, slate grey, orange and light grey', 'لوحة ألوان سيرين: الأسود العميق والكحلي الداكن والفحمي والرمادي الأردوازي والبرتقالي والرمادي الفاتح'),
  type: p('09', 'The Loew Next typeface in four weights, beside a portrait styled in navy', 'خط Loew Next بأوزانه الأربعة بجانب صورة شخصية بألوان كحلية'),
  plate: p('07', 'Sushi plated in the shape of the Cyrin C', 'طبق سوشي مقدّم على هيئة حرف C من هوية سيرين'),
  roll: p('06', 'The C mark of The Blue House drawn around a sushi roll', 'حرف C من شعار ذا بلو هاوس يلتفّ حول قطعة سوشي'),
  navy: p('11', 'The C monogram with The Blue House descriptor in light grey on navy', 'حرف C مع الوصف The Blue House بالرمادي الفاتح على خلفية كحلية'),
  interior: p('01', 'Cyrin restaurant interior in the navy brand palette', 'المساحة الداخلية لمطعم سيرين بألوان الهوية الكحلية'),
  tag: p('10', 'Cyrin hang tag on a navy cardigan, with the C monogram printed inside the collar', 'بطاقة تعليق بشعار سيرين على سترة كحلية، وحرف C مطبوع داخل الياقة'),
  bag: p('12', 'Navy shopping bag with The Blue House C monogram', 'حقيبة تسوّق كحلية بحرف C وشعار ذا بلو هاوس'),
  menu: p('13', 'Navy menu cover with an embossed C, on a stone table set with sushi', 'غلاف قائمة طعام كحلي بحرف C نافر على طاولة حجرية مع أطباق سوشي'),
  storefront: p('14', 'Storefront with a C-shaped arch framing the entrance', 'واجهة متجر بقوس على هيئة حرف C يحيط بالمدخل'),
};

export const cyrin: CaseStudy = {
  slug: 'cyrin',
  kind: 'case',
  meta: {
    title: t('Cyrin · The Blue House: Brand Identity Case Study | Gate33', 'سيرين · ذا بلو هاوس: دراسة حالة في الهوية التجارية | Gate33'),
    description: t(
      'Brand identity for Cyrin · The Blue House by Gate33: a horseshoe-inspired C monogram, wordmark, colour palette, typography and applications across hospitality and retail.',
      'هوية بصرية من Gate33 لسيرين · ذا بلو هاوس: رمز حرف C المستوحى من حدوة الحصان، والكلمة الشعار، ولوحة الألوان، والخطوط، وتطبيقات في الضيافة والتجزئة.',
    ),
  },
  overline: t('Case study · Branding', 'دراسة حالة · الهوية'),
  headline: t('A brand identity built around a\u00A0single monogram.', 'هوية بصرية يقودها رمز واحد.'),
  intro: t(
    'Gate33 created the brand identity for Cyrin · The Blue House: wordmark, monogram, colour palette and typography, applied across interiors, tableware, apparel, packaging and signage.',
    'صمّمت Gate33 الهوية البصرية لسيرين · ذا بلو هاوس، بما يشمل الكلمة الشعار والرمز ولوحة الألوان والخطوط، وتطبيق النظام على التصميم الداخلي وأدوات التقديم والملابس والتغليف واللافتات.',
  ),
  facts: {
    client: t('Cyrin · The Blue House', 'سيرين · ذا بلو هاوس'),
    sector: t('Hospitality & lifestyle', 'الضيافة وأسلوب الحياة'), // shown on the work card too; {{TODO: confirm with Shifaa}}
    services: t('Logo design · Visual identity · Brand applications', 'تصميم الشعار · الهوية البصرية · تطبيقات الهوية'),
    market: t('{{TODO: market}}', '{{TODO: market}}'),
    year: t('{{TODO: year}}', '{{TODO: year}}'),
  },
  cover: img.cover,
  coverTone: 'dark',
  blocks: [
    { type: 'text', key: 'challenge', over: t('The brief', 'المطلوب'), title: t('A confident brand with a refined finish.', 'علامة واثقة بلمسة راقية.'),
      body: [t(
        'The brand needed a strong presence without losing its refinement, and an identity that stays consistent across formats that differ in scale and material: a dining room, a menu, a garment label and a building façade.',
        'احتاجت العلامة إلى حضور قوي يحافظ على طابعها الراقي، وإلى هوية تبقى متّسقة عبر وسائط مختلفة في الحجم والخامة: صالة الطعام، وقائمة الطعام، وبطاقة الملابس، وواجهة المبنى.',
      )] },
    { type: 'full', img: img.concept, tone: 'light',
      caption: t('Concept: the C drawn from the outline of a horseshoe, with the dot as a fixed point.', 'الفكرة: حرف C مستوحى من شكل حدوة الحصان، والنقطة مرجعاً ثابتاً.') },
    { type: 'text', key: 'idea', over: t('The idea', 'الفكرة'), title: t('A monogram drawn from a horseshoe.', 'رمز مستوحى من حدوة الحصان.'),
      body: [
        t('The C is drawn from the outline of a horseshoe, a long-standing symbol of strength and character. Its open curve gives the mark movement and reflects a brand built on change and discovery.',
          'استُلهم حرف C من شكل حدوة الحصان، وهي رمز قديم للقوة والتميّز. ويضفي انحناؤه المفتوح على الرمز إحساساً بالحركة يعكس علامة تقوم على التجدد والاكتشاف.'),
        t('A dot completes the wordmark and anchors the name. The monogram also works alone as the brand’s signature.',
          'وتكمّل نقطة واحدة الكلمة الشعار وتمنح الاسم مرجعاً ثابتاً، ويمكن استخدام الرمز منفرداً توقيعاً للعلامة.'),
      ] },
    { type: 'pair', imgs: [img.palette, img.type],
      caption: t('Six colours led by navy, with orange as the accent · Loew Next in four weights.', 'ستة ألوان يتصدّرها الكحلي، والبرتقالي لون إبراز · خط Loew Next بأربعة أوزان.') },
    { type: 'system', over: t('The system', 'النظام'), title: t('A compact visual system.', 'نظام بصري موجز.'),
      rows: [
        { label: t('Logo', 'الشعار'), value: t('The Cyrin wordmark with “The Blue House” descriptor; the C monogram used alone as a signature mark.', 'الكلمة الشعار "Cyrin" مع الوصف "The Blue House"، والرمز C منفرداً توقيعاً للعلامة.') },
        { label: t('Colour', 'الألوان'), swatches: ['#0B0C11', '#023560', '#3F3A41', '#76828E', '#DB5226', '#E0E0E0'],
          value: t('Near-black #0B0C11 · deep navy #023560 · charcoal #3F3A41 · slate grey #76828E · orange #DB5226 · light grey #E0E0E0. Navy leads; orange is the accent.',
            'أسود عميق #0B0C11 · كحلي داكن #023560 · فحمي #3F3A41 · رمادي أردوازي #76828E · برتقالي #DB5226 · رمادي فاتح #E0E0E0. يتصدّر الكحلي، والبرتقالي لون إبراز.') },
        { label: t('Typography', 'الخط'), value: t('Loew Next in Light, Regular, Medium and Bold.', 'خط Loew Next بأوزانه الخفيف والعادي والمتوسط والعريض.') },
        { label: t('Graphic device', 'العنصر الجرافيكي'), value: t('The oversized C is the main graphic element: cropped on photography, embossed on print and translated into architecture.', 'يؤدّي حرف C المكبّر دور العنصر الجرافيكي الأساسي: مقتطعاً على الصور، ونافراً على المطبوعات، ومترجَماً إلى عنصر معماري.') },
      ] },
    { type: 'full', img: img.plate, tone: 'light',
      caption: t('Plating that follows the form of the C.', 'تقديم الطبق على هيئة حرف C.') },
    { type: 'pair', imgs: [img.roll, img.navy],
      caption: t('The monogram, alone and with The Blue House descriptor.', 'الرمز منفرداً ومع الوصف The Blue House.') },
    { type: 'text', key: 'solution', over: t('Applications', 'التطبيقات'), title: t('Applications across hospitality and retail.', 'تطبيقات في الضيافة والتجزئة.'),
      body: [t(
        'The system was applied to the restaurant interior, plating, apparel labels, shopping bags, menu covers and the storefront, where the C becomes an arch around the entrance. The applications shown are design visualisations.',
        'طُبّق النظام على التصميم الداخلي للمطعم، وتقديم الأطباق، وبطاقات الملابس، وحقائب التسوّق، وأغلفة القوائم، وواجهة المتجر التي يتحوّل فيها حرف C إلى قوس يحيط بالمدخل. والتطبيقات المعروضة تصوّرات تصميمية.',
      )] },
    { type: 'full', img: img.interior, tone: 'dark',
      caption: t('Identity application: the dining room in the navy palette.', 'من تطبيقات الهوية: صالة الطعام بألوان الهوية الكحلية.') },
    { type: 'trio', imgs: [img.tag, img.bag, img.menu],
      caption: t('Identity applications: hang tag, shopping bag and embossed menu cover.', 'من تطبيقات الهوية: بطاقة التعليق، وحقيبة التسوّق، وغلاف القائمة بالحرف النافر.') },
    { type: 'full', img: img.storefront, tone: 'dark',
      caption: t('Identity application: a storefront arch drawn from the C.', 'من تطبيقات الهوية: قوس واجهة المتجر مستوحى من حرف C.') },
  ],
  outcome: {
    over: t('The outcome', 'النتيجة'),
    line: t('A focused identity that keeps Cyrin recognisable in every format, built on a mark the brand owns.', 'هوية مركّزة تُبقي سيرين حاضرة ومعروفة في كل وسيط، وتقوم على رمز تملكه العلامة.'),
    // Counts taken from the deck (not measured results).
    facts: [
      { value: '6', label: t('colours in the palette', 'ألوان في لوحة الهوية') },
      { value: '4', label: t('weights of one typeface', 'أوزان لخط واحد') },
      { value: '6', label: t('identity applications', 'تطبيقات للهوية') },
      { value: '1', label: t('monogram across all applications', 'رمز واحد في كل التطبيقات') },
    ],
  },
  todo: [
    'Sector: confirm (deck shows a restaurant, apparel tags and a storefront)',
    'Client brief: confirm the challenge wording with Shifaa',
    'Market and year',
    'Which applications were produced (now labelled as concept visualisations)',
    'Verified results (no Results block on the page)',
    'Client testimonial with name/title and written consent (no quote on the page)',
  ],
};
