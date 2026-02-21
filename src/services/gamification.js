// Gamification System
// Points are earned for:
// - Card reviews (based on quality)
// - Daily streaks
// - Completing deck reviews
// - Milestones

const LEVELS = [
  { level: 1, name: 'Débutant', xpRequired: 0, icon: '🌱' },
  { level: 2, name: 'Apprenti', xpRequired: 50, icon: '📖' },
  { level: 3, name: 'Étudiant', xpRequired: 150, icon: '✏️' },
  { level: 4, name: 'Pratiquant', xpRequired: 350, icon: '📚' },
  { level: 5, name: 'Avancé', xpRequired: 700, icon: '🎌' },
  { level: 6, name: 'Expert', xpRequired: 1200, icon: '⛩️' },
  { level: 7, name: 'Maître', xpRequired: 2000, icon: '🏯' },
  { level: 8, name: 'Sensei', xpRequired: 3500, icon: '🎎' },
  { level: 9, name: 'Sage', xpRequired: 5500, icon: '🐉' },
  { level: 10, name: 'Légende', xpRequired: 8000, icon: '👑' },
];

const STREAK_BONUSES = {
  3: { bonus: 5, message: '3 jours de suite !' },
  7: { bonus: 15, message: 'Une semaine complète !' },
  14: { bonus: 30, message: '2 semaines de suite !' },
  30: { bonus: 75, message: 'Un mois entier !' },
  60: { bonus: 150, message: '2 mois de persévérance !' },
  100: { bonus: 300, message: '100 jours légendaires !' },
  365: { bonus: 1000, message: 'Une année complète !' },
};

export function createInitialStats() {
  return {
    totalXp: 0,
    totalCardsReviewed: 0,
    totalSessionsCompleted: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastStudyDate: null,
    dailyReviews: {},
    achievements: [],
    perfectReviewsToday: 0,
  };
}

export function getLevel(xp) {
  let current = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.xpRequired) {
      current = level;
    } else {
      break;
    }
  }
  return current;
}

export function getNextLevel(xp) {
  for (const level of LEVELS) {
    if (xp < level.xpRequired) {
      return level;
    }
  }
  return null; // Max level reached
}

export function getXpProgress(xp) {
  const current = getLevel(xp);
  const next = getNextLevel(xp);
  if (!next) return { current, next: null, progress: 100, xpInLevel: 0, xpNeeded: 0 };

  const xpInLevel = xp - current.xpRequired;
  const xpNeeded = next.xpRequired - current.xpRequired;
  const progress = Math.round((xpInLevel / xpNeeded) * 100);

  return { current, next, progress, xpInLevel, xpNeeded };
}

export function updateStreak(stats) {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  if (stats.lastStudyDate === today) {
    return stats; // Already studied today
  }

  let newStreak;
  let streakBonus = 0;
  let streakMessage = null;

  if (stats.lastStudyDate === yesterday) {
    newStreak = stats.currentStreak + 1;
  } else if (stats.lastStudyDate === null) {
    newStreak = 1;
  } else {
    newStreak = 1; // Streak broken, restart
  }

  // Check streak bonuses
  if (STREAK_BONUSES[newStreak]) {
    streakBonus = STREAK_BONUSES[newStreak].bonus;
    streakMessage = STREAK_BONUSES[newStreak].message;
  }

  return {
    ...stats,
    currentStreak: newStreak,
    longestStreak: Math.max(newStreak, stats.longestStreak),
    lastStudyDate: today,
    totalXp: stats.totalXp + streakBonus,
    streakBonus,
    streakMessage,
  };
}

export function addReviewPoints(stats, quality, cardCount) {
  const pointsPerCard = getPointsForQuality(quality);
  const points = pointsPerCard * cardCount;

  const today = new Date().toISOString().split('T')[0];
  const dailyReviews = { ...stats.dailyReviews };
  dailyReviews[today] = (dailyReviews[today] || 0) + cardCount;

  return {
    ...stats,
    totalXp: stats.totalXp + points,
    totalCardsReviewed: stats.totalCardsReviewed + cardCount,
  };
}

export function completeSession(stats, sessionResults) {
  let totalPoints = 0;
  let perfectCount = 0;

  for (const result of sessionResults) {
    const points = getPointsForQuality(result.quality);
    totalPoints += points;
    if (result.quality >= 4) perfectCount++;
  }

  // Bonus for completing a session
  const sessionBonus = 5;
  totalPoints += sessionBonus;

  // Bonus for high accuracy
  const accuracy = sessionResults.length > 0
    ? perfectCount / sessionResults.length
    : 0;
  if (accuracy >= 0.8 && sessionResults.length >= 5) {
    totalPoints += 10; // Accuracy bonus
  }
  if (accuracy === 1 && sessionResults.length >= 5) {
    totalPoints += 15; // Perfect session bonus
  }

  const today = new Date().toISOString().split('T')[0];
  const dailyReviews = { ...stats.dailyReviews };
  dailyReviews[today] = (dailyReviews[today] || 0) + sessionResults.length;

  // Clean old daily reviews (keep last 90 days)
  const cutoff = new Date(Date.now() - 90 * 86400000).toISOString().split('T')[0];
  for (const date of Object.keys(dailyReviews)) {
    if (date < cutoff) delete dailyReviews[date];
  }

  const updatedStats = {
    ...stats,
    totalXp: stats.totalXp + totalPoints,
    totalCardsReviewed: stats.totalCardsReviewed + sessionResults.length,
    totalSessionsCompleted: stats.totalSessionsCompleted + 1,
    dailyReviews,
  };

  return { stats: updatedStats, pointsEarned: totalPoints, accuracy, sessionBonus };
}

export function getPointsForQuality(quality) {
  const pointsMap = { 0: 0, 1: 1, 2: 2, 3: 4, 4: 7, 5: 10 };
  return pointsMap[quality] || 0;
}

export function getStreakCalendar(dailyReviews) {
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86400000).toISOString().split('T')[0];
    days.push({
      date,
      count: dailyReviews[date] || 0,
      dayName: new Date(date).toLocaleDateString('fr-FR', { weekday: 'short' }),
    });
  }
  return days;
}

export function getTodayReviews(dailyReviews) {
  const today = new Date().toISOString().split('T')[0];
  return dailyReviews[today] || 0;
}

export { LEVELS };
