import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Target,
  XCircle,
} from 'lucide-react';
import { getShortCourseName } from '../../data/courseData';
import {
  CERTIFICATION_TRACKS,
  CertificationTrack,
} from '../../data/proSuiteData';
import { playClick, playError, playSuccess } from '../../utils/sound';

interface CertificationRadarPanelProps {
  completedIslands: number[];
  bestExamScore: number | null;
  onOpenIsland: (islandId: number) => void;
  onAwardXp: (xp: number) => void;
}

export const CertificationRadarPanel: React.FC<CertificationRadarPanelProps> = ({
  completedIslands,
  bestExamScore,
  onOpenIsland,
  onAwardXp,
}) => {
  const [selectedCertId, setSelectedCertId] = useState<CertificationTrack['id']>('security-plus');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [rewardedQuestions, setRewardedQuestions] = useState<Record<string, boolean>>({});

  const activeCert = useMemo(
    () => CERTIFICATION_TRACKS.find((c) => c.id === selectedCertId) ?? CERTIFICATION_TRACKS[0],
    [selectedCertId]
  );

  const domainStats = useMemo(() => {
    return activeCert.domains.map((domain) => {
      const done = domain.islandIds.filter((id) => completedIslands.includes(id));
      const missing = domain.islandIds.filter((id) => !completedIslands.includes(id));
      const pct = Math.round((done.length / Math.max(1, domain.islandIds.length)) * 100);
      return {
        ...domain,
        doneCount: done.length,
        totalCount: domain.islandIds.length,
        missing,
        pct,
      };
    });
  }, [activeCert, completedIslands]);

  const weightedReadiness = useMemo(() => {
    const totalWeight = domainStats.reduce((s, d) => s + d.weightPercent, 0);
    if (totalWeight === 0) return 0;
    const weighted = domainStats.reduce((s, d) => s + d.pct * d.weightPercent, 0);
    return Math.round(weighted / totalWeight);
  }, [domainStats]);

  const handleSelectOption = (questionId: string, optionIndex: number, correctIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    if (optionIndex === correctIndex) {
      playSuccess();
      if (!rewardedQuestions[questionId]) {
        setRewardedQuestions((prev) => ({ ...prev, [questionId]: true }));
        onAwardXp(30);
      }
    } else {
      playError();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Radar Certifications · Aligné sur vos {completedIslands.length}/44 cours validés
            {bestExamScore !== null ? ` · Meilleur examen blanc : ${bestExamScore}/20` : ''}
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Préparation aux Certifications Officielles
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Mesurez automatiquement votre couverture des domaines officiels (Security+, CCNA, SC-200, BTL1, CKA/CKS), lancez les cours manquants en un clic et entraînez-vous sur des questions ciblées.
          </p>
        </div>
      </div>

      {/* Certification Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {CERTIFICATION_TRACKS.map((cert) => {
          const allIds = Array.from(new Set(cert.domains.flatMap((d) => d.islandIds)));
          const doneCount = allIds.filter((id) => completedIslands.includes(id)).length;
          const pct = Math.round((doneCount / Math.max(1, allIds.length)) * 100);
          const isActive = cert.id === activeCert.id;

          return (
            <button
              key={cert.id}
              type="button"
              onClick={() => {
                playClick();
                setSelectedCertId(cert.id);
              }}
              className={`text-start p-4 rounded-xl border transition-colors ${
                isActive
                  ? 'bg-sky-50/70 dark:bg-sky-500/10 border-[#0284C7] dark:border-sky-400'
                  : 'bg-white dark:bg-[#0F1626] border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                <span>{cert.code}</span>
                <span className="font-semibold text-[#0369A1] dark:text-sky-400 tabular-nums">
                  {pct}%
                </span>
              </div>
              <div className="mt-1 font-display font-semibold text-sm text-slate-900 dark:text-white leading-snug">
                {cert.name}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {cert.vendor}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Certification Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 space-y-5">
          <div className="p-6 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono text-[#0369A1] dark:text-sky-400 font-semibold">
                  {activeCert.vendor} · {activeCert.code} · {activeCert.level}
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {activeCert.name}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {activeCert.summary}
                </p>
              </div>
              <div className="text-end shrink-0">
                <div className="text-xs text-slate-500 dark:text-slate-400">Préparation pondérée</div>
                <div className="font-mono text-3xl font-bold text-[#0369A1] dark:text-sky-400 tabular-nums">
                  {weightedReadiness}%
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-2 border-t border-slate-200/70 dark:border-white/[0.08]">
              {domainStats.map((d) => (
                <div key={d.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {d.label}{' '}
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        (Poids {d.weightPercent}%)
                      </span>
                    </div>
                    <div className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
                      {d.doneCount}/{d.totalCount} · {d.pct}%
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        d.pct >= 80
                          ? 'bg-emerald-500'
                          : d.pct >= 40
                          ? 'bg-[#0284C7]'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(4, d.pct)}%` }}
                    />
                  </div>
                  {d.missing.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">À réviser :</span>
                      {d.missing.slice(0, 3).map((islandId) => (
                        <button
                          key={islandId}
                          type="button"
                          onClick={() => {
                            playClick();
                            onOpenIsland(islandId);
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-[#0369A1] dark:text-sky-400 hover:underline"
                        >
                          #{islandId} {getShortCourseName(islandId)}
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tous les modules Cyberland de ce domaine sont validés.
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Targeted Certification Questions */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#0284C7]" />
                Mini-test calibré {activeCert.code} · +30 XP / bonne réponse
              </div>
              <h4 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Questions types d’examen
              </h4>
            </div>

            <div className="space-y-5 divide-y divide-slate-200/70 dark:divide-white/[0.08]">
              {activeCert.sampleQuestions.map((q, qIdx) => {
                const picked = selectedAnswers[q.id];
                const answered = picked !== undefined;
                const isRight = picked === q.correctIndex;
                return (
                  <div key={q.id} className={qIdx > 0 ? 'pt-5 space-y-3' : 'space-y-3'}>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Question {qIdx + 1} · {q.domainLabel}
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {q.question}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = picked === optIdx;
                        let style =
                          'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#0284C7]';
                        if (answered && optIdx === q.correctIndex) {
                          style =
                            'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold';
                        } else if (answered && isSelected && optIdx !== q.correctIndex) {
                          style =
                            'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectOption(q.id, optIdx, q.correctIndex)}
                            className={`w-full text-start px-3.5 py-2 text-xs rounded-lg border transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div
                        className={`flex items-start gap-2 text-xs ${
                          isRight
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {isRight ? (
                          <Award className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <span>{q.explanation}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
