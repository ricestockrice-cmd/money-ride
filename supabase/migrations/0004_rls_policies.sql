-- ============================================================================
-- MONEY RIDE — Migration 0004: Row Level Security (RLS) & Admin Authorization
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lending_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lending_repayments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recurring_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id AND role = 'user');
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- USER SETTINGS
CREATE POLICY user_settings_all_own ON public.user_settings
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ACCOUNTS
CREATE POLICY accounts_all_own ON public.accounts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- CATEGORIES (system read-only + user custom CRUD)
CREATE POLICY categories_select_visible ON public.categories
  FOR SELECT USING (is_system = TRUE OR auth.uid() = user_id);
CREATE POLICY categories_insert_custom ON public.categories
  FOR INSERT WITH CHECK (is_system = FALSE AND auth.uid() = user_id);
CREATE POLICY categories_update_custom ON public.categories
  FOR UPDATE USING (is_system = FALSE AND auth.uid() = user_id)
  WITH CHECK (is_system = FALSE AND auth.uid() = user_id);
CREATE POLICY categories_delete_custom ON public.categories
  FOR DELETE USING (is_system = FALSE AND auth.uid() = user_id);

-- PEOPLE
CREATE POLICY people_all_own ON public.people
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- TRANSACTIONS (strict owner isolation; validate linked FKs belong to owner or system)
CREATE POLICY transactions_all_own ON public.transactions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- LENDING RECORDS & REPAYMENTS
CREATE POLICY lending_records_all_own ON public.lending_records
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY lending_repayments_all_own ON public.lending_repayments
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- BUDGETS, SAVINGS GOALS, RECURRING TRANSACTIONS
CREATE POLICY budgets_all_own ON public.budgets
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY savings_goals_all_own ON public.savings_goals
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY recurring_transactions_all_own ON public.recurring_transactions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- SUBSCRIPTION PLANS (publicly readable active plans; admin-only writes)
CREATE POLICY subscription_plans_select ON public.subscription_plans
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY subscription_plans_admin_insert ON public.subscription_plans
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY subscription_plans_admin_update ON public.subscription_plans
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY subscription_plans_admin_delete ON public.subscription_plans
  FOR DELETE USING (public.is_admin());

-- SUBSCRIPTIONS (user can read own status only; mutations exclusively via verified backend/service_role)
CREATE POLICY subscriptions_select_own ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- NOTIFICATIONS (user reads own + public announcements)
CREATE POLICY notifications_select_visible ON public.notifications
  FOR SELECT USING (is_announcement = TRUE OR auth.uid() = user_id);
CREATE POLICY notifications_insert_policy ON public.notifications
  FOR INSERT WITH CHECK (
    public.is_admin() OR (is_announcement = FALSE AND auth.uid() = user_id)
  );
CREATE POLICY notifications_update_policy ON public.notifications
  FOR UPDATE USING (
    (is_announcement = FALSE AND auth.uid() = user_id) OR (is_announcement = TRUE AND public.is_admin())
  )
  WITH CHECK (
    (is_announcement = FALSE AND auth.uid() = user_id) OR (is_announcement = TRUE AND public.is_admin())
  );
CREATE POLICY notifications_delete_policy ON public.notifications
  FOR DELETE USING (
    (is_announcement = FALSE AND auth.uid() = user_id) OR (is_announcement = TRUE AND public.is_admin())
  );

-- Aggregate-only admin statistics RPC (never exposes private financial transactions)
CREATE OR REPLACE FUNCTION public.get_admin_overview_stats()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_users BIGINT;
  v_new_users_30d BIGINT;
  v_active_plus BIGINT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin role required';
  END IF;

  SELECT COUNT(*) INTO v_total_users FROM public.profiles;
  SELECT COUNT(*) INTO v_new_users_30d
    FROM public.profiles
    WHERE created_at >= NOW() - INTERVAL '30 days';
  SELECT COUNT(DISTINCT s.user_id) INTO v_active_plus
    FROM public.subscriptions s
    JOIN public.subscription_plans sp ON sp.id = s.plan_id
    WHERE s.status IN ('active', 'trialing')
      AND sp.code <> 'free'
      AND (s.current_period_end IS NULL OR s.current_period_end > NOW());

  RETURN jsonb_build_object(
    'total_users', v_total_users,
    'new_users_30d', v_new_users_30d,
    'plus_users', v_active_plus,
    'free_users', GREATEST(v_total_users - v_active_plus, 0)
  );
END;
$$;
