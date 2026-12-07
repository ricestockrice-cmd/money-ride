import type { Account, Category, Transaction, TransactionType } from '@/types/database';

export interface MonthlyFinancialSummary {
  totalOpeningBalance: number;
  totalIncome: number;
  consumptionExpenses: number;
  giftsAndContributions: number;
  totalConsumptionSpending: number;
  moneyLent: number;
  moneyReturned: number;
  outstandingReceivables: number;
  internalTransfers: number;
  monthlyRemainingIncome: number;
  closingAccountBalance: number;
}

export interface CategorySpendItem {
  categoryId: string;
  categoryName: string;
  color: string;
  amount: number;
  percentage: number;
}

export interface DailySpendingPoint {
  date: string;
  label: string;
  expense: number;
  income: number;
}

export interface DashboardPosition extends MonthlyFinancialSummary {
  liquidAvailableMoney: number;
  creditCardLiability: number;
  topCategories: CategorySpendItem[];
  dailySeries: DailySpendingPoint[];
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function isExpenseLikeType(type: TransactionType): boolean {
  return (
    type === 'consumption_expense' ||
    type === 'gift_contribution' ||
    type === 'loan_interest'
  );
}

export function isTransferLikeType(type: TransactionType): boolean {
  return type === 'internal_transfer' || type === 'savings_transfer';
}

/**
 * Computes monthly financial position strictly following Section 6 & Section 22 rules:
 * - Monthly remaining from income = Monthly Income - Consumption Expenses - Gifts/Contributions (+ Refunds)
 * - Money lent does NOT reduce consumption-based remaining income.
 * - Internal transfers & savings transfers do NOT change combined account balance.
 */
export function calculateMonthlySummary(
  accounts: Pick<Account, 'id' | 'opening_balance'>[],
  monthTransactions: Pick<
    Transaction,
    'amount' | 'type' | 'account_id' | 'to_account_id'
  >[],
): MonthlyFinancialSummary {
  const totalOpeningBalance = roundMoney(
    accounts.reduce((sum, acc) => sum + Number(acc.opening_balance || 0), 0),
  );

  let totalIncome = 0;
  let consumptionExpenses = 0;
  let giftsAndContributions = 0;
  let refunds = 0;
  let loanInterest = 0;
  let moneyLent = 0;
  let moneyReturned = 0;
  let moneyBorrowed = 0;
  let loanPrincipalRepayment = 0;
  let investmentPurchase = 0;
  let internalTransfers = 0;

  for (const tx of monthTransactions) {
    const amt = Number(tx.amount || 0);
    switch (tx.type) {
      case 'income':
        totalIncome += amt;
        break;
      case 'consumption_expense':
        consumptionExpenses += amt;
        break;
      case 'gift_contribution':
        giftsAndContributions += amt;
        break;
      case 'refund':
        refunds += amt;
        break;
      case 'loan_interest':
        loanInterest += amt;
        break;
      case 'money_lent':
        moneyLent += amt;
        break;
      case 'money_returned':
        moneyReturned += amt;
        break;
      case 'money_borrowed':
        moneyBorrowed += amt;
        break;
      case 'loan_principal_repayment':
        loanPrincipalRepayment += amt;
        break;
      case 'investment_purchase':
        investmentPurchase += amt;
        break;
      case 'internal_transfer':
      case 'savings_transfer':
        internalTransfers += amt;
        break;
    }
  }

  const totalConsumptionSpending = roundMoney(
    Math.max(0, consumptionExpenses + giftsAndContributions + loanInterest - refunds),
  );

  const monthlyRemainingIncome = roundMoney(totalIncome - totalConsumptionSpending);
  const outstandingReceivables = roundMoney(Math.max(0, moneyLent - moneyReturned));

  const cashInflows = totalIncome + moneyReturned + moneyBorrowed + refunds;
  const cashOutflows =
    consumptionExpenses +
    giftsAndContributions +
    loanInterest +
    moneyLent +
    loanPrincipalRepayment +
    investmentPurchase;

  const closingAccountBalance = roundMoney(
    totalOpeningBalance + cashInflows - cashOutflows,
  );

  return {
    totalOpeningBalance,
    totalIncome: roundMoney(totalIncome),
    consumptionExpenses: roundMoney(consumptionExpenses),
    giftsAndContributions: roundMoney(giftsAndContributions),
    totalConsumptionSpending,
    moneyLent: roundMoney(moneyLent),
    moneyReturned: roundMoney(moneyReturned),
    outstandingReceivables,
    internalTransfers: roundMoney(internalTransfers),
    monthlyRemainingIncome,
    closingAccountBalance,
  };
}

/**
 * Computes a single account's closing balance including incoming/outgoing transfers.
 * For credit cards, purchases subtract from balance (making it negative = owed amount),
 * and internal_transfer bill payments to the card add back toward 0.
 */
export function calculateAccountBalance(
  account: Pick<Account, 'id' | 'opening_balance'>,
  transactions: Pick<
    Transaction,
    'amount' | 'type' | 'account_id' | 'to_account_id'
  >[],
): number {
  let balance = Number(account.opening_balance || 0);

  for (const tx of transactions) {
    const amt = Number(tx.amount || 0);
    const isSource = tx.account_id === account.id;
    const isDestination = tx.to_account_id === account.id;

    if (tx.type === 'internal_transfer' || tx.type === 'savings_transfer') {
      if (isSource) balance -= amt;
      if (isDestination) balance += amt;
      continue;
    }

    if (!isSource) continue;

    switch (tx.type) {
      case 'income':
      case 'money_returned':
      case 'money_borrowed':
      case 'refund':
        balance += amt;
        break;
      case 'consumption_expense':
      case 'gift_contribution':
      case 'money_lent':
      case 'loan_principal_repayment':
      case 'loan_interest':
      case 'investment_purchase':
        balance -= amt;
        break;
    }
  }

  return roundMoney(balance);
}

/**
 * Computes full multi-month carry-forward dashboard state for a target month (YYYY-MM).
 * Separates liquid available money (cash/bank/upi/savings) from credit card liability,
 * computes cumulative outstanding receivables, top 5 categories, and daily chart series.
 */
export function calculateDashboardPosition(
  accounts: Pick<Account, 'id' | 'type' | 'opening_balance'>[],
  allTransactions: Pick<
    Transaction,
    'amount' | 'type' | 'account_id' | 'to_account_id' | 'category_id' | 'transaction_date'
  >[],
  categories: Pick<Category, 'id' | 'name' | 'color'>[],
  targetMonthYYYYMM: string,
): DashboardPosition {
  const priorTransactions = allTransactions.filter(
    (tx) => tx.transaction_date.slice(0, 7) < targetMonthYYYYMM,
  );
  const monthTransactions = allTransactions.filter(
    (tx) => tx.transaction_date.slice(0, 7) === targetMonthYYYYMM,
  );
  const upToMonthEndTransactions = allTransactions.filter(
    (tx) => tx.transaction_date.slice(0, 7) <= targetMonthYYYYMM,
  );

  // Opening balance at the start of targetMonthYYYYMM = account opening_balance + prior net flows
  const priorSummary = calculateMonthlySummary(accounts, priorTransactions);
  const monthSummary = calculateMonthlySummary(accounts, monthTransactions);

  let liquidAvailableMoney = 0;
  let creditCardLiability = 0;

  for (const acc of accounts) {
    const bal = calculateAccountBalance(acc, upToMonthEndTransactions);
    if (acc.type === 'credit_card') {
      creditCardLiability += Math.max(0, -bal);
    } else {
      liquidAvailableMoney += bal;
    }
  }

  // Cumulative lending receivables across all transactions up to month end
  let cumulativeLent = 0;
  let cumulativeReturned = 0;
  for (const tx of upToMonthEndTransactions) {
    if (tx.type === 'money_lent') cumulativeLent += Number(tx.amount || 0);
    if (tx.type === 'money_returned') cumulativeReturned += Number(tx.amount || 0);
  }

  // Top 5 spending categories in target month
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const spendByCat = new Map<string, { name: string; color: string; amount: number }>();

  for (const tx of monthTransactions) {
    if (!isExpenseLikeType(tx.type)) continue;
    const cat = tx.category_id ? categoryMap.get(tx.category_id) : undefined;
    const key = cat?.id ?? (tx.type === 'gift_contribution' ? '__gifts__' : '__uncategorized__');
    const name =
      cat?.name ?? (tx.type === 'gift_contribution' ? 'Gifts & Contributions' : 'Other');
    const color = cat?.color ?? (tx.type === 'gift_contribution' ? '#2563EB' : '#64748B');
    const prev = spendByCat.get(key) ?? { name, color, amount: 0 };
    prev.amount += Number(tx.amount || 0);
    spendByCat.set(key, prev);
  }

  const totalCatSpend = Array.from(spendByCat.values()).reduce((s, c) => s + c.amount, 0);
  const topCategories: CategorySpendItem[] = Array.from(spendByCat.entries())
    .map(([categoryId, item]) => ({
      categoryId,
      categoryName: item.name,
      color: item.color,
      amount: roundMoney(item.amount),
      percentage: totalCatSpend > 0 ? Math.round((item.amount / totalCatSpend) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // Daily spending & income chart series for targetMonthYYYYMM
  const byDate = new Map<string, { expense: number; income: number }>();
  for (const tx of monthTransactions) {
    const entry = byDate.get(tx.transaction_date) ?? { expense: 0, income: 0 };
    if (tx.type === 'income') {
      entry.income += Number(tx.amount || 0);
    } else if (isExpenseLikeType(tx.type)) {
      entry.expense += Number(tx.amount || 0);
    }
    byDate.set(tx.transaction_date, entry);
  }

  const dailySeries: DailySpendingPoint[] = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, vals]) => ({
      date,
      label: date.slice(8, 10),
      expense: roundMoney(vals.expense),
      income: roundMoney(vals.income),
    }));

  const closingAccountBalance = roundMoney(liquidAvailableMoney - creditCardLiability);

  return {
    ...monthSummary,
    totalOpeningBalance: priorSummary.closingAccountBalance,
    closingAccountBalance,
    liquidAvailableMoney: roundMoney(liquidAvailableMoney),
    creditCardLiability: roundMoney(creditCardLiability),
    outstandingReceivables: roundMoney(Math.max(0, cumulativeLent - cumulativeReturned)),
    topCategories,
    dailySeries,
  };
}

/**
 * Sorts categories showing most frequently used categories first, then sort_order.
 */
export function sortCategoriesByFrequency(
  categories: Category[],
  transactions: Pick<Transaction, 'category_id' | 'subcategory_id'>[],
): Category[] {
  const counts = new Map<string, number>();
  for (const tx of transactions) {
    if (tx.category_id) {
      counts.set(tx.category_id, (counts.get(tx.category_id) ?? 0) + 1);
    }
    if (tx.subcategory_id) {
      counts.set(tx.subcategory_id, (counts.get(tx.subcategory_id) ?? 0) + 1);
    }
  }

  return [...categories].sort((a, b) => {
    const freqDiff = (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0);
    if (freqDiff !== 0) return freqDiff;
    return a.sort_order - b.sort_order || a.name.localeCompare(b.name);
  });
}
