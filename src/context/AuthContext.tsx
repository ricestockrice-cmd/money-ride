import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useI18n } from '@/i18n';
import type { Profile, UserSettings } from '@/types/database';

interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
}

interface AuthResult {
  error: string | null;
  requiresEmailVerification?: boolean;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  settings: UserSettings | null;
  loading: boolean;
  isConfigured: boolean;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  resendVerificationEmail: (email: string) => Promise<AuthResult>;
  refreshProfile: () => Promise<void>;
  updateProfile: (
    updates: Partial<
      Pick<
        Profile,
        | 'full_name'
        | 'age'
        | 'gender'
        | 'mobile_number'
        | 'occupation'
        | 'monthly_income'
        | 'preferred_currency'
        | 'preferred_language'
        | 'optional_data_consent'
        | 'onboarding_completed'
      >
    >,
  ) => Promise<{ error: string | null }>;
  updateSettings: (
    updates: Partial<
      Pick<
        UserSettings,
        'timezone' | 'date_format' | 'notifications_enabled' | 'budget_alerts_enabled' | 'analytics_consent'
      >
    >,
  ) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setLanguage } = useI18n();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);

  const loadUserRecords = useCallback(
    async (userId: string) => {
      if (!supabase) return;

      const [{ data: profileData }, { data: settingsData }] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle(),
        supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle(),
      ]);

      if (profileData) {
        const typedProfile = profileData as Profile;
        setProfile(typedProfile);
        setLanguage(typedProfile.preferred_language);
      } else {
        setProfile(null);
      }

      if (settingsData) {
        setSettings(settingsData as UserSettings);
      } else {
        setSettings(null);
      }
    },
    [setLanguage],
  );

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
      if (!mounted) return;
      setSession(currentSession);
      if (currentSession?.user) {
        await loadUserRecords(currentSession.user.id);
      }
      if (mounted) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      if (nextSession?.user) {
        await loadUserRecords(nextSession.user.id);
      } else {
        setProfile(null);
        setSettings(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserRecords]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured. Check your environment variables.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  }, []);

  const signUp = useCallback(
    async ({ email, password, fullName }: SignUpInput): Promise<AuthResult> => {
      if (!supabase) {
        return { error: 'Supabase is not configured. Check your environment variables.' };
      }

      const redirectUrl = `${window.location.origin}/auth?mode=login`;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        return { error: error.message };
      }

      const requiresEmailVerification = !data.session;
      return { error: null, requiresEmailVerification };
    },
    [],
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/app`,
      },
    });
    return { error: error?.message ?? null };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setSettings(null);
    setIsPasswordRecovery(false);
  }, []);

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth?mode=update-password`,
    });
    return { error: error?.message ?? null };
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (!error) {
      setIsPasswordRecovery(false);
    }
    return { error: error?.message ?? null };
  }, []);

  const resendVerificationEmail = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) {
      return { error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth?mode=login`,
      },
    });
    return { error: error?.message ?? null };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user) {
      await loadUserRecords(session.user.id);
    }
  }, [loadUserRecords, session?.user]);

  const updateProfile = useCallback(
    async (
      updates: Partial<
        Pick<
          Profile,
          | 'full_name'
          | 'age'
          | 'gender'
          | 'mobile_number'
          | 'occupation'
          | 'monthly_income'
          | 'preferred_currency'
          | 'preferred_language'
          | 'optional_data_consent'
          | 'onboarding_completed'
        >
      >,
    ) => {
      if (!supabase || !session?.user) {
        return { error: 'You must be signed in to update your profile.' };
      }

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', session.user.id)
        .select('*')
        .single();

      if (error) {
        return { error: error.message };
      }

      const updated = data as Profile;
      setProfile(updated);
      setLanguage(updated.preferred_language);
      return { error: null };
    },
    [session?.user, setLanguage],
  );

  const updateSettings = useCallback(
    async (
      updates: Partial<
        Pick<
          UserSettings,
          'timezone' | 'date_format' | 'notifications_enabled' | 'budget_alerts_enabled' | 'analytics_consent'
        >
      >,
    ) => {
      if (!supabase || !session?.user) {
        return { error: 'You must be signed in to update settings.' };
      }

      const { data, error } = await supabase
        .from('user_settings')
        .update(updates)
        .eq('user_id', session.user.id)
        .select('*')
        .single();

      if (error) {
        return { error: error.message };
      }

      setSettings(data as UserSettings);
      return { error: null };
    },
    [session?.user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      settings,
      loading,
      isConfigured: isSupabaseConfigured,
      isPasswordRecovery,
      clearPasswordRecovery: () => setIsPasswordRecovery(false),
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      sendPasswordReset,
      updatePassword,
      resendVerificationEmail,
      refreshProfile,
      updateProfile,
      updateSettings,
    }),
    [
      session,
      profile,
      settings,
      loading,
      isPasswordRecovery,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      sendPasswordReset,
      updatePassword,
      resendVerificationEmail,
      refreshProfile,
      updateProfile,
      updateSettings,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
