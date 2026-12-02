import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowRight,
  Check,
  Copy,
  LogIn,
  Plus,
  RefreshCw,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { getShortCourseName, ISLANDS } from '../data/courseData';
import { db, handleFirestoreError, OperationType, signInWithGoogle } from '../firebase';
import { playClick, playError, playSuccess } from '../utils/sound';

interface TeamCohortPanelProps {
  user: User | null;
  learnerName: string;
  completedIslands: number[];
  totalXp: number;
  bestExamScore: number | null;
  onOpenIsland: (islandId: number) => void;
}

interface CohortDoc {
  cohortId: string;
  name: string;
  ownerUid: string;
  ownerName: string;
  description: string;
  deadlineDate: string;
  assignedIslandIds: number[];
}

interface CohortMemberDoc {
  cohortId: string;
  userId: string;
  displayName: string;
  role: 'owner' | 'member';
  completedIslandsCount: number;
  assignedCompletedCount: number;
  totalXp: number;
  bestExamScore: number;
}

const JOINED_COHORTS_KEY = 'cyberland_joined_cohorts_v1';

const PRESET_ASSIGNABLE_ISLANDS = [1, 7, 13, 24, 29, 31, 32, 33, 35, 37, 38, 44];

function generateInviteCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `SOC-${suffix}`;
}

function loadJoinedCodes(): string[] {
  try {
    const raw = window.localStorage.getItem(JOINED_COHORTS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr)
      ? arr.filter((c): c is string => typeof c === 'string' && /^[A-Z0-9-]{6,24}$/.test(c))
      : [];
  } catch {
    return [];
  }
}

function saveJoinedCodes(codes: string[]): void {
  try {
    window.localStorage.setItem(JOINED_COHORTS_KEY, JSON.stringify(Array.from(new Set(codes)).slice(0, 20)));
  } catch {
    // ignore
  }
}

export const TeamCohortPanel: React.FC<TeamCohortPanelProps> = ({
  user,
  learnerName,
  completedIslands,
  totalXp,
  bestExamScore,
  onOpenIsland,
}) => {
  const [ownedCohorts, setOwnedCohorts] = useState<CohortDoc[]>([]);
  const [joinedCohorts, setJoinedCohorts] = useState<CohortDoc[]>([]);
  const [activeCohortId, setActiveCohortId] = useState<string | null>(null);
  const [members, setMembers] = useState<CohortMemberDoc[]>([]);

  // Create form state
  const [cohortName, setCohortName] = useState('');
  const [cohortDesc, setCohortDesc] = useState('Parcours SOC opérationnel : Sentinel KQL, Wazuh SIEM & Active Directory.');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [selectedAssignedIds, setSelectedAssignedIds] = useState<number[]>([32, 44, 31]);

  // Join form state
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const isVerified = Boolean(user && user.emailVerified);

  const allCohorts = useMemo(() => {
    const map = new Map<string, CohortDoc>();
    ownedCohorts.forEach((c) => map.set(c.cohortId, c));
    joinedCohorts.forEach((c) => {
      if (!map.has(c.cohortId)) map.set(c.cohortId, c);
    });
    return Array.from(map.values());
  }, [ownedCohorts, joinedCohorts]);

  const activeCohort = useMemo(
    () => allCohorts.find((c) => c.cohortId === activeCohortId) ?? allCohorts[0] ?? null,
    [allCohorts, activeCohortId]
  );

  // Listen to cohorts owned by current verified user
  useEffect(() => {
    if (!isVerified || !user) {
      setOwnedCohorts([]);
      return;
    }
    const q = query(
      collection(db, 'cohorts'),
      where('ownerUid', '==', user.uid),
      limit(25)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: CohortDoc[] = [];
        snap.forEach((d) => {
          const data = d.data();
          list.push({
            cohortId: String(data.cohortId || d.id),
            name: String(data.name || ''),
            ownerUid: String(data.ownerUid || ''),
            ownerName: String(data.ownerName || ''),
            description: String(data.description || ''),
            deadlineDate: String(data.deadlineDate || ''),
            assignedIslandIds: Array.isArray(data.assignedIslandIds)
              ? data.assignedIslandIds.filter((n): n is number => typeof n === 'number')
              : [],
          });
        });
        setOwnedCohorts(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'cohorts');
      }
    );
    return () => unsub();
  }, [isVerified, user]);

  // Hydrate previously joined cohorts by exact invite code
  useEffect(() => {
    if (!isVerified || !user) {
      setJoinedCohorts([]);
      return;
    }
    const codes = loadJoinedCodes();
    if (codes.length === 0) return;

    let cancelled = false;
    const loadJoined = async () => {
      const results: CohortDoc[] = [];
      for (const code of codes) {
        try {
          const snap = await getDoc(doc(db, 'cohorts', code));
          if (snap.exists()) {
            const data = snap.data();
            results.push({
              cohortId: String(data.cohortId || snap.id),
              name: String(data.name || ''),
              ownerUid: String(data.ownerUid || ''),
              ownerName: String(data.ownerName || ''),
              description: String(data.description || ''),
              deadlineDate: String(data.deadlineDate || ''),
              assignedIslandIds: Array.isArray(data.assignedIslandIds)
                ? data.assignedIslandIds.filter((n): n is number => typeof n === 'number')
                : [],
            });
          }
        } catch {
          // Skip deleted or inaccessible cohorts
        }
      }
      if (!cancelled) {
        setJoinedCohorts(results);
      }
    };
    void loadJoined();
    return () => {
      cancelled = true;
    };
  }, [isVerified, user]);

  // Subscribe to live members subcollection for the active cohort
  useEffect(() => {
    if (!isVerified || !user || !activeCohort) {
      setMembers([]);
      return;
    }
    const membersPath = `cohorts/${activeCohort.cohortId}/members`;
    const q = query(collection(db, 'cohorts', activeCohort.cohortId, 'members'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: CohortMemberDoc[] = [];
        snap.forEach((d) => {
          const data = d.data();
          list.push({
            cohortId: String(data.cohortId || activeCohort.cohortId),
            userId: String(data.userId || d.id),
            displayName: String(data.displayName || 'Analyste'),
            role: data.role === 'owner' ? 'owner' : 'member',
            completedIslandsCount: Number(data.completedIslandsCount ?? 0),
            assignedCompletedCount: Number(data.assignedCompletedCount ?? 0),
            totalXp: Number(data.totalXp ?? 0),
            bestExamScore: Number(data.bestExamScore ?? -1),
          });
        });
        list.sort((a, b) => b.assignedCompletedCount - a.assignedCompletedCount || b.totalXp - a.totalXp);
        setMembers(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, membersPath);
      }
    );
    return () => unsub();
  }, [isVerified, user, activeCohort]);

  const safeDisplayName = useMemo(
    () => (learnerName.trim() || user?.displayName?.trim() || 'Analyste Cyberland').slice(0, 48),
    [learnerName, user]
  );

  const buildMemberPayload = (cohort: CohortDoc, role: 'owner' | 'member') => {
    const completedSet = new Set(completedIslands);
    const assignedDone = cohort.assignedIslandIds.filter((id) => completedSet.has(id)).length;
    return {
      cohortId: cohort.cohortId,
      userId: user!.uid,
      displayName: safeDisplayName,
      role,
      completedIslandsCount: Math.max(0, Math.min(50, completedIslands.length)),
      assignedCompletedCount: Math.max(0, Math.min(20, assignedDone)),
      totalXp: Math.max(0, Math.min(50000, Math.round(totalXp))),
      bestExamScore: bestExamScore === null ? -1 : Math.max(0, Math.min(20, Math.round(bestExamScore))),
    };
  };

  const handleCreateCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified || !user) return;
    const trimmedName = cohortName.trim().slice(0, 64);
    if (trimmedName.length < 2) {
      playError();
      setStatusMsg({ ok: false, text: 'Saisissez un nom de classe ou d’équipe (min. 2 caractères).' });
      return;
    }

    setBusy(true);
    setStatusMsg(null);
    const code = generateInviteCode();
    const sanitizedAssigned = Array.from(
      new Set(selectedAssignedIds.filter((n) => Number.isInteger(n) && n >= 1 && n <= 50))
    ).slice(0, 20);

    const cohortDocData: CohortDoc = {
      cohortId: code,
      name: trimmedName,
      ownerUid: user.uid,
      ownerName: safeDisplayName,
      description: cohortDesc.trim().slice(0, 240),
      deadlineDate: deadlineDate.trim().slice(0, 16),
      assignedIslandIds: sanitizedAssigned,
    };

    try {
      await setDoc(doc(db, 'cohorts', code), {
        ...cohortDocData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const memberPayload = buildMemberPayload(cohortDocData, 'owner');
      await setDoc(doc(db, 'cohorts', code, 'members', user.uid), {
        ...memberPayload,
        joinedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      playSuccess();
      setCohortName('');
      setActiveCohortId(code);
      setStatusMsg({
        ok: true,
        text: `Équipe « ${trimmedName} » créée ! Partagez le code d’invitation : ${code}`,
      });
    } catch (err) {
      playError();
      setStatusMsg({ ok: false, text: 'Erreur lors de la création de l’équipe dans Firestore.' });
      handleFirestoreError(err, OperationType.CREATE, `cohorts/${code}`);
    } finally {
      setBusy(false);
    }
  };

  const handleJoinCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified || !user) return;
    const normalized = joinCodeInput.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (!/^[A-Z0-9-]{6,24}$/.test(normalized)) {
      playError();
      setStatusMsg({ ok: false, text: 'Format de code invalide (ex. SOC-7K9M2P).' });
      return;
    }

    setBusy(true);
    setStatusMsg(null);
    try {
      const snap = await getDoc(doc(db, 'cohorts', normalized));
      if (!snap.exists()) {
        playError();
        setStatusMsg({ ok: false, text: `Aucune équipe trouvée pour le code « ${normalized} ».` });
        return;
      }

      const data = snap.data();
      const cohortObj: CohortDoc = {
        cohortId: normalized,
        name: String(data.name || normalized),
        ownerUid: String(data.ownerUid || ''),
        ownerName: String(data.ownerName || ''),
        description: String(data.description || ''),
        deadlineDate: String(data.deadlineDate || ''),
        assignedIslandIds: Array.isArray(data.assignedIslandIds)
          ? data.assignedIslandIds.filter((n): n is number => typeof n === 'number')
          : [],
      };

      const memberRef = doc(db, 'cohorts', normalized, 'members', user.uid);
      const existingMember = await getDoc(memberRef);
      const role: 'owner' | 'member' = cohortObj.ownerUid === user.uid ? 'owner' : 'member';
      const payload = buildMemberPayload(cohortObj, role);

      if (!existingMember.exists()) {
        await setDoc(memberRef, {
          ...payload,
          joinedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(memberRef, {
          displayName: payload.displayName,
          completedIslandsCount: payload.completedIslandsCount,
          assignedCompletedCount: payload.assignedCompletedCount,
          totalXp: payload.totalXp,
          bestExamScore: payload.bestExamScore,
          updatedAt: serverTimestamp(),
        });
      }

      const nextCodes = Array.from(new Set([...loadJoinedCodes(), normalized]));
      saveJoinedCodes(nextCodes);
      setJoinedCohorts((prev) =>
        prev.some((c) => c.cohortId === normalized) ? prev : [...prev, cohortObj]
      );
      setActiveCohortId(normalized);
      setJoinCodeInput('');
      playSuccess();
      setStatusMsg({ ok: true, text: `Vous avez rejoint l’équipe « ${cohortObj.name} » !` });
    } catch (err) {
      playError();
      setStatusMsg({ ok: false, text: 'Impossible de rejoindre cette équipe.' });
      handleFirestoreError(err, OperationType.WRITE, `cohorts/${normalized}/members/${user.uid}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSyncMyProgress = async () => {
    if (!isVerified || !user || !activeCohort) return;
    setBusy(true);
    try {
      const memberRef = doc(db, 'cohorts', activeCohort.cohortId, 'members', user.uid);
      const existing = await getDoc(memberRef);
      const role: 'owner' | 'member' = activeCohort.ownerUid === user.uid ? 'owner' : 'member';
      const payload = buildMemberPayload(activeCohort, role);
      if (existing.exists()) {
        await updateDoc(memberRef, {
          displayName: payload.displayName,
          completedIslandsCount: payload.completedIslandsCount,
          assignedCompletedCount: payload.assignedCompletedCount,
          totalXp: payload.totalXp,
          bestExamScore: payload.bestExamScore,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(memberRef, {
          ...payload,
          joinedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      playSuccess();
      setStatusMsg({ ok: true, text: 'Votre progression a été synchronisée avec l’équipe.' });
    } catch (err) {
      playError();
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `cohorts/${activeCohort.cohortId}/members/${user.uid}`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCohort = async (cohortId: string) => {
    if (!isVerified || !user) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'cohorts', cohortId));
      playClick();
      setActiveCohortId(null);
      setStatusMsg({ ok: true, text: `Équipe ${cohortId} supprimée.` });
    } catch (err) {
      playError();
      handleFirestoreError(err, OperationType.DELETE, `cohorts/${cohortId}`);
    } finally {
      setBusy(false);
    }
  };

  const toggleAssignedIsland = (islandId: number) => {
    playClick();
    setSelectedAssignedIds((prev) =>
      prev.includes(islandId) ? prev.filter((id) => id !== islandId) : [...prev, islandId].slice(0, 20)
    );
  };

  const handleCopyCode = async (code: string) => {
    playClick();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono font-semibold text-action-deep dark:text-action">
            Collaboration Temps Réel · Cloud Firestore
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-action-deep dark:text-action" />
            Espace Formateur, Classe &amp; Équipe SOC
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Créez un groupe avec code d’invitation, assignez des modules précis (ex. Sentinel, Wazuh, Active Directory) et suivez la progression en direct.
          </p>
        </div>

        {!isVerified && (
          <button
            type="button"
            onClick={() => {
              playClick();
              void signInWithGoogle();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors sm:whitespace-nowrap shrink-0"
          >
            <LogIn className="w-4 h-4" />
            Connexion Google pour activer Firestore
          </button>
        )}
      </div>

      {!isVerified ? (
        <section className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-8 text-center space-y-4">
          <Users className="w-10 h-10 text-action-deep dark:text-action mx-auto" />
          <div className="max-w-lg mx-auto space-y-2">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Connectez votre compte Google pour créer ou rejoindre une équipe
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Les groupes et scores d’équipe sont stockés dans votre base Cloud Firestore sécurisée (aucun email ou donnée personnelle sensible n’est exposée aux membres).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              void signInWithGoogle();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors"
          >
            <LogIn className="w-4 h-4" />
            Se connecter avec Google
          </button>
        </section>
      ) : (
        <>
          {statusMsg && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium ${
                statusMsg.ok
                  ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                  : 'border-rose-300 dark:border-rose-500/40 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          {/* Create & Join Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Create Cohort (Formateur / Manager) */}
            <form
              onSubmit={handleCreateCohort}
              className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 space-y-4"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-action-deep dark:text-action" />
                Créer une classe ou équipe SOC
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  maxLength={64}
                  value={cohortName}
                  onChange={(e) => setCohortName(e.target.value)}
                  placeholder="Nom (ex. Promo Cyber 2026 ou Équipe SOC L1)"
                  className="px-3.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <input
                  type="date"
                  value={deadlineDate}
                  onChange={(e) => setDeadlineDate(e.target.value)}
                  aria-label="Date limite optionnelle"
                  className="px-3.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <input
                type="text"
                maxLength={240}
                value={cohortDesc}
                onChange={(e) => setCohortDesc(e.target.value)}
                placeholder="Objectif pédagogique du groupe..."
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Modules assignés ({selectedAssignedIds.length}/20) :
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_ASSIGNABLE_ISLANDS.map((cid) => {
                    const selected = selectedAssignedIds.includes(cid);
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => toggleAssignedIsland(cid)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors ${
                          selected
                            ? 'bg-action-deep border-action-deep text-white'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-400'
                        }`}
                      >
                        #{cid} {getShortCourseName(cid)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-action-deep hover:bg-teal-800 disabled:opacity-50 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Générer l’équipe &amp; le code d’invitation
              </button>
            </form>

            {/* Join Cohort by Invite Code */}
            <form
              onSubmit={handleJoinCohort}
              className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-action-deep dark:text-action" />
                  Rejoindre une équipe avec un code
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Entrez le code partagé par votre formateur ou manager SOC (ex. <span className="font-mono">SOC-7K9M2P</span>) pour synchroniser votre progression sur les cours assignés.
                </p>
                <input
                  type="text"
                  maxLength={24}
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="Code d’invitation (ex. SOC-7K9M2P)"
                  className="w-full px-3.5 py-2.5 text-sm font-mono uppercase rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <button
                type="submit"
                disabled={busy || joinCodeInput.trim().length < 6}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 dark:bg-action-deep hover:bg-slate-800 dark:hover:bg-teal-800 disabled:opacity-40 rounded-lg transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Rejoindre l’équipe
              </button>
            </form>
          </div>

          {/* Active Cohorts Selector & Live Team Matrix */}
          {allCohorts.length > 0 && activeCohort && (
            <section className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-white/[0.06]">
                <div className="flex flex-wrap items-center gap-2">
                  {allCohorts.map((c) => (
                    <button
                      key={c.cohortId}
                      type="button"
                      onClick={() => {
                        playClick();
                        setActiveCohortId(c.cohortId);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                        activeCohort.cohortId === c.cohortId
                          ? 'bg-action-deep border-action-deep text-white'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(activeCohort.cohortId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold rounded-lg border border-teal-300 dark:border-teal-500/40 bg-teal-50 dark:bg-teal-500/10 text-action-deep dark:text-teal-300"
                  >
                    {copiedCode === activeCohort.cohortId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    Code : {activeCohort.cohortId}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSyncMyProgress}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Sync ma progression
                  </button>

                  {activeCohort.ownerUid === user?.uid && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteCohort(activeCohort.cohortId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Supprimer cette équipe"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {activeCohort.description || 'Parcours collaboratif Cyberland'}
                  {activeCohort.deadlineDate ? ` · Échéance : ${activeCohort.deadlineDate}` : ''}
                </div>

                {/* Assigned courses quick launch */}
                {activeCohort.assignedIslandIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-mono text-slate-500">Modules assignés :</span>
                    {activeCohort.assignedIslandIds.map((cid) => {
                      const done = completedIslands.includes(cid);
                      const title = ISLANDS.find((i) => i.id === cid)?.title ?? getShortCourseName(cid);
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => {
                            playClick();
                            onOpenIsland(cid);
                          }}
                          title={title}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                            done
                              ? 'border-amber-300 dark:border-reward/40 bg-amber-50/70 dark:bg-reward/[0.08] text-amber-800 dark:text-reward'
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-action-deep'
                          }`}
                        >
                          #{cid} {getShortCourseName(cid)} {done ? '✓' : ''}
                          <ArrowRight className="w-3 h-3 opacity-70" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Live Members Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/[0.08] font-mono text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-4">Membre</th>
                      <th className="py-2.5 px-3">Rôle</th>
                      <th className="py-2.5 px-3">Assignés validés</th>
                      <th className="py-2.5 px-3">Total cours</th>
                      <th className="py-2.5 px-3">XP</th>
                      <th className="py-2.5 pl-3">Meilleur examen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                    {members.map((m) => (
                      <tr key={m.userId}>
                        <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                          {m.displayName} {m.userId === user?.uid ? '(Vous)' : ''}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-500">
                          {m.role === 'owner' ? 'Formateur' : 'Apprenant'}
                        </td>
                        <td className="py-3 px-3 font-mono font-bold tabular-nums text-action-deep dark:text-action">
                          {m.assignedCompletedCount} / {activeCohort.assignedIslandIds.length}
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {m.completedIslandsCount} / {ISLANDS.length}
                        </td>
                        <td className="py-3 px-3 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                          {m.totalXp.toLocaleString('fr-FR')} XP
                        </td>
                        <td className="py-3 pl-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {m.bestExamScore >= 0 ? `${m.bestExamScore}/20` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
