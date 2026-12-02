import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Eye,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  computeNextReview,
  loadSrsProgress,
  saveSrsProgress,
  SRS_DECKS,
  SRS_FLASHCARDS,
  SrsCardProgress,
  SrsFlashcard,
  SrsRating,
} from '../data/srsFlashcardsData';
import { recordDailyLearningActivity } from '../utils/learningHubStorage';
import { playClick, playSuccess } from '../utils/sound';

interface SrsFlashcardsPanelProps {
  onOpenIsland: (islandId: number) => void;
  onAwardXp: (xp: number) => void;
}

export const SrsFlashcardsPanel: React.FC<SrsFlashcardsPanelProps> = ({
  onOpenIsland,
  onAwardXp,
}) => {
  const [selectedDeckId, setSelectedDeckId] = useState<'all' | SrsFlashcard['deckId']>('all');
  const [progressMap, setProgressMap] = useState<Record<string, SrsCardProgress>>(() =>
    loadSrsProgress()
  );
  const [flipped, setFlipped] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const deckCards = useMemo(
    () =>
      selectedDeckId === 'all'
        ? SRS_FLASHCARDS
        : SRS_FLASHCARDS.filter((c) => c.deckId === selectedDeckId),
    [selectedDeckId]
  );

  const dueCards = useMemo(() => {
    return deckCards.filter((card) => {
      const p = progressMap[card.id];
      return !p || p.nextReviewAt <= nowMs;
    });
  }, [deckCards, progressMap, nowMs]);

  const masteredCount = useMemo(() => {
    return SRS_FLASHCARDS.filter((c) => (progressMap[c.id]?.intervalDays ?? 0) >= 4).length;
  }, [progressMap]);

  const activeCard = dueCards[0] ?? null;

  const handleRate = (rating: SrsRating) => {
    if (!activeCard) return;
    const now = Date.now();
    const updated = computeNextReview(progressMap[activeCard.id], rating, now);
    const nextMap = { ...progressMap, [activeCard.id]: updated };
    setProgressMap(nextMap);
    saveSrsProgress(nextMap);
    setFlipped(false);
    setNowMs(now);

    const nextReviewed = reviewedInSession + 1;
    setReviewedInSession(nextReviewed);
    recordDailyLearningActivity(1);

    if (rating >= 3) {
      playSuccess();
    } else {
      playClick();
    }
    if (nextReviewed % 5 === 0) {
      onAwardXp(25);
    }
  };

  // Keyboard shortcuts: Space to flip, 1-4 to rate when flipped
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!activeCard) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleRate(Number(e.key) as SrsRating);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleResetDeck = () => {
    playClick();
    const next = { ...progressMap };
    deckCards.forEach((c) => delete next[c.id]);
    setProgressMap(next);
    saveSrsProgress(next);
    setFlipped(false);
    setNowMs(Date.now());
  };

  const previewIntervals = useMemo(() => {
    if (!activeCard) return { 1: '10 min', 2: '1 j', 3: '1 j', 4: '4 j' };
    const cur = progressMap[activeCard.id];
    const fmt = (r: SrsRating) => {
      const next = computeNextReview(cur, r, nowMs);
      return next.intervalDays === 0 ? '10 min' : `${next.intervalDays} j`;
    };
    return { 1: fmt(1), 2: fmt(2), 3: fmt(3), 4: fmt(4) };
  }, [activeCard, progressMap, nowMs]);

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono font-semibold text-action-deep dark:text-action">
            Répétition Espacée · Algorithme SM-2 (Anki)
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-action-deep dark:text-action" />
            Flashcards de mémorisation long terme
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Révisez les ports, KQL, règles Wazuh, Event IDs Windows et MITRE ATT&amp;CK. Chaque série de 5 cartes rapporte +25 XP et maintient votre streak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 shrink-0">
          <div>
            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">À réviser</div>
            <div className="text-lg font-bold font-mono tabular-nums text-action-deep dark:text-action">
              {dueCards.length} / {deckCards.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">Maîtrisées</div>
            <div className="text-lg font-bold font-mono tabular-nums text-amber-700 dark:text-reward">
              {masteredCount} / {SRS_FLASHCARDS.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">Session</div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {reviewedInSession} cartes
            </div>
          </div>
        </div>
      </div>

      {/* Deck Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => {
            playClick();
            setSelectedDeckId('all');
            setFlipped(false);
          }}
          className={`p-4 rounded-xl border text-left transition-colors space-y-1 ${
            selectedDeckId === 'all'
              ? 'border-action-deep bg-teal-50/70 dark:bg-teal-500/10'
              : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] hover:border-teal-400'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold text-action-deep dark:text-action">Tous les decks</span>
            <span className="text-slate-600 dark:text-slate-400">{SRS_FLASHCARDS.length} cartes</span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            Révision globale SOC &amp; Réseau
          </div>
        </button>

        {SRS_DECKS.map((deck) => {
          const cardsInDeck = SRS_FLASHCARDS.filter((c) => c.deckId === deck.id);
          const dueInDeck = cardsInDeck.filter(
            (c) => !progressMap[c.id] || progressMap[c.id].nextReviewAt <= nowMs
          ).length;
          const active = selectedDeckId === deck.id;
          return (
            <button
              key={deck.id}
              type="button"
              onClick={() => {
                playClick();
                setSelectedDeckId(deck.id);
                setFlipped(false);
              }}
              className={`p-4 rounded-xl border text-left transition-colors space-y-1 ${
                active
                  ? 'border-action-deep bg-teal-50/70 dark:bg-teal-500/10'
                  : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D1424] hover:border-teal-400'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-700 dark:text-teal-300 flex items-center gap-1">
                  <Layers className="w-3 h-3" />
                  {dueInDeck} dues
                </span>
                <span className="text-slate-600 dark:text-slate-400">{cardsInDeck.length} cartes</span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {deck.title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {deck.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Flashcard Stage */}
      {activeCard ? (
        <section className="rounded-2xl border border-slate-200 dark:border-white/[0.10] bg-white dark:bg-[#0D1424] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>
              Deck : {SRS_DECKS.find((d) => d.id === activeCard.deckId)?.title} · Cours #{activeCard.courseId}
            </span>
            <button
              type="button"
              onClick={() => {
                playClick();
                onOpenIsland(activeCard.courseId);
              }}
              className="inline-flex items-center gap-1 font-semibold text-action-deep dark:text-action hover:underline"
            >
              Ouvrir le cours #{activeCard.courseId}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="min-h-[180px] flex flex-col justify-center space-y-5 py-4">
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Question
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                {activeCard.front}
              </h3>
            </div>

            {flipped && (
              <div className="pt-5 border-t border-slate-200 dark:border-white/[0.08] space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                  Réponse experte
                </div>
                <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeCard.back}
                </p>
                {activeCard.example && (
                  <pre className="p-3 rounded-xl bg-slate-950 text-teal-200 text-xs font-mono overflow-x-auto">
                    {activeCard.example}
                  </pre>
                )}
              </div>
            )}
          </div>

          {/* Controls */}
          {!flipped ? (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/70 dark:border-white/[0.06]">
              <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                Raccourci : appuyez sur Espace pour retourner la carte
              </span>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setFlipped(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-action-deep hover:bg-teal-800 rounded-lg transition-colors"
              >
                <Eye className="w-4 h-4" />
                Afficher la réponse
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-4 border-t border-slate-200/70 dark:border-white/[0.06]">
              <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                Évaluez votre rappel (touches 1, 2, 3, 4) — l’algorithme SM-2 planifie la prochaine révision :
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(
                  [
                    { r: 1 as SrsRating, label: 'À revoir', cls: 'border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30' },
                    { r: 2 as SrsRating, label: 'Difficile', cls: 'border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30' },
                    { r: 3 as SrsRating, label: 'Bien', cls: 'border-sky-300 dark:border-sky-500/40 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/30' },
                    { r: 4 as SrsRating, label: 'Facile', cls: 'border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30' },
                  ]
                ).map((opt) => (
                  <button
                    key={opt.r}
                    type="button"
                    onClick={() => handleRate(opt.r)}
                    className={`p-3 rounded-xl border text-center transition-colors ${opt.cls}`}
                  >
                    <div className="text-sm font-bold">{opt.label}</div>
                    <div className="text-[11px] font-mono opacity-80 mt-0.5">
                      Dans {previewIntervals[opt.r]}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-amber-300 dark:border-reward/40 bg-amber-50/50 dark:bg-reward/[0.08] p-8 text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-amber-600 dark:text-reward mx-auto" />
          <div className="space-y-1">
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Toutes les cartes dues de ce deck sont révisées !
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Vos prochains intervalles SM-2 sont enregistrés automatiquement. Sélectionnez un autre deck ou relancez une révision libre.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetDeck}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser ce deck pour réviser maintenant
          </button>
        </section>
      )}
    </div>
  );
};
