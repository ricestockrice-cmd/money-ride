import { supabase } from '@/lib/supabase';
import type {
  Account,
  AccountType,
  Category,
  PaymentMethod,
  Person,
  Transaction,
  TransactionType,
} from '@/types/database';

export interface FinanceWorkspaceData {
  accounts: Account[];
  categories: Category[];
  people: Person[];
  transactions: Transaction[];
}

export async function fetchFinanceWorkspace(
  userId: string,
): Promise<{ data: FinanceWorkspaceData | null; error: string | null }> {
  if (!supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const [accountsRes, categoriesRes, peopleRes, txRes] = await Promise.all([
    supabase
      .from('accounts')
      .select('*')
      .eq('user_id', userId)
      .eq('is_archived', false)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('categories')
      .select('*')
      .order('is_system', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase
      .from('people')
      .select('*')
      .eq('user_id', userId)
      .order('name', { ascending: true }),
    supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false }),
  ]);

  const firstError =
    accountsRes.error ?? categoriesRes.error ?? peopleRes.error ?? txRes.error;
  if (firstError) {
    return { data: null, error: firstError.message };
  }

  return {
    data: {
      accounts: (accountsRes.data ?? []) as Account[],
      categories: (categoriesRes.data ?? []) as Category[],
      people: (peopleRes.data ?? []) as Person[],
      transactions: (txRes.data ?? []) as Transaction[],
    },
    error: null,
  };
}

export async function createStarterAccounts(
  userId: string,
): Promise<{ data: Account[]; error: string | null }> {
  if (!supabase) return { data: [], error: 'Supabase is not configured.' };

  const starterRows = [
    { user_id: userId, name: 'Cash Wallet', type: 'cash' as AccountType, opening_balance: 0, sort_order: 1 },
    { user_id: userId, name: 'Primary Bank / UPI', type: 'bank' as AccountType, opening_balance: 0, sort_order: 2 },
  ];

  const { data, error } = await supabase
    .from('accounts')
    .insert(starterRows)
    .select('*');

  if (error) return { data: [], error: error.message };
  return { data: (data ?? []) as Account[], error: null };
}

export async function upsertAccount(
  userId: string,
  input: {
    id?: string;
    name: string;
    type: AccountType;
    opening_balance: number;
    credit_limit: number | null;
  },
): Promise<{ data: Account | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase is not configured.' };

  if (input.id) {
    const { data, error } = await supabase
      .from('accounts')
      .update({
        name: input.name,
        type: input.type,
        opening_balance: input.opening_balance,
        credit_limit: input.credit_limit,
      })
      .eq('id', input.id)
      .eq('user_id', userId)
      .select('*')
      .single();

    return { data: (data as Account) ?? null, error: error?.message ?? null };
  }

  const { data, error } = await supabase
    .from('accounts')
    .insert({
      user_id: userId,
      name: input.name,
      type: input.type,
      opening_balance: input.opening_balance,
      credit_limit: input.credit_limit,
    })
    .select('*')
    .single();

  return { data: (data as Account) ?? null, error: error?.message ?? null };
}

export async function archiveAccount(
  userId: string,
  accountId: string,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase
    .from('accounts')
    .update({ is_archived: true })
    .eq('id', accountId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}

export async function saveCustomCategory(
  userId: string,
  input: {
    id?: string;
    name: string;
    kind: 'expense' | 'income';
    parent_id: string | null;
    color: string;
  },
): Promise<{ data: Category | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase is not configured.' };

  const slug = `${input.kind}-${input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}-${Date.now().toString(36).slice(-4)}`;

  if (input.id) {
    const { data, error } = await supabase
      .from('categories')
      .update({
        name: input.name,
        parent_id: input.parent_id,
        color: input.color,
      })
      .eq('id', input.id)
      .eq('user_id', userId)
      .eq('is_system', false)
      .select('*')
      .single();
    return { data: (data as Category) ?? null, error: error?.message ?? null };
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({
      user_id: userId,
      parent_id: input.parent_id,
      kind: input.kind,
      name: input.name,
      slug,
      color: input.color,
      icon: 'tag',
      is_system: false,
      sort_order: 100,
    })
    .select('*')
    .single();

  return { data: (data as Category) ?? null, error: error?.message ?? null };
}

export async function deleteCustomCategory(
  userId: string,
  categoryId: string,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId)
    .eq('user_id', userId)
    .eq('is_system', false);
  return { error: error?.message ?? null };
}

export async function findOrCreatePerson(
  userId: string,
  name: string,
): Promise<{ data: Person | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase is not configured.' };
  const trimmed = name.trim();
  if (!trimmed) return { data: null, error: 'Person name is required.' };

  const { data: existing } = await supabase
    .from('people')
    .select('*')
    .eq('user_id', userId)
    .ilike('name', trimmed)
    .maybeSingle();

  if (existing) {
    return { data: existing as Person, error: null };
  }

  const { data, error } = await supabase
    .from('people')
    .insert({ user_id: userId, name: trimmed })
    .select('*')
    .single();

  return { data: (data as Person) ?? null, error: error?.message ?? null };
}

export interface SaveTransactionInput {
  id?: string;
  amount: number;
  type: TransactionType;
  account_id: string;
  to_account_id: string | null;
  category_id: string | null;
  subcategory_id: string | null;
  person_id: string | null;
  payment_method: PaymentMethod;
  transaction_date: string;
  note: string | null;
  metadata?: Record<string, unknown>;
  expected_return_date?: string | null;
}

export async function saveTransaction(
  userId: string,
  input: SaveTransactionInput,
): Promise<{ data: Transaction | null; error: string | null }> {
  if (!supabase) return { data: null, error: 'Supabase is not configured.' };

  const payload = {
    user_id: userId,
    amount: input.amount,
    type: input.type,
    account_id: input.account_id,
    to_account_id: input.to_account_id,
    category_id: input.category_id,
    subcategory_id: input.subcategory_id,
    person_id: input.person_id,
    payment_method: input.payment_method,
    transaction_date: input.transaction_date,
    note: input.note,
    metadata: input.metadata ?? {},
  };

  if (input.id) {
    const { data, error } = await supabase
      .from('transactions')
      .update(payload)
      .eq('id', input.id)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error) return { data: null, error: error.message };

    // Keep linked lending_record in sync if this is money_lent
    if (input.type === 'money_lent' && input.person_id && data) {
      await supabase
        .from('lending_records')
        .upsert(
          {
            user_id: userId,
            person_id: input.person_id,
            transaction_id: data.id,
            account_id: input.account_id,
            principal_amount: input.amount,
            lent_date: input.transaction_date,
            expected_return_date: input.expected_return_date ?? null,
            note: input.note,
          },
          { onConflict: 'transaction_id' },
        );
    }

    return { data: data as Transaction, error: null };
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert(payload)
    .select('*')
    .single();

  if (error || !data) {
    return { data: null, error: error?.message ?? 'Failed to save transaction.' };
  }

  if (input.type === 'money_lent' && input.person_id) {
    const { error: lendErr } = await supabase.from('lending_records').insert({
      user_id: userId,
      person_id: input.person_id,
      transaction_id: data.id,
      account_id: input.account_id,
      principal_amount: input.amount,
      lent_date: input.transaction_date,
      expected_return_date: input.expected_return_date ?? null,
      note: input.note,
    });
    if (lendErr) {
      // Roll back the transaction if lending_record fails to maintain ledger integrity
      await supabase.from('transactions').delete().eq('id', data.id).eq('user_id', userId);
      return { data: null, error: lendErr.message };
    }
  }

  return { data: data as Transaction, error: null };
}

export async function deleteTransaction(
  userId: string,
  transactionId: string,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', transactionId)
    .eq('user_id', userId);
  return { error: error?.message ?? null };
}
