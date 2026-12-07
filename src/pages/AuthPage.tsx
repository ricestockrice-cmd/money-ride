import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useI18n } from '@/i18n';
import { useAuth } from '@/context/AuthContext';
import { isGoogleAuthEnabled } from '@/lib/supabase';
import {
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from '@/lib/validation';

type AuthMode = 'login' | 'signup' | 'reset' | 'verify-notice' | 'update-password';

export function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useI18n();
  const {
    user,
    isConfigured,
    isPasswordRecovery,
    signIn,
    signUp,
    signInWithGoogle,
    sendPasswordReset,
    updatePassword,
    resendVerificationEmail,
  } = useAuth();

  const initialMode = (searchParams.get('mode') as AuthMode) || 'login';
  const [mode, setMode] = useState<AuthMode>(
    isPasswordRecovery ? 'update-password' : initialMode,
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isPasswordRecovery) {
      setMode('update-password');
    } else {
      const paramMode = searchParams.get('mode') as AuthMode | null;
      if (paramMode && ['login', 'signup', 'reset', 'update-password'].includes(paramMode)) {
        setMode(paramMode);
      }
    }
  }, [isPasswordRecovery, searchParams]);

  useEffect(() => {
    if (user && !isPasswordRecovery && mode !== 'update-password') {
      navigate('/app', { replace: true });
    }
  }, [user, isPasswordRecovery, mode, navigate]);

  const switchMode = (nextMode: AuthMode) => {
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);
    setMode(nextMode);
    if (nextMode !== 'verify-notice') {
      setSearchParams({ mode: nextMode });
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        if (issue.path[0]) errors[String(issue.path[0])] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    const { error } = await signIn(parsed.data.email, parsed.data.password);
    setSubmitting(false);

    if (error) {
      setFormError(error);
    } else {
      navigate('/app', { replace: true });
    }
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const parsed = signupSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        if (issue.path[0]) errors[String(issue.path[0])] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    const { error, requiresEmailVerification } = await signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      fullName: parsed.data.fullName,
    });
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    if (requiresEmailVerification) {
      setMode('verify-notice');
    } else {
      navigate('/onboarding', { replace: true });
    }
  };

  const handlePasswordReset = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);

    const parsed = resetPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldErrors({ email: parsed.error.issues[0]?.message ?? 'Invalid email' });
      return;
    }

    setSubmitting(true);
    const { error } = await sendPasswordReset(parsed.data.email);
    setSubmitting(false);

    if (error) {
      setFormError(error);
    } else {
      setFormSuccess(t.auth.resetSent);
    }
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);

    if (newPassword.length < 8) {
      setFieldErrors({ newPassword: 'Password must be at least 8 characters.' });
      return;
    }

    setSubmitting(true);
    const { error } = await updatePassword(newPassword);
    setSubmitting(false);

    if (error) {
      setFormError(error);
    } else {
      navigate('/app', { replace: true });
    }
  };

  const handleResendVerification = async () => {
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);
    const { error } = await resendVerificationEmail(email);
    setSubmitting(false);
    if (error) {
      setFormError(error);
    } else {
      setFormSuccess(t.auth.verificationSent);
    }
  };

  const handleGoogleLogin = async () => {
    setFormError(null);
    const { error } = await signInWithGoogle();
    if (error) setFormError(error);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
          <Logo size="sm" />
        </div>

        <Card padding="lg">
          {!isConfigured && (
            <Alert variant="warning" title="Backend configuration missing" className="mb-5">
              Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in your{' '}
              <code>.env</code> file before signing in or creating an account.
            </Alert>
          )}

          {formError && (
            <Alert variant="error" className="mb-5">
              {formError}
            </Alert>
          )}

          {formSuccess && (
            <Alert variant="success" className="mb-5">
              {formSuccess}
            </Alert>
          )}

          {mode === 'verify-notice' && (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#16A34A]/10 text-[#16A34A]">
                <MailCheck className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold text-[#0F172A]">{t.auth.verifyEmailTitle}</h1>
              <p className="text-sm text-[#64748B]">{t.auth.verifyEmailBody}</p>
              <div className="space-y-2.5 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  fullWidth
                  loading={submitting}
                  onClick={handleResendVerification}
                >
                  {t.auth.resendVerification}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  onClick={() => switchMode('login')}
                >
                  {t.auth.backToLogin}
                </Button>
              </div>
            </div>
          )}

          {mode === 'login' && (
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">{t.auth.loginTitle}</h1>
              <p className="mt-1 text-sm text-[#64748B]">{t.auth.loginSubtitle}</p>

              <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate>
                <Input
                  label={t.auth.emailLabel}
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder={t.auth.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email}
                  required
                />
                <Input
                  label={t.auth.passwordLabel}
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={fieldErrors.password}
                  required
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-xs font-semibold text-[#16A34A] hover:text-[#15803D]"
                  >
                    {t.auth.forgotPassword}
                  </button>
                </div>

                <Button type="submit" fullWidth loading={submitting} disabled={!isConfigured}>
                  {t.auth.signInBtn}
                </Button>
              </form>

              {isGoogleAuthEnabled && (
                <div className="mt-4">
                  <div className="relative my-4 flex items-center">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="mx-3 text-xs text-[#64748B]">or</span>
                    <div className="flex-grow border-t border-slate-200" />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    onClick={handleGoogleLogin}
                    disabled={!isConfigured}
                  >
                    {t.auth.googleBtn}
                  </Button>
                </div>
              )}

              <p className="mt-6 text-center text-sm text-[#64748B]">
                {t.auth.noAccount}{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-semibold text-[#16A34A] hover:text-[#15803D]"
                >
                  {t.welcome.getStarted}
                </button>
              </p>
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">{t.auth.signupTitle}</h1>
              <p className="mt-1 text-sm text-[#64748B]">{t.auth.signupSubtitle}</p>

              <form onSubmit={handleSignup} className="mt-6 space-y-4" noValidate>
                <Input
                  label={t.auth.fullNameLabel}
                  type="text"
                  name="fullName"
                  autoComplete="name"
                  placeholder={t.auth.fullNamePlaceholder}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  error={fieldErrors.fullName}
                  required
                />
                <Input
                  label={t.auth.emailLabel}
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder={t.auth.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email}
                  required
                />
                <Input
                  label={t.auth.passwordLabel}
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  placeholder={t.auth.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={fieldErrors.password}
                  required
                />
                <Input
                  label={t.auth.confirmPasswordLabel}
                  type="password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={fieldErrors.confirmPassword}
                  required
                />

                <p className="text-xs leading-relaxed text-[#64748B]">
                  By creating an account, you agree to our{' '}
                  <Link to="/terms" className="font-medium text-[#0F172A] underline">
                    Terms
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="font-medium text-[#0F172A] underline">
                    Privacy Policy
                  </Link>
                  .
                </p>

                <Button type="submit" fullWidth loading={submitting} disabled={!isConfigured}>
                  {t.auth.signUpBtn}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-[#64748B]">
                {t.auth.hasAccount}{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-[#16A34A] hover:text-[#15803D]"
                >
                  {t.auth.signInBtn}
                </button>
              </p>
            </div>
          )}

          {mode === 'reset' && (
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">{t.auth.resetTitle}</h1>
              <p className="mt-1 text-sm text-[#64748B]">{t.auth.resetSubtitle}</p>

              <form onSubmit={handlePasswordReset} className="mt-6 space-y-4" noValidate>
                <Input
                  label={t.auth.emailLabel}
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder={t.auth.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email}
                  required
                />
                <Button type="submit" fullWidth loading={submitting} disabled={!isConfigured}>
                  {t.auth.sendResetBtn}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-[#64748B]">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-[#16A34A] hover:text-[#15803D]"
                >
                  {t.auth.backToLogin}
                </button>
              </p>
            </div>
          )}

          {mode === 'update-password' && (
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">Set a new password</h1>
              <p className="mt-1 text-sm text-[#64748B]">
                Choose a strong password for your Money Ride account.
              </p>

              <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4" noValidate>
                <Input
                  label="New password"
                  type="password"
                  name="newPassword"
                  autoComplete="new-password"
                  placeholder={t.auth.passwordPlaceholder}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  error={fieldErrors.newPassword}
                  required
                />
                <Button type="submit" fullWidth loading={submitting}>
                  Save New Password
                </Button>
              </form>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
