-- Additive, non-destructive schema extension for Easibie Live AR Platform
-- Preserves all existing ar_products, ar_sessions, tryon_events, and merchant data.

ALTER TABLE public.ar_products
  ADD COLUMN IF NOT EXISTS ar_category text,
  ADD COLUMN IF NOT EXISTS dimensions_cm jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS ar_metadata jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS published_version_id uuid;

CREATE TABLE IF NOT EXISTS public.ar_asset_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.ar_products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  version_number integer NOT NULL DEFAULT 1,
  asset_type text NOT NULL, -- 'original_image' | 'processed_png' | 'glb' | 'usdz' | 'clothing_overlay'
  storage_path text NOT NULL,
  file_size_bytes bigint DEFAULT 0,
  validation_result jsonb DEFAULT '{}'::jsonb,
  quality_score integer DEFAULT 0,
  status text NOT NULL DEFAULT 'draft', -- 'draft' | 'processing' | 'review' | 'approved' | 'published' | 'superseded' | 'archived' | 'failed'
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ar_asset_versions_product ON public.ar_asset_versions(product_id, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_ar_asset_versions_user ON public.ar_asset_versions(user_id);

CREATE TABLE IF NOT EXISTS public.ar_calibrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.ar_products(id) ON DELETE CASCADE,
  asset_version_id uuid REFERENCES public.ar_asset_versions(id) ON DELETE SET NULL,
  user_id uuid NOT NULL,
  version_number integer NOT NULL DEFAULT 1,
  category text NOT NULL,
  subtype text,
  anchor_type text NOT NULL DEFAULT 'default',
  transform jsonb NOT NULL DEFAULT '{"position":[0,0,0],"rotation":[0,0,0],"scale":[1,1,1]}'::jsonb,
  dimensions_cm jsonb DEFAULT '{}'::jsonb,
  category_params jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft', -- 'draft' | 'approved' | 'published'
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ar_calibrations_product ON public.ar_calibrations(product_id, version_number DESC);

CREATE TABLE IF NOT EXISTS public.ar_processing_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.ar_products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  idempotency_key text,
  category text NOT NULL,
  job_type text NOT NULL DEFAULT 'asset_preparation', -- 'asset_preparation' | 'bg_removal' | '3d_reconstruction' | 'glb_optimization' | 'ai_vto'
  status text NOT NULL DEFAULT 'queued', -- 'uploaded' | 'queued' | 'validating' | 'preprocessing' | 'generating' | 'optimizing' | 'validating_asset' | 'ready_for_review' | 'approved' | 'published' | 'failed' | 'cancelled'
  provider text DEFAULT 'local_validation',
  attempts integer NOT NULL DEFAULT 0,
  max_attempts integer NOT NULL DEFAULT 3,
  duration_ms integer,
  cost_estimate_usd numeric(10, 5) DEFAULT 0,
  input_meta jsonb DEFAULT '{}'::jsonb,
  output_meta jsonb DEFAULT '{}'::jsonb,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_ar_jobs_idempotency ON public.ar_processing_jobs(user_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_ar_jobs_product ON public.ar_processing_jobs(product_id, created_at DESC);

-- Enable Row Level Security (strict multi-tenant isolation)
ALTER TABLE public.ar_asset_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ar_calibrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ar_processing_jobs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Merchants manage own asset versions" ON public.ar_asset_versions
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

NOTIFY pgrst, 'reload schema';

DO $$ BEGIN
  CREATE POLICY "Merchants manage own calibrations" ON public.ar_calibrations
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

NOTIFY pgrst, 'reload schema';

DO $$ BEGIN
  CREATE POLICY "Merchants manage own processing jobs" ON public.ar_processing_jobs
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

NOTIFY pgrst, 'reload schema';
