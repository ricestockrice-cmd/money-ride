-- ============================================================================
-- MONEY RIDE — Migration 0005: Seed Default Categories & Subscription Plans
-- ============================================================================

-- Top-level Expense Categories
INSERT INTO public.categories (id, user_id, parent_id, kind, name, slug, icon, color, is_system, sort_order)
VALUES
  ('10000000-0000-0000-0000-000000000001', NULL, NULL, 'expense', 'Food', 'food', 'utensils', '#EF4444', TRUE, 1),
  ('10000000-0000-0000-0000-000000000002', NULL, NULL, 'expense', 'Grocery', 'grocery', 'shopping-basket', '#F97316', TRUE, 2),
  ('10000000-0000-0000-0000-000000000003', NULL, NULL, 'expense', 'Personal', 'personal', 'user', '#EC4899', TRUE, 3),
  ('10000000-0000-0000-0000-000000000004', NULL, NULL, 'expense', 'Transport', 'transport', 'bike', '#2563EB', TRUE, 4),
  ('10000000-0000-0000-0000-000000000005', NULL, NULL, 'expense', 'Bills', 'bills', 'receipt', '#7C3AED', TRUE, 5),
  ('10000000-0000-0000-0000-000000000006', NULL, NULL, 'expense', 'Lifestyle', 'lifestyle', 'sparkles', '#0D9488', TRUE, 6),
  ('10000000-0000-0000-0000-000000000007', NULL, NULL, 'expense', 'Other', 'other-expense', 'circle-ellipsis', '#64748B', TRUE, 7)
ON CONFLICT DO NOTHING;

-- Subcategories: Food
INSERT INTO public.categories (user_id, parent_id, kind, name, slug, icon, color, is_system, sort_order)
VALUES
  (NULL, '10000000-0000-0000-0000-000000000001', 'expense', 'Breakfast', 'food-breakfast', 'coffee', '#EF4444', TRUE, 1),
  (NULL, '10000000-0000-0000-0000-000000000001', 'expense', 'Lunch', 'food-lunch', 'utensils', '#EF4444', TRUE, 2),
  (NULL, '10000000-0000-0000-0000-000000000001', 'expense', 'Dinner', 'food-dinner', 'utensils', '#EF4444', TRUE, 3),
  (NULL, '10000000-0000-0000-0000-000000000001', 'expense', 'Tiffin', 'food-tiffin', 'package', '#EF4444', TRUE, 4),
  (NULL, '10000000-0000-0000-0000-000000000001', 'expense', 'Tea/Coffee', 'food-tea-coffee', 'cup-soda', '#EF4444', TRUE, 5),
  (NULL, '10000000-0000-0000-0000-000000000001', 'expense', 'Snacks', 'food-snacks', 'cookie', '#EF4444', TRUE, 6),
  (NULL, '10000000-0000-0000-0000-000000000001', 'expense', 'Restaurant', 'food-restaurant', 'utensils-crossed', '#EF4444', TRUE, 7)
ON CONFLICT DO NOTHING;

-- Subcategories: Grocery
INSERT INTO public.categories (user_id, parent_id, kind, name, slug, icon, color, is_system, sort_order)
VALUES
  (NULL, '10000000-0000-0000-0000-000000000002', 'expense', 'Vegetables', 'grocery-vegetables', 'carrot', '#F97316', TRUE, 1),
  (NULL, '10000000-0000-0000-0000-000000000002', 'expense', 'Fruits', 'grocery-fruits', 'apple', '#F97316', TRUE, 2),
  (NULL, '10000000-0000-0000-0000-000000000002', 'expense', 'Household supplies', 'grocery-household', 'spray-can', '#F97316', TRUE, 3),
  (NULL, '10000000-0000-0000-0000-000000000002', 'expense', 'Other groceries', 'grocery-other', 'shopping-bag', '#F97316', TRUE, 4)
ON CONFLICT DO NOTHING;

-- Subcategories: Personal
INSERT INTO public.categories (user_id, parent_id, kind, name, slug, icon, color, is_system, sort_order)
VALUES
  (NULL, '10000000-0000-0000-0000-000000000003', 'expense', 'Clothes', 'personal-clothes', 'shirt', '#EC4899', TRUE, 1),
  (NULL, '10000000-0000-0000-0000-000000000003', 'expense', 'Shoes', 'personal-shoes', 'footprints', '#EC4899', TRUE, 2),
  (NULL, '10000000-0000-0000-0000-000000000003', 'expense', 'Skin Care', 'personal-skin-care', 'sparkles', '#EC4899', TRUE, 3),
  (NULL, '10000000-0000-0000-0000-000000000003', 'expense', 'Hair Care', 'personal-hair-care', 'scissors', '#EC4899', TRUE, 4),
  (NULL, '10000000-0000-0000-0000-000000000003', 'expense', 'Grooming', 'personal-grooming', 'smile', '#EC4899', TRUE, 5),
  (NULL, '10000000-0000-0000-0000-000000000003', 'expense', 'Gym/Fitness', 'personal-gym', 'dumbbell', '#EC4899', TRUE, 6)
ON CONFLICT DO NOTHING;

-- Subcategories: Transport
INSERT INTO public.categories (user_id, parent_id, kind, name, slug, icon, color, is_system, sort_order)
VALUES
  (NULL, '10000000-0000-0000-0000-000000000004', 'expense', 'Petrol', 'transport-petrol', 'fuel', '#2563EB', TRUE, 1),
  (NULL, '10000000-0000-0000-0000-000000000004', 'expense', 'Bus', 'transport-bus', 'bus', '#2563EB', TRUE, 2),
  (NULL, '10000000-0000-0000-0000-000000000004', 'expense', 'Train', 'transport-train', 'train-front', '#2563EB', TRUE, 3),
  (NULL, '10000000-0000-0000-0000-000000000004', 'expense', 'Taxi', 'transport-taxi', 'car', '#2563EB', TRUE, 4),
  (NULL, '10000000-0000-0000-0000-000000000004', 'expense', 'Bike maintenance', 'transport-bike', 'wrench', '#2563EB', TRUE, 5)
ON CONFLICT DO NOTHING;

-- Subcategories: Bills
INSERT INTO public.categories (user_id, parent_id, kind, name, slug, icon, color, is_system, sort_order)
VALUES
  (NULL, '10000000-0000-0000-0000-000000000005', 'expense', 'Electricity', 'bills-electricity', 'zap', '#7C3AED', TRUE, 1),
  (NULL, '10000000-0000-0000-0000-000000000005', 'expense', 'Mobile recharge', 'bills-mobile', 'smartphone', '#7C3AED', TRUE, 2),
  (NULL, '10000000-0000-0000-0000-000000000005', 'expense', 'Internet', 'bills-internet', 'wifi', '#7C3AED', TRUE, 3),
  (NULL, '10000000-0000-0000-0000-000000000005', 'expense', 'Rent', 'bills-rent', 'home', '#7C3AED', TRUE, 4),
  (NULL, '10000000-0000-0000-0000-000000000005', 'expense', 'Water', 'bills-water', 'droplets', '#7C3AED', TRUE, 5),
  (NULL, '10000000-0000-0000-0000-000000000005', 'expense', 'Subscriptions', 'bills-subscriptions', 'repeat', '#7C3AED', TRUE, 6)
ON CONFLICT DO NOTHING;

-- Subcategories: Lifestyle
INSERT INTO public.categories (user_id, parent_id, kind, name, slug, icon, color, is_system, sort_order)
VALUES
  (NULL, '10000000-0000-0000-0000-000000000006', 'expense', 'Shopping', 'lifestyle-shopping', 'shopping-bag', '#0D9488', TRUE, 1),
  (NULL, '10000000-0000-0000-0000-000000000006', 'expense', 'Entertainment', 'lifestyle-entertainment', 'film', '#0D9488', TRUE, 2),
  (NULL, '10000000-0000-0000-0000-000000000006', 'expense', 'Travel', 'lifestyle-travel', 'plane', '#0D9488', TRUE, 3),
  (NULL, '10000000-0000-0000-0000-000000000006', 'expense', 'Gifts', 'lifestyle-gifts', 'gift', '#0D9488', TRUE, 4),
  (NULL, '10000000-0000-0000-0000-000000000006', 'expense', 'Education', 'lifestyle-education', 'graduation-cap', '#0D9488', TRUE, 5)
ON CONFLICT DO NOTHING;

-- Subcategories: Other
INSERT INTO public.categories (user_id, parent_id, kind, name, slug, icon, color, is_system, sort_order)
VALUES
  (NULL, '10000000-0000-0000-0000-000000000007', 'expense', 'Medical', 'other-medical', 'heart-pulse', '#64748B', TRUE, 1),
  (NULL, '10000000-0000-0000-0000-000000000007', 'expense', 'Emergency', 'other-emergency', 'siren', '#64748B', TRUE, 2),
  (NULL, '10000000-0000-0000-0000-000000000007', 'expense', 'Miscellaneous', 'other-misc', 'circle-ellipsis', '#64748B', TRUE, 3)
ON CONFLICT DO NOTHING;

-- Income Sources
INSERT INTO public.categories (user_id, parent_id, kind, name, slug, icon, color, is_system, sort_order)
VALUES
  (NULL, NULL, 'income', 'Salary', 'income-salary', 'briefcase', '#16A34A', TRUE, 1),
  (NULL, NULL, 'income', 'Business income', 'income-business', 'store', '#16A34A', TRUE, 2),
  (NULL, NULL, 'income', 'Freelance income', 'income-freelance', 'laptop', '#16A34A', TRUE, 3),
  (NULL, NULL, 'income', 'Interest', 'income-interest', 'percent', '#16A34A', TRUE, 4),
  (NULL, NULL, 'income', 'Bonus', 'income-bonus', 'award', '#16A34A', TRUE, 5),
  (NULL, NULL, 'income', 'Gift received', 'income-gift', 'gift', '#16A34A', TRUE, 6),
  (NULL, NULL, 'income', 'Other', 'income-other', 'plus-circle', '#16A34A', TRUE, 7)
ON CONFLICT DO NOTHING;

-- Default Subscription Plans (configurable by Admin)
INSERT INTO public.subscription_plans (code, name, billing_interval, price_inr, features, is_active)
VALUES
  (
    'free',
    'Money Ride Free',
    'free',
    0.00,
    '["Account creation","Income & expense recording","Basic categories","Transaction history","Basic monthly report","People & money-lent tracking","1 monthly budget"]'::jsonb,
    TRUE
  ),
  (
    'plus_monthly',
    'Money Ride Plus Monthly',
    'monthly',
    99.00,
    '["Advanced financial reports","PDF & Excel export","Unlimited custom categories","Advanced category budgets","Savings goals","Recurring transactions","Advanced lending reports","Monthly comparisons"]'::jsonb,
    TRUE
  ),
  (
    'plus_yearly',
    'Money Ride Plus Yearly',
    'yearly',
    699.00,
    '["Everything in Plus Monthly","Save 41% with annual billing","Advanced financial reports","PDF & Excel export","Unlimited custom categories","Savings goals & recurring transactions"]'::jsonb,
    TRUE
  )
ON CONFLICT (code) DO NOTHING;
