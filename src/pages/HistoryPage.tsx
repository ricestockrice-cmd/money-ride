import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { QuickAddModal } from '@/components/transactions/QuickAddModal';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';
import { deleteTransaction } from '@/lib/financeData';
import { formatCurrency, formatDateDDMMYYYY } from '@/lib/format';
import type { Transaction, TransactionType } from '@/types/database';

const PAGE_SIZE = 20;

const TYPE_LABELS: Record<TransactionType, string> = {
  income: 'Income',
  consumption_expense: 'Expense',
  gift_contribution: 'Gift / Sent',
  money_lent: 'Money Lent',
  money_returned: 'Money Returned',
  money_borrowed: 'Borrowed',
  loan_principal_repayment: 'Loan Repaid',
  loan_interest: 'Loan Interest',
  internal_transfer: 'Transfer',
  savings_transfer: 'Savings Transfer',
  investment_purchase: 'Investment',
  refund: 'Refund',
};

export function HistoryPage() {
  const { user, profile, settings } = useAuth();
  const { accounts, categories, people, transactions, loading, error, refresh } =
    useFinance();

  const currency = profile?.preferred_currency ?? 'INR';
  const timeZone = settings?.timezone ?? 'Asia/Kolkata';

  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts],
  );
  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );
  const personMap = useMemo(
    () => new Map(people.map((p) => [p.id, p])),
    [people],
  );

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    for (const tx of transactions) {
      months.add(tx.transaction_date.slice(0, 7));
    }
    return Array.from(months).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return transactions.filter((tx) => {
      if (monthFilter !== 'all' && tx.transaction_date.slice(0, 7) !== monthFilter) {
        return false;
      }

      if (typeFilter === 'income' && tx.type !== 'income') return false;
      if (
        typeFilter === 'expense' &&
        tx.type !== 'consumption_expense' &&
        tx.type !== 'gift_contribution' &&
        tx.type !== 'loan_interest'
      ) {
        return false;
      }
      if (
        typeFilter === 'transfer' &&
        tx.type !== 'internal_transfer' &&
        tx.type !== 'savings_transfer'
      ) {
        return false;
      }
      if (
        typeFilter === 'lending' &&
        tx.type !== 'money_lent' &&
        tx.type !== 'money_returned'
      ) {
        return false;
      }

      if (categoryFilter !== 'all' && tx.category_id !== categoryFilter) {
        return false;
      }
      if (
        accountFilter !== 'all' &&
        tx.account_id !== accountFilter &&
        tx.to_account_id !== accountFilter
      ) {
        return false;
      }
      if (methodFilter !== 'all' && tx.payment_method !== methodFilter) {
        return false;
      }

      if (q) {
        const cat = tx.category_id ? categoryMap.get(tx.category_id)?.name ?? '' : '';
        const sub = tx.subcategory_id ? categoryMap.get(tx.subcategory_id)?.name ?? '' : '';
        const acc = accountMap.get(tx.account_id)?.name ?? '';
        const person = tx.person_id ? personMap.get(tx.person_id)?.name ?? '' : '';
        const haystack = `${tx.note ?? ''} ${cat} ${sub} ${acc} ${person} ${TYPE_LABELS[tx.type]}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    transactions,
    monthFilter,
    typeFilter,
    categoryFilter,
    accountFilter,
    methodFilter,
    search,
    categoryMap,
    accountMap,
    personMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedTransactions = useMemo(
    () =>
      filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  );

  // Group paged transactions by date
  const groupedByDate = useMemo(() => {
    const groups = new Map<string, Transaction[]>();
    for (const tx of pagedTransactions) {
      const arr = groups.get(tx.transaction_date) ?? [];
      arr.push(tx);
      groups.set(tx.transaction_date, arr);
    }
    return Array.from(groups.entries());
  }, [pagedTransactions]);

  const handleDelete = async (tx: Transaction) => {
    if (!user) return;
    const confirmed = window.confirm(
      `Delete this ${TYPE_LABELS[tx.type].toLowerCase()} of ${formatCurrency(tx.amount, currency)}?`,
    );
    if (!confirmed) return;

    setDeleteError(null);
    const { error: delErr } = await deleteTransaction(user.id, tx.id);
    if (delErr) {
      setDeleteError(delErr);
      return;
    }
    await refresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">Transaction History</h2>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Search, filter, edit, or delete your recorded transactions.
          </p>
        </div>

        <Button
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => {
            setEditingTx(null);
            setModalOpen(true);
          }}
        >
          Add Transaction
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {deleteError && <Alert variant="error">{deleteError}</Alert>}

      {/* Search & Filters */}
      <Card padding="sm" className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#64748B]" />
          <Input
            placeholder="Search notes, categories, accounts, or people..."
            className="pl-10"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            aria-label="Filter by month"
            value={monthFilter}
            onChange={(e) => {
              setMonthFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All months' },
              ...availableMonths.map((m) => ({ value: m, label: m })),
            ]}
          />

          <Select
            aria-label="Filter by type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All types' },
              { value: 'income', label: 'Income' },
              { value: 'expense', label: 'Expenses & Gifts' },
              { value: 'transfer', label: 'Transfers' },
              { value: 'lending', label: 'Lending & Returns' },
            ]}
          />

          <Select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All categories' },
              ...categories
                .filter((c) => c.parent_id === null)
                .map((c) => ({ value: c.id, label: c.name })),
            ]}
          />

          <Select
            aria-label="Filter by account"
            value={accountFilter}
            onChange={(e) => {
              setAccountFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All accounts' },
              ...accounts.map((a) => ({ value: a.id, label: a.name })),
            ]}
          />

          <Select
            aria-label="Filter by payment method"
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All payment methods' },
              { value: 'upi', label: 'UPI' },
              { value: 'cash', label: 'Cash' },
              { value: 'bank', label: 'Bank' },
              { value: 'debit_card', label: 'Debit Card' },
              { value: 'credit_card', label: 'Credit Card' },
              { value: 'other', label: 'Other' },
            ]}
          />
        </div>
      </Card>

      {/* Date-grouped Transaction List */}
      {loading ? (
        <Card className="text-center text-sm text-[#64748B]">Loading transactions...</Card>
      ) : groupedByDate.length === 0 ? (
        <Card padding="lg" className="text-center space-y-3">
          <p className="text-base font-semibold text-[#0F172A]">No matching transactions</p>
          <p className="text-sm text-[#64748B]">
            {transactions.length === 0
              ? 'Record your first income, expense, or transfer to see it here.'
              : 'Try adjusting your search or filter criteria.'}
          </p>
          {transactions.length === 0 && (
            <Button
              onClick={() => {
                setEditingTx(null);
                setModalOpen(true);
              }}
            >
              Add First Transaction
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([dateStr, items]) => (
            <Card key={dateStr} padding="none" className="overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-2.5 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  {formatDateDDMMYYYY(dateStr, timeZone)}
                </span>
                <span className="text-xs text-[#64748B]">
                  {items.length} {items.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <ul className="divide-y divide-slate-100">
                {items.map((tx) => {
                  const cat = tx.category_id ? categoryMap.get(tx.category_id) : null;
                  const sub = tx.subcategory_id
                    ? categoryMap.get(tx.subcategory_id)
                    : null;
                  const acc = accountMap.get(tx.account_id);
                  const toAcc = tx.to_account_id
                    ? accountMap.get(tx.to_account_id)
                    : null;
                  const person = tx.person_id ? personMap.get(tx.person_id) : null;

                  const isIncome =
                    tx.type === 'income' ||
                    tx.type === 'money_returned' ||
                    tx.type === 'refund';
                  const isTransfer =
                    tx.type === 'internal_transfer' ||
                    tx.type === 'savings_transfer' ||
                    tx.type === 'money_lent';

                  const badgeVariant = isIncome
                    ? 'income'
                    : isTransfer
                      ? 'transfer'
                      : 'expense';

                  const amountColor = isIncome
                    ? 'text-[#16A34A]'
                    : isTransfer
                      ? 'text-[#2563EB]'
                      : 'text-[#EF4444]';

                  const title =
                    tx.note ||
                    (toAcc && acc ? `${acc.name} → ${toAcc.name}` : null) ||
                    (person ? `${TYPE_LABELS[tx.type]} — ${person.name}` : null) ||
                    (sub ? `${cat?.name ?? ''} · ${sub.name}` : cat?.name) ||
                    TYPE_LABELS[tx.type];

                  return (
                    <li
                      key={tx.id}
                      className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-semibold text-[#0F172A]">{title}</p>
                          <Badge variant={badgeVariant}>{TYPE_LABELS[tx.type]}</Badge>
                        </div>
                        <p className="text-xs text-[#64748B]">
                          {cat ? `${cat.name}${sub ? ` › ${sub.name}` : ''} · ` : ''}
                          {acc?.name ?? 'Account'} · {tx.payment_method.replace(/_/g, ' ')}
                          {person && !title.includes(person.name) ? ` · ${person.name}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span className={`text-base font-bold ${amountColor}`}>
                          {isIncome ? '+' : isTransfer ? '' : '-'}
                          {formatCurrency(tx.amount, currency)}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Edit transaction"
                            onClick={() => {
                              setEditingTx(tx);
                              setModalOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete transaction"
                            onClick={() => handleDelete(tx)}
                            className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#EF4444]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs font-medium text-[#64748B]">
                Page {currentPage} of {totalPages} ({filtered.length} transactions)
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}

      <QuickAddModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        editingTransaction={editingTx}
      />
    </div>
  );
}
