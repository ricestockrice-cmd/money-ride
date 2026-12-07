import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Card } from '@/components/ui/Card';

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <Logo size="sm" />
        </div>

        <Card padding="lg" className="space-y-4">
          <h1 className="text-2xl font-bold text-[#0F172A]">Privacy Policy</h1>
          <p className="text-xs text-[#64748B]">Effective Date: December 2026</p>

          <section className="space-y-2 text-sm leading-relaxed text-[#0F172A]">
            <h2 className="font-bold">1. Our Privacy Commitment</h2>
            <p className="text-[#64748B]">
              MONEY RIDE is built to help you manage your personal finances privately. We
              never sell your personal financial data, and we never send transaction
              amounts, notes, or account balances to advertising platforms.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#0F172A]">
            <h2 className="font-bold">2. Data Collection & Consent</h2>
            <p className="text-[#64748B]">
              We collect your email address for authentication and the financial records
              you choose to enter. Optional profile attributes (age, gender, mobile
              number) are collected only with your explicit consent and can be modified or
              removed at any time from Profile & Settings.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#0F172A]">
            <h2 className="font-bold">3. Security & Isolation</h2>
            <p className="text-[#64748B]">
              All records are protected by Supabase Row Level Security (RLS), ensuring
              authenticated users can only read and modify their own financial data.
            </p>
          </section>
        </Card>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <Logo size="sm" />
        </div>

        <Card padding="lg" className="space-y-4">
          <h1 className="text-2xl font-bold text-[#0F172A]">Terms & Conditions</h1>
          <p className="text-xs text-[#64748B]">Effective Date: December 2026</p>

          <section className="space-y-2 text-sm leading-relaxed text-[#0F172A]">
            <h2 className="font-bold">1. Personal Finance Tracking</h2>
            <p className="text-[#64748B]">
              MONEY RIDE provides personal money diary and budgeting tools for
              informational purposes. It does not constitute tax, legal, or investment
              advice.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#0F172A]">
            <h2 className="font-bold">2. Ownership of Your Records</h2>
            <p className="text-[#64748B]">
              You retain full ownership of your financial entries. Even if a paid Money
              Ride Plus subscription expires, you will never be locked out of viewing
              your existing financial records.
            </p>
          </section>
        </Card>
      </div>
    </div>
  );
}
