import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  WAR_ROOM_SCENARIOS,
  WarRoomDecisionOption,
  WarRoomScenario,
} from '../../data/proSuiteData';
import { playClick, playError, playSuccess, playVictory } from '../../utils/sound';

interface WarRoomPanelProps {
  bestScore: number;
  onCompleteSession: (score: number, xpEarned: number, contained: boolean) => void;
}

interface DecisionRecord {
  waveId: string;
  waveTitle: string;
  mitre: string;
  option: WarRoomDecisionOption;
}

export const WarRoomPanel: React.FC<WarRoomPanelProps> = ({
  bestScore,
  onCompleteSession,
}) => {
  const [scenarioId, setScenarioId] = useState<string>(WAR_ROOM_SCENARIOS[0].id);
  const [phase, setPhase] = useState<'ready' | 'running' | 'finished'>('ready');
  const [paused, setPaused] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(WAR_ROOM_SCENARIOS[0].durationSec);
  const [waveIndex, setWaveIndex] = useState(0);
  const [health, setHealth] = useState(100);
  const [downtimeMin, setDowntimeMin] = useState(0);
  const [score, setScore] = useState(0);
  const [decisions, setDecisions] = useState<DecisionRecord[]>([]);
  const [alertLog, setAlertLog] = useState<string[]>(WAR_ROOM_SCENARIOS[0].initialAlerts);

  const scenario: WarRoomScenario = useMemo(
    () => WAR_ROOM_SCENARIOS.find((s) => s.id === scenarioId) ?? WAR_ROOM_SCENARIOS[0],
    [scenarioId]
  );

  const resetForScenario = (target: WarRoomScenario, startNow: boolean) => {
    setScenarioId(target.id);
    setSecondsLeft(target.durationSec);
    setWaveIndex(0);
    setHealth(100);
    setDowntimeMin(0);
    setScore(0);
    setDecisions([]);
    setAlertLog(target.initialAlerts);
    setPaused(false);
    setPhase(startNow ? 'running' : 'ready');
  };

  useEffect(() => {
    if (phase !== 'running' || paused) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhase('finished');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, paused]);

  const currentWave = scenario.waves[waveIndex];

  const handleChooseOption = (option: WarRoomDecisionOption) => {
    if (!currentWave || phase !== 'running') return;

    const nextHealth = Math.max(0, Math.min(100, health + option.healthDelta));
    const nextDowntime = Math.max(0, downtimeMin + option.downtimeDeltaMin);
    const nextScore = Math.min(100, score + option.scoreDelta);
    const nextDecisions: DecisionRecord[] = [
      ...decisions,
      {
        waveId: currentWave.id,
        waveTitle: currentWave.alertTitle,
        mitre: currentWave.mitreTechnique,
        option,
      },
    ];

    setHealth(nextHealth);
    setDowntimeMin(nextDowntime);
    setScore(nextScore);
    setDecisions(nextDecisions);
    setAlertLog((prev) => [
      `[${currentWave.timeLabel}] Action : ${option.label}`,
      `[${currentWave.timeLabel}] Effet : ${option.outcomeFeedback}`,
      ...prev,
    ]);

    if (option.nis2Compliant) {
      playSuccess();
    } else {
      playError();
    }

    if (waveIndex + 1 >= scenario.waves.length) {
      const timeBonus = secondsLeft > 60 ? 5 : 0;
      const finalScore = Math.min(100, nextScore + timeBonus);
      setScore(finalScore);
      setPhase('finished');
      const contained = finalScore >= 70 && nextHealth >= 60;
      const earnedXp = Math.round((finalScore / 100) * scenario.xpReward);
      if (contained) {
        playVictory();
      }
      onCompleteSession(finalScore, earnedXp, contained);
    } else {
      setWaveIndex((w) => w + 1);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Salle de Crise SOC · Simulation chronométrée · Meilleur score : {bestScore}/100
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Incident Response War Room
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Prenez les bonnes décisions techniques et réglementaires (NIS 2 / RGPD) sous pression. Chaque choix modifie immédiatement la santé du SI, le temps d’arrêt métier et votre score de résilience.
          </p>
        </div>

        {/* Scenario switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-white/[0.05] rounded-lg self-start">
          {WAR_ROOM_SCENARIOS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playClick();
                resetForScenario(item, false);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                scenario.id === item.id
                  ? 'bg-white dark:bg-[#0F1626] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Crise {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08]">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#0284C7]" />
            Chrono cellule de crise
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatTimer(secondsLeft)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Systèmes sains</div>
          <div
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              health >= 75
                ? 'text-emerald-600 dark:text-emerald-400'
                : health >= 50
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {health}%
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Arrêt métier estimé</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {downtimeMin} min
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Score de résilience</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0369A1] dark:text-sky-400 tabular-nums">
            {score}/100
          </div>
        </div>
      </div>

      {/* Main Crisis Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-5">
          {phase === 'ready' && (
            <div className="p-6 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-4">
              <div className="text-xs font-mono text-rose-600 dark:text-rose-400 font-semibold">
                Briefing d’urgence · {scenario.organization}
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {scenario.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {scenario.summary}
              </p>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {scenario.waves.length} vagues de décisions · Durée max {Math.round(scenario.durationSec / 60)} min · Jusqu’à +{scenario.xpReward} XP
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  resetForScenario(scenario, true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
              >
                <Play className="w-4 h-4" />
                Lancer la simulation de crise
              </button>
            </div>
          )}

          {phase === 'running' && currentWave && (
            <div className="p-6 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Vague {waveIndex + 1}/{scenario.waves.length} · {currentWave.timeLabel} · {currentWave.source}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setPaused((p) => !p);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    {paused ? 'Reprendre' : 'Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      resetForScenario(scenario, false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Réinitialiser
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-rose-600 dark:text-rose-400">
                  <ShieldAlert className="w-4 h-4" />
                  <span>
                    Priorité {currentWave.severity} · {currentWave.mitreTechnique}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {currentWave.alertTitle}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentWave.alertDetail}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {currentWave.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={paused}
                    onClick={() => handleChooseOption(opt)}
                    className="w-full text-start p-4 rounded-xl border border-slate-200 dark:border-white/10 hover:border-[#0284C7] dark:hover:border-sky-400 hover:bg-sky-50/50 dark:hover:bg-sky-500/10 transition-colors disabled:opacity-50"
                  >
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">
                      {opt.label}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {opt.rationale}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'finished' && (
            <div className="p-6 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Débriefing post-crise · {scenario.organization}
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {score >= 70 && health >= 60
                      ? 'Incident contenu avec succès'
                      : 'Incident partiellement contenu — améliorations requises'}
                  </h3>
                </div>
                {score >= 70 && health >= 60 ? (
                  <ShieldCheck className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-7 h-7 text-amber-600 dark:text-amber-400 shrink-0" />
                )}
              </div>

              <div className="divide-y divide-slate-200/70 dark:divide-white/[0.08]">
                {decisions.map((d) => (
                  <div key={d.waveId} className="py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                      <span>{d.mitre}</span>
                      <span
                        className={
                          d.option.nis2Compliant
                            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                            : 'text-rose-600 dark:text-rose-400 font-semibold'
                        }
                      >
                        {d.option.nis2Compliant ? 'Décision conforme' : 'Risque critique'}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {d.option.label}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {d.option.outcomeFeedback}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  resetForScenario(scenario, true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Rejouer cette crise
              </button>
            </div>
          )}
        </div>

        {/* Live SIEM / EDR Timeline Feed */}
        <aside className="lg:col-span-5 space-y-3">
          <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#0A1324]">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs font-mono text-sky-300">
              <span>Journal SIEM / EDR en direct</span>
              <span>{alertLog.length} événements</span>
            </div>
            <div className="p-4 space-y-2.5 max-h-[420px] overflow-y-auto font-mono text-xs text-slate-200 leading-relaxed">
              {alertLog.map((line, i) => (
                <div
                  key={`${i}-${line.slice(0, 18)}`}
                  className="pb-2.5 border-b border-white/[0.06] last:border-b-0 last:pb-0"
                >
                  {line}
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
            <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#0284C7]" />
              Repères réglementaires NIS 2 / RGPD
            </div>
            <p>
              Alerte précoce CSIRT/ANSSI sous <strong>24 heures</strong>, notification détaillée sous <strong>72 heures</strong> (CNIL si données personnelles impactées) et rapport final sous 1 mois.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
