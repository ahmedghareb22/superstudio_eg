-- Super Studio EG: Lock down direct public inserts on public.leads
-- Leads must only be inserted on the server via submitContactAction using service_role.
-- Preserves all public.is_admin() EXECUTE grants and admin SELECT/UPDATE/DELETE access.

-- 1. Revoke direct INSERT privileges from anon and authenticated roles
REVOKE INSERT ON TABLE public.leads FROM anon, authenticated;

-- 2. Drop the legacy anon/authenticated public insert RLS policy
DROP POLICY IF EXISTS "leads_public_insert_only" ON public.leads;

-- 3. Ensure service_role retains full access for server-side lead submission
GRANT ALL PRIVILEGES ON TABLE public.leads TO service_role;

-- 4. Add safe max-length CHECK constraints (NOT VALID avoids failing on pre-existing rows
-- while strictly enforcing limits on all future INSERT/UPDATE operations)
ALTER TABLE public.leads
  DROP CONSTRAINT IF EXISTS leads_name_max_length_check;
ALTER TABLE public.leads
  ADD CONSTRAINT leads_name_max_length_check
  CHECK (char_length(name) <= 100) NOT VALID;

ALTER TABLE public.leads
  DROP CONSTRAINT IF EXISTS leads_phone_max_length_check;
ALTER TABLE public.leads
  ADD CONSTRAINT leads_phone_max_length_check
  CHECK (char_length(phone) <= 20) NOT VALID;

ALTER TABLE public.leads
  DROP CONSTRAINT IF EXISTS leads_business_name_max_length_check;
ALTER TABLE public.leads
  ADD CONSTRAINT leads_business_name_max_length_check
  CHECK (business_name IS NULL OR char_length(business_name) <= 150) NOT VALID;

ALTER TABLE public.leads
  DROP CONSTRAINT IF EXISTS leads_message_max_length_check;
ALTER TABLE public.leads
  ADD CONSTRAINT leads_message_max_length_check
  CHECK (message IS NULL OR char_length(message) <= 1000) NOT VALID;
