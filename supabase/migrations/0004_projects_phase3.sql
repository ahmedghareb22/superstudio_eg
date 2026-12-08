-- Super Studio EG: Phase 3 projects columns, RLS, and project-images storage bucket

-- 1. Extend public.projects for GitHub import + draft/published workflow + Storage covers
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS github_url TEXT,
  ADD COLUMN IF NOT EXISTS github_synced_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cover_path TEXT,
  ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users (id) ON DELETE SET NULL;

ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_source_check;

ALTER TABLE public.projects
  ADD CONSTRAINT projects_source_check
  CHECK (source IN ('github', 'manual'));

ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_status_check;

ALTER TABLE public.projects
  ADD CONSTRAINT projects_status_check
  CHECK (status IN ('draft', 'published'));

UPDATE public.projects
SET status = CASE WHEN published THEN 'published' ELSE 'draft' END
WHERE status IS DISTINCT FROM CASE WHEN published THEN 'published' ELSE 'draft' END;

CREATE UNIQUE INDEX IF NOT EXISTS projects_github_repo_unique_idx
  ON public.projects (github_repo)
  WHERE github_repo IS NOT NULL;

CREATE INDEX IF NOT EXISTS projects_status_active_sort_idx
  ON public.projects (status, active, sort_order, created_at DESC);

DROP TRIGGER IF EXISTS projects_set_updated_at ON public.projects;
CREATE TRIGGER projects_set_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "projects_public_select_published" ON public.projects;
CREATE POLICY "projects_public_select_published"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING ((status = 'published' AND published = true AND active = true) OR public.is_admin());

-- 2. Dedicated Storage bucket for project covers (public read, admin-only write, no SVG)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-images',
  'project-images',
  true,
  5242880, -- 5 MiB max per image
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "project_images_public_read" ON storage.objects;
CREATE POLICY "project_images_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'project-images');

DROP POLICY IF EXISTS "project_images_admin_insert" ON storage.objects;
CREATE POLICY "project_images_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'project-images' AND public.is_admin());

DROP POLICY IF EXISTS "project_images_admin_update" ON storage.objects;
CREATE POLICY "project_images_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'project-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'project-images' AND public.is_admin());

DROP POLICY IF EXISTS "project_images_admin_delete" ON storage.objects;
CREATE POLICY "project_images_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'project-images' AND public.is_admin());
