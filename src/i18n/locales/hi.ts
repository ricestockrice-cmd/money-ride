import { en, type TranslationDictionary } from './en';

/**
 * Hindi (hi) localization scaffold.
 * Inherits English keys for any string not yet translated so the UI never breaks.
 */
export const hi: TranslationDictionary = {
  ...en,
  greetings: {
    morning: 'सुप्रभात',
    afternoon: 'नमस्कार',
    evening: 'शुभ संध्या',
  },
  nav: {
    ...en.nav,
    home: 'होम',
    history: 'हिस्ट्री',
    reports: 'रिपोर्ट्स',
    people: 'लोग',
    profile: 'प्रोफ़ाइल और सेटिंग्स',
  },
};
