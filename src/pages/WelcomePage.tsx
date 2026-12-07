import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Lock,
  ShieldCheck,
  Users,
  Wallet,
  PieChart,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { useI18n } from '@/i18n';
import { useAuth } from '@/context/AuthContext';

export function WelcomePage() {
  const { t } = useI18n();
  const { isConfigured } = useAuth();

  const featureIcons = [Wallet, Users, PieChart];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Header */}
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-sm sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Logo size="md" />
          <div className="flex items-center gap-2.5">
            <Link to="/auth?mode=login">
              <Button variant="ghost" size="sm">
                {t.welcome.login}
              </Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button variant="primary" size="sm">
                {t.welcome.getStarted}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {!isConfigured && (
          <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
            <Alert variant="warning" title="Supabase environment variables required">
              Copy <code>.env.example</code> to <code>.env</code> and add{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to enable
              authentication and database storage.
            </Alert>
          </div>
        )}

        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#16A34A]/20 bg-[#16A34A]/10 px-3.5 py-1 text-xs font-semibold text-[#15803D]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.brand.tagline}
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-6xl">
              {t.welcome.headline}
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#64748B] sm:text-lg">
              {t.welcome.subheading}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/auth?mode=signup" className="w-full sm:w-auto">
                <Button size="lg" fullWidth className="sm:min-w-48">
                  {t.welcome.getStarted}
                  <ArrowRight className="ml-1 inline h-4 w-4" />
                </Button>
              </Link>
              <Link to="/auth?mode=login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" fullWidth className="sm:min-w-40">
                  {t.welcome.login}
                </Button>
              </Link>
            </div>

            <p className="mt-5 inline-flex items-center gap-1.5 text-xs text-[#64748B]">
              <Lock className="h-3.5 w-3.5 text-[#16A34A]" />
              {t.welcome.privacyNote}
            </p>
          </div>

          {/* Core Pillars */}
          <div className="mt-14 grid gap-5 sm:grid-cols-3">
            {t.welcome.features.map((feature, idx) => {
              const Icon = featureIcons[idx] ?? Wallet;
              return (
                <Card key={feature.title} hoverable className="flex flex-col gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-bold text-[#0F172A]">{feature.title}</h2>
                  <p className="text-sm leading-relaxed text-[#64748B]">
                    {feature.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#64748B] sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} MONEY RIDE. Built for India (INR ₹).</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-[#0F172A]">
              {t.nav.privacy}
            </Link>
            <Link to="/terms" className="hover:text-[#0F172A]">
              {t.nav.terms}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
