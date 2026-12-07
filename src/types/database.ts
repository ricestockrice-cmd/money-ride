export type Occupation =
  | 'salaried'
  | 'self_employed'
  | 'business_owner'
  | 'student'
  | 'freelancer'
  | 'other';

export type Gender = 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';

export type SupportedLanguage = 'en' | 'hi' | 'or';

export type SupportedCurrency = 'INR' | 'USD' | 'EUR' | 'GBP';

export type UserRole = 'user' | 'admin';

export type AccountType = 'cash' | 'bank' | 'upi' | 'savings' | 'credit_card';

export type PaymentMethod =
  | 'cash'
  | 'upi'
  | 'bank'
  | 'debit_card'
  | 'credit_card'
  | 'other';

/**
 * Strict 12 financial types defined in Section 22.
 * Never mix income, consumption expense, lending, borrowing, transfers, or refunds.
 */
export type TransactionType =
  | 'income'
  | 'consumption_expense'
  | 'gift_contribution'
  | 'money_lent'
  | 'money_returned'
  | 'money_borrowed'
  | 'loan_principal_repayment'
  | 'loan_interest'
  | 'internal_transfer'
  | 'savings_transfer'
  | 'investment_purchase'
  | 'refund';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  age: number | null;
  gender: Gender | null;
  mobile_number: string | null;
  occupation: Occupation | null;
  monthly_income: number;
  preferred_currency: SupportedCurrency;
  preferred_language: SupportedLanguage;
  optional_data_consent: boolean;
  onboarding_completed: boolean;
  role: UserRole;
  referral_code: string | null;
  referred_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  timezone: string;
  date_format: 'DD-MM-YYYY' | 'YYYY-MM-DD' | 'MM-DD-YYYY';
  notifications_enabled: boolean;
  budget_alerts_enabled: boolean;
  analytics_consent: boolean;
  created_at: string;
  updated_at: string;
}

export interface Account {
  id: string;
  user_id: string;
  name: string;
  type: AccountType;
  opening_balance: number;
  credit_limit: number | null;
  is_archived: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string | null;
  parent_id: string | null;
  kind: 'expense' | 'income';
  name: string;
  slug: string;
  icon: string;
  color: string;
  is_system: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Person {
  id: string;
  user_id: string;
  name: string;
  relationship: string | null;
  mobile_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string;
  to_account_id: string | null;
  category_id: string | null;
  subcategory_id: string | null;
  person_id: string | null;
  amount: number;
  type: TransactionType;
  payment_method: PaymentMethod;
  transaction_date: string; // YYYY-MM-DD
  note: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPlan {
  id: string;
  code: 'free' | 'plus_monthly' | 'plus_yearly';
  name: string;
  billing_interval: 'free' | 'monthly' | 'yearly';
  price_inr: number;
  features: string[];
  is_active: boolean;
}
