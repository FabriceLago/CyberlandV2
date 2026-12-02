import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  computePlacementResult,
  PLACEMENT_QUESTIONS,
  PlacementProfileResult,
  SKILL_PILLAR_META,
  SkillPillar,
} from '../data/placementAndDailyData';
import { CareerTrack, getCourseName } from '../data/courseData';
import { playClick } from '../utils/sound';

interface PlacementTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingProfile: PlacementProfileResult | null;
  onCompleteProfile: (profile: PlacementProfileResult) => void;
  onApplyTrackAndOpenCourse: (trackId: CareerTrack['id'], islandId: number) => void;
}

const PILLAR_ORDER: SkillPillar[] = ['network', 'systems', 'cloud', 'soc'];

export const PlacementTestModal: React.FC<PlacementTestModalProps> = ({
  isOpen,
  onClose,
  existingProfile,
  onCompleteProfile,
  onApplyTrackAndOpenCourse,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<PlacementProfileResult | null>(existingProfile);
  const [takingTest, setTakingTest] = useState(!existingProfile);

  useEffect(() => {
    if (!isOpen) return;
    if (existingProfile) {
      setResult(existingProfile);
      setTakingTest(false);
    } else {
      setStepIndex(0);
      setAnswers({});
      setResult(null);
      setTakingTest(true);
    }
  }, [isOpen, existingProfile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentQ = PLACEMENT_QUESTIONS[stepIndex];
  const selectedOption = currentQ ? answers[currentQ.id] : undefined;
  const isLastQuestion = stepIndex === PLACEMENT_QUESTIONS.length - 1;

  const handleRestart = () => {
    playClick();
    setStepIndex(0);
    setAnswers({});
    setResult(null);
    setTakingTest(true);
  };

  const handleSelectOption = (optionIdx: number) => {
    playClick();
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionIdx }));
  };

  const handleNext = () => {
    playClick();
    if (!isLastQuestion) {
      setStepIndex((i) => i + 1);
      return;
    }
    const computed = computePlacementResult(answers);
    setResult(computed);
    setTakingTest(false);
    onCompleteProfile(computed);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Test de positionnement Cyberland"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Banner */}
        <div className="bg-[#0A1324] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 text-[#38BDF8] inline-flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-mono text-sky-400">
                Diagnostic d’entrée · 8 mises en situation · 2 min
              </p>
              <h2 className="font-display text-lg font-bold tracking-tight truncate">
                Test de positionnement Cyberland
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le diagnostic"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {takingTest && currentQ ? (
            <>
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#0284C7] dark:text-sky-400">
                    {currentQ.pillarLabel}
                  </span>
                  <span className="font-mono tabular-nums">
                    Question {stepIndex + 1} / {PLACEMENT_QUESTIONS.length}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#0284C7] dark:bg-sky-400 transition-all duration-300"
                    style={{
                      width: `${((stepIndex + 1) / PLACEMENT_QUESTIONS.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Prompt */}
              <div className="space-y-3">
                <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {currentQ.prompt}
                </h3>
                {currentQ.contextSnippet && (
                  <pre className="rounded-xl bg-[#0A1324] text-sky-200 px-4 py-3 text-xs font-mono overflow-x-auto border border-sky-500/20">
                    {currentQ.contextSnippet}
                  </pre>
                )}
              </div>

              {/* Choices */}
              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const chosen = selectedOption === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                        chosen
                          ? 'border-[#0284C7] bg-sky-50/80 dark:bg-sky-500/15 text-slate-950 dark:text-white'
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-slate-700 dark:text-slate-200 hover:border-sky-400/60'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full border font-mono text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5 ${
                          chosen
                            ? 'bg-[#0284C7] border-[#0284C7] text-white'
                            : 'border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Controls */}
              <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => {
                    playClick();
                    setStepIndex((i) => Math.max(0, i - 1));
                  }}
                  className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] disabled:opacity-40 transition-colors"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  disabled={selectedOption === undefined}
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-40 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>{isLastQuestion ? 'Voir mon diagnostic' : 'Question suivante'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : result ? (
            <>
              {/* Result Verdict */}
              <div className="space-y-2 pb-4 border-b border-slate-200 dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Diagnostic enregistré · +50 XP bonus
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    Score : {result.totalScore} / {result.maxScore}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {result.levelLabel}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {result.levelSummary}
                </p>
              </div>

              {/* 4-Pillar Skill Bars */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Profil par pilier technique
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PILLAR_ORDER.map((pillar) => {
                    const pct = result.pillarScores[pillar];
                    return (
                      <div
                        key={pillar}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {SKILL_PILLAR_META[pillar].shortLabel}
                          </span>
                          <span className="font-mono font-bold tabular-nums text-[#0284C7] dark:text-sky-400">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              pct >= 100
                                ? 'bg-emerald-500'
                                : pct >= 50
                                ? 'bg-[#0284C7] dark:bg-sky-400'
                                : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.max(8, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommended Track + Priority Courses */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Parcours recommandé :{' '}
                    <span className="text-[#0284C7] dark:text-sky-400">
                      {result.recommendedTrackLabel}
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {result.priorityIslandIds.map((islandId, i) => (
                    <button
                      key={islandId}
                      type="button"
                      onClick={() => {
                        playClick();
                        onApplyTrackAndOpenCourse(result.recommendedTrackId, islandId);
                        onClose();
                      }}
                      className="text-left p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-[#0284C7] dark:hover:border-sky-400 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          Priorité 0{i + 1} · Cours #{islandId}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {getCourseName(islandId)}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#0284C7] dark:text-sky-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.06] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Refaire le test
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onApplyTrackAndOpenCourse(
                      result.recommendedTrackId,
                      result.priorityIslandIds[0] ?? 1
                    );
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <span>Appliquer ce parcours et démarrer</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
