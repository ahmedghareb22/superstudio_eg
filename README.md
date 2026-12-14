# Super Studio EG

![Super Studio EG Preview](./public/images/site-preview.jpg)

**Bilingual Digital Agency Platform** (Arabic RTL default & English LTR) — built on free-tier infrastructure with Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4, WebGL Liquid Ink Hero, Supabase, GitHub Portfolio Import & Sync, Upstash Redis rate limiting, and Telegram bot lead notifications (with optional Gmail SMTP fallback).

> **Language / اللغة:** [English](#english) · [العربية](#arabic)

---

<a id="english"></a>

## English Documentation

### 1. Project Overview

**Super Studio EG** is a dark-only creative agency website and CMS built on the **Futuristic Ink** design system (`#0b0b0c` ink canvas with four liquid pigment accents) and strict security-first layering. Project architecture and spec documents live in [`/docs`](./docs) (never inside `public/`).

- **Interactive Liquid Ink Hero & Subtle Grid:** Full-bleed WebGL2 fluid ink simulation (`LiquidHeroLoader` using `next/dynamic` with `ssr: false`) over the `SUPER STUDIO` wordmark and a subtle wide white architectural square grid (rendered in both the GLSL shader and CSS fallback), supporting pointer/touch interaction, adaptive DPR scaling, `prefers-reduced-motion`, and clean in-page section scrolling (`SectionAnchorLink`). Hero copy (`home.hero.tagline`, `home.hero.cta`, `home.hero.browse`, `home.hero.hint`) reads from `site_content` via `getSiteContent()` with `messages/*.json` fallbacks.
- **Custom Liquid Ink Cursor (`LiquidCursor`):** Replaces the default OS pointer on public pages (fine pointers only; disabled on touch devices and `prefers-reduced-motion`) with a zero-lag precision center dot and an organic trailing liquid-ink gradient ring that scales on interactive hover, morphs into a vertical caret over text inputs, and blends smoothly over the active hero canvas.
- **Public Landing Experience (`/[locale]`):** Arabic (`ar`, RTL default with `Cairo` weights `400–900`) and English (`en`, LTR with `Inter` & `Plus Jakarta Sans`) sections served from Supabase CMS with deterministic fallbacks (`src/config/site.ts`, `src/config/fallbacks.ts`). Contact details, WhatsApp numbers, and social links are managed solely in `site_settings` (empty fields and the floating WhatsApp button hide automatically when unset):
  - **Services (`#services`):** Core agency capabilities with localized copy and icons.
  - **Packages (`#packages`):** Tabbed pricing (`One-time` | `Monthly` | `Single orders`) with automatic empty-tab hiding, "Starting from" prefixes, bonus chips, and clean `/?package=<slug>` selection that preselects the package and scrolls smoothly to the order form without polluting the URL hash.
  - **Process (`#process`):** 4-step workflow from brief to launch.
  - **Projects (`#work`):** Featured-first bento grid of published projects with SSRF-validated images, tags, and a neutral empty state when zero projects are published.
  - **FAQ (`#faq`):** Accessible single-open accordion plus auto-generated `FAQPage` JSON-LD schema.
  - **Order Form & Contact (`#contact`):** Server Action (`submitContactAction`) with shared Zod validation, Egyptian mobile normalization (`+20XXXXXXXXXX`), shared `verifySameOrigin()` origin check, off-screen screen-reader-silent honeypot, IP rate limiting (Upstash Redis required in production, with a stricter in-memory fallback if misconfigured), 10-minute duplicate guard, Supabase `leads` persistence via `service_role`, short privacy notice below the form, and best-effort Telegram/Gmail notifications.
  - **Route Redirects & 404 Handling:** Legacy sub-route URLs (`/services`, `/packages`, `/portfolio`, `/contact`, `/about`) redirect (`307`, non-permanent) in `src/proxy.ts` to their corresponding home anchors (or `/` for `/about`). `/portfolio/[slug]` renders localized `notFound()` until project detail pages are built.
- **Admin CMS Portal (`/admin` & `/admin/login`):** Protected management portal guarded by `requireAdmin()` across every layout, page, Server Action, and admin query, with immediate cache tag and public route invalidation (`updateTag` + `revalidatePath` for `/`, `/ar`, and `/en`). Includes canonical redirects in `src/proxy.ts` for `/en/admin`, `/ar/admin`, and case variants (`/Admin` → `/admin`):
  - **Login Experience (`/admin/login`):** Email/password authentication with password visibility toggle (`Eye` / `EyeOff`), preview/dev-only diagnostics panel, and strict production cookies (`HttpOnly`, `Secure`, `SameSite=Lax`).
  - **Content & Settings (`/admin/content`, `/admin/settings`):** Bilingual site copy keys, SEO defaults, contact channels, WhatsApp toggle, and social links.
  - **Catalog (`/admin/services`, `/admin/packages`, `/admin/process`, `/admin/faq`):** Full CRUD and drag-free reorder controls, including a live `PackagePreviewCard`.
  - **Projects & GitHub Sync (`/admin/projects`, `/admin/projects/new`, `/admin/projects/[id]`):** Live GitHub repository picker (imports repos as drafts pending cover image & publish), root-first README/media image candidate extraction (skipping nonexistent asset folders), SSRF-safe server image ingestion into the `project-images` bucket, and `/api/github/sync` cron/admin endpoint.
  - **Leads (`/admin/leads`):** Lead pipeline statuses (`new`, `contacted`, `won`, `lost`), notes, and deletion.
- **SEO, Dynamic Icons & OG Image:** `src/app/icon.tsx` (`48×48` PNG favicon), `src/app/apple-icon.tsx` (`180×180` Apple touch icon, wired in `manifest.ts`), and `src/app/[locale]/opengraph-image.tsx` (`1200×630` Alexandria, Egypt social card) are generated dynamically via `next/og` `ImageResponse` (with `/opengraph-image` rewritten cleanly in `src/proxy.ts`). Search indexing is controlled by `ALLOW_INDEXING` (defaults to `"false"`), outputting `noindex, nofollow`, `Disallow: /` in `/robots.txt`, and an empty `/sitemap.xml`; when enabled, `/sitemap.xml` lists `/` (`ar`) and `/en` with `hreflang` alternates.

### 2. Tech Stack

| Layer              | Technology                              | Notes                                                                           |
| ------------------ | --------------------------------------- | ------------------------------------------------------------------------------- |
| Hosting & URL      | Vercel Hobby (`*.vercel.app`)           | Uses `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` automatically               |
| Framework          | Next.js `16.5.1`                        | App Router, Turbopack, `src/proxy.ts`                                           |
| Language           | TypeScript `6.0.3`                      | `strict`, `noUncheckedIndexedAccess`, no `any`                                  |
| UI & Styling       | React `19.3.1`, Tailwind CSS `v4`       | Dark-only "Futuristic Ink" tokens + `extendTailwindMerge` in `utils.ts`         |
| Fonts              | `next/font/google`                      | `Cairo` (`400–900` Arabic), `Inter` (display), `Plus_Jakarta_Sans` (Latin body) |
| Hero & Motion      | Custom WebGL2 shader + `motion`         | Dynamically loaded liquid hero (`ssr: false`) + `IntersectionObserver` reveals  |
| Validation         | `zod`                                   | Shared client/server validation schemas                                         |
| i18n               | `next-intl`                             | Arabic default (`rtl`), English (`ltr`), `as-needed` locale prefix              |
| Database & Auth    | Supabase (Postgres, Auth, Storage)      | RLS on every table; `project-images` bucket; `leads` source of truth            |
| GitHub Integration | `@octokit/rest`                         | Server-only fine-grained PAT; admin repo import + cron sync                     |
| Notifications      | Pluggable (`src/lib/notifications/`)    | Telegram Bot API (default, free) or optional Gmail SMTP (`nodemailer`)          |
| Rate Limiting      | `@upstash/ratelimit` + `@upstash/redis` | Sliding-window IP protection with automatic in-memory fallback                  |
| Tooling            | ESLint (flat config), Prettier, Vitest  | Pinned dependency versions                                                      |

### 3. Folder Structure

```text
super-studio-eg/
├── .env.example                 # Environment variable template (including ALLOW_INDEXING)
├── SECURITY.md                  # Security spec & hardening checklist
├── README.md                    # Bilingual project documentation
├── docs/                        # Internal architecture & spec documentation (SITE_SPEC, HERO_SPEC, STRUCTURE, SECURITY)
├── next.config.ts               # Next.js config, next-intl plugin, image hosts, security headers
├── public/
│   └── images/
│       └── site-preview.jpg     # Website preview banner used in README
├── supabase/
│   ├── migrations/              # 0001..0005 schemas, RLS policies, project-images bucket, legacy cleanup, role GRANTs
│   └── seed.sql                 # Initial bilingual CMS seed data (empty contact/social fields by default)
├── messages/
│   ├── ar.json                  # Arabic UI strings (default)
│   └── en.json                  # English UI strings
└── src/
    ├── proxy.ts                 # i18n routing, stub-route 307 redirects, /admin canonical redirects, nonce CSP
    ├── app/
    │   ├── icon.tsx             # Dynamic 48x48 browser favicon via next/og ImageResponse
    │   ├── apple-icon.tsx       # Dynamic 180x180 Apple touch icon via next/og ImageResponse
    │   ├── manifest.ts          # Web app manifest referencing /icon and /apple-icon
    │   ├── [locale]/            # Localized landing page, localized opengraph-image.tsx, 404/catch-all, /portfolio/[slug] (404), /design-system
    │   ├── admin/               # Protected admin portal (login + dashboard, leads, projects, packages, services, process, faq, content, settings)
    │   ├── api/                 # Route handlers (/api/health, /api/github/sync, /api/admin/github/candidate)
    │   ├── sitemap.ts           # Localized home sitemap with hreflang (empty when ALLOW_INDEXING != "true")
    │   └── robots.ts            # Dynamic robots.txt (Disallow: / when ALLOW_INDEXING != "true")
    ├── features/                # Domain modules (auth, hero, home, content, contact, portfolio, packages, leads, admin)
    ├── components/              # Shared ui/, layout/ (Header, Footer, MobileMenu, SectionAnchorLink), shared/ (incl. LiquidCursor), and admin/
    ├── lib/
    │   ├── supabase/            # public.ts, server.ts, browser.ts, admin.ts
    │   ├── github/              # client.ts (Octokit, server-only)
    │   ├── notifications/       # index.ts, telegram.ts (default), gmail.ts (optional)
    │   ├── security/            # headers.ts, rate-limit.ts, request.ts, sanitize.ts
    │   ├── seo/                 # metadata.ts, json-ld.ts
    │   ├── cache/               # tags.ts (updateTag + /, /ar, /en path revalidation)
    │   ├── i18n/                # routing.ts, request.ts, navigation.ts
    │   ├── utils.ts             # extendTailwindMerge with custom --text-* font-size tokens
    │   └── env.ts               # Feature-scoped Zod env validation & ALLOW_INDEXING switch
    ├── config/                  # site.ts, navigation.ts, content-keys.ts, fallbacks.ts
    └── styles/                  # Dark-only Futuristic Ink tokens.css
```

### 4. Database, Admin Setup & Security

Full security rules are documented in [`SECURITY.md`](./SECURITY.md) and [`/docs`](./docs):

- **Database Migrations & Seed (`supabase/`):**
  1. Run the migrations in order in the Supabase SQL Editor:
     - `0001_initial_schema.sql` through `0004_projects_phase3.sql` (tables, RLS policies, and `project-images` bucket)
     - `0005_drop_legacy_portfolio_bucket.sql` (safely removes the legacy `portfolio` storage bucket and its policies only if empty)
     - `0005_grants.sql` (least-privilege `GRANT`s on all `public` tables and `EXECUTE` on `public.is_admin()`; if using Supabase CLI instead of SQL Editor, rename to `0006_grants.sql` so version prefixes stay unique)
     - `0006_websites_package_type.sql` and `0007_leads_lockdown.sql` (adds websites package type and revokes direct `anon`/`authenticated` `INSERT` on `public.leads` so leads are created only by the server-side `service_role` client, plus safe `NOT VALID` length `CHECK` constraints)
  2. Run `supabase/seed.sql` to populate default services, packages, process steps, FAQs, site content, and empty `site_settings` contact defaults.
  3. Create your admin account in **Supabase → Authentication → Users** (enable **Auto Confirm User**), then grant admin access in `public.admin_profiles`:
     ```sql
     INSERT INTO public.admin_profiles (user_id, role)
     SELECT id, 'super_admin' -- or 'admin'
     FROM auth.users
     WHERE email = 'your-admin@example.com'
     ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
     ```
- **`project-images` storage bucket:** Public read, 5 MiB limit, strict image MIME allowlist, admin-only writes, and SSRF-protected server image imports.
- **Row-Level Security (RLS) & Role Grants:** Enabled across all tables with deny-by-default policies paired with explicit least-privilege role grants (`0005_grants.sql` + `0007_leads_lockdown.sql`): `anon` receives `SELECT` only on public content tables (`projects`, `packages`, `site_settings`, `site_content`, `services`, `process_steps`, `faqs`) and no write access on `leads`; `authenticated` receives table CRUD privileges where RLS applies (`projects`, `packages`, `site_settings`, `site_content`, `services`, `process_steps`, `faqs`), admin-only `SELECT`/`UPDATE`/`DELETE` on `leads`, and `SELECT` only on `admin_profiles` (never `INSERT`/`UPDATE`/`DELETE`); `service_role` receives full privileges (and inserts new leads); and `EXECUTE` on `public.is_admin()` is granted to `anon`, `authenticated`, and `service_role`.
- **Authentication:** Every `/admin` page, Server Action, and admin API route independently enforces `requireAdmin()`.
- **Production CSP & Transport Security:** In production (`VERCEL_ENV === "production"` or `NODE_ENV === "production"`), preview relaxations are disabled and the app strictly sends nonce-based `script-src`, `frame-ancestors 'none'`, and `X-Frame-Options: DENY`. Form actions and handlers enforce Zod boundary validation, shared `verifySameOrigin()`, honeypot, sliding-window rate limiting, HTML/CRLF escaping, masked PII logs, and constant-time comparison for `CRON_SECRET`.

### 5. Environment Variables

Copy `.env.example` to `.env.local` (and configure the same keys in **Vercel → Settings → Environment Variables**):

| Variable                               | Scope                       | Description                                                                                                                                                                                             |
| -------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | Public (optional on Vercel) | Canonical site URL; defaults to Vercel deployment URL                                                                                                                                                   |
| `NEXT_PUBLIC_SUPABASE_URL`             | Public                      | Supabase project URL                                                                                                                                                                                    |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`        | Public                      | Supabase anonymous public key                                                                                                                                                                           |
| `SUPABASE_SERVICE_ROLE_KEY`            | Server only                 | Supabase service-role key (server-only mutations)                                                                                                                                                       |
| `GITHUB_TOKEN`                         | Server only                 | Fine-grained read-only GitHub PAT                                                                                                                                                                       |
| `GITHUB_USERNAME`                      | Server only                 | GitHub username/org for repository import & sync                                                                                                                                                        |
| `NOTIFICATION_PROVIDER`                | Server only                 | `"telegram"` (default), `"gmail"`, or `"none"`                                                                                                                                                          |
| `TELEGRAM_BOT_TOKEN`                   | Server only                 | Required when `NOTIFICATION_PROVIDER=telegram`                                                                                                                                                          |
| `TELEGRAM_CHAT_ID`                     | Server only                 | Required when `NOTIFICATION_PROVIDER=telegram`                                                                                                                                                          |
| `GMAIL_USER`                           | Server only                 | Required when `NOTIFICATION_PROVIDER=gmail`                                                                                                                                                             |
| `GMAIL_APP_PASSWORD`                   | Server only                 | Gmail App Password when `NOTIFICATION_PROVIDER=gmail`                                                                                                                                                   |
| `NOTIFICATION_TO_EMAIL`                | Server only                 | Destination email when `NOTIFICATION_PROVIDER=gmail`                                                                                                                                                    |
| `UPSTASH_REDIS_REST_URL`               | Server only                 | **Required in production** (`VERCEL_ENV=production`) for distributed rate limiting; if omitted in production, logs an error and applies a stricter `3 / 10m` per-instance memory cap (`5,000` keys max) |
| `UPSTASH_REDIS_REST_TOKEN`             | Server only                 | **Required in production** (`VERCEL_ENV=production`); Upstash Redis REST token paired with `UPSTASH_REDIS_REST_URL`                                                                                     |
| `CRON_SECRET`                          | Server only                 | Bearer secret (min 16 chars) for `/api/github/sync`                                                                                                                                                     |
| `ALLOW_INDEXING`                       | Server only                 | Set `"true"` to allow search indexing; defaults to `"false"` (`noindex`, disallow `/`)                                                                                                                  |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Public (optional)           | Optional Google Search Console verification token (omitted when empty)                                                                                                                                  |

### 6. Getting Started & Scripts

```bash
npm install
cp .env.example .env.local
npm run dev           # Start Next.js dev server on port 3000
npm run lint          # Run TypeScript + ESLint
npm run format:check  # Check Prettier formatting
npm run build         # Build production bundle
```

---

<a id="arabic"></a>

## التوثيق بالعربية

### 1. نظرة عامة على المشروع

**Super Studio EG** هو موقع وكالة رقمية متكامل بنظام التصميم الداكن **Futuristic Ink** (`#0b0b0c`)، مبني على Next.js 16 وثنائي اللغة (العربية `RTL` افتراضياً بخط `Cairo` والإنجليزية `LTR`) بدون أي خدمات مدفوعة. جميع مستندات المواصفات والهيكلة موجودة داخل [`/docs`](./docs) (وليست ضمن `public/`).

- **واجهة الهيرو التفاعلية وشبكة الخلفية (WebGL Liquid Hero):** محاكاة حبر سائل متجاوب محمّلة ديناميكياً (`next/dynamic` مع `ssr: false`) فوق شعار `SUPER STUDIO` وشبكة مربعات واسعة وهادئة باللون الأبيض الخفيف (في الـ Shader والبديل CSS معاً)، وتقرأ نصوص الواجهة (`home.hero.tagline`، `home.hero.cta`، `home.hero.browse`، `home.hero.hint`) من `site_content` عبر `getSiteContent()` مع استخدام `messages/*.json` كبديل احتياطي، مع دعم تقليل الحركة والتنقل السلس للأقسام (`SectionAnchorLink`).
- **مؤشر الماوس السائل (`LiquidCursor`):** يستبدل مؤشر النظام الافتراضي على الصفحات العامة (لأجهزة الماوس الدقيقة فقط، ويتعطل تلقائياً على شاشات اللمس ووضع تقليل الحركة) بنقطة مركزية فورية وهالة سائلة متدرجة بألوان الهيرو تكبر عند الوقوف على الأزرار والروابط، وتتحول لخط كتابة فوق الحقول، وتندمج بهدوء مع سائل الهيرو.
- **الصفحة الرئيسية الكاملة (`/[locale]`):** تقرأ جميع النصوص والبيانات من قاعدة البيانات مع قيم افتراضية محايدة (`src/config/site.ts` و`src/config/fallbacks.ts`). جميع بيانات التواصل ورقم واتساب وروابط السوشيال ميديا تُدار من `site_settings` فقط، وعند ترك أي حقل فارغاً يختفي رابطه وزر الواتساب العائم تلقائياً:
  - **الخدمات (`#services`):** شبكة بطاقات الخدمات الرئيسية.
  - **الباقات (`#packages`):** تبويبات متكاملة / شهرية / طلبات فردية، مع إخفاء أي تبويب فارغ، وعبارة «تبدأ من» للباقات المرنة، واختيار تلقائي للباقة في النموذج عبر `/?package=<slug>` مع التمرير السلس لنموذج الطلب.
  - **خطوات العمل (`#process`):** 4 خطوات متسلسلة من الفكرة حتى الإطلاق.
  - **الأعمال (`#work`):** شبكة مشاريع منشورة، مع حالة انتظار محايدة وواضحة عند عدم نشر مشاريع بعد.
  - **الأسئلة الشائعة (`#faq`):** قائمة قابلة للطي متوافقة مع قارئات الشاشة ولوحة المفاتيح مع بيانات منظمة `FAQPage JSON-LD`.
  - **نموذج الطلب والتواصل (`#contact`):** Server Action (`submitContactAction`) مع تحقق مشترك عبر Zod، وتوحيد أرقام الهواتف المصرية، والتحقق المشترك من المصدر `verifySameOrigin()`، وحقل Honeypot مخفي عن الشاشة وقارئات الشاشة، وحماية من الإغراق (Upstash Redis مطلوب في الإنتاج مع بديل احتياطي أشد صرامة في الذاكرة)، وإشعار خصوصية مختصر أسفل النموذج، وحفظ الطلبات في Supabase عبر `service_role` ثم إرسال إشعار عبر Telegram أو Gmail.
  - **التوجيهات وصفحة 404:** المسارات الفرعية السابقة (`/services`، `/packages`، `/portfolio`، `/contact`، `/about`) يتم توجيهها مؤقتاً (`307`) في `src/proxy.ts` إلى أقسام الصفحة الرئيسية المطابقة (أو `/` لـ `/about`)، بينما يرجع `/portfolio/[slug]` صفحة `notFound()` إلى أن يتم بناء صفحات التفاصيل.
- **لوحة التحكم (`/admin` و`/admin/login`):** بوابة إدارة محمية بالكامل بـ `requireAdmin()` مع تحديث فوري للكاش ومسارات الصفحة الرئيسية (`/`, `/ar`, `/en`) عند الحفظ، وتوجيه تلقائي في `src/proxy.ts` لأي صيغة مثل `/en/admin` أو `/ar/admin` أو `/Admin` إلى `/admin`:
  - **شاشة تسجيل الدخول (`/admin/login`):** دخول بالبريد الإلكتروني وكلمة المرور مع زر إظهار/إخفاء كلمة المرور، ولوحة تشخيص أخطاء جانبية تعمل في التطوير المحلي فقط وتُخفى تلقائياً في الإنتاج.
  - إدارة نصوص الموقع والإعدادات (`/admin/content`، `/admin/settings`).
  - إدارة الخدمات والباقات وخطوات العمل والأسئلة الشائعة (`/admin/services`، `/admin/packages`، `/admin/process`، `/admin/faq`).
  - **إدارة المشاريع وتكامل GitHub (`/admin/projects`):** استيراد المستودعات كمسودات لحين إضافة الغلاف والنشر، واستخراج صور المعاينة بأمان (SSRF-safe) بفحص المجلد الرئيسي أولاً، والرفع إلى حاوية التخزين `project-images`، والمزامنة عبر `/api/github/sync`.
  - إدارة طلبات العملاء (`/admin/leads`).
- **SEO وأيقونات المتصفح وصورة OpenGraph الديناميكية:** يولّد التطبيق أيقونة المتصفح (`src/app/icon.tsx` بمقاس `48×48`) وأيقونة Apple (`src/app/apple-icon.tsx` بمقاس `180×180` المرتبطة بـ `manifest.ts`) وصورة المشاركة الاجتماعية الخاصة بالإسكندرية (`src/app/[locale]/opengraph-image.tsx`) تلقائياً عبر `next/og`. التحكم في الفهرسة يتم عبر `ALLOW_INDEXING` (الافتراضي `"false"` لمنع الفهرسة أثناء التجهيز)، وعند التفعيل يعرض `/sitemap.xml` روابط الصفحة الرئيسية بالعربية (`/`) والإنجليزية (`/en`) مع روابط `hreflang`.

### 2. التقنيات المستخدمة

| الطبقة                  | التقنية                                 | ملاحظات                                                   |
| ----------------------- | --------------------------------------- | --------------------------------------------------------- |
| الاستضافة والرابط       | Vercel Hobby (`*.vercel.app`)           | يستخدم رابط Vercel الافتراضي تلقائياً                      |
| إطار العمل              | Next.js `16.5.1`                        | App Router, Turbopack, `src/proxy.ts`                     |
| اللغة                   | TypeScript `6.0.3`                      | تفعيل الوضع الصارم ومنع `any`                             |
| الواجهة والتنسيق        | React `19.3.1`, Tailwind CSS `v4`       | تصميم داكن فقط + إعداد `extendTailwindMerge` للأزرار      |
| الخطوط                  | `next/font/google`                      | `Cairo` (`400–900` للعربية) و`Inter` و`Plus_Jakarta_Sans` |
| الهيرو والحركة          | WebGL2 Shader + `motion`                | تحميل ديناميكي (`ssr: false`) وظهور تدريجي عند التمرير    |
| التحقق                  | `zod`                                   | مخطط تحقق موحد بين العميل والخادم                         |
| تعدد اللغات             | `next-intl`                             | العربية افتراضية (`rtl`) والإنجليزية (`ltr`)              |
| قاعدة البيانات والتخزين | Supabase (Postgres, Auth, Storage)      | RLS على كل الجداول + حاوية التخزين `project-images`       |
| تكامل GitHub            | `@octokit/rest`                         | يعمل على الخادم فقط لاستيراد ومزامنة المشاريع المختارة    |
| الإشعارات               | طبقة مرنة (`src/lib/notifications/`)    | بوت Telegram افتراضياً (مجاني)، أو Gmail SMTP اختيارياً     |
| الحماية من الإغراق      | `@upstash/ratelimit` + `@upstash/redis` | مع بديل آمن في الذاكرة عند غياب إعدادات Redis             |

### 3. إعداد قاعدة البيانات والأدمن (Supabase)

1. نفّذ ملفات التهجير بالترتيب في **Supabase SQL Editor**:
   - `0001_initial_schema.sql` حتى `0004_projects_phase3.sql`
   - `0005_drop_legacy_portfolio_bucket.sql` (يحذف حاوية `portfolio` القديمة بأمان فقط إذا كانت فارغة)
   - `0005_grants.sql` (يضبط صلاحيات الجداول `GRANT` بأقل امتيازات ممكنة؛ عند استخدام Supabase CLI يُنصح بتسميته `0006_grants.sql` لتجنب تكرار رقم الإصدار).
   - `0006_websites_package_type.sql` و`0007_leads_lockdown.sql` (يضيف باقة المواقع ويلغي الإضافة المباشرة إلى `public.leads` من `anon` و`authenticated` بحيث يتم الحفظ عبر الخادم فقط باستخدام `service_role` مع قيود طول آمنة `NOT VALID`).
2. نفّذ ملف `supabase/seed.sql` لإدخال البيانات الأولية (تُترك حقول الهاتف والإيميل والروابط فارغة لتعديلها من لوحة التحكم).
3. أنشئ حساب المستخدم في **Authentication → Users** مع تفعيل **Auto Confirm User**، ثم أضف صلاحيته في `public.admin_profiles`:
   ```sql
   INSERT INTO public.admin_profiles (user_id, role)
   SELECT id, 'super_admin' -- أو 'admin' لأدمن عادي
   FROM auth.users
   WHERE email = 'your-admin@example.com'
   ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
   ```

### 4. متغيرات البيئة

انسخ `.env.example` إلى `.env.local` (وأضف نفس القيم في **Vercel → Settings → Environment Variables**):

- **متغيرات عامة:** `NEXT_PUBLIC_SITE_URL`، `NEXT_PUBLIC_SUPABASE_URL`، `NEXT_PUBLIC_SUPABASE_ANON_KEY`، واختيارياً `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- **متغيرات الخادم فقط:** `SUPABASE_SERVICE_ROLE_KEY`، `GITHUB_TOKEN`، `GITHUB_USERNAME`، `UPSTASH_REDIS_REST_URL` و`UPSTASH_REDIS_REST_TOKEN` (مطلوبان في الإنتاج `VERCEL_ENV=production` لمنع تجاوز حد الطلبات عبر الخوادم؛ وعند غيابهما يتم تسجيل خطأ وتطبيق حد احتياطي أشد صرامة `3` طلبات كل `10` دقائق بحد أقصى `5,000` مفتاح في الذاكرة)، `CRON_SECRET`.
- **التحكم في الفهرسة:** `ALLOW_INDEXING` (الافتراضي `"false"`؛ اضبطه على `"true"` عند الإطلاق للسماح لمحركات البحث بالفهرسة).
- **الإشعارات (عبر `NOTIFICATION_PROVIDER`):**
  - افتراضياً (`telegram`): `TELEGRAM_BOT_TOKEN`، `TELEGRAM_CHAT_ID`.
  - اختيارياً (`gmail`): `GMAIL_USER`، `GMAIL_APP_PASSWORD`، `NOTIFICATION_TO_EMAIL`.
  - بدون إشعارات (`none`): حفظ الطلبات في قاعدة البيانات فقط.

### 5. أوامر التشغيل

```bash
npm install
cp .env.example .env.local
npm run dev           # تشغيل خادم التطوير على المنفذ 3000
npm run lint          # فحص TypeScript و ESLint
npm run format:check  # فحص التنسيق
npm run build         # بناء نسخة الإنتاج
```
