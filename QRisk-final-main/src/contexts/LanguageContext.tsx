import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, LanguageContextType } from '../types';
import { getTranslation } from '../utils/translations';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

interface LanguageProviderProps {
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('qrisk-language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('qrisk-language', language);
  }, [language]);

  const t = (key: string): string => {
    return getTranslation(language, key);
  };

  const value: LanguageContextType = {
    language,
    setLanguage,
    t,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};