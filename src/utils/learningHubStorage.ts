export interface LearningHubState {
  /** YYYY-MM-DD -> number of learning actions recorded that day */
  activityByDate: Record<string, number>;
  /** Target active days per week (3, 5, or 7) */
  weeklyGoalDays: 3 | 5 | 7;
  /** Remaining Streak Freeze tokens */
  freezeTokens: number;
  /** YYYY-MM-DD dates protected by a Streak Freeze */
  frozenDates: string[];
  /** Bookmarked ("Saved Rooms") course IDs */
  bookmarkedIslandIds: number[];
  /** Personal study notes keyed by islandId */
  notesByIsland: Record<number, string>;
  /** Completed granular Room task IDs keyed by islandId */
  completedTasksByIsland: Record<number, string[]>;
  /** Last opened island IDs in recency order (most recent first) */
  recentIslandIds: number[];
  /** Weekly quest IDs claimed (prefixed by ISO week key e.g. 2026-W49:quest_id) */
  claimedWeeklyQuests: string[];
  /** Seasonal event milestone IDs claimed */
  claimedSeasonMilestones: string[];
  /** Counter of live simulator interactions this week (keyed by week key) */
  simRunsByWeek: Record<string, number>;
}

const HUB_STORAGE_KEY = 'cyberland_learning_hub_v1';
export const HUB_UPDATE_EVENT = 'cyberland-learning-hub-updated';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getIsoWeekKey(date: Date = new Date()): string {
  const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

const DEFAULT_HUB_STATE: LearningHubState = {
  activityByDate: {},
  weeklyGoalDays: 3,
  freezeTokens: 2,
  frozenDates: [],
  bookmarkedIslandIds: [32, 44],
  notesByIsland: {},
  completedTasksByIsland: {},
  recentIslandIds: [],
  claimedWeeklyQuests: [],
  claimedSeasonMilestones: [],
  simRunsByWeek: {},
};

export function loadLearningHubState(): LearningHubState {
  try {
    const raw = window.localStorage.getItem(HUB_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_HUB_STATE };
    const parsed = JSON.parse(raw) as Partial<LearningHubState>;
    return {
      activityByDate:
        parsed.activityByDate && typeof parsed.activityByDate === 'object'
          ? parsed.activityByDate
          : {},
      weeklyGoalDays:
        parsed.weeklyGoalDays === 3 || parsed.weeklyGoalDays === 5 || parsed.weeklyGoalDays === 7
          ? parsed.weeklyGoalDays
          : 3,
      freezeTokens:
        typeof parsed.freezeTokens === 'number' && parsed.freezeTokens >= 0
          ? parsed.freezeTokens
          : 2,
      frozenDates: Array.isArray(parsed.frozenDates) ? parsed.frozenDates : [],
      bookmarkedIslandIds: Array.isArray(parsed.bookmarkedIslandIds)
        ? parsed.bookmarkedIslandIds
        : [32, 44],
      notesByIsland:
        parsed.notesByIsland && typeof parsed.notesByIsland === 'object'
          ? parsed.notesByIsland
          : {},
      completedTasksByIsland:
        parsed.completedTasksByIsland && typeof parsed.completedTasksByIsland === 'object'
          ? parsed.completedTasksByIsland
          : {},
      recentIslandIds: Array.isArray(parsed.recentIslandIds) ? parsed.recentIslandIds : [],
      claimedWeeklyQuests: Array.isArray(parsed.claimedWeeklyQuests)
        ? parsed.claimedWeeklyQuests
        : [],
      claimedSeasonMilestones: Array.isArray(parsed.claimedSeasonMilestones)
        ? parsed.claimedSeasonMilestones
        : [],
      simRunsByWeek:
        parsed.simRunsByWeek && typeof parsed.simRunsByWeek === 'object'
          ? parsed.simRunsByWeek
          : {},
    };
  } catch {
    return { ...DEFAULT_HUB_STATE };
  }
}

export function saveLearningHubState(next: LearningHubState): LearningHubState {
  try {
    window.localStorage.setItem(HUB_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(HUB_UPDATE_EVENT));
  } catch {
    // Ignore storage quota errors in private mode
  }
  return next;
}

export function updateLearningHubState(
  updater: (prev: LearningHubState) => LearningHubState
): LearningHubState {
  const prev = loadLearningHubState();
  const next = updater(prev);
  return saveLearningHubState(next);
}

export function recordDailyLearningActivity(weight = 1): LearningHubState {
  const today = getLocalDateKey();
  return updateLearningHubState((prev) => ({
    ...prev,
    activityByDate: {
      ...prev.activityByDate,
      [today]: (prev.activityByDate[today] ?? 0) + weight,
    },
  }));
}

export function recordCourseVisit(islandId: number): LearningHubState {
  const today = getLocalDateKey();
  return updateLearningHubState((prev) => {
    const filtered = prev.recentIslandIds.filter((id) => id !== islandId);
    return {
      ...prev,
      recentIslandIds: [islandId, ...filtered].slice(0, 12),
      activityByDate: {
        ...prev.activityByDate,
        [today]: Math.max(1, prev.activityByDate[today] ?? 0),
      },
    };
  });
}

export function recordSimulatorInteraction(): LearningHubState {
  const today = getLocalDateKey();
  const week = getIsoWeekKey();
  return updateLearningHubState((prev) => ({
    ...prev,
    activityByDate: {
      ...prev.activityByDate,
      [today]: (prev.activityByDate[today] ?? 0) + 2,
    },
    simRunsByWeek: {
      ...prev.simRunsByWeek,
      [week]: (prev.simRunsByWeek[week] ?? 0) + 1,
    },
  }));
}

export function toggleCourseBookmark(islandId: number): LearningHubState {
  return updateLearningHubState((prev) => {
    const exists = prev.bookmarkedIslandIds.includes(islandId);
    return {
      ...prev,
      bookmarkedIslandIds: exists
        ? prev.bookmarkedIslandIds.filter((id) => id !== islandId)
        : [islandId, ...prev.bookmarkedIslandIds],
    };
  });
}

export function saveCourseNote(islandId: number, content: string): LearningHubState {
  const today = getLocalDateKey();
  return updateLearningHubState((prev) => {
    const nextNotes = { ...prev.notesByIsland };
    if (content.trim().length === 0) {
      delete nextNotes[islandId];
    } else {
      nextNotes[islandId] = content;
    }
    return {
      ...prev,
      notesByIsland: nextNotes,
      activityByDate:
        content.trim().length > 0
          ? {
              ...prev.activityByDate,
              [today]: Math.max(1, prev.activityByDate[today] ?? 0),
            }
          : prev.activityByDate,
    };
  });
}

export function markRoomTaskCompleted(islandId: number, taskId: string): {
  state: LearningHubState;
  newlyCompleted: boolean;
} {
  let newlyCompleted = false;
  const today = getLocalDateKey();
  const state = updateLearningHubState((prev) => {
    const current = prev.completedTasksByIsland[islandId] ?? [];
    if (current.includes(taskId)) return prev;
    newlyCompleted = true;
    return {
      ...prev,
      completedTasksByIsland: {
        ...prev.completedTasksByIsland,
        [islandId]: [...current, taskId],
      },
      activityByDate: {
        ...prev.activityByDate,
        [today]: (prev.activityByDate[today] ?? 0) + 2,
      },
    };
  });
  return { state, newlyCompleted };
}

export function applyStreakFreezeForYesterday(): {
  state: LearningHubState;
  applied: boolean;
  reason?: string;
} {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = getLocalDateKey(yesterday);
  let applied = false;
  let reason: string | undefined;

  const state = updateLearningHubState((prev) => {
    if (prev.freezeTokens <= 0) {
      reason = 'Aucun jeton Streak Freeze disponible. Validez une quête hebdomadaire pour en gagner.';
      return prev;
    }
    if ((prev.activityByDate[yKey] ?? 0) > 0 || prev.frozenDates.includes(yKey)) {
      reason = 'La journée d’hier est déjà validée ou protégée.';
      return prev;
    }
    applied = true;
    return {
      ...prev,
      freezeTokens: prev.freezeTokens - 1,
      frozenDates: [...prev.frozenDates, yKey],
    };
  });

  return { state, applied, reason };
}

export function computeStreakStats(state: LearningHubState): {
  currentStreak: number;
  activeDaysThisWeek: number;
  totalActiveDays90: number;
  last90Days: { dateKey: string; count: number; frozen: boolean; isToday: boolean }[];
} {
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const frozenSet = new Set(state.frozenDates);

  const last90Days: { dateKey: string; count: number; frozen: boolean; isToday: boolean }[] = [];
  let totalActiveDays90 = 0;

  for (let i = 89; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    const count = state.activityByDate[key] ?? 0;
    const frozen = frozenSet.has(key);
    if (count > 0) totalActiveDays90 += 1;
    last90Days.push({ dateKey: key, count, frozen, isToday: key === todayKey });
  }

  // Active days since Monday of current week
  const dayOfWeek = (today.getDay() + 6) % 7; // Mon=0 .. Sun=6
  let activeDaysThisWeek = 0;
  for (let i = 0; i <= dayOfWeek; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    if ((state.activityByDate[key] ?? 0) > 0 || frozenSet.has(key)) {
      activeDaysThisWeek += 1;
    }
  }

  // Current streak counting backwards from today (or yesterday if today not yet active)
  let currentStreak = 0;
  const startOffset =
    (state.activityByDate[todayKey] ?? 0) > 0 || frozenSet.has(todayKey) ? 0 : 1;
  for (let i = startOffset; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    if ((state.activityByDate[key] ?? 0) > 0 || frozenSet.has(key)) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  return { currentStreak, activeDaysThisWeek, totalActiveDays90, last90Days };
}
