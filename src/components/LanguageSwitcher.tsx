import { useLanguage, Language } from '@/contexts/LanguageContext';
import { Globe } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const languages: { code: Language; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'EN' },
  { code: 'fr', label: 'Français', nativeLabel: 'FR' },
  { code: 'ar', label: 'العربية', nativeLabel: 'AR' },
];

interface LanguageSwitcherProps {
  variant?: 'desktop' | 'mobile';
  className?: string;
}

export function LanguageSwitcher({ variant = 'desktop', className = '' }: LanguageSwitcherProps) {
  const { lang, setLang, t } = useLanguage();
  
  const currentLanguage = languages.find(l => l.code === lang) || languages[0];
  
  if (variant === 'mobile') {
    return (
      <div className={`flex flex-col gap-2 ${className}`}>
        <span className="text-sm text-white/60 mb-1">{t('language.select')}</span>
        <div className="flex gap-2">
          {languages.map((language) => (
            <button
              key={language.code}
              onClick={() => setLang(language.code)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                lang === language.code
                  ? 'bg-gradient-to-r from-primary to-accent text-white'
                  : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
              }`}
              aria-current={lang === language.code ? 'true' : undefined}
            >
              {language.nativeLabel}
            </button>
          ))}
        </div>
      </div>
    );
  }
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger 
        className={`flex items-center justify-center gap-1.5 h-10 px-2.5 text-foreground/70 dark:text-white/70 hover:text-primary dark:hover:text-accent transition-colors rounded-lg hover:bg-foreground/5 dark:hover:bg-white/5 ${className}`}
        aria-label={t('language.select')}
      >
        <Globe className="h-4 w-4" />
        <span className="text-sm font-medium">{currentLanguage.nativeLabel}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="bg-card border border-border shadow-lg z-[100] min-w-[140px]"
      >
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => setLang(language.code)}
            className={`cursor-pointer flex items-center justify-between gap-3 ${
              lang === language.code 
                ? 'bg-primary/10 text-primary' 
                : 'hover:bg-accent/20 focus:bg-accent/20'
            }`}
          >
            <span className={language.code === 'ar' ? 'font-arabic' : ''}>
              {language.label}
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              {language.nativeLabel}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}