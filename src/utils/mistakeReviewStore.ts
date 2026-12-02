/**
 * Persistent spaced-repetition store for automatically captured quiz & exam mistakes.
 */

export interface MistakeReviewCard {
  id: string;
  question: string;
  correctAnswer: string;
  explanation: string;
  islandRef: string;
  source: 'quiz' | 'exam';
  missCount: number;
  box: 1 | 2 | 3; // 1 = À revoir vite, 2 = En cours, 3 = Maîtrisée
  lastMissedAt: string;
  nextReviewAt: number;
}

const MISTAKE_STORAGE_KEY = 'cyberland_mistake_review_v1';
const MAX_STORED_MISTAKES = 60;

export function loadMistakeDeck(): MistakeReviewCard[] {
  try {
    const raw = window.localStorage.getItem(MISTAKE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is MistakeReviewCard =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.question === 'string' &&
          typeof item.correctAnswer === 'string'
      )
      .slice(0, MAX_STORED_MISTAKES);
  } catch {
    return [];
  }
}

function saveMistakeDeck(cards: MistakeReviewCard[]): void {
  try {
    window.localStorage.setItem(
      MISTAKE_STORAGE_KEY,
      JSON.stringify(cards.slice(0, MAX_STORED_MISTAKES))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function recordMissedQuestions(
  missed: {
    id: string;
    question: string;
    correctAnswer: string;
    explanation: string;
    islandRef: string;
    source: 'quiz' | 'exam';
  }[]
): MistakeReviewCard[] {
  if (missed.length === 0) return loadMistakeDeck();
  const existing = loadMistakeDeck();
  const byId = new Map<string, MistakeReviewCard>(existing.map((c) => [c.id, c]));
  const nowIso = new Date().toISOString();
  const nowMs = Date.now();

  for (const item of missed) {
    const prev = byId.get(item.id);
    if (prev) {
      byId.set(item.id, {
        ...prev,
        missCount: prev.missCount + 1,
        box: 1,
        lastMissedAt: nowIso,
        nextReviewAt: nowMs,
      });
    } else {
      byId.set(item.id, {
        id: item.id.slice(0, 64),
        question: item.question.slice(0, 400),
        correctAnswer: item.correctAnswer.slice(0, 260),
        explanation: item.explanation.slice(0, 500),
        islandRef: item.islandRef.slice(0, 100),
        source: item.source,
        missCount: 1,
        box: 1,
        lastMissedAt: nowIso,
        nextReviewAt: nowMs,
      });
    }
  }

  const next = Array.from(byId.values()).sort((a, b) => a.box - b.box || b.missCount - a.missCount);
  saveMistakeDeck(next);
  return next;
}

export function gradeMistakeCard(
  cardId: string,
  rating: 'again' | 'good' | 'mastered'
): MistakeReviewCard[] {
  const deck = loadMistakeDeck();
  const now = Date.now();
  const next = deck.map((card) => {
    if (card.id !== cardId) return card;
    if (rating === 'again') {
      return { ...card, box: 1 as const, nextReviewAt: now + 10 * 60 * 1000 };
    }
    if (rating === 'good') {
      return { ...card, box: 2 as const, nextReviewAt: now + 24 * 60 * 60 * 1000 };
    }
    return { ...card, box: 3 as const, nextReviewAt: now + 7 * 24 * 60 * 60 * 1000 };
  });
  saveMistakeDeck(next);
  return next;
}

export function clearMasteredMistakes(): MistakeReviewCard[] {
  const next = loadMistakeDeck().filter((c) => c.box !== 3);
  saveMistakeDeck(next);
  return next;
}
