// MOR33 Academy (/<lang>/academy/), renamed from GATE33 Academy on 20 Dec 2026 (Ahmed). Two live AI courses + The Brand Director Program (Shifaa, GATE33_Academy_upload.docx, 19 Dec 2026).
// Arabic is her text, lightly edited for consistency; English is a faithful translation. Prices in shekels.
// Sign-up: a short form. Until the form's email is connected (Cloudflare), sending opens WhatsApp with the details filled in.
import type { Lang } from './types';
import { bindAll } from './text';

type T = { en: string; ar: string };
const t = (en: string, ar: string): T => ({ en, ar });

export interface Course {
  id: string;
  label: T;          // short name for the form
  title: T;
  forWho: T;
  gets: T[];
  topics: T[];
  format: T;
  price: T;
  priceNote?: T;
  image: string;     // /images/mor33/<name>-{800,1400}.webp (AI-generated placeholders until real photos arrive)
  alt: T;
}

export const courses: Course[] = [
  {
    id: 'business-owners',
    label: t('Course 1: for business and shop owners', 'الدورة الأولى: لأصحاب المشاريع والمحلات'),
    title: t('Course 1: for business and shop owners', 'الدورة الأولى: لأصحاب المشاريع والمحلات'),
    forWho: t(
      'Owners of shops and small or medium businesses who want to run their own marketing, with the help of AI.',
      'أصحاب المحلات والمشاريع الصغيرة والمتوسطة الذين يريدون إدارة تسويق مشروعهم بأنفسهم، بمساعدة الذكاء الاصطناعي.',
    ),
    gets: [
      t('Live sessions with the trainer, with your questions answered during the session', 'جلسات مباشرة مع المدرب، ويمكنك طرح أسئلتك أثناء الجلسة'),
      t('Ready templates: a marketing plan, a monthly content calendar and a performance report', 'نماذج جاهزة: خطة تسويق، وجدول محتوى شهري، وتقرير أداء'),
      t('Feedback on your practical project after the last session', 'ملاحظات على مشروعك التطبيقي بعد الجلسة الأخيرة'),
      t('Lifetime access to the course materials and templates', 'الوصول إلى المواد التعليمية والنماذج مدى الحياة'),
      t('Session recordings available for one month after the course', 'تسجيل الجلسات متاح لك لمدة شهر بعد الدورة'),
      t('Certificate of attendance', 'شهادة حضور'),
    ],
    topics: [
      t('AI basics for business: what it offers, where its limits are, and how to protect your business data.', 'أساسيات الذكاء الاصطناعي للأعمال: ماذا يقدّم، وما حدوده، وكيف نحمي بيانات المشروع.'),
      t('Everyday AI tools: writing, design and analysing numbers.', 'أدوات الذكاء الاصطناعي اليومية: الكتابة، والتصميم، وتحليل الأرقام.'),
      t('Building a marketing strategy for your business: audience, message and channels.', 'بناء استراتيجية تسويقية للمشروع: الجمهور، والرسالة، والقنوات.'),
      t('Producing content (posts, reels, copy) with the help of AI, with a human review before publishing.', 'إنتاج المحتوى (منشورات، وريلز، ونصوص) بمساعدة الذكاء الاصطناعي، مع مراجعة بشرية قبل النشر.'),
      t('Paid advertising: how to set the budget, choose the goal and measure the return.', 'التمويل والإعلانات الممولة: كيف نحدّد الميزانية، ونختار الهدف، ونقيس العائد.'),
      t('Managing campaigns and reports: following the numbers, improving what works and stopping what does not.', 'إدارة الحملات والتقارير: متابعة الأرقام، وتحسين ما يعمل، وإيقاف ما لا يعمل.'),
      t('Practical project: every participant leaves with a complete marketing plan for their business.', 'مشروع تطبيقي: كل مشارك يخرج بخطة تسويق كاملة لمشروعه.'),
    ],
    format: t(
      '4 live online sessions of 3 hours each, 12 hours in total. Up to 15 participants per group.',
      '4 جلسات مباشرة أونلاين، مدة كل جلسة 3 ساعات، أي 12 ساعة في المجموع. والحد الأقصى 15 مشاركاً في الدفعة.',
    ),
    price: t('1,800 ILS per participant', '1,800 شيكل للمشارك الواحد'),
    image: 'shop',
    alt: t('A shop owner planning social media content on a laptop and phone in her shop.', 'صاحبة متجر تخطّط محتوى التواصل الاجتماعي على الحاسوب والهاتف داخل متجرها.'),
  },
  {
    id: 'organisations',
    label: t('Course 2: for companies, schools and organisations', 'الدورة الثانية: للشركات والمدارس والمؤسسات'),
    title: t('Course 2: for companies, schools and organisations', 'الدورة الثانية: للشركات والمدارس والمؤسسات'),
    forWho: t(
      'Companies, schools and organisations that want to train their staff or teachers to use AI to improve their daily work.',
      'الشركات والمدارس والمؤسسات التي تريد تدريب موظفيها أو معلميها على استخدام الذكاء الاصطناعي لتطوير عملهم اليومي.',
    ),
    gets: [
      t('Live sessions for the whole team', 'جلسات مباشرة للفريق كاملاً'),
      t('A draft AI use policy for your organisation, adjusted with you', 'مسودة سياسة استخدام الذكاء الاصطناعي للمؤسسة، نعدّلها معكم'),
      t('A library of ready prompts for each department', 'مكتبة تعليمات (prompts) جاهزة لكل قسم'),
      t('A short report after the course on what has improved', 'تقرير قصير بعد الدورة يوضح ما تحسّن'),
      t('A certificate of attendance for every participant', 'شهادة حضور لكل مشارك'),
    ],
    topics: [
      t('Understanding AI in practical terms: what it does, its risks, and how to protect the organisation’s data.', 'فهم الذكاء الاصطناعي بلغة عملية: ماذا يفعل، وما مخاطره، وكيف نحمي بيانات المؤسسة.'),
      t('Uses by sector: lesson preparation and test writing for teachers; reports, correspondence and data analysis for staff.', 'استخدامات حسب القطاع: للمعلمين تحضير الدروس وإعداد الاختبارات، وللموظفين التقارير والمراسلات وتحليل البيانات.'),
      t('Writing effective prompts, and getting better results than the first attempt.', 'كتابة تعليمات فعّالة للذكاء الاصطناعي، وكيف نحصل على نتائج أفضل من المحاولة الأولى.'),
      t('Building an internal use policy: what is allowed, what is not, and who reviews the output.', 'بناء سياسة استخدام داخلية: ما المسموح، وما الممنوع، ومن يراجع المخرجات.'),
      t('Hands-on practice with real tasks from the participants’ own work.', 'تطبيق عملي على مهام حقيقية من عمل المشاركين.'),
      t('Measuring the improvement: time saved, quality of work and team satisfaction.', 'قياس التحسّن: توفير الوقت، وجودة العمل، ورضا الفريق.'),
    ],
    format: t(
      'Live, online or at your organisation, from 6 to 12 hours depending on your needs (typically 8 hours over 4 sessions).',
      'مباشرة، أونلاين أو داخل المؤسسة، من 6 إلى 12 ساعة حسب الاحتياج (8 ساعات في 4 جلسات).',
    ),
    price: t('3,500 ILS for a group of up to 8 participants', '3,500 شيكل لمجموعة حتى 8 مشاركين'),
    priceNote: t('The price increases for groups of more than 8 participants.', 'إذا تجاوز العدد 8 مشاركين، يزيد السعر.'),
    image: 'team',
    alt: t('A trainer leading a hands-on AI workshop for a company team around a meeting table.', 'مدرّبة تقود ورشة عملية على الذكاء الاصطناعي لفريق شركة حول طاولة الاجتماعات.'),
  },
];

// The Brand Director Program | MOR33 (Shifaa, MOR33_Brand_Director_Program_upload.docx, 20 Dec 2026). Arabic is her text.
const pair = (en: string, ar: string) => t(en, ar);
export const mor33 = {
  id: 'brand-director',
  label: t('The Brand Director Program (fashion brands)', 'برنامج مدير البراند (براندات الأزياء)'),
  over: t('MOR33 · Executive program', 'MOR33 · برنامج تنفيذي'),
  title: t('The Brand Director Program', 'برنامج مدير البراند'),
  sub: t('An executive program for building a fashion brand run with a founder’s mindset.', 'برنامج تنفيذي لبناء براند أزياء يُدار بعقلية مؤسِّس.'),
  about: t(
    'This is not an information course. It builds a founder’s mindset: understanding the market, managing money, making decisions, launching a collection and treating the brand as a complete system.',
    'البرنامج ليس دورة معلومات، بل يبني عقلية مؤسِّس قادرة على فهم السوق، وإدارة المال، واتخاذ القرار، وإطلاق كولكشن، والتعامل مع البراند كمنظومة كاملة.',
  ),
  quote: t('A brand is not a logo, a collection or an Instagram account. A brand is a system.', 'البراند ليس لوجو، وليس كولكشن، وليس حساب إنستغرام. البراند نظام.'),
  promise: t('We don’t promise quick profit. We promise a clear map and a system that protects you from guesswork.', 'لا نعدك بربح سريع. نعدك بخارطة واضحة ونظام يحميك من العشوائية.'),
  forWho: [
    pair('Fashion shop owners and business owners in the field', 'أصحاب محلات الأزياء وأصحاب المشاريع في المجال'),
    pair('Anyone with a brand idea who wants to launch it', 'من لديه فكرة براند ويريد إطلاقه'),
    pair('Traders who want to move from selling to producing', 'التجّار الراغبون بالانتقال من البيع إلى الإنتاج'),
    pair('Founders of a young brand', 'مؤسسو براند ناشئ'),
    pair('People working in production in Turkey or locally', 'من يعمل في الإنتاج في تركيا أو محلياً'),
    pair('Anyone who feels they work without a system and wants a clear one', 'من يشعر أنه يعمل بعشوائية ويريد نظاماً واضحاً'),
  ],
  pillars: [
    { title: pair('Commercial and financial control', 'التحكم التجاري والمالي'), text: pair('Where real profit comes from, sales versus profit, inventory, true cost, pricing, cash flow and break-even.', 'فهم مصدر الربح الحقيقي، والفرق بين المبيعات والربح، وإدارة المخزون، وحساب التكلفة الحقيقية، والتسعير، والكاش فلو، ونقطة التعادل.') },
    { title: pair('Product and production leadership', 'قيادة المنتج والإنتاج'), text: pair('Collection planning, how many styles, choosing the factory, managing suppliers, quality control and reducing risk.', 'تخطيط الكولكشن، وتحديد عدد الموديلات، واختيار المصنع، وإدارة الموردين، وضبط الجودة، وتقليل المخاطرة.') },
    { title: pair('Brand and market leadership', 'قيادة البراند والسوق'), text: pair('Defining the customer, building the positioning, running the shoot as a project, content as a system and a complete launch plan.', 'تحديد العميل، وبناء الـ Positioning، وإدارة التصوير كمشروع، وبناء المحتوى كنظام، وخطة إطلاق كاملة.') },
  ],
  sessions: [
    ['Business model logic', 'منطق نموذج العمل', 'Business Model Map', 'خريطة نموذج العمل'],
    ['Frozen cash: inventory', 'المخزون المجمّد', 'Inventory Decision Rules', 'قواعد اتخاذ القرار بالمخزون'],
    ['True cost and pricing', 'التكلفة الحقيقية والتسعير', 'Pricing Blueprint', 'نظام التسعير الإداري'],
    ['Cash flow and break-even', 'التدفق النقدي ونقطة التعادل', 'Financial Dashboard', 'لوحة التحكم المالي'],
    ['Drop strategy', 'استراتيجية الدروب', 'Drop Plan', 'خطة الدروب'],
    ['Factory selection', 'اختيار المصنع', 'Production Pack', 'ملف إدارة الإنتاج'],
    ['Supplier evaluation and negotiation', 'تقييم المورد والتفاوض', 'Supplier Scorecard', 'قائمة تقييم المورد'],
    ['Quality', 'ضبط الجودة', 'QC System', 'نظام ضبط الجودة'],
    ['Customer and value', 'تحديد العميل والقيمة', 'Brand Platform', 'وثيقة منصة البراند'],
    ['Creative concept for the shoot', 'فكرة التصوير', 'Creative Brief', 'ملف إدارة التصوير'],
    ['Content strategy', 'استراتيجية المحتوى', 'Content System', 'نظام إدارة المحتوى'],
    ['Launch week', 'أسبوع الإطلاق', '30-day Launch Plan', 'خطة الإطلاق 30 يوماً'],
  ].map(([en, ar, oen, oar]) => ({ topic: pair(en, ar), output: pair(oen, oar) })),
  facts: [
    { k: pair('Length', 'المدة'), v: pair('3 months (12 weeks)', '3 أشهر (12 أسبوعاً)') },
    { k: pair('Sessions', 'اللقاءات'), v: pair('One 4-hour session a week, 48 hours in total', 'لقاء أسبوعي مدته 4 ساعات، 48 ساعة تدريبية') },
    { k: pair('Seats', 'المقاعد'), v: pair('15 participants only, for close follow-up of every project', '15 مشاركاً فقط، لضمان متابعة مكثفة لكل مشروع') },
    { k: pair('Admission', 'القبول'), v: pair('Through a short personal interview', 'عبر مقابلة شخصية قصيرة') },
  ],
  image: 'fashion',
  alt: t('A fashion brand founder at her studio table with fabric swatches, sketches and a cost sheet.', 'مؤسِّسة براند أزياء في مشغلها، أمامها عيّنات أقمشة ورسومات وجدول تكاليف.'),
};

const en = {
  meta: {
    title: 'MOR33 Academy: AI Courses and The Brand Director Program | Gate33',
    description: 'MOR33 Academy by Gate33: live AI courses for business owners and teams, and The Brand Director Program for fashion brands.',
  },
  crumb: 'Academy',
  overline: 'MOR33 Academy',
  headline: 'Practical programs for business owners, teams and fashion brands.',
  intro: 'MOR33 is the Gate33 academy: two live AI courses for business owners and for teams, and an executive program for founders of fashion brands.',
  register: 'Register',
  forWho: 'Who it is for',
  gets: 'What you get',
  topics: 'What it covers',
  format: 'Format and length',
  dates: 'Dates of the next group are confirmed by the team with everyone who registers.',
  price: 'Price',
  formOver: 'Register',
  formTitle: 'Reserve your place',
  formLine: 'Leave your details and the course you want. The team confirms your place and the next group’s dates with you.',
  name: 'Full name', phone: 'Phone', email: 'Email', optional: 'optional', course: 'Course', coursePick: 'Choose a course',
  org: 'Company, school or organisation', count: 'Number of participants', note: 'Anything we should know',
  send: 'Send by WhatsApp',
  sendNote: 'Sending opens WhatsApp with your details ready to send.',
  errName: 'Enter your name.', errPhone: 'Enter a phone number we can reach you on.', errCourse: 'Choose a course.',
  msgHead: 'Registration request, MOR33 Academy',
  programs: 'Programs', apply: 'Apply now', askPrice: 'Ask Gate about the price', priceVia: 'For the price, ask Gate.', forWhoList: 'Who it is for', pillarsT: 'Program pillars', sessionsT: 'Curriculum: 12 sessions', sessionsLine: 'Every 4-hour session ends with a practical output you take with you.', sCol: 'Session', tCol: 'Topic', oCol: 'Output', factsT: 'Length and format', tagline: 'Where business meets brand systems',
};

const ar: typeof en = {
  meta: {
    title: 'أكاديمية MOR33: دورات الذكاء الاصطناعي وبرنامج مدير البراند',
    description: 'أكاديمية MOR33 من Gate33: دورات مباشرة في الذكاء الاصطناعي لأصحاب المشاريع والفرق، وبرنامج مدير البراند لبراندات الأزياء.',
  },
  crumb: 'الأكاديمية',
  overline: 'أكاديمية MOR33',
  headline: 'برامج عملية لأصحاب المشاريع والفرق وبراندات الأزياء.',
  intro: 'MOR33 أكاديمية Gate33: دورتان مباشرتان في الذكاء الاصطناعي لأصحاب المشاريع وللفرق، وبرنامج تنفيذي لمؤسسي براندات الأزياء.',
  register: 'سجّل الآن',
  forWho: 'لمن؟',
  gets: 'ماذا ستحصل',
  topics: 'المحاور',
  format: 'الشكل والمدة',
  dates: 'يؤكّد الفريق مواعيد الدفعة القادمة مع كل من يسجّل.',
  price: 'السعر',
  formOver: 'التسجيل',
  formTitle: 'احجز مكانك',
  formLine: 'اترك بياناتك والدورة التي تريدها، ويؤكّد معك الفريق مكانك ومواعيد الدفعة القادمة.',
  name: 'الاسم الكامل', phone: 'رقم الهاتف', email: 'البريد الإلكتروني', optional: 'اختياري', course: 'الدورة', coursePick: 'اختر الدورة',
  org: 'الشركة أو المدرسة أو المؤسسة', count: 'عدد المشاركين', note: 'ملاحظات تودّ إضافتها',
  send: 'أرسل عبر واتساب',
  sendNote: 'يفتح الإرسال واتساب وبياناتك جاهزة للإرسال.',
  errName: 'اكتب اسمك.', errPhone: 'اكتب رقم هاتف يمكننا التواصل معك عليه.', errCourse: 'اختر الدورة.',
  msgHead: 'طلب تسجيل، أكاديمية MOR33',
  programs: 'البرامج', apply: 'قدّم طلبك الآن', askPrice: 'اسأل Gate عن السعر', priceVia: 'للاستفسار عن السعر، اسأل Gate.', forWhoList: 'لمن البرنامج؟', pillarsT: 'محاور البرنامج', sessionsT: 'منهج البرنامج: 12 جلسة', sessionsLine: 'كل جلسة مدتها 4 ساعات، وتنتهي بمخرج عملي تأخذه معك.', sCol: 'الجلسة', tCol: 'الموضوع', oCol: 'المخرج', factsT: 'مدة البرنامج وشكله', tagline: 'Where business meets brand systems',
};

const skip = ['meta', 'intro', 'formLine', 'sendNote', 'dates', 'sessionsLine', 'priceVia', 'tagline'];
const bound = { en: bindAll(en, 'en', skip), ar: bindAll(ar, 'ar', skip) };
export const academyPage = (lang: Lang) => bound[lang];
