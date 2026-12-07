import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
});

export const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(100, 'Full name is too long.'),
    email: z.string().trim().email('Please enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(72, 'Password cannot exceed 72 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const resetPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

export const profileSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, 'Please enter your full name.')
      .max(100, 'Full name is too long.'),
    occupation: z.enum([
      'salaried',
      'self_employed',
      'business_owner',
      'student',
      'freelancer',
      'other',
    ]),
    monthly_income: z
      .number({ invalid_type_error: 'Please enter a valid amount.' })
      .min(0, 'Monthly income cannot be negative.')
      .max(1000000000, 'Amount is too large.'),
    preferred_currency: z.enum(['INR', 'USD', 'EUR', 'GBP']),
    preferred_language: z.enum(['en', 'hi', 'or']),
    optional_data_consent: z.boolean(),
    age: z
      .number()
      .int('Age must be a whole number.')
      .min(13, 'Age must be at least 13.')
      .max(120, 'Please enter a valid age.')
      .nullable(),
    gender: z
      .enum(['male', 'female', 'non_binary', 'prefer_not_to_say'])
      .nullable(),
    mobile_number: z
      .string()
      .trim()
      .refine(
        (val) => val === '' || /^[0-9+\-\s]{7,20}$/.test(val),
        'Please enter a valid mobile number.',
      )
      .nullable(),
  })
  .refine(
    (data) => {
      if (data.optional_data_consent) return true;
      return data.age === null && data.gender === null && (!data.mobile_number || data.mobile_number === '');
    },
    {
      message: 'Please grant optional-data consent before saving age, gender, or mobile number.',
      path: ['optional_data_consent'],
    },
  );

export const accountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Account name is required.')
    .max(80, 'Account name must be under 80 characters.'),
  type: z.enum(['cash', 'bank', 'upi', 'savings', 'credit_card']),
  opening_balance: z.number({ invalid_type_error: 'Enter a valid opening balance.' }),
  credit_limit: z
    .number({ invalid_type_error: 'Enter a valid credit limit.' })
    .min(0, 'Credit limit cannot be negative.')
    .nullable(),
});

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required.')
    .max(60, 'Category name must be under 60 characters.'),
  kind: z.enum(['expense', 'income']),
  parent_id: z.string().uuid().nullable(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Select a valid color.'),
});

export const transactionSchema = z
  .object({
    amount: z
      .number({ invalid_type_error: 'Enter a valid amount.' })
      .positive('Amount must be greater than zero.')
      .max(1000000000, 'Amount is too large.'),
    type: z.enum([
      'income',
      'consumption_expense',
      'gift_contribution',
      'money_lent',
      'money_returned',
      'money_borrowed',
      'loan_principal_repayment',
      'loan_interest',
      'internal_transfer',
      'savings_transfer',
      'investment_purchase',
      'refund',
    ]),
    account_id: z.string().min(1, 'Please select an account.'),
    to_account_id: z.string().nullable(),
    category_id: z.string().nullable(),
    subcategory_id: z.string().nullable(),
    person_id: z.string().nullable(),
    payment_method: z.enum([
      'cash',
      'upi',
      'bank',
      'debit_card',
      'credit_card',
      'other',
    ]),
    transaction_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid date.'),
    note: z.string().trim().max(300, 'Note must be under 300 characters.').nullable(),
  })
  .refine(
    (data) => {
      if (data.type !== 'internal_transfer' && data.type !== 'savings_transfer') {
        return true;
      }
      return Boolean(data.to_account_id && data.to_account_id !== data.account_id);
    },
    {
      message: 'Select a different destination account for the transfer.',
      path: ['to_account_id'],
    },
  );
