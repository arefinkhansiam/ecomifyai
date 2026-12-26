-- 1. Plan constraint + limits
DO $$
DECLARE
  v_con RECORD;
BEGIN
  FOR v_con IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.user_plans'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%plan%'
  LOOP
    EXECUTE format('ALTER TABLE public.user_plans DROP CONSTRAINT %I', v_con.conname);
  END LOOP;
END $$;

UPDATE public.user_plans SET plan = 'scale' WHERE plan = 'pro';

ALTER TABLE public.user_plans
  ADD CONSTRAINT user_plans_plan_check CHECK (plan IN ('free', 'starter', 'growth', 'scale'));

ALTER TABLE public.user_plans
  ALTER COLUMN ar_product_limit SET DEFAULT 5;

UPDATE public.user_plans SET ar_product_limit = 5   WHERE plan = 'free';
UPDATE public.user_plans SET ar_product_limit = 10  WHERE plan = 'starter';
UPDATE public.user_plans SET ar_product_limit = 50  WHERE plan = 'growth';
UPDATE public.user_plans SET ar_product_limit = 200 WHERE plan = 'scale';

-- 2. Feature credit costs
CREATE TABLE IF NOT EXISTS public.credit_tool_costs (
  feature_id TEXT PRIMARY KEY,
  feature_label TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'utility_tool' CHECK (category IN ('tryon', 'utility_tool', 'ai_tool')),
  credit_cost INTEGER NOT NULL DEFAULT 1 CHECK (credit_cost >= 0),
  estimated_api_cost_usd NUMERIC(10, 4),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.credit_tool_costs TO authenticated;
GRANT ALL ON public.credit_tool_costs TO service_role;
ALTER TABLE public.credit_tool_costs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users read tool costs" ON public.credit_tool_costs;
CREATE POLICY "Authenticated users read tool costs" ON public.credit_tool_costs
  FOR SELECT TO authenticated USING (true);

INSERT INTO public.credit_tool_costs (feature_id, feature_label, category, credit_cost, estimated_api_cost_usd)
VALUES
  ('ai_photo_tryon', 'AI Photo Try-On', 'tryon', 1, 0.0450),
  ('ai_photo_tryon_regeneration', 'AI Photo Try-On Regeneration', 'tryon', 1, 0.0450),
  ('profit_calculator', 'Profit Calculator', 'utility_tool', 1, NULL),
  ('roas_calculator', 'ROAS Calculator', 'utility_tool', 1, NULL),
  ('shipping_calculator', 'Shipping Calculator', 'utility_tool', 1, NULL),
  ('discount_calculator', 'Discount Calculator', 'utility_tool', 1, NULL),
  ('pricing_calculator', 'Product Pricing Calculator', 'utility_tool', 1, NULL),
  ('size_converter', 'Size Converter', 'utility_tool', 1, NULL),
  ('product_title_generator', 'Product Title Generator', 'ai_tool', 1, NULL),
  ('product_description_generator', 'Product Description Generator', 'ai_tool', 1, NULL),
  ('image_compressor', 'Image Compressor', 'utility_tool', 1, NULL),
  ('background_remover', 'Background Remover', 'ai_tool', 1, NULL)
ON CONFLICT (feature_id) DO NOTHING;

-- 3. Credit wallets
CREATE TABLE IF NOT EXISTS public.credit_wallets (
  merchant_id UUID PRIMARY KEY,
  monthly_allocated_credits INTEGER NOT NULL DEFAULT 10 CHECK (monthly_allocated_credits >= 0),
  monthly_used_credits INTEGER NOT NULL DEFAULT 0 CHECK (monthly_used_credits >= 0),
  available_credits INTEGER NOT NULL DEFAULT 10 CHECK (available_credits >= 0),
  billing_cycle_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  billing_cycle_end TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '1 month'),
  last_reset_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.credit_wallets TO authenticated;
GRANT ALL ON public.credit_wallets TO service_role;
ALTER TABLE public.credit_wallets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Merchants view own credit wallet" ON public.credit_wallets;
CREATE POLICY "Merchants view own credit wallet" ON public.credit_wallets
  FOR SELECT TO authenticated USING ((select auth.uid()) = merchant_id);

-- 4. Credit ledger
CREATE TABLE IF NOT EXISTS public.credit_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL,
  operation_type TEXT NOT NULL CHECK (operation_type IN ('deduction', 'refund', 'monthly_reset', 'plan_upgrade', 'adjustment')),
  feature_id TEXT NOT NULL,
  feature_label TEXT NOT NULL,
  credits_changed INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  transaction_status TEXT NOT NULL DEFAULT 'completed' CHECK (transaction_status IN ('reserved', 'completed', 'refunded', 'failed')),
  idempotency_key TEXT,
  reference_id TEXT,
  estimated_cost_usd NUMERIC(10, 4),
  actual_cost_usd NUMERIC(10, 4),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_credit_ledger_merchant_created
  ON public.credit_ledger(merchant_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_credit_ledger_idempotency
  ON public.credit_ledger(merchant_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

GRANT SELECT ON public.credit_ledger TO authenticated;
GRANT ALL ON public.credit_ledger TO service_role;
ALTER TABLE public.credit_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Merchants view own credit ledger" ON public.credit_ledger;
CREATE POLICY "Merchants view own credit ledger" ON public.credit_ledger
  FOR SELECT TO authenticated USING ((select auth.uid()) = merchant_id);

-- 5. Plan helpers
CREATE OR REPLACE FUNCTION public.plan_monthly_credits(p_plan TEXT)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE lower(COALESCE(p_plan, 'free'))
    WHEN 'starter' THEN 250
    WHEN 'growth'  THEN 500
    WHEN 'scale'   THEN 1000
    WHEN 'pro'     THEN 1000
    ELSE 10
  END;
$$;

CREATE OR REPLACE FUNCTION public.plan_product_limit(p_plan TEXT)
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE lower(COALESCE(p_plan, 'free'))
    WHEN 'starter' THEN 10
    WHEN 'growth'  THEN 50
    WHEN 'scale'   THEN 200
    WHEN 'pro'     THEN 200
    ELSE 5
  END;
$$;

-- Backfill wallets for existing users
INSERT INTO public.credit_wallets (
  merchant_id, monthly_allocated_credits, monthly_used_credits, available_credits,
  billing_cycle_start, billing_cycle_end, last_reset_at
)
SELECT
  u.id,
  public.plan_monthly_credits(up.plan),
  0,
  public.plan_monthly_credits(up.plan),
  COALESCE(up.billing_start_date, now()),
  COALESCE(up.billing_end_date, COALESCE(up.billing_start_date, now()) + interval '1 month'),
  now()
FROM auth.users u
LEFT JOIN public.user_plans up ON up.user_id = u.id
ON CONFLICT (merchant_id) DO NOTHING;

-- 6. Ensure & reset wallet on cycle boundary
CREATE OR REPLACE FUNCTION public.ensure_and_reset_credit_wallet(p_merchant_id UUID)
RETURNS public.credit_wallets
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan TEXT;
  v_status TEXT;
  v_alloc INTEGER := 10;
  v_cycle_start TIMESTAMPTZ;
  v_cycle_end TIMESTAMPTZ;
  v_wallet public.credit_wallets;
  v_idem TEXT;
BEGIN
  SELECT plan, billing_status, billing_start_date, billing_end_date
  INTO v_plan, v_status, v_cycle_start, v_cycle_end
  FROM public.user_plans
  WHERE user_id = p_merchant_id;

  v_plan := COALESCE(v_plan, 'free');
  v_status := COALESCE(v_status, 'active');
  v_alloc := public.plan_monthly_credits(v_plan);
  IF v_cycle_start IS NULL THEN v_cycle_start := now(); END IF;
  IF v_cycle_end IS NULL THEN v_cycle_end := v_cycle_start + interval '1 month'; END IF;

  INSERT INTO public.credit_wallets (
    merchant_id, monthly_allocated_credits, monthly_used_credits, available_credits,
    billing_cycle_start, billing_cycle_end, last_reset_at
  )
  VALUES (p_merchant_id, v_alloc, 0, v_alloc, v_cycle_start, v_cycle_end, now())
  ON CONFLICT (merchant_id) DO NOTHING;

  SELECT * INTO v_wallet
  FROM public.credit_wallets
  WHERE merchant_id = p_merchant_id
  FOR UPDATE;

  IF now() >= v_wallet.billing_cycle_end AND (v_plan = 'free' OR v_status IN ('active', 'trialing')) THEN
    WHILE v_wallet.billing_cycle_end <= now() LOOP
      v_wallet.billing_cycle_start := v_wallet.billing_cycle_end;
      v_wallet.billing_cycle_end := v_wallet.billing_cycle_end + interval '1 month';
    END LOOP;

    v_idem := 'monthly_reset:' || p_merchant_id::text || ':' || to_char(v_wallet.billing_cycle_start AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS');

    IF NOT EXISTS (
      SELECT 1 FROM public.credit_ledger
      WHERE merchant_id = p_merchant_id AND idempotency_key = v_idem
    ) THEN
      UPDATE public.credit_wallets
      SET
        monthly_allocated_credits = v_alloc,
        monthly_used_credits = 0,
        available_credits = v_alloc,
        billing_cycle_start = v_wallet.billing_cycle_start,
        billing_cycle_end = v_wallet.billing_cycle_end,
        last_reset_at = now(),
        updated_at = now()
      WHERE merchant_id = p_merchant_id
      RETURNING * INTO v_wallet;

      INSERT INTO public.credit_ledger (
        merchant_id, operation_type, feature_id, feature_label,
        credits_changed, balance_after, transaction_status, idempotency_key, metadata
      )
      VALUES (
        p_merchant_id, 'monthly_reset', 'monthly_allocation',
        'Monthly Credit Reset (' || initcap(v_plan) || ')',
        v_alloc, v_alloc, 'completed', v_idem,
        jsonb_build_object('plan', v_plan, 'cycle_start', v_wallet.billing_cycle_start, 'cycle_end', v_wallet.billing_cycle_end)
      );
    END IF;
  END IF;

  RETURN v_wallet;
END;
$$;

-- 7. Atomic reservation
CREATE OR REPLACE FUNCTION public.reserve_merchant_credits(
  p_merchant_id UUID,
  p_feature_id TEXT,
  p_idempotency_key TEXT DEFAULT NULL,
  p_reference_id TEXT DEFAULT NULL,
  p_feature_label TEXT DEFAULT NULL,
  p_estimated_cost_usd NUMERIC DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wallet public.credit_wallets;
  v_existing public.credit_ledger;
  v_cost INTEGER := 1;
  v_label TEXT;
  v_est_usd NUMERIC;
  v_ledger_id UUID;
  v_new_balance INTEGER;
BEGIN
  v_wallet := public.ensure_and_reset_credit_wallet(p_merchant_id);

  IF p_idempotency_key IS NOT NULL AND length(trim(p_idempotency_key)) > 0 THEN
    SELECT * INTO v_existing
    FROM public.credit_ledger
    WHERE merchant_id = p_merchant_id AND idempotency_key = trim(p_idempotency_key);

    IF FOUND THEN
      RETURN jsonb_build_object(
        'ok', true,
        'deduplicated', true,
        'ledger_id', v_existing.id,
        'cost', ABS(v_existing.credits_changed),
        'available_credits', v_wallet.available_credits
      );
    END IF;
  END IF;

  SELECT credit_cost, feature_label, estimated_api_cost_usd
  INTO v_cost, v_label, v_est_usd
  FROM public.credit_tool_costs
  WHERE feature_id = p_feature_id AND is_active = true;

  IF NOT FOUND THEN
    v_cost := 1;
    v_label := COALESCE(p_feature_label, p_feature_id);
  ELSE
    v_label := COALESCE(p_feature_label, v_label, p_feature_id);
  END IF;

  IF v_wallet.available_credits < v_cost THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'insufficient_credits',
      'available_credits', v_wallet.available_credits,
      'required_credits', v_cost
    );
  END IF;

  v_new_balance := v_wallet.available_credits - v_cost;

  UPDATE public.credit_wallets
  SET
    available_credits = v_new_balance,
    monthly_used_credits = monthly_used_credits + v_cost,
    updated_at = now()
  WHERE merchant_id = p_merchant_id;

  INSERT INTO public.credit_ledger (
    merchant_id, operation_type, feature_id, feature_label,
    credits_changed, balance_after, transaction_status,
    idempotency_key, reference_id, estimated_cost_usd
  )
  VALUES (
    p_merchant_id, 'deduction', p_feature_id, v_label,
    -v_cost, v_new_balance, 'reserved',
    NULLIF(trim(p_idempotency_key), ''), p_reference_id,
    COALESCE(p_estimated_cost_usd, v_est_usd)
  )
  RETURNING id INTO v_ledger_id;

  RETURN jsonb_build_object(
    'ok', true,
    'deduplicated', false,
    'ledger_id', v_ledger_id,
    'cost', v_cost,
    'available_credits', v_new_balance
  );
END;
$$;

-- 8. Finalize
CREATE OR REPLACE FUNCTION public.finalize_credit_reservation(
  p_ledger_id UUID,
  p_actual_cost_usd NUMERIC DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.credit_ledger
  SET
    transaction_status = 'completed',
    actual_cost_usd = COALESCE(p_actual_cost_usd, actual_cost_usd)
  WHERE id = p_ledger_id
    AND transaction_status = 'reserved';

  RETURN FOUND;
END;
$$;

-- 9. Refund
CREATE OR REPLACE FUNCTION public.refund_credit_reservation(
  p_ledger_id UUID,
  p_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.credit_ledger;
  v_refund_amt INTEGER;
  v_new_balance INTEGER;
BEGIN
  SELECT * INTO v_row
  FROM public.credit_ledger
  WHERE id = p_ledger_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'ledger_not_found');
  END IF;

  IF v_row.transaction_status <> 'reserved' THEN
    RETURN jsonb_build_object('ok', true, 'already_resolved', true, 'status', v_row.transaction_status);
  END IF;

  v_refund_amt := ABS(v_row.credits_changed);

  UPDATE public.credit_ledger
  SET
    transaction_status = 'refunded',
    metadata = COALESCE(metadata, '{}'::jsonb) || jsonb_build_object('refund_reason', COALESCE(p_reason, 'operation_failed'))
  WHERE id = p_ledger_id;

  UPDATE public.credit_wallets
  SET
    available_credits = available_credits + v_refund_amt,
    monthly_used_credits = GREATEST(0, monthly_used_credits - v_refund_amt),
    updated_at = now()
  WHERE merchant_id = v_row.merchant_id
  RETURNING available_credits INTO v_new_balance;

  INSERT INTO public.credit_ledger (
    merchant_id, operation_type, feature_id, feature_label,
    credits_changed, balance_after, transaction_status,
    idempotency_key, reference_id, metadata
  )
  VALUES (
    v_row.merchant_id, 'refund', v_row.feature_id, v_row.feature_label || ' (Refund)',
    v_refund_amt, v_new_balance, 'completed',
    'refund:' || p_ledger_id::text, v_row.reference_id,
    jsonb_build_object('refunded_ledger_id', p_ledger_id, 'reason', COALESCE(p_reason, 'operation_failed'))
  )
  ON CONFLICT (merchant_id, idempotency_key) WHERE idempotency_key IS NOT NULL DO NOTHING;

  RETURN jsonb_build_object('ok', true, 'refunded', v_refund_amt, 'available_credits', v_new_balance);
END;
$$;

-- Only the app's server may move credits
REVOKE EXECUTE ON FUNCTION public.ensure_and_reset_credit_wallet(UUID) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.reserve_merchant_credits(UUID, TEXT, TEXT, TEXT, TEXT, NUMERIC) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.finalize_credit_reservation(UUID, NUMERIC) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.refund_credit_reservation(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_and_reset_credit_wallet(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.reserve_merchant_credits(UUID, TEXT, TEXT, TEXT, TEXT, NUMERIC) TO service_role;
GRANT EXECUTE ON FUNCTION public.finalize_credit_reservation(UUID, NUMERIC) TO service_role;
GRANT EXECUTE ON FUNCTION public.refund_credit_reservation(UUID, TEXT) TO service_role;

-- 10. Product limit counts real products against the plan limit
CREATE OR REPLACE FUNCTION public.enforce_ar_slot_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_active_count INT;
  v_limit INT;
  v_plan TEXT;
BEGIN
  SELECT COUNT(*) INTO v_active_count FROM public.ar_products WHERE user_id = NEW.user_id;
  SELECT plan, ar_product_limit INTO v_plan, v_limit FROM public.user_plans WHERE user_id = NEW.user_id;
  IF v_limit IS NULL THEN
    v_limit := public.plan_product_limit(v_plan);
  END IF;
  IF v_active_count >= v_limit THEN
    RAISE EXCEPTION 'Product limit reached for your plan (% of %). Upgrade your plan to add more products.', v_active_count, v_limit
      USING ERRCODE = 'check_violation';
  END IF;
  UPDATE public.profiles SET ar_slots_used = v_active_count + 1 WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$;

-- New users start on Free with a wallet
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seq INT;
BEGIN
  v_seq := nextval('public.profile_sequence_seq');

  INSERT INTO public.profiles (id, full_name, email, user_sequence_number, is_free_trial_growth)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.email, v_seq, FALSE)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_plans (user_id, plan, ar_product_limit, billing_status, billing_start_date, billing_end_date)
  VALUES (NEW.id, 'free', 5, 'active', now(), now() + interval '1 month')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.credit_wallets (merchant_id, monthly_allocated_credits, monthly_used_credits, available_credits, billing_cycle_start, billing_cycle_end, last_reset_at)
  VALUES (NEW.id, 10, 0, 10, now(), now() + interval '1 month', now())
  ON CONFLICT (merchant_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Dashboard stats: always the signed-in merchant's own numbers, now with credits
CREATE OR REPLACE FUNCTION public.get_user_dashboard_stats(uid uuid DEFAULT NULL::uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSON;
  v_uid uuid := auth.uid();
  v_plan TEXT;
  v_limit INT;
  v_prod_count INT;
  v_wallet public.credit_wallets;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  SELECT plan, ar_product_limit INTO v_plan, v_limit FROM public.user_plans WHERE user_id = v_uid;
  v_plan := COALESCE(v_plan, 'free');
  IF v_limit IS NULL THEN v_limit := public.plan_product_limit(v_plan); END IF;
  SELECT COUNT(*) INTO v_prod_count FROM public.ar_products WHERE user_id = v_uid;
  v_wallet := public.ensure_and_reset_credit_wallet(v_uid);

  SELECT json_build_object(
    'total_products', v_prod_count,
    'ready_products', (SELECT COUNT(*) FROM public.ar_products WHERE user_id = v_uid AND status = 'ready'),
    'total_views', (SELECT COALESCE(SUM(views_count),0) FROM public.ar_products WHERE user_id = v_uid),
    'total_embeds', (SELECT COALESCE(SUM(embed_count),0) FROM public.ar_products WHERE user_id = v_uid),
    'plan', v_plan,
    'plan_limit', v_limit,
    'ar_slots_used', v_prod_count,
    'available_credits', v_wallet.available_credits,
    'monthly_allocated_credits', v_wallet.monthly_allocated_credits,
    'monthly_used_credits', v_wallet.monthly_used_credits,
    'billing_cycle_end', v_wallet.billing_cycle_end,
    'sessions_this_month', (SELECT COUNT(*) FROM public.ar_sessions WHERE vendor_id = v_uid AND created_at >= date_trunc('month', now()))
  ) INTO result;
  RETURN result;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_user_dashboard_stats(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_dashboard_stats(uuid) TO authenticated, service_role;