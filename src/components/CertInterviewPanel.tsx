import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  CERT_TRACKS,
  CertTrackDef,
  INTERVIEW_QUESTIONS,
  InterviewQuestion,
} from '../data/certInterviewData';
import { getShortCourseName } from '../data/courseData';
import { recordDailyLearningActivity } from '../utils/learningHubStorage';
import { playClick, playError, playSuccess } from '../utils/sound';

interface CertInterviewPanelProps {
  onOpenIsland: (islandId: number) => void;
  onAwardXp: (xp: number) => void;
}

export const CertInterviewPanel: React.FC<CertInterviewPanelProps> = ({
  onOpenIsland,
  onAwardXp,
}) => {
  const [mode, setMode] = useState<'certs' | 'interview'>('certs');
  const [selectedCertId, setSelectedCertId] = useState<CertTrackDef['id']>('sc200');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedCerts, setSubmittedCerts] = useState<Record<string, boolean>>({});

  // Interview state
  const [roleFilter, setRoleFilter] = useState<'all' | 'soc' | 'network' | 'cloud'>('all');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(INTERVIEW_QUESTIONS[0].id);
  const [userDrafts, setUserDrafts] = useState<Record<string, string>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const activeCert = useMemo(
    () => CERT_TRACKS.find((c) => c.id === selectedCertId) ?? CERT_TRACKS[0],
    [selectedCertId]
  );

  const certSubmitted = Boolean(submittedCerts[activeCert.id]);

  const certStats = useMemo(() => {
    let correct = 0;
    const weakCourseIds = new Set<number>();
    activeCert.questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
      } else {
        weakCourseIds.add(q.courseId);
      }
    });
    const pct = Math.round((correct / Math.max(1, activeCert.questions.length)) * 100);
    return {
      correct,
      total: activeCert.questions.length,
      pct,
      passed: pct >= activeCert.passPercent,
      weakCourseIds: Array.from(weakCourseIds),
    };
  }, [activeCert, answers]);

  const handleSubmitCert = () => {
    recordDailyLearningActivity(2);
    setSubmittedCerts((prev) => ({ ...prev, [activeCert.id]: true }));
    if (certStats.passed) {
      playSuccess();
      onAwardXp(100);
    } else {
      playError();
      onAwardXp(25);
    }
  };

  const handleResetCert = () => {
    playClick();
    setSubmittedCerts((prev) => ({ ...prev, [activeCert.id]: false }));
    setAnswers((prev) => {
      const next = { ...prev };
      activeCert.questions.forEach((q) => delete next[q.id]);
      return next;
    });
  };

  const filteredQuestions = useMemo(
    () =>
      roleFilter === 'all'
        ? INTERVIEW_QUESTIONS
        : INTERVIEW_QUESTIONS.filter((q) => q.roleId === roleFilter),
    [roleFilter]
  );

  const activeInterviewQ: InterviewQuestion = useMemo(
    () =>
      filteredQuestions.find((q) => q.id === selectedQuestionId) ??
      filteredQuestions[0] ??
      INTERVIEW_QUESTIONS[0],
    [filteredQuestions, selectedQuestionId]
  );

  const currentDraft = userDrafts[activeInterviewQ.id] ?? '';
  const interviewMatched = useMemo(() => {
    const normalized = currentDraft.toLowerCase();
    return activeInterviewQ.expectedKeywords.map((item) => ({
      ...item,
      hit: normalized.includes(item.keyword.toLowerCase()),
    }));
  }, [activeInterviewQ, currentDraft]);

  const interviewScorePct = Math.round(
    (interviewMatched.filter((m) => m.hit).length / Math.max(1, interviewMatched.length)) * 100
  );

  return (
    <div className="space-y-6">
      {/* Header + Mode Switcher */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono font-semibold text-action-deep dark:text-action">
            Préparation Carrière · Certifications &amp; Recrutement Cyber
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-action-deep dark:text-action" />
            Examens Blancs Certifications &amp; Simulateur d’Entretien Technique
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Entraînez-vous sur SC-200, Security+, CCNA et BTL1 avec plan de révision automatique, ou passez un entretien technique SOC / Réseau / Cloud.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              playClick();
              setMode('certs');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              mode === 'certs'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-action-deep dark:text-action" />
            Examens Blancs (4)
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              setMode('interview');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              mode === 'interview'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 text-action-deep dark:text-action" />
            Entretien Technique
          </button>
        </div>
      </div>

      {/* MODE 1: CERTIFICATION MOCK EXAMS */}
      {mode === 'certs' && (
        <div className="space-y-6">
          {/* Cert Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CERT_TRACKS.map((cert) => {
              const active = cert.id === activeCert.id;
              return (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => {
                    playClick();
                    setSelectedCertId(cert.id);
                  }}
                  className={`p-4 rounded-xl border text-left transition-colors space-y-1.5 ${
                    active
                      ? 'border-action-deep bg-teal-50/70 dark:bg-teal-500/10'
                      : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] hover:border-teal-400'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-action-deep dark:text-action">{cert.code}</span>
                    <span className="text-slate-600 dark:text-slate-400">{cert.vendor}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {cert.title}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {cert.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Exam Sheet */}
          <section className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-white/[0.06]">
              <div>
                <div className="text-xs font-mono text-action-deep dark:text-action">
                  Examen Blanc · {activeCert.code} · Seuil de réussite {activeCert.passPercent}%
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {activeCert.title}
                </h3>
              </div>
              {certSubmitted && (
                <button
                  type="button"
                  onClick={handleResetCert}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Refaire cet examen
                </button>
              )}
            </div>

            <div className="space-y-6">
              {activeCert.questions.map((q, qIdx) => {
                const chosen = answers[q.id];
                return (
                  <div key={q.id} className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-400">
                      <span>
                        Question {qIdx + 1}/{activeCert.questions.length} · Domaine : {q.domain}
                      </span>
                      <span>Cours #{q.courseId}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                      {q.prompt}
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const isRight = optIdx === q.correctIndex;
                        let style =
                          'border-slate-200 dark:border-slate-700 hover:border-teal-400 text-slate-800 dark:text-slate-200';
                        if (certSubmitted) {
                          if (isRight) {
                            style =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200';
                          } else if (selected && !isRight) {
                            style =
                              'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-900 dark:text-rose-200';
                          }
                        } else if (selected) {
                          style =
                            'border-action-deep bg-teal-50 dark:bg-teal-500/15 text-slate-900 dark:text-white';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={certSubmitted}
                            onClick={() => {
                              playClick();
                              setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                            }}
                            className={`p-3 rounded-xl border text-left text-xs sm:text-sm transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {certSubmitted && (
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                        <div className="font-bold flex items-center gap-1.5">
                          {chosen === q.correctIndex ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-500" />
                          )}
                          Explication officielle
                        </div>
                        <p>{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!certSubmitted ? (
              <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  {activeCert.questions.filter((q) => answers[q.id] !== undefined).length} /{' '}
                  {activeCert.questions.length} réponses sélectionnées
                </span>
                <button
                  type="button"
                  disabled={activeCert.questions.some((q) => answers[q.id] === undefined)}
                  onClick={handleSubmitCert}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-action-deep hover:bg-teal-800 disabled:opacity-40 rounded-lg transition-colors"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Corriger et générer mon plan de révision
                </button>
              </div>
            ) : (
              <div
                className={`p-5 rounded-xl border space-y-4 ${
                  certStats.passed
                    ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/60 dark:bg-emerald-950/25'
                    : 'border-amber-300 dark:border-amber-500/40 bg-amber-50/60 dark:bg-amber-950/25'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      Score {activeCert.code} : {certStats.correct}/{certStats.total} ({certStats.pct}%) —{' '}
                      {certStats.passed ? 'Admis (+100 XP) ✓' : 'Révision ciblée recommandée (+25 XP)'}
                    </div>
                  </div>
                </div>

                {certStats.weakCourseIds.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                      Plan de révision automatique basé sur vos erreurs :
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {certStats.weakCourseIds.map((cid) => (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => {
                            playClick();
                            onOpenIsland(cid);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-teal-300 hover:border-action-deep"
                        >
                          Réviser Cours #{cid} · {getShortCourseName(cid)}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* MODE 2: TECHNICAL INTERVIEW SIMULATOR */}
      {mode === 'interview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Role filter & Question list */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] overflow-hidden">
            <div className="p-3 border-b border-slate-200 dark:border-white/[0.08] flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'soc', label: 'SOC L1/L2' },
                  { id: 'network', label: 'Réseau' },
                  { id: 'cloud', label: 'Cloud IAM' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    playClick();
                    setRoleFilter(r.id);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                    roleFilter === r.id
                      ? 'bg-action-deep text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
              {filteredQuestions.map((q) => {
                const active = q.id === activeInterviewQ.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      setSelectedQuestionId(q.id);
                    }}
                    className={`w-full text-left p-4 space-y-1 transition-colors ${
                      active
                        ? 'bg-teal-50/80 dark:bg-teal-500/10 border-l-2 border-l-action-deep'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="text-[11px] font-mono text-action-deep dark:text-action">
                      {q.roleId.toUpperCase()} · {q.difficulty} · Cours #{q.courseId}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-3">
                      {q.question}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right: Interview Response & Live Rubric */}
          <section className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-mono text-action-deep dark:text-action">
                Question Recruteur · Niveau {activeInterviewQ.difficulty}
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {activeInterviewQ.question}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ce que le recruteur évalue : {activeInterviewQ.recruiterContext}
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Votre réponse structurée (les mots-clés techniques sont détectés en temps réel) :
              </label>
              <textarea
                rows={5}
                value={currentDraft}
                onChange={(e) =>
                  setUserDrafts((prev) => ({ ...prev, [activeInterviewQ.id]: e.target.value }))
                }
                placeholder="Rédigez votre réponse comme en entretien technique (étapes, commandes, Event IDs, confinement)..."
                className="w-full p-3.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {/* Live Recruiter Criteria Rubric */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  Grille de points clés attendus par le jury
                </span>
                <span className="font-bold text-action-deep dark:text-action">
                  Couverture : {interviewScorePct}%
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {interviewMatched.map((item) => (
                  <div
                    key={item.keyword}
                    className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 ${
                      item.hit
                        ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-800 dark:text-emerald-300 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${item.hit ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'}`}
                    />
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  recordDailyLearningActivity(1);
                  setRevealedAnswers((prev) => ({
                    ...prev,
                    [activeInterviewQ.id]: !prev[activeInterviewQ.id],
                  }));
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {revealedAnswers[activeInterviewQ.id]
                  ? 'Masquer la réponse modèle Senior'
                  : 'Comparer avec la réponse modèle Senior'}
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  onOpenIsland(activeInterviewQ.courseId);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-action-deep dark:text-action hover:underline"
              >
                Revoir le Cours #{activeInterviewQ.courseId}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {revealedAnswers[activeInterviewQ.id] && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                <div className="font-bold text-slate-900 dark:text-white">
                  Réponse modèle attendue (Niveau Senior)
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeInterviewQ.modelAnswer}
                </p>
                <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] text-action-deep dark:text-action font-medium">
                  Conseil recruteur : {activeInterviewQ.proTip}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
