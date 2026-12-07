import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { I18nProvider } from '@/i18n';
import { AuthProvider } from '@/context/AuthContext';
import { AuthPage } from '../AuthPage';

describe('AuthPage', () => {
  it('switches between login, signup, and password reset views', () => {
    render(
      <I18nProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/auth?mode=login']}>
            <AuthPage />
          </MemoryRouter>
        </AuthProvider>
      </I18nProvider>,
    );

    expect(screen.getByText('Welcome back')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Forgot password\?/i }));
    expect(screen.getByText('Reset your password')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Back to Login/i }));
    fireEvent.click(screen.getByRole('button', { name: /Get Started/i }));
    expect(screen.getByText('Create your free account')).toBeInTheDocument();
  });
});
