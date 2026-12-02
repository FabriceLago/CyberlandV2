import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Flag,
  HelpCircle,
  Lock,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import { CTF_CHALLENGES, CtfChallenge } from '../../data/proSuiteData';
import { playClick, playError, playSuccess, playVictory } from '../../utils/sound';

interface CtfArenaPanelProps {
  capturedFlagIds: string[];
  onCaptureFlag: (flagId: string, xp: number) => void;
  onOpenIsland: (islandId: number) => void;
}

export const CtfArenaPanel: React.FC<CtfArenaPanelProps> = ({
  capturedFlagIds,
  onCaptureFlag,
  onOpenIsland,
}) => {
  const [selectedId, setSelectedId] = useState<string>(CTF_CHALLENGES[0].id);
  const [inputsByStage, setInputsByStage] = useState<Record<string, string>>({});
  const [feedbackByStage, setFeedbackByStage] = useState<
    Record<string, { ok: boolean; message: string }>
  >({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  const activeChallenge: CtfChallenge = useMemo(
    () => CTF_CHALLENGES.find((c) => c.id === selectedId) ?? CTF_CHALLENGES[0],
    [selectedId]
  );

  const totalStages = useMemo(
    () => CTF_CHALLENGES.reduce((sum, c) => sum + c.stages.length, 0),
    []
  );
  const solvedTotal = useMemo(
    () =>
      CTF_CHALLENGES.reduce(
        (sum, c) => sum + c.stages.filter((s) => capturedFlagIds.includes(s.id)).length,
        0
      ),
    [capturedFlagIds]
  );

  const handleSubmitFlag = (stageId: string, stageIdx: number) => {
    const stage = activeChallenge.stages[stageIdx];
    if (!stage) return;

    const raw = (inputsByStage[stageId] ?? '').trim();
    if (!raw) {
      playError();
      setFeedbackByStage((prev) => ({
        ...prev,
        [stageId]: { ok: false, message: 'Saisissez un FLAG au format FLAG{...} avant de valider.' },
      }));
      return;
    }

    const normalized = raw.toUpperCase();
    const matched = stage.acceptedAnswers.some((a) => a.toUpperCase() === normalized);

    if (matched) {
      const alreadyCaptured = capturedFlagIds.includes(stage.id);
      const perStageXp = Math.max(
        20,
        Math.round(activeChallenge.xpReward / activeChallenge.stages.length) -
          (revealedHints[stage.id] ? stage.hintCostXp : 0)
      );
      if (!alreadyCaptured) {
        onCaptureFlag(stage.id, perStageXp);
      }
      const nextSolvedCount =
        activeChallenge.stages.filter((s) => capturedFlagIds.includes(s.id) || s.id === stage.id)
          .length;
      if (nextSolvedCount === activeChallenge.stages.length) {
        playVictory();
      } else {
        playSuccess();
      }
      setFeedbackByStage((prev) => ({
        ...prev,
        [stageId]: {
          ok: true,
          message: alreadyCaptured
            ? 'Flag déjà validé.'
            : `Flag validé (+${perStageXp} XP). ${stage.explanation}`,
        },
      }));
    } else {
      playError();
      setFeedbackByStage((prev) => ({
        ...prev,
        [stageId]: {
          ok: false,
          message: 'Flag incorrect. Vérifiez l’artefact technique ou consultez l’indice.',
        },
      }));
    }
  };

  return (
    <div className="space-y-8">
      {/* Summary Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Arène Capture The Flag · {CTF_CHALLENGES.length} scénarios multi-étapes · {solvedTotal}/{totalStages} flags capturés
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Chaînes d’attaque &amp; Capture de Flags
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Enchaînez reconnaissance, investigation de logs/PCAP et remédiation sur des scénarios réalistes. Chaque étape validée débloque la suivante et crédite votre XP.
          </p>
        </div>
        <div className="text-sm font-mono font-semibold text-[#0284C7] dark:text-sky-400 tabular-nums shrink-0">
          {Math.round((solvedTotal / Math.max(1, totalStages)) * 100)}% complété
        </div>
      </div>

      {/* Layout: Challenge Selector + Active Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-4 space-y-2">
          {CTF_CHALLENGES.map((challenge) => {
            const solvedCount = challenge.stages.filter((s) =>
              capturedFlagIds.includes(s.id)
            ).length;
            const isComplete = solvedCount === challenge.stages.length;
            const isActive = challenge.id === activeChallenge.id;
            return (
              <button
                key={challenge.id}
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedId(challenge.id);
                }}
                className={`w-full text-start p-4 rounded-xl border transition-colors ${
                  isActive
                    ? 'bg-sky-50/70 dark:bg-sky-500/10 border-[#0284C7] dark:border-sky-400'
                    : 'bg-white dark:bg-[#0F1626] border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span>
                    {challenge.code} · {challenge.category}
                  </span>
                  <span className={isComplete ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''}>
                    {solvedCount}/{challenge.stages.length}
                  </span>
                </div>
                <div className="mt-1 font-display font-semibold text-sm text-slate-900 dark:text-white leading-snug">
                  {challenge.title}
                </div>
                <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {challenge.difficulty} · {challenge.estimatedMinutes} min · +{challenge.xpReward} XP
                </div>
              </button>
            );
          })}
        </aside>

        <section className="lg:col-span-8 space-y-6">
          <div className="pb-5 border-b border-slate-200/80 dark:border-white/[0.08] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-mono text-[#0284C7] dark:text-sky-400 font-semibold">
                {activeChallenge.code} · {activeChallenge.category} · {activeChallenge.difficulty}
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenIsland(activeChallenge.relatedIslandId);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] dark:text-sky-400 hover:underline"
              >
                Revoir le cours associé (#{activeChallenge.relatedIslandId})
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {activeChallenge.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeChallenge.briefing}
            </p>
          </div>

          <div className="space-y-6">
            {activeChallenge.stages.map((stage, idx) => {
              const isSolved = capturedFlagIds.includes(stage.id);
              const prevSolved =
                idx === 0 || capturedFlagIds.includes(activeChallenge.stages[idx - 1].id);
              const fb = feedbackByStage[stage.id];
              const hintVisible = Boolean(revealedHints[stage.id]);

              return (
                <div
                  key={stage.id}
                  className={`p-5 rounded-xl border transition-colors ${
                    isSolved
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-800/60'
                      : prevSolved
                      ? 'bg-white dark:bg-[#0F1626] border-slate-200/90 dark:border-white/[0.08]'
                      : 'bg-slate-50/80 dark:bg-white/[0.02] border-slate-200/60 dark:border-white/[0.05] opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        Étape {idx + 1} · {stage.phase}
                      </div>
                      <h4 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                        {stage.title}
                      </h4>
                    </div>
                    {isSolved ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Capturé
                      </span>
                    ) : !prevSolved ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                        <Lock className="w-3.5 h-3.5" />
                        Étape précédente requise
                      </span>
                    ) : null}
                  </div>

                  {prevSolved && (
                    <div className="mt-3 space-y-4">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {stage.prompt}
                      </p>

                      {/* Technical Artifact */}
                      <div className="rounded-lg overflow-hidden border border-slate-800 bg-[#0A1324]">
                        <div className="px-3.5 py-2 border-b border-white/10 flex items-center gap-2 text-xs font-mono text-sky-300">
                          <Terminal className="w-3.5 h-3.5" />
                          <span>{stage.artifactTitle}</span>
                        </div>
                        <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed whitespace-pre">
                          {stage.artifactContent}
                        </pre>
                      </div>

                      {!isSolved ? (
                        <div className="space-y-3">
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleSubmitFlag(stage.id, idx);
                            }}
                            className="flex flex-col sm:flex-row gap-2.5"
                          >
                            <input
                              type="text"
                              value={inputsByStage[stage.id] ?? ''}
                              onChange={(e) =>
                                setInputsByStage((prev) => ({
                                  ...prev,
                                  [stage.id]: e.target.value,
                                }))
                              }
                              placeholder="FLAG{...}"
                              aria-label={`Flag étape ${idx + 1}`}
                              className="flex-1 px-3.5 py-2 text-sm font-mono rounded-lg bg-white dark:bg-[#070D19] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                            />
                            <button
                              type="submit"
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap"
                            >
                              <Flag className="w-4 h-4" />
                              Valider le flag
                            </button>
                          </form>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                playClick();
                                setRevealedHints((prev) => ({ ...prev, [stage.id]: true }));
                              }}
                              disabled={hintVisible}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-60"
                            >
                              <HelpCircle className="w-3.5 h-3.5" />
                              {hintVisible
                                ? 'Indice affiché'
                                : `Afficher un indice (-${stage.hintCostXp} XP)`}
                            </button>
                          </div>

                          {hintVisible && (
                            <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-lg px-3.5 py-2.5">
                              Indice : {stage.hint}
                            </p>
                          )}

                          {fb && !fb.ok && (
                            <div className="flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{fb.message}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-start gap-2.5 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 rounded-lg px-3.5 py-2.5">
                          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            <strong className="font-mono">{stage.expectedFlag}</strong> — {stage.explanation}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
