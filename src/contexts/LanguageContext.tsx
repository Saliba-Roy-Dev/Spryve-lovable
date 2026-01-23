import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';

// Import translation files
import enTranslations from '@/locales/en.json';
import frTranslations from '@/locales/fr.json';
import arTranslations from '@/locales/ar.json';

export type Language = 'en' | 'fr' | 'ar';
export type Direction = 'ltr' | 'rtl';

// Use Record<string, any> to allow for flexible translations that may differ between locales
const translations: Record<Language, Record<string, any>> = {
  en: enTranslations,
  fr: frTranslations,
  ar: arTranslations,
};

const STORAGE_KEY = 'spryve_lang';

interface LanguageContextType {
  lang: Language;
  dir: Direction;
  setLang: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Helper function to get nested value from object using dot notation
function getNestedValue(obj: any, path: string): string | undefined {
  const keys = path.split('.');
  let current = obj;
  
  for (const key of keys) {
    if (current === undefined || current === null) return undefined;
    current = current[key];
  }
  
  return typeof current === 'string' ? current : undefined;
}

// Detect browser language
function detectBrowserLanguage(): Language {
  const browserLang = navigator.language?.split('-')[0]?.toLowerCase();
  if (browserLang === 'fr') return 'fr';
  if (browserLang === 'ar') return 'ar';
  return 'en';
}

// Get initial language following priority: URL > localStorage > browser > fallback
function getInitialLanguage(urlParam: string | null): Language {
  // 1. URL param
  if (urlParam && ['en', 'fr', 'ar'].includes(urlParam)) {
    return urlParam as Language;
  }
  
  // 2. localStorage
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored && ['en', 'fr', 'ar'].includes(stored)) {
    return stored as Language;
  }
  
  // 3. Browser language
  const browserLang = detectBrowserLanguage();
  
  // 4. Fallback to EN
  return browserLang;
}

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const urlLang = searchParams.get('lang');
  const [lang, setLangState] = useState<Language>(() => getInitialLanguage(urlLang));
  
  const dir: Direction = lang === 'ar' ? 'rtl' : 'ltr';
  
  // Apply language/direction to document
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    
    // Apply Arabic font if needed
    if (lang === 'ar') {
      document.documentElement.classList.add('font-arabic');
    } else {
      document.documentElement.classList.remove('font-arabic');
    }
  }, [lang, dir]);
  
  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);
  
  // Sync URL param when language changes
  useEffect(() => {
    const currentLangParam = searchParams.get('lang');
    if (currentLangParam !== lang) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set('lang', lang);
      setSearchParams(newParams, { replace: true });
    }
  }, [lang, searchParams, setSearchParams]);
  
  // Update language when URL param changes externally
  useEffect(() => {
    if (urlLang && ['en', 'fr', 'ar'].includes(urlLang) && urlLang !== lang) {
      setLangState(urlLang as Language);
    }
  }, [urlLang]);
  
  const setLang = useCallback((newLang: Language) => {
    setLangState(newLang);
  }, []);
  
  // Translation function with parameter interpolation and safe fallback
  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    let value = getNestedValue(translations[lang], key);
    
    // Fallback to English if not found in current language
    if (value === undefined) {
      value = getNestedValue(translations.en, key);
    }
    
    // NEVER return raw key - return empty string and log warning
    if (value === undefined) {
      console.warn(`[i18n] Missing translation for key: "${key}" in lang: ${lang}`);
      // Return empty string to avoid showing raw keys in UI
      return '';
    }
    
    // Interpolate parameters
    if (params) {
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        value = value!.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue));
      });
    }
    
    return value;
  }, [lang]);
  
  return (
    <LanguageContext.Provider value={{ lang, dir, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

// Shorthand hook for translation function
export function useT() {
  const { t } = useLanguage();
  return t;
}