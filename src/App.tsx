import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BarChart3, Users } from 'lucide-react';
import { I18nProvider } from '@/i18n';
import { AuthProvider } from '@/context/AuthContext';
import { FinanceProvider } from '@/context/FinanceContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { WelcomePage } from '@/pages/WelcomePage';
import { AuthPage } from '@/pages/AuthPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { HomePage } from '@/pages/HomePage';
import { HistoryPage } from '@/pages/HistoryPage';
import { AccountsPage } from '@/pages/AccountsPage';
import { CategoriesPage } from '@/pages/CategoriesPage';
import { SectionStatusPage } from '@/pages/SectionStatusPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { PrivacyPolicyPage, TermsPage } from '@/pages/LegalPages';

export function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<WelcomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Onboarding route (authenticated, onboarding incomplete) */}
            <Route element={<ProtectedRoute requireOnboarding={false} />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
            </Route>

            {/* Authenticated application shell */}
            <Route element={<ProtectedRoute requireOnboarding />}>
              <Route
                path="/app"
                element={
                  <FinanceProvider>
                    <AppShell />
                  </FinanceProvider>
                }
              >
                <Route index element={<HomePage />} />
                <Route path="history" element={<HistoryPage />} />
                <Route path="accounts" element={<AccountsPage />} />
                <Route path="categories" element={<CategoriesPage />} />
                <Route
                  path="reports"
                  element={
                    <SectionStatusPage
                      title="Reports & Analytics"
                      phaseLabel="Phase 4"
                      icon={BarChart3}
                      description="Real-data monthly reports, Income vs Expense charts, and 'Where Did My Money Go?' rankings are scheduled in Phase 4."
                      plannedItems={[
                        'This month, last month, 3 months, and custom date filters',
                        'Income vs Expense & monthly trend visualizations',
                        'Where Did My Money Go? ranked category breakdown',
                        'PDF and Excel exports (Money Ride Plus in Phase 5)',
                      ]}
                    />
                  }
                />
                <Route
                  path="people"
                  element={
                    <SectionStatusPage
                      title="People & Lending"
                      phaseLabel="Phase 3"
                      icon={Users}
                      description="Dedicated People ledger for money lent, partial repayments, and outstanding balances is scheduled in Phase 3."
                      plannedItems={[
                        'Add Father, Mother, Brother, Friends, and Relatives',
                        'Track Total Lent, Total Returned, and Outstanding = Lent - Returned',
                        'Record partial or full repayments without inflating expenses',
                        'Internal transfers between own accounts',
                      ]}
                    />
                  }
                />
                <Route path="profile" element={<ProfilePage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </I18nProvider>
  );
}

export default App;
