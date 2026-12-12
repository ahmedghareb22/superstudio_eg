# Super Studio EG: Security Spec

Apply these rules from the first commit. Treat them as requirements, not suggestions.

## 1. Dependencies and framework

- Pin **exact** versions (no `^` or `~`) for `next`, `react`, `react-dom`, and all security-relevant packages.
- Next.js has a scheduled security release on **Dec 15, 2026** (patches on the 16.5.x line). Upgrade to the patched 16.5.x as soon as it is out, and follow the Next.js security advisories after that.
- Commit the lockfile. Run `npm audit` in CI. Enable Dependabot or Renovate.
- Do not install packages that are unmaintained or have a tiny user base. Prefer fewer dependencies.

## 2. Secrets and environment

- No secrets in code, in git history, or in any `NEXT_PUBLIC_*` variable. Only the Supabase URL and anon key may be public.
- `SUPABASE_SERVICE_ROLE_KEY` and `GITHUB_TOKEN` are used only in files that start with `import "server-only"`.
- All env vars validated with Zod in `src/lib/env.ts`. The build fails if one is missing.
- `.env*` files in `.gitignore`. Only `.env.example` is committed.
- GitHub token: **fine-grained, read-only, public repos or specific repos only**, with an expiry date.

## 3. Authentication and authorization

- Admin auth through Supabase Auth (email + password with MFA/TOTP enabled, or magic link restricted to allowed emails).
- **Disable public sign-ups** in Supabase. Admin accounts are created manually.
- Every admin page, route handler and server action calls `requireAdmin()` itself. Never rely only on `proxy.ts` or the layout for protection.
- `requireAdmin()` verifies the user with `supabase.auth.getUser()` (server-validated), not just by reading the cookie, and checks the role in `admin_profiles`.
- Session cookies: `HttpOnly`, `Secure`, `SameSite=Lax`.
- Login: rate limit and generic error messages ("Invalid credentials", never "user not found").

## 4. Database (Supabase / Postgres)

- **RLS enabled on every table**, with deny-by-default policies.
- Public (anon) role: `SELECT` on published projects and active packages only, `INSERT` on `leads` only (no `SELECT`, `UPDATE`, `DELETE`).
- Admin policies check the role through `admin_profiles`, not through client-supplied data.
- The service-role key bypasses RLS, so use it only in narrow, server-only functions, never to serve public reads.
- Parameterized queries only through the Supabase client. No string-concatenated SQL.
- Storage buckets: public bucket for portfolio images only, with file type and size limits. Admin-only write access.

## 5. Input validation and abuse protection

- Validate **every** input with Zod on the server, even if the client already validated it.
- Contact form: honeypot field, Zod limits (name ≤ 100, message ≤ 2000, phone regex), and rate limiting per IP (e.g., 5 requests / 10 minutes) via Upstash.
- Optional: Cloudflare Turnstile on the contact and login forms.
- Server actions and route handlers: check `Origin` against the site URL, reject unexpected methods, return generic errors.
- Sanitize any user-provided text before showing it in the admin dashboard or in emails (escape HTML). Never use `dangerouslySetInnerHTML` with user data.
- Block header injection in emails: strip newlines from name, subject and email fields.

## 6. HTTP security headers (set in `next.config.ts` / `proxy.ts`)

| Header                      | Value                                                                                                                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Content-Security-Policy`   | Nonce-based, `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`, `form-action 'self'`. Allow only the specific Supabase, image and analytics origins that are used |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload`                                                                                                                                                         |
| `X-Content-Type-Options`    | `nosniff`                                                                                                                                                                                              |
| `Referrer-Policy`           | `strict-origin-when-cross-origin`                                                                                                                                                                      |
| `Permissions-Policy`        | Disable camera, microphone, geolocation, and anything unused                                                                                                                                           |
| `X-Frame-Options`           | `DENY` (kept for older browsers)                                                                                                                                                                       |

Also: `poweredByHeader: false` in Next config, and `images.remotePatterns` limited to the exact allowed hosts.

## 7. GitHub integration

- Calls happen **server-side only**. The token never reaches the browser.
- Validate the GitHub API response with Zod before saving anything.
- Sync route `/api/github/sync` accepts only an admin session or a request with the `CRON_SECRET` bearer token (compare in constant time).
- Only import repos that the admin explicitly marked as visible. Never publish private repo names, descriptions or README content by accident.
- Handle GitHub rate limits gracefully, with cached fallbacks.

## 8. Error handling and logging

- Production errors show a generic message. No stack traces, SQL errors or internal paths to the client.
- Log security events server-side: failed logins, rate-limit hits, rejected requests, admin actions.
- Never log passwords, tokens, or full personal data (mask phone and email).
- `/api/health` returns only `{ ok: true }`.

## 9. Privacy and data

- Leads contain personal data (names, phones). Collect only what is needed, and add a short privacy notice on the contact form.
- Provide a way to delete a lead (admin action).
- Backups: enable Supabase automated backups.

## 10. Deployment checklist

- [ ] HTTPS only, HSTS on
- [ ] Production env vars set in the host (Vercel or similar), not in files
- [ ] Preview deployments do not use production keys or the production database
- [ ] Domain DNS secured with 2FA on the registrar and host accounts
- [ ] 2FA enabled on GitHub, Supabase, Vercel, Resend and Upstash accounts
- [ ] Security headers verified with securityheaders.com
- [ ] Lighthouse and `npm audit` clean before launch

## 11. What to deliver in this phase

Implement now: `env.ts`, the headers builder in `lib/security/headers.ts`, `rate-limit.ts`, `sanitize.ts`, `requireAdmin()` stub with clear TODOs, and the Supabase migration files with RLS policies. Everything else in this document is a rule to follow as features get built.
