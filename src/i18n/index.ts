import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import en from './locales/en.json';
import ta from './locales/ta.json';

// Initialize i18next
i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v4',
    resources: {
      en: { translation: en },
      ta: { translation: ta },
    },
    // Set fallback language
    fallbackLng: 'en',
    
    // Set default language to device locale or fallback to English
    lng: Localization.getLocales()[0]?.languageCode ?? 'en',

    interpolation: {
      escapeValue: false, // React already safeguards from xss
    },
  });

export default i18n;
