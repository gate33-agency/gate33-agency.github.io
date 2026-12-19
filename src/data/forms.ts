// Messages for forms once the site API sends them (src/scripts/site-api.js). Formal MSA + plain UK English.
import type { Lang } from './types';
export const formCopy: Record<Lang, { sending: string; fail: string; contactTitle: string; contactLine: string; proposalSent: string; academySend: string; academyNote: string; academySent: string; missing: string }> = {
  en: {
    sending: 'Sending…',
    fail: 'The message could not be sent. Please try again, or contact us on WhatsApp.',
    contactTitle: 'Thank you. Your message has been sent.',
    contactLine: 'It has reached the team, and they will reply by email or WhatsApp.',
    proposalSent: 'Thank you. Your request has reached the team, and they will contact you soon.',
    academySend: 'Send registration',
    academyNote: 'Your details go straight to the team, who will contact you to confirm the dates.',
    academySent: 'Thank you. Your registration has reached the team, and they will contact you to confirm the dates.',
    missing: 'Please enter your name and a valid email address.',
  },
  ar: {
    sending: 'جارٍ الإرسال…',
    fail: 'تعذّر إرسال الرسالة. يُرجى المحاولة مجدداً، أو التواصل معنا عبر واتساب.',
    contactTitle: 'شكراً لك، تم إرسال رسالتك.',
    contactLine: 'وصلت رسالتك إلى الفريق، وسيرد عليك عبر البريد الإلكتروني أو واتساب.',
    proposalSent: 'شكراً لك. وصل طلبك إلى الفريق، وسيتواصل معك قريباً.',
    academySend: 'إرسال التسجيل',
    academyNote: 'تصل بياناتك إلى الفريق مباشرة، وسيتواصل معك لتأكيد المواعيد.',
    academySent: 'شكراً لك. وصل طلب تسجيلك إلى الفريق، وسيتواصل معك لتأكيد المواعيد.',
    missing: 'يُرجى إدخال الاسم وبريد إلكتروني صحيح.',
  },
};
