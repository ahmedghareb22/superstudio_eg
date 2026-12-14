-- Super Studio EG: Initial CMS seed data (idempotent)
-- Note: Admin users must be created manually via Supabase Auth (sign-ups disabled),
-- then inserted into public.admin_profiles with their auth.users UUID.

-- 1. Site settings (single row)
INSERT INTO public.site_settings (
  singleton,
  brand_name,
  whatsapp_number,
  contact_email,
  phone,
  facebook_url,
  instagram_url,
  tiktok_url,
  youtube_url,
  address_ar,
  address_en,
  working_hours_ar,
  working_hours_en,
  default_seo_title_ar,
  default_seo_title_en,
  default_seo_description_ar,
  default_seo_description_en,
  show_whatsapp_button
)
VALUES (
  true,
  'Super Studio EG',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  'الإسكندرية، مصر',
  'Alexandria, Egypt',
  'الأحد – الخميس، 10 صباحاً – 6 مساءً',
  'Sun – Thu, 10 AM – 6 PM',
  'Super Studio EG | هوية ومحتوى ومواقع للشركات في الإسكندرية',
  'Super Studio EG | Branding, Content & Websites in Alexandria',
  'استوديو إبداعي في الإسكندرية يقدّم هوية بصرية ومحتوى سوشيال ميديا وفيديوهات إعلانية ومواقع للشركات الصغيرة والناشئة في مصر.',
  'Creative studio in Alexandria designing brand identities, social media content, promo videos and websites for small and growing businesses across Egypt.',
  true
)
ON CONFLICT (singleton) DO NOTHING;

-- 2. Registered site_content keys
INSERT INTO public.site_content (key, value_ar, value_en, sort_order)
VALUES
  ('home.hero.heading', 'وكالة إبداعية في الإسكندرية للهوية والمحتوى والمواقع', 'Creative studio in Alexandria for branding, content and websites', 1),
  ('home.hero.tagline', 'هوية ومحتوى ومواقع لأي بيزنس عايز يتشاف.', 'Brands, content and websites for businesses that want to be noticed.', 2),
  ('home.hero.cta', 'ابدأ مشروعك', 'Start your project', 3),
  ('home.hero.browse', 'شوف شغلنا', 'Browse our work', 4),
  ('home.hero.hint', 'حرّك الماوس', 'Move your cursor', 5),
  ('home.services.title', 'كل اللي محتاجه عشان مشروعك يبان صح', 'Everything your business needs to look unforgettable', 6),
  ('home.packages.title', 'باقات واضحة تناسب مرحلة شغلك', 'Clear packages built for where you are now', 7),
  ('home.process.title', 'إزاي بنشتغل معاك خطوة بخطوة', 'How we take your project from idea to launch', 8),
  ('home.faq.title', 'أسئلة بتتكرر قبل ما تبدأ', 'Questions clients ask before starting', 9),
  ('home.cta.title', 'جاهز تبدأ مشروعك الجديد؟', 'Ready to launch your next chapter?', 10),
  ('footer.about', 'استوديو إبداعي في الإسكندرية نصمم هويات بصرية، محتوى سوشيال ميديا، فيديوهات إعلانية، ومواقع إلكترونية عملية للشركات في مصر.', 'Creative studio in Alexandria crafting brand identities, social content, promo videos, and practical websites for businesses across Egypt.', 11)
ON CONFLICT (key) DO NOTHING;

-- 3. Services (4)
INSERT INTO public.services (slug, icon_key, title_ar, title_en, description_ar, description_en, sort_order)
VALUES
  (
    'branding',
    'palette',
    'الهوية البصرية والشعار',
    'Branding & Logo Design',
    'تصميم شعار مميز وهوية ألوان وخطوط متكاملة تخلّي عميلك يفتكرك من أول نظرة.',
    'Distinctive logos, color systems, and typography guidelines that make your business memorable at first glance.',
    1
  ),
  (
    'social-media',
    'megaphone',
    'إدارة السوشيال ميديا',
    'Social Media Management',
    'تخطيط وتصميم محتوى شهري منتظم وإدارة حملات إعلانية توصل شغلك للجمهور الصح.',
    'Consistent monthly post design, content calendars, and targeted ad campaigns built to reach the right buyers.',
    2
  ),
  (
    'video-ads',
    'film',
    'الفيديو والإعلانات',
    'Video & Promo Ads',
    'فيديوهات ترويجية قصيرة وإعلانات سريعة الإيقاع تعرض منتجك بأفضل صورة.',
    'Short, punchy promo videos and ad creatives designed to showcase your product and stop the scroll.',
    3
  ),
  (
    'websites',
    'globe',
    'تصميم وتطوير المواقع',
    'Websites & Stores',
    'مواقع سريعة متجاوبة باللغتين العربية والإنجليزية جاهزة لاستقبال طلبات العملاء.',
    'Fast bilingual websites and custom storefronts engineered for clarity, speed, and direct lead conversion.',
    4
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Packages (3 one_time, 1 websites, 1 monthly, 2 single)
INSERT INTO public.packages (
  slug, type, name_ar, name_en, tagline_ar, tagline_en,
  price, original_price, is_starting_from, currency,
  features_ar, features_en, bonus_ar, bonus_en, note_ar, note_en,
  is_popular, cta_label_ar, cta_label_en, sort_order
)
VALUES
  (
    'launch',
    'one_time',
    'الانطلاقة',
    'Launch',
    'كل الأساسيات عشان تبدأ بشكل احترافي',
    'All the essentials to launch looking sharp',
    2500,
    3000,
    false,
    'EGP',
    ARRAY[
      'تصميم شعار احترافي',
      'هوية بصرية (جديدة أو تحديث)',
      'غلاف فيسبوك وأيقونة الصفحة',
      'فيديو برومو قصير للمنتج أو البراند'
    ],
    ARRAY[
      'Custom logo design',
      'Brand identity (new or refresh)',
      'Facebook cover & profile icon',
      'Short promo video for your product or brand'
    ],
    NULL,
    NULL,
    NULL,
    NULL,
    false,
    'ابدأ بالانطلاقة',
    'Start with Launch',
    1
  ),
  (
    'presence',
    'one_time',
    'الحضور',
    'Presence',
    'الاختيار الأكثر طلباً لبناء حضور قوي على السوشيال',
    'Our most popular package for a strong social presence',
    5000,
    6000,
    false,
    'EGP',
    ARRAY[
      'كل مميزات باقة الانطلاقة',
      'تصميم 10 بوستات احترافية',
      'فيديو برومو قصير للمنتج أو البراند',
      'تنسيق بصري متكامل لحساباتك'
    ],
    ARRAY[
      'Everything in the Launch package',
      '10 custom-designed social posts',
      'Short promo video for product or brand',
      'Cohesive visual setup across your channels'
    ],
    'دليل استخدام الهوية (الألوان والخطوط) + قوالب بوستات جاهزة',
    'Brand usage guide (colors & fonts) + ready-to-use post templates',
    NULL,
    NULL,
    true,
    'اختار الحضور',
    'Choose Presence',
    2
  ),
  (
    'online',
    'one_time',
    'الأونلاين',
    'Online',
    'موقع تعريفي متكامل يعرض شغلك 24 ساعة',
    'Complete business website working for you 24/7',
    10000,
    NULL,
    false,
    'EGP',
    ARRAY[
      'هوية بصرية كاملة',
      'موقع إلكتروني من 3 إلى 5 صفحات (الرئيسية، من نحن، الخدمات، تواصل معنا)',
      'تجهيز صور الموقع',
      'فيديو تعريفي للبراند أو الموقع'
    ],
    ARRAY[
      'Full brand identity',
      '3 to 5 page website (Home, About, Services, Contact)',
      'Curated website imagery',
      'Promo video for your brand or website'
    ],
    NULL,
    NULL,
    NULL,
    NULL,
    false,
    'اطلب باقة الأونلاين',
    'Choose Online',
    3
  ),
  (
    'store',
    'websites',
    'المتاجر والمشاريع الخاصة',
    'Store & Custom Projects',
    'حلول مفصلة للمتاجر الإلكترونية والأنظمة الخاصة',
    'Tailored builds for e-commerce and custom scopes',
    15000,
    NULL,
    true,
    'EGP',
    ARRAY[
      'تصميم وتطوير متجر إلكتروني متكامل',
      'ربط بوابات الدفع والشحن حسب الطلب',
      'لوحة تحكم لإدارة المنتجات والطلبات',
      'هوية بصرية ومحتوى إطلاق مخصص'
    ],
    ARRAY[
      'Custom online store design & development',
      'Payment & shipping integrations as needed',
      'Dashboard for products & orders',
      'Dedicated launch visual kit'
    ],
    NULL,
    NULL,
    'للمتاجر والمشاريع المعقدة، السعر النهائي يتحدد حسب حجم المتطلبات.',
    'For e-commerce and complex projects, final pricing depends on scope.',
    false,
    'ناقش مشروعك',
    'Discuss your scope',
    4
  ),
  (
    'monthly',
    'monthly',
    'الإدارة الشهرية',
    'Monthly Management',
    'حضور مستمر وإدارة شهرية بدون صداع',
    'Consistent monthly content and page management',
    3000,
    3500,
    true,
    'EGP',
    ARRAY[
      '8 بوستات مصممة شهرياً',
      'تصميم وتجهيز إعلانين شهرياً',
      'إدارة ومتابعة الصفحة'
    ],
    ARRAY[
      '8 designed posts per month',
      '2 ad creatives per month',
      'Ongoing page management'
    ],
    NULL,
    NULL,
    NULL,
    NULL,
    false,
    'ابدأ الإدارة الشهرية',
    'Start Monthly Plan',
    5
  ),
  (
    'single-post',
    'single',
    'بوست واحد',
    'Single Post',
    'تصميم بوست سوشيال ميديا منفرد',
    'One standalone social media design',
    400,
    NULL,
    false,
    'EGP',
    ARRAY[
      'تصميم بوست احترافي بمقاس المنصة المطلوبة',
      'تعديلين على التصميم'
    ],
    ARRAY[
      'Custom social media post sized for your platform',
      '2 rounds of revisions'
    ],
    NULL,
    NULL,
    NULL,
    NULL,
    false,
    'اطلب تصميم بوست',
    'Order Single Post',
    6
  ),
  (
    'single-video',
    'single',
    'فيديو واحد',
    'Single Video',
    'فيديو قصير سريع مناسب للإعلانات والريلز',
    'Short video built for reels and ads',
    600,
    NULL,
    false,
    'EGP',
    ARRAY[
      'فيديو موشن أو برومو مدته من 15 إلى 20 ثانية',
      'مناسب للريلز والإعلانات الممولة'
    ],
    ARRAY[
      '15 to 20 second promo or motion video',
      'Formatted for reels and paid ads'
    ],
    NULL,
    NULL,
    'حتى 15 إلى 20 ثانية، ويشمل تعديلين.',
    'Up to 15 to 20 seconds, includes 2 revisions.',
    false,
    'اطلب فيديو',
    'Order Single Video',
    7
  )
ON CONFLICT (slug) DO NOTHING;

-- 5. Process steps (4)
INSERT INTO public.process_steps (title_ar, title_en, description_ar, description_en, sort_order)
SELECT v.title_ar, v.title_en, v.description_ar, v.description_en, v.sort_order
FROM (
  VALUES
    (
      'احكيلنا عن مشروعك',
      'Tell us about your business',
      'بنسمع منك طبيعة شغلك، جمهورك المستهدف، والهدف اللي عايز توصل له في مكالمة سريعة أو رسالة.',
      'Share your business, target audience, and goals in a short brief or quick discovery call.',
      1
    ),
    (
      'نجهز الفكرة والتصور',
      'We prepare the concept',
      'بنبني اتجاه بصري واضح وخطة تنفيذ تناسب الباقة وميزانيتك قبل ما نبدأ التصميم.',
      'We put together a clear creative direction and production plan tailored to your package before execution.',
      2
    ),
    (
      'التنفيذ والتسليم',
      'Delivery',
      'بنشتغل على التصاميم أو الموقع ونسلمك نسخة واضحة للمراجعة في الموعد المتفق عليه.',
      'We craft the assets or website and deliver your first full review milestone right on schedule.',
      3
    ),
    (
      'التعديلات والانطلاق',
      'Revisions & Launch',
      'بنطبق ملاحظاتك بدقة ونسلمك كل الملفات النهائية جاهزة للنشر والتشغيل.',
      'We refine every detail based on your feedback and hand over launch-ready files and links.',
      4
    )
) AS v(title_ar, title_en, description_ar, description_en, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.process_steps);

-- 6. FAQs (4)
INSERT INTO public.faqs (question_ar, question_en, answer_ar, answer_en, sort_order)
SELECT v.question_ar, v.question_en, v.answer_ar, v.answer_en, v.sort_order
FROM (
  VALUES
    (
      'إزاي نظام الدفع؟',
      'How do payments work?',
      'يتم دفع 50% مقدم عند تأكيد البداية، و50% عند التسليم النهائي بعد مراجعة الشغل.',
      '50% upfront when we kick off your project, and the remaining 50% upon final delivery.',
      1
    ),
    (
      'كام عدد التعديلات المتاحة؟',
      'How many revisions are included?',
      'كل باقة بتشمل جولتين تعديل رئيسيتين على الاتجاه المختار عشان نضمن إن النتيجة ترضيك بالكامل.',
      'Every package includes two structured revision rounds on the chosen direction so you are completely happy with the result.',
      2
    ),
    (
      'مدة التنفيذ والتسليم قد إيه؟',
      'How long does delivery take?',
      'تتراوح المدة عادة بين 5 إلى 7 أيام عمل لباقات الهوية والمحتوى، ومن 10 إلى 14 يوم عمل للمواقع الإلكترونية.',
      'Branding and content packages usually take 5 to 7 business days, while full websites take 10 to 14 business days.',
      3
    ),
    (
      'إيه المطلوب مني عشان نبدأ؟',
      'What do I need to provide to get started?',
      'اسم المشروع، نبذة بسيطة عن المنتجات أو الخدمات، ولو عندك أي صور أو مراجع بتحب شكلها ابعتها لنا.',
      'Your business name, a short overview of your products or services, and any existing photos or visual references you like.',
      4
    )
) AS v(question_ar, question_en, answer_ar, answer_en, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.faqs);
