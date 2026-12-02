import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Loader2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { AppLanguage, SUPPORTED_LANGUAGES } from '../i18n/types';
import { playClick } from '../utils/sound';

interface LanguageSelectorProps {
  variant?: 'compact' | 'toolbar';
  align?: 'end' | 'start';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'compact',
  align = 'end',
}) => {
  const { lang, setLang, meta, bilingualTerms, setBilingualTerms, isTranslating, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleSelect = (code: AppLanguage) => {
    playClick();
    setLang(code);
    setOpen(false);
  };

  return (
    <div ref={containerRef} data-no-translate="true" className="relative inline-block">
      <button
        type="button"
        onClick={() => {
          playClick();
          setOpen((v) => !v);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('header.languageLabel')}: ${meta.nativeName}`}
        title={`${t('header.languageLabel')} — ${meta.nativeName}`}
        className={
          variant === 'toolbar'
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] hover:border-action-deep rounded-lg transition-colors whitespace-nowrap'
            : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.06] rounded-lg transition-colors whitespace-nowrap shrink-0'
        }
      >
        {isTranslating ? (
          <Loader2 className="w-4 h-4 text-action-deep dark:text-teal-400 shrink-0 animate-spin" />
        ) : (
          <Globe className="w-4 h-4 text-action-deep dark:text-teal-400 shrink-0" />
        )}
        <span className="font-mono text-xs font-semibold tracking-wide">
          {variant === 'toolbar' ? meta.nativeName : meta.shortCode}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t('header.chooseLanguage')}
          className={`absolute z-50 mt-2 w-64 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 shadow-xl py-2 ${
            align === 'start' ? 'start-0' : 'end-0'
          }`}
        >
          <div className="px-3.5 py-1.5 text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
            {t('header.languageLabel')}
          </div>

          <div className="mt-1 space-y-0.5 px-1.5">
            {SUPPORTED_LANGUAGES.map((item) => {
              const active = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => handleSelect(item.code)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-start text-sm transition-colors ${
                    active
                      ? 'bg-teal-50 dark:bg-teal-500/15 text-action-deep dark:text-teal-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500 w-6 shrink-0">
                      {item.shortCode}
                    </span>
                    <span className="truncate">{item.nativeName}</span>
                  </span>
                  {active && <Check className="w-4 h-4 text-action-deep dark:text-teal-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/10 px-3">
            <label className="flex items-start gap-2.5 cursor-pointer py-1">
              <input
                type="checkbox"
                checked={bilingualTerms}
                onChange={(e) => {
                  playClick();
                  setBilingualTerms(e.target.checked);
                }}
                className="mt-0.5 rounded border-slate-300 dark:border-slate-600 text-action-deep focus:ring-action-deep"
              />
              <span className="space-y-0.5 text-start">
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {t('header.bilingualTerms')}
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {t('header.bilingualTermsHint')}
                </span>
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
