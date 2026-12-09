# Super Studio EG

![Super Studio EG Preview](./public/images/site-preview.jpg)

**Bilingual Digital Agency Platform** (Arabic RTL default & English LTR) — built on free-tier infrastructure with Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4, WebGL Liquid Ink Hero, Supabase, GitHub Portfolio Import & Sync, Upstash Redis rate limiting, and Telegram bot lead notifications (with optional Gmail SMTP fallback).

> **Language / اللغة:** [English](#english) · [العربية](#arabic)

---

<a id="english"></a>

## English Documentation

### 1. Project Overview

**Super Studio EG** is a dark-only creative agency website and CMS built on the **Futuristic Ink** design system (`#0b0b0c` ink canvas with four liquid pigment accents) and strict security-first layering:

- **Interactive Liquid Ink Hero:** Full-bleed WebGL fluid ink simulation over the `SUPER` wordmark (`HERO_CONFIG`), supporting pointer/touch interaction, adaptive DPR scaling, `prefers-reduced-motion`, and clean in-page section scrolling (`SectionAnchorLink`).
- **Public Landing Experience (`/[locale]`):** Arabic (`ar`, RTL default) and English (`en`, LTR) sections served with Supabase CMS content + deterministic fallbacks (`src/config/site.ts`, `src/config/fallbacks.ts`):
  - **Services (`#services`):** 4 core agency capabilities with localized copy and icons.
  - **Packages (`#packages`):** Tabbed pricing (`One-time` | `Monthly` | `Single orders`) with automatic empty-tab hiding, "Starting from" prefixes, bonus chips, and clean `/?package=<slug>` selection that preselects the package and scrolls smoothly to the order form without polluting the URL hash.
  - **Process (`#process`):** 4-step workflow from brief to launch.
  - **Projects (`#work`):** Featured-first bento grid of published projects with SSRF-validated images, tags, and a neutral empty state when zero projects are published.
  - **FAQ (`#faq`):** Accessible single-open accordion plus auto-generated `FAQPage` JSON-LD schema.
  - **Order Form & Contact (`#contact`):** Shared Zod validation, Egyptian mobile normalization (`+20XXXXXXXXXX`), off-screen screen-reader-silent honeypot, IP rate limiting (Upstash Redis with safe in-memory fallback), duplicate guard, Supabase lead persistence, and Telegram notifications. Direct studio contact defaults (`+201286266142` phone & WhatsApp, `ahmed2003ghareb@gmail.com`) are editable anytime from `/admin/settings`.
  - **Footer Admin Entry:** Subtle `Admin` / `لوحة الإدارة` link in the footer bottom bar pointing directly to `/admin`.
- **Admin CMS Portal (`/admin` & `/admin/login`):** Protected multi-phase management portal guarded by `requireAdmin()` (Supabase Auth + `admin_profiles` role check) with instant ISR cache revalidation (`revalidateTag`). Includes canonical redirects in `src/proxy.ts` for `/en/admin`, `/ar/admin`, and case variants (`/Admin` → `/admin`):
  - **Login Experience (`/admin/login`):** Email/password authentication with a password visibility toggle (`Eye` / `EyeOff`), preview/dev `Partitioned` (`CHIPS`) + `SameSite=None` iframe cookie support, and a development/preview-only side diagnostics panel (automatically hidden in production).
  - **Content & Settings (`/admin/content`, `/admin/settings`):** Bilingual site copy keys, SEO defaults, contact channels, and social links.
  - **Catalog (`/admin/services`, `/admin/packages`, `/admin/process`, `/admin/faq`):** Full CRUD for landing page blocks.
  - **Projects & GitHub Sync (`/admin/projects`, `/admin/projects/new`, `/admin/projects/[id]`):** Live GitHub repository picker, automated README/media image candidate extraction, SSRF-safe server image ingestion into the `project-images` bucket, drag/order/featured controls, and `/api/github/sync` endpoint.
  - **Leads (`/admin/leads`):** Lead pipeline statuses (`new`, `contacted`, `won`, `lost`), notes, and deletion.
- **Indexing & SEO Guard:** Controlled by `ALLOW_INDEXING` (defaults to `"false"`), outputting `noindex, nofollow`, `Disallow: /` in `/robots.txt`, and an empty `/sitemap.xml` until explicitly enabled for production launch.

### 2. Tech Stack

| Layer              | Technology                              | Notes                                                                   |
| ------------------ | --------------------------------------- | ----------------------------------------------------------------------- |
| Hosting & URL      | Vercel Hobby (`*.vercel.app`)           | Uses `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` automatically       |
| Framework          | Next.js `16.5.1`                        | App Router, Turbopack, `src/proxy.ts`                                   |
| Language           | TypeScript `6.0.3`                      | `strict`, `noUncheckedIndexedAccess`, no `any`                          |
| UI & Styling       | React `19.3.1`, Tailwind CSS `v4`       | Dark-only "Futuristic Ink" tokens + `extendTailwindMerge` in `utils.ts` |
| Hero & Motion      | Custom WebGL shader + `motion`          | Liquid canvas hero + `IntersectionObserver` scroll reveal               |
| Forms & Validation | `react-hook-form` + `zod`               | Shared client/server validation schemas                                 |
| i18n               | `next-intl`                             | Arabic default (`rtl`), English (`ltr`), `as-needed` locale prefix      |
| Database & Auth    | Supabase (Postgres, Auth, Storage)      | RLS on every table; `project-images` bucket; `leads` source of truth    |
| GitHub Integration | `@octokit/rest`                         | Server-only fine-grained PAT; admin repo import + cron sync             |
| Notifications      | Pluggable (`src/lib/notifications/`)    | Telegram Bot API (default, free) or optional Gmail SMTP (`nodemailer`)  |
| Rate Limiting      | `@upstash/ratelimit` + `@upstash/redis` | Sliding-window IP protection with automatic in-memory fallback          |
| Tooling            | ESLint (flat config), Prettier, Vitest  | Pinned dependency versions                                              |

### 3. Folder Structure

```text
super-studio-eg/
├── .env.example                 # Environment variable template (including ALLOW_INDEXING)
├── SECURITY.md                  # Security rules & hardening checklist
├── README.md                    # Bilingual project documentation
├── next.config.ts               # Next.js config, next-intl plugin, image hosts, security config
├── public/
│   └── images/
│       └── site-preview.jpg     # Website preview banner used in README
├── supabase/
│   ├── migrations/              # 0001..0004 schemas, RLS policies & project-images storage bucket
│   └── seed.sql                 # Initial bilingual CMS seed data & studio defaults
├── messages/
│   ├── ar.json                  # Arabic UI strings (default)
│   └── en.json                  # English UI strings
└── src/
    ├── proxy.ts                 # i18n routing, /admin canonical redirects & header gate, nonce CSP
    ├── app/
    │   ├── [locale]/            # Localized landing page (+ reserved sub-route stubs)
    │   ├── admin/               # Protected admin portal (login + content, packages, services, process, faq, projects, leads, settings)
    │   ├── api/                 # Route handlers (/api/health, /api/contact, /api/github/sync, /api/admin/github/candidate)
    │   ├── sitemap.ts           # Dynamic XML sitemap (empty when ALLOW_INDEXING != "true")
    │   └── robots.ts            # Dynamic robots.txt (Disallow: / when ALLOW_INDEXING != "true")
    ├── features/                # Domain modules (auth, hero, home, content, contact, portfolio, packages, leads, admin)
    ├── components/              # Shared ui/, layout/ (Header, Footer, MobileMenu, SectionAnchorLink), shared/, and admin/
    ├── lib/
    │   ├── supabase/            # public.ts, server.ts (iframe/CHIPS cookies), browser.ts, admin.ts
    │   ├── github/              # client.ts (Octokit, server-only)
    │   ├── notifications/       # index.ts, telegram.ts (default), gmail.ts (optional)
    │   ├── security/            # headers.ts, rate-limit.ts, request.ts, sanitize.ts
    │   ├── seo/                 # metadata.ts, json-ld.ts
    │   ├── cache/               # tags.ts (ISR invalidation tags)
    │   ├── i18n/                # routing.ts, request.ts, navigation.ts
    │   ├── utils.ts             # extendTailwindMerge with custom --text-* font-size tokens
    │   └── env.ts               # Feature-scoped Zod env validation & ALLOW_INDEXING switch
    ├── config/                  # site.ts, navigation.ts, content-keys.ts, fallbacks.ts
    └── styles/                  # Dark-only Futuristic Ink tokens.css
```

### 4. Database, Admin Setup & Security

Full security rules are documented in [`SECURITY.md`](./SECURITY.md):

- **Database Migrations & Seed (`supabase/`):**
  1. Run `supabase/migrations/0001_initial_schema.sql` through `0004_projects_phase3.sql` in order in the Supabase SQL Editor.
  2. Run `supabase/seed.sql` to populate default services, packages, process steps, FAQs, site content, and site settings.
  3. Create your admin account in **Supabase → Authentication → Users** (enable **Auto Confirm User**), then grant admin access in `public.admin_profiles`:
     ```sql
     INSERT INTO public.admin_profiles (user_id, role)
     SELECT id, 'super_admin' -- or 'admin'
     FROM auth.users
     WHERE email = 'your-admin@example.com'
     ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
     ```
- **`project-images` storage bucket:** Public read, 5 MiB limit, strict image MIME allowlist, admin-only writes, and SSRF-protected server image imports.
- **Row-Level Security (RLS):** Enabled across all tables with deny-by-default policies. Anonymous visitors can only read active public records / published projects and submit valid `new` leads.
- **Authentication:** Every `/admin` page, Server Action, and admin API route independently enforces `requireAdmin()`.
- **Abuse & Transport Security:** Nonce-based CSP, `X-Frame-Options: DENY` (outside preview), Zod boundary validation, silent off-screen honeypot, sliding-window rate limiting, HTML/CRLF escaping, masked PII logs, and constant-time comparison for `CRON_SECRET`.

### 5. Environment Variables

Copy `.env.example` to `.env.local` (and configure the same keys in **Vercel → Settings → Environment Variables**):

| Variable                        | Scope                       | Description                                                                            |
| ------------------------------- | --------------------------- | -------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`          | Public (optional on Vercel) | Canonical site URL; defaults to Vercel deployment URL                                  |
| `NEXT_PUBLIC_SUPABASE_URL`      | Public                      | Supabase project URL                                                                   |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public                      | Supabase anonymous public key                                                          |
| `SUPABASE_SERVICE_ROLE_KEY`     | Server only                 | Supabase service-role key (server-only mutations)                                      |
| `GITHUB_TOKEN`                  | Server only                 | Fine-grained read-only GitHub PAT                                                      |
| `GITHUB_USERNAME`               | Server only                 | GitHub username/org for repository import & sync                                       |
| `NOTIFICATION_PROVIDER`         | Server only                 | `"telegram"` (default), `"gmail"`, or `"none"`                                         |
| `TELEGRAM_BOT_TOKEN`            | Server only                 | Required when `NOTIFICATION_PROVIDER=telegram`                                         |
| `TELEGRAM_CHAT_ID`              | Server only                 | Required when `NOTIFICATION_PROVIDER=telegram`                                         |
| `GMAIL_USER`                    | Server only                 | Required when `NOTIFICATION_PROVIDER=gmail`                                            |
| `GMAIL_APP_PASSWORD`            | Server only                 | Gmail App Password when `NOTIFICATION_PROVIDER=gmail`                                  |
| `NOTIFICATION_TO_EMAIL`         | Server only                 | Destination email when `NOTIFICATION_PROVIDER=gmail`                                   |
| `UPSTASH_REDIS_REST_URL`        | Server only                 | Upstash Redis REST URL (falls back safely in memory if omitted)                        |
| `UPSTASH_REDIS_REST_TOKEN`      | Server only                 | Upstash Redis REST token                                                               |
| `CRON_SECRET`                   | Server only                 | Bearer secret (min 16 chars) for `/api/github/sync`                                    |
| `ALLOW_INDEXING`                | Server only                 | Set `"true"` to allow search indexing; defaults to `"false"` (`noindex`, disallow `/`) |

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

**Super Studio EG** هو موقع وكالة رقمية متكامل بنظام التصميم الداكن **Futuristic Ink** (`#0b0b0c`)، مبني على Next.js 16 وثنائي اللغة (العربية `RTL` افتراضياً والإنجليزية `LTR`) بدون أي خدمات مدفوعة:

- **واجهة الهيرو التفاعلية (WebGL Liquid Hero):** محاكاة حبر سائل متجاوب مع المؤشر واللمس فوق شعار `SUPER`، مع دعم تقليل الحركة والتنقل السلس للأقسام بدون ترك `#contact` عالقاً في رابط المتصفح (`SectionAnchorLink`).
- **الصفحة الرئيسية الكاملة (`/[locale]`):** تقرأ جميع النصوص والبيانات من قاعدة البيانات مع قيم افتراضية جاهزة (`src/config/site.ts` و`src/config/fallbacks.ts`):
  - **الخدمات (`#services`):** شبكة بطاقات الخدمات الرئيسية.
  - **الباقات (`#packages`):** تبويبات متكاملة / شهرية / طلبات فردية، مع إخفاء أي تبويب فارغ، وعبارة «تبدأ من» للباقات المرنة، واختيار تلقائي للباقة في النموذج عبر `/?package=<slug>` مع التمرير السلس لنموذج الطلب.
  - **خطوات العمل (`#process`):** 4 خطوات متسلسلة من الفكرة حتى الإطلاق.
  - **الأعمال (`#work`):** شبكة مشاريع منشورة، مع حالة انتظار محايدة وواضحة عند عدم نشر مشاريع بعد.
  - **الأسئلة الشائعة (`#faq`):** قائمة قابلة للطي متوافقة مع قارئات الشاشة ولوحة المفاتيح مع بيانات منظمة `FAQPage JSON-LD`.
  - **نموذج الطلب والتواصل (`#contact`):** تحقق مشترك عبر Zod، وتوحيد أرقام الهواتف المصرية، وحقل Honeypot مخفي عن الشاشة وقارئات الشاشة، وحماية من الإغراق (Upstash Redis مع بديل محلي تلقائي)، وحفظ الطلبات في Supabase ثم إرسال إشعار عبر Telegram. بيانات الاستوديو الافتراضية (`+201286266142` هاتف وواتساب و`ahmed2003ghareb@gmail.com`) قابلة للتعديل في أي وقت من `/admin/settings`.
  - **رابط الإدارة في الفوتر:** رابط `لوحة الإدارة` / `Admin` في أسفل الفوتر للانتقال المباشر إلى `/admin`.
- **لوحة التحكم (`/admin` و`/admin/login`):** بوابة إدارة محمية بالكامل بـ `requireAdmin()` مع توجيه تلقائي في `src/proxy.ts` لأي صيغة مثل `/en/admin` أو `/ar/admin` أو `/Admin` إلى `/admin`:
  - **شاشة تسجيل الدخول (`/admin/login`):** دخول بالبريد الإلكتروني وكلمة المرور مع زر إظهار/إخفاء كلمة المرور، ودعم كوكيز المعاينة (`Partitioned` / `SameSite=None`)، ولوحة تشخيص أخطاء جانبية تعمل في التطوير والمعاينة فقط وتُخفى تلقائياً في الإنتاج.
  - إدارة نصوص الموقع والإعدادات (`/admin/content`، `/admin/settings`).
  - إدارة الخدمات والباقات وخطوات العمل والأسئلة الشائعة (`/admin/services`، `/admin/packages`، `/admin/process`، `/admin/faq`).
  - **إدارة المشاريع وتكامل GitHub (`/admin/projects`):** استيراد المستودعات، استخراج صور المعاينة بأمان (SSRF-safe)، الرفع إلى حاوية التخزين `project-images`، والمزامنة عبر `/api/github/sync`.
  - إدارة طلبات العملاء (`/admin/leads`).
- **التحكم في الفهرسة (`ALLOW_INDEXING`):** القيمة الافتراضية `"false"` لمنع فهرسة الموقع أثناء التجهيز (`noindex, nofollow` ومنع الزحف في `/robots.txt` وإرجاع خريطة `/sitemap.xml` فارغة)، وتُفعّل فقط بضبط `ALLOW_INDEXING=true`.

### 2. التقنيات المستخدمة

| الطبقة                  | التقنية                                 | ملاحظات                                                |
| ----------------------- | --------------------------------------- | ------------------------------------------------------ |
| الاستضافة والرابط       | Vercel Hobby (`*.vercel.app`)           | يستخدم رابط Vercel الافتراضي تلقائياً                   |
| إطار العمل              | Next.js `16.5.1`                        | App Router, Turbopack, `src/proxy.ts`                  |
| اللغة                   | TypeScript `6.0.3`                      | تفعيل الوضع الصارم ومنع `any`                          |
| الواجهة والتنسيق        | React `19.3.1`, Tailwind CSS `v4`       | تصميم داكن فقط + إعداد `extendTailwindMerge` للأزرار   |
| الهيرو والحركة          | WebGL Shader + `motion`                 | حبر تفاعلي وظهور تدريجي عند التمرير                    |
| النماذج والتحقق         | `react-hook-form` + `zod`               | مخطط تحقق موحد بين العميل والخادم                      |
| تعدد اللغات             | `next-intl`                             | العربية افتراضية (`rtl`) والإنجليزية (`ltr`)           |
| قاعدة البيانات والتخزين | Supabase (Postgres, Auth, Storage)      | RLS على كل الجداول + حاوية التخزين `project-images`    |
| تكامل GitHub            | `@octokit/rest`                         | يعمل على الخادم فقط لاستيراد ومزامنة المشاريع المختارة |
| الإشعارات               | طبقة مرنة (`src/lib/notifications/`)    | بوت Telegram افتراضياً (مجاني)، أو Gmail SMTP اختيارياً  |
| الحماية من الإغراق      | `@upstash/ratelimit` + `@upstash/redis` | مع بديل آمن في الذاكرة عند غياب إعدادات Redis          |

### 3. إعداد قاعدة البيانات والأدمن (Supabase)

1. نفّذ ملفات التهجير الأربعة بالترتيب في **Supabase SQL Editor**:
   - `supabase/migrations/0001_initial_schema.sql` حتى `0004_projects_phase3.sql`.
2. نفّذ ملف `supabase/seed.sql` لإدخال البيانات الأولية.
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

- **متغيرات عامة:** `NEXT_PUBLIC_SITE_URL`، `NEXT_PUBLIC_SUPABASE_URL`، `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **متغيرات الخادم فقط:** `SUPABASE_SERVICE_ROLE_KEY`، `GITHUB_TOKEN`، `GITHUB_USERNAME`، `UPSTASH_REDIS_REST_URL`، `UPSTASH_REDIS_REST_TOKEN`، `CRON_SECRET`.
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
