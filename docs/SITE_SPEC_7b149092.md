# Super Studio EG: Site Spec v2 (design system + bilingual + full admin CMS)

This file **replaces** the earlier "admin dashboard for projects" request. If you already built parts of it, keep them and extend them. It also overrides these earlier decisions: light/dark theme (now **dark only**), and the idea that the admin only manages projects (the admin now controls **the whole site's content**).

It still follows STRUCTURE.md, SECURITY.md, AMENDMENT.md and HERO_SPEC.md.

**Work in phases. Do only the phase I ask for, then stop and wait for my confirmation.**

---

## 0. Decisions

1. **Dark only.** No light theme, no theme toggle.
2. **Bilingual: Arabic (default) + English.** Arabic is served at `/`, English at `/en`.
3. **Everything editable from the admin:** prices, packages, services, projects, FAQs, process steps, site texts, contact details. No redeploy needed to change content.
4. **Visual identity: "Futuristic Ink".** The whole site shares the hero's style (section 2).
5. Never write on the site that the work is made with AI. Do not mention AI anywhere in copy or metadata.

---

## 1. Dark-only patch for the hero and the app (Phase 1)

1. Delete the light theme and the theme toggle component. Remove the no-flash theme script and the `MutationObserver` for theme changes in `LiquidHeroCanvas.tsx` (keep `refreshColors()` in the renderer, it is harmless).
2. `tokens.css`: the dark values become the **only** values:

```css
:root {
  color-scheme: dark;
  --hero-bg: #0b0b0c;
  --hero-ink: #f4f4f1;
  --hero-liquid-1: #ff1f8e;
  --hero-liquid-2: #ff6a00;
  --hero-liquid-3: #1b2bff;
  --hero-liquid-4: #3a1f8f;
  --header-height: 72px;
}
```

3. In `shader.ts`, change exactly these two things (tested):
   - the shadow line becomes: `col = mix(col, col * 0.55, sh * 0.45);`
   - the inside-liquid line stays `vec3 inside = mix(liquid, uBg, txt);` (letters flip to the dark page color inside the liquid).
4. Add `<meta name="theme-color" content="#0b0b0c">` and set `<html class="dark">` permanently.
5. Hero result on dark: light-colored giant wordmark, the liquid with its colors, letters become dark where the liquid passes.

---

## 2. Design system: "Futuristic Ink"

Goal: one consistent, premium, slightly sci-fi look, derived from the hero: huge condensed-feeling type, tiny technical labels, hairline borders, big empty space, and color that appears only as liquid-like glows.

### 2.1 Tokens (add to `tokens.css`, expose in the Tailwind v4 theme)

```css
:root {
  /* surfaces */
  --bg: #0b0b0c;
  --surface-1: #111113;
  --surface-2: #17171a;
  --border: rgb(255 255 255 / 0.08);
  --border-strong: rgb(255 255 255 / 0.18);
  /* text */
  --text: #f4f4f1;
  --text-muted: #9a9a95;
  --text-faint: #5d5d59;
  /* accents (same four colors as the liquid) */
  --accent-magenta: #ff1f8e;
  --accent-orange: #ff6a00;
  --accent-blue: #1b2bff;
  --accent-violet: #3a1f8f;
  --gradient-liquid: linear-gradient(
    120deg,
    #ff1f8e 0%,
    #ff6a00 35%,
    #1b2bff 70%,
    #3a1f8f 100%
  );
  /* shape */
  --radius-sm: 12px;
  --radius-md: 20px;
  --radius-lg: 28px;
  --radius-pill: 999px;
  /* layout */
  --container: 1280px;
  --section-y: clamp(5rem, 12vw, 10rem);
  /* motion */
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --dur-fast: 200ms;
  --dur-base: 400ms;
  --dur-slow: 800ms;
}
```

### 2.2 Typography

- **Latin display:** Inter, weight 900, uppercase for big headings, `letter-spacing: -0.02em`, `line-height: 0.9`. Sizes use `clamp()`: hero-size `clamp(3.5rem, 14vw, 15rem)`, H1 `clamp(2.5rem, 8vw, 7rem)`, H2 `clamp(2rem, 5vw, 4.5rem)`.
- **Arabic display and body:** one Arabic font with heavy weights (IBM Plex Sans Arabic, Cairo or Tajawal). Weight 800 to 900 for headings.
- **Critical Arabic rule:** never apply `letter-spacing` or `text-transform: uppercase` to Arabic text (it breaks letter joining). Scope those styles to `:lang(en)` only. Arabic headings use `line-height: 1.15`.
- **Tiny technical labels** (section labels, numbers, hints): 11 to 12px, uppercase in English, `letter-spacing: 0.14em`, `--text-muted`. In Arabic: 13px, normal spacing.
- Body: 16 to 18px, `--text`, comfortable line-height (1.7 Arabic, 1.6 English).

### 2.3 Components (restyle the existing shadcn primitives with these tokens)

- **Button primary:** light background (`--text`), dark text, pill. **Secondary:** transparent, `--border-strong`, pill. **Hover:** a thin gradient-liquid border glow that fades in (200ms). Min height 44px.
- **Card:** `--surface-1`, 1px `--border`, radius 28px, padding 24 to 32px. **Hover:** border to `--border-strong` plus a soft blurred multi-color glow behind the card (a pseudo-element using `--gradient-liquid`, opacity 0.15, `blur(60px)`), lifting 2px.
- **Section heading pattern:** tiny label on top (example: `01 / SERVICES`), then a giant title, then a short muted paragraph.
- **Badge/chip:** pill, 1px border, tiny uppercase text. "Popular" chip uses the gradient border.
- **Inputs:** `--surface-1`, 1px `--border`, radius 16px, focus ring in `--accent-blue` + glow.
- **Dividers:** 1px hairlines only. No heavy shadows.
- **Background texture:** a very subtle grain overlay (CSS noise, about 3% opacity), fixed, `pointer-events: none`.
- **Scroll reveal:** elements fade in and translate up 12px, `--dur-slow`, staggered 60ms. Pure CSS with `IntersectionObserver` in one tiny client component. Disabled under `prefers-reduced-motion`.
- **Use of color:** the four accents appear only as glows, gradient borders, small dots, and inside the liquid. Never as big flat color blocks.
- **Layout:** container 1280px, 12-column grid, generous whitespace, one idea per section.
- Everything uses logical properties and works in RTL and LTR.

### 2.4 Deliverable for the design system

Update the temporary `/[locale]/design-system` page (noindex, dev only) to show: all tokens, type scale in Arabic and English, buttons, cards, chips, inputs, section-heading pattern, reveal animation.

---

## 3. Bilingual (Phase 1 setup, used everywhere after)

- next-intl, locales `ar` (default, no prefix) and `en` (`/en`). `<html lang dir>` set per locale. Language switcher in the header. `hreflang` alternates and canonical URLs for both.
- Static UI strings: `messages/ar.json` and `messages/en.json` (these are the **defaults**).
- Content from the database has `_ar` and `_en` columns. **Fallback rule:** if one language is empty, show the other instead of a blank.
- Numbers and prices: use Western digits (0-9) in both languages for a consistent brand look, formatted with thousands separators, plus the currency label (`ج.م` / `EGP`). Put this in one helper `formatPrice(amount, locale)` so it is easy to change.
- The hero wordmark stays LTR in both languages.

---

## 4. Data model (Phase 2)

All tables have `id`, `created_at`, `updated_at`, `updated_by`, `active` (boolean, default true) and `sort_order` (int) unless noted. **RLS on every table**: public can only `SELECT` rows where `active = true` (and `published = true` for projects). All writes are admin-only. Every text pair is `*_ar` / `*_en`.

| Table                        | Columns (besides the common ones)                                                                                                                                                                                                                                                                                                        |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `site_settings` (single row) | brand_name, whatsapp_number, contact_email, phone, facebook_url, instagram_url, tiktok_url, youtube_url, address_ar/en, working_hours_ar/en, default_seo_title_ar/en, default_seo_description_ar/en, show_whatsapp_button (bool)                                                                                                         |
| `site_content`               | key (unique, e.g. `home.hero.tagline`), value_ar, value_en. Keys are registered in code (`config/content-keys.ts`) with a label and a default value, so the admin only shows known keys                                                                                                                                                  |
| `services`                   | slug, icon_key, title_ar/en, description_ar/en                                                                                                                                                                                                                                                                                           |
| `packages`                   | slug, type (`one_time` \| `monthly` \| `single`), name_ar/en, tagline_ar/en, price (numeric), original_price (numeric, nullable), is_starting_from (bool), currency (default `EGP`), features_ar (text[]), features_en (text[]), bonus_ar/en (nullable, the "free gift" line), note_ar/en (nullable), is_popular (bool), cta_label_ar/en |
| `process_steps`              | title_ar/en, description_ar/en                                                                                                                                                                                                                                                                                                           |
| `faqs`                       | question_ar/en, answer_ar/en                                                                                                                                                                                                                                                                                                             |
| `projects`                   | as defined in section 7 (Phase 3)                                                                                                                                                                                                                                                                                                        |
| `leads`                      | as already defined, plus `locale`                                                                                                                                                                                                                                                                                                        |

**Rules:** plain text only in all content fields. No HTML, no markdown rendering, everything rendered as text (XSS-safe). Price must be a number between 0 and 1,000,000.

### Seed data (`supabase/seed.sql`, real content from my plan, all editable later)

**Packages (one_time):**

1. `launch`: "Launch" / "الانطلاقة": price 2500, original 3000. Features: logo, brand identity (new or refresh), Facebook cover + page icon, short promo video for the product or brand.
2. `presence`: "Presence" / "الحضور": price 5000, original 6000, popular. Features: everything in Launch, plus 10 designed posts. Bonus: brand usage guide (colors and fonts) + ready post templates.
3. `online`: "Online" / "الأونلاين": price 10000. Features: brand identity, website of 3 to 5 pages (Home, About, Services, Contact), website photos, video.
4. `store`: "Store and custom projects" / "المتاجر والمشاريع الخاصة": price 15000, `is_starting_from` true. Note: e-commerce and complex projects, price depends on scope.

**Package (monthly):** `monthly`: "Monthly management" / "الإدارة الشهرية": price 3000, `is_starting_from` true, original 3500. Features: 8 posts per month, 2 ads per month, page management.

**Packages (single):** `single-post`: "Single post" / "بوست واحد": 400. `single-video`: "Single video" / "فيديو واحد": 600, note: up to 15 to 20 seconds, 2 revisions.

**Services (4):** Branding and logo, Social media management, Video and ads, Websites. Short descriptions in both languages.

**Process steps (4):** Tell us about your business, We prepare the concept, Delivery, Revisions and launch.

**FAQs (placeholders I will edit):** payment (50% upfront, 50% on delivery), number of revisions, delivery time, what you need to provide.

**Site content keys:** `home.hero.tagline`, `home.hero.cta`, `home.hero.browse`, `home.hero.hint`, `home.services.title`, `home.packages.title`, `home.process.title`, `home.faq.title`, `home.cta.title`, `footer.about`.

---

## 5. Public content layer (Phase 2)

- `features/content/queries.ts`: `getSiteSettings()`, `getSiteContent(keys)`, `getServices()`, `getPackages(type?)`, `getProcessSteps()`, `getFaqs()`, `getPublishedProjects()`.
- **Fallbacks:** if the database is unreachable or a row is missing, return the defaults from `messages/*.json` and `config/*`. The public site must never crash or show blank sections because of the database.
- **Caching:** use the Next.js 16 caching APIs with tags (`settings`, `content`, `services`, `packages`, `faqs`, `process`, `projects`). Every admin save invalidates the matching tag so the change shows on the live site immediately without a redeploy. Check the current Next.js 16 docs for the correct invalidation API in server actions and use it correctly. Tell me what you used.
- No page queries the database more than once per tag per request.

---

## 6. Admin (Phases 2 to 4)

Admin UI language: **Arabic, RTL, dark**, using the same design system but simpler. `noindex`. `requireAdmin()` inside every page, route handler and server action. Zod validation on every write. Friendly errors. Every successful save shows a toast ("تم الحفظ") and invalidates the cache tag.

**Sidebar:** Dashboard, Leads, Projects, Packages, Services, Process, FAQ, Site content, Settings, Logout.

### 6.1 Build reusable pieces first (no per-entity copy-paste)

- `AdminShell` (sidebar, top bar, mobile drawer)
- `DataTable` (columns, empty state, row actions)
- `BilingualField` (AR and EN side by side, same label, one value each)
- `ListEditor` (add, remove, reorder rows; used for package features)
- `SortableList` (reorder with up/down buttons, saves `sort_order`)
- `ImageUploader` (validates type, size, magic bytes)
- `ConfirmDialog` (in-page, never `window.confirm`)
- `SaveBar` (sticky save button with dirty state)
- `Toast`

### 6.2 Pages

- **Dashboard:** counts (new leads, published projects, active packages), the latest 5 leads, quick links.
- **Packages:** list grouped by type. Edit: names, tagline, price, original price, "starting from" toggle, popular toggle, features (ListEditor, AR and EN), bonus line, note, CTA label, active toggle, order. Show a live preview card of how the package looks on the site.
- **Services:** list and edit (icon picker from a fixed list, titles, descriptions, order, active).
- **Process steps / FAQ:** simple list and edit, reorder, active toggle.
- **Site content:** one form listing every registered key with its label and AR/EN fields. A "reset to default" button per key.
- **Settings:** the `site_settings` form (contact details, social links, WhatsApp button toggle, default SEO).
- **Leads:** list with status filter; details with Call and WhatsApp buttons (`tel:` and `wa.me` from the normalized phone), status change, admin notes, delete. No sending of messages from the dashboard.
- **Projects:** Phase 3.

---

## 7. Projects with GitHub import (Phase 3)

**Flow:** in `/admin/projects` I click "Import from GitHub", pick repos, they become **DRAFT** projects (never auto-published). I edit them, add an image, and publish.

**Import:**

- Lists repos of `GITHUB_USERNAME` server-side only. Excludes forks and archived by default (toggles). Search box. Marks "already imported". Cached about 5 minutes, with a refresh button.
- Each imported repo fills: title (repo name prettified), description (repo description), tags (topics + main language), `github_repo`, `github_url`, `live_url` (repo homepage field), `source = github`.
- Re-sync fills **only empty fields**. It never overwrites anything I edited. Store `github_synced_at`.

**Image candidates (best effort, optional, up to 6), in priority order:**

1. The custom social preview via GraphQL `openGraphImageUrl`, used **only** when `usesCustomOpenGraphImage` is true (the auto-generated card is useless, skip it).
2. Images in the README (markdown `![](...)` and HTML `<img src>`), resolving relative paths against the default branch. Skip badges and icons (shields.io, `.svg`, tiny images).
3. Files at the repo root or in `/docs`, `/public`, `/assets`, `/screenshots` named like preview, screenshot(s), cover, banner, thumbnail, demo (png, jpg, jpeg, webp).

I see the candidates as clickable thumbnails and can pick one, upload my own, or leave it empty. A chosen candidate is downloaded server-side and **stored in Supabase Storage** (bucket `project-images`, public read, admin-only write). Never hotlink GitHub images.

**Security for downloads and uploads:** allow only the hosts `github.com`, `raw.githubusercontent.com`, `opengraph.githubassets.com`, `user-images.githubusercontent.com`, with no redirects to other hosts (SSRF protection); 10 second timeout; max 5 MB; only png, jpeg, webp, verified by **magic bytes** (not extension or Content-Type); reject SVG; store under a random file name. For private repos, fetch file contents with the GitHub Contents API and the token.

**Projects table:** slug, source (`github` \| `manual`), status (`draft` \| `published`), title_ar/en, description_ar/en, tags (text[]), live_url, github_repo, github_url, github_synced_at, cover_path (Storage path), featured, sort_order. Candidates are not stored, they are fetched when the edit page opens.

**Edit page:** all fields above, cover (candidates + upload + remove), featured, status. Publishing is blocked unless the project has a title and a cover image, with a clear Arabic message.

---

## 8. Phases

**Phase 1: Foundation** (sections 1, 2, 3)

- Dark-only patch, design tokens, typography, restyled primitives, bilingual routing and switcher, simple header and footer in the new style, updated `/design-system` page.
- The home page still shows only the hero.

**Phase 2: Data and core admin** (sections 4, 5, 6.1, 6.2 except Projects)

- Migrations with RLS, seed data, content layer with fallbacks and caching, admin shell with reusable components, Packages, Services, Process, FAQ, Site content, Settings, Leads, Dashboard.

**Phase 3: Projects and GitHub** (section 7)

**Phase 4: Public landing sections** (services, packages, process, projects, FAQ, final CTA with the order form), all reading from the content layer. A separate prompt will follow.

## 9. Rules for every phase

- TypeScript strict, no `any`, small files, feature-based structure, server components by default.
- If Supabase or other env vars are missing in development, admin pages show a clear setup message and the public site still works with fallback content.
- At the end of each phase: list the files created or changed, anything you simplified or could not do, and (for phases 2 and 3) the exact setup steps and env variables I need. Then stop and wait for my confirmation.
