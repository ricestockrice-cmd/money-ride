import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDateDDMMYYYY } from '../format';

describe('formatCurrency', () => {
  it('formats INR using Indian lakh/crore grouping', () => {
    expect(formatCurrency(125000, 'INR')).toBe('₹1,25,000');
    expect(formatCurrency(30000, 'INR')).toBe('₹30,000');
  });
});

describe('formatDateDDMMYYYY', () => {
  it('formats ISO YYYY-MM-DD strings into DD-MM-YYYY', () => {
    expect(formatDateDDMMYYYY('2026-12-07')).toBe('07-12-2026');
  });
});
