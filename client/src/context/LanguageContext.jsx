/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import i18n from 'i18next';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem('nq_lang') === 'ur' ? 'ur' : 'en');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);

  const toggleLang = () => {
    const next = lang === 'en' ? 'ur' : 'en';
    localStorage.setItem('nq_lang', next);
    i18n.changeLanguage(next);
    setLang(next);
  };

  const setLanguage = (next) => { if (next !== lang) toggleLang(); };

  return <LanguageContext.Provider value={{ lang, toggleLang, setLanguage }}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);
