import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Brain,
  Calendar,
  CheckCircle2,
  Cpu,
  Download,
  Flame,
  FolderTree,
  GraduationCap,
  Layers,
  Network,
  NotebookPen,
  Play,
  Radar,
  Shield,
  ShieldCheck,
  Siren,
  Snowflake,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import {
  CAREER_TRACKS,
  CareerTrack,
  getOrderedIslandsForTrack,
  getShortCourseName,
  ISLANDS,
} from '../data/courseData';
import { getRoomTasksForIsland } from '../data/courseRoomTasksData';
import { LabTab } from './LabsHubView';
import { SkillsMatrixPanel } from './SkillsMatrixPanel';
import { SrsFlashcardsPanel } from './SrsFlashcardsPanel';
import { CertInterviewPanel } from './CertInterviewPanel';
import { TeamCohortPanel } from './TeamCohortPanel';
import {
  applyStreakFreezeForYesterday,
  computeStreakStats,
  getIsoWeekKey,
  HUB_UPDATE_EVENT,
  LearningHubState,
  loadLearningHubState,
  toggleCourseBookmark,
  updateLearningHubState,
} from '../utils/learningHubStorage';
import { playClick, playError, playSuccess } from '../utils/sound';

interface DashboardHubViewProps {
  user: User | null;
  learnerName: string;
  selectedTrackId: CareerTrack['id'];
  completedIslands: number[];
  starsByIsland: Record<number, number>;
  totalXp: number;
  bestExamScore: number | null;
  dailyStreak: number;
  completedMissionIds: string[];
  ctfCapturedFlagIds: string[];
  onSelectTrack: (trackId: CareerTrack['id']) => void;
  onOpenIsland: (islandId: number) => void;
  onOpenLab: (lab: LabTab) => void;
  onOpenDailyChallenge: () => void;
  onAwardXp: (xp: number) => void;
}

type DashboardTab =
  | 'overview'
  | 'matrix'
  | 'bookmarks'
  | 'quests'
  | 'srs'
  | 'certs'
  | 'team';
type RoomFilter = 'all' | 'in-progress' | 'bookmarked' | 'completed' | 'not-started';

interface WeeklyQuest {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  xpReward: number;
  grantsFreeze: boolean;
}

export const DashboardHubView: React.FC<DashboardHubViewProps> = ({
  user,
  learnerName,
  selectedTrackId,
  completedIslands,
  totalXp,
  bestExamScore,
  dailyStreak,
  completedMissionIds,
  ctfCapturedFlagIds,
  onSelectTrack,
  onOpenIsland,
  onOpenLab,
  onOpenDailyChallenge,
  onAwardXp,
}) => {
  const [hub, setHub] = useState<LearningHubState>(() => loadLearningHubState());
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [roomFilter, setRoomFilter] = useState<RoomFilter>('in-progress');
  const [freezeNotice, setFreezeNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const sync = () => setHub(loadLearningHubState());
    window.addEventListener(HUB_UPDATE_EVENT, sync);
    return () => window.removeEventListener(HUB_UPDATE_EVENT, sync);
  }, []);

  const weekKey = useMemo(() => getIsoWeekKey(), []);
  const streakStats = useMemo(() => computeStreakStats(hub), [hub]);
  const effectiveStreak = Math.max(dailyStreak, streakStats.currentStreak);

  const orderedTrackIslands = useMemo(
    () => getOrderedIslandsForTrack(selectedTrackId),
    [selectedTrackId]
  );
  const activeTrack = useMemo(
    () => CAREER_TRACKS.find((t) => t.id === selectedTrackId) ?? CAREER_TRACKS[0],
    [selectedTrackId]
  );

  const completedSet = useMemo(() => new Set(completedIslands), [completedIslands]);
  const trackCompletedCount = orderedTrackIslands.filter((i) => completedSet.has(i.id)).length;
  const trackPct = Math.round(
    (trackCompletedCount / Math.max(1, orderedTrackIslands.length)) * 100
  );

  const nextRecommendedIsland = useMemo(() => {
    // Prefer most recently visited unfinished course, else next in track
    const recentUnfinished = hub.recentIslandIds.find((id) => !completedSet.has(id));
    if (recentUnfinished) {
      const found = ISLANDS.find((i) => i.id === recentUnfinished);
      if (found) return found;
    }
    return (
      orderedTrackIslands.find((i) => !completedSet.has(i.id)) ?? orderedTrackIslands[0]
    );
  }, [hub.recentIslandIds, orderedTrackIslands, completedSet]);

  const totalTasksDone = useMemo(
    () => Object.values(hub.completedTasksByIsland).reduce((s, arr) => s + arr.length, 0),
    [hub.completedTasksByIsland]
  );

  const notesCount = Object.keys(hub.notesByIsland).length;
  const simRunsThisWeek = hub.simRunsByWeek[weekKey] ?? 0;

  const weeklyQuests: WeeklyQuest[] = useMemo(
    () => [
      {
        id: 'wq_active_days',
        title: `Atteindre l’objectif hebdo (${hub.weeklyGoalDays} jours actifs)`,
        description: 'Connectez-vous et pratiquez sur plusieurs jours cette semaine.',
        current: Math.min(hub.weeklyGoalDays, streakStats.activeDaysThisWeek),
        target: hub.weeklyGoalDays,
        xpReward: 120,
        grantsFreeze: true,
      },
      {
        id: 'wq_room_flags',
        title: 'Valider 3 tâches / flags dans les Rooms',
        description: 'Résolvez des tâches granulaires dans n’importe quel cours (ex. Sentinel ou Wazuh).',
        current: Math.min(3, totalTasksDone),
        target: 3,
        xpReward: 100,
        grantsFreeze: false,
      },
      {
        id: 'wq_sim_run',
        title: 'Exécuter 2 sessions sur les Simulateurs Live',
        description: 'Pratiquez Sentinel KQL, Wazuh, Cisco IOS, Pare-feu, TLS ou Kubernetes.',
        current: Math.min(2, simRunsThisWeek),
        target: 2,
        xpReward: 110,
        grantsFreeze: true,
      },
      {
        id: 'wq_notes',
        title: 'Rédiger des notes techniques sur 1 cours',
        description: 'Consignez vos commandes, requêtes KQL ou règles XML dans votre carnet personnel.',
        current: Math.min(1, notesCount),
        target: 1,
        xpReward: 75,
        grantsFreeze: false,
      },
    ],
    [hub.weeklyGoalDays, streakStats.activeDaysThisWeek, totalTasksDone, simRunsThisWeek, notesCount]
  );

  const seasonalMilestones = useMemo(
    () => [
      {
        id: 's_soc_siem',
        title: 'Opération SOC · Étape 1 : SIEM Cloud & KQL',
        detail: 'Valider le Cours 32 (Sentinel, Defender XDR & KQL) ou 2 tâches de sa Room.',
        done:
          completedSet.has(32) || (hub.completedTasksByIsland[32]?.length ?? 0) >= 2,
        xpReward: 150,
        targetIslandId: 32,
      },
      {
        id: 's_soc_wazuh',
        title: 'Opération SOC · Étape 2 : SIEM/XDR Open Source',
        detail: 'Valider le Cours 44 (Wazuh SIEM & XDR) ou 2 tâches de sa Room.',
        done:
          completedSet.has(44) || (hub.completedTasksByIsland[44]?.length ?? 0) >= 2,
        xpReward: 150,
        targetIslandId: 44,
      },
      {
        id: 's_soc_matrix',
        title: 'Opération SOC · Étape 3 : Polyvalence Analyste',
        detail: 'Valider au moins 5 cours différents du catalogue (tous paliers confondus).',
        done: completedIslands.length >= 5,
        xpReward: 200,
        targetIslandId: nextRecommendedIsland?.id ?? 1,
      },
    ],
    [completedSet, hub.completedTasksByIsland, completedIslands.length, nextRecommendedIsland]
  );

  const handleSetWeeklyGoal = (days: 3 | 5 | 7) => {
    playClick();
    setHub(updateLearningHubState((prev) => ({ ...prev, weeklyGoalDays: days })));
  };

  const handleUseStreakFreeze = () => {
    const res = applyStreakFreezeForYesterday();
    setHub(res.state);
    if (res.applied) {
      playSuccess();
      setFreezeNotice({
        ok: true,
        text: 'Streak Freeze activé sur la journée d’hier : votre série est protégée !',
      });
    } else {
      playError();
      setFreezeNotice({
        ok: false,
        text: res.reason ?? 'Impossible d’activer le Streak Freeze.',
      });
    }
  };

  const handleClaimWeeklyQuest = (q: WeeklyQuest) => {
    const claimKey = `${weekKey}:${q.id}`;
    if (hub.claimedWeeklyQuests.includes(claimKey) || q.current < q.target) return;
    playSuccess();
    setHub(
      updateLearningHubState((prev) => ({
        ...prev,
        claimedWeeklyQuests: [...prev.claimedWeeklyQuests, claimKey],
        freezeTokens: prev.freezeTokens + (q.grantsFreeze ? 1 : 0),
      }))
    );
    onAwardXp(q.xpReward);
  };

  const handleClaimSeasonMilestone = (id: string, xp: number) => {
    if (hub.claimedSeasonMilestones.includes(id)) return;
    playSuccess();
    setHub(
      updateLearningHubState((prev) => ({
        ...prev,
        claimedSeasonMilestones: [...prev.claimedSeasonMilestones, id],
        freezeTokens: prev.freezeTokens + 1,
      }))
    );
    onAwardXp(xp);
  };

  const handleToggleBookmark = (islandId: number) => {
    playClick();
    setHub(toggleCourseBookmark(islandId));
  };

  const handleExportAllNotes = () => {
    playClick();
    const entries = Object.entries(hub.notesByIsland);
    const md =
      entries.length === 0
        ? '# Carnet de Notes Cyberland\n\nAucune note enregistrée pour le moment.'
        : [
            `# Carnet de Notes Cyberland · ${learnerName}`,
            `Exporté le ${new Date().toLocaleDateString('fr-FR')}`,
            '',
            ...entries.flatMap(([idStr, body]) => {
              const id = Number(idStr);
              const isl = ISLANDS.find((i) => i.id === id);
              return [`## ${isl ? isl.title : `Cours ${id}`}`, '', body, '', '---', ''];
            }),
          ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cyberland-carnet-notes.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filtered rooms for the Bookmarks / History tab
  const filteredRooms = useMemo(() => {
    return ISLANDS.filter((island) => {
      const isDone = completedSet.has(island.id);
      const tasksDone = hub.completedTasksByIsland[island.id]?.length ?? 0;
      const isBookmarked = hub.bookmarkedIslandIds.includes(island.id);
      const isInProgress =
        !isDone &&
        (tasksDone > 0 ||
          hub.recentIslandIds.includes(island.id) ||
          Boolean(hub.notesByIsland[island.id]));

      if (roomFilter === 'in-progress') return isInProgress;
      if (roomFilter === 'bookmarked') return isBookmarked;
      if (roomFilter === 'completed') return isDone;
      if (roomFilter === 'not-started') return !isDone && !isInProgress;
      return true;
    });
  }, [roomFilter, completedSet, hub]);

  const weeklyGoalPct = Math.min(
    100,
    Math.round((streakStats.activeDaysThisWeek / hub.weeklyGoalDays) * 100)
  );

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header + Navigation Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="font-semibold text-[#0369A1] dark:text-sky-400">
              Tableau de bord Cyberland
            </span>
            <span aria-hidden="true">·</span>
            <span>{totalXp.toLocaleString('fr-FR')} XP</span>
            <span aria-hidden="true">·</span>
            <span>Série {effectiveStreak} j</span>
            <span aria-hidden="true">·</span>
            <span>
              {completedIslands.length}/{ISLANDS.length} cours validés
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            Bon retour, {learnerName}
          </h1>
        </div>

        {/* Clean segmented dashboard tabs */}
        <div
          role="tablist"
          aria-label="Sections du tableau de bord"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 self-start lg:self-auto"
        >
          {(
            [
              { id: 'overview', label: 'Vue d’ensemble', icon: Target },
              { id: 'matrix', label: 'Matrice & MITRE', icon: Layers },
              { id: 'srs', label: 'Révision SRS', icon: Brain },
              { id: 'certs', label: 'Certifs & Entretiens', icon: GraduationCap },
              { id: 'team', label: 'Équipe / Classe', icon: Users },
              {
                id: 'bookmarks',
                label: `Favoris (${hub.bookmarkedIslandIds.length})`,
                icon: Bookmark,
              },
              { id: 'quests', label: 'Quêtes', icon: Trophy },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playClick();
                  setActiveTab(tab.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#0369A1] dark:text-sky-400 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW (TryHackMe-style Command Dashboard) */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Row 1: Continue Learning + Weekly Goal & Streak Freeze */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 cols: Continue Learning & Active Path */}
            <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-[#0369A1] dark:text-sky-400">
                    Reprendre l’apprentissage · Parcours actif
                  </span>
                  <select
                    aria-label="Changer de parcours métier"
                    value={selectedTrackId}
                    onChange={(e) => {
                      playClick();
                      onSelectTrack(e.target.value as CareerTrack['id']);
                    }}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {CAREER_TRACKS.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.label}
                      </option>
                    ))}
                  </select>
                </div>

                {nextRecommendedIsland && (
                  <div className="space-y-2">
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {nextRecommendedIsland.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {nextRecommendedIsland.subtitle}
                    </p>
                  </div>
                )}

                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    <span>{activeTrack.label}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {trackCompletedCount}/{orderedTrackIslands.length} cours ({trackPct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0284C7] dark:bg-sky-400 transition-all duration-300"
                      style={{ width: `${Math.max(trackPct, 2)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                {nextRecommendedIsland && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onOpenIsland(nextRecommendedIsland.id);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#0369A1] hover:bg-[#075985] text-white transition-colors"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Continuer ce cours (Split-Screen disponible)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onOpenDailyChallenge();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500 transition-colors"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  Défi du jour
                </button>
              </div>
            </section>

            {/* Right 5 cols: Streak + Weekly Goal + Streak Freeze */}
            <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 flex flex-col justify-between gap-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Régularité &amp; Série active
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {effectiveStreak} jour{effectiveStreak > 1 ? 's' : ''}
                    </span>
                    <span className="text-xs font-mono text-amber-600 dark:text-amber-400 font-semibold">
                      en série
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Streak Freeze
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1 tabular-nums">
                    <Snowflake className="w-4 h-4" />
                    {hub.freezeTokens} jeton{hub.freezeTokens > 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              {/* Weekly Goal selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Objectif hebdomadaire : {streakStats.activeDaysThisWeek}/{hub.weeklyGoalDays} jours
                  </span>
                  <div className="inline-flex items-center gap-1">
                    {([3, 5, 7] as const).map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => handleSetWeeklyGoal(days)}
                        className={`px-2 py-0.5 text-xs font-mono font-semibold rounded transition-colors ${
                          hub.weeklyGoalDays === days
                            ? 'bg-[#0369A1] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {days}j
                      </button>
                    ))}
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${weeklyGoalPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={handleUseStreakFreeze}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-sky-200 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-950/30 text-sky-800 dark:text-sky-300 hover:border-sky-500 transition-colors"
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  Protéger la journée d’hier (utiliser 1 Streak Freeze)
                </button>
                {freezeNotice && (
                  <p
                    className={`text-xs ${
                      freezeNotice.ok
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {freezeNotice.text}
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Row 2: 90-Day Activity Heatmap */}
          <section className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#0369A1] dark:text-sky-400">
                  Journal d’activité · 90 derniers jours
                </p>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#0369A1] dark:text-sky-400" />
                  Heatmap d’entraînement ({streakStats.totalActiveDays90} jour
                  {streakStats.totalActiveDays90 > 1 ? 's' : ''} actif
                  {streakStats.totalActiveDays90 > 1 ? 's' : ''})
                </h2>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span>Moins</span>
                <span className="w-3 h-3 rounded-[3px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
                <span className="w-3 h-3 rounded-[3px] bg-sky-200 dark:bg-sky-900" />
                <span className="w-3 h-3 rounded-[3px] bg-sky-400 dark:bg-sky-600" />
                <span className="w-3 h-3 rounded-[3px] bg-[#0284C7] dark:bg-sky-400" />
                <span>Plus</span>
                <span className="ml-2 inline-flex items-center gap-1">
                  <span className="w-3 h-3 rounded-[3px] bg-cyan-300 dark:bg-cyan-400" />
                  Freeze
                </span>
              </div>
            </div>

            <div
              className="grid grid-cols-[repeat(15,minmax(0,1fr))] sm:grid-cols-[repeat(18,minmax(0,1fr))] lg:grid-cols-[repeat(30,minmax(0,1fr))] gap-1.5"
              aria-label="Calendrier d’activité sur 90 jours"
            >
              {streakStats.last90Days.map((day) => {
                const colorClass = day.frozen
                  ? 'bg-cyan-300 dark:bg-cyan-400'
                  : day.count >= 5
                    ? 'bg-[#0284C7] dark:bg-sky-400'
                    : day.count >= 3
                      ? 'bg-sky-400 dark:bg-sky-600'
                      : day.count >= 1
                        ? 'bg-sky-200 dark:bg-sky-900'
                        : 'bg-slate-100 dark:bg-slate-800/80';

                return (
                  <div
                    key={day.dateKey}
                    title={`${day.dateKey} : ${
                      day.frozen
                        ? 'Jour protégé (Streak Freeze)'
                        : `${day.count} action${day.count > 1 ? 's' : ''}`
                    }`}
                    className={`h-4 rounded-[3px] ${colorClass} ${
                      day.isToday ? 'ring-2 ring-amber-500 ring-offset-1 dark:ring-offset-[#0D1424]' : ''
                    }`}
                  />
                );
              })}
            </div>
          </section>

          {/* Row 3: Quick-Launch Live Simulators & AttackBox / Docker Bridge */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-mono text-[#0369A1] dark:text-sky-400">
                  Environnements temps réel · Sans installation ou Docker local
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-[#0369A1] dark:text-sky-400" />
                  Simulateurs Live &amp; Passerelle AttackBox / Docker
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenLab('extsims');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1] dark:text-sky-400 hover:underline"
              >
                Kits Docker / Packet Tracer / GNS3
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(
                [
                  {
                    lab: 'socqueue' as LabTab,
                    courseId: 32,
                    title: 'File d’alertes SOC (Triage L1/L2)',
                    meta: 'TP/FP · Threat Intel · Playbooks · MTTR',
                    icon: Siren,
                  },
                  {
                    lab: 'adbloodhound' as LabTab,
                    courseId: 31,
                    title: 'Active Directory & BloodHound',
                    meta: 'Graphe d’attaque · Kerberoast · DCSync · GPO',
                    icon: FolderTree,
                  },
                  {
                    lab: 'pcapanalyzer' as LabTab,
                    courseId: 35,
                    title: 'Inspecteur PCAP / Wireshark',
                    meta: 'Filtres live · Follow TCP Stream · Exfil DNS',
                    icon: Network,
                  },
                  {
                    lab: 'sentinelxdr' as LabTab,
                    courseId: 32,
                    title: 'Microsoft Sentinel, Defender XDR & KQL',
                    meta: 'Moteur KQL 4 tables · INC-4082 · SOAR',
                    icon: ShieldCheck,
                  },
                  {
                    lab: 'wazuhsim' as LabTab,
                    courseId: 44,
                    title: 'Wazuh SIEM & XDR 4.9',
                    meta: 'alerts.json · wazuh-logtest · FIM/SCA',
                    icon: Radar,
                  },
                  {
                    lab: 'extsims' as LabTab,
                    courseId: null,
                    title: 'AttackBox Locale & Kits Docker',
                    meta: 'Docker DMZ · OWASP · Wazuh · GNS3',
                    icon: Shield,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.lab}
                    className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] p-4 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <Icon className="w-5 h-5 text-[#0369A1] dark:text-sky-400" />
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.meta}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onOpenLab(item.lab);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] dark:text-sky-400 hover:underline"
                      >
                        Lancer Lab
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {item.courseId && (
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            onOpenIsland(item.courseId);
                          }}
                          className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        >
                          Cours #{item.courseId}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: SKILLS MATRIX & MITRE ATT&CK HEATMAP */}
      {activeTab === 'matrix' && (
        <SkillsMatrixPanel
          completedIslands={completedIslands}
          completedTasksByIsland={hub.completedTasksByIsland}
          completedMissionIds={completedMissionIds}
          ctfCapturedFlagIds={ctfCapturedFlagIds}
          onOpenIsland={onOpenIsland}
        />
      )}

      {/* TAB 3: SAVED ROOMS (BOOKMARKS), IN-PROGRESS & PERSONAL NOTES */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              {(
                [
                  { id: 'in-progress', label: 'En cours' },
                  { id: 'bookmarked', label: `Favoris (${hub.bookmarkedIslandIds.length})` },
                  { id: 'completed', label: `Terminés (${completedIslands.length})` },
                  { id: 'not-started', label: 'Non commencés' },
                  { id: 'all', label: `Tous (${ISLANDS.length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    playClick();
                    setRoomFilter(f.id);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    roomFilter === f.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportAllNotes}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#0369A1] dark:text-sky-400" />
              Exporter mes notes ({notesCount}) en .md
            </button>
          </div>

          {filteredRooms.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] p-8 text-center space-y-2">
              <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                Aucun cours dans ce filtre pour l’instant
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Ouvrez un cours, épinglez-le en favori ou validez une tâche Room pour le retrouver ici.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRooms.map((island) => {
                const isDone = completedSet.has(island.id);
                const isBookmarked = hub.bookmarkedIslandIds.includes(island.id);
                const totalTasks = getRoomTasksForIsland(island.id).length;
                const tasksDone = hub.completedTasksByIsland[island.id]?.length ?? 0;
                const hasNote = Boolean(hub.notesByIsland[island.id]);

                return (
                  <div
                    key={island.id}
                    className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          Cours #{island.id} · {island.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(island.id)}
                          aria-label={isBookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                          className="p-1 text-slate-400 hover:text-amber-500 transition-colors"
                        >
                          {isBookmarked ? (
                            <BookmarkCheck className="w-4 h-4 text-amber-500" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {getShortCourseName(island)}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {island.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06] text-xs">
                      <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums inline-flex items-center gap-2">
                        {isDone ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Validé
                          </span>
                        ) : (
                          <span>
                            Tâches {tasksDone}/{totalTasks}
                          </span>
                        )}
                        {hasNote && (
                          <NotebookPen
                            className="w-3.5 h-3.5 text-amber-500"
                            aria-label="Contient des notes"
                          />
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onOpenIsland(island.id);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-[#0369A1] dark:text-sky-400 hover:underline"
                      >
                        Ouvrir
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: WEEKLY QUESTS & SEASONAL SOC EVENT */}
      {activeTab === 'quests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Weekly Quests */}
          <section className="lg:col-span-7 space-y-4">
            <div>
              <p className="text-xs font-mono text-[#0369A1] dark:text-sky-400">
                Quêtes Hebdomadaires · Semaine {weekKey}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Défis de la semaine &amp; Jetons Streak Freeze
              </h2>
            </div>

            <div className="space-y-3">
              {weeklyQuests.map((q) => {
                const claimKey = `${weekKey}:${q.id}`;
                const claimed = hub.claimedWeeklyQuests.includes(claimKey);
                const ready = q.current >= q.target;
                const pct = Math.min(100, Math.round((q.current / q.target) * 100));

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {q.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {q.description}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-[#0369A1] dark:text-sky-400 whitespace-nowrap">
                        +{q.xpReward} XP{q.grantsFreeze ? ' · +1 Freeze' : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            ready ? 'bg-emerald-500' : 'bg-[#0284C7] dark:bg-sky-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                        {q.current}/{q.target}
                      </span>
                      {claimed ? (
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                          Réclamé ✓
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => handleClaimWeeklyQuest(q)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0369A1] text-white hover:bg-[#075985] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                        >
                          Réclamer
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Seasonal SOC Event */}
          <section className="lg:col-span-5 space-y-4">
            <div>
              <p className="text-xs font-mono text-amber-600 dark:text-amber-400">
                Événement Saison · Opération Blue Team 2026
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Campagne Défense SIEM &amp; XDR
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] divide-y divide-slate-200/70 dark:divide-white/[0.06]">
              {seasonalMilestones.map((m) => {
                const claimed = hub.claimedSeasonMilestones.includes(m.id);
                return (
                  <div key={m.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {m.title}
                      </h3>
                      <span className="text-xs font-mono text-amber-600 dark:text-amber-400 font-semibold whitespace-nowrap">
                        +{m.xpReward} XP · +1 Freeze
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{m.detail}</p>
                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onOpenIsland(m.targetIslandId);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] dark:text-sky-400 hover:underline"
                      >
                        Ouvrir le cours
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {claimed ? (
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          Validé ✓
                        </span>
                      ) : m.done ? (
                        <button
                          type="button"
                          onClick={() => handleClaimSeasonMilestone(m.id, m.xpReward)}
                          className="px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                        >
                          Réclamer
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-slate-400">En attente</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: SPACED REPETITION FLASHCARDS (SM-2) */}
      {activeTab === 'srs' && (
        <SrsFlashcardsPanel onOpenIsland={onOpenIsland} onAwardXp={onAwardXp} />
      )}

      {/* TAB 6: CERTIFICATIONS MOCK EXAMS & TECHNICAL INTERVIEW SIMULATOR */}
      {activeTab === 'certs' && (
        <CertInterviewPanel onOpenIsland={onOpenIsland} onAwardXp={onAwardXp} />
      )}

      {/* TAB 7: TRAINER / SOC TEAM COHORTS (FIRESTORE REAL-TIME) */}
      {activeTab === 'team' && (
        <TeamCohortPanel
          user={user}
          learnerName={learnerName}
          completedIslands={completedIslands}
          totalXp={totalXp}
          bestExamScore={bestExamScore}
          onOpenIsland={onOpenIsland}
        />
      )}
    </div>
  );
};
