-- Super Studio EG: Least-privilege schema, table, and function GRANTs for Supabase roles
-- Keeps all existing RLS policies untouched while ensuring a fresh Supabase project
-- has deterministic privileges for anon, authenticated, and service_role.

-- 1. Schema usage
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Reset any broad default table privileges before applying least-privilege GRANTs
REVOKE ALL ON TABLE
  public.admin_profiles,
  public.projects,
  public.packages,
  public.leads,
  public.site_settings,
  public.site_content,
  public.services,
  public.process_steps,
  public.faqs
FROM PUBLIC, anon, authenticated;

-- 3. Public content tables
-- anon: read-only (RLS still restricts to published/active rows)
GRANT SELECT ON TABLE
  public.projects,
  public.packages,
  public.site_settings,
  public.site_content,
  public.services,
  public.process_steps,
  public.faqs
TO anon;

-- authenticated: full CRUD privileges (RLS still restricts writes and hidden rows to admins)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.projects,
  public.packages,
  public.site_settings,
  public.site_content,
  public.services,
  public.process_steps,
  public.faqs
TO authenticated;

-- 4. Leads table
-- anon: INSERT only (no SELECT, UPDATE, or DELETE)
GRANT INSERT ON TABLE public.leads TO anon;

-- authenticated: full CRUD privileges (RLS still restricts SELECT/UPDATE/DELETE to admins and INSERT to status='new')
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.leads TO authenticated;

-- 5. Admin profiles table
-- anon: no privileges; authenticated: SELECT only (never INSERT/UPDATE/DELETE)
GRANT SELECT ON TABLE public.admin_profiles TO authenticated;

-- 6. service_role: full privileges across all public tables and sequences
GRANT ALL PRIVILEGES ON TABLE
  public.admin_profiles,
  public.projects,
  public.packages,
  public.leads,
  public.site_settings,
  public.site_content,
  public.services,
  public.process_steps,
  public.faqs
TO service_role;

GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- 7. Helper function execution
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
