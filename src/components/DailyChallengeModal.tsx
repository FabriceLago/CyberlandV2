import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Flame,
  RefreshCw,
  X,
  XCircle,
} from 'lucide-react';
import {
  DAILY_CYBER_CHALLENGES,
  getDailyChallengeForDate,
  getTodayDateKey,
} from '../data/placementAndDailyData';
import { getCourseName } from '../data/courseData';
import { playClick } from '../utils/sound';

interface DailyChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  dailyCompletedDate: string | null;
  dailyStreak: number;
  onCompleteDaily: (dateKey: string, xpBonus: number) => void;
  onOpenIsland: (islandId: number) => void;
}

export const DailyChallengeModal: React.FC<DailyChallengeModalProps> = ({
  isOpen,
  onClose,
  dailyCompletedDate,
  dailyStreak,
  onCompleteDaily,
  onOpenIsland,
}) => {
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const todayChallenge = useMemo(() => getDailyChallengeForDate(todayKey), [todayKey]);

  const [practiceOffset, setPracticeOffset] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const isTodayMode = practiceOffset === 0;
  const activeChallenge = useMemo(() => {
    if (practiceOffset === 0) return todayChallenge;
    const baseIdx = DAILY_CYBER_CHALLENGES.findIndex((c) => c.id === todayChallenge.id);
    const nextIdx = (baseIdx + practiceOffset) % DAILY_CYBER_CHALLENGES.length;
    return DAILY_CYBER_CHALLENGES[nextIdx];
  }, [practiceOffset, todayChallenge]);

  const isTodayCompleted = dailyCompletedDate === todayKey;

  useEffect(() => {
    if (!isOpen) return;
    setPracticeOffset(0);
    setSelectedIdx(null);
    setSubmitted(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const last7Days = useMemo(() => {
    const days: { key: string; shortLabel: string; active: boolean; isToday: boolean }[] = [];
    const now = new Date();
    const effectiveStreak = isTodayCompleted ? Math.max(1, dailyStreak) : dailyStreak;
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const shortLabel = d.toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 3);
      const isToday = offset === 0;
      const active = isToday
        ? isTodayCompleted
        : isTodayCompleted
        ? offset < effectiveStreak
        : offset > 0 && offset <= effectiveStreak;
      days.push({ key, shortLabel, active, isToday });
    }
    return days;
  }, [dailyStreak, isTodayCompleted]);

  if (!isOpen) return null;

  const isCorrect = submitted && selectedIdx === activeChallenge.correctIndex;

  const handleValidate = () => {
    if (selectedIdx === null) return;
    playClick();
    setSubmitted(true);
    if (selectedIdx === activeChallenge.correctIndex && isTodayMode && !isTodayCompleted) {
      onCompleteDaily(todayKey, activeChallenge.xpReward);
    }
  };

  const handleNextArchive = () => {
    playClick();
    setPracticeOffset((prev) => (prev + 1) % DAILY_CYBER_CHALLENGES.length);
    setSelectedIdx(null);
    setSubmitted(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Défi Cyber du Jour"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Band */}
        <div className="bg-[#0A1324] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-400 inline-flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-mono text-sky-400">
                {isTodayMode ? `Défi du ${todayKey}` : 'Mode entraînement · Archive'} ·{' '}
                {activeChallenge.domain} · {activeChallenge.difficulty}
              </p>
              <h2 className="font-display text-lg font-bold tracking-tight truncate">
                Défi Cyber du Jour
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="text-[11px] font-mono text-slate-400">Série active</p>
              <p className="font-mono text-sm font-bold text-amber-400 tabular-nums">
                {dailyStreak} jour{dailyStreak > 1 ? 's' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le défi du jour"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* 7-day Streak Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <Calendar className="w-4 h-4 text-[#0284C7] dark:text-sky-400 shrink-0" />
              <span>
                {isTodayCompleted
                  ? 'Défi du jour validé ! Revenez demain pour prolonger votre série.'
                  : `Validez le défi du jour pour gagner +${activeChallenge.xpReward} XP et alimenter votre série.`}
              </span>
            </div>
            <div className="flex items-center gap-1.5" aria-label="Activité sur 7 jours">
              {last7Days.map((day) => (
                <div key={day.key} className="flex flex-col items-center gap-1">
                  <span
                    className={`w-7 h-7 rounded-lg font-mono text-[10px] font-bold inline-flex items-center justify-center border ${
                      day.active
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : day.isToday
                        ? 'border-[#0284C7] dark:border-sky-400 text-[#0284C7] dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10'
                        : 'border-slate-200 dark:border-white/10 text-slate-400 bg-slate-50 dark:bg-white/[0.02]'
                    }`}
                  >
                    {day.active ? '✓' : day.shortLabel.slice(0, 1).toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Challenge Artifact */}
          <div className="space-y-3">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {activeChallenge.title}
            </h3>

            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-[#0A1324]">
              <div className="px-3.5 py-2 border-b border-white/10 text-[11px] font-mono text-sky-300 flex items-center justify-between gap-2">
                <span>{activeChallenge.artifactTitle}</span>
                <span className="text-slate-400">Extrait terrain</span>
              </div>
              <pre className="p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed whitespace-pre-wrap">
                {activeChallenge.artifactCode}
              </pre>
            </div>

            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {activeChallenge.question}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {activeChallenge.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isRight = idx === activeChallenge.correctIndex;
              let rowStyle =
                'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-slate-700 dark:text-slate-200 hover:border-sky-400/60';

              if (submitted) {
                if (isRight) {
                  rowStyle =
                    'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-950 dark:text-emerald-100';
                } else if (isSelected && !isRight) {
                  rowStyle =
                    'border-rose-400 bg-rose-50/80 dark:bg-rose-500/15 text-rose-950 dark:text-rose-100';
                } else {
                  rowStyle =
                    'border-slate-200/70 dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.01] text-slate-400 dark:text-slate-500';
                }
              } else if (isSelected) {
                rowStyle =
                  'border-[#0284C7] bg-sky-50/80 dark:bg-sky-500/15 text-slate-950 dark:text-white';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={submitted}
                  onClick={() => {
                    playClick();
                    setSelectedIdx(idx);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${rowStyle}`}
                >
                  <span className="font-mono text-xs font-bold mt-0.5 shrink-0">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span className="text-sm leading-relaxed flex-1">{opt}</span>
                  {submitted && isRight && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  {submitted && isSelected && !isRight && (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {submitted && (
            <div
              className={`rounded-xl border p-4 space-y-2 ${
                isCorrect
                  ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-500/10'
                  : 'border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-500/10'
              }`}
            >
              <p
                className={`text-xs font-bold ${
                  isCorrect
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-amber-800 dark:text-amber-300'
                }`}
              >
                {isCorrect
                  ? isTodayMode
                    ? `Bravo ! Réflexe validé (+${activeChallenge.xpReward} XP)`
                    : 'Bonne réponse ! Réflexe technique validé.'
                  : 'Pas tout à fait — voici le réflexe attendu :'}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeChallenge.explanation}
              </p>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onClose();
                  onOpenIsland(activeChallenge.relatedIslandId);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:underline pt-1"
              >
                <span>Approfondir dans le cours : {getCourseName(activeChallenge.relatedIslandId)}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Footer Controls */}
          <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleNextArchive}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0284C7] dark:hover:border-sky-400 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isTodayMode ? 'S’entraîner sur un autre défi' : 'Défi suivant'}
            </button>

            {!submitted ? (
              <button
                type="button"
                disabled={selectedIdx === null}
                onClick={handleValidate}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-40 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Valider mon analyse</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  if (!isCorrect) {
                    setSelectedIdx(null);
                    setSubmitted(false);
                  } else {
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-sky-500 hover:bg-slate-800 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold transition-colors"
              >
                {isCorrect ? 'Terminer' : 'Réessayer'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
