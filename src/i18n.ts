import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslation from './locales/en/translation.json';
import trTranslation from './locales/tr/translation.json';

const savedLang = localStorage.getItem('portfolio_lang') || 'en';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslation },
      tr: { translation: trTranslation },
    },
    lng: savedLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
  });

// Synchronize document lang attribute and localStorage on change
document.documentElement.lang = i18n.language || 'en';

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('portfolio_lang', lng);
  document.documentElement.lang = lng;
});

export default i18n;
