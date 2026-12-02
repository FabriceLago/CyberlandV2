import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Brain,
  Check,
  CheckCircle2,
  Download,
  Flame,
  FolderTree,
  GraduationCap,
  Layers,
  Network,
  NotebookPen,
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
  getAnalystStepNumber,
  getOrderedIslandsForTrack,
  getShortCourseName,
  ISLANDS,
} from '../data/courseData';
import { getRoomTasksForIsland } from '../data/courseRoomTasksData';
import { LabTab } from './LabsHubView';
import { getLocalizedCourseInfo, getLocalizedTrackInfo } from '../i18n/courseTranslations';
import { useLanguage } from '../i18n/LanguageContext';
import { ISLAND } from './ArchipelagoMap';
import { SkillsMatrixPanel } from './SkillsMatrixPanel';
import { SrsFlashcardsPanel } from './SrsFlashcardsPanel';
import { CertInterviewPanel } from './CertInterviewPanel';
import { TeamCohortPanel } from './TeamCohortPanel';
import {
  applyStreakFreezeForYesterday,
  computeStreakStats,
  getIsoWeekKey,
  getLocalDateKey,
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
  const { t, lang, meta } = useLanguage();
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

  const recentUnfinished = hub.recentIslandIds.find((id) => !completedSet.has(id));
  const nextRecommendedIsland = useMemo(() => {
    // Prefer most recently visited unfinished course, else next in track
    if (recentUnfinished) {
      const found = ISLANDS.find((i) => i.id === recentUnfinished);
      if (found) return found;
    }
    return (
      orderedTrackIslands.find((i) => !completedSet.has(i.id)) ?? orderedTrackIslands[0]
    );
  }, [recentUnfinished, orderedTrackIslands, completedSet]);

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
        text: t('dash.protectOk'),
      });
    } else {
      playError();
      setFreezeNotice({
        ok: false,
        text: t(hub.freezeTokens <= 0 ? 'dash.protectNone' : 'dash.protectDone'),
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

  // Gregorian calendar and Latin digits in every language, like the rest of the app
  const locale = `${meta.locale}-u-ca-gregory-nu-latn`;
  const formatDays = (n: number) =>
    new Intl.NumberFormat(locale, { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(n);

  const todayKey = getLocalDateKey();
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + i);
    const key = getLocalDateKey(date);
    const active = (hub.activityByDate[key] ?? 0) > 0;
    const frozen = !active && hub.frozenDates.includes(key);
    return {
      key,
      active,
      frozen,
      lit: active || frozen,
      name: new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date),
      short: new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date),
      state: active
        ? t('dash.dayActive')
        : frozen
          ? t('dash.dayFrozen')
          : t(key > todayKey ? 'dash.dayFuture' : 'dash.dayNone'),
    };
  });

  const frozenDays90 = streakStats.last90Days.filter((d) => d.frozen).length;
  const actions90 = streakStats.last90Days.reduce((sum, d) => sum + d.count, 0);
  const calendarSummary = t('dash.calSummary', {
    a: streakStats.totalActiveDays90,
    f: frozenDays90,
    n: actions90,
  });

  const courseInfo = nextRecommendedIsland && getLocalizedCourseInfo(nextRecommendedIsland, lang);
  // Same number as on the course page
  const courseTitle =
    nextRecommendedIsland && courseInfo
      ? `${String(getAnalystStepNumber(nextRecommendedIsland.id, selectedTrackId)).padStart(2, '0')}. ${courseInfo.title.replace(/^\d+\.\s*/, '')}`
      : '';
  const ctaLabel =
    nextRecommendedIsland && completedSet.has(nextRecommendedIsland.id)
      ? t('dash.review')
      : t(recentUnfinished ? 'dash.resume' : 'home.startCourse');

  const tabs: { id: DashboardTab; label: string; icon: typeof Target }[] = [
    { id: 'overview', label: t('dash.tabOverview'), icon: Target },
    { id: 'matrix', label: t('dash.tabMatrix'), icon: Layers },
    { id: 'srs', label: t('dash.tabSrs'), icon: Brain },
    { id: 'certs', label: t('dash.tabCerts'), icon: GraduationCap },
    { id: 'team', label: t('dash.tabTeam'), icon: Users },
    {
      id: 'bookmarks',
      label: `${t('dash.tabBookmarks')} (${hub.bookmarkedIslandIds.length})`,
      icon: Bookmark,
    },
    { id: 'quests', label: t('dash.tabQuests'), icon: Trophy },
  ];

  // Arrows only move the focus: Enter or Space opens the tab
  const handleTabKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
    const idx = items.indexOf(document.activeElement as HTMLElement);
    const forward = meta.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    let next: number;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      next = (idx + (e.key === forward ? 1 : -1) + items.length) % items.length;
    else return;
    e.preventDefault();
    items[next].focus();
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Already translated: the page translator must not process it again */}
      <div
        role="tablist"
        aria-label={t('dash.tabs')}
        data-no-translate="true"
        onKeyDown={handleTabKeys}
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`dash-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="dash-panel"
              tabIndex={active ? 0 : -1}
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
              <Icon className="w-3.5 h-3.5 text-action-deep dark:text-action shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id="dash-panel" aria-labelledby={`dash-tab-${activeTab}`}>
      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8" data-no-translate="true">
          <section className="rounded-2xl border border-night dark:border-white/[0.10] bg-night text-sea-text p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            <div className="flex flex-col items-start justify-between gap-6 min-w-0">
              <div className="space-y-3">
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight break-words">
                  {t('dash.welcome', { name: learnerName })}
                </h1>
                <p className="text-sm text-sea-muted tabular-nums">
                  <bdi>{totalXp.toLocaleString(locale)} XP</bdi>
                  {' · '}
                  {t('dash.coursesDone', { done: completedIslands.length, total: ISLANDS.length })}
                </p>
              </div>

              {nextRecommendedIsland && courseInfo && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {courseTitle}
                    </h2>
                    <p className="text-sm text-sea-text leading-relaxed">
                      {lang === 'fr' ? nextRecommendedIsland.subtitle : courseInfo.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onOpenIsland(nextRecommendedIsland.id);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-night bg-action hover:bg-teal-200 rounded-lg transition-colors text-start focus-visible:outline-action"
                  >
                    {ctaLabel}
                    <ArrowRight className="w-4 h-4 shrink-0 rtl:-scale-x-100" />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-5 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="font-display text-lg font-bold text-white">{t('dash.week')}</h2>
                <p className="text-sm text-sea-muted">
                  {t('dash.streak')}{' '}
                  <strong className="font-display text-xl text-reward tabular-nums">
                    {formatDays(effectiveStreak)}
                  </strong>
                </p>
              </div>

              <ol className="isolate grid grid-cols-7">
                {week.map((day, i) => {
                  const isToday = day.key === todayKey;
                  return (
                    <li
                      key={day.key}
                      aria-current={isToday ? 'date' : undefined}
                      className="relative text-center"
                    >
                      {i > 0 && (
                        <span
                          aria-hidden="true"
                          className={`absolute end-1/2 w-full top-4 sm:top-[18px] border-t-2 ${
                            day.lit && week[i - 1].lit
                              ? 'border-reward'
                              : 'border-dashed border-sea-muted/50'
                          }`}
                        />
                      )}
                      <span className="relative z-10 mx-auto block w-9 h-8 sm:w-12 sm:h-9">
                        <svg
                          viewBox="0 0 98 64"
                          preserveAspectRatio="none"
                          className="absolute inset-0 w-full h-full overflow-visible"
                          aria-hidden="true"
                        >
                          <path
                            d={ISLAND}
                            strokeWidth={isToday ? 5 : 3}
                            className={`fill-island ${
                              isToday
                                ? 'stroke-action'
                                : day.frozen
                                  ? 'stroke-cyan-300'
                                  : 'stroke-sea-muted'
                            }`}
                          />
                          {day.active && (
                            <motion.path
                              d={ISLAND}
                              className="fill-reward"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ duration: 0.3, delay: 0.2 + i * 0.1 }}
                            />
                          )}
                        </svg>
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          {day.active ? (
                            <Check className="w-4 h-4 stroke-[3] text-night" />
                          ) : day.frozen ? (
                            <Snowflake className="w-4 h-4 text-cyan-300" />
                          ) : null}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 block text-xs truncate ${
                          isToday ? 'text-action font-semibold' : 'text-sea-muted'
                        }`}
                      >
                        {day.short}
                      </span>
                      <span className="sr-only">
                        {day.name} : {day.state}
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="tabular-nums">
                  {t('dash.goal', { n: streakStats.activeDaysThisWeek, goal: hub.weeklyGoalDays })}
                </span>
                <div role="group" aria-label={t('dash.goalPick')} className="inline-flex gap-1">
                  {([3, 5, 7] as const).map((days) => (
                    <button
                      key={days}
                      type="button"
                      aria-pressed={hub.weeklyGoalDays === days}
                      aria-label={formatDays(days)}
                      onClick={() => handleSetWeeklyGoal(days)}
                      className={`min-w-9 h-9 text-sm font-semibold rounded-lg border tabular-nums transition-colors focus-visible:outline-action ${
                        hub.weeklyGoalDays === days
                          ? 'border-action text-action bg-action/10'
                          : 'border-sea-muted/40 text-sea-muted hover:text-sea-text hover:border-sea-text'
                      }`}
                    >
                      {days}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <button
                    type="button"
                    onClick={handleUseStreakFreeze}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg border border-sea-muted/40 text-sea-text hover:border-sea-text transition-colors text-start focus-visible:outline-action"
                  >
                    <Snowflake className="w-4 h-4 shrink-0 text-cyan-300" />
                    {t('dash.protect')}
                  </button>
                  <span className="text-sm text-sea-muted tabular-nums">
                    {t('dash.tokens', { n: hub.freezeTokens })}
                  </span>
                </div>
                <p role="status" className={`text-sm ${freezeNotice?.ok ? 'text-reward' : 'text-sea-text'}`}>
                  {freezeNotice?.text}
                </p>
              </div>
            </div>
          </section>

          <section className="flex flex-wrap items-end gap-x-6 gap-y-4">
            <div className="grow basis-72 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
                <label className="inline-flex flex-wrap items-center gap-2 min-w-0 font-semibold text-slate-900 dark:text-white">
                  {t('dash.track')}
                  <select
                    value={selectedTrackId}
                    onChange={(e) => {
                      playClick();
                      onSelectTrack(e.target.value as CareerTrack['id']);
                    }}
                    className="max-w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                  >
                    {CAREER_TRACKS.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {getLocalizedTrackInfo(tr, lang).label}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                  {t('dash.trackPct', {
                    done: trackCompletedCount,
                    total: orderedTrackIslands.length,
                    pct: trackPct,
                  })}
                </span>
              </div>
              <div
                aria-hidden="true"
                className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-amber-400 dark:bg-reward transition-all duration-300"
                  style={{ width: `${trackPct}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playClick();
                onOpenDailyChallenge();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-action-deep dark:hover:border-action transition-colors"
            >
              <Flame className="w-4 h-4 text-amber-600 dark:text-reward" />
              {t('home.dailyBtn')}
            </button>
          </section>

          {/* 90-day activity */}
          <section className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {t('dash.cal')}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                  {calendarSummary}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400"
              >
                <span>{t('dash.less')}</span>
                <span className="w-3 h-3 rounded-[3px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
                <span className="w-3 h-3 rounded-[3px] bg-teal-200 dark:bg-teal-900" />
                <span className="w-3 h-3 rounded-[3px] bg-teal-400 dark:bg-teal-600" />
                <span className="w-3 h-3 rounded-[3px] bg-action-deep dark:bg-action" />
                <span>{t('dash.more')}</span>
                <span className="ms-2 inline-flex items-center gap-1">
                  <Snowflake className="w-3.5 h-3.5 text-sky-700 dark:text-cyan-300" />
                  {t('dash.frozen')}
                </span>
              </div>
            </div>

            <div
              role="img"
              aria-label={`${t('dash.cal')}. ${calendarSummary}`}
              className="grid grid-cols-[repeat(15,minmax(0,1fr))] sm:grid-cols-[repeat(18,minmax(0,1fr))] lg:grid-cols-[repeat(30,minmax(0,1fr))] gap-1.5"
            >
              {streakStats.last90Days.map((day) => {
                const colorClass =
                  day.count >= 5
                    ? 'bg-action-deep dark:bg-action'
                    : day.count >= 3
                      ? 'bg-teal-400 dark:bg-teal-600'
                      : day.count >= 1
                        ? 'bg-teal-200 dark:bg-teal-900'
                        : 'bg-slate-100 dark:bg-slate-800/80';
                const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
                  new Date(`${day.dateKey}T00:00`)
                );

                return (
                  <div
                    key={day.dateKey}
                    title={
                      day.frozen && day.count === 0
                        ? `${date} · ${t('dash.frozen')}`
                        : t('dash.actions', { date, n: day.count })
                    }
                    className={`h-4 rounded-[3px] flex items-center justify-center ${colorClass} ${
                      day.isToday
                        ? 'ring-2 ring-amber-500 dark:ring-reward ring-offset-1 dark:ring-offset-[#0D1424]'
                        : ''
                    }`}
                  >
                    {day.frozen && day.count === 0 && (
                      <Snowflake className="w-3.5 h-3.5 text-sky-700 dark:text-cyan-300" />
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Labs */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {t('dash.labs')}
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 border-t border-slate-200 dark:border-white/[0.08]">
              {(
                [
                  {
                    lab: 'socqueue',
                    courseId: 32,
                    title: t('dash.labQueue'),
                    info: 'TP/FP · Threat Intel · Playbooks · MTTR',
                    icon: Siren,
                  },
                  {
                    lab: 'adbloodhound',
                    courseId: 31,
                    title: 'Active Directory & BloodHound',
                    info: t('dash.labAdMeta'),
                    icon: FolderTree,
                  },
                  {
                    lab: 'pcapanalyzer',
                    courseId: 35,
                    title: t('dash.labPcap'),
                    info: t('dash.labPcapMeta'),
                    icon: Network,
                  },
                  {
                    lab: 'sentinelxdr',
                    courseId: 32,
                    title: 'Microsoft Sentinel, Defender XDR & KQL',
                    info: t('dash.labKqlMeta'),
                    icon: ShieldCheck,
                  },
                  {
                    lab: 'wazuhsim',
                    courseId: 44,
                    title: 'Wazuh SIEM & XDR 4.9',
                    info: 'alerts.json · wazuh-logtest · FIM/SCA',
                    icon: Radar,
                  },
                  {
                    lab: 'extsims',
                    courseId: null,
                    title: t('dash.labBox'),
                    info: 'Docker DMZ · OWASP · Wazuh · GNS3 · Packet Tracer',
                    icon: Shield,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.lab}
                    className="flex items-center gap-3 border-b border-slate-200 dark:border-white/[0.08]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        onOpenLab(item.lab);
                      }}
                      className="group flex grow min-w-0 items-center gap-3 py-3 text-start"
                    >
                      <Icon className="w-5 h-5 shrink-0 text-action-deep dark:text-action" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900 dark:text-white group-hover:underline">
                          {item.title}
                        </span>
                        <span className="block text-xs text-slate-600 dark:text-slate-400">
                          {item.info}
                        </span>
                      </span>
                    </button>
                    {item.courseId !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onOpenIsland(item.courseId);
                        }}
                        className="shrink-0 py-2 text-xs font-medium text-action-deep dark:text-action hover:underline tabular-nums"
                      >
                        {t('dash.labCourse', {
                          n: getAnalystStepNumber(item.courseId, selectedTrackId),
                        })}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-teal-500 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-action-deep dark:text-action" />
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
                          <span className="text-amber-700 dark:text-reward font-semibold inline-flex items-center gap-1">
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
                        className="inline-flex items-center gap-1 font-semibold text-action-deep dark:text-action hover:underline"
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
              <p className="text-xs font-mono text-action-deep dark:text-action">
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
                      <span className="text-xs font-mono font-semibold text-action-deep dark:text-action whitespace-nowrap">
                        +{q.xpReward} XP{q.grantsFreeze ? ' · +1 Freeze' : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            ready ? 'bg-amber-400 dark:bg-reward' : 'bg-action-deep dark:bg-action'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                        {q.current}/{q.target}
                      </span>
                      {claimed ? (
                        <span className="text-xs font-semibold text-amber-700 dark:text-reward whitespace-nowrap">
                          Réclamé ✓
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => handleClaimWeeklyQuest(q)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-action-deep text-white hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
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
              <p className="text-xs font-mono text-amber-700 dark:text-reward">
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
                      <span className="text-xs font-mono text-amber-700 dark:text-reward font-semibold whitespace-nowrap">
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
                        className="inline-flex items-center gap-1 text-xs font-semibold text-action-deep dark:text-action hover:underline"
                      >
                        Ouvrir le cours
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {claimed ? (
                        <span className="text-xs font-semibold text-amber-700 dark:text-reward">
                          Validé ✓
                        </span>
                      ) : m.done ? (
                        <button
                          type="button"
                          onClick={() => handleClaimSeasonMilestone(m.id, m.xpReward)}
                          className="px-3 py-1 text-xs font-semibold rounded-lg bg-action-deep hover:bg-teal-800 text-white transition-colors"
                        >
                          Réclamer
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-slate-600 dark:text-slate-400">En attente</span>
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
    </div>
  );
};
