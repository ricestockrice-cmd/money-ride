import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '@/i18n';
import { AuthProvider } from '@/context/AuthContext';
import { FinanceProvider } from '@/context/FinanceContext';
import { HistoryPage } from '../HistoryPage';

describe('HistoryPage', () => {
  it('renders filters and opens Quick Add modal cleanly when empty', () => {
    render(
      <I18nProvider>
        <AuthProvider>
          <FinanceProvider>
            <MemoryRouter>
              <HistoryPage />
            </MemoryRouter>
          </FinanceProvider>
        </AuthProvider>
      </I18nProvider>,
    );

    expect(screen.getByText('Transaction History')).toBeInTheDocument();
    expect(screen.getByText('No matching transactions')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add Transaction/i }));
    expect(screen.getByText('Quick Add Transaction')).toBeInTheDocument();
    expect(screen.getByText('Add Expense')).toBeInTheDocument();
    expect(screen.getByText('Add Income')).toBeInTheDocument();
    expect(screen.getByText('Send / Lend Money')).toBeInTheDocument();
  });
});
