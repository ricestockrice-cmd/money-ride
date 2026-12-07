import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  createStarterAccounts,
  fetchFinanceWorkspace,
} from '@/lib/financeData';
import type { Account, Category, Person, Transaction } from '@/types/database';

interface FinanceContextValue {
  accounts: Account[];
  categories: Category[];
  people: Person[];
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  ensureStarterAccounts: () => Promise<Account[]>;
}

const FinanceContext = createContext<FinanceContextValue | undefined>(undefined);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { user, isConfigured } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user || !isConfigured) {
      setAccounts([]);
      setCategories([]);
      setPeople([]);
      setTransactions([]);
      return;
    }

    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await fetchFinanceWorkspace(user.id);
    if (fetchError || !data) {
      setError(fetchError ?? 'Failed to load financial data.');
    } else {
      setAccounts(data.accounts);
      setCategories(data.categories);
      setPeople(data.people);
      setTransactions(data.transactions);
    }
    setLoading(false);
  }, [user, isConfigured]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const ensureStarterAccounts = useCallback(async (): Promise<Account[]> => {
    if (!user) return [];
    if (accounts.length > 0) return accounts;
    const { data, error: starterErr } = await createStarterAccounts(user.id);
    if (starterErr) {
      setError(starterErr);
      return [];
    }
    await refresh();
    return data;
  }, [user, accounts, refresh]);

  const value = useMemo<FinanceContextValue>(
    () => ({
      accounts,
      categories,
      people,
      transactions,
      loading,
      error,
      refresh,
      ensureStarterAccounts,
    }),
    [accounts, categories, people, transactions, loading, error, refresh, ensureStarterAccounts],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return ctx;
}
