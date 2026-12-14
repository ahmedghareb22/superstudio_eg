import { BUSINESS_LOCATION } from "@/config/site";

export interface ContentKeyDefinition {
  key: string;
  labelAr: string;
  labelEn: string;
  defaultAr: string;
  defaultEn: string;
  multiline?: boolean;
}

export const CONTENT_KEYS: readonly ContentKeyDefinition[] = [
  {
    key: "home.hero.heading",
    labelAr: "الوصف الدلالي للعنوان الرئيسي (SEO / قارئات الشاشة)",
    labelEn: "Hero H1 accessible description (SEO & Screen Readers)",
    defaultAr: `وكالة إبداعية في ${BUSINESS_LOCATION.cityAr} للهوية والمحتوى والمواقع`,
    defaultEn: `Creative studio in ${BUSINESS_LOCATION.cityEn} for branding, content and websites`,
  },
  {
    key: "home.hero.tagline",
    labelAr: "الوصف الرئيسي في الواجهة (Hero Tagline)",
    labelEn: "Hero tagline",
    defaultAr: "هوية ومحتوى ومواقع لأي بيزنس عايز يتشاف.",
    defaultEn: "Brands, content and websites for businesses that want to be noticed.",
  },
  {
    key: "home.hero.cta",
    labelAr: "زر البداية في الواجهة (Hero CTA)",
    labelEn: "Hero primary CTA",
    defaultAr: "ابدأ مشروعك",
    defaultEn: "Start your project",
  },
  {
    key: "home.hero.browse",
    labelAr: "زر تصفح الأعمال (Hero Secondary CTA)",
    labelEn: "Hero browse CTA",
    defaultAr: "شوف شغلنا",
    defaultEn: "Browse our work",
  },
  {
    key: "home.hero.hint",
    labelAr: "تلميح الحركة في الواجهة (Hero Hint)",
    labelEn: "Hero interaction hint",
    defaultAr: "حرّك الماوس",
    defaultEn: "Move your cursor",
  },
  {
    key: "home.services.title",
    labelAr: "عنوان قسم الخدمات",
    labelEn: "Services section title",
    defaultAr: "كل اللي محتاجه عشان مشروعك يبان صح",
    defaultEn: "Everything your business needs to look unforgettable",
  },
  {
    key: "home.services.subtitle",
    labelAr: "وصف قسم الخدمات",
    labelEn: "Services section subtitle",
    defaultAr:
      "من تصميم الهوية والمحتوى الإعلاني إلى تطوير موقع سريع يترجم اهتمام الزوار لعملاء فعليين.",
    defaultEn:
      "From brand identity and promo creatives to fast websites built to turn attention into inquiries.",
    multiline: true,
  },
  {
    key: "home.packages.title",
    labelAr: "عنوان قسم الباقات",
    labelEn: "Packages section title",
    defaultAr: "باقات واضحة تناسب مرحلة شغلك",
    defaultEn: "Clear packages built for where you are now",
  },
  {
    key: "home.packages.subtitle",
    labelAr: "وصف قسم الباقات",
    labelEn: "Packages section subtitle",
    defaultAr:
      "اختر بين باقات التأسيس لمرة واحدة، الإدارة الشهرية المستمرة، أو الطلبات الفردية السريعة.",
    defaultEn:
      "Choose between one-time launch kits, ongoing monthly management, or quick single deliverables.",
    multiline: true,
  },
  {
    key: "home.process.title",
    labelAr: "عنوان قسم خطوات العمل",
    labelEn: "Process section title",
    defaultAr: "إزاي بنشتغل معاك خطوة بخطوة",
    defaultEn: "How we take your project from idea to launch",
  },
  {
    key: "home.process.subtitle",
    labelAr: "وصف قسم خطوات العمل",
    labelEn: "Process section subtitle",
    defaultAr:
      "خطوات منظمة ومواعيد تسليم محددة من أول مكالمة تعريفية لحد تسليم الملفات النهائية.",
    defaultEn:
      "A structured four-step workflow with clear milestones from initial brief to launch day.",
    multiline: true,
  },
  {
    key: "home.marquee.words",
    labelAr: "شريط الكلمات المتحرك",
    labelEn: "Marquee divider words",
    defaultAr: "هوية بصرية · محتوى إبداعي · مواقع سريعة · فيديوهات إعلانية · حضور رقمي",
    defaultEn: "BRANDING · CONTENT · WEBSITES · MOTION · DIGITAL LAUNCHES",
  },
  {
    key: "home.work.title",
    labelAr: "عنوان قسم الأعمال",
    labelEn: "Projects section title",
    defaultAr: "مختارات من أحدث أعمالنا",
    defaultEn: "Selected work built to stand out",
  },
  {
    key: "home.work.subtitle",
    labelAr: "وصف قسم الأعمال",
    labelEn: "Projects section subtitle",
    defaultAr: "مشاريع حقيقية نفذناها بهويات بصرية واضحة وتجارب ويب سريعة ومباشرة.",
    defaultEn:
      "Recent identities, web applications, and digital experiences crafted for real businesses.",
    multiline: true,
  },
  {
    key: "home.work.emptySubtitle",
    labelAr: "وصف قسم الأعمال عند عدم وجود مشاريع منشورة",
    labelEn: "Projects section subtitle (empty state)",
    defaultAr: "مساحة مخصصة لاستعراض الهويات والمواقع والتجارب الرقمية فور نشرها.",
    defaultEn:
      "A curated space for brand identities, content systems, and web launches as they go live.",
    multiline: true,
  },
  {
    key: "home.faq.title",
    labelAr: "عنوان قسم الأسئلة الشائعة",
    labelEn: "FAQ section title",
    defaultAr: "أسئلة بتتكرر قبل ما تبدأ",
    defaultEn: "Questions clients ask before starting",
  },
  {
    key: "home.faq.subtitle",
    labelAr: "وصف قسم الأسئلة الشائعة",
    labelEn: "FAQ section subtitle",
    defaultAr:
      "إجابات مباشرة عن الدفع، التعديلات، ومواعيد التسليم قبل ما تأخذ خطوتك الأولى.",
    defaultEn:
      "Straightforward answers about payments, revision rounds, and timelines before you kick off.",
    multiline: true,
  },
  {
    key: "home.cta.title",
    labelAr: "عنوان قسم الطلب الأخير",
    labelEn: "Final CTA section title",
    defaultAr: "جاهز تبدأ مشروعك الجديد؟",
    defaultEn: "Ready to launch your next chapter?",
  },
  {
    key: "home.cta.subtitle",
    labelAr: "وصف قسم الطلب الأخير",
    labelEn: "Final CTA section subtitle",
    defaultAr:
      "ابعت لنا بياناتك والباقة المناسبة وهنتواصل معاك بالطريقة اللي تفضلها في أقرب وقت.",
    defaultEn:
      "Share your details and preferred package below and our team will reach out shortly.",
    multiline: true,
  },
  {
    key: "home.cta.thankYou",
    labelAr: "رسالة الشكر بعد إرسال الطلب",
    labelEn: "Order form thank-you message",
    defaultAr:
      "شكراً لتواصلك معانا! استلمنا طلبك بنجاح وهنكلمك بالطريقة اللي اخترتها في أقرب وقت.",
    defaultEn:
      "Thank you! We received your request and will get back to you via your preferred channel shortly.",
    multiline: true,
  },
  {
    key: "footer.about",
    labelAr: "نبذة الفوتر",
    labelEn: "Footer about text",
    defaultAr: `استوديو إبداعي في ${BUSINESS_LOCATION.cityAr} نصمم هويات بصرية، محتوى سوشيال ميديا، فيديوهات إعلانية، ومواقع إلكترونية عملية للشركات في ${BUSINESS_LOCATION.countryAr}.`,
    defaultEn: `Creative studio in ${BUSINESS_LOCATION.cityEn} crafting brand identities, social content, promo videos, and practical websites for businesses across ${BUSINESS_LOCATION.countryEn}.`,
    multiline: true,
  },
] as const;

export type RegisteredContentKey = (typeof CONTENT_KEYS)[number]["key"];

export const CONTENT_KEYS_MAP = new Map<string, ContentKeyDefinition>(
  CONTENT_KEYS.map((item) => [item.key, item])
);

export const REGISTERED_CONTENT_KEY_SET = new Set<string>(
  CONTENT_KEYS.map((item) => item.key)
);
