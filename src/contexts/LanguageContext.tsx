import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, getTranslation } from '../lib/i18n';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    loadLanguagePreference();
  }, [user]);

  const loadLanguagePreference = async () => {
    if (!user) {
      const savedLang = localStorage.getItem('language') as Language;
      if (savedLang) setLanguageState(savedLang);
      return;
    }

    try {
      const { data } = await supabase
        .from('user_preferences')
        .select('language')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data?.language) {
        setLanguageState(data.language as Language);
      }
    } catch (err) {
      console.error('Error loading language:', err);
    }
  };

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);

    if (user) {
      try {
        await supabase
          .from('user_preferences')
          .upsert({
            user_id: user.id,
            language: lang,
            updated_at: new Date().toISOString(),
          });
      } catch (err) {
        console.error('Error saving language:', err);
      }
    }
  };

  const t = (key: string) => getTranslation(language, key);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
