import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '@/i18n';
import { AuthProvider } from '@/context/AuthContext';
import { WelcomePage } from '../WelcomePage';

describe('WelcomePage', () => {
  it('renders required headline, subheading, tagline, and primary CTAs', () => {
    render(
      <I18nProvider>
        <AuthProvider>
          <MemoryRouter>
            <WelcomePage />
          </MemoryRouter>
        </AuthProvider>
      </I18nProvider>,
    );

    expect(screen.getByText('Take Control of Your Money.')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Track your income, manage your expenses and understand where your money goes.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Your Money. Your Journey. Your Control.')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Get Started/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /Login/i }).length).toBeGreaterThan(0);
  });
});
