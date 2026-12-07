import { describe, expect, it } from 'vitest';
import {
  calculateAccountBalance,
  calculateDashboardPosition,
  calculateMonthlySummary,
  sortCategoriesByFrequency,
} from '../finance';
import type { Category } from '@/types/database';

describe('calculateMonthlySummary', () => {
  it('follows Section 23 canonical test: money lent must not reduce remaining income', () => {
    const accounts = [{ id: 'acc-bank', opening_balance: 10000 }];
    const transactions = [
      { amount: 30000, type: 'income' as const, account_id: 'acc-bank', to_account_id: null },
      { amount: 10000, type: 'consumption_expense' as const, account_id: 'acc-bank', to_account_id: null },
      { amount: 2000, type: 'gift_contribution' as const, account_id: 'acc-bank', to_account_id: null },
      { amount: 3000, type: 'money_lent' as const, account_id: 'acc-bank', to_account_id: null },
    ];

    const summary = calculateMonthlySummary(accounts, transactions);

    expect(summary.totalIncome).toBe(30000);
    expect(summary.totalConsumptionSpending).toBe(12000);
    expect(summary.monthlyRemainingIncome).toBe(18000);
    expect(summary.outstandingReceivables).toBe(3000);
    expect(summary.closingAccountBalance).toBe(25000);
  });

  it('keeps combined account balance invariant on internal transfers and savings transfers', () => {
    const accounts = [
      { id: 'acc-cash', opening_balance: 5000 },
      { id: 'acc-bank', opening_balance: 20000 },
      { id: 'acc-savings', opening_balance: 15000 },
    ];
    const transactions = [
      {
        amount: 3000,
        type: 'internal_transfer' as const,
        account_id: 'acc-cash',
        to_account_id: 'acc-bank',
      },
      {
        amount: 5000,
        type: 'savings_transfer' as const,
        account_id: 'acc-bank',
        to_account_id: 'acc-savings',
      },
    ];

    const summary = calculateMonthlySummary(accounts, transactions);

    expect(summary.totalOpeningBalance).toBe(40000);
    expect(summary.closingAccountBalance).toBe(40000);
    expect(summary.totalIncome).toBe(0);
    expect(summary.totalConsumptionSpending).toBe(0);
    expect(summary.internalTransfers).toBe(8000);
  });

  it('reduces outstanding receivables when money is returned and adjusts expense on refund', () => {
    const accounts = [{ id: 'acc-bank', opening_balance: 10000 }];
    const transactions = [
      { amount: 5000, type: 'money_lent' as const, account_id: 'acc-bank', to_account_id: null },
      { amount: 2000, type: 'money_returned' as const, account_id: 'acc-bank', to_account_id: null },
      { amount: 1500, type: 'consumption_expense' as const, account_id: 'acc-bank', to_account_id: null },
      { amount: 500, type: 'refund' as const, account_id: 'acc-bank', to_account_id: null },
    ];

    const summary = calculateMonthlySummary(accounts, transactions);

    expect(summary.outstandingReceivables).toBe(3000);
    expect(summary.totalConsumptionSpending).toBe(1000);
    expect(summary.closingAccountBalance).toBe(6000);
  });
});

describe('calculateAccountBalance', () => {
  it('computes per-account balances accurately across transfers', () => {
    const cash = { id: 'acc-cash', opening_balance: 5000 };
    const bank = { id: 'acc-bank', opening_balance: 10000 };
    const transactions = [
      { amount: 2000, type: 'internal_transfer' as const, account_id: 'acc-cash', to_account_id: 'acc-bank' },
      { amount: 500, type: 'consumption_expense' as const, account_id: 'acc-cash', to_account_id: null },
      { amount: 12000, type: 'income' as const, account_id: 'acc-bank', to_account_id: null },
    ];

    expect(calculateAccountBalance(cash, transactions)).toBe(2500);
    expect(calculateAccountBalance(bank, transactions)).toBe(24000);
  });
});

describe('calculateDashboardPosition', () => {
  it('prevents double-counting on credit card purchases and bill payments and respects month boundaries', () => {
    const accounts = [
      { id: 'bank', type: 'bank' as const, opening_balance: 30000 },
      { id: 'card', type: 'credit_card' as const, opening_balance: 0 },
    ];
    const categories = [
      { id: 'cat-food', name: 'Food', color: '#EF4444' },
      { id: 'cat-transport', name: 'Transport', color: '#2563EB' },
    ];
    const transactions = [
      // Prior month (2026-11)
      {
        amount: 5000,
        type: 'income' as const,
        account_id: 'bank',
        to_account_id: null,
        category_id: null,
        transaction_date: '2026-11-30',
      },
      // Target month (2026-12): Food ₹2,000 on credit card
      {
        amount: 2000,
        type: 'consumption_expense' as const,
        account_id: 'card',
        to_account_id: null,
        category_id: 'cat-food',
        transaction_date: '2026-12-02',
      },
      // Target month (2026-12): Transport ₹500 from bank
      {
        amount: 500,
        type: 'consumption_expense' as const,
        account_id: 'bank',
        to_account_id: null,
        category_id: 'cat-transport',
        transaction_date: '2026-12-05',
      },
      // Target month (2026-12): Partial card bill payment ₹1,200 from bank to card
      {
        amount: 1200,
        type: 'internal_transfer' as const,
        account_id: 'bank',
        to_account_id: 'card',
        category_id: null,
        transaction_date: '2026-12-07',
      },
      // Next month (2027-01): must be excluded from 2026-12
      {
        amount: 10000,
        type: 'income' as const,
        account_id: 'bank',
        to_account_id: null,
        category_id: null,
        transaction_date: '2027-01-01',
      },
    ];

    const pos = calculateDashboardPosition(accounts, transactions, categories, '2026-12');

    // Prior month carry-forward opening balance = 30000 + 5000 = 35000
    expect(pos.totalOpeningBalance).toBe(35000);
    // Consumption spending = 2000 (card) + 500 (bank) = 2500 (bill payment 1200 NOT double-counted)
    expect(pos.totalConsumptionSpending).toBe(2500);
    // Bank liquid balance = 35000 - 500 - 1200 = 33300
    expect(pos.liquidAvailableMoney).toBe(33300);
    // Credit card remaining due = 2000 - 1200 = 800
    expect(pos.creditCardLiability).toBe(800);
    // Closing net balance = 33300 - 800 = 32500
    expect(pos.closingAccountBalance).toBe(32500);
    // Top categories ranked highest to lowest
    expect(pos.topCategories[0].categoryName).toBe('Food');
    expect(pos.topCategories[0].amount).toBe(2000);
    expect(pos.topCategories[1].categoryName).toBe('Transport');
  });
});

describe('sortCategoriesByFrequency', () => {
  it('places frequently used categories ahead of unused categories', () => {
    const base = {
      user_id: null,
      parent_id: null,
      kind: 'expense' as const,
      icon: 'tag',
      color: '#EF4444',
      is_system: true,
      created_at: '',
      updated_at: '',
    };
    const categories: Category[] = [
      { ...base, id: 'c1', name: 'Food', slug: 'food', sort_order: 1 },
      { ...base, id: 'c2', name: 'Transport', slug: 'transport', sort_order: 2 },
      { ...base, id: 'c3', name: 'Bills', slug: 'bills', sort_order: 3 },
    ];
    const txs = [
      { category_id: 'c3', subcategory_id: null },
      { category_id: 'c3', subcategory_id: null },
      { category_id: 'c2', subcategory_id: null },
    ];

    const sorted = sortCategoriesByFrequency(categories, txs);
    expect(sorted.map((c) => c.id)).toEqual(['c3', 'c2', 'c1']);
  });
});
