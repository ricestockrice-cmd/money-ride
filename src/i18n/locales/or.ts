import { en, type TranslationDictionary } from './en';

/**
 * Odia (or) localization scaffold.
 * Inherits English keys for any string not yet translated so the UI never breaks.
 */
export const orLocale: TranslationDictionary = {
  ...en,
  greetings: {
    morning: 'ଶୁଭ ସକାଳ',
    afternoon: 'ଶୁଭ ଅପରାହ୍ନ',
    evening: 'ଶୁଭ ସନ୍ଧ୍ୟା',
  },
  nav: {
    ...en.nav,
    home: 'ହୋମ୍',
    history: 'ଇତିହାସ',
    reports: 'ରିପୋର୍ଟ',
    people: 'ଲୋକମାନେ',
    profile: 'ପ୍ରୋଫାଇଲ୍ ଓ ସେଟିଂସ୍',
  },
};
