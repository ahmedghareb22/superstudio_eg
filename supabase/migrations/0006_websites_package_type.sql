-- Super Studio EG: Add dedicated 'websites' package category and move Store & Custom Projects into it

ALTER TABLE public.packages
  DROP CONSTRAINT IF EXISTS packages_type_check;

ALTER TABLE public.packages
  ADD CONSTRAINT packages_type_check
  CHECK (type IN ('one_time', 'monthly', 'single', 'websites'));

UPDATE public.packages
SET type = 'websites'
WHERE slug = 'store'
  AND type = 'one_time';
