import React, { useEffect, useState } from 'react';
import { CheckCircle2, Globe2, Square, Terminal, Volume2 } from 'lucide-react';
import { IslandModule } from '../data/courseData';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalizedCourseInfo } from '../i18n/courseTranslations';
import { AppLanguage, getLanguageMeta, SUPPORTED_LANGUAGES } from '../i18n/types';
import { playClick } from '../utils/sound';

interface MultilingualCourseBriefProps {
  island: IslandModule;
  speechRate?: number;
}

export const MultilingualCourseBrief: React.FC<MultilingualCourseBriefProps> = ({
  island,
  speechRate = 1,
}) => {
  const { lang, setLang, meta, bilingualTerms, t } = useLanguage();
  const [speaking, setSpeaking] = useState(false);

  // When French learner activates bilingual mode, display English technical study brief side-by-side
  const displayLang: AppLanguage = lang === 'fr' && bilingualTerms ? 'en' : lang;
  const displayMeta = getLanguageMeta(displayLang);
  const localized = getLocalizedCourseInfo(island, displayLang);

  useEffect(() => {
    setSpeaking(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [island.id, displayLang]);

  if (lang === 'fr' && !bilingualTerms) {
    return null;
  }

  const handleToggleSpeech = () => {
    playClick();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const spokenText = [
      localized.title,
      localized.summary,
      ...localized.objectives,
    ].join('. ');

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = displayMeta.speechLang;
    utterance.rate = speechRate;

    const voices = window.speechSynthesis.getVoices();
    const prefix = displayMeta.speechLang.split('-')[0].toLowerCase();
    const matchedVoice = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section
      dir={displayMeta.dir}
      data-no-translate="true"
      className="bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200/80 dark:border-sky-800/60 rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#0284C7] dark:text-sky-400">
            <Globe2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">
              {t('study.bannerTitle', { language: displayMeta.nativeName })}
            </span>
            <span aria-hidden="true">·</span>
            <span>{localized.category}</span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {localized.title}
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
            {localized.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleSpeech}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              speaking
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
            }`}
          >
            {speaking ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                {t('study.stopAudio')}
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                {t('study.listenAudio', { lang: displayMeta.shortCode })}
              </>
            )}
          </button>

          <div
            role="group"
            aria-label={t('study.switchLangPrompt')}
            className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700"
          >
            {SUPPORTED_LANGUAGES.map((item) => {
              const active = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    playClick();
                    setLang(item.code);
                  }}
                  title={item.nativeName}
                  className={`px-2 py-1 text-[11px] font-mono font-semibold rounded-md transition-colors ${
                    active
                      ? 'bg-[#0284C7] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.shortCode}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Learning Objectives */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {localized.objectives.map((objective, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-white/10"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-snug">
              {objective}
            </p>
          </div>
        ))}
      </div>

      {/* Key Concepts & CLI Note */}
      <div className="pt-3 border-t border-sky-200/70 dark:border-sky-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {t('study.conceptsTitle')} :
          </span>
          {island.notions.slice(0, 6).map((notion, idx) => (
            <React.Fragment key={notion}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span className="font-mono text-slate-700 dark:text-slate-300">{notion}</span>
            </React.Fragment>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
          <Terminal className="w-3.5 h-3.5 text-[#0284C7] dark:text-sky-400 shrink-0" />
          <span>{meta.code === 'fr' ? 'EN/FR Bilingual Mode' : t('study.cliNote')}</span>
        </div>
      </div>
    </section>
  );
};
