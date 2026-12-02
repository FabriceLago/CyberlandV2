import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { ANALYST_LEARNING_PHASES, getShortCourseName } from '../../data/courseData';
import { COHORT_ASSIGNMENT_TEMPLATES } from '../../data/proSuiteData';
import { sanitizeFilenameSlug } from '../../utils/safeExport';
import { playClick, playError, playSuccess } from '../../utils/sound';

interface CohortLearnerRecord {
  id: string;
  name: string;
  completedIslands: number[];
  totalXp: number;
  bestExamScore: number | null;
}

interface CohortWorkspaceState {
  cohortName: string;
  organization: string;
  inviteCode: string;
  assignedTemplateId: string;
  learners: CohortLearnerRecord[];
}

const STORAGE_KEY = 'cyberland_instructor_cohort_v1';

function generateInviteCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `CYB-CLS-${suffix}`;
}

function escapeCsvCell(raw: string | number): string {
  const str = String(raw);
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}

interface InstructorCohortPanelProps {
  currentLearnerName: string;
  currentCompletedIslands: number[];
  currentTotalXp: number;
  currentBestExamScore: number | null;
}

export const InstructorCohortPanel: React.FC<InstructorCohortPanelProps> = ({
  currentLearnerName,
  currentCompletedIslands,
  currentTotalXp,
  currentBestExamScore,
}) => {
  const [cohort, setCohort] = useState<CohortWorkspaceState>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<CohortWorkspaceState>;
        if (parsed && typeof parsed.cohortName === 'string' && Array.isArray(parsed.learners)) {
          return {
            cohortName: parsed.cohortName,
            organization: parsed.organization || 'Académie Cyberland',
            inviteCode: parsed.inviteCode || generateInviteCode(),
            assignedTemplateId:
              parsed.assignedTemplateId || COHORT_ASSIGNMENT_TEMPLATES[0].id,
            learners: parsed.learners,
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return {
      cohortName: 'Promo Cybersécurité & Réseaux 2026',
      organization: 'École / Équipe SOC',
      inviteCode: generateInviteCode(),
      assignedTemplateId: COHORT_ASSIGNMENT_TEMPLATES[0].id,
      learners: [
        {
          id: 'self-record',
          name: currentLearnerName || 'Moi (Profil actuel)',
          completedIslands: currentCompletedIslands,
          totalXp: currentTotalXp,
          bestExamScore: currentBestExamScore,
        },
      ],
    };
  });

  const [newName, setNewName] = useState('');
  const [newCompletedCount, setNewCompletedCount] = useState('6');
  const [newExamScore, setNewExamScore] = useState('15');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const saveCohort = (next: CohortWorkspaceState) => {
    setCohort(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const activeTemplate = useMemo(
    () =>
      COHORT_ASSIGNMENT_TEMPLATES.find((t) => t.id === cohort.assignedTemplateId) ??
      COHORT_ASSIGNMENT_TEMPLATES[0],
    [cohort.assignedTemplateId]
  );

  const cohortStats = useMemo(() => {
    const count = cohort.learners.length;
    if (count === 0) {
      return { avgCompleted: 0, avgAssignmentPct: 0, avgExam: null as number | null };
    }
    const avgCompleted = Math.round(
      cohort.learners.reduce((s, l) => s + l.completedIslands.length, 0) / count
    );
    const assignTotal = Math.max(1, activeTemplate.islandIds.length);
    const avgAssignmentPct = Math.round(
      (cohort.learners.reduce(
        (s, l) =>
          s +
          activeTemplate.islandIds.filter((id) => l.completedIslands.includes(id)).length /
            assignTotal,
        0
      ) /
        count) *
        100
    );
    const exams = cohort.learners
      .map((l) => l.bestExamScore)
      .filter((v): v is number => v !== null);
    const avgExam =
      exams.length > 0
        ? Math.round((exams.reduce((s, v) => s + v, 0) / exams.length) * 10) / 10
        : null;
    return { avgCompleted, avgAssignmentPct, avgExam };
  }, [cohort.learners, activeTemplate]);

  const phaseCoverage = useMemo(() => {
    const count = Math.max(1, cohort.learners.length);
    return ANALYST_LEARNING_PHASES.map((phase) => {
      const avgPct = Math.round(
        (cohort.learners.reduce((s, l) => {
          const done = phase.islandIds.filter((id) => l.completedIslands.includes(id)).length;
          return s + done / Math.max(1, phase.islandIds.length);
        }, 0) /
          count) *
          100
      );
      return {
        phaseNumber: phase.phaseNumber,
        title: phase.title,
        avgPct,
      };
    });
  }, [cohort.learners]);

  const handleCopyInvite = async () => {
    playSuccess();
    const text = `Rejoignez la cohorte "${cohort.cohortName}" (${cohort.organization}) sur Cyberland · Code : ${cohort.inviteCode} · Devoir assigné : ${activeTemplate.label}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAddLearner = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = newName.trim();
    if (!cleanedName) {
      playError();
      setFormError('Indiquez le nom de l’apprenant à ajouter.');
      return;
    }
    const parsedCourses = Math.max(0, Math.min(43, Number(newCompletedCount) || 0));
    const parsedExam =
      newExamScore.trim() === ''
        ? null
        : Math.max(0, Math.min(20, Number(newExamScore) || 0));

    const completedIds = Array.from({ length: parsedCourses }, (_, idx) => idx + 1);
    const record: CohortLearnerRecord = {
      id: `learner-${Date.now().toString(36)}`,
      name: cleanedName.slice(0, 64),
      completedIslands: completedIds,
      totalXp: parsedCourses * 140 + (parsedExam ?? 0) * 20,
      bestExamScore: parsedExam,
    };
    playSuccess();
    setFormError(null);
    setNewName('');
    saveCohort({
      ...cohort,
      learners: [...cohort.learners, record],
    });
  };

  const handleSyncSelf = () => {
    playSuccess();
    const exists = cohort.learners.some((l) => l.id === 'self-record');
    const updatedSelf: CohortLearnerRecord = {
      id: 'self-record',
      name: currentLearnerName || 'Moi (Profil actuel)',
      completedIslands: currentCompletedIslands,
      totalXp: currentTotalXp,
      bestExamScore: currentBestExamScore,
    };
    saveCohort({
      ...cohort,
      learners: exists
        ? cohort.learners.map((l) => (l.id === 'self-record' ? updatedSelf : l))
        : [updatedSelf, ...cohort.learners],
    });
  };

  const handleRemoveLearner = (id: string) => {
    playClick();
    saveCohort({
      ...cohort,
      learners: cohort.learners.filter((l) => l.id !== id),
    });
  };

  const handleExportCsv = () => {
    playSuccess();
    const headers = [
      'Apprenant',
      'Cours validés (/43)',
      `Devoir assigné (${activeTemplate.label})`,
      'XP Total',
      'Examen Blanc (/20)',
    ];
    const rows = cohort.learners.map((l) => {
      const doneAssign = activeTemplate.islandIds.filter((id) =>
        l.completedIslands.includes(id)
      ).length;
      const pct = Math.round((doneAssign / Math.max(1, activeTemplate.islandIds.length)) * 100);
      return [
        escapeCsvCell(l.name),
        escapeCsvCell(l.completedIslands.length),
        escapeCsvCell(`${doneAssign}/${activeTemplate.islandIds.length} (${pct}%)`),
        escapeCsvCell(l.totalXp),
        escapeCsvCell(l.bestExamScore !== null ? `${l.bestExamScore}/20` : 'Non passé'),
      ].join(',');
    });
    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cohorte-${sanitizeFilenameSlug(cohort.cohortName, 'cyberland')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Espace Formateur &amp; Cohorte · Code {cohort.inviteCode} · {cohort.learners.length} apprenant(s)
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Gestion de Classe, Devoirs &amp; Matrice de Compétences
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Créez votre cohorte, assignez un bloc de cours ciblé, suivez la progression par niveau sur les 6 phases et exportez les résultats au format CSV sécurisé.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
          >
            {copiedInvite ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedInvite ? 'Invitation copiée' : 'Copier le code classe'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg text-white bg-[#0369A1] hover:bg-[#075985]"
          >
            <Download className="w-3.5 h-3.5" />
            Exporter CSV
          </button>
        </div>
      </div>

      {/* Cohort Settings + Summary KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cohort-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nom de la cohorte
              </label>
              <input
                id="cohort-name"
                type="text"
                value={cohort.cohortName}
                onChange={(e) => saveCohort({ ...cohort, cohortName: e.target.value.slice(0, 80) })}
                className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#070D19] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cohort-org" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Établissement / Entreprise
              </label>
              <input
                id="cohort-org"
                type="text"
                value={cohort.organization}
                onChange={(e) => saveCohort({ ...cohort, organization: e.target.value.slice(0, 80) })}
                className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#070D19] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cohort-assign" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Parcours / Devoir assigné à la classe
            </label>
            <select
              id="cohort-assign"
              value={cohort.assignedTemplateId}
              onChange={(e) => {
                playClick();
                saveCohort({ ...cohort, assignedTemplateId: e.target.value });
              }}
              className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#070D19] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
            >
              {COHORT_ASSIGNMENT_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Modules ciblés :{' '}
              {activeTemplate.islandIds.map((id) => `#${id} ${getShortCourseName(id)}`).join(' · ')}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] flex flex-col justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">Moyenne cours</span>
            <span className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {cohortStats.avgCompleted}/43
            </span>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] flex flex-col justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">Devoir assigné</span>
            <span className="font-mono text-2xl font-bold text-[#0369A1] dark:text-sky-400 tabular-nums">
              {cohortStats.avgAssignmentPct}%
            </span>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] flex flex-col justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">Moy. Examen</span>
            <span className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {cohortStats.avgExam !== null ? `${cohortStats.avgExam}/20` : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Add Learner + Roster Table + 6-Phase Competency Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-5">
          <form
            onSubmit={handleAddLearner}
            className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-[#0284C7]" />
                Enregistrer un apprenant dans la cohorte
              </span>
              <button
                type="button"
                onClick={handleSyncSelf}
                className="text-xs font-semibold text-[#0369A1] dark:text-sky-400 hover:underline"
              >
                Synchroniser mon profil
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Prénom & Nom"
                aria-label="Nom de l'apprenant"
                className="sm:col-span-5 px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#070D19] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
              />
              <input
                type="number"
                min={0}
                max={43}
                value={newCompletedCount}
                onChange={(e) => setNewCompletedCount(e.target.value)}
                placeholder="Cours (/43)"
                aria-label="Nombre de cours validés"
                className="sm:col-span-2 px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#070D19] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
              />
              <input
                type="number"
                min={0}
                max={20}
                value={newExamScore}
                onChange={(e) => setNewExamScore(e.target.value)}
                placeholder="Exam (/20)"
                aria-label="Note examen blanc sur 20"
                className="sm:col-span-2 px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#070D19] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg text-white bg-[#0369A1] hover:bg-[#075985]"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter
              </button>
            </div>
            {formError && <p className="text-xs text-rose-600 dark:text-rose-400">{formError}</p>}
          </form>

          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0F1626] overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 font-semibold text-start">Apprenant</th>
                  <th className="py-3 px-3 font-semibold text-start">Cours</th>
                  <th className="py-3 px-3 font-semibold text-start">Devoir</th>
                  <th className="py-3 px-3 font-semibold text-start">Examen</th>
                  <th className="py-3 px-3 font-semibold text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
                {cohort.learners.map((learner) => {
                  const assignDone = activeTemplate.islandIds.filter((id) =>
                    learner.completedIslands.includes(id)
                  ).length;
                  const assignPct = Math.round(
                    (assignDone / Math.max(1, activeTemplate.islandIds.length)) * 100
                  );
                  return (
                    <tr key={learner.id}>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        {learner.name}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                        {learner.completedIslands.length}/43
                      </td>
                      <td className="py-3 px-3 font-mono text-[#0369A1] dark:text-sky-400 tabular-nums">
                        {assignPct}%
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                        {learner.bestExamScore !== null ? `${learner.bestExamScore}/20` : '—'}
                      </td>
                      <td className="py-3 px-3 text-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveLearner(learner.id)}
                          aria-label={`Retirer ${learner.name}`}
                          className="text-slate-400 hover:text-rose-500 p-1"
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
        </div>

        {/* 6-Phase Competency Matrix */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-[#0F1626] border border-slate-200/80 dark:border-white/[0.08] space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#0284C7]" />
              Matrice collective des 6 niveaux
            </div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Couverture moyenne de la cohorte
            </h3>
          </div>

          <div className="space-y-3.5">
            {phaseCoverage.map((p) => (
              <div key={p.phaseNumber} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    {p.title}
                  </span>
                  <span className="font-mono font-semibold text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
                    {p.avgPct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0284C7]"
                    style={{ width: `${Math.max(3, p.avgPct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
