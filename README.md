# MONEY RIDE

**Your Money. Your Journey. Your Control.**

A mobile-first personal money diary and financial tracker built for Indian users (`INR ₹`, `DD-MM-YYYY`, `Asia/Kolkata`, English with Hindi & Odia i18n scaffolding).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Recharts, Zod, React Router
- **Backend:** Supabase Authentication, Supabase PostgreSQL, Row Level Security (RLS)
- **Testing:** Vitest + React Testing Library

## Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_APP_NAME=MONEY RIDE
VITE_APP_URL=http://localhost:5173
VITE_DEFAULT_TIMEZONE=Asia/Kolkata
VITE_DEFAULT_CURRENCY=INR
VITE_ENABLE_GOOGLE_AUTH=false
```

> Never put `SUPABASE_SERVICE_ROLE_KEY` or payment secrets in `VITE_*` variables.

## Database Migrations

Run the SQL migrations in `supabase/migrations/` in order (`0001` through `0005`) via the Supabase SQL Editor or Supabase CLI (`supabase db push`):

1. `0001_foundation_profiles_and_settings.sql`
2. `0002_core_finance_accounts_categories_transactions.sql`
3. `0003_lending_planning_and_subscriptions.sql`
4. `0004_rls_policies.sql`
5. `0005_seed_categories_and_plans.sql`

## Running Locally

```bash
npm install
npm run dev
```

## Verification Commands

```bash
npm test
npm run build
npm run lint
```
