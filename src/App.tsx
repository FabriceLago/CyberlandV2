import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Award, X } from 'lucide-react';
import {
  CareerTrack,
  DEBUG_TICKETS,
  getAnalystStepNumber,
  getOrderedIslandsForTrack,
  ISLANDS,
} from './data/courseData';
import {
  AchievementDefinition,
  AchievementProgressSnapshot,
  evaluateNewlyUnlockedAchievements,
} from './data/achievements';
import { getHighestUnlockedBadge } from './data/expertiseBadges';
import { LearningPaceId } from './data/mentors';
import { AppRoute, Header } from './components/Header';
import { ArchipelagoView } from './components/ArchipelagoView';
import { DashboardHubView } from './components/DashboardHubView';
import { IslandLessonView } from './components/IslandLessonView';
import { LabCategory, LabsHubView, LabTab } from './components/LabsHubView';
import { AdvancedLabId } from './data/advancedCoursesData';
import { DebugExpressView } from './components/DebugExpressView';
import { StoryboardsView } from './components/StoryboardsView';
import { QuizAndSheetsView } from './components/QuizAndSheetsView';
import { ProMissionsView } from './components/ProMissionsView';
import { ProImmersionView } from './components/ProImmersionView';
import { DefenseModeView } from './components/DefenseModeView';
import { ProSuiteTab, ProSuiteView } from './components/ProSuiteView';
import { LeaderboardView } from './components/LeaderboardView';
import { CertificateModal } from './components/CertificateModal';
import { TransferAndClassModal, TransferPayload } from './components/TransferAndClassModal';
import { CheatsheetModal } from './components/CheatsheetModal';
import { DemoVideoModal } from './components/DemoVideoPlayer';
import { LearningTourOverlay } from './components/LearningTourOverlay';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { PlacementTestModal } from './components/PlacementTestModal';
import { DailyChallengeModal } from './components/DailyChallengeModal';
import {
  decodePassportSnapshot,
  PassportSnapshot,
  SkillsPassportModal,
} from './components/SkillsPassportModal';
import { OfflineIndicator } from './components/PWAInstallControls';
import { PlacementProfileResult } from './data/placementAndDailyData';
import { EASE_SWISS, SPRING_TOAST } from './components/MotionPrimitives';
import { SpeedrunCompletionResult } from './components/labs/SpeedrunModeLab';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  recordDailyLearningActivity,
  recordSimulatorInteraction,
} from './utils/learningHubStorage';

const STORAGE_KEY = 'geminisland_progress_v3'; // guest slot; accounts use `${STORAGE_KEY}:${uid}`
const LEGACY_STORAGE_KEY = 'geminisland_progress_v2';
const OWNER_KEY = 'geminisland_progress_owner';
const MAX_EXTRA_XP = 8000;
const MAX_QUIZ_XP = 15000;

function addExtraXp(current: number, gain: number): number {
  return Math.min(MAX_EXTRA_XP, current + gain);
}

function progressKey(ownerUid: string | null): string {
  return ownerUid ? `${STORAGE_KEY}:${ownerUid}` : STORAGE_KEY;
}

function loadOwner(): string | null {
  try {
    return window.localStorage.getItem(OWNER_KEY);
  } catch {
    return null;
  }
}

// Move guest progress into an account's slot, so the next account on this device cannot inherit it
function moveGuestProgressTo(uid: string): void {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) window.localStorage.setItem(progressKey(uid), raw);
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage quota errors
  }
}

interface StoredProgress {
  learnerName: string;
  completedIslands: number[];
  starsByIsland: Record<number, number>;
  quizBonusXp: number;
  solvedDebugIds: string[];
  extraBonusXp: number;
  darkMode: boolean;
  readableMode: boolean;
  projectionMode: boolean;
  speechRate: number;
  bestExamScore: number | null;
  passedExamsCount: number;
  ddosWon: boolean;
  terminalCompleted: boolean;
  crisisContained: boolean;
  selectedTrackId: CareerTrack['id'];
  xpBoostMultiplier: number;
  xpBoostExpiresAt: number | null;
  bestSpeedrunByCircuit: Record<string, number>;
  speedrunsCompleted: number;
  neutralizedAttacksCount: number;
  isPublicLeaderboard: boolean;
  dailyCompletedDate: string | null;
  dailyStreak: number;
  claimedQuests: string[];
  ctfCapturedFlagIds: string[];
  bestSocSurvivalScore: number;
  bestDefenseScore: number;
  unlockedAchievements: string[];
  achievementUnlockedAt: Record<string, string>;
  learningPace: LearningPaceId;
  completedMissionIds: string[];
  missionBestScores: Record<string, number>;
  completedImmersionDays: number[];
  topologyCompleted: boolean;
  workspaceScope: 'essential' | 'full';
  learningTourCompleted?: boolean;
  placementProfile?: PlacementProfileResult | null;
  socThemeApplied?: boolean;
  docketThemeApplied?: boolean;
}

const DEFAULT_PROGRESS: StoredProgress = {
  learnerName: 'Architecte Explorateur',
  completedIslands: [],
  starsByIsland: {},
  quizBonusXp: 0,
  solvedDebugIds: [],
  extraBonusXp: 0,
  darkMode: false,
  readableMode: false,
  projectionMode: false,
  speechRate: 1,
  bestExamScore: null,
  passedExamsCount: 0,
  ddosWon: false,
  terminalCompleted: false,
  crisisContained: false,
  selectedTrackId: 'all',
  xpBoostMultiplier: 1,
  xpBoostExpiresAt: null,
  bestSpeedrunByCircuit: {},
  speedrunsCompleted: 0,
  neutralizedAttacksCount: 0,
  isPublicLeaderboard: true,
  dailyCompletedDate: null,
  dailyStreak: 0,
  claimedQuests: [],
  ctfCapturedFlagIds: [],
  bestSocSurvivalScore: 0,
  bestDefenseScore: 0,
  unlockedAchievements: [],
  achievementUnlockedAt: {},
  learningPace: 'regulier',
  completedMissionIds: [],
  missionBestScores: {},
  completedImmersionDays: [],
  topologyCompleted: false,
  workspaceScope: 'essential',
  learningTourCompleted: false,
  placementProfile: null,
  socThemeApplied: true,
  docketThemeApplied: true,
};

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function sanitizeNumberMap(
  input: unknown,
  min: number,
  max: number,
  maxEntries = 64
): Record<string, number> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const out: Record<string, number> = {};
  let count = 0;
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (count >= maxEntries) break;
    if (!k || k.length > 64 || FORBIDDEN_KEYS.has(k)) continue;
    if (typeof v === 'number' && Number.isFinite(v)) {
      out[k] = Math.max(min, Math.min(max, Math.round(v)));
      count += 1;
    }
  }
  return out;
}

function sanitizeStarsMap(input: unknown): Record<number, number> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const out: Record<number, number> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    const id = Number(k);
    if (Number.isInteger(id) && id >= 1 && id <= 50 && typeof v === 'number' && Number.isFinite(v)) {
      out[id] = Math.max(0, Math.min(3, Math.round(v)));
    }
  }
  return out;
}

function sanitizeStringMap(input: unknown, maxEntries = 64): Record<string, string> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const out: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (count >= maxEntries) break;
    if (!k || k.length > 64 || FORBIDDEN_KEYS.has(k)) continue;
    if (typeof v === 'string') {
      out[k] = v.slice(0, 32);
      count += 1;
    }
  }
  return out;
}

function sanitizePlacementProfile(input: unknown): PlacementProfileResult | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const raw = input as Record<string, unknown>;
  const rawPillars =
    raw.pillarScores && typeof raw.pillarScores === 'object' && !Array.isArray(raw.pillarScores)
      ? (raw.pillarScores as Record<string, unknown>)
      : null;
  if (!rawPillars) return null;

  const recommendedTrackId: CareerTrack['id'] =
    raw.recommendedTrackId === 'network' ||
    raw.recommendedTrackId === 'cloud-win' ||
    raw.recommendedTrackId === 'soc-cyber'
      ? raw.recommendedTrackId
      : 'all';

  const maxScore = clampInt(raw.maxScore, 1, 50, 12);
  const totalScore = clampInt(raw.totalScore, 0, maxScore, 0);

  return {
    completedAt:
      typeof raw.completedAt === 'string' && raw.completedAt.trim()
        ? raw.completedAt.trim().slice(0, 32)
        : new Date().toISOString().slice(0, 10),
    totalScore,
    maxScore,
    levelLabel:
      typeof raw.levelLabel === 'string' && raw.levelLabel.trim()
        ? raw.levelLabel.trim().slice(0, 56)
        : 'Explorateur',
    levelSummary:
      typeof raw.levelSummary === 'string' ? raw.levelSummary.trim().slice(0, 240) : '',
    recommendedTrackId,
    recommendedTrackLabel:
      typeof raw.recommendedTrackLabel === 'string' && raw.recommendedTrackLabel.trim()
        ? raw.recommendedTrackLabel.trim().slice(0, 64)
        : 'Parcours Complet',
    pillarScores: {
      network: clampInt(rawPillars.network, 0, 100, 0),
      systems: clampInt(rawPillars.systems, 0, 100, 0),
      cloud: clampInt(rawPillars.cloud, 0, 100, 0),
      soc: clampInt(rawPillars.soc, 0, 100, 0),
    },
    priorityIslandIds: Array.isArray(raw.priorityIslandIds)
      ? Array.from(
          new Set(
            raw.priorityIslandIds.filter(
              (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 50
            )
          )
        ).slice(0, 10)
      : [],
  };
}

function toAchievementSnapshot(p: StoredProgress): AchievementProgressSnapshot {
  return {
    completedIslands: p.completedIslands,
    solvedDebugCount: p.solvedDebugIds.length,
    ctfFlagsCount: p.ctfCapturedFlagIds.length,
    neutralizedAttacksCount: p.neutralizedAttacksCount,
    ddosWon: p.ddosWon,
    terminalCompleted: p.terminalCompleted,
    crisisContained: p.crisisContained,
    speedrunsCompleted: p.speedrunsCompleted,
    bestExamScore: p.bestExamScore,
    passedExamsCount: p.passedExamsCount,
    dailyStreak: p.dailyStreak,
    claimedQuestsCount: p.claimedQuests.length,
    bestSocSurvivalScore: p.bestSocSurvivalScore,
  };
}

// Fresh progress that keeps this device's display preferences
function freshProgress(prefs: StoredProgress): StoredProgress {
  return {
    ...DEFAULT_PROGRESS,
    darkMode: prefs.darkMode,
    readableMode: prefs.readableMode,
    projectionMode: prefs.projectionMode,
    speechRate: prefs.speechRate,
  };
}

function loadProgress(ownerUid: string | null): StoredProgress | null {
  try {
    const raw =
      window.localStorage.getItem(progressKey(ownerUid)) ||
      (ownerUid ? null : window.localStorage.getItem(LEGACY_STORAGE_KEY));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return {
      ...DEFAULT_PROGRESS,
      learnerName:
        typeof parsed.learnerName === 'string' && parsed.learnerName.trim()
          ? parsed.learnerName.trim().slice(0, 48)
          : DEFAULT_PROGRESS.learnerName,
      completedIslands: Array.isArray(parsed.completedIslands)
        ? Array.from(
            new Set(
              parsed.completedIslands.filter(
                (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 50
              )
            )
          ).slice(0, 50)
        : [],
      starsByIsland: sanitizeStarsMap(parsed.starsByIsland),
      quizBonusXp: clampInt(parsed.quizBonusXp, 0, MAX_QUIZ_XP, 0),
      solvedDebugIds: Array.isArray(parsed.solvedDebugIds)
        ? Array.from(
            new Set(
              parsed.solvedDebugIds.filter(
                (id): id is string => typeof id === 'string' && id.length <= 48
              )
            )
          ).slice(0, 30)
        : [],
      extraBonusXp: clampInt(parsed.extraBonusXp, 0, MAX_EXTRA_XP, 0),
      darkMode: parsed.docketThemeApplied ? Boolean(parsed.darkMode) : false,
      socThemeApplied: true,
      docketThemeApplied: true,
      readableMode: Boolean(parsed.readableMode),
      projectionMode: Boolean(parsed.projectionMode),
      speechRate:
        typeof parsed.speechRate === 'number' && Number.isFinite(parsed.speechRate)
          ? Math.max(0.5, Math.min(2, parsed.speechRate))
          : 1,
      bestExamScore:
        typeof parsed.bestExamScore === 'number' && Number.isFinite(parsed.bestExamScore)
          ? Math.max(0, Math.min(20, Math.round(parsed.bestExamScore)))
          : null,
      passedExamsCount:
        typeof parsed.passedExamsCount === 'number'
          ? clampInt(parsed.passedExamsCount, 0, 500, 0)
          : typeof parsed.bestExamScore === 'number' && parsed.bestExamScore >= 10
          ? 1
          : 0,
      ddosWon: Boolean(parsed.ddosWon),
      terminalCompleted: Boolean(parsed.terminalCompleted),
      crisisContained: Boolean(parsed.crisisContained),
      selectedTrackId:
        parsed.selectedTrackId === 'network' ||
        parsed.selectedTrackId === 'cloud-win' ||
        parsed.selectedTrackId === 'soc-cyber'
          ? parsed.selectedTrackId
          : 'all',
      xpBoostMultiplier:
        typeof parsed.xpBoostMultiplier === 'number' && Number.isFinite(parsed.xpBoostMultiplier)
          ? Math.max(1, Math.min(3, parsed.xpBoostMultiplier))
          : 1,
      xpBoostExpiresAt:
        typeof parsed.xpBoostExpiresAt === 'number' && Number.isFinite(parsed.xpBoostExpiresAt)
          ? parsed.xpBoostExpiresAt
          : null,
      bestSpeedrunByCircuit: sanitizeNumberMap(parsed.bestSpeedrunByCircuit, 0, 3600000, 20),
      speedrunsCompleted: clampInt(parsed.speedrunsCompleted, 0, 1000, 0),
      neutralizedAttacksCount: clampInt(parsed.neutralizedAttacksCount, 0, 50, 0),
      isPublicLeaderboard:
        typeof parsed.isPublicLeaderboard === 'boolean' ? parsed.isPublicLeaderboard : true,
      dailyCompletedDate:
        typeof parsed.dailyCompletedDate === 'string' ? parsed.dailyCompletedDate.slice(0, 16) : null,
      dailyStreak: clampInt(parsed.dailyStreak, 0, 3650, 0),
      claimedQuests: Array.isArray(parsed.claimedQuests)
        ? parsed.claimedQuests.filter((id): id is string => typeof id === 'string' && id.length <= 48).slice(0, 32)
        : [],
      ctfCapturedFlagIds: Array.isArray(parsed.ctfCapturedFlagIds)
        ? parsed.ctfCapturedFlagIds.filter((id): id is string => typeof id === 'string' && id.length <= 48).slice(0, 64)
        : [],
      bestSocSurvivalScore: clampInt(parsed.bestSocSurvivalScore, 0, 100000, 0),
      bestDefenseScore: clampInt(parsed.bestDefenseScore, 0, 100000, 0),
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements.filter((id): id is string => typeof id === 'string' && id.length <= 64).slice(0, 64)
        : [],
      achievementUnlockedAt: sanitizeStringMap(parsed.achievementUnlockedAt, 64),
      learningPace:
        parsed.learningPace === 'tranquille' ||
        parsed.learningPace === 'regulier' ||
        parsed.learningPace === 'intensif'
          ? parsed.learningPace
          : 'regulier',
      completedMissionIds: Array.isArray(parsed.completedMissionIds)
        ? parsed.completedMissionIds.filter((id): id is string => typeof id === 'string' && id.length <= 64).slice(0, 64)
        : [],
      missionBestScores: sanitizeNumberMap(parsed.missionBestScores, 0, 100, 64),
      completedImmersionDays: Array.isArray(parsed.completedImmersionDays)
        ? parsed.completedImmersionDays.filter(
            (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5
          )
        : [],
      topologyCompleted: Boolean(parsed.topologyCompleted),
      workspaceScope: parsed.workspaceScope === 'full' ? 'full' : 'essential',
      learningTourCompleted: Boolean(parsed.learningTourCompleted),
      placementProfile: sanitizePlacementProfile(parsed.placementProfile),
    };
  } catch {
    return null;
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('archipel');
  const [quizInitialSection, setQuizInitialSection] = useState<'quiz' | 'cases' | 'exam' | 'duel'>('quiz');
  const [labsInitialTarget, setLabsInitialTarget] = useState<{
    category?: LabCategory;
    lab?: LabTab;
  }>({});
  const [activeIslandId, setActiveIslandId] = useState<number>(1);
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const [proSuiteTab, setProSuiteTab] = useState<ProSuiteTab>('ctf');
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false);
  const [demoVideoOpen, setDemoVideoOpen] = useState(false);
  const [learningTourOpen, setLearningTourOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [sharedPassportSnapshot, setSharedPassportSnapshot] = useState<PassportSnapshot | null>(
    null
  );
  // uid owning `progress` (null = guest); restored at startup so a reload shows the right account
  const [progressOwner, setProgressOwner] = useState<string | null>(loadOwner);
  const [progress, setProgress] = useState<StoredProgress>(
    () => loadProgress(progressOwner) ?? DEFAULT_PROGRESS
  );
  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  const [unlockedToastQueue, setUnlockedToastQueue] = useState<AchievementDefinition[]>([]);

  // Firebase Auth & Cloud Sync state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const cloudLoadedForUidRef = useRef<string | null>(null);
  const progressOwnerRef = useRef(progressOwner);
  // uid whose cloud progress was merged successfully; nothing is pushed to the cloud before that
  const [cloudReadyUid, setCloudReadyUid] = useState<string | null>(null);
  const [cloudLoadAttempt, setCloudLoadAttempt] = useState(0);

  const xpBoostRemainingSec = useMemo(() => {
    if (!progress.xpBoostExpiresAt || progress.xpBoostMultiplier <= 1) return 0;
    return Math.max(0, Math.ceil((progress.xpBoostExpiresAt - nowTs) / 1000));
  }, [progress.xpBoostExpiresAt, progress.xpBoostMultiplier, nowTs]);

  const activeMultiplier = xpBoostRemainingSec > 0 ? progress.xpBoostMultiplier : 1;

  useEffect(() => {
    if (!progress.xpBoostExpiresAt || progress.xpBoostExpiresAt <= Date.now()) return;
    const id = window.setInterval(() => {
      setNowTs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [progress.xpBoostExpiresAt]);

  useEffect(() => {
    try {
      window.localStorage.setItem(progressKey(progressOwner), JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress, progressOwner]);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (progress.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.darkMode]);

  // Global Ctrl+K / Cmd+K shortcut for instant search
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, []);

  // Read shared ?passport= URL token for read-only recruiter verification
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('passport');
    if (!token) return;
    const decoded = decodePassportSnapshot(token);
    if (decoded) {
      setSharedPassportSnapshot(decoded);
      setPassportOpen(true);
    }
  }, []);

  const islandXp = useMemo(() => {
    return ISLANDS.filter((i) => progress.completedIslands.includes(i.id)).reduce(
      (sum, i) => sum + i.xpReward,
      0
    );
  }, [progress.completedIslands]);

  const debugBonusXp = useMemo(() => {
    return DEBUG_TICKETS.filter((t) => progress.solvedDebugIds.includes(t.id)).reduce(
      (sum, t) => sum + t.xpReward,
      0
    );
  }, [progress.solvedDebugIds]);

  const totalXp = islandXp + progress.quizBonusXp + debugBonusXp + progress.extraBonusXp;

  const { bestSpeedrunMs, bestSpeedrunCircuit } = useMemo(() => {
    const entries = Object.entries(progress.bestSpeedrunByCircuit).filter(
      ([, ms]) => typeof ms === 'number' && ms > 0
    );
    if (entries.length === 0) {
      return { bestSpeedrunMs: 0, bestSpeedrunCircuit: '' };
    }
    entries.sort((a, b) => a[1] - b[1]);
    return {
      bestSpeedrunMs: Math.min(3600000, Math.round(entries[0][1])),
      bestSpeedrunCircuit: entries[0][0].slice(0, 40),
    };
  }, [progress.bestSpeedrunByCircuit]);

  const highestRankTitle = useMemo(() => {
    const badge = getHighestUnlockedBadge(
      totalXp,
      progress.passedExamsCount,
      progress.bestExamScore,
      progress.speedrunsCompleted,
      progress.neutralizedAttacksCount
    );
    return (badge ? badge.title : 'Explorateur Cyberland').slice(0, 56);
  }, [
    totalXp,
    progress.passedExamsCount,
    progress.bestExamScore,
    progress.speedrunsCompleted,
    progress.neutralizedAttacksCount,
  ]);

  const achievementSnapshot: AchievementProgressSnapshot = useMemo(
    () => toAchievementSnapshot(progress),
    [
      progress.completedIslands,
      progress.solvedDebugIds.length,
      progress.ctfCapturedFlagIds.length,
      progress.neutralizedAttacksCount,
      progress.ddosWon,
      progress.terminalCompleted,
      progress.crisisContained,
      progress.speedrunsCompleted,
      progress.bestExamScore,
      progress.passedExamsCount,
      progress.dailyStreak,
      progress.claimedQuests.length,
      progress.bestSocSurvivalScore,
    ]
  );

  // Evaluate and unlock new achievements automatically whenever progress evolves
  useEffect(() => {
    const newlyUnlocked = evaluateNewlyUnlockedAchievements(
      achievementSnapshot,
      progress.unlockedAchievements
    );
    if (newlyUnlocked.length === 0) return;

    const todayIso = new Date().toISOString().slice(0, 10);
    const totalAchievementXp = newlyUnlocked.reduce((sum, a) => sum + a.xpReward, 0);

    setProgress((prev) => {
      const existingSet = new Set(prev.unlockedAchievements);
      const additions = newlyUnlocked.filter((a) => !existingSet.has(a.id));
      if (additions.length === 0) return prev;

      const nextDates = { ...prev.achievementUnlockedAt };
      additions.forEach((a) => {
        if (!nextDates[a.id]) {
          nextDates[a.id] = todayIso;
        }
      });

      return {
        ...prev,
        unlockedAchievements: [...prev.unlockedAchievements, ...additions.map((a) => a.id)],
        achievementUnlockedAt: nextDates,
        extraBonusXp: addExtraXp(prev.extraBonusXp, totalAchievementXp),
      };
    });

    setUnlockedToastQueue(newlyUnlocked);
  }, [achievementSnapshot, progress.unlockedAchievements]);

  useEffect(() => {
    if (unlockedToastQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setUnlockedToastQueue([]);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [unlockedToastQueue]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      const nextOwner = nextUser?.uid ?? null;
      const prevOwner = progressOwnerRef.current;
      if (nextOwner !== prevOwner) {
        const stored = loadProgress(nextOwner);
        const adoptGuest = !stored && prevOwner === null && nextOwner !== null;
        if (adoptGuest) moveGuestProgressTo(nextOwner);
        setProgress((prev) => stored ?? (adoptGuest ? prev : freshProgress(prev)));
        setProgressOwner(nextOwner);
        progressOwnerRef.current = nextOwner;
        cloudLoadedForUidRef.current = null;
        setCloudReadyUid(null);
        setLastSyncedAt(null);
        try {
          if (nextOwner) window.localStorage.setItem(OWNER_KEY, nextOwner);
          else window.localStorage.removeItem(OWNER_KEY);
        } catch {
          // Ignore storage quota errors
        }
      }
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load and merge Cloud progress once per signed-in user
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    if (cloudLoadedForUidRef.current === user.uid) return;
    cloudLoadedForUidRef.current = user.uid;

    const hydrateFromCloud = async () => {
      const progressPath = `user_progress/${user.uid}`;
      const boardPath = `leaderboard/${user.uid}`;
      try {
        const [progSnap, boardSnap] = await Promise.all([
          getDoc(doc(db, 'user_progress', user.uid)),
          getDoc(doc(db, 'leaderboard', user.uid)),
        ]);
        // Account changed while loading: never merge into another account's progress
        if (cloudLoadedForUidRef.current !== user.uid) return;

        setProgress((prev) => {
          let next = { ...prev };

          // Prefer Google displayName if learnerName is still default
          if (
            next.learnerName === DEFAULT_PROGRESS.learnerName &&
            user.displayName &&
            user.displayName.trim()
          ) {
            next.learnerName = user.displayName.trim().slice(0, 48);
          }

          if (progSnap.exists()) {
            const d = progSnap.data();
            const cloudIslands = Array.isArray(d.completedIslands)
              ? d.completedIslands.filter((n): n is number => Number.isInteger(n))
              : [];
            const mergedIslands = Array.from(
              new Set([...next.completedIslands, ...cloudIslands])
            ).sort((a, b) => a - b);

            const cloudBestExam =
              typeof d.bestExamScore === 'number' && d.bestExamScore >= 0
                ? d.bestExamScore
                : null;
            const mergedBestExam =
              next.bestExamScore === null
                ? cloudBestExam
                : cloudBestExam === null
                  ? next.bestExamScore
                  : Math.max(next.bestExamScore, cloudBestExam);

            const cloudName =
              typeof d.learnerName === 'string' && d.learnerName.trim()
                ? d.learnerName.trim().slice(0, 48)
                : next.learnerName;

            const mergedIslandXp = ISLANDS.filter((i) => mergedIslands.includes(i.id)).reduce(
              (sum, i) => sum + i.xpReward,
              0
            );
            const currentDebugXp = DEBUG_TICKETS.filter((t) =>
              next.solvedDebugIds.includes(t.id)
            ).reduce((sum, t) => sum + t.xpReward, 0);
            const currentTotal =
              mergedIslandXp + next.quizBonusXp + currentDebugXp + next.extraBonusXp;
            const cloudXp = typeof d.totalXp === 'number' ? d.totalXp : 0;
            const xpDelta = cloudXp > currentTotal ? Math.round(cloudXp - currentTotal) : 0;

            const nextBestSpeedrun = { ...next.bestSpeedrunByCircuit };
            if (typeof d.bestSpeedrunMs === 'number' && d.bestSpeedrunMs > 0) {
              const prevRecord = nextBestSpeedrun.cloud_record;
              nextBestSpeedrun.cloud_record =
                typeof prevRecord === 'number'
                  ? Math.min(prevRecord, d.bestSpeedrunMs)
                  : d.bestSpeedrunMs;
            }

            next = {
              ...next,
              learnerName:
                next.learnerName === DEFAULT_PROGRESS.learnerName ? cloudName : next.learnerName,
              completedIslands: mergedIslands,
              bestExamScore: mergedBestExam,
              passedExamsCount: Math.max(
                next.passedExamsCount,
                typeof d.passedExamsCount === 'number' ? d.passedExamsCount : 0
              ),
              speedrunsCompleted: Math.max(
                next.speedrunsCompleted,
                typeof d.speedrunsCompleted === 'number' ? d.speedrunsCompleted : 0
              ),
              neutralizedAttacksCount: Math.max(
                next.neutralizedAttacksCount,
                typeof d.neutralizedAttacksCount === 'number' ? d.neutralizedAttacksCount : 0
              ),
              bestSpeedrunByCircuit: nextBestSpeedrun,
              extraBonusXp: addExtraXp(next.extraBonusXp, xpDelta),
            };
            // The cloud only stores the XP total: what exceeds the extra-XP cap goes to quiz XP
            const overflow = xpDelta - (next.extraBonusXp - prev.extraBonusXp);
            next.quizBonusXp = Math.min(MAX_QUIZ_XP, next.quizBonusXp + overflow);

            // That total already includes achievement XP: mark them unlocked without paying again
            const alreadyPaid = evaluateNewlyUnlockedAchievements(
              toAchievementSnapshot(next),
              next.unlockedAchievements
            );
            next.unlockedAchievements = [
              ...next.unlockedAchievements,
              ...alreadyPaid.map((ach) => ach.id),
            ];
          }

          if (boardSnap.exists()) {
            const bd = boardSnap.data();
            if (typeof bd.isPublic === 'boolean') {
              next.isPublicLeaderboard = bd.isPublic;
            }
          }

          return next;
        });
        setCloudReadyUid(user.uid);
      } catch (err) {
        // Allow a retry (next progress change or manual sync)
        if (cloudLoadedForUidRef.current === user.uid) cloudLoadedForUidRef.current = null;
        handleFirestoreError(err, OperationType.GET, `${progressPath} / ${boardPath}`);
      }
    };

    void hydrateFromCloud();
  }, [authReady, user, cloudLoadAttempt]);

  // Push progress + public leaderboard entry strictly conforming to firestore.rules
  const syncCloudNow = useCallback(async () => {
    if (!user || !user.emailVerified) return;
    if (cloudReadyUid !== user.uid) {
      setCloudLoadAttempt((n) => n + 1);
      return;
    }
    setSyncing(true);

    const safeName = (
      progress.learnerName.trim() ||
      user.displayName?.trim() ||
      'Explorateur Cyberland'
    ).slice(0, 48);
    const safeCompleted = progress.completedIslands
      .filter((id) => Number.isInteger(id) && id >= 1 && id <= 50)
      .slice(0, 50);
    const safeXp = Math.max(0, Math.min(50000, Math.round(totalXp)));
    const safeBestExam =
      progress.bestExamScore === null
        ? -1
        : Math.max(0, Math.min(20, Math.round(progress.bestExamScore)));
    const safePassedExams = Math.max(0, Math.min(500, Math.round(progress.passedExamsCount)));
    const safeSpeedruns = Math.max(0, Math.min(1000, Math.round(progress.speedrunsCompleted)));
    const safeNeutralized = Math.max(
      0,
      Math.min(50, Math.round(progress.neutralizedAttacksCount))
    );
    const safeBestMs = Math.max(0, Math.min(3600000, Math.round(bestSpeedrunMs)));

    const progressRef = doc(db, 'user_progress', user.uid);
    const boardRef = doc(db, 'leaderboard', user.uid);

    try {
      const existingProgress = await getDoc(progressRef);
      const mutableProgress = {
        learnerName: safeName,
        completedIslands: safeCompleted,
        totalXp: safeXp,
        bestExamScore: safeBestExam,
        passedExamsCount: safePassedExams,
        speedrunsCompleted: safeSpeedruns,
        neutralizedAttacksCount: safeNeutralized,
        bestSpeedrunMs: safeBestMs,
        selectedTrackId: progress.selectedTrackId,
        updatedAt: serverTimestamp(),
      };

      if (!existingProgress.exists()) {
        await setDoc(progressRef, {
          userId: user.uid,
          ...mutableProgress,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(progressRef, mutableProgress);
      }

      const existingBoard = await getDoc(boardRef);
      const mutableBoard = {
        displayName: safeName,
        totalXp: safeXp,
        completedIslandsCount: safeCompleted.length,
        bestSpeedrunMs: safeBestMs,
        bestSpeedrunCircuit: bestSpeedrunCircuit.slice(0, 40),
        rankTitle: highestRankTitle.slice(0, 56),
        isPublic: Boolean(progress.isPublicLeaderboard),
        updatedAt: serverTimestamp(),
      };

      if (!existingBoard.exists()) {
        await setDoc(boardRef, {
          userId: user.uid,
          ...mutableBoard,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(boardRef, mutableBoard);
      }

      const now = new Date();
      setLastSyncedAt(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `user_progress/${user.uid}`);
    } finally {
      setSyncing(false);
    }
  }, [
    user,
    cloudReadyUid,
    progress.learnerName,
    progress.completedIslands,
    progress.bestExamScore,
    progress.passedExamsCount,
    progress.speedrunsCompleted,
    progress.neutralizedAttacksCount,
    progress.selectedTrackId,
    progress.isPublicLeaderboard,
    totalXp,
    bestSpeedrunMs,
    bestSpeedrunCircuit,
    highestRankTitle,
  ]);

  // Auto-sync debounced whenever key stats change while signed in
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    const timer = window.setTimeout(() => {
      void syncCloudNow();
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [authReady, user, syncCloudNow]);

  const nextIslandId = useMemo(() => {
    const ordered = getOrderedIslandsForTrack(progress.selectedTrackId);
    const next = ordered.find((i) => !progress.completedIslands.includes(i.id));
    return next ? next.id : (ordered[ordered.length - 1]?.id ?? 1);
  }, [progress.completedIslands, progress.selectedTrackId]);

  const nextStepNumber = useMemo(
    () => getAnalystStepNumber(nextIslandId, progress.selectedTrackId),
    [nextIslandId, progress.selectedTrackId]
  );

  const activeIsland = ISLANDS.find((i) => i.id === activeIslandId) ?? ISLANDS[0];

  const handleOpenIsland = (islandId: number) => {
    setActiveIslandId(islandId);
    setRoute('island');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextRoute: AppRoute) => {
    if (nextRoute === 'quiz') {
      setQuizInitialSection('quiz');
    }
    if (nextRoute === 'simulateur') {
      // A new object each time: the menu returns to the catalogue even from an open lab
      setLabsInitialTarget({});
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVpnLab = () => {
    setLabsInitialTarget({ category: 'tools', lab: 'vpnconfig' });
    setRoute('simulateur');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenServerLab = () => {
    setLabsInitialTarget({ category: 'tools', lab: 'serverconfig' });
    setRoute('simulateur');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTopologyLab = () => {
    setLabsInitialTarget({ category: 'tools', lab: 'topology' });
    setRoute('simulateur');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuthzLab = () => {
    setLabsInitialTarget({ category: 'tools', lab: 'authz' });
    setRoute('simulateur');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdvancedLab = (labId: AdvancedLabId) => {
    if (labId === 'sentinel') {
      setLabsInitialTarget({ category: 'simulators', lab: 'sentinelxdr' });
    } else if (labId === 'wazuh') {
      setLabsInitialTarget({ category: 'simulators', lab: 'wazuhsim' });
    } else if (labId === 'admastery' || labId === 'adpentest') {
      setLabsInitialTarget({ category: 'simulators', lab: 'adbloodhound' });
    } else {
      setLabsInitialTarget({ category: 'tools', lab: labId });
    }
    setRoute('simulateur');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLab = (lab: LabTab) => {
    const isLiveSim =
      lab === 'sentinelxdr' ||
      lab === 'wazuhsim' ||
      lab === 'socqueue' ||
      lab === 'adbloodhound' ||
      lab === 'pcapanalyzer' ||
      lab === 'ciscoios' ||
      lab === 'firewallsim' ||
      lab === 'tlshandshake' ||
      lab === 'k8scluster' ||
      lab === 'extsims';
    setLabsInitialTarget({ category: isLiveSim ? 'simulators' : 'tools', lab });
    setRoute('simulateur');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenExam = () => {
    setQuizInitialSection('exam');
    setRoute('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMission = (missionId?: string) => {
    setActiveMissionId(missionId ?? null);
    setRoute('missions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenImmersion = () => {
    setRoute('immersion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDefense = () => {
    setRoute('defense');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProSuite = useCallback((tab?: ProSuiteTab) => {
    if (tab) {
      setProSuiteTab(tab);
    }
    setRoute('prosuite');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleLearningTour = () => {
    if (learningTourOpen) {
      setLearningTourOpen(false);
      return;
    }
    if (route !== 'archipel') {
      setRoute('archipel');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setLearningTourOpen(true);
  };

  const handleCompleteLearningTour = () => {
    if (!progress.learningTourCompleted) {
      setProgress((prev) => ({ ...prev, learningTourCompleted: true }));
      handleAddExtraXp(25);
    }
  };

  const handleCompleteDailyChallenge = (dateKey: string, xpBonus: number) => {
    recordDailyLearningActivity(2);
    setProgress((p) => {
      if (p.dailyCompletedDate === dateKey) return p;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(yesterday.getDate()).padStart(2, '0')}`;
      const nextStreak = p.dailyCompletedDate === yKey ? p.dailyStreak + 1 : 1;
      return { ...p, dailyCompletedDate: dateKey, dailyStreak: nextStreak };
    });
    handleAddExtraXp(xpBonus);
  };

  const handleCompletePlacementProfile = (profile: PlacementProfileResult) => {
    const isFirstTime = !progress.placementProfile;
    setProgress((prev) => ({
      ...prev,
      placementProfile: profile,
      selectedTrackId: profile.recommendedTrackId,
    }));
    if (isFirstTime) {
      handleAddExtraXp(50);
    }
  };

  const handleCompleteIsland = (islandId: number, stars: number) => {
    recordDailyLearningActivity(2);
    setProgress((prev) => {
      const alreadyCompleted = prev.completedIslands.includes(islandId);
      const completedIslands = alreadyCompleted
        ? prev.completedIslands
        : [...prev.completedIslands, islandId].sort((a, b) => a - b);
      const prevStars = prev.starsByIsland[islandId] ?? 0;
      const island = ISLANDS.find((i) => i.id === islandId);
      const mult =
        prev.xpBoostExpiresAt && prev.xpBoostExpiresAt > Date.now() ? prev.xpBoostMultiplier : 1;
      const boostExtra =
        !alreadyCompleted && island && mult > 1
          ? Math.round(island.xpReward * (mult - 1))
          : 0;
      return {
        ...prev,
        completedIslands,
        starsByIsland: {
          ...prev.starsByIsland,
          [islandId]: Math.max(prevStars, stars),
        },
        extraBonusXp: addExtraXp(prev.extraBonusXp, boostExtra),
      };
    });
  };

  const handleAwardQuizXp = (xpGain: number) => {
    setProgress((prev) => {
      const mult =
        prev.xpBoostExpiresAt && prev.xpBoostExpiresAt > Date.now() ? prev.xpBoostMultiplier : 1;
      const boosted = Math.round(xpGain * mult);
      return {
        ...prev,
        quizBonusXp: Math.max(prev.quizBonusXp, boosted),
      };
    });
  };

  const handleAddExtraXp = (xpGain: number) => {
    setProgress((prev) => {
      const mult =
        prev.xpBoostExpiresAt && prev.xpBoostExpiresAt > Date.now() ? prev.xpBoostMultiplier : 1;
      const boostedGain = Math.round(xpGain * mult);
      return {
        ...prev,
        extraBonusXp: addExtraXp(prev.extraBonusXp, boostedGain),
      };
    });
  };

  const handleCompleteProMission = (missionId: string, score: number, xpReward: number) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedMissionIds.includes(missionId);
      const prevBest = prev.missionBestScores[missionId] ?? 0;
      const mult =
        prev.xpBoostExpiresAt && prev.xpBoostExpiresAt > Date.now() ? prev.xpBoostMultiplier : 1;
      const gainedXp = alreadyDone ? 0 : Math.round(xpReward * mult);
      return {
        ...prev,
        completedMissionIds: alreadyDone
          ? prev.completedMissionIds
          : [...prev.completedMissionIds, missionId],
        missionBestScores: {
          ...prev.missionBestScores,
          [missionId]: Math.max(prevBest, score),
        },
        neutralizedAttacksCount: alreadyDone
          ? prev.neutralizedAttacksCount
          : Math.min(50, prev.neutralizedAttacksCount + 1),
        extraBonusXp: addExtraXp(prev.extraBonusXp, gainedXp),
      };
    });
  };

  const handleCompleteImmersionDay = (dayNumber: number, xpReward: number) => {
    setProgress((prev) => {
      if (prev.completedImmersionDays.includes(dayNumber)) return prev;
      const mult =
        prev.xpBoostExpiresAt && prev.xpBoostExpiresAt > Date.now() ? prev.xpBoostMultiplier : 1;
      const gainedXp = Math.round(xpReward * mult);
      return {
        ...prev,
        completedImmersionDays: [...prev.completedImmersionDays, dayNumber].sort((a, b) => a - b),
        extraBonusXp: addExtraXp(prev.extraBonusXp, gainedXp),
      };
    });
  };

  const handleFinishDefenseSession = (
    score: number,
    neutralizedCount: number,
    xpEarned: number
  ) => {
    setProgress((prev) => ({
      ...prev,
      bestDefenseScore: Math.max(prev.bestDefenseScore, score),
      neutralizedAttacksCount: Math.min(50, prev.neutralizedAttacksCount + neutralizedCount),
    }));
    if (xpEarned > 0) {
      handleAddExtraXp(xpEarned);
    }
  };

  const handleFinishExam = (scoreOutOf20: number) => {
    setProgress((prev) => {
      const mult =
        prev.xpBoostExpiresAt && prev.xpBoostExpiresAt > Date.now() ? prev.xpBoostMultiplier : 1;
      const examXp = Math.round(scoreOutOf20 * 5 * mult);
      return {
        ...prev,
        bestExamScore:
          prev.bestExamScore === null ? scoreOutOf20 : Math.max(prev.bestExamScore, scoreOutOf20),
        passedExamsCount:
          scoreOutOf20 >= 10 ? prev.passedExamsCount + 1 : prev.passedExamsCount,
        extraBonusXp: addExtraXp(prev.extraBonusXp, examXp),
      };
    });
  };

  const handleSolveDebugTicket = (ticketId: string) => {
    setProgress((prev) => {
      if (prev.solvedDebugIds.includes(ticketId)) return prev;
      const ticket = DEBUG_TICKETS.find((t) => t.id === ticketId);
      const mult =
        prev.xpBoostExpiresAt && prev.xpBoostExpiresAt > Date.now() ? prev.xpBoostMultiplier : 1;
      const boostExtra = ticket && mult > 1 ? Math.round(ticket.xpReward * (mult - 1)) : 0;
      return {
        ...prev,
        solvedDebugIds: [...prev.solvedDebugIds, ticketId],
        extraBonusXp: addExtraXp(prev.extraBonusXp, boostExtra),
      };
    });
  };

  const handleCompleteSpeedrun = (result: SpeedrunCompletionResult) => {
    const now = Date.now();
    setNowTs(now);
    setProgress((prev) => {
      const prevBest = prev.bestSpeedrunByCircuit[result.circuitId];
      const bestMs =
        typeof prevBest === 'number' ? Math.min(prevBest, result.durationMs) : result.durationMs;
      const nextExpiresAt = now + result.durationMinutes * 60 * 1000;
      const stillActive = prev.xpBoostExpiresAt !== null && prev.xpBoostExpiresAt > now;
      const nextMultiplier = stillActive
        ? Math.max(prev.xpBoostMultiplier, result.multiplier)
        : result.multiplier;
      return {
        ...prev,
        xpBoostMultiplier: nextMultiplier,
        xpBoostExpiresAt: Math.max(prev.xpBoostExpiresAt ?? 0, nextExpiresAt),
        bestSpeedrunByCircuit: {
          ...prev.bestSpeedrunByCircuit,
          [result.circuitId]: bestMs,
        },
        speedrunsCompleted: prev.speedrunsCompleted + 1,
        extraBonusXp: addExtraXp(prev.extraBonusXp, result.instantBonusXp),
      };
    });
  };

  const handleImportProgress = (payload: TransferPayload) => {
    setProgress((prev) => ({
      ...prev,
      learnerName: (payload.name || DEFAULT_PROGRESS.learnerName).trim().slice(0, 48),
      completedIslands: Array.from(
        new Set(
          payload.completedIslands.filter(
            (n) => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 50
          )
        )
      ).slice(0, 50),
      starsByIsland: sanitizeStarsMap(payload.starsByIsland),
      quizBonusXp: clampInt(payload.quizBonusXp, 0, MAX_QUIZ_XP, 0),
      solvedDebugIds: Array.from(
        new Set(payload.solvedDebugIds.filter((id) => typeof id === 'string' && id.length <= 48))
      ).slice(0, 30),
      extraBonusXp: clampInt(payload.extraBonusXp, 0, MAX_EXTRA_XP, 0),
    }));
  };

  const handleResetProgress = () => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      learnerName: prev.learnerName,
      learningPace: prev.learningPace,
      darkMode: prev.darkMode,
      readableMode: prev.readableMode,
      projectionMode: prev.projectionMode,
      speechRate: prev.speechRate,
    }));
  };

  return (
    <MotionConfig reducedMotion="user">
    <div
      className={`min-h-screen flex flex-col bg-white dark:bg-[#0B0F1A] workspace-canvas text-slate-900 dark:text-slate-100 transition-colors ${
        progress.readableMode ? 'readable-mode' : ''
      } ${progress.projectionMode ? 'projection-mode' : ''}`}
    >
      <Header
        activeRoute={route}
        activeIslandId={activeIslandId}
        onNavigate={handleNavigate}
        nextIslandId={nextIslandId}
        nextStepNumber={nextStepNumber}
        onOpenIsland={handleOpenIsland}
        onOpenDemoVideo={() => setDemoVideoOpen(true)}
        onOpenCheatsheet={() => setCheatsheetOpen(true)}
        onOpenCertificate={() => setCertificateOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenPlacement={() => setPlacementOpen(true)}
        onOpenDailyChallenge={() => setDailyOpen(true)}
        onOpenPassport={() => {
          setSharedPassportSnapshot(null);
          setPassportOpen(true);
        }}
        darkMode={progress.darkMode}
        onToggleDarkMode={() => setProgress((p) => ({ ...p, darkMode: !p.darkMode }))}
        learningTourActive={learningTourOpen}
        onToggleLearningTour={handleToggleLearningTour}
        workspaceScope={progress.workspaceScope}
        xpBoostMultiplier={activeMultiplier}
        xpBoostRemainingSec={xpBoostRemainingSec}
        isSignedIn={Boolean(user)}
        userLabel={progress.learnerName || user?.displayName || null}
      />

      <main
        className={
          route === 'archipel'
            ? 'flex-1 w-full'
            : route === 'island'
              ? 'flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'
              : 'flex-1 max-w-[1180px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'
        }
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={route === 'island' ? `island-${activeIslandId}` : route}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: EASE_SWISS }}
            >
        {route === 'dashboard' && (
          <DashboardHubView
            user={user}
            learnerName={progress.learnerName}
            selectedTrackId={progress.selectedTrackId}
            completedIslands={progress.completedIslands}
            starsByIsland={progress.starsByIsland}
            totalXp={totalXp}
            bestExamScore={progress.bestExamScore}
            dailyStreak={progress.dailyStreak}
            completedMissionIds={progress.completedMissionIds}
            ctfCapturedFlagIds={progress.ctfCapturedFlagIds}
            onSelectTrack={(trackId) =>
              setProgress((p) => ({ ...p, selectedTrackId: trackId }))
            }
            onOpenIsland={handleOpenIsland}
            onOpenLab={handleOpenLab}
            onOpenDailyChallenge={() => setDailyOpen(true)}
            onAwardXp={handleAddExtraXp}
          />
        )}

        {route === 'archipel' && (
          <ArchipelagoView
            learnerName={progress.learnerName}
            learningPace={progress.learningPace}
            onChangeLearnerName={(name) =>
              setProgress((p) => ({
                ...p,
                learnerName: name.trim().slice(0, 48) || DEFAULT_PROGRESS.learnerName,
              }))
            }
            onChangeLearningPace={(pace) =>
              setProgress((p) => ({ ...p, learningPace: pace }))
            }
            completedIslands={progress.completedIslands}
            starsByIsland={progress.starsByIsland}
            solvedDebugCount={progress.solvedDebugIds.length}
            ctfFlagsCount={progress.ctfCapturedFlagIds.length}
            bestExamScore={progress.bestExamScore}
            passedExamsCount={progress.passedExamsCount}
            ddosWon={progress.ddosWon}
            terminalCompleted={progress.terminalCompleted}
            crisisContained={progress.crisisContained}
            speedrunsCompleted={progress.speedrunsCompleted}
            neutralizedAttacksCount={progress.neutralizedAttacksCount}
            selectedTrackId={progress.selectedTrackId}
            xp={islandXp}
            quizBonusXp={progress.quizBonusXp}
            debugBonusXp={debugBonusXp}
            extraBonusXp={progress.extraBonusXp}
            darkMode={progress.darkMode}
            readableMode={progress.readableMode}
            projectionMode={progress.projectionMode}
            speechRate={progress.speechRate}
            onSelectTrack={(trackId) =>
              setProgress((p) => ({ ...p, selectedTrackId: trackId }))
            }
            onToggleDarkMode={() =>
              setProgress((p) => ({ ...p, darkMode: !p.darkMode }))
            }
            onToggleReadableMode={() =>
              setProgress((p) => ({ ...p, readableMode: !p.readableMode }))
            }
            onToggleProjectionMode={() =>
              setProgress((p) => ({ ...p, projectionMode: !p.projectionMode }))
            }
            onChangeSpeechRate={(rate) =>
              setProgress((p) => ({ ...p, speechRate: rate }))
            }
            completedMissionsCount={progress.completedMissionIds.length}
            missionBestScores={progress.missionBestScores}
            completedImmersionDaysCount={progress.completedImmersionDays.length}
            topologyCompleted={progress.topologyCompleted}
            bestDefenseScore={progress.bestDefenseScore}
            workspaceScope={progress.workspaceScope}
            onChangeWorkspaceScope={(scope) =>
              setProgress((p) => ({ ...p, workspaceScope: scope }))
            }
            onSelectIsland={handleOpenIsland}
            onOpenDefense={handleOpenDefense}
            onOpenImmersion={handleOpenImmersion}
            onOpenMissions={handleOpenMission}
            onOpenTopologyLab={handleOpenTopologyLab}
            onOpenAuthzLab={handleOpenAuthzLab}
            onOpenSimulator={() => handleNavigate('simulateur')}
            onOpenExam={handleOpenExam}
            onOpenCertificate={() => setCertificateOpen(true)}
            onOpenTransfer={() => setTransferOpen(true)}
            onOpenCheatsheet={() => setCheatsheetOpen(true)}
            onOpenDemoVideo={() => setDemoVideoOpen(true)}
            learningTourActive={learningTourOpen}
            onToggleLearningTour={handleToggleLearningTour}
            onOpenIncidentLab={() => handleOpenLab('incidentchain')}
            onOpenLeaderboard={() => handleNavigate('classement')}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenPlacement={() => setPlacementOpen(true)}
            onOpenDailyChallenge={() => setDailyOpen(true)}
            onOpenPassport={() => {
              setSharedPassportSnapshot(null);
              setPassportOpen(true);
            }}
            dailyCompletedDate={progress.dailyCompletedDate}
            dailyStreak={progress.dailyStreak}
            placementProfile={progress.placementProfile ?? null}
            xpBoostMultiplier={activeMultiplier}
            xpBoostRemainingSec={xpBoostRemainingSec}
            onResetProgress={handleResetProgress}
          />
        )}

        {route === 'defense' && (
          <DefenseModeView
            bestDefenseScore={progress.bestDefenseScore}
            onFinishDefenseSession={handleFinishDefenseSession}
          />
        )}

        {route === 'immersion' && (
          <ProImmersionView
            completedDays={progress.completedImmersionDays}
            onCompleteDay={handleCompleteImmersionDay}
            onOpenIsland={handleOpenIsland}
          />
        )}

        {route === 'missions' && (
          <ProMissionsView
            initialMissionId={activeMissionId}
            completedMissionIds={progress.completedMissionIds}
            missionBestScores={progress.missionBestScores}
            onCompleteMission={handleCompleteProMission}
            onOpenIsland={handleOpenIsland}
          />
        )}

        {route === 'island' && (
          <IslandLessonView
            island={activeIsland}
            selectedTrackId={progress.selectedTrackId}
            completedIslands={progress.completedIslands}
            starsByIsland={progress.starsByIsland}
            defaultSpeechRate={progress.speechRate}
            onCompleteIsland={handleCompleteIsland}
            onSelectIsland={handleOpenIsland}
            onBackToMap={() => handleNavigate('archipel')}
            onOpenVpnLab={handleOpenVpnLab}
            onOpenServerLab={handleOpenServerLab}
            onOpenAdvancedLab={handleOpenAdvancedLab}
            onOpenMission={handleOpenMission}
            onOpenCheatsheet={() => setCheatsheetOpen(true)}
            onAwardLabXp={(xp) => {
              recordSimulatorInteraction();
              handleAddExtraXp(xp);
            }}
          />
        )}

        {route === 'simulateur' && (
          <LabsHubView
            initialTarget={labsInitialTarget}
            onOpenCheatsheet={() => setCheatsheetOpen(true)}
            onWinDdosXp={() => {
              setProgress((p) => ({
                ...p,
                ddosWon: true,
                neutralizedAttacksCount: Math.min(50, p.neutralizedAttacksCount + 1),
              }));
              handleAddExtraXp(100);
            }}
            onCompleteTerminalMissions={() => {
              setProgress((p) => ({ ...p, terminalCompleted: true }));
              handleAddExtraXp(50);
            }}
            onContainCrisis={() => {
              setProgress((p) => ({ ...p, crisisContained: true }));
              handleAddExtraXp(120);
            }}
            onMasterSqli={() => {
              setProgress((p) => ({
                ...p,
                neutralizedAttacksCount: Math.min(50, p.neutralizedAttacksCount + 1),
              }));
              handleAddExtraXp(80);
            }}
            onNeutralizeCyberAttack={() => {
              setProgress((p) => ({
                ...p,
                neutralizedAttacksCount: Math.min(50, p.neutralizedAttacksCount + 1),
              }));
              handleAddExtraXp(50);
            }}
            onCompleteTopology={() => {
              setProgress((p) => ({ ...p, topologyCompleted: true }));
            }}
            onAwardLabXp={(xp) => {
              recordSimulatorInteraction();
              handleAddExtraXp(xp);
            }}
            onCaptureCtfFlag={(flagId, xp) => {
              setProgress((p) => {
                if (p.ctfCapturedFlagIds.includes(flagId)) return p;
                return { ...p, ctfCapturedFlagIds: [...p.ctfCapturedFlagIds, flagId] };
              });
              handleAddExtraXp(xp);
            }}
            bestSocSurvivalScore={progress.bestSocSurvivalScore}
            onFinishSocSurvival={(score, xpEarned) => {
              setProgress((p) => ({
                ...p,
                bestSocSurvivalScore: Math.max(p.bestSocSurvivalScore, score),
              }));
              handleAddExtraXp(xpEarned);
            }}
            bestSpeedrunByCircuit={progress.bestSpeedrunByCircuit}
            xpBoostMultiplier={activeMultiplier}
            xpBoostRemainingSec={xpBoostRemainingSec}
            onCompleteSpeedrun={handleCompleteSpeedrun}
          />
        )}

        {route === 'debug' && (
          <DebugExpressView
            completedIslands={progress.completedIslands}
            solvedDebugIds={progress.solvedDebugIds}
            onSolveDebugTicket={handleSolveDebugTicket}
          />
        )}

        {route === 'storyboards' && (
          <StoryboardsView
            onNavigate={handleNavigate}
            onOpenIsland={handleOpenIsland}
          />
        )}

        {route === 'prosuite' && (
          <ProSuiteView
            initialTab={proSuiteTab}
            learnerName={progress.learnerName}
            completedIslands={progress.completedIslands}
            completedMissionIds={progress.completedMissionIds}
            completedImmersionDays={progress.completedImmersionDays}
            capturedFlagIds={progress.ctfCapturedFlagIds}
            bestExamScore={progress.bestExamScore}
            bestSocSurvivalScore={progress.bestSocSurvivalScore}
            totalXp={totalXp}
            dailyStreak={progress.dailyStreak}
            onCaptureFlag={(flagId, xp) => {
              setProgress((p) => {
                if (p.ctfCapturedFlagIds.includes(flagId)) return p;
                return { ...p, ctfCapturedFlagIds: [...p.ctfCapturedFlagIds, flagId] };
              });
              if (xp > 0) handleAddExtraXp(xp);
            }}
            onCompleteWarRoom={(score, xpEarned, contained) => {
              setProgress((p) => ({
                ...p,
                bestSocSurvivalScore: Math.max(p.bestSocSurvivalScore, score),
                crisisContained: p.crisisContained || contained,
                neutralizedAttacksCount: contained
                  ? Math.min(50, p.neutralizedAttacksCount + 1)
                  : p.neutralizedAttacksCount,
              }));
              if (xpEarned > 0) handleAddExtraXp(xpEarned);
            }}
            onAwardXp={(xp) => {
              if (xp > 0) handleAddExtraXp(xp);
            }}
            onOpenIsland={handleOpenIsland}
          />
        )}

        {route === 'quiz' && (
          <QuizAndSheetsView
            initialSection={quizInitialSection}
            bestExamScore={progress.bestExamScore}
            completedIslands={progress.completedIslands}
            onAwardQuizXp={handleAwardQuizXp}
            onAwardCaseXp={(xp) => handleAddExtraXp(xp)}
            onFinishExam={handleFinishExam}
            onOpenIsland={handleOpenIsland}
            onOpenLab={handleOpenLab}
          />
        )}

        {route === 'classement' && (
          <LeaderboardView
            user={user}
            authReady={authReady}
            learnerName={progress.learnerName}
            learningPace={progress.learningPace}
            onChangeLearnerName={(name) =>
              setProgress((p) => ({ ...p, learnerName: name.slice(0, 48) }))
            }
            totalXp={totalXp}
            completedIslandsCount={progress.completedIslands.length}
            bestSpeedrunMs={bestSpeedrunMs}
            isPublicLeaderboard={progress.isPublicLeaderboard}
            onTogglePublicLeaderboard={() =>
              setProgress((p) => ({ ...p, isPublicLeaderboard: !p.isPublicLeaderboard }))
            }
            onSyncNow={syncCloudNow}
            syncing={syncing}
            lastSyncedAt={lastSyncedAt}
            dailyCompletedDate={progress.dailyCompletedDate}
            dailyStreak={progress.dailyStreak}
            solvedDebugCount={progress.solvedDebugIds.length}
            neutralizedAttacksCount={progress.neutralizedAttacksCount}
            ctfFlagsCount={progress.ctfCapturedFlagIds.length}
            speedrunsCompleted={progress.speedrunsCompleted}
            claimedQuests={progress.claimedQuests}
            unlockedAchievements={progress.unlockedAchievements}
            achievementUnlockedAt={progress.achievementUnlockedAt}
            achievementSnapshot={achievementSnapshot}
            onClaimQuest={(questId, xpReward) => {
              setProgress((p) => {
                if (p.claimedQuests.includes(questId)) return p;
                return { ...p, claimedQuests: [...p.claimedQuests, questId] };
              });
              handleAddExtraXp(xpReward);
            }}
            onCompleteDailyChallenge={handleCompleteDailyChallenge}
          />
        )}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {unlockedToastQueue.length > 0 && (
          <motion.div
            key="achievement-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={SPRING_TOAST}
            className="medal-sheen fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] rounded-2xl border border-amber-300 dark:border-amber-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xl p-4 flex items-start gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-xs font-mono font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                {unlockedToastQueue.length === 1
                  ? 'Succès débloqué'
                  : `${unlockedToastQueue.length} succès débloqués`}
              </div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                {unlockedToastQueue.map((a) => a.title).join(' · ')}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                +
                {unlockedToastQueue
                  .reduce((sum, a) => sum + a.xpReward, 0)
                  .toLocaleString('fr-FR')}{' '}
                XP ajoutés à votre profil
              </div>
              {route !== 'classement' && (
                <button
                  type="button"
                  onClick={() => {
                    setUnlockedToastQueue([]);
                    handleNavigate('classement');
                  }}
                  className="mt-1 inline-flex items-center text-xs font-bold text-sky-700 dark:text-sky-400 hover:underline"
                >
                  Voir mes médailles dans le profil →
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setUnlockedToastQueue([])}
              aria-label="Fermer la notification"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <CertificateModal
        isOpen={certificateOpen}
        onClose={() => setCertificateOpen(false)}
        completedIslands={progress.completedIslands}
        starsByIsland={progress.starsByIsland}
        totalXp={totalXp}
        bestExamScore={progress.bestExamScore}
        passedExamsCount={progress.passedExamsCount}
        selectedTrackId={progress.selectedTrackId}
      />

      <TransferAndClassModal
        isOpen={transferOpen}
        onClose={() => setTransferOpen(false)}
        currentProgress={{
          name: progress.learnerName,
          completedIslands: progress.completedIslands,
          starsByIsland: progress.starsByIsland,
          quizBonusXp: progress.quizBonusXp,
          solvedDebugIds: progress.solvedDebugIds,
          extraBonusXp: progress.extraBonusXp,
        }}
        onImportProgress={handleImportProgress}
      />

      <CheatsheetModal
        isOpen={cheatsheetOpen}
        onClose={() => setCheatsheetOpen(false)}
      />

      <DemoVideoModal
        isOpen={demoVideoOpen}
        onClose={() => setDemoVideoOpen(false)}
        onNavigate={handleNavigate}
        onOpenIsland={handleOpenIsland}
      />

      <LearningTourOverlay
        isOpen={learningTourOpen}
        onClose={() => setLearningTourOpen(false)}
        onCompleteTour={handleCompleteLearningTour}
        alreadyCompleted={Boolean(progress.learningTourCompleted)}
        workspaceScope={progress.workspaceScope}
        onNavigateRoute={handleNavigate}
        onOpenFirstCourse={() => handleOpenIsland(nextIslandId)}
      />

      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        selectedTrackId={progress.selectedTrackId}
        completedIslands={progress.completedIslands}
        onOpenIsland={handleOpenIsland}
        onOpenLab={handleOpenLab}
        onOpenMission={handleOpenMission}
        onNavigate={handleNavigate}
        onOpenPlacement={() => setPlacementOpen(true)}
        onOpenDailyChallenge={() => setDailyOpen(true)}
        onOpenPassport={() => {
          setSharedPassportSnapshot(null);
          setPassportOpen(true);
        }}
        onOpenCheatsheet={() => setCheatsheetOpen(true)}
        onOpenCertificate={() => setCertificateOpen(true)}
        onOpenExam={handleOpenExam}
        onOpenProSuite={handleOpenProSuite}
      />

      <PlacementTestModal
        isOpen={placementOpen}
        onClose={() => setPlacementOpen(false)}
        existingProfile={progress.placementProfile ?? null}
        onCompleteProfile={handleCompletePlacementProfile}
        onApplyTrackAndOpenCourse={(trackId, islandId) => {
          setProgress((p) => ({ ...p, selectedTrackId: trackId }));
          handleOpenIsland(islandId);
        }}
      />

      <DailyChallengeModal
        isOpen={dailyOpen}
        onClose={() => setDailyOpen(false)}
        dailyCompletedDate={progress.dailyCompletedDate}
        dailyStreak={progress.dailyStreak}
        onCompleteDaily={handleCompleteDailyChallenge}
        onOpenIsland={handleOpenIsland}
      />

      <SkillsPassportModal
        isOpen={passportOpen}
        onClose={() => {
          setPassportOpen(false);
          if (sharedPassportSnapshot) {
            setSharedPassportSnapshot(null);
            const url = new URL(window.location.href);
            url.searchParams.delete('passport');
            window.history.replaceState({}, '', url.toString());
          }
        }}
        readOnlySnapshot={sharedPassportSnapshot}
        learnerName={progress.learnerName}
        completedIslands={progress.completedIslands}
        totalXp={totalXp}
        bestExamScore={progress.bestExamScore}
        passedExamsCount={progress.passedExamsCount}
        speedrunsCompleted={progress.speedrunsCompleted}
        neutralizedAttacksCount={progress.neutralizedAttacksCount}
        completedMissionsCount={progress.completedMissionIds.length}
        completedImmersionDaysCount={progress.completedImmersionDays.length}
        dailyStreak={progress.dailyStreak}
        ctfFlagsCount={progress.ctfCapturedFlagIds.length}
        solvedDebugCount={progress.solvedDebugIds.length}
        placementProfile={progress.placementProfile ?? null}
      />

      <OfflineIndicator />

      <footer className="border-t border-slate-200/80 dark:border-white/[0.08] bg-[#F6F9FC] dark:bg-[#0F1626]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p className="font-medium text-slate-600 dark:text-slate-400">
            Cyberland · Formation interactive Réseaux, Cloud &amp; Cybersécurité
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Tableau de bord
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Recherche (Ctrl+K)
            </button>
            <button
              type="button"
              onClick={() => setPlacementOpen(true)}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Test de niveau
            </button>
            <button
              type="button"
              onClick={() => setDailyOpen(true)}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Défi du jour
            </button>
            <button
              type="button"
              onClick={() => {
                setSharedPassportSnapshot(null);
                setPassportOpen(true);
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Passeport CV
            </button>
            <button
              type="button"
              onClick={() => handleOpenProSuite('ctf')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Arène Pro
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('defense')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Défense Live
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('debug')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Debug &amp; Mémo
            </button>
            <button
              type="button"
              onClick={() => setCheatsheetOpen(true)}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Anti-sèches
            </button>
            <button
              type="button"
              onClick={() => setCertificateOpen(true)}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Mon Diplôme
            </button>
          </div>
        </div>
      </footer>
    </div>
    </MotionConfig>
  );
}
