import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ur from './ur.json';

// The English text is the key, so anything not yet translated shows in English
i18n.use(initReactI18next).init({
  resources: { ur: { translation: ur } },
  lng: localStorage.getItem('nq_lang') === 'ur' ? 'ur' : 'en',
  fallbackLng: false,
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});

export default i18n;
