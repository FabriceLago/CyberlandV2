import React, { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  Upload,
  Users,
  Download,
  X,
  Plus,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  Lock,
  ClipboardList,
  FileText,
} from 'lucide-react';
import { ISLANDS } from '../data/courseData';
import { auth } from '../firebase';
import { callSecureApi } from '../utils/secureApi';
import { sanitizeCsvCell, sanitizeFilenameSlug } from '../utils/safeExport';
import { playClick, playError, playSuccess } from '../utils/sound';
import { ModalDialog } from './ModalDialog';

interface AssignedTrackPreset {
  id: string;
  title: string;
  islandIds: number[];
}

const ASSIGNED_TRACK_STORAGE_KEY = 'cyberland_instructor_track_v1';

const INSTRUCTOR_TRACK_PRESETS: AssignedTrackPreset[] = [
  {
    id: 'reseau-s1',
    title: 'Semaine 1 · Fondamentaux Réseau & DNS',
    islandIds: [1, 2, 3, 7, 8, 18, 19, 20],
  },
  {
    id: 'soc-sentinel-suricata',
    title: 'Parcours SOC · Sentinel & Suricata',
    islandIds: [10, 13, 14, 15, 16, 31, 32, 33],
  },
  {
    id: 'prepa-certif',
    title: 'Prépa Certification Complète',
    islandIds: [2, 8, 10, 13, 15, 16, 17, 18, 22, 29, 30, 32, 33],
  },
];

function loadSavedAssignedTrack(): { title: string; islandIds: number[] } {
  try {
    const raw = window.localStorage.getItem(ASSIGNED_TRACK_STORAGE_KEY);
    if (!raw) {
      return {
        title: INSTRUCTOR_TRACK_PRESETS[1].title,
        islandIds: [...INSTRUCTOR_TRACK_PRESETS[1].islandIds],
      };
    }
    const parsed = JSON.parse(raw) as { title?: unknown; islandIds?: unknown };
    const title =
      typeof parsed.title === 'string' && parsed.title.trim()
        ? parsed.title.trim().slice(0, 80)
        : INSTRUCTOR_TRACK_PRESETS[1].title;
    const islandIds = Array.isArray(parsed.islandIds)
      ? Array.from(
          new Set(
            parsed.islandIds.filter(
              (n): n is number =>
                typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= ISLANDS.length
            )
          )
        ).sort((a, b) => a - b)
      : [...INSTRUCTOR_TRACK_PRESETS[1].islandIds];
    return { title, islandIds: islandIds.length > 0 ? islandIds : [1, 2, 10, 32, 33] };
  } catch {
    return {
      title: INSTRUCTOR_TRACK_PRESETS[1].title,
      islandIds: [...INSTRUCTOR_TRACK_PRESETS[1].islandIds],
    };
  }
}

export interface TransferPayload {
  name: string;
  completedIslands: number[];
  starsByIsland: Record<number, number>;
  quizBonusXp: number;
  solvedDebugIds: string[];
  extraBonusXp: number;
}

interface TransferAndClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProgress: TransferPayload;
  onImportProgress: (data: TransferPayload) => void;
}

function computeXp(p: TransferPayload): number {
  const islandXp = ISLANDS.filter((i) => p.completedIslands.includes(i.id)).reduce(
    (s, i) => s + i.xpReward,
    0
  );
  return islandXp + p.quizBonusXp + p.solvedDebugIds.length * 40 + p.extraBonusXp;
}

export const TransferAndClassModal: React.FC<TransferAndClassModalProps> = ({
  isOpen,
  onClose,
  currentProgress,
  onImportProgress,
}) => {
  const [tab, setTab] = useState<'transfer' | 'teacher'>('transfer');
  const [studentName, setStudentName] = useState(currentProgress.name || 'Élève Cyberland');
  const [signedCode, setSignedCode] = useState<string>('');
  const [signingBusy, setSigningBusy] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [importInput, setImportInput] = useState('');
  const [importBusy, setImportBusy] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importIsError, setImportIsError] = useState(false);

  // Server-verified instructor access state
  const [teacherAuthStatus, setTeacherAuthStatus] = useState<'idle' | 'checking' | 'allowed' | 'denied'>('idle');
  const [teacherAuthMessage, setTeacherAuthMessage] = useState<string | null>(null);
  const [roster, setRoster] = useState<TransferPayload[]>([]);
  const [teacherPaste, setTeacherPaste] = useState('');
  const [teacherError, setTeacherError] = useState<string | null>(null);
  const [assignedTrackTitle, setAssignedTrackTitle] = useState<string>(
    () => loadSavedAssignedTrack().title
  );
  const [assignedIslandIds, setAssignedIslandIds] = useState<number[]>(
    () => loadSavedAssignedTrack().islandIds
  );
  const [briefExported, setBriefExported] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        ASSIGNED_TRACK_STORAGE_KEY,
        JSON.stringify({ title: assignedTrackTitle, islandIds: assignedIslandIds })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [assignedTrackTitle, assignedIslandIds]);

  useEffect(() => {
    if (!isOpen || tab !== 'teacher') return;
    let cancelled = false;
    const checkServerInstructorRole = async () => {
      setTeacherAuthStatus('checking');
      setTeacherAuthMessage(null);
      const res = await callSecureApi<{ authorized?: boolean; role?: string; message?: string }>(
        '/api/instructor/roster-summary',
        { includeAuth: true }
      );
      if (cancelled) return;
      if (res.ok && res.data.authorized) {
        setTeacherAuthStatus('allowed');
        setTeacherAuthMessage(
          `Autorisation formateur vérifiée côté serveur (rôle : ${res.data.role}).`
        );
      } else {
        setTeacherAuthStatus('denied');
        setTeacherAuthMessage(
          `HTTP ${res.status} — ${res.data.message || 'Accès formateur refusé côté serveur.'}`
        );
      }
    };
    void checkServerInstructorRole();
    return () => {
      cancelled = true;
    };
  }, [isOpen, tab]);

  if (!isOpen) return null;

  const handleGenerateSignedCode = async () => {
    playClick();
    setSigningBusy(true);
    setSignError(null);
    const res = await callSecureApi<{ ok?: boolean; code?: string; message?: string }>(
      '/api/transfer/sign',
      {
        method: 'POST',
        includeAuth: true,
        body: {
          progress: {
            ...currentProgress,
            name: studentName.trim().slice(0, 48) || 'Élève Cyberland',
          },
        },
      }
    );
    setSigningBusy(false);
    if (res.ok && res.data.code) {
      setSignedCode(res.data.code);
      playSuccess();
    } else {
      playError();
      setSignError(
        `HTTP ${res.status} — ${res.data.message || 'Connectez-vous avec Google pour obtenir un code signé côté serveur.'}`
      );
    }
  };

  const handleCopyCode = async () => {
    if (!signedCode) return;
    try {
      await navigator.clipboard.writeText(signedCode);
      playSuccess();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      playClick();
    }
  };

  const handleImportMyProgress = async () => {
    const trimmed = importInput.trim();
    if (!trimmed) {
      playError();
      setImportIsError(true);
      setImportMessage('Collez un code signé GEM2.<payload>.<hmac> généré par le serveur.');
      return;
    }

    setImportBusy(true);
    setImportMessage(null);
    const res = await callSecureApi<{
      ok?: boolean;
      progress?: TransferPayload;
      message?: string;
    }>('/api/transfer/verify', {
      method: 'POST',
      includeAuth: true,
      body: { code: trimmed },
    });
    setImportBusy(false);

    if (res.ok && res.data.progress) {
      playSuccess();
      onImportProgress(res.data.progress);
      setImportInput('');
      setImportIsError(false);
      setImportMessage(
        `Signature HMAC-SHA256 vérifiée côté serveur : progression de ${res.data.progress.name} restaurée.`
      );
    } else {
      playError();
      setImportIsError(true);
      setImportMessage(
        `Rejet serveur (HTTP ${res.status}) : ${res.data.message || 'Signature invalide ou code falsifié.'}`
      );
    }
  };

  const handleAddStudentToRoster = async () => {
    if (teacherAuthStatus !== 'allowed') return;
    const trimmed = teacherPaste.trim();
    if (!trimmed) return;
    setTeacherError(null);

    const res = await callSecureApi<{
      ok?: boolean;
      progress?: TransferPayload;
      message?: string;
    }>('/api/transfer/verify', {
      method: 'POST',
      includeAuth: true,
      body: { code: trimmed },
    });

    if (!res.ok || !res.data.progress) {
      playError();
      setTeacherError(
        `Code rejeté côté serveur (HTTP ${res.status}) : ${res.data.message || 'Seuls les codes GEM2 signés par le serveur sont acceptés.'}`
      );
      return;
    }

    playSuccess();
    setRoster((prev) => [...prev, res.data.progress!]);
    setTeacherPaste('');
    setTeacherError(null);
  };

  const computeAssignedProgress = (student: TransferPayload) => {
    const total = assignedIslandIds.length;
    if (total === 0) return { done: 0, total: 0, pct: 0 };
    const done = assignedIslandIds.filter((id) => student.completedIslands.includes(id)).length;
    return { done, total, pct: Math.round((done / total) * 100) };
  };

  const toggleAssignedIsland = (islandId: number) => {
    playClick();
    setAssignedIslandIds((prev) =>
      prev.includes(islandId)
        ? prev.filter((id) => id !== islandId)
        : [...prev, islandId].sort((a, b) => a - b)
    );
  };

  const handleExportClassCsv = () => {
    if (teacherAuthStatus !== 'allowed') return;
    playSuccess();
    const header = `Eleve,Parcours Assigne,Assignation (%),Statut Parcours,Iles validees (/${ISLANDS.length}),Etoiles,Tickets Debug,XP Total`;
    const rows = roster.map((s) => {
      const stars = Object.values(s.starsByIsland).reduce((a, b) => a + b, 0);
      const assigned = computeAssignedProgress(s);
      const status = assigned.total > 0 && assigned.pct === 100 ? 'Valide' : 'En cours';
      return [
        sanitizeCsvCell(s.name),
        sanitizeCsvCell(assignedTrackTitle || 'Parcours Cyberland'),
        String(assigned.pct),
        status,
        String(s.completedIslands.length),
        String(stars),
        String(s.solvedDebugIds.length),
        String(computeXp(s)),
      ].join(',');
    });
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suivi-classe-${sanitizeFilenameSlug(assignedTrackTitle || 'cyberland')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportClassBrief = () => {
    if (teacherAuthStatus !== 'allowed') return;
    playSuccess();
    const selectedIslands = assignedIslandIds
      .map((id) => ISLANDS.find((isl) => isl.id === id))
      .filter((isl): isl is NonNullable<typeof isl> => Boolean(isl));

    const avgPct =
      roster.length > 0
        ? Math.round(
            roster.reduce((sum, s) => sum + computeAssignedProgress(s).pct, 0) / roster.length
          )
        : 0;
    const validatedCount = roster.filter(
      (s) => computeAssignedProgress(s).total > 0 && computeAssignedProgress(s).pct === 100
    ).length;

    const mdLines = [
      `# Brief de Promotion Cyberland — ${assignedTrackTitle || 'Parcours Assigné'}`,
      '',
      `- **Date d'export :** ${new Date().toLocaleDateString('fr-FR')}`,
      `- **Nombre d'îles assignées :** ${selectedIslands.length} / ${ISLANDS.length}`,
      `- **Effectif vérifié (codes GEM2) :** ${roster.length} apprenant(s)`,
      `- **Complétion moyenne du parcours :** ${avgPct} % (${validatedCount} validé(s) à 100 %)`,
      '',
      '## Modules assignés à la promotion',
      ...selectedIslands.map(
        (isl) => `- **Île ${isl.id}** — ${isl.title.replace(/^\d+\.\s*/, '')} (${isl.category} · ${isl.duration})`
      ),
      '',
      '## Consigne apprenant',
      '1. Validez chaque île listée ci-dessus ainsi que son atelier pratique associé.',
      '2. Ouvrez « Code de transfert signé » et générez votre code signé serveur (`GEM2.`).',
      '3. Transmettez votre code au formateur pour intégration au bilan de promotion.',
    ];

    if (roster.length > 0) {
      mdLines.push('', '## Synthèse des apprenants vérifiés', '', '| Élève | Parcours assigné | Îles | XP Total |', '| --- | --- | --- | --- |');
      roster.forEach((s) => {
        const assigned = computeAssignedProgress(s);
        mdLines.push(
          `| ${s.name.replace(/\|/g, '/')} | ${assigned.done}/${assigned.total} (${assigned.pct} %) | ${s.completedIslands.length}/${ISLANDS.length} | ${computeXp(s)} XP |`
        );
      });
    }

    const blob = new Blob([mdLines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brief-promo-${sanitizeFilenameSlug(assignedTrackTitle || 'cyberland')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setBriefExported(true);
    window.setTimeout(() => setBriefExported(false), 2400);
  };

  return (
    <ModalDialog
      onClose={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      aria-labelledby="transfer-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full p-6 sm:p-8 space-y-6 my-auto shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0" />
            <h2
              id="transfer-modal-title"
              className="font-display text-xl font-bold text-slate-900 dark:text-slate-100"
            >
              Code de transfert signé &amp; Suivi de classe
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            aria-label="Fermer"
            className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('transfer');
            }}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'transfer'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Code signé serveur (Élève)
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setTab('teacher');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'teacher'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Lock className="w-3 h-3 shrink-0" />
            Tableau Formateur ({roster.length})
          </button>
        </div>

        {tab === 'transfer' ? (
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Pour empêcher toute falsification de score côté navigateur, chaque code de
                transfert (<code className="font-mono">GEM2.&lt;payload&gt;.&lt;hmac&gt;</code>) est
                signé et vérifié cryptographiquement par le serveur en HMAC-SHA256.
              </p>
              <div className="space-y-1.5">
                <label
                  htmlFor="transfer-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Prénom / Pseudo inclus dans le code signé
                </label>
                <input
                  id="transfer-name"
                  type="text"
                  maxLength={48}
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={signingBusy}
                  onClick={() => void handleGenerateSignedCode()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  {signingBusy ? 'Signature serveur...' : 'Signer mon code côté serveur (HMAC-SHA256)'}
                </button>
                {!auth.currentUser && (
                  <span className="text-[11px] text-amber-700 dark:text-amber-400">
                    Connexion Google requise (vérification RS256 côté serveur)
                  </span>
                )}
              </div>

              {signError && (
                <p className="text-xs text-rose-700 dark:text-rose-400 font-mono">{signError}</p>
              )}

              {signedCode && (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={signedCode}
                    aria-label="Votre code de transfert signé"
                    className="flex-1 px-3 py-2 font-mono text-xs bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 truncate"
                  />
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap shrink-0"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copié' : 'Copier'}
                  </button>
                </div>
              )}
            </div>

            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Restaurer une progression (vérification HMAC-SHA256 côté serveur)
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={importInput}
                  onChange={(e) => setImportInput(e.target.value)}
                  placeholder="Collez ici un code signé GEM2...."
                  className="flex-1 px-3 py-2 font-mono text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  disabled={importBusy}
                  onClick={() => void handleImportMyProgress()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-sky-700 hover:bg-slate-800 disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0"
                >
                  <Upload className="w-4 h-4 shrink-0" />
                  {importBusy ? 'Vérification...' : 'Vérifier & Importer'}
                </button>
              </div>
              {importMessage && (
                <p
                  className={`text-xs font-medium ${
                    importIsError
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {importMessage}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {teacherAuthStatus === 'checking' && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                Vérification de votre rôle Formateur / Admin côté serveur (<code className="font-mono">GET /api/instructor/roster-summary</code>)...
              </div>
            )}

            {teacherAuthStatus === 'denied' && (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-rose-800 dark:text-rose-300">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Accès refusé par le serveur (contrôle RBAC actif)
                </div>
                <p className="text-xs font-mono text-rose-700 dark:text-rose-300">
                  {teacherAuthMessage}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  L&apos;onglet reste visible pour illustrer la défense en profondeur : seul un
                  compte disposant du rôle <code className="font-mono">instructor</code> ou{' '}
                  <code className="font-mono">admin</code> vérifié côté serveur peut importer et
                  exporter un suivi de classe.
                </p>
              </div>
            )}

            {teacherAuthStatus === 'allowed' && (
              <>
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{teacherAuthMessage}</span>
                </div>

                {/* Assigned Track Builder for Cohort */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                      <ClipboardList className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                      <span>Parcours Assigné de Promotion ({assignedIslandIds.length} îles)</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {INSTRUCTOR_TRACK_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            playClick();
                            setAssignedTrackTitle(preset.title);
                            setAssignedIslandIds([...preset.islandIds]);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap"
                        >
                          {preset.title.split('·')[0].trim()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    type="text"
                    maxLength={80}
                    value={assignedTrackTitle}
                    onChange={(e) => setAssignedTrackTitle(e.target.value)}
                    aria-label="Nom du parcours assigné"
                    placeholder="Ex. Promotion BTS SIO · Semaine SOC"
                    className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />

                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                    {ISLANDS.map((isl) => {
                      const active = assignedIslandIds.includes(isl.id);
                      return (
                        <button
                          key={isl.id}
                          type="button"
                          title={`Île ${isl.id} : ${isl.title.replace(/^\d+\.\s*/, '')}`}
                          onClick={() => toggleAssignedIsland(isl.id)}
                          className={`px-2 py-1 text-[11px] font-mono font-semibold rounded border transition-colors tabular-nums ${
                            active
                              ? 'bg-sky-700 text-white border-sky-700'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                          }`}
                        >
                          #{isl.id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Collectez les codes signés <code className="font-mono">GEM2....</code> de vos
                  élèves : chaque code est contrôlé par le serveur avant calcul de complétion et
                  export CSV / Markdown.
                </p>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={teacherPaste}
                    onChange={(e) => setTeacherPaste(e.target.value)}
                    placeholder="Coller le code signé GEM2.... d'un élève"
                    className="flex-1 px-3 py-2 font-mono text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => void handleAddStudentToRoster()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    Vérifier &amp; Ajouter
                  </button>
                </div>

                {teacherError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{teacherError}</p>
                )}

                {roster.length === 0 ? (
                  <div className="p-5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-center text-xs text-slate-500">
                    Aucun élève vérifié ajouté pour le moment. Vous pouvez déjà télécharger le Brief
                    de promotion ci-dessous, ou générer un code signé{' '}
                    <code className="font-mono">GEM2.</code> dans le premier onglet.
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">Élève</th>
                          <th className="px-4 py-2.5 font-semibold">Assigné (%)</th>
                          <th className="px-4 py-2.5 font-semibold">Îles</th>
                          <th className="px-4 py-2.5 font-semibold">Étoiles</th>
                          <th className="px-4 py-2.5 font-semibold">Debug</th>
                          <th className="px-4 py-2.5 font-semibold">XP Total</th>
                          <th className="px-3 py-2.5" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                        {roster.map((st, idx) => {
                          const stars = Object.values(st.starsByIsland).reduce((a, b) => a + b, 0);
                          const assigned = computeAssignedProgress(st);
                          return (
                            <tr key={`${st.name}-${idx}`} className="bg-white dark:bg-slate-900">
                              <td className="px-4 py-2.5 font-sans font-semibold text-slate-900 dark:text-slate-100">
                                {st.name}
                              </td>
                              <td
                                className={`px-4 py-2.5 font-bold ${
                                  assigned.pct === 100 && assigned.total > 0
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : assigned.pct >= 50
                                    ? 'text-sky-700 dark:text-sky-400'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {assigned.done}/{assigned.total} ({assigned.pct}%)
                              </td>
                              <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                                {st.completedIslands.length}/{ISLANDS.length}
                              </td>
                              <td className="px-4 py-2.5 text-amber-600 dark:text-amber-400">
                                {stars} ★
                              </td>
                              <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                                {st.solvedDebugIds.length}
                              </td>
                              <td className="px-4 py-2.5 font-bold text-sky-700 dark:text-sky-400">
                                {computeXp(st)} XP
                              </td>
                              <td className="px-3 py-2.5 text-right">
                                <button
                                  type="button"
                                  aria-label="Retirer"
                                  onClick={() =>
                                    setRoster((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  className="p-1 text-slate-400 hover:text-red-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleExportClassBrief}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 rounded-lg whitespace-nowrap shrink-0"
                  >
                    {briefExported ? (
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 shrink-0" />
                    )}
                    {briefExported ? 'Brief téléchargé (.md)' : 'Télécharger Brief Promo (.md)'}
                  </button>

                  {roster.length > 0 && (
                    <button
                      type="button"
                      onClick={handleExportClassCsv}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg whitespace-nowrap shrink-0"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      Exporter le suivi de classe (.csv)
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </ModalDialog>
  );
};
