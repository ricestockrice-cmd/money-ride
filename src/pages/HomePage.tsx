import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  HandCoins,
  Plus,
  Send,
  Tag,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { QuickAddModal } from '@/components/transactions/QuickAddModal';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';
import { useI18n } from '@/i18n';
import { calculateDashboardPosition } from '@/lib/finance';
import {
  DEFAULT_TIMEZONE,
  formatCurrency,
  formatDateDDMMYYYY,
  getTodayISODate,
} from '@/lib/format';

export function HomePage() {
  const { profile, settings } = useAuth();
  const { accounts, categories, transactions, loading, error } = useFinance();
  const { t } = useI18n();

  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const currency = profile?.preferred_currency ?? 'INR';
  const timeZone = settings?.timezone ?? DEFAULT_TIMEZONE;
  const currentMonthYYYYMM = getTodayISODate(timeZone).slice(0, 7);

  const position = useMemo(
    () =>
      calculateDashboardPosition(
        accounts,
        transactions,
        categories,
        currentMonthYYYYMM,
      ),
    [accounts, transactions, categories, currentMonthYYYYMM],
  );

  const recentFive = useMemo(() => transactions.slice(0, 5), [transactions]);
  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );

  const incomeVsExpenseData = useMemo(
    () => [
      {
        name: 'Income',
        amount: position.totalIncome,
        fill: '#16A34A',
      },
      {
        name: 'Expenses',
        amount: position.consumptionExpenses,
        fill: '#EF4444',
      },
      {
        name: 'Gifts / Sent',
        amount: position.giftsAndContributions,
        fill: '#2563EB',
      },
    ],
    [position],
  );

  const summaryCards = [
    {
      label: t.dashboard.availableMoney,
      value: formatCurrency(position.liquidAvailableMoney, currency),
      icon: Wallet,
      tone: 'text-[#16A34A]',
      badge:
        position.creditCardLiability > 0
          ? `Card Due ${formatCurrency(position.creditCardLiability, currency)}`
          : 'Liquid Accounts',
      badgeVariant: 'income' as const,
    },
    {
      label: t.dashboard.monthlyIncome,
      value: formatCurrency(position.totalIncome, currency),
      icon: ArrowDownLeft,
      tone: 'text-[#16A34A]',
      badge: 'Inflow',
      badgeVariant: 'income' as const,
    },
    {
      label: t.dashboard.monthlyExpenses,
      value: formatCurrency(position.totalConsumptionSpending, currency),
      icon: ArrowUpRight,
      tone: 'text-[#EF4444]',
      badge: 'Spending + Gifts',
      badgeVariant: 'expense' as const,
    },
    {
      label: t.dashboard.moneySent,
      value: formatCurrency(position.giftsAndContributions, currency),
      icon: Send,
      tone: 'text-[#2563EB]',
      badge: 'Gifts & Sent',
      badgeVariant: 'transfer' as const,
    },
    {
      label: t.dashboard.moneyLentOutstanding,
      value: formatCurrency(position.outstandingReceivables, currency),
      icon: HandCoins,
      tone: 'text-[#2563EB]',
      badge: 'Receivable',
      badgeVariant: 'transfer' as const,
    },
  ];

  return (
    <div className="space-y-6">
      {error && <Alert variant="error">{error}</Alert>}

      {/* Prominent Quick Add Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#16A34A]/20 bg-white p-4 sm:flex-row sm:items-center sm:justify-between shadow-sm">
        <div>
          <p className="text-sm font-bold text-[#0F172A]">
            Record money in seconds
          </p>
          <p className="text-xs text-[#64748B]">
            Add daily expenses, income, or money sent & lent with one tap.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/app/accounts">
            <Button variant="outline" size="sm" leftIcon={<Wallet className="h-4 w-4" />}>
              Accounts ({accounts.length})
            </Button>
          </Link>
          <Link to="/app/categories">
            <Button variant="outline" size="sm" leftIcon={<Tag className="h-4 w-4" />}>
              Categories
            </Button>
          </Link>
          <Button
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setQuickAddOpen(true)}
          >
            Add Transaction
          </Button>
        </div>
      </div>

      {/* 1. Primary Financial Summary */}
      <section aria-label="Financial summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[#64748B]">{item.label}</span>
                <Badge variant={item.badgeVariant}>{item.badge}</Badge>
              </div>
              <div className="flex items-baseline justify-between">
                <span className={`text-2xl font-bold tracking-tight ${item.tone}`}>
                  {loading ? '—' : item.value}
                </span>
                <Icon className={`h-5 w-5 ${item.tone} opacity-80`} />
              </div>
            </Card>
          );
        })}

        {/* Remaining Income Card */}
        <Card className="flex flex-col justify-between gap-3 bg-[#0F172A] text-white border-[#0F172A]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-300">
              {t.dashboard.remainingIncome}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white">
              Income − Spending
            </span>
          </div>
          <div>
            <span
              className={`text-2xl font-bold tracking-tight ${
                position.monthlyRemainingIncome >= 0 ? 'text-[#4ADE80]' : 'text-[#FCA5A5]'
              }`}
            >
              {loading ? '—' : formatCurrency(position.monthlyRemainingIncome, currency)}
            </span>
            <p className="mt-1 text-xs text-slate-400">
              Opening balance: {formatCurrency(position.totalOpeningBalance, currency)} ·
              Transfers: {formatCurrency(position.internalTransfers, currency)}
            </p>
          </div>
        </Card>
      </section>

      {/* 2 & 3. Income vs Expense + Monthly Spending Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Income vs Expenses</h2>
              <p className="text-xs text-[#64748B]">Current month comparison</p>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeVsExpenseData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, currency)}
                  contentStyle={{ borderRadius: '12px', borderColor: '#E2E8F0' }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={56}>
                  {incomeVsExpenseData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Monthly Spending Trend</h2>
            <p className="text-xs text-[#64748B]">Daily expenses recorded this month</p>
          </div>

          {position.dailySeries.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-[#64748B]">
              No daily expenses recorded this month yet.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={position.dailySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value, currency)}
                    labelFormatter={(label) => `Day ${label}`}
                    contentStyle={{ borderRadius: '12px', borderColor: '#E2E8F0' }}
                  />
                  <Bar dataKey="expense" name="Expense" fill="#EF4444" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* 4 & 5. Top 5 Spending Categories + Recent 5 Transactions */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Top 5 Spending Categories
              </h2>
              <p className="text-xs text-[#64748B]">Ranked highest to lowest</p>
            </div>
            <Link
              to="/app/categories"
              className="text-xs font-semibold text-[#16A34A] hover:underline"
            >
              Manage
            </Link>
          </div>

          {position.topCategories.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#64748B]">
              Add an expense to see your top spending categories.
            </p>
          ) : (
            <div className="space-y-3.5">
              {position.topCategories.map((cat) => (
                <div key={cat.categoryId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#0F172A]">{cat.categoryName}</span>
                    <span className="font-bold text-[#0F172A]">
                      {formatCurrency(cat.amount, currency)}{' '}
                      <span className="text-xs font-normal text-[#64748B]">
                        ({cat.percentage}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(4, cat.percentage)}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Recent 5 Transactions</h2>
              <p className="text-xs text-[#64748B]">Latest activity across your accounts</p>
            </div>
            <Link
              to="/app/history"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#16A34A] hover:underline"
            >
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentFive.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-[#64748B]">No transactions recorded yet.</p>
              <Button size="sm" onClick={() => setQuickAddOpen(true)}>
                Record First Transaction
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentFive.map((tx) => {
                const cat = tx.category_id ? categoryMap.get(tx.category_id) : null;
                const isIncome =
                  tx.type === 'income' ||
                  tx.type === 'money_returned' ||
                  tx.type === 'refund';
                const isTransfer =
                  tx.type === 'internal_transfer' ||
                  tx.type === 'savings_transfer' ||
                  tx.type === 'money_lent';

                return (
                  <li key={tx.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div className="min-w-0 pr-3">
                      <p className="truncate font-semibold text-[#0F172A]">
                        {tx.note || cat?.name || tx.type.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {formatDateDDMMYYYY(tx.transaction_date, timeZone)}
                        {cat ? ` · ${cat.name}` : ''}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 font-bold ${
                        isIncome
                          ? 'text-[#16A34A]'
                          : isTransfer
                            ? 'text-[#2563EB]'
                            : 'text-[#EF4444]'
                      }`}
                    >
                      {isIncome ? '+' : isTransfer ? '' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* 6. Money Lent & Closing Balance Summary */}
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Money Lent & Closing Account Summary
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Closing net balance (liquid minus credit card dues):{' '}
            <strong className="text-[#0F172A]">
              {formatCurrency(position.closingAccountBalance, currency)}
            </strong>{' '}
            · Outstanding receivables:{' '}
            <strong className="text-[#2563EB]">
              {formatCurrency(position.outstandingReceivables, currency)}
            </strong>
          </p>
        </div>
        <Link to="/app/people">
          <Button variant="outline" size="sm">
            People Ledger
          </Button>
        </Link>
      </Card>

      <QuickAddModal open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </div>
  );
}
