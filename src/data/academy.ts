// GATE33 Academy (/<lang>/academy/): two live AI courses (Shifaa, GATE33_Academy_upload.docx, 19 Dec 2026).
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
  },
];

const en = {
  meta: {
    title: 'GATE33 Academy: AI courses for business owners and teams | Gate33',
    description: 'Two live AI courses from Gate33: marketing your own business with AI, and AI training for companies, schools and organisations.',
  },
  crumb: 'Academy',
  overline: 'GATE33 Academy',
  headline: 'Practical AI training for business owners and teams.',
  intro: 'Two live courses from the Gate33 team: one for shop and business owners who run their own marketing, and one for companies, schools and organisations training their people.',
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
  msgHead: 'Registration request, GATE33 Academy',
};

const ar: typeof en = {
  meta: {
    title: 'أكاديمية GATE33: دورات الذكاء الاصطناعي لأصحاب المشاريع والفرق | Gate33',
    description: 'دورتان مباشرتان من Gate33: تسويق مشروعك بمساعدة الذكاء الاصطناعي، وتدريب الشركات والمدارس والمؤسسات على الذكاء الاصطناعي.',
  },
  crumb: 'الأكاديمية',
  overline: 'أكاديمية GATE33',
  headline: 'تدريب عملي على الذكاء الاصطناعي لأصحاب المشاريع والفرق.',
  intro: 'دورتان مباشرتان يقدّمهما فريق Gate33: الأولى لأصحاب المحلات والمشاريع الذين يديرون تسويقهم بأنفسهم، والثانية للشركات والمدارس والمؤسسات التي تدرّب فرقها.',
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
  msgHead: 'طلب تسجيل، أكاديمية GATE33',
};

const skip = ['meta', 'intro', 'formLine', 'sendNote', 'dates'];
const bound = { en: bindAll(en, 'en', skip), ar: bindAll(ar, 'ar', skip) };
export const academyPage = (lang: Lang) => bound[lang];
