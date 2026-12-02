import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Flame,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  getActiveWeeklyChallenge,
  getLeagueForXp,
  LEAGUE_TIERS,
} from '../../data/proSuiteData';
import { playClick, playError, playVictory } from '../../utils/sound';

const WEEKLY_DONE_STORAGE_KEY = 'cyberland_weekly_completed_v1';

interface WeeklyLeaguesPanelProps {
  totalXp: number;
  dailyStreak: number;
  ctfFlagsCount: number;
  onAwardXp: (xp: number) => void;
  onOpenIsland: (islandId: number) => void;
}

export const WeeklyLeaguesPanel: React.FC<WeeklyLeaguesPanelProps> = ({
  totalXp,
  dailyStreak,
  ctfFlagsCount,
  onAwardXp,
  onOpenIsland,
}) => {
  const { challenge, weekInfo } = useMemo(() => getActiveWeeklyChallenge(), []);
  const league = useMemo(() => getLeagueForXp(totalXp), [totalXp]);

  const [completedWeeks, setCompletedWeeks] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(WEEKLY_DONE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const alreadyCompletedThisWeek = completedWeeks.includes(weekInfo.key);

  const handleSelectAnswer = (idx: number) => {
    setPickedIndex(idx);
    if (idx === challenge.correctIndex) {
      playVictory();
      if (!alreadyCompletedThisWeek) {
        const next = [...completedWeeks, weekInfo.key];
        setCompletedWeeks(next);
        try {
          window.localStorage.setItem(WEEKLY_DONE_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        onAwardXp(challenge.xpReward);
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
            Semaine {weekInfo.key} · {league.current.name} · Série quotidienne : {dailyStreak} j · {completedWeeks.length} défi(s) hebdo validé(s)
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Défi Hebdomadaire &amp; Progression en Ligues
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Un nouveau scénario opérationnel chaque semaine pour entretenir vos réflexes d’analyste et grimper les 6 ligues de Cyberland.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Weekly Scenario Card */}
        <section className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#0284C7] dark:text-sky-400">
              <Calendar className="w-4 h-4" />
              <span>
                Défi {weekInfo.key} · {challenge.theme} · +{challenge.xpReward} XP
              </span>
            </div>
            {alreadyCompletedThisWeek && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Validé cette semaine
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {challenge.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {challenge.scenario}
            </p>
          </div>

          <pre className="p-4 rounded-lg bg-[#0A1324] border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed whitespace-pre-wrap">
            {challenge.evidence}
          </pre>

          <div className="space-y-3">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {challenge.question}
            </div>
            <div className="space-y-2">
              {challenge.options.map((opt, idx) => {
                const answered = pickedIndex !== null;
                let cls =
                  'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#0284C7]';
                if (answered && idx === challenge.correctIndex) {
                  cls =
                    'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold';
                } else if (answered && pickedIndex === idx && idx !== challenge.correctIndex) {
                  cls =
                    'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectAnswer(idx)}
                    className={`w-full text-start px-4 py-3 text-sm rounded-lg border transition-colors ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {pickedIndex !== null && (
              <div
                className={`p-4 rounded-lg border text-xs leading-relaxed flex items-start gap-2.5 ${
                  pickedIndex === challenge.correctIndex
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800/60 text-rose-900 dark:text-rose-200'
                }`}
              >
                {pickedIndex === challenge.correctIndex ? (
                  <Award className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div className="space-y-2">
                  <p>{challenge.explanation}</p>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onOpenIsland(challenge.relatedIslandId);
                    }}
                    className="inline-flex items-center gap-1 font-semibold underline"
                  >
                    Approfondir dans le cours #{challenge.relatedIslandId}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* League Progression Ladder */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Votre ligue actuelle
                </div>
                <div className={`font-display text-xl font-bold ${league.current.accentClass}`}>
                  {league.current.name}
                </div>
              </div>
              <Trophy className="w-6 h-6 text-amber-500 shrink-0" />
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">{league.current.perk}</p>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400">
                <span>{totalXp.toLocaleString('fr-FR')} XP</span>
                <span>
                  {league.next
                    ? `${league.xpToNext.toLocaleString('fr-FR')} XP avant ${league.next.name}`
                    : 'Palier maximal atteint'}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0284C7] transition-all"
                  style={{ width: `${Math.max(4, league.progressPercent)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 dark:border-white/[0.08] text-xs">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Série : {dailyStreak} jour(s)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Award className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span>Flags CTF : {ctfFlagsCount}</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-3">
            <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              Paliers de Ligues Cyberland
            </div>
            <div className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
              {LEAGUE_TIERS.map((tier) => {
                const unlocked = totalXp >= tier.minXp;
                const isCurrent = tier.id === league.current.id;
                return (
                  <div
                    key={tier.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div
                        className={`font-semibold ${
                          isCurrent
                            ? tier.accentClass
                            : unlocked
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {tier.name} {isCurrent ? '· Actuelle' : ''}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {tier.perk}
                      </div>
                    </div>
                    <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                      {tier.minXp.toLocaleString('fr-FR')} XP
                    </span>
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
