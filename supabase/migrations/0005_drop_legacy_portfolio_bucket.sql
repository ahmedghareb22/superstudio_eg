-- Super Studio EG: Safely drop legacy unused 'portfolio' storage bucket and its policies only if empty

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM storage.objects
    WHERE bucket_id = 'portfolio'
  ) THEN
    DROP POLICY IF EXISTS "portfolio_storage_public_read" ON storage.objects;
    DROP POLICY IF EXISTS "portfolio_storage_admin_insert" ON storage.objects;
    DROP POLICY IF EXISTS "portfolio_storage_admin_update" ON storage.objects;
    DROP POLICY IF EXISTS "portfolio_storage_admin_delete" ON storage.objects;

    DELETE FROM storage.buckets
    WHERE id = 'portfolio';
  END IF;
END $$;
