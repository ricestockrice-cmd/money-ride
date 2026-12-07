import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useI18n } from '@/i18n';
import { useAuth } from '@/context/AuthContext';
import { profileSchema } from '@/lib/validation';
import type {
  Gender,
  Occupation,
  SupportedCurrency,
  SupportedLanguage,
} from '@/types/database';

export function OnboardingPage() {
  const { t, setLanguage } = useI18n();
  const { profile, user, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(
    profile?.full_name || (user?.user_metadata?.full_name as string) || '',
  );
  const [occupation, setOccupation] = useState<Occupation>(
    profile?.occupation ?? 'salaried',
  );
  const [monthlyIncome, setMonthlyIncome] = useState(
    profile?.monthly_income ? String(profile.monthly_income) : '',
  );
  const [preferredCurrency, setPreferredCurrency] = useState<SupportedCurrency>(
    profile?.preferred_currency ?? 'INR',
  );
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(
    profile?.preferred_language ?? 'en',
  );

  // Explicit permission before collecting optional details
  const [optionalConsent, setOptionalConsent] = useState(
    profile?.optional_data_consent ?? false,
  );
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '');
  const [gender, setGender] = useState<Gender | ''>(profile?.gender ?? '');
  const [mobileNumber, setMobileNumber] = useState(profile?.mobile_number ?? '');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const parsedIncome = monthlyIncome.trim() === '' ? 0 : Number(monthlyIncome);
    const parsedAge =
      optionalConsent && age.trim() !== '' ? Number(age.trim()) : null;
    const parsedGender = optionalConsent && gender !== '' ? gender : null;
    const parsedMobile =
      optionalConsent && mobileNumber.trim() !== '' ? mobileNumber.trim() : null;

    const validated = profileSchema.safeParse({
      full_name: fullName,
      occupation,
      monthly_income: parsedIncome,
      preferred_currency: preferredCurrency,
      preferred_language: preferredLanguage,
      optional_data_consent: optionalConsent,
      age: parsedAge,
      gender: parsedGender,
      mobile_number: parsedMobile,
    });

    if (!validated.success) {
      const errors: Record<string, string> = {};
      validated.error.issues.forEach((issue) => {
        if (issue.path[0]) errors[String(issue.path[0])] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    const { error } = await updateProfile({
      ...validated.data,
      onboarding_completed: true,
    });
    setSaving(false);

    if (error) {
      setFormError(error);
      return;
    }

    navigate('/app', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          <Logo size="md" />
          <Button variant="ghost" size="sm" onClick={signOut}>
            {t.auth.logout}
          </Button>
        </div>

        <Card padding="lg">
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.onboarding.title}</h1>
          <p className="mt-1 text-sm text-[#64748B]">{t.onboarding.subtitle}</p>

          {formError && (
            <Alert variant="error" className="mt-5">
              {formError}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <Input
              label={t.onboarding.fullName}
              name="full_name"
              placeholder="e.g. Priya Nayak"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={fieldErrors.full_name}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={t.onboarding.occupation}
                name="occupation"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value as Occupation)}
                error={fieldErrors.occupation}
                options={[
                  { value: 'salaried', label: t.onboarding.occupations.salaried },
                  { value: 'self_employed', label: t.onboarding.occupations.self_employed },
                  { value: 'business_owner', label: t.onboarding.occupations.business_owner },
                  { value: 'student', label: t.onboarding.occupations.student },
                  { value: 'freelancer', label: t.onboarding.occupations.freelancer },
                  { value: 'other', label: t.onboarding.occupations.other },
                ]}
              />

              <Input
                label={t.onboarding.monthlyIncome}
                name="monthly_income"
                type="number"
                min="0"
                step="100"
                placeholder="e.g. 30000"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                error={fieldErrors.monthly_income}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={t.onboarding.preferredCurrency}
                name="preferred_currency"
                value={preferredCurrency}
                onChange={(e) =>
                  setPreferredCurrency(e.target.value as SupportedCurrency)
                }
                options={[
                  { value: 'INR', label: 'INR (₹) — Indian Rupee' },
                  { value: 'USD', label: 'USD ($) — US Dollar' },
                  { value: 'EUR', label: 'EUR (€) — Euro' },
                  { value: 'GBP', label: 'GBP (£) — British Pound' },
                ]}
              />

              <Select
                label={t.onboarding.preferredLanguage}
                name="preferred_language"
                value={preferredLanguage}
                onChange={(e) => {
                  const lang = e.target.value as SupportedLanguage;
                  setPreferredLanguage(lang);
                  setLanguage(lang);
                }}
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'hi', label: 'हिन्दी (Hindi — Beta)' },
                  { value: 'or', label: 'ଓଡ଼ିଆ (Odia — Beta)' },
                ]}
              />
            </div>

            {/* Explicit Consent Gate for Optional Personal Data */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A]">
                    {t.onboarding.optionalConsentTitle}
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                    {t.onboarding.optionalConsentText}
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-sm text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={optionalConsent}
                  onChange={(e) => setOptionalConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-[#16A34A] focus:ring-[#16A34A]"
                />
                <span className="text-xs font-medium leading-relaxed">
                  {t.onboarding.optionalConsentCheckbox}
                </span>
              </label>

              {fieldErrors.optional_data_consent && (
                <p className="text-xs font-medium text-[#EF4444]">
                  {fieldErrors.optional_data_consent}
                </p>
              )}

              {optionalConsent && (
                <div className="grid gap-4 pt-2 sm:grid-cols-3">
                  <Input
                    label={t.onboarding.age}
                    name="age"
                    type="number"
                    min="13"
                    max="120"
                    placeholder="e.g. 26"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    error={fieldErrors.age}
                  />
                  <Select
                    label={t.onboarding.gender}
                    name="gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender | '')}
                    options={[
                      { value: '', label: 'Select (optional)' },
                      { value: 'male', label: t.onboarding.genders.male },
                      { value: 'female', label: t.onboarding.genders.female },
                      { value: 'non_binary', label: t.onboarding.genders.non_binary },
                      { value: 'prefer_not_to_say', label: t.onboarding.genders.prefer_not_to_say },
                    ]}
                  />
                  <Input
                    label={t.onboarding.mobileNumber}
                    name="mobile_number"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    error={fieldErrors.mobile_number}
                  />
                </div>
              )}
            </div>

            <Button type="submit" fullWidth size="lg" loading={saving}>
              {t.onboarding.saveAndContinue}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
