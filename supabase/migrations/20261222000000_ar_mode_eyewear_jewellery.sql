-- Additive migration: allow canonical AR categories in ar_products.ar_mode
-- and backfill legacy eyewear/jewellery records stored as 'fashion' using subtype/ar_meta evidence.

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.ar_products'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%ar_mode%'
  LOOP
    EXECUTE format('ALTER TABLE public.ar_products DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $$;

ALTER TABLE public.ar_products
  ADD CONSTRAINT ar_products_ar_mode_check
  CHECK (
    ar_mode = ANY (
      ARRAY[
        'eyewear'::text,
        'jewellery'::text,
        'clothing'::text,
        'furniture'::text,
        'fashion'::text,
        'full_3d'::text,
        'scan_ai'::text,
        'makeup'::text,
        'object_3d'::text
      ]
    )
  );

-- Safe, evidence-based backfill: only update records where ar_subtype or ar_meta.category
-- unambiguously identifies eyewear or jewellery.
UPDATE public.ar_products
SET
  ar_mode = 'eyewear',
  ar_category = COALESCE(ar_category, 'eyewear')
WHERE ar_mode = 'fashion'
  AND (
    ar_subtype IN ('glasses', 'sunglasses', 'eyewear')
    OR (ar_customization->'ar_meta'->>'category') = 'eyewear'
  );

UPDATE public.ar_products
SET
  ar_mode = 'jewellery',
  ar_category = COALESCE(ar_category, 'jewellery')
WHERE ar_mode = 'fashion'
  AND (
    ar_subtype IN ('ring', 'bracelet', 'watch', 'earrings', 'necklace', 'jewellery')
    OR (ar_customization->'ar_meta'->>'category') = 'jewellery'
  );

UPDATE public.ar_products
SET ar_category = COALESCE(ar_category, CASE
  WHEN ar_mode = 'furniture' THEN 'furniture'
  WHEN ar_mode = 'eyewear' THEN 'eyewear'
  WHEN ar_mode = 'jewellery' THEN 'jewellery'
  WHEN ar_mode = 'clothing' THEN 'clothing'
  ELSE 'clothing'
END)
WHERE ar_category IS NULL;
