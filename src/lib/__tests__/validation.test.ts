import { describe, expect, it } from 'vitest';
import {
  accountSchema,
  profileSchema,
  signupSchema,
  transactionSchema,
} from '../validation';

describe('profileSchema', () => {
  it('rejects optional age/gender/mobile when optional_data_consent is false', () => {
    const result = profileSchema.safeParse({
      full_name: 'Aarav Patel',
      occupation: 'salaried',
      monthly_income: 45000,
      preferred_currency: 'INR',
      preferred_language: 'en',
      optional_data_consent: false,
      age: 28,
      gender: null,
      mobile_number: null,
    });

    expect(result.success).toBe(false);
  });

  it('accepts optional fields when optional_data_consent is true', () => {
    const result = profileSchema.safeParse({
      full_name: 'Aarav Patel',
      occupation: 'salaried',
      monthly_income: 45000,
      preferred_currency: 'INR',
      preferred_language: 'en',
      optional_data_consent: true,
      age: 28,
      gender: 'male',
      mobile_number: '+91 9876543210',
    });

    expect(result.success).toBe(true);
  });
});

describe('signupSchema', () => {
  it('requires matching passwords of at least 8 characters', () => {
    const mismatch = signupSchema.safeParse({
      fullName: 'Priya',
      email: 'priya@example.com',
      password: 'password123',
      confirmPassword: 'password456',
    });
    expect(mismatch.success).toBe(false);

    const valid = signupSchema.safeParse({
      fullName: 'Priya',
      email: 'priya@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(valid.success).toBe(true);
  });
});

describe('accountSchema & transactionSchema', () => {
  it('validates internal transfer must target a different destination account', () => {
    const sameAccount = transactionSchema.safeParse({
      amount: 1000,
      type: 'internal_transfer',
      account_id: 'acc-1',
      to_account_id: 'acc-1',
      category_id: null,
      subcategory_id: null,
      person_id: null,
      payment_method: 'bank',
      transaction_date: '2026-12-07',
      note: null,
    });
    expect(sameAccount.success).toBe(false);

    const validTransfer = transactionSchema.safeParse({
      amount: 1000,
      type: 'internal_transfer',
      account_id: 'acc-1',
      to_account_id: 'acc-2',
      category_id: null,
      subcategory_id: null,
      person_id: null,
      payment_method: 'bank',
      transaction_date: '2026-12-07',
      note: 'Card bill',
    });
    expect(validTransfer.success).toBe(true);
  });

  it('rejects negative credit limit on accounts', () => {
    const badAcc = accountSchema.safeParse({
      name: 'HDFC Card',
      type: 'credit_card',
      opening_balance: 0,
      credit_limit: -100,
    });
    expect(badAcc.success).toBe(false);
  });
});
