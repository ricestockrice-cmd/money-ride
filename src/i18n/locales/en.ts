export interface TranslationDictionary {
  brand: {
    name: string;
    tagline: string;
  };
  welcome: {
    headline: string;
    subheading: string;
    getStarted: string;
    login: string;
    privacyNote: string;
    features: Array<{
      title: string;
      description: string;
    }>;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    signupTitle: string;
    signupSubtitle: string;
    resetTitle: string;
    resetSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    signInBtn: string;
    signUpBtn: string;
    sendResetBtn: string;
    googleBtn: string;
    forgotPassword: string;
    noAccount: string;
    hasAccount: string;
    backToLogin: string;
    verifyEmailTitle: string;
    verifyEmailBody: string;
    resendVerification: string;
    verificationSent: string;
    resetSent: string;
    logout: string;
  };
  onboarding: {
    title: string;
    subtitle: string;
    fullName: string;
    occupation: string;
    monthlyIncome: string;
    preferredCurrency: string;
    preferredLanguage: string;
    optionalConsentTitle: string;
    optionalConsentText: string;
    optionalConsentCheckbox: string;
    age: string;
    gender: string;
    mobileNumber: string;
    saveAndContinue: string;
    occupations: {
      salaried: string;
      self_employed: string;
      business_owner: string;
      student: string;
      freelancer: string;
      other: string;
    };
    genders: {
      male: string;
      female: string;
      non_binary: string;
      prefer_not_to_say: string;
    };
  };
  nav: {
    home: string;
    history: string;
    reports: string;
    people: string;
    profile: string;
    privacy: string;
    terms: string;
  };
  greetings: {
    morning: string;
    afternoon: string;
    evening: string;
  };
  dashboard: {
    availableMoney: string;
    monthlyIncome: string;
    monthlyExpenses: string;
    moneySent: string;
    moneyLentOutstanding: string;
    openingBalance: string;
    closingBalance: string;
    remainingIncome: string;
    internalTransfers: string;
    phase1NoticeTitle: string;
    phase1NoticeBody: string;
  };
  profile: {
    title: string;
    subtitle: string;
    personalInfo: string;
    preferences: string;
    privacyControls: string;
    exportData: string;
    deleteAccount: string;
    deleteAccountWarning: string;
    saveChanges: string;
    savedSuccess: string;
  };
}

export const en: TranslationDictionary = {
  brand: {
    name: 'MONEY RIDE',
    tagline: 'Your Money. Your Journey. Your Control.',
  },
  welcome: {
    headline: 'Take Control of Your Money.',
    subheading:
      'Track your income, manage your expenses and understand where your money goes.',
    getStarted: 'Get Started',
    login: 'Login',
    privacyNote: 'Your financial data stays private. Never sold, never shared with advertisers.',
    features: [
      {
        title: 'Simple Daily Diary',
        description: 'Record expenses, income, and UPI spends in seconds without complex accounting jargon.',
      },
      {
        title: 'People & Lending Clarity',
        description: 'Track money lent to friends or family separately from your daily expenses.',
      },
      {
        title: 'Monthly Position at a Glance',
        description: 'Clearly separate available account balance from your remaining monthly income.',
      },
    ],
  },
  auth: {
    loginTitle: 'Welcome back',
    loginSubtitle: 'Sign in to continue your Money Ride journey.',
    signupTitle: 'Create your free account',
    signupSubtitle: 'Start tracking every rupee with clarity and control.',
    resetTitle: 'Reset your password',
    resetSubtitle: 'Enter your email and we will send you a password reset link.',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 8 characters',
    confirmPasswordLabel: 'Confirm password',
    fullNameLabel: 'Full name',
    fullNamePlaceholder: 'e.g. Aarav Sharma',
    signInBtn: 'Login',
    signUpBtn: 'Create Account',
    sendResetBtn: 'Send Reset Link',
    googleBtn: 'Continue with Google',
    forgotPassword: 'Forgot password?',
    noAccount: 'New to Money Ride?',
    hasAccount: 'Already have an account?',
    backToLogin: 'Back to Login',
    verifyEmailTitle: 'Verify your email address',
    verifyEmailBody:
      'We sent a verification link to your email. Please click the link to activate your account, then log in.',
    resendVerification: 'Resend verification email',
    verificationSent: 'Verification email sent. Please check your inbox and spam folder.',
    resetSent: 'Password reset link sent. Please check your email inbox.',
    logout: 'Logout',
  },
  onboarding: {
    title: 'Personalize your Money Ride',
    subtitle: 'Tell us a little about yourself so we can set up your currency and defaults.',
    fullName: 'Full name',
    occupation: 'Occupation',
    monthlyIncome: 'Estimated monthly income (₹)',
    preferredCurrency: 'Preferred currency',
    preferredLanguage: 'Preferred language',
    optionalConsentTitle: 'Optional personal details',
    optionalConsentText:
      'May we collect optional details (age, gender, mobile number) to tailor your profile? You can skip or change this anytime.',
    optionalConsentCheckbox: 'Yes, I give permission to store my optional profile details.',
    age: 'Age (optional)',
    gender: 'Gender (optional)',
    mobileNumber: 'Mobile number (optional)',
    saveAndContinue: 'Complete Setup',
    occupations: {
      salaried: 'Salaried',
      self_employed: 'Self-employed',
      business_owner: 'Business owner',
      student: 'Student',
      freelancer: 'Freelancer',
      other: 'Other',
    },
    genders: {
      male: 'Male',
      female: 'Female',
      non_binary: 'Non-binary',
      prefer_not_to_say: 'Prefer not to say',
    },
  },
  nav: {
    home: 'Home',
    history: 'History',
    reports: 'Reports',
    people: 'People',
    profile: 'Profile & Settings',
    privacy: 'Privacy Policy',
    terms: 'Terms',
  },
  greetings: {
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
  },
  dashboard: {
    availableMoney: 'Available Money',
    monthlyIncome: 'Monthly Income',
    monthlyExpenses: 'Monthly Expenses',
    moneySent: 'Money Sent',
    moneyLentOutstanding: 'Money Lent Outstanding',
    openingBalance: 'Total Opening Balance',
    closingBalance: 'Closing Account Balance',
    remainingIncome: 'Monthly Income Remaining',
    internalTransfers: 'Own-Account Transfers',
    phase1NoticeTitle: 'Phase 1 Foundation Active',
    phase1NoticeBody:
      'Authentication, database schema, Row Level Security, profile onboarding, and the responsive design system are live. Transaction entry, accounts, lending, and reports follow in Phases 2–4.',
  },
  profile: {
    title: 'Profile & Settings',
    subtitle: 'Manage your personal info, preferences, privacy controls, and session.',
    personalInfo: 'Personal Information',
    preferences: 'Regional & Display Preferences',
    privacyControls: 'Privacy & Data Controls',
    exportData: 'Download My Profile Data (JSON)',
    deleteAccount: 'Delete Account',
    deleteAccountWarning:
      'Deleting your account permanently removes your profile and financial records. Please confirm to proceed.',
    saveChanges: 'Save Changes',
    savedSuccess: 'Profile updated successfully.',
  },
};
