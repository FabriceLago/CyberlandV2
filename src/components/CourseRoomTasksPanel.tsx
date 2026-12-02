import React, { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileCheck2,
  Flag,
  HelpCircle,
  Lock,
  NotebookPen,
  Send,
} from 'lucide-react';
import { IslandModule } from '../data/courseData';
import { ADVANCED_COURSE_GUIDES } from '../data/advancedCoursesData';
import {
  getRoomTasksForIsland,
  RoomTaskItem,
  verifyRoomTaskAnswer,
} from '../data/courseRoomTasksData';
import {
  HUB_UPDATE_EVENT,
  loadLearningHubState,
  markRoomTaskCompleted,
  saveCourseNote,
} from '../utils/learningHubStorage';
import { playClick, playError, playSuccess } from '../utils/sound';

interface CourseRoomTasksPanelProps {
  island: IslandModule;
  isCourseCompleted: boolean;
  onAwardXp?: (xp: number) => void;
  compact?: boolean;
}

export const CourseRoomTasksPanel: React.FC<CourseRoomTasksPanelProps> = ({
  island,
  isCourseCompleted,
  onAwardXp,
  compact = false,
}) => {
  const tasks = useMemo(() => getRoomTasksForIsland(island.id), [island.id]);
  const advancedGuide = ADVANCED_COURSE_GUIDES[island.id];

  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>(
    () => loadLearningHubState().completedTasksByIsland[island.id] ?? []
  );
  const [noteText, setNoteText] = useState<string>(
    () => loadLearningHubState().notesByIsland[island.id] ?? ''
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [hintLevel, setHintLevel] = useState<Record<string, number>>({});
  const [activeSubPanel, setActiveSubPanel] = useState<'tasks' | 'notes' | 'writeup'>('tasks');
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);
  const [copiedWriteup, setCopiedWriteup] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(tasks[0]?.id ?? null);

  useEffect(() => {
    const sync = () => {
      const st = loadLearningHubState();
      setCompletedTaskIds(st.completedTasksByIsland[island.id] ?? []);
      setNoteText(st.notesByIsland[island.id] ?? '');
    };
    sync();
    setAnswers({});
    setFeedback({});
    setHintLevel({});
    setExpandedTaskId(tasks[0]?.id ?? null);
    window.addEventListener(HUB_UPDATE_EVENT, sync);
    return () => window.removeEventListener(HUB_UPDATE_EVENT, sync);
  }, [island.id, tasks]);

  const completedCount = tasks.filter((t) => completedTaskIds.includes(t.id)).length;
  const allTasksDone = tasks.length > 0 && completedCount === tasks.length;
  const writeupUnlocked = isCourseCompleted || allTasksDone;
  const progressPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleSubmitTask = (task: RoomTaskItem) => {
    const val = answers[task.id] ?? '';
    if (verifyRoomTaskAnswer(task, val)) {
      playSuccess();
      const { newlyCompleted } = markRoomTaskCompleted(island.id, task.id);
      if (newlyCompleted) {
        onAwardXp?.(task.xpReward);
      }
      setFeedback((prev) => ({
        ...prev,
        [task.id]: {
          ok: true,
          msg: newlyCompleted
            ? `Flag validé · +${task.xpReward} XP enregistrés !`
            : 'Tâche déjà validée.',
        },
      }));
      // Automatically expand the next incomplete task
      const nextTask = tasks.find(
        (t) => t.id !== task.id && !completedTaskIds.includes(t.id)
      );
      if (nextTask) setExpandedTaskId(nextTask.id);
    } else {
      playError();
      setFeedback((prev) => ({
        ...prev,
        [task.id]: {
          ok: false,
          msg: 'Réponse incorrecte. Vérifiez le format ou utilisez un indice progressif.',
        },
      }));
    }
  };

  const handleSaveNote = (nextVal: string) => {
    setNoteText(nextVal);
    saveCourseNote(island.id, nextVal);
    setNoteSavedFlash(true);
    window.setTimeout(() => setNoteSavedFlash(false), 1200);
  };

  const insertNoteTemplate = () => {
    playClick();
    const tpl = [
      `# Notes · ${island.title}`,
      `- Commandes / Requêtes clés :`,
      `- IOC / Flags trouvés :`,
      `- Points à réviser :`,
    ].join('\n');
    handleSaveNote(noteText ? `${noteText}\n\n${tpl}` : tpl);
  };

  const writeupMarkdown = useMemo(() => {
    const lines = [
      `# Write-up de Synthèse · ${island.title}`,
      ``,
      `## 1. Résumé opérationnel`,
      island.summary,
      ``,
      `## 2. Points clés à maîtriser`,
      ...island.keyTakeaways.map((k) => `- **${k.term}** : ${k.detail}`),
      ``,
      `## 3. Flags & réponses validées`,
      ...tasks.map((t) => `- ${t.title} → \`${t.acceptedAnswers[0]}\``),
    ];
    if (advancedGuide) {
      lines.push(
        ``,
        `## 4. Diagnostics terrain`,
        ...advancedGuide.troubleshooting.map((tr) => `- **${tr.symptom}** → ${tr.fix}`)
      );
    }
    return lines.join('\n');
  }, [island, tasks, advancedGuide]);

  const copyWriteup = () => {
    playClick();
    navigator.clipboard?.writeText(writeupMarkdown).catch(() => undefined);
    setCopiedWriteup(true);
    window.setTimeout(() => setCopiedWriteup(false), 1800);
  };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] overflow-hidden">
      {/* Header bar */}
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="font-semibold text-[#0369A1] dark:text-sky-400">
              Validation Room · Mode TryHackMe
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {completedCount}/{tasks.length} tâches validées ({progressPct}%)
            </span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Tâches &amp; Flags, Carnet de notes &amp; Write-up
          </h3>
        </div>

        {/* Sub-panel segmented control */}
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              playClick();
              setActiveSubPanel('tasks');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeSubPanel === 'tasks'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Flag className="w-3.5 h-3.5 text-[#0369A1] dark:text-sky-400" />
            Tâches ({completedCount}/{tasks.length})
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setActiveSubPanel('notes');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeSubPanel === 'notes'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <NotebookPen className="w-3.5 h-3.5 text-amber-500" />
            Mes notes{noteText.trim() ? ' •' : ''}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setActiveSubPanel('writeup');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeSubPanel === 'writeup'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {writeupUnlocked ? (
              <FileCheck2 className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-slate-400" />
            )}
            Write-up
          </button>
        </div>
      </div>

      {/* Slim progress track */}
      <div className="h-1 bg-slate-100 dark:bg-slate-800/90">
        <div
          className="h-full bg-[#0284C7] dark:bg-sky-400 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* PANEL 1: GRANULAR TASKS & FLAGS */}
      {activeSubPanel === 'tasks' && (
        <div className={`divide-y divide-slate-200/70 dark:divide-white/[0.06] ${compact ? 'text-xs' : ''}`}>
          {tasks.map((task) => {
            const done = completedTaskIds.includes(task.id);
            const open = expandedTaskId === task.id;
            const currentHint = hintLevel[task.id] ?? 0;
            const fb = feedback[task.id];

            return (
              <div key={task.id} className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setExpandedTaskId(open ? null : task.id);
                  }}
                  className="w-full flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        done
                          ? 'text-emerald-500'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                    <span
                      className={`font-semibold text-sm truncate ${
                        done
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {done ? 'Validé' : `+${task.xpReward} XP`}
                    </span>
                    {open ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {open && (
                  <div className="mt-3 pl-6.5 space-y-3">
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {task.question}
                    </p>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmitTask(task);
                      }}
                      className="flex flex-col sm:flex-row gap-2"
                    >
                      <input
                        type="text"
                        value={answers[task.id] ?? (done ? task.acceptedAnswers[0] : '')}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [task.id]: e.target.value }))
                        }
                        placeholder={task.placeholder}
                        disabled={done}
                        aria-label={task.title}
                        className="flex-1 min-w-0 px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-70"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        {!done && (
                          <>
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0369A1] hover:bg-[#075985] text-white transition-colors whitespace-nowrap"
                            >
                              <Send className="w-3.5 h-3.5" />
                              Valider
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                playClick();
                                setHintLevel((prev) => ({
                                  ...prev,
                                  [task.id]: Math.min(2, (prev[task.id] ?? 0) + 1),
                                }));
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-500 transition-colors whitespace-nowrap"
                            >
                              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                              Indice ({currentHint}/2)
                            </button>
                          </>
                        )}
                      </div>
                    </form>

                    {currentHint >= 1 && !done && (
                      <div className="space-y-1 text-xs text-amber-800 dark:text-amber-300 border-l-2 border-amber-500 pl-3 py-0.5">
                        <p>
                          <span className="font-semibold">Indice 1 :</span> {task.hint1}
                        </p>
                        {currentHint >= 2 && (
                          <p>
                            <span className="font-semibold">Indice 2 :</span> {task.hint2}
                          </p>
                        )}
                      </div>
                    )}

                    {fb && (
                      <p
                        className={`text-xs font-medium ${
                          fb.ok
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {fb.msg}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* PANEL 2: PERSONAL STUDY NOTES */}
      {activeSubPanel === 'notes' && (
        <div className="p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Vos notes personnelles pour ce cours sont sauvegardées automatiquement et exportables en Markdown depuis votre Tableau de bord.
            </p>
            <div className="flex items-center gap-2">
              {noteSavedFlash && (
                <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                  Enregistré
                </span>
              )}
              <button
                type="button"
                onClick={insertNoteTemplate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors"
              >
                <BookMarked className="w-3.5 h-3.5 text-sky-500" />
                Insérer un modèle SOC
              </button>
            </div>
          </div>
          <textarea
            value={noteText}
            onChange={(e) => handleSaveNote(e.target.value)}
            rows={compact ? 5 : 6}
            placeholder="Notez ici vos commandes, requêtes KQL, règles XML Wazuh, IOCs ou résumés personnels…"
            className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
      )}

      {/* PANEL 3: UNLOCKED WRITE-UP */}
      {activeSubPanel === 'writeup' && (
        <div className="p-5 space-y-3">
          {!writeupUnlocked ? (
            <div className="py-4 text-sm text-slate-600 dark:text-slate-400 space-y-2">
              <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-400" />
                Write-up officiel verrouillé
              </p>
              <p>
                Validez les {tasks.length} tâches de la room (ou terminez le cours / labo) pour débloquer le write-up de synthèse prêt à copier dans votre portfolio.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                  Write-up débloqué · Prêt à copier en Markdown
                </p>
                <button
                  type="button"
                  onClick={copyWriteup}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5 text-sky-500" />
                  {copiedWriteup ? 'Copié !' : 'Copier le Write-up (.md)'}
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap">
                {writeupMarkdown}
              </pre>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
