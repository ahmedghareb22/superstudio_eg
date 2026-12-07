# Super Studio EG

**Bilingual Digital Agency Platform** (Arabic RTL default & English) — built on 100% free tiers with Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4, Supabase, GitHub Portfolio Sync, Upstash Redis, and a pluggable notification layer (Telegram bot by default, optional Gmail SMTP).

> **Language / اللغة:** [English](#english) · [العربية](#arabic)

---

## Preview

<!-- Replace with your final site screenshot (e.g. ./public/images/preview.png) once UI is complete -->

![Super Studio EG Website Preview](./public/images/preview-placeholder.svg)

---

<a id="english"></a>

## English Documentation

### 1. Project Overview

**Super Studio EG** is a digital agency web application designed around a strict layered architecture, free-tier infrastructure (`*.vercel.app` default URL, no paid services or custom domain required), and a security-first baseline:

- **Public Website (`[locale]`):** Arabic (RTL, default) and English (LTR) pages for Home, Services, Packages, Portfolio (with dynamic project case studies and ISR), About, and Contact.
- **Admin Dashboard (`/admin`):** Protected management shell for projects (including GitHub repository sync visibility), service packages, and incoming contact leads (with the Supabase database as the source of truth).
- **API Endpoints (`/api`):** Health check (`GET /api/health`), rate-limited contact submissions (`POST /api/contact`), and protected GitHub portfolio sync (`POST /api/github/sync`).

> **Current Phase:** Structure, configuration, database migrations (with RLS), security utilities, pluggable notification layer, and typed stubs are in place. UI design, marketing copy, and full feature implementations will be built in the next phase.

### 2. Tech Stack (Free-Tier Ready)

| Layer              | Technology                              | Notes                                                                         |
| ------------------ | --------------------------------------- | ----------------------------------------------------------------------------- |
| Hosting & URL      | Vercel Hobby (`*.vercel.app`)           | Uses `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` automatically             |
| Framework          | Next.js `16.5.1`                        | App Router, Turbopack, `src/proxy.ts`                                         |
| Language           | TypeScript `6.0.3`                      | `strict`, `noUncheckedIndexedAccess`, no `any`                                |
| UI & Styling       | React `19.3.1`, Tailwind CSS `v4`       | Base tokens in `src/styles/tokens.css`                                        |
| Animation          | `motion`                                | Client leaf components only                                                   |
| Forms & Validation | `react-hook-form` + `zod`               | Shared client/server validation schemas                                       |
| i18n               | `next-intl`                             | Arabic default (`rtl`), English (`ltr`)                                       |
| Database & Auth    | Supabase (Postgres, Auth, Storage)      | Free tier; Row-Level Security (RLS) on every table; source of truth for leads |
| GitHub Sync        | `@octokit/rest`                         | Server-only, read-only fine-grained token                                     |
| Notifications      | Pluggable (`src/lib/notifications/`)    | Telegram Bot API (default, free) or optional Gmail SMTP (`nodemailer`)        |
| Rate Limiting      | `@upstash/ratelimit` + `@upstash/redis` | Free tier sliding-window IP protection                                        |
| Tooling            | ESLint (flat config), Prettier, Vitest  | Exact pinned dependency versions                                              |

### 3. Architecture Rules

1. **Feature-based modules:** Each domain (`auth`, `contact`, `portfolio`, `packages`, `services`, `leads`) owns its components, Server Actions, queries, schemas, and types inside `src/features/<feature>/`.
2. **Server by default:** Components are Server Components unless `"use client"` is strictly needed at the smallest leaf component.
3. **Strict layering:** `src/app/` (thin routes & metadata) → `src/features/` (logic & UI) → `src/lib/` (infrastructure). Routes never contain business logic.
4. **Data Access Layer:** Supabase and GitHub calls live only in `src/features/*/queries.ts` and `src/lib/*`. UI components never call Supabase directly.
5. **`server-only` guard:** Every module touching secrets, service-role clients, notification credentials, or database queries imports `"server-only"`.
6. **Boundary validation:** Environment variables, forms, route handlers, and GitHub payloads are validated with Zod.
7. **Database-first leads:** Contact submissions are persisted to Supabase `leads` first; notifications are best-effort so leads are never lost.
8. **Centralized constants:** Site config, navigation, and fallback package data live in `src/config/`.
9. **Named exports:** Used everywhere except Next.js special files (`page.tsx`, `layout.tsx`, `route.ts`, etc.).

### 4. Folder Structure

```text
super-studio-eg/
├── .env.example                 # Required environment variable placeholders
├── SECURITY.md                  # Mandatory security specification & checklist
├── README.md                    # Bilingual project documentation
├── next.config.ts               # Next.js config, next-intl plugin, image allowlist, headers
├── eslint.config.mjs            # Flat ESLint config (Core Web Vitals + strict TS)
├── tsconfig.json                # Strict TypeScript configuration
├── supabase/
│   ├── migrations/              # SQL schema + deny-by-default RLS & storage policies
│   └── seed.sql                 # Initial seed placeholder
├── messages/
│   ├── ar.json                  # Arabic translations (default)
│   └── en.json                  # English translations
├── public/
│   ├── images/                  # Static images & preview placeholder
│   ├── fonts/                   # Local fonts
│   └── og/                      # Open Graph images
└── src/
    ├── proxy.ts                 # i18n routing, /admin session gate, nonce CSP headers
    ├── app/
    │   ├── [locale]/            # Localized public routes (home, services, packages, portfolio, about, contact)
    │   ├── admin/               # Protected admin portal (login, dashboard, projects, leads, packages)
    │   ├── api/                 # Route handlers (/api/health, /api/contact, /api/github/sync)
    │   ├── sitemap.ts           # Dynamic XML sitemap
    │   ├── robots.ts            # Blocks /admin and /api
    │   ├── manifest.ts          # Web app manifest
    │   └── globals.css          # Tailwind v4 entry
    ├── features/                # Domain modules (auth, contact, portfolio, packages, services, leads)
    ├── components/              # Shared ui/, layout/, and shared/ components
    ├── lib/
    │   ├── supabase/            # server.ts, browser.ts, admin.ts
    │   ├── github/              # client.ts (Octokit, server-only)
    │   ├── notifications/       # index.ts, types.ts, telegram.ts (default), gmail.ts (optional)
    │   ├── security/            # headers.ts, rate-limit.ts, sanitize.ts
    │   ├── seo/                 # metadata.ts, json-ld.ts
    │   ├── i18n/                # routing.ts, request.ts
    │   ├── env.ts               # Zod-validated env
    │   └── utils.ts             # cn() helper
    ├── config/                  # site.ts, navigation.ts, packages.ts
    ├── hooks/                   # Shared client hooks
    ├── types/                   # Database & shared TypeScript types
    └── styles/                  # Design tokens CSS
```

### 5. Database & Security Highlights

Full rules are documented in [`SECURITY.md`](./SECURITY.md):

- **Database Schema (`supabase/migrations/`):**
  - `projects`: Bilingual portfolio items with tags, GitHub repo link, featured/published flags.
  - `packages`: Bilingual service packages (`one_time` | `monthly`) with active state.
  - `leads`: Contact inquiries (`new` | `contacted` | `won` | `lost`) with length constraints; acts as the source of truth.
  - `admin_profiles`: Maps `auth.users` IDs to admin roles (`admin` | `super_admin`).
  - `portfolio` storage bucket: Public read, 5 MiB limit, image MIME allowlist, admin-only writes.
- **Row-Level Security (RLS):** Enabled on every table (deny-by-default). Public visitors can only read published projects and active packages, and insert new leads (`status = 'new'`).
- **Authentication:** Supabase Auth (sign-ups disabled; admin accounts created manually). Every admin page, Server Action, and protected route calls `requireAdmin()`.
- **HTTP Security Headers:** Nonce-based `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `X-Frame-Options: DENY`.
- **Abuse & Input Protection:** Zod validation, honeypot field, Upstash sliding-window rate limiting, HTML escaping, header-injection stripping, PII masking in logs, and constant-time secret comparison for `CRON_SECRET`.

### 6. Environment Variables

Copy `.env.example` to `.env.local` and fill in your values (validated by `src/lib/env.ts`):

| Variable                        | Scope                       | Description                                                                           |
| ------------------------------- | --------------------------- | ------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`          | Public (optional on Vercel) | Site URL; defaults to `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` (`*.vercel.app`) |
| `NEXT_PUBLIC_SUPABASE_URL`      | Public                      | Supabase project URL                                                                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public                      | Supabase anonymous public key                                                         |
| `SUPABASE_SERVICE_ROLE_KEY`     | Server only                 | Supabase service-role key (bypasses RLS)                                              |
| `GITHUB_TOKEN`                  | Server only                 | Fine-grained read-only GitHub PAT                                                     |
| `GITHUB_USERNAME`               | Server only                 | GitHub username/org for portfolio sync                                                |
| `NOTIFICATION_PROVIDER`         | Server only                 | `"telegram"` (default), `"gmail"`, or `"none"`                                        |
| `TELEGRAM_BOT_TOKEN`            | Server only                 | Required when `NOTIFICATION_PROVIDER=telegram`                                        |
| `TELEGRAM_CHAT_ID`              | Server only                 | Required when `NOTIFICATION_PROVIDER=telegram`                                        |
| `GMAIL_USER`                    | Server only                 | Required when `NOTIFICATION_PROVIDER=gmail`                                           |
| `GMAIL_APP_PASSWORD`            | Server only                 | Gmail App Password when `NOTIFICATION_PROVIDER=gmail`                                 |
| `NOTIFICATION_TO_EMAIL`         | Server only                 | Destination email when `NOTIFICATION_PROVIDER=gmail`                                  |
| `UPSTASH_REDIS_REST_URL`        | Server only                 | Upstash Redis REST URL                                                                |
| `UPSTASH_REDIS_REST_TOKEN`      | Server only                 | Upstash Redis REST token                                                              |
| `CRON_SECRET`                   | Server only                 | Bearer secret (min 16 chars) for `/api/github/sync`                                   |

### 7. Getting Started & Scripts

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local

# 3. Run development server (port 3000)
npm run dev

# 4. Type-check & lint
npm run lint

# 5. Check code formatting
npm run format:check

# 6. Build for production
npm run build
```

---

<a id="arabic"></a>

## التوثيق بالعربية

### 1. نظرة عامة على المشروع

**Super Studio EG** هو موقع وتطبيق ويب متكامل لوكالة رقمية، يعمل بالكامل على الخطط المجانية (بدون ميزانية أو نطاق مخصص حالياً، مع استخدام رابط `*.vercel.app` الافتراضي) وبمعايير أمان صارمة منذ البداية:

- **الموقع العام (`[locale]`):** يدعم اللغة العربية كافتراضية (RTL) واللغة الإنجليزية (LTR)، ويشمل صفحات: الرئيسية، الخدمات، الباقات، معرض الأعمال (مع صفحات تفاصيل المشاريع وISR)، من نحن، وتواصل معنا.
- **لوحة التحكم (`/admin`):** لوحة إدارة محمية لإدارة المشاريع (وربطها مع مستودعات GitHub المختارة)، الباقات، وطلبات العملاء (Leads) مع اعتماد قاعدة البيانات كمصدر الحقيقة الرئيسي.
- **واجهات البرمجة (`/api`):** مسار فحص الحالة (`/api/health`)، ومسار استقبال طلبات التواصل المحمي بمحدد الطلبات (`/api/contact`)، ومسار مزامنة مشاريع GitHub المحمي (`/api/github/sync`).

> **المرحلة الحالية:** تم إعداد الهيكل الكامل للملفات، ملفات الإعدادات، جداول قاعدة البيانات وسياسات الحماية (RLS)، أدوات الأمان، وطبقة الإشعارات المرنة. سيتم بناء التصميم والمحتوى والوظائف الكاملة في المرحلة القادمة.

### 2. التقنيات المستخدمة (متوافقة مع الخطط المجانية)

| الطبقة                   | التقنية                                 | ملاحظات                                                     |
| ------------------------ | --------------------------------------- | ----------------------------------------------------------- |
| الاستضافة والرابط        | Vercel Hobby (`*.vercel.app`)           | يستخدم رابط Vercel الافتراضي تلقائياً بدون نطاق مدفوع        |
| إطار العمل               | Next.js `16.5.1`                        | App Router, Turbopack, `src/proxy.ts`                       |
| اللغة                    | TypeScript `6.0.3`                      | تفعيل الوضع الصارم ومنع `any`                               |
| الواجهة والتنسيق         | React `19.3.1`, Tailwind CSS `v4`       | متغيرات التصميم في `src/styles/tokens.css`                  |
| الحركة                   | `motion`                                | داخل مكونات العميل فقط                                      |
| النماذج والتحقق          | `react-hook-form` + `zod`               | مخطط تحقق موحد بين العميل والخادم                           |
| تعدد اللغات              | `next-intl`                             | العربية افتراضية (`rtl`) والإنجليزية (`ltr`)                |
| قاعدة البيانات والمصادقة | Supabase (Postgres, Auth, Storage)      | الخطة المجانية مع تفعيل RLS؛ المصدر الرئيسي لبيانات العملاء |
| تكامل GitHub             | `@octokit/rest`                         | يعمل على الخادم فقط بصلاحيات قراءة محددة                    |
| الإشعارات                | طبقة مرنة (`src/lib/notifications/`)    | بوت Telegram افتراضياً (مجاني)، أو Gmail SMTP اختيارياً       |
| الحماية من الإغراق       | `@upstash/ratelimit` + `@upstash/redis` | الخطة المجانية لتحديد عدد الطلبات لكل IP                    |

### 3. قواعد الهيكلة المعمارية

1. **التنظيم حسب الميزة (Feature-based):** كل مجال (`auth`, `contact`, `portfolio`, `packages`, `services`, `leads`) يضم مكوناته واستعلاماته ومخططاته داخل `src/features/`.
2. **الخادم أولاً (Server by default):** جميع المكونات تعمل على الخادم إلا عند الحاجة الفعلية للتفاعل (`"use client"`).
3. **الفصل الصارم للطبقات:** `src/app/` (المسارات فقط) ← `src/features/` (المنطق والواجهة) ← `src/lib/` (البنية التحتية).
4. **طبقة الوصول للبيانات:** استعلامات Supabase وGitHub تكون داخل `queries.ts` و`lib/` فقط، ولا تستدعى مباشرة من المكونات.
5. **عزل الأسرار:** أي ملف يتعامل مع مفاتيح سرية أو الإشعارات أو قاعدة البيانات يبدأ بـ `import "server-only"`.
6. **حفظ الطلبات أولاً:** يتم حفظ كل طلب تواصل في جدول `leads` بقاعدة البيانات أولاً ثم إرسال الإشعار، بحيث لا يضيع أي طلب حتى لو تعطل مزود الإشعارات.

### 4. قاعدة البيانات والأمان

تم تطبيق قواعد الأمان الموثقة في ملف [`SECURITY.md`](./SECURITY.md):

- **الجداول (`supabase/migrations/`):** `projects`، `packages`، `leads`، `admin_profiles`، بالإضافة إلى حاوية التخزين `portfolio` للصور (بحد أقصى 5 ميجابايت وبصلاحيات رفع للمشرف فقط).
- **سياسات الحماية (RLS):** مفعّلة على كل الجداول بالمنع الافتراضي؛ الزائر يمكنه فقط قراءة المشاريع المنشورة والباقات النشطة وإرسال طلب تواصل جديد (`leads`).
- **حماية لوحة التحكم:** تسجيل الدخول عبر Supabase Auth مع تعطيل التسجيل العام، والتحقق من الصلاحيات عبر `requireAdmin()` في كل صفحة وإجراء إداري.
- **ترويسات الأمان والحماية:** تطبيق `CSP` معتمد على Nonce، و`HSTS`، وحماية النماذج عبر Honeypot، وتحديد معدل الطلبات عبر Upstash، وتنظيف النصوص لمنع XSS وحقن الترويسات.

### 5. متغيرات البيئة

انسخ ملف `.env.example` إلى `.env.local` وأضف القيم المطلوبة (يتم التحقق منها عبر `src/lib/env.ts`):

- **متغيرات عامة:** `NEXT_PUBLIC_SITE_URL` (اختياري على Vercel لاستخدام رابط `*.vercel.app` الافتراضي)، `NEXT_PUBLIC_SUPABASE_URL`، `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **متغيرات خاصة بالخادم فقط:** `SUPABASE_SERVICE_ROLE_KEY`، `GITHUB_TOKEN`، `GITHUB_USERNAME`، `UPSTASH_REDIS_REST_URL`، `UPSTASH_REDIS_REST_TOKEN`، `CRON_SECRET`.
- **متغيرات الإشعارات (اختر المزود عبر `NOTIFICATION_PROVIDER`):**
  - افتراضياً (`telegram`): `TELEGRAM_BOT_TOKEN`، `TELEGRAM_CHAT_ID`.
  - اختيارياً (`gmail`): `GMAIL_USER`، `GMAIL_APP_PASSWORD`، `NOTIFICATION_TO_EMAIL`.
  - بدون إشعارات (`none`): حفظ في قاعدة البيانات فقط.

### 6. أوامر التشغيل

```bash
# 1. تثبيت الحزم
npm install

# 2. إعداد متغيرات البيئة
cp .env.example .env.local

# 3. تشغيل خادم التطوير (منفذ 3000)
npm run dev

# 4. فحص الأنواع وجودة الكود
npm run lint

# 5. فحص تنسيق الكود
npm run format:check

# 6. بناء نسخة الإنتاج
npm run build
```
