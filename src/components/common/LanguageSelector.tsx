import React from 'react';
import { useTranslation } from 'react-i18next';

interface LanguageSelectorProps {
  className?: string;
  isMobileDrawer?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  className = '',
  isMobileDrawer = false,
}) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language?.startsWith('tr') ? 'tr' : 'en';

  const switchLanguage = (lang: 'en' | 'tr') => {
    if (lang === currentLang) return;
    i18n.changeLanguage(lang);
  };

  if (isMobileDrawer) {
    return (
      <div className={`flex items-center justify-between p-2 rounded-xl bg-[var(--bg-overlay)] border border-[var(--border)] ${className}`}>
        <span className="text-xs font-mono font-medium text-[var(--text-muted)] px-2">
          Language / Dil
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => switchLanguage('en')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
              currentLang === 'en'
                ? 'bg-brand-500 text-white shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            EN
          </button>
          <span className="text-[var(--border)]">|</span>
          <button
            onClick={() => switchLanguage('tr')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
              currentLang === 'tr'
                ? 'bg-brand-500 text-white shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            TR
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center p-1 rounded-full glass-light border border-[var(--border)] shadow-xs ${className}`}
      role="group"
      aria-label="Language selector"
    >
      <button
        onClick={() => switchLanguage('en')}
        className={`px-2.5 py-1 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
          currentLang === 'en'
            ? 'bg-brand-500 text-white shadow-xs'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
        title="English"
      >
        EN
      </button>
      <button
        onClick={() => switchLanguage('tr')}
        className={`px-2.5 py-1 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
          currentLang === 'tr'
            ? 'bg-brand-500 text-white shadow-xs'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
        title="Türkçe"
      >
        TR
      </button>
    </div>
  );
};
