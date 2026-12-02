import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Award,
  Box,
  Boxes,
  Brain,
  Briefcase,
  Bug,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Crosshair,
  Factory,
  FileSearch,
  FileText,
  Flame,
  FolderTree,
  GitMerge,
  Globe2,
  GraduationCap,
  HardDrive,
  KeyRound,
  Layers,
  Leaf,
  ListOrdered,
  Lock,
  MailCheck,
  Monitor,
  MonitorCheck,
  Moon,
  Network,
  Pencil,
  PlayCircle,
  Radar,
  Radio,
  RotateCcw,
  Scale,
  Search,
  Server,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Star,
  Sun,
  TerminalSquare,
  Trophy,
  Type,
  Users,
  Zap,
} from 'lucide-react';
import {
  ANALYST_LEARNING_PHASES,
  ASSETS,
  CAREER_TRACKS,
  CareerTrack,
  getAnalystPhaseForIsland,
  getAnalystStepNumber,
  getNumberedCourseName,
  getOrderedIslandsForTrack,
  getShortNumberedCourseName,
  ISLANDS,
  SHORT_COURSE_NAMES,
} from '../data/courseData';
import { EXPERTISE_BADGES, getHighestUnlockedBadge } from '../data/expertiseBadges';
import { PRO_MISSIONS } from '../data/proMissionsData';
import { IMMERSION_COMPANY, IMMERSION_DAYS } from '../data/proImmersionData';
import {
  getFriendlyFirstName,
  getHumanEncouragement,
  LEARNING_PACES,
  LearningPaceId,
} from '../data/mentors';
import { ArchipelagoMap } from './ArchipelagoMap';
import { ExpertiseBadgesShowcase } from './ExpertiseBadgesShowcase';
import { AnimatedNumber, EASE_SWISS } from './MotionPrimitives';
import { TacticalSocTelemetryBoard } from './TacticalSocTelemetryBoard';
import {
  EssentialPathSection,
  getEssentialStepMetrics,
} from './EssentialPathSection';
import { PWAInstallButton } from './PWAInstallControls';
import { LanguageSelector } from './LanguageSelector';
import { getTodayDateKey, PlacementProfileResult } from '../data/placementAndDailyData';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalizedGreeting } from '../i18n/uiTranslations';
import {
  getLocalizedCourseInfo,
  getLocalizedPhaseInfo,
  getLocalizedShortCourseName,
  getLocalizedTrackInfo,
} from '../i18n/courseTranslations';
import { playClick } from '../utils/sound';

interface ArchipelagoViewProps {
  learnerName?: string;
  learningPace?: LearningPaceId;
  onChangeLearnerName?: (name: string) => void;
  onChangeLearningPace?: (pace: LearningPaceId) => void;
  completedIslands: number[];
  starsByIsland: Record<number, number>;
  solvedDebugCount: number;
  ctfFlagsCount?: number;
  bestExamScore: number | null;
  passedExamsCount: number;
  ddosWon: boolean;
  terminalCompleted: boolean;
  crisisContained: boolean;
  speedrunsCompleted?: number;
  neutralizedAttacksCount?: number;
  selectedTrackId: CareerTrack['id'];
  xp: number;
  quizBonusXp: number;
  debugBonusXp: number;
  extraBonusXp: number;
  darkMode: boolean;
  readableMode: boolean;
  projectionMode: boolean;
  speechRate: number;
  onSelectTrack: (trackId: CareerTrack['id']) => void;
  onToggleDarkMode: () => void;
  onToggleReadableMode: () => void;
  onToggleProjectionMode: () => void;
  onChangeSpeechRate: (rate: number) => void;
  completedMissionsCount?: number;
  missionBestScores?: Record<string, number>;
  completedImmersionDaysCount?: number;
  topologyCompleted?: boolean;
  bestDefenseScore?: number;
  workspaceScope?: 'essential' | 'full';
  onChangeWorkspaceScope?: (scope: 'essential' | 'full') => void;
  onSelectIsland: (islandId: number) => void;
  onOpenDefense?: () => void;
  onOpenImmersion?: () => void;
  onOpenMissions?: (missionId?: string) => void;
  onOpenTopologyLab?: () => void;
  onOpenAuthzLab?: () => void;
  onOpenSimulator: () => void;
  onOpenExam: () => void;
  onOpenCertificate: () => void;
  onOpenTransfer: () => void;
  onOpenCheatsheet: () => void;
  onOpenDemoVideo?: () => void;
  learningTourActive?: boolean;
  onToggleLearningTour?: () => void;
  onOpenIncidentLab?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenSearch?: () => void;
  onOpenPlacement?: () => void;
  onOpenDailyChallenge?: () => void;
  onOpenPassport?: () => void;
  dailyCompletedDate?: string | null;
  dailyStreak?: number;
  placementProfile?: PlacementProfileResult | null;
  xpBoostMultiplier?: number;
  xpBoostRemainingSec?: number;
  onResetProgress: () => void;
}

type HomeTabId = 'roadmap' | 'essential' | 'map' | 'catalog';

interface RoadmapNodeItem {
  id: number;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  metric: string;
  done: boolean;
  isStarFinale?: boolean;
  ctaLabel: string;
  onLaunch: () => void;
  subLinks?: { id: number; label: string; done: boolean }[];
}

export const ArchipelagoView: React.FC<ArchipelagoViewProps> = ({
  learnerName = 'Architecte Explorateur',
  learningPace = 'regulier',
  onChangeLearnerName,
  onChangeLearningPace,
  completedIslands,
  starsByIsland,
  solvedDebugCount,
  ctfFlagsCount = 0,
  bestExamScore,
  passedExamsCount,
  ddosWon,
  terminalCompleted,
  crisisContained,
  speedrunsCompleted = 0,
  neutralizedAttacksCount = 0,
  selectedTrackId,
  xp,
  quizBonusXp,
  debugBonusXp,
  extraBonusXp,
  darkMode,
  readableMode,
  projectionMode,
  speechRate,
  onSelectTrack,
  onToggleDarkMode,
  onToggleReadableMode,
  onToggleProjectionMode,
  onChangeSpeechRate,
  completedMissionsCount = 0,
  completedImmersionDaysCount = 0,
  topologyCompleted = false,
  bestDefenseScore = 0,
  workspaceScope = 'essential',
  onChangeWorkspaceScope,
  onSelectIsland,
  onOpenDefense,
  onOpenImmersion,
  onOpenMissions,
  onOpenTopologyLab,
  onOpenAuthzLab,
  onOpenSimulator,
  onOpenExam,
  onOpenCertificate,
  onOpenTransfer,
  onOpenCheatsheet,
  onOpenDemoVideo,
  learningTourActive = false,
  onToggleLearningTour,
  onOpenIncidentLab,
  onOpenLeaderboard,
  onOpenSearch,
  onOpenPlacement,
  onOpenDailyChallenge,
  onOpenPassport,
  dailyCompletedDate = null,
  dailyStreak = 0,
  placementProfile = null,
  xpBoostMultiplier = 1,
  xpBoostRemainingSec = 0,
  onResetProgress,
}) => {
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<HomeTabId>('roadmap');
  const [hoveredIslandId, setHoveredIslandId] = useState<number | null>(null);
  const [mapImgError, setMapImgError] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');

  const greeting = getLocalizedGreeting(lang);
  const firstName = getFriendlyFirstName(learnerName);
  const encouragementLine = getHumanEncouragement(
    completedIslands.length,
    ISLANDS.length,
    learningPace,
    solvedDebugCount
  );

  const handleStartEditName = () => {
    playClick();
    setDraftName(firstName);
    setEditingName(true);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    if (onChangeLearnerName) {
      onChangeLearnerName(draftName.trim());
    }
    setEditingName(false);
  };

  const totalXp = xp + quizBonusXp + debugBonusXp + extraBonusXp;
  const highestMedal = getHighestUnlockedBadge(
    totalXp,
    passedExamsCount,
    bestExamScore,
    speedrunsCompleted,
    neutralizedAttacksCount
  );

  // Next XP tier target for the Tracker card progress bar
  const xpMilestoneTarget = useMemo(() => {
    const tiers = [300, 750, 1500, 3000, 5000, 8000, 12000];
    return tiers.find((t) => totalXp < t) ?? Math.max(totalXp, 12000);
  }, [totalXp]);
  const xpProgressPct = Math.min(100, Math.round((totalXp / xpMilestoneTarget) * 100));

  const activeTrack =
    CAREER_TRACKS.find((t) => t.id === selectedTrackId) ?? CAREER_TRACKS[0];
  const visibleIslands = getOrderedIslandsForTrack(selectedTrackId);
  const trackCompletedCount = activeTrack.islandIds.filter((id) =>
    completedIslands.includes(id)
  ).length;

  const nextIsland =
    visibleIslands.find((i) => !completedIslands.includes(i.id)) ??
    visibleIslands[visibleIslands.length - 1] ??
    ISLANDS[0];
  const totalStars = Object.values(starsByIsland).reduce((a, b) => a + b, 0);
  const maxStars = ISLANDS.length * 3;
  const starsPct = Math.round((totalStars / Math.max(1, maxStars)) * 100);

  const isEssentialMode = workspaceScope === 'essential';
  const essentialMetrics = getEssentialStepMetrics({
    completedIslands,
    topologyCompleted,
    completedImmersionDaysCount,
    completedMissionsCount,
    bestDefenseScore,
    passedExamsCount,
    bestExamScore,
  });

  const currentEssentialIdx =
    essentialMetrics.activeStepIndex === -1 ? 6 : essentialMetrics.activeStepIndex;
  const [selectedMilestoneIdx, setSelectedMilestoneIdx] = useState<number>(() =>
    Math.min(6, currentEssentialIdx)
  );

  const handleTriggerEssentialNextAction = () => {
    const target = essentialMetrics.nextAction.target;
    if (target.kind === 'island') {
      onSelectIsland(target.islandId);
    } else if (target.kind === 'topology') {
      onOpenTopologyLab?.();
    } else if (target.kind === 'immersion') {
      onOpenImmersion?.();
    } else if (target.kind === 'missions') {
      onOpenMissions?.();
    } else if (target.kind === 'defense') {
      onOpenDefense?.();
    } else if (target.kind === 'exam') {
      onOpenExam();
    } else {
      onOpenCertificate();
    }
  };

  // Build the 7 nodes (6 core milestones + Gold Star Diploma Finale) for Design 09's S-Curve Roadmap
  const nextNetworkId =
    essentialMetrics.networkIds.find((id) => !completedIslands.includes(id)) ??
    essentialMetrics.networkIds[0];
  const nextSystemId =
    essentialMetrics.systemIds.find((id) => !completedIslands.includes(id)) ??
    essentialMetrics.systemIds[0];

  const roadmapNodes: RoadmapNodeItem[] = [
    {
      id: 1,
      shortTitle: 'Fondations Réseau',
      fullTitle: '01. Fondations Réseau (IP, DNS, TCP/UDP)',
      subtitle:
        'Comprendre les paquets, la résolution DNS et le filtrage de ports avant toute spécialisation.',
      metric: `${essentialMetrics.networkDone}/3 cours validés`,
      done: essentialMetrics.stepFlags[0],
      ctaLabel: essentialMetrics.stepFlags[0]
        ? 'Revoir les fondations'
        : `Ouvrir : ${SHORT_COURSE_NAMES[nextNetworkId]}`,
      onLaunch: () => onSelectIsland(nextNetworkId),
      subLinks: essentialMetrics.networkIds.map((id) => ({
        id,
        label: `${String(id).padStart(2, '0')}. ${SHORT_COURSE_NAMES[id]}`,
        done: completedIslands.includes(id),
      })),
    },
    {
      id: 2,
      shortTitle: 'Topologie 2D',
      fullTitle: '02. Topologie Réseau 2D Live',
      subtitle:
        'Configurez routeurs, tables NAT et pare-feu DMZ tout en observant le transit réel des paquets.',
      metric: topologyCompleted ? 'Défis validés (1/1)' : 'Labo à valider (0/1)',
      done: essentialMetrics.stepFlags[1],
      ctaLabel: topologyCompleted ? 'Rouvrir la Topologie' : 'Lancer la Topologie Live',
      onLaunch: () => onOpenTopologyLab?.(),
    },
    {
      id: 3,
      shortTitle: 'Linux & AD',
      fullTitle: '03. Linux & Active Directory',
      subtitle:
        'Maîtrisez les deux socles système présents dans 95 % des PME et grands comptes.',
      metric: `${essentialMetrics.systemDone}/2 cours validés`,
      done: essentialMetrics.stepFlags[2],
      ctaLabel: essentialMetrics.stepFlags[2]
        ? 'Revoir Linux & AD'
        : `Ouvrir : ${SHORT_COURSE_NAMES[nextSystemId]}`,
      onLaunch: () => onSelectIsland(nextSystemId),
      subLinks: essentialMetrics.systemIds.map((id) => ({
        id,
        label: id === 29 ? 'Linux & CLI' : 'Active Directory',
        done: completedIslands.includes(id),
      })),
    },
    {
      id: 4,
      shortTitle: 'Immersion 5j',
      fullTitle: `04. Semaine d'Immersion Pro (${IMMERSION_COMPANY.name})`,
      subtitle:
        '5 journées guidées en entreprise PME avec tickets réels, décodeur de jargon et lignes CV.',
      metric: `${completedImmersionDaysCount}/${IMMERSION_DAYS.length} jours validés`,
      done: essentialMetrics.stepFlags[3],
      ctaLabel:
        completedImmersionDaysCount === 0
          ? 'Commencer le Jour 1'
          : essentialMetrics.stepFlags[3]
          ? 'Voir mon dossier CV'
          : `Reprendre (Jour ${completedImmersionDaysCount + 1})`,
      onLaunch: () => onOpenImmersion?.(),
    },
    {
      id: 5,
      shortTitle: 'Missions SOC',
      fullTitle: '05. Enquête SIEM & Défense Live',
      subtitle:
        'Analysez des journaux d’entreprise (IOC + règle Sigma) et repoussez une attaque réseau en direct.',
      metric: `SOC ${Math.min(completedMissionsCount, 1)}/1 · Défense ${bestDefenseScore > 0 ? `${bestDefenseScore} pts` : '0/1'}`,
      done: essentialMetrics.stepFlags[4],
      ctaLabel:
        completedMissionsCount < 1 ? 'Ouvrir une Mission SOC' : 'Lancer Défense Live',
      onLaunch: () =>
        completedMissionsCount < 1 ? onOpenMissions?.() : onOpenDefense?.(),
    },
    {
      id: 6,
      shortTitle: 'Examen Blanc',
      fullTitle: '06. Examen Blanc Chronométré (/20)',
      subtitle:
        'Validez une note ≥ 10/20 sur l’épreuve de synthèse réseau, Cloud et cybersécurité.',
      metric:
        bestExamScore !== null
          ? `Meilleur score : ${bestExamScore}/20`
          : 'Non encore passé',
      done: essentialMetrics.stepFlags[5],
      ctaLabel: passedExamsCount >= 1 ? 'Améliorer mon score' : 'Passer l’Examen Blanc',
      onLaunch: () => onOpenExam(),
    },
    {
      id: 7,
      shortTitle: 'Maîtrise · Diplôme',
      fullTitle: 'Certificat & Diplôme d’Architecte Cyberland',
      subtitle:
        'Téléchargez votre attestation nominative vérifiable récapitulant vos cours, missions et scores.',
      metric: `${essentialMetrics.completedStepsCount}/6 étapes validées`,
      done: essentialMetrics.completedStepsCount === 6,
      isStarFinale: true,
      ctaLabel: 'Ouvrir mon Diplôme',
      onLaunch: () => onOpenCertificate(),
    },
  ];

  const selectedMilestone = roadmapNodes[selectedMilestoneIdx] ?? roadmapNodes[0];

  const activeIslandInfo =
    ISLANDS.find((i) => i.id === hoveredIslandId) ?? nextIsland;
  const activeIslandPhase = getAnalystPhaseForIsland(activeIslandInfo.id);

  const groupedPhases = useMemo(
    () =>
      ANALYST_LEARNING_PHASES.map((phase) => {
        const phaseIslands = visibleIslands.filter((island) =>
          phase.islandIds.includes(island.id)
        );
        const phaseDoneCount = phaseIslands.filter((i) =>
          completedIslands.includes(i.id)
        ).length;
        return {
          ...phase,
          islands: phaseIslands,
          doneCount: phaseDoneCount,
        };
      }).filter((p) => p.islands.length > 0),
    [visibleIslands, completedIslands]
  );

  const mapConnections: [number, number][] = [
    [1, 2], [2, 3], [3, 4], [4, 5], [2, 5], [1, 6], [6, 4], [2, 7], [5, 7],
    [1, 8], [8, 5], [4, 9], [9, 7], [6, 10], [10, 4], [6, 11], [11, 10],
    [4, 12], [12, 9], [5, 13], [13, 7], [6, 14], [14, 10], [11, 15], [15, 1],
    [10, 16], [16, 12], [9, 17], [17, 7], [13, 18], [18, 7], [11, 23], [23, 14],
    [14, 24], [24, 16], [15, 25], [25, 8], [8, 26], [26, 22], [3, 27], [27, 5],
    [4, 28], [28, 2], [15, 29], [29, 3], [27, 30], [30, 13], [12, 31], [31, 9],
    [16, 32], [32, 14], [13, 33], [33, 19],
    [32, 34], [34, 24], [31, 35], [35, 27], [22, 36], [36, 10],
    [36, 37], [37, 27], [34, 38], [38, 31], [29, 39], [39, 30],
    [5, 40], [40, 25], [14, 41], [41, 17], [23, 42], [42, 25],
    [20, 43], [43, 33],
  ];

  const perfectStarsCount = Object.values(starsByIsland).filter((s) => s === 3).length;
  const achievements = [
    {
      id: 'ach-perfectionist',
      title: 'Perfectionniste 3★',
      detail: 'Obtenir 3 étoiles sur au moins 3 îles différentes.',
      unlocked: perfectStarsCount >= 3,
      progress: `${Math.min(perfectStarsCount, 3)}/3`,
    },
    {
      id: 'ach-green',
      title: 'Champion Green IT',
      detail: 'Obtenir 3 étoiles sur le cours Éco-Cloud & FinOps.',
      unlocked: (starsByIsland[6] ?? 0) === 3,
      progress: `${starsByIsland[6] ?? 0}/3 ★`,
    },
    {
      id: 'ach-cyber',
      title: 'Gardien Cyber & Anti-DDoS',
      detail: 'Valider Phishing & Zero Trust ou repousser l’attaque Anti-DDoS.',
      unlocked: completedIslands.includes(10) || ddosWon,
      progress: completedIslands.includes(10) || ddosWon ? 'Validé' : '0/1',
    },
    {
      id: 'ach-crisis',
      title: 'Commandant de Crise SOC',
      detail: 'Contenir l’attaque temps réel dans le labo Gestion de Crise Live.',
      unlocked: crisisContained,
      progress: crisisContained ? 'Contenue' : '0/1',
    },
    {
      id: 'ach-cli',
      title: 'Hacker Éthique CLI',
      detail: 'Réussir les 4 missions dans CyberShell (Linux / PowerShell).',
      unlocked: terminalCompleted,
      progress: terminalCompleted ? '4/4' : 'En attente',
    },
    {
      id: 'ach-debug',
      title: 'Pompiers du Réseau',
      detail: 'Résoudre au moins 4 tickets d’incidents dans Debug Express.',
      unlocked: solvedDebugCount >= 4,
      progress: `${Math.min(solvedDebugCount, 4)}/4`,
    },
    {
      id: 'ach-exam',
      title: 'Mention d’Honneur',
      detail: 'Décrocher au moins 16/20 (Très Bien) à l’Examen Blanc chronométré.',
      unlocked: bestExamScore !== null && bestExamScore >= 16,
      progress: bestExamScore !== null ? `${bestExamScore}/20` : 'Non passé',
    },
  ];
  const unlockedAchievementsCount = achievements.filter((a) => a.unlocked).length;
  const unlockedBadgesCount = EXPERTISE_BADGES.filter(
    (b) => totalXp >= b.minXp && passedExamsCount >= b.minPassedExams
  ).length;

  const getIslandById = (id: number) => ISLANDS.find((i) => i.id === id)!;
  const boostActive = xpBoostRemainingSec > 0 && xpBoostMultiplier > 1;

  const rankTitle = highestMedal
    ? highestMedal.title
    : completedIslands.length === 0
    ? 'Explorateur Réseau'
    : completedIslands.length < 6
    ? 'Technicien Junior'
    : completedIslands.length < ISLANDS.length
    ? 'Analyste Cloud & SOC'
    : 'Architecte Principal';

  const nextCourseLocalizedShort = getLocalizedShortCourseName(nextIsland.id, lang);

  const mapCounts = [
    `${essentialMetrics.networkDone}/${essentialMetrics.networkIds.length}`,
    `${topologyCompleted ? 1 : 0}/1`,
    `${essentialMetrics.systemDone}/${essentialMetrics.systemIds.length}`,
    `${Math.min(completedImmersionDaysCount, IMMERSION_DAYS.length)}/${IMMERSION_DAYS.length}`,
    `${(completedMissionsCount >= 1 ? 1 : 0) + (bestDefenseScore > 0 ? 1 : 0)}/2`,
    `${passedExamsCount >= 1 ? 1 : 0}/1`,
    `${essentialMetrics.completedStepsCount}/6`,
  ];
  const mapLabels = [
    t('home.stepNetwork'),
    t('home.stepTopology'),
    'Linux & AD',
    t('home.immersionDays'),
    t('home.missionsSoc'),
    t('home.bestExam'),
    t('header.certificate'),
  ];
  const mapNodes = roadmapNodes.map((node, idx) => ({
    id: node.id,
    label: mapLabels[idx],
    count: mapCounts[idx],
    done: node.done,
    isFinale: node.isStarFinale,
    onLaunch: () => {
      playClick();
      node.onLaunch();
    },
  }));

  const explorerRef = useRef<HTMLDivElement>(null);
  const handleShowList = () => {
    playClick();
    // Below md the hero already is the vertical path: open the detailed steps instead
    setActiveTab(window.matchMedia('(min-width: 768px)').matches ? 'roadmap' : 'essential');
    onChangeWorkspaceScope?.('essential');
    explorerRef.current?.focus({ preventScroll: true });
    explorerRef.current?.scrollIntoView();
  };

  const primaryHeroCtaLabel = isEssentialMode
    ? lang === 'fr'
      ? essentialMetrics.completedStepsCount === 6
        ? essentialMetrics.nextAction.ctaLabel
        : `Continuer : ${essentialMetrics.nextAction.ctaLabel.replace(' : ', ' · ')}`
      : `${t('home.continueCourse')} · ${mapLabels[currentEssentialIdx]}`
    : trackCompletedCount === 0
    ? `${t('home.startCourse')} : ${lang === 'fr' ? getShortNumberedCourseName(nextIsland, selectedTrackId) : nextCourseLocalizedShort}`
    : `${t('home.continueCourse')} : ${lang === 'fr' ? getShortNumberedCourseName(nextIsland, selectedTrackId) : nextCourseLocalizedShort}`;

  return (
    <div className="pb-12">
      {/* 1. Deep Cyber Navy Full-Bleed Hero Band (Hybride Cyber-Pro Signature Top Band) */}
      <section
        data-tour="tour-hero"
        className="edtech-hero-surface border-b border-action/20"
      >
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-sea-text">
                <span className="font-semibold text-action">
                  {firstName ? `${greeting} ${firstName}` : greeting}
                </span>
                <span className="text-sea-muted" aria-hidden="true">·</span>
                <span className="font-medium text-sea-text">{rankTitle}</span>
                {!editingName && onChangeLearnerName && (
                  <>
                    <span className="text-sea-muted" aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={handleStartEditName}
                      className="inline-flex items-center gap-1 text-sea-muted hover:text-action transition-colors"
                    >
                      <Pencil className="w-3 h-3" />
                      {firstName ? 'Renommer' : 'Personnaliser'}
                    </button>
                  </>
                )}
                {boostActive && (
                  <>
                    <span className="text-sea-muted" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-400 tabular-nums">
                      <Zap className="w-3 h-3" />×
                      {xpBoostMultiplier.toFixed(2).replace(/\.00$/, '.0')} XP
                    </span>
                  </>
                )}
              </div>

              {editingName && (
                <form onSubmit={handleSaveName} className="flex items-center gap-2 max-w-xs">
                  <input
                    type="text"
                    maxLength={32}
                    autoFocus
                    placeholder="Votre prénom ou pseudo..."
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-1.5 text-xs rounded-lg border border-action/30 bg-island text-white placeholder:text-sea-muted focus:outline-none focus:border-action"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-action hover:bg-teal-200 text-night transition-colors shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                    OK
                  </button>
                </form>
              )}

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] text-white leading-[1.12]">
                {lang === 'fr'
                  ? 'Votre parcours moderne en Réseau, Cloud & Cyber'
                  : t('home.heroHeadline')}
              </h1>

              <p className="text-sm sm:text-base text-sea-text leading-relaxed max-w-3xl">
                {lang === 'fr' ? (
                  <>
                    {encouragementLine} Progressez étape par étape sur 6 jalons guidés,{' '}
                    {ISLANDS.length} cours interactifs et 69 laboratoires pratiques avec exemples
                    animés.
                  </>
                ) : (
                  t('home.heroSubheadline')
                )}
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    if (isEssentialMode) {
                      handleTriggerEssentialNextAction();
                    } else {
                      onSelectIsland(nextIsland.id);
                    }
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-night bg-action hover:bg-teal-200 rounded-lg transition-colors text-start tabular-nums"
                >
                  {primaryHeroCtaLabel}
                  <ArrowRight className="w-4 h-4 shrink-0 rtl:-scale-x-100" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                {onOpenPlacement && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onOpenPlacement();
                    }}
                    className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-sea-muted hover:text-sea-text transition-colors"
                  >
                    <Compass className="w-4 h-4 text-action shrink-0" />
                    {lang === 'fr'
                      ? placementProfile
                        ? 'Mon diagnostic'
                        : 'Test de niveau (2 min)'
                      : t('home.placementBtn')}
                  </button>
                )}

                {onOpenDemoVideo && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onOpenDemoVideo();
                    }}
                    className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-sea-muted hover:text-sea-text transition-colors"
                  >
                    <PlayCircle className="w-4 h-4 text-action shrink-0" />
                    {lang === 'fr' ? 'Démo 5 min' : t('header.demo')}
                  </button>
                )}

                {onToggleLearningTour && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onToggleLearningTour();
                    }}
                    className={`inline-flex items-center gap-1.5 py-2 text-sm font-medium transition-colors ${
                      learningTourActive
                        ? 'text-action font-semibold'
                        : 'text-sea-muted hover:text-sea-text'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    {t('header.guidedTour')}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleShowList}
                  className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-sea-muted hover:text-sea-text transition-colors"
                >
                  <ListOrdered className="w-4 h-4 shrink-0" />
                  {t('home.listView')}
                </button>
              </div>
            </div>

            <ArchipelagoMap nodes={mapNodes} currentIdx={currentEssentialIdx} />
        </div>
      </section>

      {/* Main Centered Content Container */}
      <div
        ref={explorerRef}
        tabIndex={-1}
        className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8 scroll-mt-16 focus:outline-none"
      >
        {/* Clean 4-Tab Explorer Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/90 dark:border-white/[0.08]">
          <div
            role="tablist"
            aria-label="Vues du parcours Cyberland"
            className="flex items-center gap-1 overflow-x-auto -mb-px"
          >
            {(
              [
                { id: 'roadmap', label: t('home.tabRoadmap') },
                {
                  id: 'essential',
                  label:
                    lang === 'fr'
                      ? `Détail 6 étapes (${essentialMetrics.completedStepsCount}/6)`
                      : `${t('home.tabEssential')} (${essentialMetrics.completedStepsCount}/6)`,
                },
                { id: 'map', label: `${t('home.tabMap')} (${ISLANDS.length})` },
                { id: 'catalog', label: t('home.tabCatalog') },
              ] as const
            ).map((tab) => {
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
                    if (tab.id === 'catalog') {
                      onChangeWorkspaceScope?.('full');
                    } else if (tab.id === 'roadmap' || tab.id === 'essential') {
                      onChangeWorkspaceScope?.('essential');
                    }
                  }}
                  className={`px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-action-deep text-action-deep dark:text-teal-400 dark:border-teal-400'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pb-2.5 sm:pb-0 text-xs">
            {onOpenSearch && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenSearch();
                }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:border-action-deep dark:hover:border-teal-400 transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-action-deep dark:text-teal-400 shrink-0" />
                <span>{t('header.search')}</span>
                <kbd className="hidden md:inline font-mono text-[10px] text-slate-400 border border-slate-200 dark:border-white/10 rounded px-1">
                  Ctrl K
                </kbd>
              </button>
            )}
            {onOpenIncidentLab && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenIncidentLab();
                }}
                className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                Incident Complet A → Z
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playClick();
                onOpenExam();
              }}
              className="font-semibold text-action-deep dark:text-teal-400 hover:underline whitespace-nowrap"
            >
              Examen Blanc (/20) →
            </button>
          </div>
        </div>

        {/* TAB 1: DESIGN 09 SIGNATURE — LEARNING JOURNEY ROADMAP + TRACKER & CERTIFICATES */}
        {activeTab === 'roadmap' && (
          <div className="space-y-8">
            <section
              data-tour="tour-kpi"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* LEFT 8 COLS: Learning Journey Serpentine Roadmap */}
              <div className="lg:col-span-8 space-y-6">
                {/* Header + Compact Learners & Gold Medal Illustration */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-md">
                    <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-slate-900 dark:text-white leading-tight">
                      Feuille de route du parcours
                    </h2>
                    <p className="hidden md:block text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Cliquez sur n&apos;importe quel jalon pour consulter son objectif et ouvrir
                      directement le module correspondant.
                    </p>
                  </div>
                </div>

                {/* Step list (below md, the hero map is already a vertical path) */}
                <div className="hidden md:block bg-white dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-4 space-y-2">
                  {roadmapNodes.map((node, idx) => {
                    const isCurrent = idx === currentEssentialIdx && !node.done;
                    const isSelected = idx === selectedMilestoneIdx;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => {
                          playClick();
                          setSelectedMilestoneIdx(idx);
                        }}
                        aria-pressed={isSelected}
                        className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl text-left transition-colors ${
                          isSelected
                            ? 'bg-teal-50/80 dark:bg-teal-500/15'
                            : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                              node.isStarFinale
                                ? 'bg-amber-100 text-amber-600'
                                : node.done
                                ? 'bg-emerald-100 text-emerald-700'
                                : isCurrent
                                ? 'bg-action-deep text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {node.isStarFinale ? (
                              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                            ) : node.done ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              node.id
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {node.shortTitle}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                              {node.metric}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>

                {/* Selected Milestone Interactive Action Card */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedMilestone.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: EASE_SWISS }}
                    className="bg-[#F6F9FC] dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs">
                        <span
                          className={`font-semibold ${
                            selectedMilestone.done
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-action-deep dark:text-teal-400'
                          }`}
                        >
                          {selectedMilestone.done ? 'Étape validée' : 'Jalon sélectionné'}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {selectedMilestone.metric}
                        </span>
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {selectedMilestone.fullTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                        {selectedMilestone.subtitle}
                      </p>
                      {selectedMilestone.subLinks && (
                        <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                          {selectedMilestone.subLinks.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                playClick();
                                onSelectIsland(sub.id);
                              }}
                              className={`inline-flex items-center gap-1 font-semibold hover:underline ${
                                sub.done
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-action-deep dark:text-teal-400'
                              }`}
                            >
                              <span className="font-mono">{sub.done ? '✓' : '→'}</span>
                              {sub.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        selectedMilestone.onLaunch();
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                    >
                      {selectedMilestone.ctaLabel}
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* RIGHT 4 COLS: Tracker & Certificates Stacked Cards (Design 09 Signature) */}
              <aside className="lg:col-span-4 space-y-5">
                {/* Card 1: Tracker (Suivi XP) */}
                <div className="bg-white dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Suivi XP
                    </h3>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {rankTitle}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="text-slate-600 dark:text-slate-400">XP accumulée</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                        <AnimatedNumber value={totalXp} /> XP
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-action-deep transition-all duration-300"
                        style={{ width: `${Math.max(6, xpProgressPct)}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Objectif palier : {xpMilestoneTarget.toLocaleString('fr-FR')} XP ({xpProgressPct}%)
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-400">Cours validés</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                        {completedIslands.length}/{ISLANDS.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-400">Missions SOC</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                        {completedMissionsCount}/{PRO_MISSIONS.length}
                      </span>
                    </div>
                    {onOpenDailyChallenge && (
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onOpenDailyChallenge();
                        }}
                        className="w-full pt-2 mt-1 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2 text-left group"
                      >
                        <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-medium group-hover:text-action-deep dark:group-hover:text-teal-400 transition-colors">
                          <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                          <span>Défi du jour · {dailyStreak}j</span>
                        </span>
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            dailyCompletedDate === getTodayDateKey()
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-action-deep dark:text-teal-400'
                          }`}
                        >
                          {dailyCompletedDate === getTodayDateKey() ? 'Validé ✓' : '+40 XP →'}
                        </span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      handleTriggerEssentialNextAction();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Reprendre le parcours
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>

                {/* Card 2: Certificates (Certificats & Diplôme) */}
                <div className="bg-white dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        Certificats
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {unlockedBadgesCount}/{EXPERTISE_BADGES.length} grades débloqués
                      </p>
                    </div>
                    {/* Crisp Ribbon Medal SVG Emblem (Design 09) */}
                    <svg viewBox="0 0 36 44" className="w-9 h-11 shrink-0" aria-hidden="true">
                      <path d="M10 2 L18 16 L12 19 L4 2 Z" fill="#0F766E" />
                      <path d="M26 2 L18 16 L24 19 L32 2 Z" fill="#115E59" />
                      <circle cx="18" cy="27" r="13" fill="#F59E0B" />
                      <circle cx="18" cy="27" r="9.5" fill="#FDE68A" />
                      <path
                        d="M18 21.5 L19.6 24.8 L23.2 25.3 L20.6 27.8 L21.2 31.4 L18 29.7 L14.8 31.4 L15.4 27.8 L12.8 25.3 L16.4 24.8 Z"
                        fill="#D97706"
                      />
                    </svg>
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-slate-600 dark:text-slate-400">Socle validé</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {essentialMetrics.completedStepsCount}/6
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-action-deep transition-all duration-300"
                          style={{ width: `${Math.max(4, essentialMetrics.progressPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-slate-600 dark:text-slate-400">Étoiles obtenues</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {totalStars}/{maxStars}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${Math.max(4, starsPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        onOpenCertificate();
                      }}
                      className="inline-flex items-center gap-1.5 font-semibold text-action-deep dark:text-teal-400 hover:underline whitespace-nowrap"
                    >
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      Mon Diplôme
                    </button>
                    {onOpenPassport && (
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onOpenPassport();
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                      >
                        <Share2 className="w-3.5 h-3.5 shrink-0" />
                        Passeport CV
                      </button>
                    )}
                    {onOpenLeaderboard && (
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onOpenLeaderboard();
                        }}
                        className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
                      >
                        <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        Classement
                      </button>
                    )}
                  </div>
                </div>
              </aside>
            </section>

            {/* Bottom 3-Column Practice Launchpad Cards (Peeking 3-Card Row in Design 09) */}
            <section
              data-tour="tour-immersion"
              className="grid grid-cols-1 md:grid-cols-3 gap-5"
            >
              {onOpenImmersion && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onOpenImmersion();
                  }}
                  className="text-left p-5 sm:p-6 rounded-2xl bg-teal-50/80 dark:bg-teal-500/[0.08] border border-teal-200/80 dark:border-teal-400/20 hover:border-action-deep dark:hover:border-teal-400 transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 h-10 rounded-xl bg-white dark:bg-[#0B0F1A] border border-teal-200/80 dark:border-teal-400/20 inline-flex items-center justify-center text-action-deep dark:text-teal-400">
                      <Briefcase className="w-5 h-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-action-deep dark:text-teal-300 tabular-nums">
                      {completedImmersionDaysCount}/{IMMERSION_DAYS.length} jours
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Immersion Pro · {IMMERSION_COMPANY.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Vivez une semaine de tickets réels en PME avec décodeur de jargon et lignes
                      CV prêtes à copier.
                    </p>
                  </div>
                </button>
              )}

              {onOpenMissions && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onOpenMissions();
                  }}
                  className="text-left p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] hover:border-action-deep dark:hover:border-teal-400 transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-400/20 inline-flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                      <FileSearch className="w-5 h-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      {completedMissionsCount}/{PRO_MISSIONS.length} clôturées
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Missions SIEM &amp; Défense SOC
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Enquêtez sur des journaux d&apos;entreprise, extrayez les IOC et rédigez vos
                      règles Sigma.
                    </p>
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenSimulator();
                }}
                className="text-left p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] hover:border-action-deep dark:hover:border-teal-400 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] inline-flex items-center justify-center text-action-deep dark:text-teal-400">
                    <TerminalSquare className="w-5 h-5" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    59 ateliers
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Laboratoires &amp; Exemples Animés
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Microsoft Sentinel KQL, Suricata IDS/IPS, Wireshark et Topologie 2D guidés pas
                    à pas.
                  </p>
                </div>
              </button>
            </section>
          </div>
        )}

        {/* TAB 2: DÉTAIL DES 6 ÉTAPES SOCLE */}
        {activeTab === 'essential' && (
          <EssentialPathSection
            completedIslands={completedIslands}
            topologyCompleted={topologyCompleted}
            completedImmersionDaysCount={completedImmersionDaysCount}
            completedMissionsCount={completedMissionsCount}
            bestDefenseScore={bestDefenseScore}
            passedExamsCount={passedExamsCount}
            bestExamScore={bestExamScore}
            onSelectIsland={onSelectIsland}
            onOpenTopologyLab={onOpenTopologyLab}
            onOpenImmersion={onOpenImmersion}
            onOpenMissions={onOpenMissions}
            onOpenDefense={onOpenDefense}
            onOpenExam={onOpenExam}
            onOpenCertificate={onOpenCertificate}
            onOpenFullCatalog={() => {
              onChangeWorkspaceScope?.('full');
              setActiveTab('catalog');
            }}
          />
        )}

        {/* TAB 3: CARTE INTERACTIVE DE L'ARCHIPEL (43 ÎLES) */}
        {activeTab === 'map' && (
          <section
            data-tour="tour-map"
            className="bg-white dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-8 relative bg-[#0B1220] min-h-[420px] sm:min-h-[480px] flex flex-col overflow-hidden">
                {!mapImgError ? (
                  <img
                    src={ASSETS.archipelagoMap}
                    alt={`Carte illustrée de l'Archipel de Cyberland et ses ${ISLANDS.length} îles`}
                    referrerPolicy="no-referrer"
                    onError={() => setMapImgError(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-[#0B1220] flex items-center justify-center">
                    <Compass className="w-16 h-16 text-teal-300/35" />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/80 via-[#0B1220]/25 to-[#0B1220]/30 pointer-events-none" />

                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  {mapConnections.map(([aId, bId]) => {
                    const a = getIslandById(aId).mapPosition;
                    const b = getIslandById(bId).mapPosition;
                    const inTrack =
                      activeTrack.islandIds.includes(aId) && activeTrack.islandIds.includes(bId);
                    const isConnected =
                      completedIslands.includes(aId) && completedIslands.includes(bId);
                    const isPartial =
                      completedIslands.includes(aId) || completedIslands.includes(bId);
                    return (
                      <line
                        key={`${aId}-${bId}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={
                          !inTrack
                            ? 'rgba(255,255,255,0.12)'
                            : isConnected
                            ? '#fbbf6b'
                            : isPartial
                            ? '#2dd4bf'
                            : 'rgba(255,255,255,0.6)'
                        }
                        strokeWidth={inTrack && isConnected ? '0.65' : '0.45'}
                        strokeDasharray={isConnected ? '1.8 1.4' : '1.4 1.2'}
                        className={inTrack && (isConnected || isPartial) ? 'flow-dash' : ''}
                      />
                    );
                  })}
                </svg>

                {ISLANDS.map((island) => {
                  const done = completedIslands.includes(island.id);
                  const inTrack = activeTrack.islandIds.includes(island.id);
                  const isNext = nextIsland.id === island.id && !done;
                  const stepNum = String(getAnalystStepNumber(island.id, selectedTrackId)).padStart(2, '0');
                  const shortName = getLocalizedShortCourseName(island.id, lang);
                  const locInfo = getLocalizedCourseInfo(island, lang);
                  return (
                    <button
                      key={island.id}
                      type="button"
                      title={lang === 'fr' ? getNumberedCourseName(island, selectedTrackId) : `${stepNum}. ${locInfo.title.replace(/^\d+\.\s*/, '')}`}
                      onMouseEnter={() => setHoveredIslandId(island.id)}
                      onFocus={() => setHoveredIslandId(island.id)}
                      onClick={() => {
                        playClick();
                        onSelectIsland(island.id);
                      }}
                      style={{
                        left: `${island.mapPosition.x}%`,
                        top: `${island.mapPosition.y}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 group flex items-center gap-1.5 px-2 py-1 rounded-md border text-left transition-all duration-150 hover:scale-105 hover:z-20 focus-visible:scale-105 focus-visible:z-20 shadow-md ${
                        !inTrack
                          ? 'opacity-25 bg-slate-950/75 border-white/20 text-white/80 hover:opacity-95'
                          : done
                          ? 'bg-reward border-reward text-night z-10'
                          : isNext
                          ? 'bg-action-deep border-white text-white z-10'
                          : 'bg-[#0B1220]/90 border-white/35 text-white hover:bg-[#0B1220] z-10'
                      }`}
                    >
                      <span className="font-mono text-[10px] sm:text-[11px] font-bold tabular-nums opacity-95 shrink-0">
                        {done ? `✓ ${stepNum}` : stepNum}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-semibold whitespace-nowrap max-w-[84px] xl:max-w-none truncate">
                        {shortName}
                      </span>
                    </button>
                  );
                })}

                <div className="relative mt-auto px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-white/90">
                  <span>Survolez une île pour prévisualiser, cliquez pour lancer le cours.</span>
                  <span className="font-mono tabular-nums text-action">
                    {completedIslands.length}/{ISLANDS.length}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-white/[0.08] p-6 flex flex-col justify-between gap-5">
                {(() => {
                  const activeLoc = getLocalizedCourseInfo(activeIslandInfo, lang);
                  const activePhaseLoc = activeIslandPhase
                    ? getLocalizedPhaseInfo(activeIslandPhase, lang)
                    : null;
                  const activeStepNum = String(
                    getAnalystStepNumber(activeIslandInfo.id, selectedTrackId)
                  ).padStart(2, '0');
                  return (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-action-deep dark:text-teal-400">
                    {t('header.openCourse')}
                  </p>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeIslandInfo.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: EASE_SWISS }}
                      className="space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="tabular-nums">
                          {t('lesson.courseCounter', {
                            current: activeStepNum,
                            total: visibleIslands.length,
                          })}{' '}
                          ·{' '}
                          {activePhaseLoc
                            ? activePhaseLoc.title.replace(/^(Palier|Phase|Nivel|Stufe|المرحلة)\s*\d+\s*·\s*/i, '')
                            : activeLoc.category}
                        </span>
                        <span className="font-mono tabular-nums text-action-deep dark:text-teal-400 font-semibold shrink-0">
                          +{activeIslandInfo.xpReward} XP
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                        {lang === 'fr'
                          ? getNumberedCourseName(activeIslandInfo, selectedTrackId)
                          : `${activeStepNum}. ${activeLoc.title.replace(/^\d+\.\s*/, '')}`}
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {activeLoc.summary}
                      </p>

                      <div className="pt-2 space-y-1 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-white/[0.06]">
                        <p>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Animation :
                          </span>{' '}
                          {activeIslandInfo.videoTitle} ({activeIslandInfo.videoDuration})
                        </p>
                        <p>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Atelier :
                          </span>{' '}
                          {activeIslandInfo.gameTitle}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          onSelectIsland(activeIslandInfo.id);
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap"
                      >
                        {t('header.openCourse')}
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    </motion.div>
                  </AnimatePresence>
                </div>
                  );
                })()}

                <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.08] space-y-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('home.chooseTrack')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {CAREER_TRACKS.map((track) => {
                      const active = track.id === selectedTrackId;
                      const locTrack = getLocalizedTrackInfo(track, lang);
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => {
                            playClick();
                            onSelectTrack(track.id);
                          }}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                            active
                              ? 'bg-teal-50 dark:bg-teal-500/15 border-action-deep text-action-deep dark:text-teal-300 font-semibold'
                              : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:border-slate-300'
                          }`}
                        >
                          {locTrack.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: CATALOGUE COMPLET (43 COURS + MÉDAILLES + SUCCÈS) */}
        {activeTab === 'catalog' && (
          <div className="space-y-8">
            <section
              data-tour="tour-tracks"
              className="bg-white dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Briefcase className="w-5 h-5 text-action-deep dark:text-teal-400 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {t('home.chooseTrack')}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t('home.catalogSubtitle')} ({trackCompletedCount}/
                      {activeTrack.islandIds.length})
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onOpenAuthzLab && (
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        onOpenAuthzLab();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] hover:border-action-deep rounded-lg transition-colors whitespace-nowrap"
                    >
                      Labo AuthZ &amp; BDD
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onOpenCertificate();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-action-deep dark:text-teal-300 bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Award className="w-3.5 h-3.5" />
                    {t('header.certificate')}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {CAREER_TRACKS.map((track) => {
                  const active = track.id === selectedTrackId;
                  const doneInTrack = track.islandIds.filter((id) =>
                    completedIslands.includes(id)
                  ).length;
                  const locTrack = getLocalizedTrackInfo(track, lang);
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        playClick();
                        onSelectTrack(track.id);
                      }}
                      className={`text-start p-4 rounded-xl border transition-colors space-y-1.5 ${
                        active
                          ? 'bg-teal-50/70 dark:bg-teal-500/15 border-action-deep text-slate-950 dark:text-white'
                          : 'bg-slate-50/60 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:border-teal-400/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold">{locTrack.label}</span>
                        <span className="font-mono text-[11px] font-semibold tabular-nums text-action-deep dark:text-teal-400">
                          {doneInTrack}/{track.islandIds.length}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {locTrack.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 6-Phase Ordered Curriculum */}
            <section id="parcours-iles" data-tour="tour-roadmap" className="space-y-8">
              {groupedPhases.map((phase) => {
                const isPhaseComplete = phase.doneCount === phase.islands.length;
                const locPhase = getLocalizedPhaseInfo(phase, lang);
                return (
                  <div key={phase.id} id={phase.id} className="space-y-4 scroll-mt-20">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-xs font-mono">
                          <span
                            className={`font-bold ${
                              isPhaseComplete
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-action-deep dark:text-teal-400'
                            }`}
                          >
                            0{phase.phaseNumber}
                          </span>
                          <span className="text-slate-400" aria-hidden="true">·</span>
                          <span className="text-slate-500 dark:text-slate-400">{locPhase.subtitle}</span>
                        </div>
                        <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                          {locPhase.title.replace(/^(Palier|Phase|Nivel|Stufe|المرحلة)\s*\d+\s*·\s*/i, '')}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {locPhase.analystGoal}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {phase.doneCount} / {phase.islands.length} {t('home.completedBadge').toLowerCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {phase.islands.map((island) => {
                        const isCompleted = completedIslands.includes(island.id);
                        const isRecommendedNext = !isCompleted && island.id === nextIsland.id;
                        const stars = starsByIsland[island.id] ?? 0;
                        const IconComp =
                          island.id === 1 ? Radio
                          : island.id === 2 ? Compass
                          : island.id === 3 ? ShieldCheck
                          : island.id === 4 ? Cloud
                          : island.id === 5 ? Server
                          : island.id === 6 ? Leaf
                          : island.id === 7 ? Network
                          : island.id === 8 ? Layers
                          : island.id === 9 ? Box
                          : island.id === 10 ? ShieldAlert
                          : island.id === 11 ? KeyRound
                          : island.id === 12 ? GitMerge
                          : island.id === 13 ? Radar
                          : island.id === 14 ? MonitorCheck
                          : island.id === 15 ? FolderTree
                          : island.id === 16 ? Siren
                          : island.id === 17 ? Boxes
                          : island.id === 19 ? Server
                          : island.id === 23 ? MailCheck
                          : island.id === 24 ? Crosshair
                          : island.id === 25 ? FileSearch
                          : island.id === 26 ? Code2
                          : island.id === 27 ? KeyRound
                          : island.id === 28 ? Globe2
                          : island.id === 29 ? TerminalSquare
                          : island.id === 30 ? Server
                          : island.id === 31 ? FolderTree
                          : island.id === 32 ? ShieldCheck
                          : island.id === 33 ? Radar
                          : island.id === 34 ? ShieldCheck
                          : island.id === 35 ? KeyRound
                          : island.id === 36 ? Bug
                          : island.id === 37 ? Brain
                          : island.id === 38 ? FolderTree
                          : island.id === 39 ? Cpu
                          : island.id === 40 ? HardDrive
                          : island.id === 41 ? Activity
                          : island.id === 42 ? Scale
                          : island.id === 43 ? Factory
                          : Lock;

                        const locCard = getLocalizedCourseInfo(island, lang);
                        const cardStepNum = String(
                          getAnalystStepNumber(island.id, selectedTrackId)
                        ).padStart(2, '0');

                        return (
                          <article
                            key={island.id}
                            className={`bg-white dark:bg-[#101728] border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                              isRecommendedNext
                                ? 'border-action-deep dark:border-teal-400 ring-1 ring-teal-500/20'
                                : 'border-slate-200/90 dark:border-white/[0.08] hover:border-teal-400/70'
                            }`}
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <span className="tabular-nums">
                                  <strong className="font-mono font-semibold text-action-deep dark:text-teal-400">
                                    {cardStepNum}
                                  </strong>{' '}
                                  · {locCard.category} · {island.duration}
                                </span>
                                {isCompleted ? (
                                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    {stars > 0 && (
                                      <span className="inline-flex items-center gap-0.5 text-amber-500">
                                        {[1, 2, 3].map((s) => (
                                          <Star
                                            key={s}
                                            className={`w-3 h-3 ${
                                              s <= stars
                                                ? 'fill-amber-400 text-amber-500'
                                                : 'text-slate-300 dark:text-slate-700'
                                            }`}
                                          />
                                        ))}
                                      </span>
                                    )}
                                  </span>
                                ) : (
                                  <IconComp className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
                              </div>

                              <div>
                                <h4 className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                                  {lang === 'fr'
                                    ? getNumberedCourseName(island, selectedTrackId)
                                    : `${cardStepNum}. ${locCard.title.replace(/^\d+\.\s*/, '')}`}
                                </h4>
                                <p className="text-xs font-medium text-action-deep dark:text-teal-400 mt-0.5">
                                  {lang === 'fr' ? island.subtitle : locCard.shortName}
                                </p>
                              </div>

                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                                {locCard.summary}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                playClick();
                                onSelectIsland(island.id);
                              }}
                              className={`w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                                isCompleted
                                  ? 'bg-slate-100 dark:bg-white/[0.06] text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-white/[0.12]'
                                  : isRecommendedNext
                                  ? 'bg-action-deep text-white hover:bg-teal-800'
                                  : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200'
                              }`}
                            >
                              {isCompleted ? 'Revoir ce cours' : 'Ouvrir ce cours'}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>

            <TacticalSocTelemetryBoard
              completedIslandsCount={completedIslands.length}
              totalIslandsCount={ISLANDS.length}
              neutralizedAttacksCount={neutralizedAttacksCount}
              solvedDebugCount={solvedDebugCount}
              ctfFlagsCount={ctfFlagsCount}
              onOpenLabs={onOpenSimulator}
            />

            <ExpertiseBadgesShowcase
              totalXp={totalXp}
              passedExamsCount={passedExamsCount}
              bestExamScore={bestExamScore}
              speedrunsCompleted={speedrunsCompleted}
              neutralizedAttacksCount={neutralizedAttacksCount}
              onOpenExam={onOpenExam}
            />

            <section className="bg-white dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      Quêtes &amp; Succès d&apos;Explorateur
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Défis transverses récompensant votre pratique dans les cours, labos et examens.
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-action-deep dark:text-teal-400 tabular-nums">
                  {unlockedAchievementsCount} / {achievements.length} débloqués
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-xl border space-y-1 ${
                      ach.unlocked
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                        : 'bg-slate-50/70 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                        {ach.unlocked ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        {ach.title}
                      </span>
                      <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                        {ach.progress}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {ach.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Compact Preferences & Classroom Comfort Bar */}
        <section
          data-tour="tour-toolbar"
          className="bg-[#F6F9FC] dark:bg-[#101728] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <LanguageSelector variant="toolbar" align="start" />

            <button
              type="button"
              onClick={() => {
                playClick();
                onToggleDarkMode();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] hover:border-action-deep rounded-lg transition-colors whitespace-nowrap"
            >
              {darkMode ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-action-deep" />
              )}
              {darkMode ? t('header.lightMode') : t('header.darkMode')}
            </button>

            {onChangeLearningPace && (
              <div
                role="group"
                aria-label="Rythme quotidien"
                className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08]"
              >
                <Clock className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1 shrink-0" />
                {LEARNING_PACES.map((pace) => {
                  const active = learningPace === pace.id;
                  const paceLabel =
                    pace.id === 'tranquille'
                      ? t('home.paceRelaxed')
                      : pace.id === 'intensif'
                        ? t('home.paceIntensive')
                        : t('home.paceSteady');
                  return (
                    <button
                      key={pace.id}
                      type="button"
                      onClick={() => {
                        playClick();
                        onChangeLearningPace(pace.id);
                      }}
                      className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-action-deep text-white font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {paceLabel}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                playClick();
                onToggleReadableMode();
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                readableMode
                  ? 'bg-teal-50 dark:bg-teal-500/15 border-action-deep text-action-deep dark:text-teal-300'
                  : 'bg-white dark:bg-white/[0.05] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              {t('home.prefsReadable')} {readableMode ? 'ON' : ''}
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                onToggleProjectionMode();
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                projectionMode
                  ? 'bg-teal-50 dark:bg-teal-500/15 border-action-deep text-action-deep dark:text-teal-300'
                  : 'bg-white dark:bg-white/[0.05] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              {t('home.prefsProjection')} {projectionMode ? 'ON' : ''}
            </button>

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>{t('home.prefsVoice')}</span>
              <select
                value={speechRate}
                onChange={(e) => onChangeSpeechRate(Number(e.target.value))}
                className="px-2 py-1 text-xs font-mono font-medium bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] rounded-lg text-slate-800 dark:text-slate-200"
              >
                <option value={0.85}>0.85x</option>
                <option value={1}>1.0x</option>
                <option value={1.25}>1.25x</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton variant="toolbar" />

            <button
              type="button"
              onClick={() => {
                playClick();
                onOpenCheatsheet();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] hover:border-action-deep rounded-lg transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-action-deep dark:text-teal-400" />
              {t('header.cheatsheets')}
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                onOpenTransfer();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:text-slate-950 dark:bg-white dark:hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5" />
              {t('home.prefsTransfer')}
            </button>

            {completedIslands.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onResetProgress();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t('home.prefsReset')}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
