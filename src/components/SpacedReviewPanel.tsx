import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Play,
  RefreshCw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { FLASHCARDS } from '../data/extraLabsData';
import {
  clearMasteredMistakes,
  gradeMistakeCard,
  loadMistakeDeck,
  MistakeReviewCard,
} from '../utils/mistakeReviewStore';
import { playClick, playSuccess, playVictory } from '../utils/sound';

interface SpacedReviewPanelProps {
  onCompleteSession?: (xp: number) => void;
}

const SESSION_DURATION_SEC = 180; // 3-minute targeted session

export const SpacedReviewPanel: React.FC<SpacedReviewPanelProps> = ({
  onCompleteSession,
}) => {
  const [mistakeCards, setMistakeCards] = useState<MistakeReviewCard[]>(() => loadMistakeDeck());
  const [sessionActive, setSessionActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(SESSION_DURATION_SEC);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);

  // Combine user's real missed quiz/exam questions first, then pad with high-yield Cyberland cards
  const sessionDeck = useMemo(() => {
    const dueMistakes = [...mistakeCards]
      .filter((c) => c.box < 3)
      .sort((a, b) => a.box - b.box || b.missCount - a.missCount);

    const mappedMistakes = dueMistakes.map((m) => ({
      id: m.id,
      isRealMistake: true,
      badge: m.source === 'exam' ? 'Erreur Examen' : 'Erreur Quiz',
      islandRef: m.islandRef,
      front: m.question,
      back: m.correctAnswer,
      tip: m.explanation,
      box: m.box,
      missCount: m.missCount,
    }));

    const fallbackCards = FLASHCARDS.slice(0, Math.max(0, 8 - mappedMistakes.length)).map((f) => ({
      id: f.id,
      isRealMistake: false,
      badge: 'Révision ciblée',
      islandRef: f.islandRef,
      front: f.front,
      back: f.back,
      tip: f.memoryTip,
      box: 1 as const,
      missCount: 0,
    }));

    return [...mappedMistakes, ...fallbackCards];
  }, [mistakeCards]);

  useEffect(() => {
    if (!sessionActive || sessionFinished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setSessionFinished(true);
          setSessionActive(false);
          playVictory();
          onCompleteSession?.(45);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sessionActive, sessionFinished, onCompleteSession]);

  const activeCard = sessionDeck[cardIdx % Math.max(1, sessionDeck.length)];
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const pendingMistakeCount = mistakeCards.filter((c) => c.box < 3).length;
  const masteredMistakeCount = mistakeCards.filter((c) => c.box === 3).length;

  const handleStartSession = () => {
    playClick();
    setMistakeCards(loadMistakeDeck());
    setCardIdx(0);
    setFlipped(false);
    setReviewedInSession(0);
    setSecondsLeft(SESSION_DURATION_SEC);
    setSessionFinished(false);
    setSessionActive(true);
  };

  const handleGrade = (rating: 'again' | 'good' | 'mastered') => {
    if (!activeCard) return;
    if (rating === 'mastered') {
      playSuccess();
    } else {
      playClick();
    }
    if (activeCard.isRealMistake) {
      setMistakeCards(gradeMistakeCard(activeCard.id, rating));
    }
    const nextReviewed = reviewedInSession + 1;
    setReviewedInSession(nextReviewed);
    setFlipped(false);

    if (nextReviewed >= sessionDeck.length) {
      setSessionFinished(true);
      setSessionActive(false);
      playVictory();
      onCompleteSession?.(45);
    } else {
      setCardIdx((prev) => (prev + 1) % Math.max(1, sessionDeck.length));
    }
  };

  return (
    <section className="space-y-6">
      {/* Summary & Controls */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="text-xs font-mono font-semibold text-sky-700 dark:text-cyan-400">
            Révision espacée automatique · Session express 3 minutes
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Flashcards sur vos points faibles
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Chaque question ratée dans les Quiz ou l’Examen Blanc est automatiquement ajoutée ici pour être révisée en
            priorité jusqu’à maîtrise complète.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs font-mono tabular-nums">
            <span className="text-amber-700 dark:text-amber-400 font-bold">{pendingMistakeCount}</span> à revoir ·{' '}
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">{masteredMistakeCount}</span> maîtrisées
          </div>
          {masteredMistakeCount > 0 && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setMistakeCards(clearMasteredMistakes());
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>Purger maîtrisées</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleStartSession}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-cyan-400 dark:hover:bg-cyan-300 text-white dark:text-slate-950 px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0"
          >
            {sessionActive ? <RefreshCw className="w-4 h-4 shrink-0" /> : <Play className="w-4 h-4 shrink-0" />}
            <span>{sessionActive ? 'Relancer 3 min' : 'Démarrer la session (3 min)'}</span>
          </button>
        </div>
      </div>

      {/* Finished Banner */}
      {sessionFinished && (
        <div className="rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Award className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <h3 className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-100">
                Session de révision express terminée (+45 XP)
              </h3>
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                Vous avez révisé {reviewedInSession} carte(s) ciblée(s). Vos cartes « À revoir » reviendront en priorité
                à la prochaine séance.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleStartSession}
            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0"
          >
            Nouvelle session
          </button>
        </div>
      )}

      {/* Active 3-Minute Card Stage */}
      {sessionActive && activeCard && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-bold text-sky-700 dark:text-cyan-400">
              <Clock className="w-4 h-4 shrink-0" />
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')} restantes
            </span>
            <span>
              Carte {Math.min(reviewedInSession + 1, sessionDeck.length)} / {sessionDeck.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              setFlipped((f) => !f);
            }}
            className="w-full text-left rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 hover:border-sky-500 p-7 min-h-[250px] flex flex-col justify-between transition-colors shadow-xs"
          >
            <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {activeCard.badge} · {activeCard.islandRef}
                {activeCard.missCount > 0 ? ` · Ratée ${activeCard.missCount}×` : ''}
              </span>
              <span className="font-mono font-semibold text-sky-700 dark:text-cyan-400">
                {flipped ? 'RÉPONSE' : 'QUESTION'}
              </span>
            </div>

            <div className="py-5 space-y-3">
              {!flipped ? (
                <p className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {activeCard.front}
                </p>
              ) : (
                <>
                  <p className="text-base font-bold text-emerald-800 dark:text-emerald-300 leading-relaxed">
                    {activeCard.back}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 leading-relaxed">
                    <strong>Explication :</strong> {activeCard.tip}
                  </p>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <RotateCw className="w-3.5 h-3.5 shrink-0" />
              <span>Cliquer sur la carte pour retourner</span>
            </div>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleGrade('again')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-900 transition-colors"
            >
              À revoir (+10 min)
            </button>
            <button
              type="button"
              onClick={() => handleGrade('good')}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-sky-100 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 hover:bg-sky-200 dark:hover:bg-sky-900 transition-colors"
            >
              Bien (+1 jour)
            </button>
            <button
              type="button"
              onClick={() => handleGrade('mastered')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Maîtrisée (+7 j)</span>
            </button>
          </div>
        </div>
      )}

      {/* Preview of Captured Mistakes when idle */}
      {!sessionActive && !sessionFinished && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            File de révision prioritaire ({sessionDeck.length} cartes prêtes)
          </h3>
          {pendingMistakeCount === 0 && (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Aucune erreur enregistrée pour le moment : la session express s’appuiera sur les cartes fondamentales
              Cyberland, et captera automatiquement vos prochaines erreurs de Quiz ou d’Examen Blanc.
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sessionDeck.slice(0, 6).map((card) => (
              <div
                key={card.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1"
              >
                <div className="text-[11px] font-mono text-sky-700 dark:text-cyan-400">
                  {card.badge} · {card.islandRef}
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                  {card.front}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
