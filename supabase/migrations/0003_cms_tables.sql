-- Super Studio EG: Phase 2 CMS tables, columns, and Row-Level Security (RLS) policies
-- Deny-by-default: RLS is enabled on every table. Public can only read active rows.

-- 1. Extend packages table with tagline, single type, currency, bonus, note, popular flag, CTA, timestamps
ALTER TABLE public.packages
  DROP CONSTRAINT IF EXISTS packages_type_check;

ALTER TABLE public.packages
  ADD CONSTRAINT packages_type_check
  CHECK (type IN ('one_time', 'monthly', 'single'));

ALTER TABLE public.packages
  DROP CONSTRAINT IF EXISTS packages_price_check;

ALTER TABLE public.packages
  ADD CONSTRAINT packages_price_check
  CHECK (price >= 0 AND price <= 1000000);

ALTER TABLE public.packages
  DROP CONSTRAINT IF EXISTS packages_original_price_check;

ALTER TABLE public.packages
  ADD CONSTRAINT packages_original_price_check
  CHECK (original_price IS NULL OR (original_price >= 0 AND original_price <= 1000000));

ALTER TABLE public.packages
  ADD COLUMN IF NOT EXISTS tagline_ar TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tagline_en TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'EGP',
  ADD COLUMN IF NOT EXISTS bonus_ar TEXT,
  ADD COLUMN IF NOT EXISTS bonus_en TEXT,
  ADD COLUMN IF NOT EXISTS note_ar TEXT,
  ADD COLUMN IF NOT EXISTS note_en TEXT,
  ADD COLUMN IF NOT EXISTS is_popular BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS cta_label_ar TEXT NOT NULL DEFAULT 'ابدأ مشروعك',
  ADD COLUMN IF NOT EXISTS cta_label_en TEXT NOT NULL DEFAULT 'Start your project',
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users (id) ON DELETE SET NULL;

DROP TRIGGER IF EXISTS packages_set_updated_at ON public.packages;
CREATE TRIGGER packages_set_updated_at
  BEFORE UPDATE ON public.packages
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. Extend leads table with locale column
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS locale TEXT NOT NULL DEFAULT 'ar';

ALTER TABLE public.leads
  DROP CONSTRAINT IF EXISTS leads_locale_check;

ALTER TABLE public.leads
  ADD CONSTRAINT leads_locale_check
  CHECK (locale IN ('ar', 'en'));

-- 3. Site settings (single row)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton BOOLEAN NOT NULL DEFAULT true UNIQUE CHECK (singleton = true),
  brand_name TEXT NOT NULL DEFAULT 'Super Studio EG',
  whatsapp_number TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  facebook_url TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  tiktok_url TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  address_ar TEXT NOT NULL DEFAULT '',
  address_en TEXT NOT NULL DEFAULT '',
  working_hours_ar TEXT NOT NULL DEFAULT '',
  working_hours_en TEXT NOT NULL DEFAULT '',
  default_seo_title_ar TEXT NOT NULL DEFAULT 'Super Studio EG',
  default_seo_title_en TEXT NOT NULL DEFAULT 'Super Studio EG',
  default_seo_description_ar TEXT NOT NULL DEFAULT '',
  default_seo_description_en TEXT NOT NULL DEFAULT '',
  show_whatsapp_button BOOLEAN NOT NULL DEFAULT true,
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users (id) ON DELETE SET NULL
);

DROP TRIGGER IF EXISTS site_settings_set_updated_at ON public.site_settings;
CREATE TRIGGER site_settings_set_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "site_settings_public_select_active"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (active = true OR public.is_admin());

CREATE POLICY "site_settings_admin_insert"
  ON public.site_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "site_settings_admin_update"
  ON public.site_settings
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "site_settings_admin_delete"
  ON public.site_settings
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4. Registered key-value site content
CREATE TABLE IF NOT EXISTS public.site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value_ar TEXT NOT NULL DEFAULT '',
  value_en TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS site_content_active_sort_idx
  ON public.site_content (active, sort_order);

DROP TRIGGER IF EXISTS site_content_set_updated_at ON public.site_content;
CREATE TRIGGER site_content_set_updated_at
  BEFORE UPDATE ON public.site_content
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "site_content_public_select_active"
  ON public.site_content
  FOR SELECT
  TO anon, authenticated
  USING (active = true OR public.is_admin());

CREATE POLICY "site_content_admin_insert"
  ON public.site_content
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "site_content_admin_update"
  ON public.site_content
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "site_content_admin_delete"
  ON public.site_content
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 5. Services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  icon_key TEXT NOT NULL DEFAULT 'palette',
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ar TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS services_active_sort_idx
  ON public.services (active, sort_order);

DROP TRIGGER IF EXISTS services_set_updated_at ON public.services;
CREATE TRIGGER services_set_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "services_public_select_active"
  ON public.services
  FOR SELECT
  TO anon, authenticated
  USING (active = true OR public.is_admin());

CREATE POLICY "services_admin_insert"
  ON public.services
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "services_admin_update"
  ON public.services
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "services_admin_delete"
  ON public.services
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 6. Process steps
CREATE TABLE IF NOT EXISTS public.process_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ar TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS process_steps_active_sort_idx
  ON public.process_steps (active, sort_order);

DROP TRIGGER IF EXISTS process_steps_set_updated_at ON public.process_steps;
CREATE TRIGGER process_steps_set_updated_at
  BEFORE UPDATE ON public.process_steps
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.process_steps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "process_steps_public_select_active"
  ON public.process_steps
  FOR SELECT
  TO anon, authenticated
  USING (active = true OR public.is_admin());

CREATE POLICY "process_steps_admin_insert"
  ON public.process_steps
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "process_steps_admin_update"
  ON public.process_steps
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "process_steps_admin_delete"
  ON public.process_steps
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 7. FAQs
CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_ar TEXT NOT NULL,
  question_en TEXT NOT NULL,
  answer_ar TEXT NOT NULL,
  answer_en TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS faqs_active_sort_idx
  ON public.faqs (active, sort_order);

DROP TRIGGER IF EXISTS faqs_set_updated_at ON public.faqs;
CREATE TRIGGER faqs_set_updated_at
  BEFORE UPDATE ON public.faqs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "faqs_public_select_active"
  ON public.faqs
  FOR SELECT
  TO anon, authenticated
  USING (active = true OR public.is_admin());

CREATE POLICY "faqs_admin_insert"
  ON public.faqs
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "faqs_admin_update"
  ON public.faqs
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "faqs_admin_delete"
  ON public.faqs
  FOR DELETE
  TO authenticated
  USING (public.is_admin());
