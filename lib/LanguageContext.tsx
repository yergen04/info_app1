import { createContext, useContext, useState, useEffect } from 'react';
import i18n from './i18n';

type LanguageContextType = {
  language: string;
  changeLanguage: (lang: 'en' | 'ru' | 'kk') => void;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState(i18n.locale.slice(0, 2));

  const changeLanguage = (lang: 'en' | 'ru' | 'kk') => {
    i18n.locale = lang;
    setLanguage(lang); 
  };

  useEffect(() => {
    i18n.enableFallback = true;
    i18n.defaultLocale = 'en';
  }, []);

  return (
    <LanguageContext.Provider value={{ language, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
};
