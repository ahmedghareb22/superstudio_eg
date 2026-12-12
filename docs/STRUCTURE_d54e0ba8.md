# Super Studio EG: Project Structure Spec

Scope of this phase: **structure and configuration only**. No page design, no real copy, no styling beyond base setup. Every file created must be either config or a minimal typed stub with a TODO comment.

## 1. Stack (latest stable, pinned)

| Layer              | Choice                                     | Notes                                                                                                        |
| ------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Framework          | Next.js **16.5.x** (App Router, Turbopack) | Pin the exact version in package.json. Upgrade to the patched 16.5.x after the Dec 15, 2026 security release |
| Language           | TypeScript (strict)                        | `strict`, `noUncheckedIndexedAccess`, no `any`                                                               |
| UI                 | React 19, Tailwind CSS v4, shadcn/ui       |                                                                                                              |
| Animation          | `motion`                                   | Only in client components, lazy-loaded                                                                       |
| Forms / validation | react-hook-form + Zod                      | One Zod schema shared by client and server                                                                   |
| i18n               | next-intl                                  | Arabic default (RTL), English ready                                                                          |
| Backend            | Next.js Route Handlers + Server Actions    | No separate Node server                                                                                      |
| Database           | Supabase (Postgres)                        | Auth + Storage + RLS                                                                                         |
| Admin              | `/admin` protected by Supabase Auth        |                                                                                                              |
| GitHub             | `@octokit/rest`, server-side only          | Syncs repos into the portfolio                                                                               |
| Email              | Resend                                     | Contact form notifications                                                                                   |
| Rate limiting      | Upstash Ratelimit                          |                                                                                                              |
| Lint / format      | ESLint (flat config) + Prettier            |                                                                                                              |
| Tests              | Vitest (unit), Playwright (e2e, later)     |                                                                                                              |

## 2. Architecture rules (non-negotiable)

1. **Feature-based folders.** Each feature owns its components, actions, queries, schemas and types.
2. **Server by default.** Add `"use client"` only when needed, and push it to the smallest leaf component.
3. **Strict layering:** `app/` (routes only, thin) → `features/` (logic + UI) → `lib/` (infrastructure) . Routes never contain business logic.
4. **Data Access Layer.** Database and GitHub calls live only in `features/*/queries.ts` and `lib/*`. Components never call Supabase directly.
5. **`server-only` guard** on every file that touches secrets or the database.
6. **Validate everything** that crosses a boundary (forms, route handlers, env vars, GitHub responses) with Zod.
7. **No magic strings or numbers.** Constants live in `config/`.
8. **One responsibility per file.** Max ~150 lines per component. Split when bigger.
9. **No duplicated code.** Shared pieces go to `components/ui` or `lib/utils`.
10. **Named exports** everywhere except Next.js special files (page, layout, route, etc.).
11. Next.js 16 specifics: use `proxy.ts` (not `middleware.ts`), `params` and `searchParams` are async, Turbopack is the default bundler.

## 3. Folder tree

```
super-studio-eg/
├── .env.example
├── .gitignore
├── .prettierrc
├── eslint.config.mjs
├── next.config.ts
├── tsconfig.json
├── package.json
├── README.md
├── SECURITY.md
├── supabase/
│   ├── migrations/              # SQL migrations (schema + RLS policies)
│   └── seed.sql
├── public/
│   ├── images/
│   ├── fonts/
│   └── og/                      # Open Graph images
├── messages/
│   ├── ar.json
│   └── en.json
└── src/
    ├── proxy.ts                 # i18n routing + admin auth gate + security headers
    ├── app/
    │   ├── [locale]/
    │   │   ├── layout.tsx       # html lang/dir, fonts, providers
    │   │   ├── page.tsx         # Home
    │   │   ├── services/page.tsx
    │   │   ├── packages/page.tsx
    │   │   ├── portfolio/
    │   │   │   ├── page.tsx
    │   │   │   └── [slug]/page.tsx
    │   │   ├── about/page.tsx
    │   │   ├── contact/page.tsx
    │   │   ├── not-found.tsx
    │   │   └── error.tsx
    │   ├── admin/
    │   │   ├── layout.tsx       # auth-checked shell
    │   │   ├── login/page.tsx
    │   │   ├── page.tsx         # dashboard
    │   │   ├── projects/page.tsx
    │   │   ├── leads/page.tsx
    │   │   └── packages/page.tsx
    │   ├── api/
    │   │   ├── contact/route.ts
    │   │   ├── github/sync/route.ts   # protected, admin or cron only
    │   │   └── health/route.ts
    │   ├── sitemap.ts
    │   ├── robots.ts
    │   ├── manifest.ts
    │   └── globals.css
    ├── features/
    │   ├── contact/
    │   │   ├── components/
    │   │   ├── actions.ts       # server action
    │   │   ├── schema.ts        # Zod
    │   │   └── types.ts
    │   ├── portfolio/
    │   │   ├── components/
    │   │   ├── queries.ts
    │   │   ├── github.ts        # GitHub → Project mapper
    │   │   ├── schema.ts
    │   │   └── types.ts
    │   ├── packages/
    │   │   ├── components/
    │   │   ├── queries.ts
    │   │   └── types.ts
    │   ├── services/
    │   │   └── components/
    │   ├── leads/               # admin side
    │   │   ├── components/
    │   │   ├── actions.ts
    │   │   └── queries.ts
    │   └── auth/
    │       ├── actions.ts
    │       └── session.ts       # getSession(), requireAdmin()
    ├── components/
    │   ├── ui/                  # shadcn primitives
    │   ├── layout/              # Header, Footer, Container, Section
    │   └── shared/              # reusable, feature-agnostic
    ├── lib/
    │   ├── supabase/
    │   │   ├── server.ts        # server client (cookies)
    │   │   ├── browser.ts       # anon client, client components only
    │   │   └── admin.ts         # service-role client, server-only
    │   ├── github/client.ts     # Octokit instance, server-only
    │   ├── email/resend.ts
    │   ├── security/
    │   │   ├── rate-limit.ts
    │   │   ├── sanitize.ts
    │   │   └── headers.ts       # CSP + security headers builder
    │   ├── seo/
    │   │   ├── metadata.ts      # buildMetadata() helper
    │   │   └── json-ld.ts       # Organization, Service, BreadcrumbList
    │   ├── i18n/
    │   │   ├── routing.ts
    │   │   └── request.ts
    │   ├── env.ts               # Zod-validated env, fails fast at build
    │   └── utils.ts
    ├── config/
    │   ├── site.ts              # name, url, social links, contact
    │   ├── navigation.ts
    │   └── packages.ts          # fallback package data
    ├── hooks/
    ├── types/
    │   └── database.ts          # generated Supabase types
    └── styles/
        └── tokens.css           # design tokens (colors, spacing, radius)
```

## 4. Database (Supabase) tables to plan

Create migration files only, with RLS enabled on **every** table.

- `projects`: id, slug, title_ar, title_en, description_ar, description_en, cover_url, tags[], github_repo, live_url, featured, published, sort_order, created_at
- `packages`: id, slug, name_ar, name_en, price, original_price, features_ar[], features_en[], type (`one_time` | `monthly`), is_starting_from, active, sort_order
- `leads`: id, name, phone, email, business_name, package_slug, message, status (`new` | `contacted` | `won` | `lost`), source, created_at
- `admin_profiles`: user_id (FK to auth.users), role

RLS summary: the public can **read** published projects and active packages, and can **insert** leads only. Everything else is admin only.

## 5. SEO groundwork

- `generateMetadata` on every route through `buildMetadata()`.
- `hreflang` alternates, canonical URLs, Open Graph and Twitter cards.
- JSON-LD: `Organization`, `WebSite`, `Service`, `BreadcrumbList`.
- `sitemap.ts` pulls published projects dynamically. `robots.ts` blocks `/admin` and `/api`.
- Fonts via `next/font` with `display: swap`. Images via `next/image` with explicit sizes.
- Target Core Web Vitals: LCP < 2.5s, CLS < 0.1, INP < 200ms.
- Static generation where possible. Use ISR for portfolio (`revalidate`).

## 6. Environment variables (`.env.example`)

```
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server only, never prefixed NEXT_PUBLIC
GITHUB_TOKEN=                     # fine-grained, read-only, server only
GITHUB_USERNAME=
RESEND_API_KEY=
CONTACT_TO_EMAIL=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
CRON_SECRET=
```

All validated in `src/lib/env.ts` with Zod. The app must fail to build if a required variable is missing.

## 7. Deliverables for this phase

1. The full folder tree above, created.
2. Config files fully written: `package.json` (pinned versions), `tsconfig.json`, `next.config.ts` (with security headers hook), `eslint.config.mjs`, `.prettierrc`, `.env.example`, `.gitignore`.
3. `src/lib/env.ts`, `src/config/site.ts`, `src/lib/seo/metadata.ts`, `src/proxy.ts` written properly.
4. Every other file: a minimal typed stub with a one-line comment describing its purpose.
5. A `README.md` that explains the architecture rules, the folder map and the run commands.

**Do not** design pages, write marketing copy, or add features yet. Stop after the structure and ask for confirmation before the next step.
