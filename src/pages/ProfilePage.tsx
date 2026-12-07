import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Download, LogOut, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/i18n';
import { profileSchema } from '@/lib/validation';
import type {
  Gender,
  Occupation,
  SupportedCurrency,
  SupportedLanguage,
} from '@/types/database';

export function ProfilePage() {
  const { user, profile, settings, updateProfile, updateSettings, signOut } = useAuth();
  const { t, setLanguage } = useI18n();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [occupation, setOccupation] = useState<Occupation>(
    profile?.occupation ?? 'salaried',
  );
  const [monthlyIncome, setMonthlyIncome] = useState(
    String(profile?.monthly_income ?? 0),
  );
  const [preferredCurrency, setPreferredCurrency] = useState<SupportedCurrency>(
    profile?.preferred_currency ?? 'INR',
  );
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(
    profile?.preferred_language ?? 'en',
  );
  const [optionalConsent, setOptionalConsent] = useState(
    profile?.optional_data_consent ?? false,
  );
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '');
  const [gender, setGender] = useState<Gender | ''>(profile?.gender ?? '');
  const [mobileNumber, setMobileNumber] = useState(profile?.mobile_number ?? '');

  const [timezone, setTimezone] = useState(settings?.timezone ?? 'Asia/Kolkata');
  const [dateFormat, setDateFormat] = useState<'DD-MM-YYYY' | 'YYYY-MM-DD' | 'MM-DD-YYYY'>(
    settings?.date_format ?? 'DD-MM-YYYY',
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setStatusError(null);
    setStatusSuccess(null);

    const parsedIncome = monthlyIncome.trim() === '' ? 0 : Number(monthlyIncome);
    const parsedAge = optionalConsent && age.trim() !== '' ? Number(age.trim()) : null;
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
    const [profileRes, settingsRes] = await Promise.all([
      updateProfile(validated.data),
      updateSettings({ timezone, date_format: dateFormat }),
    ]);
    setSaving(false);

    if (profileRes.error || settingsRes.error) {
      setStatusError(profileRes.error ?? settingsRes.error ?? 'Failed to save changes.');
      return;
    }

    setStatusSuccess(t.profile.savedSuccess);
  };

  const handleExportProfile = () => {
    const payload = {
      exported_at: new Date().toISOString(),
      email: user?.email ?? null,
      profile,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'money-ride-profile-export.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">{t.profile.title}</h2>
        <p className="mt-1 text-sm text-[#64748B]">{t.profile.subtitle}</p>
      </div>

      {statusError && <Alert variant="error">{statusError}</Alert>}
      {statusSuccess && <Alert variant="success">{statusSuccess}</Alert>}

      <form onSubmit={handleSave} className="space-y-6" noValidate>
        <Card className="space-y-4">
          <h3 className="text-base font-bold text-[#0F172A]">
            {t.profile.personalInfo}
          </h3>

          <Input
            label="Email"
            value={user?.email ?? ''}
            disabled
            helperText="Managed via authentication."
          />

          <Input
            label={t.onboarding.fullName}
            name="full_name"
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
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(e.target.value)}
              error={fieldErrors.monthly_income}
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={optionalConsent}
                onChange={(e) => setOptionalConsent(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#16A34A] focus:ring-[#16A34A]"
              />
              <span className="text-xs font-medium text-[#0F172A]">
                {t.onboarding.optionalConsentCheckbox}
              </span>
            </label>

            {optionalConsent && (
              <div className="grid gap-4 pt-2 sm:grid-cols-3">
                <Input
                  label={t.onboarding.age}
                  name="age"
                  type="number"
                  min="13"
                  max="120"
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
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  error={fieldErrors.mobile_number}
                />
              </div>
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-base font-bold text-[#0F172A]">
            {t.profile.preferences}
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label={t.onboarding.preferredCurrency}
              value={preferredCurrency}
              onChange={(e) =>
                setPreferredCurrency(e.target.value as SupportedCurrency)
              }
              options={[
                { value: 'INR', label: 'INR (₹)' },
                { value: 'USD', label: 'USD ($)' },
                { value: 'EUR', label: 'EUR (€)' },
                { value: 'GBP', label: 'GBP (£)' },
              ]}
            />
            <Select
              label={t.onboarding.preferredLanguage}
              value={preferredLanguage}
              onChange={(e) => {
                const lang = e.target.value as SupportedLanguage;
                setPreferredLanguage(lang);
                setLanguage(lang);
              }}
              options={[
                { value: 'en', label: 'English' },
                { value: 'hi', label: 'हिन्दी (Hindi)' },
                { value: 'or', label: 'ଓଡ଼ିଆ (Odia)' },
              ]}
            />
            <Select
              label="Timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              options={[
                { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)' },
                { value: 'UTC', label: 'UTC' },
              ]}
            />
            <Select
              label="Date format"
              value={dateFormat}
              onChange={(e) =>
                setDateFormat(
                  e.target.value as 'DD-MM-YYYY' | 'YYYY-MM-DD' | 'MM-DD-YYYY',
                )
              }
              options={[
                { value: 'DD-MM-YYYY', label: 'DD-MM-YYYY (India)' },
                { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
                { value: 'MM-DD-YYYY', label: 'MM-DD-YYYY' },
              ]}
            />
          </div>

          <div className="pt-2">
            <Button type="submit" loading={saving}>
              {t.profile.saveChanges}
            </Button>
          </div>
        </Card>
      </form>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
          <h3 className="text-base font-bold text-[#0F172A]">
            {t.profile.privacyControls}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExportProfile}
          >
            {t.profile.exportData}
          </Button>
          <Button
            type="button"
            variant="outline"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={signOut}
          >
            {t.auth.logout}
          </Button>
        </div>

        <div className="flex items-center gap-4 pt-2 text-xs text-[#64748B]">
          <Link to="/privacy" className="underline hover:text-[#0F172A]">
            {t.nav.privacy}
          </Link>
          <Link to="/terms" className="underline hover:text-[#0F172A]">
            {t.nav.terms}
          </Link>
        </div>
      </Card>
    </div>
  );
}
