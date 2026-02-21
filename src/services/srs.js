// SM-2 Spaced Repetition Algorithm
// Quality ratings: 0-5
// 0 - Complete blackout
// 1 - Incorrect, but recognized on reveal
// 2 - Incorrect, but easy to recall on reveal
// 3 - Correct with serious difficulty
// 4 - Correct with some hesitation
// 5 - Perfect response

export const QUALITY_LABELS = {
  0: { label: 'Oublié', color: '#ef4444', emoji: '😵', points: 0 },
  1: { label: 'Presque', color: '#f97316', emoji: '😰', points: 1 },
  2: { label: 'Difficile', color: '#eab308', emoji: '😓', points: 2 },
  3: { label: 'Moyen', color: '#84cc16', emoji: '🤔', points: 4 },
  4: { label: 'Bien', color: '#22c55e', emoji: '😊', points: 7 },
  5: { label: 'Parfait', color: '#06b6d4', emoji: '🎯', points: 10 },
};

export function createNewCard(cardData) {
  return {
    ...cardData,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: new Date().toISOString(),
    lastReview: null,
    lapses: 0,
  };
}

export function reviewCard(card, quality) {
  const q = Math.max(0, Math.min(5, quality));
  let { easeFactor, interval, repetitions, lapses } = card;

  if (q < 3) {
    // Failed - reset
    repetitions = 0;
    interval = 0;
    lapses += 1;
  } else {
    // Successful review
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }

  // Update ease factor
  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  easeFactor = Math.max(1.3, easeFactor);

  const nextReview = new Date();
  if (interval === 0) {
    // Review again in 1 minute (for failed cards, show again soon)
    nextReview.setMinutes(nextReview.getMinutes() + 1);
  } else {
    nextReview.setDate(nextReview.getDate() + interval);
  }

  return {
    ...card,
    easeFactor,
    interval,
    repetitions,
    lapses,
    nextReview: nextReview.toISOString(),
    lastReview: new Date().toISOString(),
  };
}

export function getCardsToReview(cards) {
  const now = new Date();
  return cards.filter(card => {
    if (!card.nextReview) return true;
    return new Date(card.nextReview) <= now;
  });
}

export function getDeckStats(cards) {
  const now = new Date();
  let newCards = 0;
  let learning = 0;
  let review = 0;
  let mastered = 0;

  for (const card of cards) {
    if (card.repetitions === 0) {
      newCards++;
    } else if (card.interval < 21) {
      if (new Date(card.nextReview) <= now) {
        review++;
      } else {
        learning++;
      }
    } else {
      mastered++;
    }
  }

  return { newCards, learning, review, mastered, total: cards.length };
}
